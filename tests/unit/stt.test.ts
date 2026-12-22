/**
 * Speech recognition: on the iPhone the microphone often only worked for the first task of an exercise.
 * Cause: WebKit bug 321436 (iOS 26.6/27) – after the first recognition the next ones start but stay „deaf“.
 * Workaround (0.16.5): on the iPhone a spoken cue before every further recognition and never cutting a recognition.
 * Test doubles imitate the browser recognition and speech output; the real iPhone is not tested here.
 */
import '../../src/course/use-norwegian.ts';
import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

type Handler<T> = ((e: T) => void) | null;
interface ResultEvent {
  resultIndex: number;
  results: { length: number; [i: number]: { isFinal: boolean; 0: { transcript: string } } };
}

/** journal of everything that happened, in order */
let journal: string[] = [];

class FakeRecognition {
  static created: FakeRecognition[] = [];
  /** false: like Safari sometimes – no „end“ after stop() */
  static endOnStop = true;
  lang = '';
  interimResults = false;
  continuous = false;
  maxAlternatives = 1;
  onresult: Handler<ResultEvent> = null;
  onerror: Handler<{ error: string }> = null;
  onend: (() => void) | null = null;
  running = false;
  constructor() {
    FakeRecognition.created.push(this);
  }
  start(): void {
    if (this.running) throw new Error('InvalidStateError');
    this.running = true;
    journal.push('start');
  }
  stop(): void {
    journal.push('stop');
    if (this.running && FakeRecognition.endOnStop) this.end();
  }
  abort(): void {
    journal.push('abort');
    if (this.running) this.end();
  }
  end(): void {
    this.running = false;
    this.onend?.();
  }
  say(text: string, isFinal: boolean): void {
    this.onresult?.({ resultIndex: 0, results: { length: 1, 0: { isFinal, 0: { transcript: text } } } });
  }
}

class FakeUtterance {
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  lang = '';
  rate = 1;
  constructor(public text: string) {}
}
const fakeSynthesis = {
  cancel: () => undefined,
  speak: (u: FakeUtterance) => {
    journal.push(`cue:${u.text}`);
    setTimeout(() => u.onend?.(), 10);
  },
};

const g = globalThis as unknown as { window?: unknown };
const realNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
let stt: typeof import('../../src/client/lib/stt.ts');

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const last = () => FakeRecognition.created.at(-1)!;

function setDevice(userAgent: string): void {
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent, maxTouchPoints: userAgent.includes('iPhone') ? 5 : 0 }, configurable: true });
}

beforeEach(async () => {
  FakeRecognition.created = [];
  FakeRecognition.endOnStop = true;
  journal = [];
  g.window = {
    isSecureContext: true,
    webkitSpeechRecognition: FakeRecognition,
    speechSynthesis: fakeSynthesis,
    SpeechSynthesisUtterance: FakeUtterance,
    localStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
  };
  stt ??= await import('../../src/client/lib/stt.ts');
  stt.resetRecognitionForTests();
  Object.assign(stt.STT_TIMING, { silenceMs: 20, maxMs: 500, endWatchdogMs: 30, appleAfterCueMs: 5, appleCueFallbackMs: 200, appleMaxMs: 300, appleWaitMs: 100 });
});

afterEach(() => {
  delete g.window;
  if (realNavigator) Object.defineProperty(globalThis, 'navigator', realNavigator);
});

function run() {
  const log = { finals: [] as string[], errors: [] as string[], ends: 0 };
  const stop = stt.recognize({ onFinal: (t) => log.finals.push(t), onError: (m) => log.errors.push(m), onEnd: () => log.ends++ });
  return { log, stop };
}

describe('speech recognition on the PC/Android', () => {
  beforeEach(() => setDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0'));

  it('works several times in a row', () => {
    for (const word of ['hei', 'takk', 'ha det']) {
      const { log } = run();
      last().say(word, true);
      last().end();
      assert.deepEqual(log.finals, [word]);
      assert.equal(log.ends, 1);
    }
    assert.ok(!journal.some((j) => j.startsWith('cue')), 'no spoken cue outside the iPhone');
  });

  it('uses the interim text when the browser never marks a result as final', () => {
    const { log, stop } = run();
    last().say('jeg heter', false);
    stop();
    assert.deepEqual(log.finals, ['jeg heter']);
  });

  it('ends by itself after a pause in speaking', async () => {
    const { log } = run();
    last().say('god morgen', false);
    await wait(80);
    assert.deepEqual(log.finals, ['god morgen']);
    assert.equal(log.ends, 1);
  });

  it('finishes even if „end“ never comes – the next attempt works again', async () => {
    FakeRecognition.endOnStop = false;
    const first = run();
    last().say('hei', false);
    first.stop();
    assert.equal(first.log.ends, 0, 'still waiting for „end“');
    await wait(80);
    assert.deepEqual(first.log.finals, ['hei']);
    assert.equal(first.log.ends, 1, 'the button no longer stays on „listening“');
    FakeRecognition.endOnStop = true;
    const second = run();
    last().say('takk', true);
    last().end();
    assert.deepEqual(second.log.finals, ['takk']);
  });

  it('a new start ends a running recognition without delivering its text', () => {
    const first = run();
    last().say('gammel', false);
    const second = run();
    assert.equal(first.log.ends, 1);
    assert.deepEqual(first.log.finals, []);
    last().say('ny', true);
    last().end();
    assert.deepEqual(second.log.finals, ['ny']);
  });

  it('stop(true) discards the text (page left)', () => {
    const { log, stop } = run();
    last().say('hei', false);
    stop(true);
    assert.deepEqual(log.finals, []);
    assert.equal(log.ends, 1);
  });

  it('reports an unexpected interruption instead of staying silent', () => {
    const { log } = run();
    last().onerror?.({ error: 'aborted' });
    last().end();
    assert.equal(log.errors.length, 1);
    assert.match(log.errors[0]!, /unterbrochen/);
  });
});

describe('speech recognition on the iPhone (WebKit bug 321436)', () => {
  beforeEach(() => setDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/605.1.15 Version/27.2 Mobile/15E148 Safari/604.1'));

  it('detects iPhone, iPad and iPads that report themselves as a Mac', () => {
    assert.ok(stt.isAppleMobile());
    Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605', maxTouchPoints: 5 }, configurable: true });
    assert.ok(stt.isAppleMobile(), 'iPad in desktop mode');
    Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605', maxTouchPoints: 0 }, configurable: true });
    assert.ok(!stt.isAppleMobile(), 'a real Mac is not affected');
  });

  it('the first recognition starts directly in the tap, every further one after a spoken cue', async () => {
    const first = run();
    assert.deepEqual(journal, ['start'], 'first one: no cue, start immediately');
    last().say('Hei!', false);
    last().end();
    assert.deepEqual(first.log.finals, ['Hei!']);

    for (const word of ['God morgen.', 'Takk.', 'Ha det bra!']) {
      journal = [];
      const next = run();
      assert.deepEqual(journal, ['cue:Jetzt du.'], 'cue first, the recognition waits for its end');
      // wait for the start itself, not for a fixed time – a busy computer needs longer
      for (let i = 0; i < 200 && !journal.includes('start'); i++) await wait(10);
      assert.deepEqual(journal, ['cue:Jetzt du.', 'start']);
      last().say(word, false);
      last().end();
      assert.deepEqual(next.log.finals, [word]);
    }
  });

  it('never cuts a recognition – not after silence, not on tap, not when leaving the page', async () => {
    const a = run();
    last().say('hei', false);
    await wait(60);
    assert.equal(a.log.ends, 0, 'no stop after silence (would make later recognitions deaf)');
    a.stop();
    assert.deepEqual(a.log.finals, ['hei'], 'a tap takes what was heard so far');
    assert.equal(a.log.ends, 1, 'the button is free again');
    const b = run();
    b.stop(true);
    assert.ok(!journal.includes('stop') && !journal.includes('abort'), journal.join(','));
  });

  it('a new tap waits until the previous recognition has really ended', async () => {
    stt.STT_TIMING.appleWaitMs = 2000;
    const a = run();
    last().say('hei', false);
    a.stop(); // button free, the recognition itself still runs
    const firstRec = last();
    journal = [];
    const b = run();
    await wait(250);
    assert.deepEqual(journal, [], 'nothing starts while the old recognition still runs');
    firstRec.end();
    await wait(200);
    assert.deepEqual(journal, ['cue:Jetzt du.', 'start']);
    last().say('takk', false);
    last().end();
    assert.deepEqual(b.log.finals, ['takk']);
  });

  it('frees the button if Safari never reports the end', async () => {
    const a = run();
    last().say('hei', false);
    await wait(350);
    assert.equal(a.log.ends, 1);
    assert.deepEqual(a.log.finals, ['hei']);
  });

  it('starts anyway if the cue reports no end', async () => {
    run().stop();
    last().end();
    const silent = { cancel: () => undefined, speak: () => journal.push('cue (no end)') };
    (g.window as { speechSynthesis: unknown }).speechSynthesis = silent;
    journal = [];
    run();
    await wait(260);
    assert.deepEqual(journal, ['cue (no end)', 'start']);
  });
});

describe('iPhone: keyboard dictation instead of the app microphone (0.16.6)', () => {
  let store: Record<string, string>;
  beforeEach(() => {
    store = {};
    (g.window as { localStorage: unknown }).localStorage = {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => void (store[k] = v),
      removeItem: (k: string) => void delete store[k],
    };
  });

  it('uses the keyboard dictation on the iPhone by default', () => {
    setDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/605.1.15');
    assert.equal(stt.appleMicMode(), 'dictation');
    assert.ok(stt.keyboardDictation());
  });

  it('remembers the choice „try the app microphone anyway“ and back', () => {
    setDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/605.1.15');
    stt.setAppleMicMode('app');
    assert.ok(!stt.keyboardDictation());
    stt.setAppleMicMode('dictation');
    assert.ok(stt.keyboardDictation());
  });

  it('Android uses the keyboard dictation like the iPhone (0.25.0), the PC keeps the app microphone', () => {
    setDevice('Mozilla/5.0 (Linux; Android 15) Chrome/140.0 Mobile');
    assert.ok(stt.isAndroid());
    assert.ok(stt.keyboardDictation());
    assert.ok(!stt.isAppleMobile(), 'no iPhone workaround on Android');
    stt.setAppleMicMode('app');
    assert.ok(!stt.keyboardDictation(), 'app microphone selectable on Android too');
    stt.setAppleMicMode('dictation');
    setDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0');
    assert.ok(!stt.keyboardDictation());
  });
});
