/** 0.25.0: own mistakes come back like flashcards – next day, after the first correct answer three days later. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mistakeExercises, mistakeState } from '../../src/domain/mistakes.ts';
import { planSession, type PlannerInput } from '../../src/domain/planner.ts';

const H = 3_600_000;
const t0 = Date.UTC(2026, 11, 1, 12);
const at = (h: number) => new Date(t0 + h * H).toISOString();
const now = (h: number) => new Date(t0 + h * H);

test('A mistake comes back from the next day; right once → again after three days; right twice → learned', () => {
  const wrong = [{ result: 'incorrect' as const, at: at(0) }];
  assert.deepEqual(mistakeState(wrong, now(2)), { stage: 1, due: false, mistakeAt: at(0) });
  assert.equal(mistakeState(wrong, now(21))?.due, true);
  const once = [...wrong, { result: 'correct' as const, at: at(24) }];
  assert.deepEqual(mistakeState(once, now(48)), { stage: 2, due: false, mistakeAt: at(0) });
  assert.equal(mistakeState(once, now(24 + 72))?.due, true);
  const twice = [...once, { result: 'correct_with_typo' as const, at: at(100) }];
  assert.equal(mistakeState(twice, now(200)), null, 'learned');
  // a new mistake starts again
  assert.equal(mistakeState([...twice, { result: 'almost' as const, at: at(210) }], now(240))?.stage, 1);
  // never wrong (only revealed or right): not part of the repetition
  assert.equal(mistakeState([{ result: 'revealed', at: at(0) }, { result: 'correct', at: at(1) }], now(50)), null);
});

test('Selection: due ones in mixed sessions, all not yet learned with „Fehler üben“, oldest mistake first', () => {
  const m = new Map([
    ['b', [{ result: 'incorrect' as const, at: at(10) }]],
    ['a', [{ result: 'incorrect' as const, at: at(0) }]],
    ['c', [{ result: 'incorrect' as const, at: at(30) }]],
  ]);
  assert.deepEqual(mistakeExercises(m, now(32)), ['a', 'b']);
  assert.deepEqual(mistakeExercises(m, now(32), { all: true }), ['a', 'b', 'c']);
});

const cand = (id: string) => ({ id, type: 'multiple_choice' as const, skillId: 's', errorCategory: 'grammar' as never, lastAttemptAt: null, lastCorrect: false, attempts: 1 });
const base: PlannerInput = {
  minutes: 15, now: now(0), mode: 'mixed', dueCardIds: [], newCardIds: [], maxNewCards: 0, nextLesson: null,
  grammarPool: [], applicationPool: [cand('x1'), cand('x2'), cand('x3')], errorWeights: {}, masteryBySkill: {},
};

test('Planner: due mistakes come in their own block, „Fehler üben“ plans only them', () => {
  const mixed = planSession({ ...base, mistakePool: [cand('m1'), cand('m2')] });
  const mistakeSteps = mixed.steps.filter((s) => s.kind === 'exercise' && s.block === 'mistake').map((s) => (s.kind === 'exercise' ? s.exerciseId : ''));
  assert.deepEqual(mistakeSteps, ['m1', 'm2']);
  assert.ok(mixed.reasons.some((r) => r.includes('früher falsch')));
  const only = planSession({ ...base, mode: 'mistakes', mistakePool: [cand('m1'), cand('m2'), cand('m3')] });
  assert.deepEqual(only.steps.map((s) => (s.kind === 'exercise' ? `${s.block}:${s.exerciseId}` : s.kind)), ['mistake:m1', 'mistake:m2', 'mistake:m3']);
});
