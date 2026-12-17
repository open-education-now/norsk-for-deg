import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { speechMatch } from '../../src/domain/grading.ts';
import { lookupWord, sentenceAt, tokenize } from '../../src/domain/lookup.ts';

test('Repeat aloud: punctuation and capitalisation of the recognition do not matter', () => {
  assert.equal(speechMatch('jeg vil gjerne ha en kaffe', 'Jeg vil gjerne ha en kaffe.').ratio, 1);
  const half = speechMatch('jeg vil', 'Jeg vil gjerne ha en kaffe.');
  assert.ok(half.ratio < 0.5);
  assert.deepEqual(half.missing, ['gjerne', 'ha', 'en', 'kaffe']);
  assert.equal(speechMatch('', 'Hei!').ratio, 0);
});

test('Word look-up: base form, forms, endings, phrases', () => {
  const entries = [
    { id: '1', lemma: 'leilighet', forms: ['en leilighet', 'leiligheten', 'leiligheter', 'leilighetene'] },
    { id: '2', lemma: 'å flytte', forms: ['å flytte', 'flytter', 'flyttet', 'har flyttet'] },
    { id: '3', lemma: 'å slå to fluer i en smekk', forms: [] },
    { id: '4', lemma: 'bok', forms: [] },
  ];
  assert.equal(lookupWord('Leilighetene.', entries)[0]?.id, '1');
  assert.equal(lookupWord('flyttet', entries)[0]?.id, '2');
  assert.equal(lookupWord('flytte', entries)[0]?.id, '2');
  assert.equal(lookupWord('smekk', entries)[0]?.id, '3');
  assert.equal(lookupWord('boka', entries)[0]?.id, '4', 'Endung -a');
  assert.deepEqual(lookupWord('xyz', entries), []);
});

test('Split a text and find the sentence for a word', () => {
  const t = 'Hei, Kari! Hvordan går det?';
  assert.deepEqual(tokenize(t).filter((x) => x.word).map((x) => x.text), ['Hei', 'Kari', 'Hvordan', 'går', 'det']);
  assert.equal(tokenize(t).map((x) => x.text).join(''), t);
  assert.equal(sentenceAt(t, t.indexOf('går')), 'Hvordan går det?');
});

test('Tutor microphone: language German or Norwegian, the choice is remembered', async () => {
  const store = new Map<string, string>();
  const langs: string[] = [];
  class FakeRec {
    lang = '';
    onend: (() => void) | null = null;
    start(): void {
      langs.push(this.lang);
      this.onend?.();
    }
    stop(): void {}
  }
  const g = globalThis as unknown as { window?: unknown };
  const before = g.window;
  g.window = {
    webkitSpeechRecognition: FakeRec,
    isSecureContext: true,
    localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) },
  };
  try {
    const stt = await import('../../src/client/lib/stt.ts');
    assert.equal(stt.micLanguage(), 'de');
    stt.recognize({ onFinal: () => undefined }, stt.micLanguage());
    stt.setMicLanguage('no');
    assert.equal(stt.micLanguage(), 'no');
    stt.recognize({ onFinal: () => undefined }, stt.micLanguage());
    stt.recognize({ onFinal: () => undefined });
    assert.deepEqual(langs, ['de-DE', 'nb-NO', 'nb-NO']);
  } finally {
    g.window = before;
  }
});
