/**
 * Speech recognition (0.16.3): on the iPhone the microphone often only worked once per exercise.
 * A test double of the browser recognition imitates Safari's behaviour (no „end“ by itself, results never final,
 * only the first object recognises anything). The real iPhone is not tested here.
 */
import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

type Handler<T> = ((e: T) => void) | null;
interface ResultEvent {
  resultIndex: number;
  results: { length: number; [i: number]: { isFinal: boolean; 0: { transcript: string } } };
}

class FakeRecognition {
  static created: FakeRecognition[] = [];
  /** like Safari: no „end“ after stop() */
  static endOnStop = true;
  /** like Safari: start() of a running object throws */
  lang = '';
  interimResults = false;
  continuous = false;
  maxAlternatives = 1;
  onresult: Handler<ResultEvent> = null;
  onerror: Handler<{ error: string }> = null;
  onend: (() => void) | null = null;
  running = false;
  starts = 0;
  constructor() {
    FakeRecognition.created.push(this);
  }
  start(): void {
    if (this.running) throw new Error('InvalidStateError');
    this.running = true;
    this.starts++;
  }
  stop(): void {
    if (!this.running) return;
    if (FakeRecognition.endOnStop) this.end();
  }
  abort(): void {
    if (!this.running) return;
    this.end();
  }
  end(): void {
    this.running = false;
    this.onend?.();
  }
  say(text: string, isFinal: boolean): void {
    this.onresult?.({ resultIndex: 0, results: { length: 1, 0: { isFinal, 0: { transcript: text } } } });
  }
}

const w = globalThis as unknown as { window?: unknown };
let stt: typeof import('../../src/client/lib/stt.ts');

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

beforeEach(async () => {
  FakeRecognition.created = [];
  FakeRecognition.endOnStop = true;
  w.window = { isSecureContext: true, webkitSpeechRecognition: FakeRecognition, localStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined } };
  stt ??= await import('../../src/client/lib/stt.ts');
  stt.resetRecognitionForTests();
  Object.assign(stt.STT_TIMING, { silenceMs: 20, maxMs: 500, endWatchdogMs: 30 });
});

afterEach(() => {
  delete w.window;
});

function run() {
  const log = { finals: [] as string[], errors: [] as string[], ends: 0 };
  const stop = stt.recognize({ onFinal: (t) => log.finals.push(t), onError: (m) => log.errors.push(m), onEnd: () => log.ends++ });
  return { log, stop };
}

describe('speech recognition (iPhone safeguards)', () => {
  it('works several times in a row and reuses one recognition object', () => {
    for (const word of ['hei', 'takk', 'ha det']) {
      const { log } = run();
      const rec = FakeRecognition.created.at(-1)!;
      rec.say(word, true);
      rec.end();
      assert.deepEqual(log.finals, [word]);
      assert.equal(log.ends, 1);
    }
    assert.equal(FakeRecognition.created.length, 1, 'Safari only recognises with the first object');
    assert.equal(FakeRecognition.created[0]!.starts, 3);
  });

  it('uses the interim text when the browser never marks a result as final', () => {
    const { log, stop } = run();
    FakeRecognition.created[0]!.say('jeg heter', false);
    stop();
    assert.deepEqual(log.finals, ['jeg heter']);
  });

  it('ends by itself after a pause in speaking', async () => {
    const { log } = run();
    FakeRecognition.created[0]!.say('god morgen', false);
    await wait(80);
    assert.deepEqual(log.finals, ['god morgen']);
    assert.equal(log.ends, 1);
  });

  it('finishes even if „end“ never comes – the next attempt works again', async () => {
    FakeRecognition.endOnStop = false;
    const first = run();
    FakeRecognition.created[0]!.say('hei', false);
    first.stop();
    assert.equal(first.log.ends, 0, 'still waiting for „end“');
    await wait(80);
    assert.deepEqual(first.log.finals, ['hei']);
    assert.equal(first.log.ends, 1, 'the button no longer stays on „listening“');

    FakeRecognition.endOnStop = true;
    const second = run();
    const rec = FakeRecognition.created.at(-1)!;
    rec.say('takk', true);
    rec.end();
    assert.deepEqual(second.log.finals, ['takk']);
  });

  it('a new start ends a running recognition without delivering its text', () => {
    const first = run();
    FakeRecognition.created[0]!.say('gammel', false);
    const second = run();
    assert.equal(first.log.ends, 1);
    assert.deepEqual(first.log.finals, []);
    const rec = FakeRecognition.created.at(-1)!;
    assert.notEqual(rec, FakeRecognition.created[0], 'late events of the old object must not disturb');
    rec.say('ny', true);
    rec.end();
    assert.deepEqual(second.log.finals, ['ny']);
  });

  it('stop(true) discards the text (page left)', () => {
    const { log, stop } = run();
    FakeRecognition.created[0]!.say('hei', false);
    stop(true);
    assert.deepEqual(log.finals, []);
    assert.equal(log.ends, 1);
  });

  it('retries with a new object if the shared one cannot start', () => {
    run().stop(true);
    const stuck = FakeRecognition.created[0]!;
    stuck.running = true; // e.g. Safari still holds it
    const { log } = run();
    const rec = FakeRecognition.created.at(-1)!;
    assert.notEqual(rec, stuck);
    rec.say('hallo', true);
    rec.end();
    assert.deepEqual(log.finals, ['hallo']);
    assert.deepEqual(log.errors, []);
  });

  it('reports an unexpected interruption instead of staying silent', () => {
    const { log } = run();
    const rec = FakeRecognition.created[0]!;
    rec.onerror?.({ error: 'aborted' });
    rec.end();
    assert.equal(log.errors.length, 1);
    assert.match(log.errors[0]!, /unterbrochen/);
    assert.equal(log.ends, 1);
  });
});
