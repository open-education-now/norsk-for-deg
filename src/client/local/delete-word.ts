/**
 * Word to type before something is deleted for good. One per interface language, so that it can be typed on that
 * keyboard (no Ö on an English or Norwegian one). All three count everywhere, upper or lower case; the PC server
 * accepts the same words (src/server/routes.ts).
 */
export const DELETE_WORDS: readonly string[] = ['LÖSCHEN', 'DELETE', 'SLETT'];

export const isDeleteWord = (typed: unknown): boolean => typeof typed === 'string' && DELETE_WORDS.includes(typed.trim().toUpperCase());
