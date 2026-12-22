/**
 * „Freies Üben“ (1.5.0, owner's wish): the person chooses completed lessons, a kind of exercise and the time. Only completed
 * lessons can be chosen – prerequisites are never skipped. Pure rules, shared by the server and the phone app.
 */
import type { ExerciseType } from './exercise-schema.ts';
import { mistakeExercises } from './mistakes.ts';
import type { PlanPort } from './plan-input-core.ts';
import type { CandidateExercise } from './planner.ts';

export const FREE_KINDS = ['mixed', 'listen', 'write', 'gaps', 'mistakes'] as const;
export type FreeKind = (typeof FREE_KINDS)[number];

export interface FreeSelection {
  lessonIds: string[];
  kind: FreeKind;
}
/** at most this many lessons in one request (more than any course has) */
export const MAX_FREE_LESSONS = 200;

const TYPES: Record<'write' | 'gaps', ExerciseType[]> = {
  write: ['translation'],
  gaps: ['cloze', 'conjugation', 'noun_inflection'],
};

/** Selection from untrusted input (request, stored session) – null if it is not one. */
export function parseFreeSelection(v: unknown): FreeSelection | null {
  const x = v as { lessonIds?: unknown; kind?: unknown } | null | undefined;
  if (!x || !Array.isArray(x.lessonIds) || !FREE_KINDS.includes(x.kind as FreeKind)) return null;
  const lessonIds = [...new Set(x.lessonIds.filter((id): id is string => typeof id === 'string' && id.length <= 40))];
  return lessonIds.length && lessonIds.length <= MAX_FREE_LESSONS ? { lessonIds, kind: x.kind as FreeKind } : null;
}

/** Exercises of the lessons that belong to the kind; own mistakes with the oldest first. */
export function freePool(port: PlanPort, sel: FreeSelection, now: Date): CandidateExercise[] {
  const pool = port.candidates({ lessonIds: sel.lessonIds, excludeFlashcards: true });
  switch (sel.kind) {
    case 'mixed':
      return pool;
    case 'listen':
      return pool.filter((e) => e.listening);
    case 'write':
    case 'gaps':
      return pool.filter((e) => TYPES[sel.kind as 'write' | 'gaps'].includes(e.type) && !e.listening);
    case 'mistakes': {
      const byId = new Map(pool.map((e) => [e.id, e]));
      return mistakeExercises(port.mistakeAttempts(), now, { all: true }).flatMap((id) => byId.get(id) ?? []);
    }
  }
}

/** Completed lessons with the number of exercises per kind (page „Freies Üben“). */
export function freePracticeCounts(port: PlanPort, now: Date): Record<string, Record<FreeKind, number>> {
  const lessonIds = [...port.completedLessonIds()];
  const out = Object.fromEntries(lessonIds.map((id) => [id, { mixed: 0, listen: 0, write: 0, gaps: 0, mistakes: 0 }]));
  if (!lessonIds.length) return out;
  for (const kind of FREE_KINDS) for (const e of freePool(port, { lessonIds, kind }, now)) if (e.lessonId && out[e.lessonId]) out[e.lessonId]![kind]++;
  return out;
}

/** The lessons take turns, so that a short session does not only contain the first one. */
export function takeTurns<T extends { lessonId?: string | null }>(sorted: T[]): T[] {
  const groups = new Map<string, T[]>();
  for (const e of sorted) groups.set(e.lessonId ?? '', [...(groups.get(e.lessonId ?? '') ?? []), e]);
  const lists = [...groups.values()];
  const out: T[] = [];
  for (let i = 0; out.length < sorted.length; i++) for (const l of lists) if (l[i]) out.push(l[i] as T);
  return out;
}
