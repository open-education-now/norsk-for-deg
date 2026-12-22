/** Voicing with ElevenLabs without ElevenLabs: planning, cutting of dialogues, errors, the key. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { charsOf, cutLines, finish, joinParts, planRequests, RATE, sampleOf, soundOf, speak, splitText, StopError, type Line } from '../../scripts/eleven.ts';

const line = (key: string, voice = 0, text = `Text ${key}.`): Line => ({ key, voice, text });
/** a tone with silence around it */
const tone = (sec: number, amp = 8000, pad = 0.2): Int16Array => Int16Array.from({ length: Math.round((sec + 2 * pad) * RATE) }, (_, i) => (i < pad * RATE || i > (sec + pad) * RATE ? 0 : Math.round(amp * Math.sin(i / 6))));

test('a dialogue is one request in its order, single texts one each, nothing twice', () => {
  const talk = [line('a', 1), line('b', 2), line('c', 1)];
  const r = planRequests([line('x'), ...talk, line('x')], [talk, talk, [line('b', 2)]], () => false);
  assert.deepEqual(r.map((q) => q.lines.map((l) => l.key).join('')), ['abc', 'x']);
  // one line is new: the whole conversation is spoken again, so it fits
  assert.deepEqual(planRequests([line('b', 2)], [talk], (k) => k !== 'b').map((q) => q.lines.length), [3]);
  assert.deepEqual(planRequests([line('x')], [talk], () => true), []);
});

test('long dialogues are divided between two lines, long texts at the end of a sentence', () => {
  const talk = Array.from({ length: 6 }, (_, i) => line(`t${i}`, i % 2, 'x'.repeat(40)));
  assert.deepEqual(planRequests([], [talk], () => false, 100).map((q) => q.lines.length), [2, 2, 2]);
  assert.deepEqual(splitText('Ein Satz. Noch ein Satz! Und einer?', 25), ['Ein Satz. Noch ein Satz!', 'Und einer?']);
  const long = planRequests([line('l', 0, 'Ein Satz. Noch ein Satz! Und einer?')], [], () => false, 25);
  assert.deepEqual(long.map((q) => q.join), [{ part: 0, of: 2 }, { part: 1, of: 2 }]);
  assert.equal(charsOf(long), 34);
});

test('the sample has every voice in a dialogue and some single texts', () => {
  const talk = (name: string, a: number, b: number, len = 10): Line[] => [0, 1, 2, 3].map((i) => line(`${name}${i}`, i % 2 ? b : a, 'x'.repeat(len)));
  const words = Array.from({ length: 30 }, (_, i) => line(`w${i}`, 0, i % 2 ? 'huset' : 'Vi bor i det store huset.'));
  const s = sampleOf(planRequests(words, [talk('p', 0, 1, 50), talk('q', 0, 1), talk('r', 2, 3), talk('s', 0, 2)], () => false), 4);
  assert.deepEqual(s.slice(0, 2).map((r) => r.lines[0]!.key), ['q0', 'r0']);
  assert.deepEqual(s.slice(2).map((r) => r.lines[0]!.text.length), [5, 5, 25, 25]);
});

test('the recording is cut in the pause between two lines', () => {
  const all = new Int16Array(RATE * 3).fill(1); // equally quiet everywhere
  const seg = (i: number, a: number, b: number) => ({ dialogue_input_index: i, start_time_seconds: a, end_time_seconds: b });
  // two segments of the same line belong together
  const cut = cutLines(all, [seg(0, 0, 0.5), seg(0, 0.5, 0.9), seg(1, 1.1, 2), seg(2, 2.2, 3)], 3);
  assert.deepEqual(cut.map((c) => c.length / RATE), [1, 1.1, 0.9]);
  assert.throws(() => cutLines(all, [seg(0, 0, 1)], 2), /Zeile 2 fehlt/);
});

test('a boundary named too late: the first sound of the next person stays with that person', () => {
  const x = Int16Array.from([...tone(1, 8000, 0), ...new Int16Array(RATE * 0.1), ...tone(1, 6000, 0)]);
  const seg = (i: number, a: number, b: number) => ({ dialogue_input_index: i, start_time_seconds: a, end_time_seconds: b });
  const [a, b] = cutLines(x, [seg(0, 0, 1.2), seg(1, 1.2, 2.1)], 2);
  assert.ok(Math.abs(a!.length / RATE - 1.05) < 0.03, String(a!.length / RATE));
  assert.equal(a!.length + b!.length, x.length);
});

test('silence away, same loudness, silent recordings are refused', () => {
  const quiet = finish(tone(1, 3000));
  const loud = finish(tone(1, 20000));
  assert.ok(Math.abs(quiet.length / RATE - 1.3) < 0.05, String(quiet.length / RATE));
  const peak = (x: Int16Array): number => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  assert.ok(Math.abs(peak(quiet) / peak(loud) - 1) < 0.1, `${peak(quiet)} ${peak(loud)}`);
  assert.throws(() => finish(new Int16Array(RATE)), /stumm/);
  assert.equal(joinParts([new Int16Array(10), new Int16Array(10)]).length, 20 + Math.round(RATE * 0.35));
});

const answer = (): Response => {
  const x = Int16Array.from([...tone(1), ...tone(1)]);
  return Response.json({ audio_base64: Buffer.from(x.buffer).toString('base64'), voice_segments: [{ dialogue_input_index: 0, start_time_seconds: 0.2, end_time_seconds: 1.2 }, { dialogue_input_index: 1, start_time_seconds: 1.6, end_time_seconds: 2.6 }] });
};

test('request: model, language and a voice per line; waits when ElevenLabs is busy', async () => {
  const sent: { url: string; init: RequestInit }[] = [];
  const fetchFn = (async (url: string, init: RequestInit) => {
    sent.push({ url, init });
    return sent.length === 1 ? new Response('busy', { status: 429 }) : answer();
  }) as unknown as typeof fetch;
  const talk = { lines: [line('a', 1, 'Hei!'), line('b', 0, 'Hallo!')] };
  const out = soundOf(talk, await speak(talk, { key: 'geheim', lang: 'no', voiceIds: ['V0', 'V1'], fetchFn, wait: async () => undefined }));
  assert.equal(out.length, 2);
  assert.equal(sent.length, 2);
  assert.deepEqual(JSON.parse(String(sent[1]!.init.body)), { model_id: 'eleven_v4', language_code: 'no', inputs: [{ text: 'Hei!', voice_id: 'V1' }, { text: 'Hallo!', voice_id: 'V0' }] });
  assert.ok(sent.every((s) => s.url.startsWith('https://api.elevenlabs.io/') && !s.url.includes('geheim')));
});

test('no credit or a wrong key stops the run; the key never appears in a message', async () => {
  const reply = (status: number, text: string) => ({ key: 'geheim', lang: 'de' as const, voiceIds: ['V0'], wait: async () => undefined, fetchFn: (async () => new Response(text, { status })) as unknown as typeof fetch });
  await assert.rejects(speak({ lines: [line('a')] }, reply(401, '{"status":"quota_exceeded"}')), (e: Error) => e instanceof StopError && /aufgebraucht/.test(e.message));
  await assert.rejects(speak({ lines: [line('a')] }, reply(401, 'invalid key geheim')), (e: Error) => e instanceof StopError && !e.message.includes('geheim'));
  await assert.rejects(speak({ lines: [line('a')] }, reply(400, 'bad text')), (e: Error) => !(e instanceof StopError));
});
