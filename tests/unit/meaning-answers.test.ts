/** 0.23.2: flashcard Norwegian → German – notes in brackets with „/“ inside must not split the meaning. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { meaningAnswers } from '../../src/content/english-answers.ts';
import { matchAgainst } from '../../src/domain/grading.ts';

test('„vær så god“: „Bitte sehr“ counts as correct', () => {
  const answers = meaningAnswers('bitte sehr (beim Geben/Anbieten)', 'de');
  assert.ok(answers.includes('bitte sehr'), JSON.stringify(answers));
  assert.ok(!answers.some((a) => a.includes('(') && !a.includes(')')), 'no half brackets');
  assert.equal(matchAgainst('Bitte sehr', answers, true).kind, 'exact');
  // the other meanings still count separately
  assert.deepEqual(meaningAnswers('Haus, Heim', 'de').slice(0, 2), ['Haus', 'Heim']);
});
