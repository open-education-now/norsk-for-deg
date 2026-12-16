/**
 * Correct answers in a row within a session (0.31.0) – only counted from real answers of this visit, never stored.
 * The same answer can be reported as often as needed (re-rendering) without counting twice.
 */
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

/** Norwegian praise for a series, or null below three. */
export function praise(count: number): string | null {
  if (count < 3) return null;
  return count >= 10 ? 'Helt fantastisk!' : count >= 7 ? 'Imponerende!' : count >= 5 ? 'Kjempebra!' : 'Bra jobba!';
}
