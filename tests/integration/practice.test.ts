/**
 * Listening, speaking, reading (H-01, S-01/S-02, L-01): practice sets as sessions, dictation and
 * repeat-aloud grading, progress, word look-up, own texts, AI analysis (with TEST MOCK).
 */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client, reqId, startTestApp } from '../server-helpers.ts';
import type { AiProvider, AiRequest, AiResponse } from '../../src/ai/provider.ts';

class MockProvider implements AiProvider {
  readonly name = 'test-mock';
  queue: string[] = [];
  calls: AiRequest[] = [];
  async complete(req: AiRequest): Promise<AiResponse> {
    this.calls.push(req);
    const next = this.queue.shift();
    if (next === undefined) throw new Error('Mock-Queue leer');
    return { text: next, inputTokens: 100, outputTokens: 50, model: req.model };
  }
}

const mock = new MockProvider();
let app: Awaited<ReturnType<typeof startTestApp>>;
let c: Client;

before(async () => {
  app = await startTestApp({ aiProvider: mock, env: { AI_PROVIDER: 'ollama' } });
  c = new Client(app.base);
  await c.post('/api/auth/register', { username: 'hoerer', password: 'geheim123', displayName: 'Hörer' });
});
after(async () => {
  await app.close();
});

interface Step {
  kind: string;
  exercise?: { id: string; type: string; view: Record<string, unknown> };
}

test('Listening: overview with 13 dialogues, practice set as session, dictation graded, progress saved', async () => {
  const list = (await c.get('/api/listening')).data.items as { id: string; level: string; exerciseIds: string[]; stats: { done: number } }[];
  assert.equal(list.length, 13);
  assert.deepEqual([...new Set(list.map((i) => i.level))], ['A0', 'A1', 'A2', 'B1', 'B2', 'C1']);
  const item = list.find((i) => i.id === 'h-a1-01')!;
  assert.equal(item.stats.done, 0);

  const s = (await c.post('/api/sessions', { minutes: 10, mode: 'practice', practiceId: 'h-a1-01' })).data;
  assert.equal(s.steps.length, item.exerciseIds.length, 'alle Aufgaben des Sets, keine Karten oder Lektionen');
  let dictations = 0;
  for (let i = 0; i < s.steps.length; i++) {
    const step = (await c.get(`/api/sessions/${s.id}`)).data.current as Step;
    const ex = step.exercise!;
    assert.ok(item.exerciseIds.includes(ex.id));
    if (ex.type === 'dictation') {
      dictations++;
      assert.equal(typeof ex.view.listen, 'string');
      assert.equal('accepted' in ex.view, false, 'keine Lösung in der Ansicht');
      const r = (await c.post(`/api/sessions/${s.id}/steps/${i}/answer`, { requestId: reqId(), answer: { text: String(ex.view.listen).toLowerCase().replace(/[.?]/g, '') }, durationMs: 1000 })).data;
      assert.equal(r.current.attempt.result, 'correct', 'Groß-/Kleinschreibung und Satzzeichen egal');
    } else {
      assert.equal(ex.type, 'multiple_choice');
      assert.equal(typeof ex.view.listen, 'string', 'Hörfrage hat einen Text zum Abspielen');
      await c.post(`/api/sessions/${s.id}/steps/${i}/answer`, { requestId: reqId(), answer: { index: 0 }, durationMs: 1000 });
    }
    await c.post(`/api/sessions/${s.id}/advance`, { from: i });
  }
  assert.equal(dictations, 2);
  const after = (await c.get('/api/listening')).data.items.find((i: { id: string }) => i.id === 'h-a1-01');
  assert.equal(after.stats.done, item.exerciseIds.length);
  assert.ok(after.stats.correct >= 2);
  const stats = (await c.get('/api/stats')).data;
  assert.ok(JSON.stringify(stats).includes('listening'));
  // 1.8.0 week review from the same answers
  assert.equal(stats.weekReview.days.length, 7);
  assert.ok(stats.weekReview.answers >= item.exerciseIds.length);
  assert.ok(stats.weekReview.activeDays >= 1);
  assert.ok(stats.weekReview.streak >= 1);
});

test('Speaking: sets and scenarios; repeat-aloud is graded by recognised words (no pronunciation score)', async () => {
  const d = (await c.get('/api/speaking')).data;
  assert.ok(d.sets.length >= 8);
  assert.deepEqual(d.scenarios.map((x: { id: string }) => x.id).slice(0, 6), ['kafe', 'butikk', 'leilighet', 'lege', 'jobbintervju', 'arbeidsplass']);
  assert.ok(d.scenarios.some((x: { kind: string }) => x.kind === 'exam'));
  const s = (await c.post('/api/sessions', { minutes: 10, mode: 'practice', practiceId: 's-a1-02', replace: true })).data;
  const step = (await c.get(`/api/sessions/${s.id}`)).data.current as Step;
  assert.equal(step.exercise!.type, 'speak');
  const target = String(step.exercise!.view.text);
  // speech recognition often returns lower case without punctuation
  const ok = (await c.post(`/api/sessions/${s.id}/steps/0/answer`, { requestId: reqId(), answer: { text: target.toLowerCase().replace(/[.?!]/g, '') }, durationMs: 800 })).data;
  assert.equal(ok.current.attempt.result, 'correct');
  assert.match(JSON.stringify(ok.current.attempt.feedback), /keine Aussprachebewertung/);
  await c.post(`/api/sessions/${s.id}/advance`, { from: 0 });
  const step2 = (await c.get(`/api/sessions/${s.id}`)).data.current as Step;
  const words = String(step2.exercise!.view.text).split(' ');
  const half = (await c.post(`/api/sessions/${s.id}/steps/1/answer`, { requestId: reqId(), answer: { text: words.slice(0, Math.ceil(words.length * 0.6)).join(' ') }, durationMs: 800 })).data;
  assert.equal(half.current.attempt.result, 'almost');
  assert.match(JSON.stringify(half.current.attempt.feedback), /Nicht erkannt/);
});

test('Unknown practice set → 404; mode practice without set → 400', async () => {
  assert.equal((await c.post('/api/sessions', { minutes: 10, mode: 'practice', practiceId: 'h-x9-99', replace: true })).status, 404);
  assert.equal((await c.post('/api/sessions', { minutes: 10, mode: 'practice', replace: true })).status, 400);
});

test('Reading: word look-up finds the base form for inflected forms', async () => {
  const r = (await c.get('/api/reading/lookup?w=Leiligheten,')).data;
  assert.equal(r.matches[0].lemma, 'leilighet');
  assert.equal(r.matches[0].display, 'en leilighet');
  assert.equal((await c.get('/api/reading/lookup?w=flyttet')).data.matches[0].lemma, 'å flytte');
  assert.equal((await c.get('/api/reading/lookup?w=qwertz')).data.matches.length, 0);
  const add = await c.post(`/api/vocabulary/${r.matches[0].id}/add`, {});
  assert.equal(add.status, 200);
  assert.equal((await c.get('/api/reading/lookup?w=leiligheten')).data.matches[0].inDictionary, true);
});

test('Reading: save own text, read it, AI analysis (mock) is saved, word explanation, ownership check, delete', async () => {
  assert.equal((await c.post('/api/reading/texts', { title: '', body: '   ' })).status, 400);
  const t = (await c.post('/api/reading/texts', { title: 'Mitt nabolag', body: 'Jeg bor i en liten by. Naboene mine er hyggelige.' })).data;
  assert.equal(t.title, 'Mitt nabolag');
  const ov = (await c.get('/api/reading')).data;
  assert.equal(ov.ownTexts.length, 1);
  assert.equal(ov.lessonTexts.length, 46); // since 0.7.0 every lesson has a reading text (0.30.0: 46 lessons)

  mock.queue.push(
    JSON.stringify({
      summary_de: 'Die Person wohnt in einer kleinen Stadt und hat nette Nachbarn.',
      level_estimate: 'A1',
      sentences: [
        { no: 'Jeg bor i en liten by.', de: 'Ich wohne in einer kleinen Stadt.' },
        { no: 'Naboene mine er hyggelige.', de: 'Meine Nachbarn sind nett.' },
      ],
      questions: [{ question: 'Wie sind die Nachbarn?', answer: 'Nett.' }],
      uncertainty: null,
    }),
  );
  const a = (await c.post(`/api/reading/texts/${t.id}/analyze`, {})).data;
  assert.equal(a.sentences.length, 2);
  assert.match(String(mock.calls.at(-1)!.messages[0]!.content), /<text>/);
  assert.equal((await c.get(`/api/reading/texts/${t.id}`)).data.analysis.level_estimate, 'A1');

  mock.queue.push(JSON.stringify({ lemma: 'nabolag', pos: 'subst', gender: 'n', meaning_de: 'Nachbarschaft', meaning_in_context: 'die Wohngegend des Erzählers', forms: ['et nabolag', 'nabolaget'], uncertainty: null }));
  const e = (await c.post('/api/reading/explain', { word: 'nabolag', sentence: 'Mitt nabolag er fint.' })).data;
  assert.equal(e.lemma, 'nabolag');

  const other = new Client(app.base);
  await other.post('/api/auth/register', { username: 'fremd', password: 'geheim123', displayName: 'Fremd' });
  assert.equal((await other.get(`/api/reading/texts/${t.id}`)).status, 404);
  assert.equal((await other.req('DELETE', `/api/reading/texts/${t.id}`)).status, 404);
  assert.ok(JSON.stringify((await c.get('/api/export')).data.user_texts).includes('Mitt nabolag'));
  assert.equal((await c.req('DELETE', `/api/reading/texts/${t.id}`)).status, 200);
  assert.equal((await c.get('/api/reading')).data.ownTexts.length, 0);
});
