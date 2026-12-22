/** 1.5.0 „Freies Üben“: planning rules – only the chosen exercises, lessons take turns, own mistakes in their order. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_FREE_LESSONS, parseFreeSelection, takeTurns } from '../../src/domain/free-practice.ts';
import { planSession, type CandidateExercise, type PlannerInput } from '../../src/domain/planner.ts';

const ex = (lessonId: string, n: number, over: Partial<CandidateExercise> = {}): CandidateExercise[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${lessonId}.${i}`, type: 'cloze', skillId: 's', errorCategory: 'other', lastAttemptAt: null, lastCorrect: null, attempts: 0, lessonId, ...over }));
const plan = (pool: CandidateExercise[], minutes: number, mistakes = false) => {
  const input: PlannerInput = {
    // cards, lesson and grammar are deliberately filled: none of them may get into a free session
    minutes, now: new Date('2026-12-22T08:00:00Z'), mode: 'free', free: { pool, lessons: new Set(pool.map((e) => e.lessonId)).size, mistakes },
    dueCardIds: ['c1'], newCardIds: ['c2'], maxNewCards: 10, nextLesson: { id: 'x', title: 'x', pendingExerciseIds: ['x.1'], pendingExerciseTypes: ['cloze'], hasAttempts: false },
    grammarPool: ex('grammar', 3), applicationPool: pool, errorWeights: {}, masteryBySkill: {},
  };
  const r = planSession(input);
  return { ...r, ids: r.steps.map((s) => (s.kind === 'exercise' ? s.exerciseId : s.kind)) };
};

test('only the chosen exercises, within the time; the lessons take turns', () => {
  const r = plan([...ex('a', 9), ...ex('b', 9), ...ex('c', 9)], 5);
  assert.deepEqual(r.ids, ['a.0', 'b.0', 'c.0', 'a.1', 'b.1', 'c.1', 'a.2']); // 7 × 40 s ≤ 300 s
  assert.ok(r.estimatedSeconds <= 300);
  assert.deepEqual(r.reasons, ['Freies Üben: Aufgaben aus 3 Lektionen.']);
});

test('too few exercises: a hint instead of other content; nothing at all: an empty plan', () => {
  const r = plan(ex('a', 2), 15);
  assert.deepEqual(r.ids, ['a.0', 'a.1']);
  assert.match(r.reasons.join(' '), /aus einer Lektion.*weniger Aufgaben/);
  assert.deepEqual(plan([], 5).ids, []);
});

test('own mistakes keep their order; the same exercise from two lessons only once; just practised comes last', () => {
  const m = [...ex('b', 2), ...ex('a', 1)];
  assert.deepEqual(plan(m, 5, true).ids, ['b.0', 'b.1', 'a.0']);
  assert.deepEqual(plan([...ex('a', 1, { dupKey: 'k' }), ...ex('b', 1, { dupKey: 'k' })], 5).ids, ['a.0']);
  const fresh = ex('a', 2);
  fresh[0] = { ...fresh[0]!, attempts: 1, lastCorrect: true, lastAttemptAt: '2026-12-22T07:00:00Z' };
  assert.deepEqual(plan(fresh, 5).ids, ['a.1', 'a.0']);
});

test('taking turns loses nothing; selections from outside are checked', () => {
  assert.equal(takeTurns([...ex('a', 5), ...ex('b', 1)]).length, 6);
  assert.deepEqual(parseFreeSelection({ lessonIds: ['a', 'a', 7], kind: 'listen' }), { lessonIds: ['a'], kind: 'listen' });
  for (const bad of [null, 'x', {}, { lessonIds: [], kind: 'mixed' }, { lessonIds: ['a'], kind: 'other' }, { lessonIds: Array.from({ length: MAX_FREE_LESSONS + 1 }, (_, i) => `l${i}`), kind: 'mixed' }]) assert.equal(parseFreeSelection(bad), null);
});
