/**
 * The name is shared by both courses of the phone app (1.2.0): each course keeps its own learning data, but someone who starts
 * the second course does not have to type their name again. Only the name – everything else is asked by the course itself.
 * Stored on this device only (localStorage, same address for both courses).
 */
const KEY = 'vennskap.name';
/** Name of a new profile before the person has given one. */
export const DEFAULT_NAME = 'Du';

export function rememberName(name: string | undefined): void {
  const n = name?.trim();
  if (!n || n === DEFAULT_NAME) return;
  try {
    globalThis.localStorage?.setItem(KEY, n.slice(0, 60));
  } catch {
    /* without storage the second course asks again */
  }
}

/** „Delete everything“ in a course: the name goes too. The other course still has it in its own data and brings it back when it is opened. */
export function forgetName(): void {
  try {
    globalThis.localStorage?.removeItem(KEY);
  } catch {
    /* nothing stored then */
  }
}

/** Name from the other course, if there is one. */
export function sharedName(): string | null {
  try {
    return globalThis.localStorage?.getItem(KEY)?.trim() || null;
  } catch {
    return null;
  }
}
