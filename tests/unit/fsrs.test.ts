import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daysBetween, endOfDay } from '../../src/domain/day.ts';
import { forgettingCurve, initDifficulty, newCard, previewAll, review, DEFAULT_PARAMS, nextDifficulty } from '../../src/domain/fsrs.ts';

const now = new Date('2026-12-01T08:00:00Z');
const day = 86_400_000;

test('FSRS: new card – initial values match the FSRS-5 default parameters', () => {
  const p = previewAll(newCard(now), now);
  assert.equal(p[1].s, 0.40255);
  assert.equal(p[3].s, 3.173);
  assert.equal(p[4].s, 15.69105);
  // D0(Good) = w4 - e^(2*w5) + 1
  assert.ok(Math.abs(p[3].d - (7.1949 - Math.exp(2 * 0.5345) + 1)) < 1e-9);
  // Intervals at 90 % target retention: I = S, rounded, min. 1, strictly monotonic
  assert.deepEqual([p[1].ivl, p[2].ivl, p[3].ivl, p[4].ivl], [1, 2, 3, 16]);
});

test('FSRS: forgetting curve – at t = S the retrievability is 90 %', () => {
  assert.ok(Math.abs(forgettingCurve(10, 10) - 0.9) < 1e-9);
  assert.equal(forgettingCurve(0, 5), 1);
});

test('FSRS: review „Good“ after the due date increases stability, „Again“ decreases it', () => {
  const first = review(newCard(now), 3, now).card;
  const later = new Date(now.getTime() + first.scheduledDays * day);
  const good = review(first, 3, later);
  const again = review(first, 1, later);
  assert.ok(good.card.stability > first.stability);
  assert.ok(again.card.stability < first.stability);
  assert.equal(again.card.lapses, 1);
  assert.equal(again.card.state, 'relearning');
  assert.ok(good.scheduledDays > first.scheduledDays);
  assert.equal(good.card.reps, 2);
  assert.equal(new Date(good.card.due).getTime(), later.getTime() + good.scheduledDays * day);
});

test('FSRS: intervals are ordered by rating (Hard < Good < Easy)', () => {
  const c = review(newCard(now), 3, now).card;
  for (const offset of [1, 3, 10, 40]) {
    const p = previewAll(c, new Date(now.getTime() + offset * day));
    assert.ok(p[2].ivl < p[3].ivl && p[3].ivl < p[4].ivl, `offset ${offset}`);
  }
});

test('FSRS: difficulty stays in the range 1..10 and drops with „Easy“', () => {
  let d = initDifficulty(DEFAULT_PARAMS, 3);
  for (let i = 0; i < 50; i++) d = nextDifficulty(DEFAULT_PARAMS, d, 4);
  assert.ok(d >= 1 && d < 5);
  for (let i = 0; i < 50; i++) d = nextDifficulty(DEFAULT_PARAMS, d, 1);
  assert.ok(d <= 10 && d > 8);
});

test('FSRS: a review on the same day uses short-term stability', () => {
  const c = review(newCard(now), 3, now).card;
  const same = review(c, 3, new Date(now.getTime() + 3600_000));
  assert.equal(same.elapsedDays, 0);
  assert.ok(same.card.stability >= c.stability);
});

test('FSRS: calendar days – learned in the evening, due the whole next day, and that counts as one day (1.5.1)', () => {
  const evening = new Date(2026, 11, 7, 20, 0);
  const c = review(newCard(evening), 1, evening).card;
  assert.equal(c.scheduledDays, 1);
  assert.ok(c.due > endOfDay(evening), 'not again on the same day');
  const morning = new Date(2026, 11, 8, 7, 0);
  assert.ok(c.due <= endOfDay(morning), 'due in the morning of the next day');
  assert.equal(review(c, 3, morning).elapsedDays, 1);
  assert.equal(review(c, 3, new Date(2026, 11, 7, 23, 50)).elapsedDays, 0);
  // the nights of the time change have 23 and 25 hours
  assert.equal(daysBetween(new Date(2026, 2, 28, 12).toISOString(), new Date(2026, 2, 30, 12)), 2);
  assert.equal(daysBetween(new Date(2026, 9, 24, 23).toISOString(), new Date(2026, 9, 26, 1)), 2);
});
