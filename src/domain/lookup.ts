/**
 * Word look-up for clickable words (L-01): finds matching dictionary entries for a text form („leiligheten“, „flyttet“)
 * via lemma, stored forms and simple endings.
 * Pure and deterministic – used by the server and the HTML version.
 */
import { course } from '../course/current.ts';
import { normalizeAnswer } from './text.ts';

export interface LookupEntry {
  id: string;
  lemma: string;
  forms: string[];
}

// 0.27.0: also comparison (billigere, viktigste) – longest endings first
// (per language: course().lookup)

/** Normalises a single word: lower case, without punctuation/quotes. */
export function cleanWord(raw: string): string {
  return normalizeAnswer(raw.replace(/[«»„“”"'’‚‘()[\]{}]/g, ' ')).split(' ').filter(Boolean)[0] ?? '';
}

function keys(e: LookupEntry): { exact: Set<string>; phrase: boolean } {
  const exact = new Set<string>();
  const lemma = normalizeAnswer(e.lemma);
  exact.add(lemma);
  // German verbs: the stem (arbeit-est, geh-st)
  if (course().id === 'de' && e.forms.length === 4) exact.add(lemma.replace(/e?n$/, ''));
  const prefix = course().lookup.prefix;
  if (prefix && lemma.startsWith(prefix)) exact.add(lemma.slice(prefix.length));
  for (const f of e.forms) {
    // 0.27.0: notes in brackets („hvilken (en/ei)“, „mi (ei-Wörter)“) are no forms
    for (const part of f.replace(/\([^)]*\)/g, ' ').split('/')) {
      const p = normalizeAnswer(part);
      if (!p) continue;
      exact.add(p);
      // „en leilighet“, „har flyttet“, „å flytte“ → the last word counts
      const words = p.split(' ');
      if (words.length === 2) exact.add(words[1]!);
    }
  }
  return { exact, phrase: (prefix && lemma.startsWith(prefix) ? lemma.slice(prefix.length) : lemma).includes(' ') };
}

/** Returns matching entries, best first (exact form before stem before phrase). */
export function lookupWord<T extends LookupEntry>(raw: string, entries: T[], limit = 5): T[] {
  const w = cleanWord(raw);
  if (!w) return [];
  const scored: { e: T; score: number }[] = [];
  for (const e of entries) {
    const k = keys(e);
    let score = 0;
    if (k.exact.has(w)) score = 3;
    else {
      for (const end of course().lookup.endings) {
        // genitive -s also after short words (års → år)
        if (w.length > end.length + (end === 's' ? 1 : 2) && w.endsWith(end) && k.exact.has(w.slice(0, -end.length))) {
          score = 2;
          break;
        }
      }
      // 0.27.0: feminine -a for -e words (kantina → kantine), adjectives -ne for -en (slitne → sliten),
      // imperative = stem (husk → huske, meld → melde)
      if (!score && w.length >= 4 && w.endsWith('a') && k.exact.has(`${w.slice(0, -1)}e`)) score = 2;
      if (!score && w.length >= 5 && w.endsWith('ne') && k.exact.has(`${w.slice(0, -2)}en`)) score = 2;
      if (!score && w.length >= 3 && k.exact.has(`${w}e`)) score = 2;
      if (!score && k.phrase && normalizeAnswer(e.lemma).split(' ').includes(w) && w.length > 3) score = 1;
    }
    if (score) scored.push({ e, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((x) => x.e);
}

/** Splits a text into words and spaces so that every word becomes clickable. */
export function tokenize(text: string): { text: string; word: boolean }[] {
  const out: { text: string; word: boolean }[] = [];
  const re = /[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ text: text.slice(last, i), word: false });
    out.push({ text: m[0], word: true });
    last = i + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), word: false });
  return out;
}

/** Finds the sentence in which a word at position `offset` stands (for the AI explanation in context). */
export function sentenceAt(text: string, offset: number): string {
  const start = Math.max(text.lastIndexOf('.', offset - 1), text.lastIndexOf('!', offset - 1), text.lastIndexOf('?', offset - 1)) + 1;
  const ends = ['.', '!', '?'].map((c) => text.indexOf(c, offset)).filter((i) => i >= 0);
  const end = ends.length ? Math.min(...ends) + 1 : text.length;
  return text.slice(start, end).trim();
}
