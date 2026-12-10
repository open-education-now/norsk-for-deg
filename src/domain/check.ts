/**
 * Competence check with delayed review (DID-05, 0.13.0):
 * a few days after completing a lesson, a few exercises check whether what was learned has stuck.
 * Passed → the lesson counts as „gefestigt“ (consolidated); otherwise the check comes back after a short time.
 * Pure functions – the server and the HTML version use the same rules.
 */
import type { ExerciseType } from './exercise-schema.ts';
import { seededPermutation } from './text.ts';

/** Days after completing the lesson until the first check. */
export const CHECK_AFTER_DAYS = 3;
/** Days until the repeat if the check was not passed. */
export const CHECK_RETRY_DAYS = 2;
/** Exercises per check. */
export const CHECK_SIZE = 4;
/** Share of correct answers needed to pass. */
export const CHECK_PASS_RATIO = 0.75;
/** Only automatically gradable exercise types (no self-assessment, no speaking/listening). */
export const CHECK_TYPES: ReadonlySet<ExerciseType> = new Set<ExerciseType>(['multiple_choice', 'cloze', 'word_order', 'translation', 'error_detection']);

const DAY = 86_400_000;
export const checkDueAfterCompletion = (completedAt: Date): string => new Date(completedAt.getTime() + CHECK_AFTER_DAYS * DAY).toISOString();
export const checkDueAfterFail = (now: Date): string => new Date(now.getTime() + CHECK_RETRY_DAYS * DAY).toISOString();

/** Chooses the exercises of a check: suitable types, mixed, but stable on the same day. */
export function pickCheckExercises(exercises: { id: string; type: ExerciseType }[], seed: string): string[] {
  const usable = exercises.filter((e) => CHECK_TYPES.has(e.type));
  return seededPermutation(usable.length, seed)
    .slice(0, CHECK_SIZE)
    .map((i) => usable[i]!.id);
}

/**
 * Result of a check from the results of its steps (only the first answer counts).
 * null = not all exercises done yet. Skipped exercises do not count.
 */
export function checkOutcome(results: ({ result?: string; status: string } | undefined)[]): { passed: boolean; correct: number; total: number } | null {
  if (results.some((r) => !r)) return null;
  const counted = results.filter((r) => r!.status !== 'skipped');
  if (counted.length === 0) return { passed: false, correct: 0, total: 0 };
  const correct = counted.filter((r) => r!.result === 'correct' || r!.result === 'correct_with_typo').length;
  return { passed: correct / counted.length >= CHECK_PASS_RATIO, correct, total: counted.length };
}
