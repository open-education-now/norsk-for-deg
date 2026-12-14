/**
 * „Kann ich gerade nicht anhören“ (0.27.0, owner's request): a listening exercise is not counted as unanswered but
 * replaced by another exercise without audio – preferably from the same lesson, otherwise from the session's pools.
 * Pure functions, shared by the server (services/sessions.ts) and the HTML version/phone app (local/backend.ts).
 */

/** Does the exercise only work with sound (dictation or a text to listen to)? */
export function needsListening(ex: { type: string; payload: unknown }): boolean {
  if (ex.type === 'dictation') return true;
  const listen = (ex.payload as { listen?: unknown } | null | undefined)?.listen;
  return typeof listen === 'string' && listen.trim().length > 0;
}

export interface NoAudioCandidate {
  id: string;
  type: string;
  payload: unknown;
  lessonId: string | null;
}

/**
 * Replacement without audio: first exercises of the same lesson (in content order), then the session pools in the
 * given priority order. Never an exercise that is already in the session or needs sound. null = nothing left.
 */
export function noAudioReplacement(current: { lessonId: string | null }, sameLesson: NoAudioCandidate[], pools: NoAudioCandidate[], used: ReadonlySet<string>): string | null {
  const ok = (c: NoAudioCandidate): boolean => !used.has(c.id) && !needsListening(c);
  if (current.lessonId) {
    const hit = sameLesson.find((c) => c.lessonId === current.lessonId && ok(c));
    if (hit) return hit.id;
  }
  return pools.find(ok)?.id ?? null;
}
