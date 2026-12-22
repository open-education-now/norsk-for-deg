/** Example sentences for all lesson words, flashcards with a gap in the sentence, comprehension questions from B1 in Norwegian (1.6.0). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../../src/course/use-norwegian.ts';
import { localizeContent } from '../../src/client/i18n/content.ts';
import { EN_PACK } from '../../src/client/i18n/en-pack.ts';
import { setLangValue } from '../../src/client/i18n/index.ts';
import { registerPack } from '../../src/client/i18n/registry.ts';
import { EXAMPLES_NO } from '../../src/content/examples-no.ts';
import { german } from '../../src/course/german.ts';
import { norwegian } from '../../src/course/norwegian.ts';
import { loc } from '../../src/course/text.ts';
import { attachExamples, checkCard, gapForCard, parseExampleLines, splitAtGap } from '../../src/domain/gap-cards.ts';

registerPack('en', EN_PACK);

test('every word of the lessons has an example sentence, every marked gap is found', () => {
  for (const c of [norwegian, german]) {
    const content = c.loadContent();
    const byId = new Map(content.vocabulary.map((v) => [v.id, v]));
    const ids = new Set(content.lessons.flatMap((l) => l.vocabularyIds));
    assert.deepEqual([...ids].filter((id) => !byId.get(id)?.examples.length), [], `${c.id}: without example`);
    const broken = content.vocabulary.flatMap((v) => v.examples.filter((e) => e.gap && !splitAtGap(e)).map((e) => `${v.id}: ${e.no}`));
    assert.deepEqual(broken, []);
    const withGap = [...ids].filter((id) => byId.get(id)!.examples.some((e) => splitAtGap(e))).length;
    assert.ok(withGap / ids.size > 0.95, `${c.id}: ${withGap} of ${ids.size} with gap`);
    // one sentence once: a double would be read out twice in the introduction
    for (const v of content.vocabulary) assert.equal(new Set(v.examples.map((e) => e.no)).size, v.examples.length, v.id);
  }
});

test('the sentences are translated: Norwegian course into English, German course into English and Norwegian', () => {
  setLangValue('en');
  const v = norwegian.loadContent().vocabulary;
  const lines = parseExampleLines(EXAMPLES_NO, 'v.').filter((l) => l.en);
  assert.ok(lines.length > 500);
  const missing = lines.filter((l) => localizeContent({ de: l.other! }).de !== l.en);
  // the same German sentence may already have another English wording in the course
  assert.deepEqual(missing.filter((l) => localizeContent({ de: l.other! }).de === l.other).map((l) => l.id), []);
  assert.ok(v.length > 500);
  setLangValue('de');
  for (const w of german.loadContent().vocabulary) for (const e of w.examples) if (e.gap) assert.notEqual(loc(e.de, 'en'), loc(e.de, 'no'), `${w.id}: ${e.no}`);
});

const HUS = [{ no: 'Huset er stort, men dette hus er lite.', de: 'x', gap: 'hus' }];

test('gap: whole word only, every second review, only from the meaning to the word', () => {
  assert.deepEqual(splitAtGap(HUS[0]!), { before: 'Huset er stort, men dette ', after: ' er lite.', de: 'x' });
  assert.equal(splitAtGap({ no: 'Vi bor i Norge.', de: 'x' }), null);
  const card = (reps: number, direction = 'de_no') => gapForCard({ direction, reps }, HUS)?.word ?? null;
  assert.deepEqual([0, 1, 2, 3].map((n) => card(n)), [null, 'hus', null, 'hus']);
  assert.equal(card(1, 'no_de'), null);
  assert.equal(gapForCard({ direction: 'de_no', reps: 2 }, HUS, true)?.word, 'hus', 'just rated: still the same card');
});

test('check: the form of the sentence counts, the base form is „almost“', () => {
  const accepted = ['et hus', 'hus'];
  assert.deepEqual(checkCard('huset', accepted, 'no', 'huset'), { kind: 'exact', suggestion: 3 });
  assert.deepEqual(checkCard('et hus', accepted, 'no', 'husene'), { kind: 'form', suggestion: 2 });
  assert.equal(checkCard('bil', accepted, 'no', 'huset').suggestion, 1);
  assert.deepEqual(checkCard('hus', accepted, 'no'), { kind: 'exact', suggestion: 3 });
});

test('unreadable or unknown lines are reported', () => {
  assert.throws(() => parseExampleLines('a | Ohne Lücke', 'v.'));
  assert.throws(() => parseExampleLines('a | Et [hus] | A house', 'v.'));
  assert.deepEqual(attachExamples([], parseExampleLines('a | Et [hus].', 'v.'), (l) => l.en!), ['Beispielsatz: unbekannte Vokabel v.a']);
});

test('comprehension questions from B1 upwards are in Norwegian, with the translation next to them', () => {
  const c = norwegian.loadContent();
  const translated = c.exercises.filter((e) => 'translation' in e.payload && typeof e.payload.translation === 'object');
  assert.equal(translated.length, 67);
  for (const e of translated) {
    const p = e.payload as { question: string; options: string[]; translation: { question: string; options: string[] } };
    assert.equal(p.options.length, p.translation.options.length, e.id);
    assert.notEqual(p.question, p.translation.question, e.id);
    assert.doesNotMatch(p.question, /[ßäöü]|\b(Was|Warum|Wann|Wie|Welche|Wer)\b/, e.id);
  }
});
