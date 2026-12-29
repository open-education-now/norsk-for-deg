/**
 * Compact helper functions for writing editorial exercises.
 * All created objects are validated with exerciseSchema during the seed.
 */
import type { Area, ErrorCategory, ExerciseType, Level } from '../domain/exercise-schema.ts';
import { mixOptions } from '../domain/text.ts';
import type { VocabItem } from './schema.ts';

/** Clear instruction for cloze texts: says how many gaps there are and where the words come from. */
export function clozeInstruction(gaps: number, wordBank: boolean): string {
  if (wordBank) return gaps > 1 ? 'Wähle für jede Lücke das passende Wort aus der Wortliste.' : 'Wähle das passende Wort aus der Wortliste für die Lücke.';
  return gaps > 1 ? 'Schreibe die fehlenden Wörter in die Lücken.' : 'Schreibe das fehlende Wort in die Lücke.';
}

export interface RawExercise {
  id: string;
  type: ExerciseType;
  level: Level;
  skillId: string;
  area: Area;
  objective: string;
  instruction: string;
  payload: Record<string, unknown>;
  solution: Record<string, unknown>;
  hints: string[];
  explanation: string;
  difficulty: number;
  source: 'seed';
  errorCategory: ErrorCategory;
  lessonId: string | null;
  grammarTopicId: string | null;
  practiceId: string | null;
}

interface Ctx {
  prefix: string;
  level: Level;
  skillId: string;
  objective: string;
  lessonId?: string;
  grammarTopicId?: string;
  practiceId?: string;
}

export interface Opts {
  cat?: ErrorCategory;
  area?: Area;
  hints?: string[];
  diff?: number;
  skill?: string;
  why: string;
  /** „Find the mistake“: the whole right sentence, when replacing the one word does not give it. */
  fixed?: string;
  /** „Find the mistake“: further positions that count as right (the other swapped word, the other neighbour of a missing word). */
  alsoAt?: number[];
}

/** „Find the mistake“ with swapped words: no single word is wrong, two are in the wrong place – both count (`alsoAt`). */
export const WRONG_PLACE = 'Welches Wort steht an der falschen Stelle? Wähle es aus.';
/** „Find the mistake“ with a missing word: both neighbours of the gap count (`alsoAt`). */
export const WORD_MISSING = 'In diesem Satz fehlt ein Wort. Wähle ein Wort aus, neben dem es fehlt.';

/** Creates typed exercise builders for a lesson or a grammar topic. */
export function exercises(ctx: Ctx) {
  let n = 0;
  const make = (type: ExerciseType, instruction: string, payload: Record<string, unknown>, solution: Record<string, unknown>, o: Opts, defArea: Area, defCat: ErrorCategory): RawExercise => ({
    id: `${ctx.prefix}.${++n}`,
    type,
    level: ctx.level,
    skillId: o.skill ?? ctx.skillId,
    area: o.area ?? defArea,
    objective: ctx.objective,
    instruction,
    payload,
    solution,
    hints: o.hints ?? [],
    explanation: o.why,
    difficulty: o.diff ?? 1,
    source: 'seed',
    errorCategory: o.cat ?? defCat,
    lessonId: ctx.lessonId ?? null,
    grammarTopicId: ctx.grammarTopicId ?? null,
    practiceId: ctx.practiceId ?? null,
  });
  const choice = (instruction: string, payload: { question: string; options: string[]; listen?: string }, correct: number, o: Opts, area: Area): RawExercise => {
    const m = mixOptions(payload.options, correct, `${ctx.prefix}.${n + 1}`);
    return make('multiple_choice', instruction, { ...payload, options: m.options }, { correctIndex: m.correct }, o, area, 'vocabulary');
  };
  return {
    /** Listening comprehension: question about a text read aloud. */
    listenMc: (listen: string, question: string, options: string[], correctIndex: number, o: Opts) =>
      choice('Hör dir den Text an und beantworte die Frage.', { question, options, listen }, correctIndex, o, 'listening'),
    /** Dictation: listen to a sentence and write it down. */
    dictation: (sentence: string, translation: string, o: Opts, also: string[] = []) =>
      make('dictation', 'Hör zu und schreibe den Satz auf Norwegisch auf.', { listen: sentence, translation }, { accepted: [sentence, ...also] }, { diff: 2, ...o }, 'listening', 'spelling'),
    /** Repeat aloud: say a sentence out loud (speech recognition). */
    speak: (text: string, translation: string, o: Opts, also: string[] = []) =>
      make('speak', 'Sprich den Satz laut nach.', { text, translation }, { accepted: [text, ...also] }, o, 'speaking', 'other'),
    mc: (question: string, options: string[], correctIndex: number, o: Opts, instruction = 'Wähle die richtige Antwort.') =>
      choice(instruction, { question, options }, correctIndex, o, 'vocabulary'),
    toNo: (source: string, accepted: string[], o: Opts) =>
      make('translation', 'Übersetze ins Norwegische.', { source, direction: 'de_no' }, { accepted }, { diff: 2, ...o }, 'writing', 'vocabulary'),
    toDe: (source: string, accepted: string[], o: Opts) =>
      make('translation', 'Übersetze ins Deutsche.', { source, direction: 'no_de' }, { accepted }, o, 'reading', 'vocabulary'),
    cloze: (text: string, blanks: string[][], o: Opts, wordBank?: string[], instruction = clozeInstruction(blanks.length, !!wordBank)) =>
      make('cloze', instruction, wordBank ? { text, wordBank } : { text }, { blanks }, o, 'grammar', 'other'),
    order: (sentence: string, o: Opts & { translation?: string; also?: string[] }) => {
      // the commas belong to the solution, not to the tiles: they would give away the order (1.5.1)
      const clean = sentence.replace(/[.!?]$/, '');
      const tokens = clean.replace(/,/g, '').split(' ');
      const upper = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
      return make(
        'word_order',
        'Bringe die Wörter in die richtige Reihenfolge.',
        o.translation ? { tokens, translation: o.translation } : { tokens },
        { accepted: [clean, ...(o.also ?? []).map(upper)] },
        { diff: 2, ...o },
        'grammar',
        'word_order_v2',
      );
    },
    pairs: (pairs: [string, string][], o: Opts, instruction = 'Ordne die Paare zu.') =>
      make('match_pairs', instruction, { pairs: pairs.map(([left, right]) => ({ left, right })) }, {}, o, 'vocabulary', 'vocabulary'),
    flash: (front: string, back: string, o: Opts) => make('flashcard', 'Erinnere dich an die Antwort und dreh dann die Karte um.', { front, back }, {}, o, 'vocabulary', 'vocabulary'),
    findError: (sentence: string, errorIndex: number, correction: string, o: Opts, instruction = 'Welches Wort ist falsch? Wähle es aus.') =>
      make('error_detection', instruction, { tokens: sentence.split(' ') }, { errorIndex, correction, ...(o.fixed ? { sentence: o.fixed } : {}), ...(o.alsoAt?.length ? { also: o.alsoAt } : {}) }, { diff: 2, ...o }, 'grammar', 'other'),
    conj: (verb: string, meaning: string, cells: [string, ...string[]][], o: Opts) =>
      make(
        'conjugation',
        'Ergänze die Verbformen.',
        { verb, meaning, labels: cells.map((c) => c[0]) },
        { cells: cells.map(([label, ...accepted]) => ({ label, accepted })) },
        { diff: 2, ...o },
        'grammar',
        'verb_present',
      ),
    noun: (lemma: string, meaning: string, forms: string[][], o: Opts) => {
      const labels = ['unbestimmt Singular', 'bestimmt Singular', 'unbestimmt Plural', 'bestimmt Plural'];
      return make(
        'noun_inflection',
        'Ergänze die vier Formen des Substantivs.',
        { lemma, meaning, labels },
        { cells: forms.map((accepted, i) => ({ label: labels[i], accepted })) },
        { diff: 2, ...o },
        'grammar',
        'definite_form',
      );
    },
  };
}

/** Shorthand for vocabulary. */
export function vocab(lessonId: string | null, level: Level, topic: string) {
  return (
    lemma: string,
    pos: VocabItem['pos'],
    gender: VocabItem['gender'],
    meaningDe: string,
    extra: { forms?: string[]; ex?: [string, string][]; note?: string; id?: string } = {},
  ): VocabItem => ({
    id: extra.id ?? `v.${slug(lemma)}.${pos}`,
    lemma,
    pos,
    gender,
    meaningDe,
    forms: extra.forms ?? [],
    examples: (extra.ex ?? []).map(([no, de]) => ({ no, de })),
    topic,
    level,
    lessonId,
    ...(extra.note ? { note: extra.note } : {}),
  });
}

export function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/^å /, '')
    .replace(/[^a-z0-9æøå]+/g, '_')
    .replace(/^_|_$/g, '');
}
