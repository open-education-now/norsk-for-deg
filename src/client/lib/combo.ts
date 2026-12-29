/**
 * Correct answers in a row within a session (0.31.0) – only counted from real answers of this visit, never stored.
 * The same answer can be reported as often as needed (re-rendering) without counting twice.
 */
import { course } from '../../course/current.ts';

let session = '';
let n = 0;
let last = '';

export function countCombo(sessionId: string, attemptId: string, correct: boolean): number {
  if (session !== sessionId) {
    session = sessionId;
    n = 0;
    last = '';
  }
  if (attemptId !== last) {
    last = attemptId;
    n = correct ? n + 1 : 0;
  }
  return n;
}

/** Praise for a series in the language being learned (from the course), or null below three. */
export function praise(count: number): string | null {
  if (count < 3) return null;
  return course().praise.series[count >= 10 ? 3 : count >= 7 ? 2 : count >= 5 ? 1 : 0];
}
