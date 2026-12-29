/** 0.25.0: Norskprøve training and stories – no solutions before the answer, checking, consistent content. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NORSKPROVE } from '../../src/content/norskprove.ts';
import { STORIES } from '../../src/content/stories.ts';
import { checkQuestion, countWords, examOverview, partResult, publicExam, publicStory, writingModel } from '../../src/domain/exam.ts';

const allQuestions = [...NORSKPROVE.flatMap((s) => [...s.reading, ...s.listening].flatMap((t) => t.questions)), ...STORIES.flatMap((s) => s.questions)];

test('Content: A2, B1, B2 with all four parts; every question has four options, the correct one exists, ids unique', () => {
  assert.deepEqual(NORSKPROVE.map((s) => s.level), ['A2', 'B1', 'B2']);
  for (const s of NORSKPROVE) assert.ok(s.reading.length >= 3 && s.listening.length >= 3 && s.writing.length >= 2 && s.speaking.length >= 2, s.level);
  for (const q of allQuestions) {
    assert.equal(q.options.length, 4, q.id);
    assert.ok(q.correct >= 0 && q.correct < 4, q.id);
    assert.equal(new Set(q.options).size, 4, `${q.id}: options must differ`);
  }
  assert.equal(new Set(allQuestions.map((q) => q.id)).size, allQuestions.length);
  assert.ok(STORIES.filter((s) => s.level === 'B1').length >= 2 && STORIES.filter((s) => s.level === 'B2').length >= 2 && STORIES.filter((s) => s.level === 'C1').length >= 2);
  // model texts reach the full minimum of the task (review 2026-12-29: no 80 % allowance any more) and stay close to its maximum
  for (const s of NORSKPROVE) for (const w of s.writing) assert.ok(countWords(w.model) >= w.minWords && countWords(w.model) <= w.maxWords * 1.25, `${w.id}: ${countWords(w.model)} Wörter`);
});

test('Views without solutions (rule 6); model text only via its own request', () => {
  const e = publicExam('B1')!;
  const json = JSON.stringify(e);
  assert.ok(!json.includes('"correct"'), 'no correct index in the exam view');
  assert.ok(!json.includes('"model"'), 'no model text in the exam view');
  assert.ok(!JSON.stringify(publicStory('st-b1-1')).includes('"correct"'));
  assert.equal(publicExam('C2'), null);
  assert.ok(writingModel('np-b1-s1')?.startsWith('Til kundeservice'));
  assert.equal(examOverview().length, 3);
});

test('Checking and rough result', () => {
  const q = allQuestions[0]!;
  assert.deepEqual(checkQuestion(q.id, q.correct), { correct: true, correctIndex: q.correct });
  assert.equal(checkQuestion(q.id, (q.correct + 1) % 4)?.correct, false);
  assert.equal(checkQuestion('gibt-es-nicht', 0), null);
  assert.equal(partResult(7, 10), 'sicher');
  assert.equal(partResult(5, 10), 'knapp');
  assert.equal(partResult(4, 10), 'noch_nicht');
  assert.equal(countWords('Hei! Jeg heter – Kari.'), 4);
});
