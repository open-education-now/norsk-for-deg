/**
 * Whole solution sentence with translation (request 2026-12-09: „always translate Norwegian texts in the solutions
 * so that the whole text can be followed“). Returns the full Norwegian text of the solution
 * (gaps filled, word order arranged, mistakes corrected, listening dialogue) and – where available – the German translation.
 */
import type { Exercise } from './exercise-schema.ts';
import { correctedSentence, normalizeAnswer } from './text.ts';

type Obj = Record<string, unknown>;
const str = (x: unknown): string => (typeof x === 'string' ? x : '');

export interface SolutionText {
  /** Norwegian text (for clickable words and read-aloud) */
  no: string;
  /** German translation or null if there is none */
  de: string | null;
}

/** Full Norwegian text of the solution without translation – basis for display and the translation list. */
export function solutionNorwegian(ex: Exercise): string | null {
  const p = ex.payload as Obj;
  const s = ex.solution as Obj;
  switch (ex.type) {
    case 'multiple_choice': {
      // Listening comprehension: the whole dialogue; otherwise the correct answer (only useful if it is Norwegian)
      if (str(p.listen)) return str(p.listen);
      const opts = Array.isArray(p.options) ? (p.options as string[]) : [];
      return opts[Number(s.correctIndex)] ?? null;
    }
    case 'cloze': {
      const blanks = Array.isArray(s.blanks) ? (s.blanks as string[][]) : [];
      const parts = str(p.text).split('___');
      return parts.map((part, i) => part + (i < blanks.length ? (blanks[i]?.[0] ?? '') : '')).join('');
    }
    case 'word_order':
      return (s.accepted as string[] | undefined)?.[0] ?? null;
    case 'error_detection': {
      const tokens = (p.tokens as string[] | undefined) ?? [];
      const i = Number(s.errorIndex);
      if (!tokens.length || Number.isNaN(i)) return null;
      return correctedSentence(tokens, { errorIndex: i, correction: str(s.correction), sentence: str(s.sentence) || undefined });
    }
    case 'translation':
      return p.direction === 'no_de' ? str(p.source) : ((s.accepted as string[] | undefined)?.[0] ?? null);
    case 'dictation':
      return (s.accepted as string[] | undefined)?.[0] ?? str(p.listen) ?? null;
    case 'speak':
      return str(p.text) || ((s.accepted as string[] | undefined)?.[0] ?? null);
    default:
      // Word pairs, flashcards, conjugation, noun forms: single words, no sentences
      return null;
  }
}

/**
 * Solution sentence with translation. `lookup` finds translations for sentences without their own translation in the content
 * (machine-made list or lines of the listening dialogues).
 */
export function solutionText(ex: Exercise, lookup: (no: string) => string | undefined): SolutionText | null {
  const no = solutionNorwegian(ex)?.trim();
  if (!no) return null;
  const p = ex.payload as Obj;
  const s = ex.solution as Obj;
  let de: string | null = null;
  if (ex.type === 'translation') de = p.direction === 'no_de' ? ((s.accepted as string[] | undefined)?.[0] ?? null) : str(p.source) || null;
  else if ((ex.type === 'dictation' || ex.type === 'speak') && str(p.translation)) de = str(p.translation);
  else if (no.includes('\n')) {
    // Dialogue: line by line, the name stays
    const lines = no.split('\n').map((line) => {
      const m = /^([^:]{1,30}):\s*(.+)$/.exec(line.trim());
      const t = lookup((m ? m[2]! : line).trim());
      return t === undefined ? null : m ? `${m[1]}: ${t}` : t;
    });
    de = lines.every((l) => l !== null) ? lines.join('\n') : null;
  } else de = lookup(no) ?? null;
  // Comprehension question in the language being learned (1.6.0): the same answer in the language of the explanations
  if (ex.type === 'multiple_choice' && !str(p.listen) && p.translation) de = (p.translation as { options: string[] }).options[Number(s.correctIndex)] ?? null;
  // Multiple choice: without a translation it is unclear whether the answer is Norwegian („danke“ would be German) → show nothing
  if (ex.type === 'multiple_choice' && !str(p.listen) && de === null) return null;
  return { no, de };
}

/**
 * Key for „exercise with the same content“ (0.15.4): same solution sentence (from 3 words) or, for multiple choice,
 * the same question + correct answer. The planner never puts two exercises with the same key into one session.
 */
export function exerciseDupKey(ex: Pick<Exercise, 'type' | 'payload' | 'solution'>): string | null {
  const p = ex.payload as Obj;
  if (ex.type === 'multiple_choice') {
    const opts = Array.isArray(p.options) ? (p.options as string[]) : [];
    const right = opts[Number((ex.solution as Obj).correctIndex)] ?? '';
    return str(p.question) ? `q:${normalizeAnswer(str(p.question))}|${normalizeAnswer(right)}` : null;
  }
  const sentence = solutionNorwegian(ex as Exercise);
  if (sentence && sentence.trim().split(/\s+/).length >= 3) return `s:${normalizeAnswer(sentence)}`;
  const q = str(p.question) || str(p.source) || str(p.text);
  return q ? `q:${ex.type}:${normalizeAnswer(q)}` : null;
}
