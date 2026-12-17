/** 0.29.0: introductions in small parts with a quick question – checked for all lessons. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content/index.ts';
import { introParts } from '../../src/domain/intro-parts.ts';
import { displayLemma } from '../../src/domain/display-lemma.ts';

const c = loadContent();
const vocab = new Map(c.vocabulary.map((v) => [v.id, v]));
const parts = (l: (typeof c.lessons)[number]) =>
  introParts({ intro: l.intro, examples: l.examples, vocabulary: l.vocabularyIds.map((id) => vocab.get(id)!).map((v) => ({ no: displayLemma(v), lemma: v.lemma, de: v.meaningDe })) });

test('Every lesson: nothing is lost – all sections and every example exactly once', () => {
  for (const l of c.lessons) {
    const p = parts(l);
    assert.deepEqual(p.map((x) => x.heading), l.intro.map((x) => x.heading), l.id);
    assert.deepEqual(p.flatMap((x) => x.examples.map((e) => e.no)).sort(), l.examples.map((e) => e.no).sort(), l.id);
  }
});

test('Quick questions: three different options, the marked one is the meaning of the word, at least one per lesson', () => {
  for (const l of c.lessons) {
    const p = parts(l);
    const checks = p.flatMap((x) => (x.check ? [x.check] : []));
    assert.ok(checks.length >= 1, `${l.id}: no quick question`);
    assert.equal(new Set(checks.map((x) => x.no)).size, checks.length, `${l.id}: asked twice`);
    const de = new Map<string, string>([...l.examples.map((e): [string, string] => [e.no, e.de]), ...l.vocabularyIds.map((id): [string, string] => [displayLemma(vocab.get(id)!), vocab.get(id)!.meaningDe])]);
    for (const q of checks) {
      assert.equal(q.options.length, 3);
      assert.equal(new Set(q.options).size, 3, `${l.id}: ${q.no}`);
      assert.equal(q.options[q.correct], de.get(q.no), `${l.id}: ${q.no}`);
    }
  }
});

test('First lesson: „Begrüßen“ with its sentences; without words there is still no crash', () => {
  const p = parts(c.lessons[0]!);
  assert.equal(p[1]!.check?.no, 'hei');
  assert.ok(p[1]!.examples.some((e) => e.no === 'God morgen!'));
  assert.equal(introParts({ intro: [{ heading: 'X', body: 'Nur Text.' }], examples: [] })[0]!.check, null);
});
