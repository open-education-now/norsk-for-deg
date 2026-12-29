/**
 * FSRS-5 review scheduling (V-01).
 *
 * Implements the published FSRS-5 algorithm (open-spaced-repetition)
 * with intervals in whole days (no learning steps of minutes) and the official default parameters.
 * A second rating on the same calendar day uses the short-term formula of FSRS-5 (`nextShortTermStability`),
 * every later one the recall or forgetting formula.
 * Own implementation instead of a library: small, the same in the PC version and the phone app, and stability,
 * difficulty and due date mean the same as in ts-fsrs, so a change would need no data migration.
 * Days are calendar days (1.5.1, domain/day.ts): a card learned in the evening is due the whole next day.
 * No fuzz (random spread) – intervals are deterministic and testable.
 * Stability never falls below `MIN_STABILITY` (as in the reference): a card rated „Nochmal“ very often would
 * otherwise sink to almost 0 and need many right answers before its intervals grow again.
 */

import { daysBetween } from './day.ts';

export const FSRS5_DEFAULT_W = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605,
  2.2698, 0.2315, 2.9898, 0.51655, 0.6621,
] as const;

const DECAY = -0.5;
const FACTOR = 19 / 81; // = 0.9^(1/DECAY) - 1
const DAY_MS = 86_400_000;
/** Lower limit of the stability in days (ts-fsrs: S_MIN). */
export const MIN_STABILITY = 0.01;

export type Rating = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy
export const RATING_LABELS: Record<Rating, string> = { 1: 'Nochmal', 2: 'Schwer', 3: 'Gut', 4: 'Leicht' };

export type CardState = 'new' | 'review' | 'relearning';

export interface FsrsCard {
  state: CardState;
  stability: number;
  difficulty: number;
  due: string; // ISO
  lastReview: string | null; // ISO
  reps: number;
  lapses: number;
  scheduledDays: number;
}

export interface FsrsParams {
  w: readonly number[];
  requestRetention: number;
  maximumInterval: number;
}

export const DEFAULT_PARAMS: FsrsParams = { w: FSRS5_DEFAULT_W, requestRetention: 0.9, maximumInterval: 36500 };

export interface ReviewOutcome {
  card: FsrsCard;
  elapsedDays: number;
  retrievability: number | null;
  scheduledDays: number;
}

export function newCard(now: Date): FsrsCard {
  return { state: 'new', stability: 0, difficulty: 0, due: now.toISOString(), lastReview: null, reps: 0, lapses: 0, scheduledDays: 0 };
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const w = (p: FsrsParams, i: number): number => p.w[i] ?? 0;

export function forgettingCurve(elapsedDays: number, stability: number): number {
  return Math.pow(1 + (FACTOR * elapsedDays) / stability, DECAY);
}

export function initStability(p: FsrsParams, g: Rating): number {
  return Math.max(w(p, g - 1), 0.1);
}

export function initDifficulty(p: FsrsParams, g: Rating): number {
  return w(p, 4) - Math.exp(w(p, 5) * (g - 1)) + 1;
}

export function nextDifficulty(p: FsrsParams, d: number, g: Rating): number {
  const delta = -w(p, 6) * (g - 3);
  const damped = d + (delta * (10 - d)) / 9; // linear damping (FSRS-5)
  const reverted = w(p, 7) * initDifficulty(p, 4) + (1 - w(p, 7)) * damped; // mean reversion
  return clamp(reverted, 1, 10);
}

export function nextRecallStability(p: FsrsParams, d: number, s: number, r: number, g: Rating): number {
  const hardPenalty = g === 2 ? w(p, 15) : 1;
  const easyBonus = g === 4 ? w(p, 16) : 1;
  return s * (1 + Math.exp(w(p, 8)) * (11 - d) * Math.pow(s, -w(p, 9)) * (Math.exp((1 - r) * w(p, 10)) - 1) * hardPenalty * easyBonus);
}

export function nextForgetStability(p: FsrsParams, d: number, s: number, r: number): number {
  const longTerm = w(p, 11) * Math.pow(d, -w(p, 12)) * (Math.pow(s + 1, w(p, 13)) - 1) * Math.exp((1 - r) * w(p, 14));
  const shortTermCap = s / Math.exp(w(p, 17) * w(p, 18));
  return Math.min(longTerm, shortTermCap);
}

export function nextShortTermStability(p: FsrsParams, s: number, g: Rating): number {
  let inc = Math.exp(w(p, 17) * (g - 3 + w(p, 18)));
  if (g >= 3) inc = Math.max(inc, 1);
  return s * inc;
}

export function nextInterval(p: FsrsParams, s: number): number {
  const ivl = (s / FACTOR) * (Math.pow(p.requestRetention, 1 / DECAY) - 1);
  return clamp(Math.round(ivl), 1, p.maximumInterval);
}

const elapsedDaysBetween = (from: string | null, now: Date): number => (from ? daysBetween(from, now) : 0);

interface Candidate {
  s: number;
  d: number;
  ivl: number;
}

/** Computes the results of all four ratings (for preview and scheduling). */
export function previewAll(card: FsrsCard, now: Date, p: FsrsParams = DEFAULT_PARAMS): Record<Rating, Candidate> & { elapsed: number; r: number | null } {
  const ratings: Rating[] = [1, 2, 3, 4];
  const out = {} as Record<Rating, Candidate>;
  if (card.state === 'new') {
    for (const g of ratings) {
      const s = initStability(p, g);
      out[g] = { s, d: clamp(initDifficulty(p, g), 1, 10), ivl: nextInterval(p, s) };
    }
    out[1].ivl = Math.min(out[1].ivl, out[2].ivl);
    out[2].ivl = Math.max(out[2].ivl, out[1].ivl + 1);
    out[3].ivl = Math.max(out[3].ivl, out[2].ivl + 1);
    out[4].ivl = Math.max(out[4].ivl, out[3].ivl + 1);
    return Object.assign(out, { elapsed: 0, r: null });
  }
  const elapsed = elapsedDaysBetween(card.lastReview, now);
  const r = forgettingCurve(elapsed, card.stability);
  for (const g of ratings) {
    const d = nextDifficulty(p, card.difficulty, g);
    let s: number;
    if (elapsed === 0) s = nextShortTermStability(p, card.stability, g);
    else if (g === 1) s = nextForgetStability(p, card.difficulty, card.stability, r);
    else s = nextRecallStability(p, card.difficulty, card.stability, r, g);
    s = Math.max(s, MIN_STABILITY);
    out[g] = { s, d, ivl: nextInterval(p, s) };
  }
  out[2].ivl = Math.min(out[2].ivl, out[3].ivl);
  out[3].ivl = Math.max(out[3].ivl, out[2].ivl + 1);
  out[4].ivl = Math.max(out[4].ivl, out[3].ivl + 1);
  return Object.assign(out, { elapsed, r });
}

/** Applies a rating and returns the new card state. */
export function review(card: FsrsCard, rating: Rating, now: Date, p: FsrsParams = DEFAULT_PARAMS): ReviewOutcome {
  const all = previewAll(card, now, p);
  const c = all[rating];
  const due = new Date(now.getTime() + c.ivl * DAY_MS);
  const lapsed = card.state !== 'new' && rating === 1;
  return {
    card: {
      state: rating === 1 && card.state !== 'new' ? 'relearning' : 'review',
      stability: round(c.s),
      difficulty: round(c.d),
      due: due.toISOString(),
      lastReview: now.toISOString(),
      reps: card.reps + 1,
      lapses: card.lapses + (lapsed ? 1 : 0),
      scheduledDays: c.ivl,
    },
    elapsedDays: all.elapsed,
    retrievability: all.r === null ? null : round(all.r),
    scheduledDays: c.ivl,
  };
}

/** Current retrievability (for statistics). */
export function currentRetrievability(card: FsrsCard, now: Date): number | null {
  if (card.state === 'new' || !card.lastReview) return null;
  return forgettingCurve(elapsedDaysBetween(card.lastReview, now), card.stability);
}

function round(v: number): number {
  return Math.round(v * 10000) / 10000;
}

export interface Scheduler {
  review: typeof review;
  previewAll: typeof previewAll;
  newCard: typeof newCard;
}
export const fsrsScheduler: Scheduler = { review, previewAll, newCard };
