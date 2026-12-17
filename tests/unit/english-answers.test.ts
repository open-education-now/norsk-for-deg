/** English version (0.16.1): translations Norwegian → German expect English answers. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content/index.ts';
import { exerciseForLang, meaningAnswers, NO_EN_ACCEPTED } from '../../src/content/english-answers.ts';
import { grade } from '../../src/domain/grading.ts';
import { solutionWithTranslation } from '../../src/content/solution-lookup.ts';

const noDe = loadContent().exercises.filter((e) => e.type === 'translation' && (e.payload as { direction: string }).direction === 'no_de');

test('every translation Norwegian → German has English solutions', () => {
  assert.ok(noDe.length > 0);
  for (const e of noDe) {
    const src = (e.payload as { source: string }).source;
    assert.ok(NO_EN_ACCEPTED[src]?.length, `englische Lösung fehlt für: ${src}`);
  }
});

test('in English the English answer counts, in German still the German one', () => {
  const ex = noDe.find((e) => (e.payload as { source: string }).source === 'Tusen takk!')!;
  assert.equal(grade(exerciseForLang(ex, 'en'), { text: 'Thank you very much!' }).result, 'correct');
  assert.equal(grade(exerciseForLang(ex, 'de'), { text: 'Vielen Dank!' }).result, 'correct');
  assert.notEqual(grade(exerciseForLang(ex, 'de'), { text: 'Thank you very much!' }).result, 'correct');
  // in English the solution sentence shows the English translation
  const sol = solutionWithTranslation(exerciseForLang(ex, 'en'), 'Kari');
  assert.match(JSON.stringify(sol), /Thank you very much!/);
  assert.doesNotMatch(JSON.stringify(sol), /Vielen Dank/);
});

test('other exercises stay unchanged', () => {
  const other = loadContent().exercises.find((e) => e.type !== 'translation')!;
  assert.equal(exerciseForLang(other, 'en'), other);
});

test('Flashcards: in English the English meaning counts, in German only the German one', () => {
  const v = loadContent().vocabulary.find((x) => x.lemma === 'takk')!;
  const en = meaningAnswers(v.meaningDe, 'en');
  assert.ok(en.some((a) => /thank/i.test(a)), JSON.stringify(en));
  assert.ok(!meaningAnswers(v.meaningDe, 'de').some((a) => /thank/i.test(a)));
});
