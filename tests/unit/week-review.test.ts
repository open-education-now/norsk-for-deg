import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailyProgress } from '../../src/domain/streak.ts';
import { weekReview } from '../../src/domain/week-review.ts';

const at = (y: number, m: number, d: number, h = 12): string => new Date(y, m - 1, d, h).toISOString();
const now = new Date(2026, 11, 20, 18);
const lessons = [{ id: 'a', title: 'Hallo' }, { id: 'b', title: 'Familie' }, { id: 'c', title: 'Essen' }];

test('Week review: counts only the last seven days, words once, lesson of the week by answers', () => {
  const daily = dailyProgress({
    activity: [at(2026, 12, 18), at(2026, 12, 19), at(2026, 12, 20), at(2026, 12, 10)],
    sessionSeconds: [{ at: at(2026, 12, 19), seconds: 600 }, { at: at(2026, 12, 20), seconds: 300 }, { at: at(2026, 12, 1), seconds: 6000 }],
    goalMinutes: 10,
    now,
  });
  const r = weekReview({
    daily,
    attempts: [
      { at: at(2026, 12, 19), correct: true, lessonId: 'b' },
      { at: at(2026, 12, 19), correct: false, lessonId: 'b' },
      { at: at(2026, 12, 20), correct: true, lessonId: 'c' },
      { at: at(2026, 12, 20), correct: true, lessonId: null },
      { at: at(2026, 12, 12), correct: true, lessonId: 'c' }, // older than seven days
    ],
    firstReviews: [
      { vocabularyId: 'hund', at: at(2026, 12, 19) },
      { vocabularyId: 'hund', at: at(2026, 12, 18) }, // second card of the same word
      { vocabularyId: 'katt', at: at(2026, 12, 20) },
      { vocabularyId: 'hus', at: at(2026, 12, 13) }, // first review before the week
    ],
    completed: [{ lessonId: 'b', at: at(2026, 12, 19) }, { lessonId: 'a', at: at(2026, 12, 2) }],
    lessons,
  });
  assert.equal(r.from, '2026-12-14');
  assert.equal(r.to, '2026-12-20');
  assert.equal(r.days.length, 7);
  assert.equal(r.minutes, 15);
  assert.equal(r.activeDays, 3);
  assert.equal(r.answers, 4);
  assert.equal(r.correct, 3);
  assert.equal(r.newWords, 2);
  assert.equal(r.lessonsCompleted, 1);
  assert.deepEqual(r.topLesson, { id: 'b', title: 'Familie', answers: 2 });
  assert.equal(r.streak, 3);
});

test('Week review: empty week has zeros and no lesson of the week; ties go to the earlier lesson', () => {
  const daily = dailyProgress({ activity: [], sessionSeconds: [], goalMinutes: 10, now });
  const empty = weekReview({ daily, attempts: [], firstReviews: [], completed: [], lessons });
  assert.equal(empty.answers + empty.minutes + empty.newWords + empty.streak, 0);
  assert.equal(empty.topLesson, null);
  const tie = weekReview({
    daily,
    attempts: [{ at: at(2026, 12, 20), correct: true, lessonId: 'c' }, { at: at(2026, 12, 20), correct: true, lessonId: 'a' }],
    firstReviews: [],
    completed: [],
    lessons,
  });
  assert.equal(tie.topLesson?.id, 'a');
});
