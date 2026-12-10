/**
 * Which lesson is next? (0.13.0)
 * Preferred is the first unlocked, open lesson that lies on the path BEHIND the most advanced
 * completed lesson. So learners who are already further along are not sent back to
 * lessons of earlier levels that were added later – those stay freely selectable in the learning path
 * and are suggested as soon as nothing is open further ahead.
 */
export function pickNextLesson<T extends { id: string; prerequisiteIds: string[] }>(sortedLessons: T[], completed: Set<string>): T | null {
  const open = sortedLessons.filter((l) => !completed.has(l.id) && l.prerequisiteIds.every((p) => completed.has(p)));
  let furthest = -1;
  sortedLessons.forEach((l, i) => {
    if (completed.has(l.id)) furthest = i;
  });
  return open.find((l) => sortedLessons.indexOf(l) > furthest) ?? open[0] ?? null;
}

/**
 * Estimated working level (0.14.0): the level of the lesson that is next; if all are done,
 * the highest completed one. A learning estimate, not a certificate.
 */
export function estimateLevel<T extends { id: string; level: string; prerequisiteIds: string[] }>(sortedLessons: T[], completed: Set<string>): string {
  const next = pickNextLesson(sortedLessons, completed);
  if (next) return next.level;
  const done = sortedLessons.filter((l) => completed.has(l.id));
  return done.at(-1)?.level ?? 'A0';
}
