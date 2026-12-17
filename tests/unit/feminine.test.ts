/** ei/en for feminine words (0.15.0, feedback „ei/en words are corrected wrongly“). */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { feminineEquivalent, isFeminine } from '../../src/domain/feminine.ts';
import { grade } from '../../src/domain/grading.ts';
import { loadContent } from '../../src/content/index.ts';
import type { Exercise } from '../../src/domain/exercise-schema.ts';

test('feminine variants are equivalent – nothing else', () => {
  assert.equal(feminineEquivalent('jeg har ei bok', 'jeg har en bok'), true);
  assert.equal(feminineEquivalent('jeg har en bok', 'jeg har ei bok'), true);
  assert.equal(feminineEquivalent('boka er ny', 'boken er ny'), true);
  assert.equal(feminineEquivalent('jenta heter kari', 'jenten heter kari'), true);
  assert.equal(feminineEquivalent('ei stor jente', 'en stor jente'), true);
  assert.equal(feminineEquivalent('kona mi er lege', 'konen min er lege'), true);
  // not feminine or wrong article
  assert.equal(feminineEquivalent('jeg har en bil', 'jeg har ei bil'), false);
  assert.equal(feminineEquivalent('jeg har ei bok', 'jeg har et bok'), false);
  assert.equal(feminineEquivalent('døra er ny', 'døra er gammel'), false);
  assert.equal(feminineEquivalent('bøkene er nye', 'bøkena er nye'), false);
  assert.equal(feminineEquivalent('bilen min', 'bilen mi'), false);
});

test('all words marked as feminine in the content are known', () => {
  const missing = loadContent()
    .vocabulary.filter((v) => v.gender === 'f')
    .map((v) => v.lemma)
    .filter((l) => !isFeminine(l));
  assert.deepEqual(missing, []);
});

const base = { id: 't.fem', lessonId: null, grammarTopicId: null, skillId: 's', level: 'A1', area: 'grammar', errorCategory: 'gender_article', difficulty: 1, explanation: '', source: 'seed' } as const;

test('Translation: „en bok“ counts when „ei bok“ is stored', () => {
  const ex = { ...base, type: 'translation', prompt: 'Übersetze', payload: { source: 'Ich habe ein Buch.', direction: 'de-no' }, solution: { accepted: ['Jeg har ei bok.'] } } as unknown as Exercise;
  assert.equal(grade(ex, { text: 'Jeg har en bok.' }).result, 'correct');
  assert.equal(grade(ex, { text: 'Jeg har et bok.' }).result === 'correct', false);
});

test('Gap: „en“ instead of „ei“ before a feminine word is correct, before a masculine one not', () => {
  const fem = { ...base, type: 'cloze', prompt: 'Ergänze', payload: { text: 'Jeg har ___ datter.' }, solution: { blanks: [['ei']] } } as unknown as Exercise;
  assert.equal(grade(fem, { blanks: ['en'] }).result, 'correct');
  assert.notEqual(grade(fem, { blanks: ['et'] }).result, 'correct');
  const masc = { ...base, type: 'cloze', prompt: 'Ergänze', payload: { text: 'Jeg har ___ leilighet.' }, solution: { blanks: [['en']] } } as unknown as Exercise;
  assert.notEqual(grade(masc, { blanks: ['ei'] }).result, 'correct');
});

test('Tutor corrections „en bok“ → „ei bok“ are discarded', async () => {
  const { correctionsForMessage } = await import('../../src/domain/correction-filter.ts');
  const kept = correctionsForMessage(
    [
      { original: 'Jeg har en bok', corrected: 'Jeg har ei bok' },
      { original: 'I går jeg gikk', corrected: 'I går gikk jeg' },
    ],
    'Jeg har en bok. I går jeg gikk til butikken.',
  );
  assert.deepEqual(kept.map((k) => k.corrected), ['I går gikk jeg']);
});
