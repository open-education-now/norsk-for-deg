/**
 * Example sentences of the words and flashcards with a gap in the sentence (1.6.0) – the same rules for the PC version
 * (services/cards.ts) and the phone app (local/backend.ts). No database, no user interface.
 */
import type { Rating } from './fsrs.ts';
import { matchAgainst, type MatchKind } from './grading.ts';

export interface WordExample {
  no: string;
  de: string;
  note?: string | undefined;
  /** the word in the form in which it occurs in `no` – only then the sentence can become a gap */
  gap?: string | undefined;
}

export interface ExampleLine {
  id: string;
  no: string;
  gap?: string;
  /** English and – depending on the course – German or Norwegian; missing if the line only marks the gap of an existing example */
  en?: string;
  other?: string;
}

/** „id | Jeg bor i et [hus]. | I live in a house. | Ich wohne in einem Haus.“ */
export function parseExampleLines(text: string, prefix: string): ExampleLine[] {
  return text
    .trim()
    .split('\n')
    .map((line) => {
      const [id, marked, en, other, ...rest] = line.split(' | ').map((x) => x.trim());
      const gap = /\[([^\]]+)\]/.exec(marked ?? '')?.[1];
      if (!id || !marked || rest.length || Boolean(en) !== Boolean(other) || (!gap && !en)) throw new Error(`Beispielsatz nicht lesbar: ${line}`);
      return { id: prefix + id, no: marked.replace(/[[\]]/g, ''), ...(gap ? { gap } : {}), ...(en && other ? { en, other } : {}) };
    });
}

/** Attaches the sentences to the words; returns what does not fit (empty = all right). */
export function attachExamples(vocabulary: { id: string; examples: WordExample[] }[], lines: ExampleLine[], translation: (l: ExampleLine) => string): string[] {
  const issues: string[] = [];
  const byId = new Map(vocabulary.map((v) => [v.id, v]));
  for (const l of lines) {
    const v = byId.get(l.id);
    if (!v) {
      issues.push(`Beispielsatz: unbekannte Vokabel ${l.id}`);
      continue;
    }
    const own = v.examples.find((e) => e.no === l.no);
    if (own) {
      if (l.gap) own.gap = l.gap;
    } else if (l.en) v.examples.push({ no: l.no, de: translation(l), ...(l.gap ? { gap: l.gap } : {}) });
    else issues.push(`Beispielsatz: ${l.id} hat kein Beispiel „${l.no}“`);
  }
  return issues;
}

export interface Gap {
  before: string;
  after: string;
  /** translation of the whole sentence (field name `de`: is put into the language of the explanations like every meaning) */
  de: string;
}

const WORD = /[\p{L}\p{N}]/u;

/** Splits the sentence at the word – never inside another word. */
export function splitAtGap(e: WordExample): Gap | null {
  if (!e.gap) return null;
  for (let at = e.no.indexOf(e.gap); at >= 0; at = e.no.indexOf(e.gap, at + 1)) {
    const before = e.no.slice(0, at);
    const after = e.no.slice(at + e.gap.length);
    if (!WORD.test(before.slice(-1)) && !WORD.test(after.slice(0, 1))) return { before, after, de: e.de };
  }
  return null;
}

/**
 * Every second review of the active direction asks for the word inside its sentence. New cards ask for the word alone first.
 * `reviewed`: the card has just been rated in this step – the counter is already one further.
 */
export function gapForCard(card: { direction: string; reps: number }, examples: WordExample[], reviewed = false): (Gap & { word: string }) | null {
  const reps = card.reps - (reviewed ? 1 : 0);
  if (card.direction !== 'de_no' || reps < 1 || reps % 2 !== 1) return null;
  for (const e of examples) {
    const g = splitAtGap(e);
    if (g) return { ...g, word: e.gap! };
  }
  return null;
}

export interface CardCheck {
  /** `form`: the right word, but the sentence needs another form */
  kind: MatchKind | 'form';
  suggestion: Rating;
}

export function checkCard(typed: string, accepted: string[], tolerance: 'no' | 'de', gapWord?: string): CardCheck {
  const m = matchAgainst(typed, gapWord ? [gapWord] : accepted, tolerance);
  if (gapWord && m.kind === 'none' && matchAgainst(typed, accepted, tolerance).kind !== 'none') return { kind: 'form', suggestion: 2 };
  return { kind: m.kind, suggestion: m.kind === 'exact' ? 3 : m.kind === 'none' ? 1 : 2 };
}
