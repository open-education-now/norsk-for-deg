/** Duplicate exercises (review 2026-12-09): neither in the content nor in a session. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content/index.ts';
import { exerciseDupKey } from '../../src/domain/solution-text.ts';
import { planSession, type CandidateExercise, type PlannerInput } from '../../src/domain/planner.ts';

test('no identical exercise (same type and content) in two lessons/grammar topics', () => {
  const c = loadContent();
  const owner = new Map<string, string>();
  for (const l of c.lessons) for (const e of l.exercises) owner.set(e.id, l.id);
  for (const g of c.grammar) for (const e of g.exercises) owner.set(e.id, g.id);
  const seen = new Map<string, string>();
  const dups: string[] = [];
  for (const e of c.exercises) {
    const k = exerciseDupKey(e);
    if (!k || !owner.has(e.id)) continue;
    const key = `${e.type}|${k}`;
    const first = seen.get(key);
    if (first && owner.get(first) !== owner.get(e.id)) dups.push(`${first} = ${e.id}`);
    else if (!first) seen.set(key, e.id);
  }
  assert.deepEqual(dups, []);
});

const cand = (id: string, dupKey: string | null): CandidateExercise => ({ id, type: 'translation', skillId: 's', errorCategory: 'verb_past', lastAttemptAt: null, lastCorrect: null, attempts: 0, dupKey });

test('Planner: a grammar/application exercise with the same sentence as a lesson exercise does not go into the same session', () => {
  const input: PlannerInput = {
    minutes: 30,
    now: new Date('2026-12-09T10:00:00Z'),
    mode: 'mixed',
    dueCardIds: [],
    newCardIds: [],
    maxNewCards: 0,
    nextLesson: { id: 'b2-04', title: 'Test', pendingExerciseIds: ['b2-04.5'], pendingExerciseTypes: ['translation'], hasAttempts: true },
    grammarPool: [cand('g-hypotetisk.3', 's:det ville vært lurt'), cand('g-other.1', 's:noe annet')],
    applicationPool: [cand('a1-01.4', 's:det ville vært lurt'), cand('a1-01.5', 's:helt annet')],
    errorWeights: {},
    masteryBySkill: {},
    dupKeys: { 'b2-04.5': 's:det ville vært lurt' },
  };
  const ids = planSession(input).steps.flatMap((s) => (s.kind === 'exercise' ? [s.exerciseId] : []));
  assert.ok(ids.includes('b2-04.5'));
  assert.ok(!ids.includes('g-hypotetisk.3'));
  assert.ok(!ids.includes('a1-01.4'));
  assert.ok(ids.includes('g-other.1'));
});
