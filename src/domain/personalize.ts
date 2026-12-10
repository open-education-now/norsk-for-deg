/**
 * Personal example sentences: in the content „Maxim“ stands for the learner („Jeg heter Maxim.“).
 * The server and the HTML version replace the name with the display name when delivering and grading.
 * Pure functions without a database – therefore here in the domain part (usable from both sides).
 */

/** Name that stands for the learners themselves in the content. */
export const LEARNER_NAME = 'Maxim';
const LEARNER_RE = /(?<!\p{L})Maxim(?!\p{L})/gu;

/** Display name for example sentences: only letters, spaces, hyphen; empty → the placeholder stays. */
export function sentenceName(displayName: string | null | undefined): string {
  const raw = (displayName ?? '').replace(/[^\p{L}\s-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : LEARNER_NAME;
}

/** Replaces the placeholder name in all texts of an object (exercise, lesson, examples) with the name. */
export function personalize<T>(value: T, name: string): T {
  if (name === LEARNER_NAME) return value;
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return v.replace(LEARNER_RE, name);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(value) as T;
}
