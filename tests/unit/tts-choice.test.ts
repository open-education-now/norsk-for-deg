/**
 * Read-aloud voice per device (0.12.3): Piper automatically, otherwise or on request a specific device voice.
 * Browser speech output and the audio element are simulated here (test double), no real browser.
 */
import '../../src/course/use-norwegian.ts';
import { before, test } from 'node:test';
import assert from 'node:assert/strict';

type Voice = { name: string; lang: string; voiceURI: string; localService: boolean };
const voices: Voice[] = [
  { name: 'Henrik', lang: 'nb-NO', voiceURI: 'henrik', localService: true },
  { name: 'Nora', lang: 'nb-NO', voiceURI: 'nora', localService: true },
  { name: 'Anna', lang: 'de-DE', voiceURI: 'anna', localService: true },
];
const spoken: { text: string; voice: Voice; pitch?: number }[] = [];
const played: string[] = [];
const rates: (number | undefined)[] = [];
const store = new Map<string, string>();

let tts: typeof import('../../src/client/lib/tts.ts');

before(async () => {
  const g = globalThis as Record<string, unknown>;
  g.window = {
    localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) },
    speechSynthesis: { getVoices: () => voices, speak: (u: { text: string; voice: Voice; pitch?: number }) => void spoken.push(u), cancel: () => undefined, addEventListener: () => undefined, removeEventListener: () => undefined },
  };
  g.SpeechSynthesisUtterance = class {
    text: string;
    voice?: Voice;
    lang = '';
    rate = 1;
    pitch?: number;
    constructor(text: string) {
      this.text = text;
    }
  };
  g.Audio = class {
    src = '';
    preload = '';
    onended: unknown = null;
    onerror: unknown = null;
    play(): Promise<void> {
      played.push(this.src);
      rates.push((this as { playbackRate?: number }).playbackRate);
      return Promise.resolve();
    }
    pause(): void {}
  };
  g.fetch = () => Promise.resolve(new Response(''));
  tts = await import('../../src/client/lib/tts.ts');
  tts.configureServerTts({ server: true, voices: ['Talesyntese', 'Vox'] });
});

test('Automatic: with Piper the server speaks', () => {
  tts.setPreferredDeviceVoice(null);
  played.length = 0;
  spoken.length = 0;
  assert.equal(tts.speak('Hei!'), true);
  assert.equal(played.length, 1);
  assert.match(played[0]!, /^\/api\/tts\?/);
  assert.equal(spoken.length, 0);
});

test('Device voice chosen (e.g. Nora): the browser speaks with exactly this voice, also first in dialogues', () => {
  tts.setPreferredDeviceVoice('nora');
  played.length = 0;
  spoken.length = 0;
  tts.speak('Hei!');
  assert.equal(played.length, 0);
  assert.equal(spoken[0]!.voice.name, 'Nora');
  assert.deepEqual(tts.norwegianVoices().map((v) => v.name), ['Nora', 'Henrik']);
  spoken.length = 0;
  // 0.15.2: lines one after another (next after „onend“), Kari → female voice, Ola → male voice
  tts.speakLines([{ text: 'Hei!', speaker: 'Kari' }, { text: 'Hei, Kari!', speaker: 'Ola' }]);
  (spoken[0] as unknown as { onend: () => void }).onend();
  assert.deepEqual(spoken.map((u) => u.voice.name), ['Nora', 'Henrik']);
  // even if the man speaks first, he gets the male voice
  spoken.length = 0;
  tts.speakLines([{ text: 'Hei!', speaker: 'Ola' }, { text: 'Hei, Ola!', speaker: 'Kari' }]);
  (spoken[0] as unknown as { onend: () => void }).onend();
  assert.deepEqual(spoken.map((u) => u.voice.name), ['Henrik', 'Nora']);
});

test('Chosen voice missing on the device: back to Piper instead of silence', () => {
  tts.setPreferredDeviceVoice('gibt-es-nicht');
  played.length = 0;
  spoken.length = 0;
  tts.speak('Hei!');
  assert.equal(played.length, 1);
  assert.equal(spoken.length, 0);
  tts.setPreferredDeviceVoice(null);
});

test('Stop in the middle of a dialogue (pause button of the listening exercise) does not play the next line (0.15.6)', () => {
  tts.setPreferredDeviceVoice('nora');
  spoken.length = 0;
  let ended = 0;
  tts.speakLines([{ text: 'Hei!', speaker: 'Kari' }, { text: 'Hei, Kari!', speaker: 'Ola' }, { text: 'Ha det!', speaker: 'Kari' }], { onEnd: () => ended++ });
  assert.equal(spoken.length, 1);
  tts.stopSpeaking();
  // The browser reports the end of the aborted line – nothing may come after that
  (spoken[0] as unknown as { onend: () => void }).onend();
  assert.equal(spoken.length, 1);
  assert.equal(ended, 1);
  tts.setPreferredDeviceVoice(null);
});

test('1.7.3: recordings come before Piper; Piper reads the rest at the right speed; „always Piper“ and device voices still work', async () => {
  const { audioKey } = await import('../../src/domain/prerender.ts');
  const voiceList = [
    { id: 'f1', label: 'Frau A' },
    { id: 'm1', label: 'Mann A' },
  ];
  const files = voiceList.flatMap((v) => ['Hei!', 'Ha det!'].map((x) => audioKey(v.id, x)));
  const before = globalThis.fetch;
  globalThis.fetch = (() => Promise.resolve(new Response(JSON.stringify({ version: 1, voices: voiceList, files })))) as typeof fetch;
  await tts.loadPrerender('/app/audio/');
  globalThis.fetch = before;
  tts.setPreferredDeviceVoice(null);
  played.length = rates.length = spoken.length = 0;
  tts.speak('Hei!', 0.6);
  assert.match(played.at(-1)!, /^\/app\/audio\//);
  assert.ok(rates.at(-1)! < 0.7, 'recording played slowly');
  tts.speak('Dette er min egen tekst.', 0.6);
  assert.match(played.at(-1)!, /^\/api\/tts\?.*rate=0\.6/);
  assert.equal(rates.at(-1), 1, 'Piper speaks slowly by itself – not slowed down twice');
  // dialogue: recordings only if every line has one
  tts.speakLines([{ text: 'Hei!', speaker: 'Kari' }, { text: 'Ha det!', speaker: 'Ola' }]);
  assert.match(played.at(-1)!, /^\/app\/audio\//);
  const recorded = played.length;
  tts.speakLines([{ text: 'Hei!', speaker: 'Kari' }, { text: 'Uten opptak.', speaker: 'Ola' }]);
  assert.ok(!played.slice(recorded).some((x) => x.startsWith('/app/audio/')), 'not half a dialogue from recordings');
  assert.equal(spoken.at(-1)!.voice.name, 'Nora', 'Piper has only men here – the woman gets the voice of the device');
  tts.setPiperOnly(true);
  tts.speak('Hei!');
  assert.match(played.at(-1)!, /^\/api\/tts\?/);
  tts.setPiperOnly(false);
  tts.setPreferredDeviceVoice('nora');
  const count = played.length;
  tts.speak('Hei!');
  assert.equal(played.length, count);
  assert.equal(spoken.at(-1)!.voice.name, 'Nora');
  tts.setPreferredDeviceVoice(null);
});
