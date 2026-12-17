/** 0.26.0: „Norge kort fortalt“ – consistent content, no quiz solutions in the view, quiz checkable. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CULTURE, CULTURE_QUIZ, PEOPLE, publicCulture, REGIONS, TIMELINE, YEAR } from '../../src/content/kultur.ts';
import { checkQuestion } from '../../src/domain/exam.ts';

test('Content: unique ids, every station/card/region/person with Norwegian and German', () => {
  for (const list of [TIMELINE, CULTURE, REGIONS, YEAR, PEOPLE, CULTURE_QUIZ] as { id: string }[][]) {
    assert.equal(new Set(list.map((x) => x.id)).size, list.length);
  }
  assert.equal(TIMELINE.length, 13, 'the page says „13 Stationen“');
  assert.equal(PEOPLE.length, 8, 'the page says „Acht Menschen“');
  assert.equal(CULTURE_QUIZ.length, 8, 'the page says „Acht Fragen“');
  assert.deepEqual(REGIONS.map((r) => r.id), ['nord', 'trondelag', 'vest', 'ost', 'sor'], 'order and ids are used by the map grid');
  for (const s of TIMELINE) assert.ok(s.word.no && s.word.de && s.text.length < 320, s.id);
  for (const c of CULTURE) assert.ok(c.no && c.example.no && c.text.length < 260, c.id);
  // years in the timeline ascend (first entry is a relative date)
  const years = TIMELINE.slice(1).map((s) => Number(/\d{3,4}/.exec(s.year)?.[0]));
  assert.deepEqual(years, [...years].sort((a, b) => a - b));
});

test('Quiz: four different options, no solutions in the view (rule 6), checkable', () => {
  for (const q of CULTURE_QUIZ) {
    assert.equal(new Set(q.options).size, 4, q.id);
    assert.equal(checkQuestion(q.id, q.correct)?.correct, true);
    assert.equal(checkQuestion(q.id, (q.correct + 1) % 4)?.correct, false);
  }
  assert.ok(!JSON.stringify(publicCulture().quiz).includes('"correct"'));
  // not always the same position for the correct answer
  assert.ok(new Set(CULTURE_QUIZ.map((q) => q.correct)).size >= 3);
});
