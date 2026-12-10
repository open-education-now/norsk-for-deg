/**
 * Corrections belong to the newest message. Otherwise local models like to repeat
 * corrections of earlier messages from the history or of mistakes from the learning context.
 * Only what can be found in the newest message is kept.
 */
import { feminineEquivalent } from './feminine.ts';
const norm = (s: string): string =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

export function belongsToMessage(original: string, message: string): boolean {
  const o = norm(original);
  const m = norm(message);
  if (!o || !m) return false;
  if (` ${m} `.includes(` ${o} `)) return true;
  // Tolerance for slightly differently quoted passages (punctuation, speech recognition, omissions)
  const words = o.split(' ');
  const have = new Set(m.split(' '));
  const hits = words.filter((w) => have.has(w)).length;
  return words.length >= 2 ? hits / words.length >= 0.7 : have.has(words[0]!);
}

export function correctionsForMessage<T extends { original: string; corrected?: string }>(corrections: T[], message: string): T[] {
  const seen = new Set<string>();
  return corrections.filter((c) => {
    const key = norm(c.original);
    if (seen.has(key) || !belongsToMessage(c.original, message)) return false;
    // „en bok“ → „ei bok“ is not a correction: both forms are Bokmål
    if (c.corrected !== undefined && feminineEquivalent(norm(c.corrected), norm(c.original))) return false;
    seen.add(key);
    return true;
  });
}
