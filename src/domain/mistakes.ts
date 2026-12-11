/**
 * Repeating one's own mistakes like flashcards (0.25.0): an exercise answered wrongly comes back – first from the
 * next day on, after the first correct answer once more after three days for consolidation; after the second correct
 * answer since the last mistake it counts as learned. Only computed from the attempts (no extra storage), so it works
 * the same on the server and in the HTML version / phone app.
 */
import type { GradeResult } from './exercise-schema.ts';

export interface MistakeAttempt {
  result: GradeResult;
  /** ISO time */
  at: string;
}

/** Waiting time before the repetition: after the mistake (stage 1), after the first correct answer (stage 2). */
export const MISTAKE_GAP_HOURS = [20, 3 * 24 - 4] as const;

const isRight = (r: GradeResult): boolean => r === 'correct' || r === 'correct_with_typo';
const isMistake = (r: GradeResult): boolean => r === 'incorrect' || r === 'almost';

export interface MistakeState {
  /** 1 = not yet right since the mistake, 2 = right once, consolidation pending */
  stage: 1 | 2;
  /** due now (waiting time over) */
  due: boolean;
  /** time of the last mistake */
  mistakeAt: string;
}

/** State of an exercise in the mistake repetition – null: never wrong or already learned. */
export function mistakeState(attempts: MistakeAttempt[], now: Date): MistakeState | null {
  const sorted = [...attempts].sort((a, b) => a.at.localeCompare(b.at));
  let last = -1;
  sorted.forEach((a, i) => {
    if (isMistake(a.result)) last = i;
  });
  if (last < 0) return null;
  const after = sorted.slice(last + 1);
  const rights = after.filter((a) => isRight(a.result));
  if (rights.length >= 2) return null;
  const stage: 1 | 2 = rights.length === 0 ? 1 : 2;
  const since = stage === 1 ? (sorted[sorted.length - 1] as MistakeAttempt).at : (rights[0] as MistakeAttempt).at;
  const hours = (now.getTime() - new Date(since).getTime()) / 3_600_000;
  return { stage, due: hours >= (stage === 1 ? MISTAKE_GAP_HOURS[0] : MISTAKE_GAP_HOURS[1]), mistakeAt: (sorted[last] as MistakeAttempt).at };
}

/** Exercise ids for the mistake repetition: due ones (mixed session) or all not yet learned ones („Fehler üben“). */
export function mistakeExercises(byExercise: Map<string, MistakeAttempt[]>, now: Date, opts: { all?: boolean } = {}): string[] {
  const out: { id: string; at: string }[] = [];
  for (const [id, attempts] of byExercise) {
    const s = mistakeState(attempts, now);
    if (s && (opts.all || s.due)) out.push({ id, at: s.mistakeAt });
  }
  // oldest mistakes first
  return out.sort((a, b) => a.at.localeCompare(b.at)).map((x) => x.id);
}
