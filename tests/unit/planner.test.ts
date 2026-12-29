import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planSession, type CandidateExercise, type PlannerInput } from '../../src/domain/planner.ts';

const now = new Date('2026-12-01T08:00:00Z');

function base(over: Partial<PlannerInput> = {}): PlannerInput {
  return {
    minutes: 15,
    now,
    mode: 'mixed',
    dueCardIds: [],
    newCardIds: [],
    maxNewCards: 10,
    nextLesson: null,
    grammarPool: [],
    applicationPool: [],
    errorWeights: {},
    masteryBySkill: {},
    ...over,
  };
}

const pool = (cat: CandidateExercise['errorCategory'], n: number, prefix: string): CandidateExercise[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i}`, type: 'cloze', skillId: `s.${cat}`, errorCategory: cat, lastAttemptAt: null, lastCorrect: null, attempts: 0 }));

const lesson = {
  id: 'a0-01',
  title: 'Hei!',
  pendingExerciseIds: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'],
  pendingExerciseTypes: ['multiple_choice', 'match_pairs', 'translation', 'cloze', 'word_order', 'flashcard'] as const,
  hasAttempts: false,
};

test('Planner: A0 first-time user with 15 minutes gets introduction, all exercises and lesson completion (AC-02)', () => {
  const r = planSession(base({ nextLesson: { ...lesson, pendingExerciseTypes: [...lesson.pendingExerciseTypes] } }));
  assert.equal(r.steps[0]?.kind, 'intro');
  assert.equal(r.steps.filter((s) => s.kind === 'exercise').length, 6);
  assert.equal(r.steps.at(-1)?.kind, 'lesson_complete');
  assert.ok(r.estimatedSeconds <= 15 * 60);
});

test('Planner: 5 minutes – lesson only partly, without completion, at least 3 exercises', () => {
  const r = planSession(base({ minutes: 5, nextLesson: { ...lesson, pendingExerciseTypes: [...lesson.pendingExerciseTypes] } }));
  const ex = r.steps.filter((s) => s.kind === 'exercise');
  assert.ok(ex.length >= 3 && ex.length < 6);
  assert.equal(r.steps.some((s) => s.kind === 'lesson_complete'), false);
  // the lesson order is kept
  assert.deepEqual(
    ex.map((s) => (s.kind === 'exercise' ? s.exerciseId : '')),
    lesson.pendingExerciseIds.slice(0, ex.length),
  );
});

test('Planner: due reviews are scheduled first and with priority', () => {
  const r = planSession(base({ minutes: 30, dueCardIds: Array.from({ length: 200 }, (_, i) => `c${i}`), applicationPool: pool('plural', 60, 'a'), nextLesson: { ...lesson, pendingExerciseTypes: [...lesson.pendingExerciseTypes] } }));
  assert.equal(r.steps[0]?.kind, 'review');
  const reviews = r.steps.filter((s) => s.kind === 'review').length;
  // max. 40 % of 30 minutes at 20 s = 36 cards
  assert.equal(reviews, 36);
});

test('Planner: new cards keep a third of the places when more is due than fits', () => {
  const due = Array.from({ length: 200 }, (_, i) => `c${i}`);
  const fresh = Array.from({ length: 40 }, (_, i) => `n${i}`);
  const r = planSession(base({ minutes: 15, dueCardIds: due, newCardIds: fresh, maxNewCards: 15, applicationPool: pool('plural', 60, 'a') }));
  const cards = r.steps.flatMap((s) => (s.kind === 'review' ? [s.cardId] : []));
  // 40 % of 15 minutes at 20 s = 18 places: 12 due cards first, then 6 new ones
  assert.equal(cards.length, 18);
  assert.deepEqual(cards.slice(0, 12), due.slice(0, 12));
  assert.deepEqual(cards.slice(12), fresh.slice(0, 6));
  // the daily limit still counts, and without new cards the due ones take every place
  const limited = planSession(base({ minutes: 15, dueCardIds: due, newCardIds: fresh, maxNewCards: 2, applicationPool: pool('plural', 60, 'a') }));
  assert.equal(limited.steps.filter((s) => s.kind === 'review' && s.cardId.startsWith('n')).length, 2);
  assert.equal(limited.steps.filter((s) => s.kind === 'review').length, 18);
});

test('Planner: the error journal influences the choice of grammar exercises (AC-06)', () => {
  const grammarPool = [...pool('plural', 50, 'p'), ...pool('word_order_v2', 50, 'v')];
  const without = planSession(base({ minutes: 15, grammarPool }));
  const withErrors = planSession(base({ minutes: 15, grammarPool, errorWeights: { word_order_v2: 0.8 } }));
  const count = (r: ReturnType<typeof planSession>, prefix: string): number => r.steps.filter((s) => s.kind === 'exercise' && s.exerciseId.startsWith(prefix)).length;
  assert.ok(count(withErrors, 'v') > count(without, 'v'));
  assert.ok(count(withErrors, 'v') > count(withErrors, 'p'));
});

test('Planner: recently practised exercises are treated as lower priority', () => {
  const p: CandidateExercise[] = [
    { id: 'recent', type: 'cloze', skillId: 's', errorCategory: 'plural', lastAttemptAt: new Date(now.getTime() - 3600_000).toISOString(), lastCorrect: true, attempts: 3 },
    { id: 'old', type: 'cloze', skillId: 's', errorCategory: 'plural', lastAttemptAt: new Date(now.getTime() - 10 * 86_400_000).toISOString(), lastCorrect: true, attempts: 3 },
  ];
  const r = planSession(base({ minutes: 5, mode: 'grammar', grammarPool: p }));
  const first = r.steps[0];
  assert.equal(first?.kind === 'exercise' ? first.exerciseId : '', 'old');
});

test('Planner: without content an empty plan with a reason is created', () => {
  const r = planSession(base());
  assert.equal(r.steps.length, 0);
  assert.ok(r.reasons.length > 0);
});

test('Next lesson: a new lesson of an earlier level does not send advanced learners back (0.13.0)', async () => {
  const { pickNextLesson } = await import('../../src/domain/next-lesson.ts');
  const L = (id: string, pre: string[] = []) => ({ id, prerequisiteIds: pre });
  const path = [L('a1-07'), L('a1-08', ['a1-07']), L('a2-01', ['a1-07']), L('a2-02', ['a2-01'])];
  // learning linearly: after a1-07 comes the new a1-08
  assert.equal(pickNextLesson(path, new Set(['a1-07']))!.id, 'a1-08');
  // already at A2: continue with a2-02, a1-08 stays open
  assert.equal(pickNextLesson(path, new Set(['a1-07', 'a2-01']))!.id, 'a2-02');
  // everything ahead done → now the skipped lesson
  assert.equal(pickNextLesson(path, new Set(['a1-07', 'a2-01', 'a2-02']))!.id, 'a1-08');
  assert.equal(pickNextLesson(path, new Set(['a1-07', 'a1-08', 'a2-01', 'a2-02'])), null);
});

test('A card rated „Again“ comes back once at the end of the same session (0.14.0)', async () => {
  const { queueCardRepeat, MAX_CARD_REPEATS } = await import('../../src/domain/planner.ts');
  type S = Parameters<typeof queueCardRepeat>[0];
  const steps: S = [
    { kind: 'review', cardId: 'a', block: 'review' },
    { kind: 'review', cardId: 'b', block: 'review' },
  ];
  assert.equal(queueCardRepeat(steps, 0, 3), false, 'gewusst → keine Wiederholung');
  assert.equal(queueCardRepeat(steps, 0, 1), true);
  assert.deepEqual(steps.at(-1), { kind: 'review', cardId: 'a', block: 'retry' });
  assert.equal(queueCardRepeat(steps, 0, 1), false, 'nicht doppelt');
  assert.equal(queueCardRepeat(steps, 2, 1), false, 'Übungsrunde selbst erzeugt keine weitere');
  const many: S = Array.from({ length: 10 }, (_, i) => ({ kind: 'review' as const, cardId: `c${i}`, block: 'review' as const }));
  let added = 0;
  for (let i = 0; i < 10; i++) if (queueCardRepeat(many, i, 1)) added++;
  assert.equal(added, MAX_CARD_REPEATS);
});

test('Working level and tutor language by level (0.14.0)', async () => {
  const { estimateLevel } = await import('../../src/domain/next-lesson.ts');
  const { languageForLevel } = await import('../../src/ai/prompts.ts');
  const L = (id: string, level: string, pre: string[] = []) => ({ id, level, prerequisiteIds: pre });
  const path = [L('a0-01', 'A0'), L('a1-01', 'A1', ['a0-01']), L('b1-01', 'B1', ['a1-01'])];
  assert.equal(estimateLevel(path, new Set()), 'A0');
  assert.equal(estimateLevel(path, new Set(['a0-01', 'a1-01'])), 'B1');
  assert.equal(estimateLevel(path, new Set(['a0-01', 'a1-01', 'b1-01'])), 'B1', 'alles fertig → höchstes Niveau');
  assert.deepEqual(['A0', 'A1', 'A2', 'B1', 'B2', 'C1'].map(languageForLevel), ['de', 'de', 'de', 'mixed', 'no', 'no']);
});
