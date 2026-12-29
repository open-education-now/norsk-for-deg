/**
 * Mastery per learning goal (skill) and sub-skill (DID-03, STAT-01).
 * Exponentially weighted hit rate: newer attempts count more.
 * Without attempts a sub-skill counts as „unknown“ (score = null).
 */
export interface MasteryState {
  weightedCorrect: number;
  weightedTotal: number;
  attempts: number;
}

export const MASTERY_DECAY = 0.9;

export function updateMastery(prev: MasteryState | null, score: number, weight = 1): MasteryState {
  const p = prev ?? { weightedCorrect: 0, weightedTotal: 0, attempts: 0 };
  return {
    weightedCorrect: p.weightedCorrect * MASTERY_DECAY + score * weight,
    weightedTotal: p.weightedTotal * MASTERY_DECAY + weight,
    attempts: p.attempts + 1,
  };
}

/** Share 0..1 or null if not tested. */
export function masteryScore(m: MasteryState | null): number | null {
  if (!m || m.attempts === 0 || m.weightedTotal === 0) return null;
  return m.weightedCorrect / m.weightedTotal;
}

/** Confidence 0..1 depending on the amount of evidence (20 attempts = full evidence). */
export function masteryConfidence(m: MasteryState | null): number {
  if (!m) return 0;
  return Math.min(1, m.attempts / 20);
}

export type MasteryLabel = 'unbekannt' | 'beginnend' | 'im Aufbau' | 'gefestigt';
export function masteryLabel(m: MasteryState | null): MasteryLabel {
  const s = masteryScore(m);
  if (s === null) return 'unbekannt';
  if (m && m.attempts < 3) return 'beginnend';
  if (s >= 0.85 && masteryConfidence(m) >= 0.4) return 'gefestigt';
  return s >= 0.5 ? 'im Aufbau' : 'beginnend';
}

/**
 * Repeat-aloud exercise answered by typing (1.11.0): says nothing about speaking, so it leaves the sub-skills alone.
 * The exercise itself still counts as done.
 */
export const typedInstead = (exerciseType: string, answer: unknown): boolean => exerciseType === 'speak' && typeof answer === 'object' && answer !== null && (answer as { typed?: unknown }).typed === true;

/** Weighting per exercise type: self-assessment counts less than checked answers. */
export function evidenceWeight(exerciseType: string, gradedBy: string): number {
  if (exerciseType === 'flashcard') return 0.4;
  if (gradedBy === 'user') return 0.7;
  if (gradedBy === 'ai') return 0.8;
  return 1;
}
