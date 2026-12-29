/**
 * Universal exercise schema (UE-01, UE-03). Used for seed data and for
 * AI-generated exercises – invalid content is never published.
 */
import './zod-messages.ts';
import * as z from 'zod';

export const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'] as const;
export const levelSchema = z.enum(LEVELS);
export type Level = z.infer<typeof levelSchema>;

export const AREAS = ['vocabulary', 'grammar', 'reading', 'writing', 'listening', 'speaking'] as const;
export const areaSchema = z.enum(AREAS);
export type Area = z.infer<typeof areaSchema>;
export const AREA_LABELS: Record<Area, string> = {
  vocabulary: 'Wortschatz',
  grammar: 'Grammatik',
  reading: 'Lesen',
  writing: 'Schreiben',
  listening: 'Hören',
  speaking: 'Sprechen',
};

export const EXERCISE_TYPES = [
  'multiple_choice',
  'translation',
  'cloze',
  'word_order',
  'match_pairs',
  'flashcard',
  'error_detection',
  'conjugation',
  'noun_inflection',
  'dictation',
  'speak',
] as const;
export const exerciseTypeSchema = z.enum(EXERCISE_TYPES);
export type ExerciseType = z.infer<typeof exerciseTypeSchema>;
export const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  multiple_choice: 'Auswahl',
  translation: 'Übersetzung',
  cloze: 'Lückentext',
  word_order: 'Satzbau',
  match_pairs: 'Wortpaare',
  flashcard: 'Karteikarte',
  error_detection: 'Fehler finden',
  conjugation: 'Konjugation',
  noun_inflection: 'Substantivformen',
  dictation: 'Diktat',
  speak: 'Nachsprechen',
};

/** Error categories for the error journal (KI-03) and the planner. */
export const ERROR_CATEGORIES = [
  'case',
  'vocabulary',
  'spelling',
  'special_letters',
  'gender_article',
  'definite_form',
  'plural',
  'verb_present',
  'verb_past',
  'word_order_v2',
  'negation',
  'question',
  'pronoun',
  'possessive',
  'preposition',
  'adjective',
  'modal_verb',
  'numbers',
  'time',
  'subordinate_clause',
  'other',
] as const;
export const errorCategorySchema = z.enum(ERROR_CATEGORIES);
export type ErrorCategory = z.infer<typeof errorCategorySchema>;
export const ERROR_CATEGORY_LABELS: Record<ErrorCategory, string> = {
  case: 'Fälle: Nominativ, Akkusativ, Dativ, Genitiv',
  vocabulary: 'Wörter & Bedeutung',
  spelling: 'Rechtschreibung',
  special_letters: 'Sonderbuchstaben æ, ø, å',
  gender_article: 'en, ei, et – Geschlecht der Nomen (Genus)',
  definite_form: '„der/die/das“ als Endung: bilen, huset (bestimmte Form)',
  plural: 'Mehrzahl (Plural)',
  verb_present: 'Verben in der Gegenwart (Präsens)',
  verb_past: 'Verben in der Vergangenheit',
  word_order_v2: 'Satzbau: Verb an 2. Stelle (V2)',
  negation: 'Verneinung mit „ikke“',
  question: 'Fragen bilden',
  pronoun: 'jeg, du, meg … (Pronomen)',
  possessive: 'min, din, sin … – wem gehört was (Possessivpronomen)',
  preposition: 'i, på, til … – kleine Ortswörter (Präpositionen)',
  adjective: 'Eigenschaftswörter: stor, stort, store (Adjektive)',
  modal_verb: 'kan, må, vil, skal – Hilfsverben (Modalverben)',
  numbers: 'Zahlen',
  time: 'Uhrzeit & Datum',
  subordinate_clause: 'Nebensätze mit fordi, at, hvis …',
  other: 'Sonstiges',
};

const nonEmpty = z.string().trim().min(1);
const accepted = z.array(nonEmpty).min(1);

/** Optional: text that can be played via speech output before the question (listening comprehension). */
const listen = z.string().trim().min(1).max(2000).optional();

/** `translation`: question in the language being learned (from B1, 1.6.0) – the same in the language of the explanations, same order. */
export const mcPayload = z.object({ question: nonEmpty, options: z.array(nonEmpty).min(2).max(6), listen, translation: z.object({ question: nonEmpty, options: z.array(nonEmpty) }).optional() });
export const mcSolution = z.object({ correctIndex: z.number().int().min(0) });

export const translationPayload = z.object({ source: nonEmpty, direction: z.enum(['de_no', 'no_de']) });
export const translationSolution = z.object({ accepted });

/** Cloze: gaps as "___" in the text. Optional word bank. */
export const clozePayload = z.object({ text: nonEmpty.refine((t) => t.includes('___'), 'Text braucht ___'), wordBank: z.array(nonEmpty).optional() });
export const clozeSolution = z.object({ blanks: z.array(accepted).min(1) });

export const wordOrderPayload = z.object({ tokens: z.array(nonEmpty).min(2).max(14), translation: z.string().optional() });
export const wordOrderSolution = z.object({ accepted });

export const matchPairsPayload = z.object({ pairs: z.array(z.object({ left: nonEmpty, right: nonEmpty })).min(2).max(8) });
export const matchPairsSolution = z.object({});

export const flashcardPayload = z.object({ front: nonEmpty, back: nonEmpty });
export const flashcardSolution = z.object({});

export const errorDetectionPayload = z.object({ tokens: z.array(nonEmpty).min(2).max(16) });
/**
 * `sentence`: the whole right sentence, needed when the fix is more than a new word in the same place (word order, a word too many).
 * `also`: further positions that count as right – with two swapped words either one is in the wrong place, with a missing
 * word both neighbours are fair to tap.
 */
export const errorDetectionSolution = z.object({ errorIndex: z.number().int().min(0), correction: nonEmpty, sentence: nonEmpty.optional(), also: z.array(z.number().int().min(0)).optional() });

const cell = z.object({ label: nonEmpty, accepted });
export const conjugationPayload = z.object({ verb: nonEmpty, meaning: nonEmpty, labels: z.array(nonEmpty).min(1) });
export const conjugationSolution = z.object({ cells: z.array(cell).min(1) });

export const nounInflectionPayload = z.object({ lemma: nonEmpty, meaning: nonEmpty, labels: z.array(nonEmpty).min(1) });
export const nounInflectionSolution = z.object({ cells: z.array(cell).min(1) });

/** Dictation: the text is read aloud, learners write it down (H-01). */
export const dictationPayload = z.object({ listen: z.string().trim().min(1).max(300), translation: z.string().optional() });
export const dictationSolution = z.object({ accepted });

/** Repeat aloud: say the sentence out loud; speech recognition provides the text (S-01). */
export const speakPayload = z.object({ text: nonEmpty, translation: nonEmpty });
export const speakSolution = z.object({ accepted });

export const payloadSchemas = {
  multiple_choice: { payload: mcPayload, solution: mcSolution },
  translation: { payload: translationPayload, solution: translationSolution },
  cloze: { payload: clozePayload, solution: clozeSolution },
  word_order: { payload: wordOrderPayload, solution: wordOrderSolution },
  match_pairs: { payload: matchPairsPayload, solution: matchPairsSolution },
  flashcard: { payload: flashcardPayload, solution: flashcardSolution },
  error_detection: { payload: errorDetectionPayload, solution: errorDetectionSolution },
  conjugation: { payload: conjugationPayload, solution: conjugationSolution },
  noun_inflection: { payload: nounInflectionPayload, solution: nounInflectionSolution },
  dictation: { payload: dictationPayload, solution: dictationSolution },
  speak: { payload: speakPayload, solution: speakSolution },
} as const;

export const exerciseSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9_.-]*$/),
    type: exerciseTypeSchema,
    level: levelSchema,
    skillId: nonEmpty,
    area: areaSchema,
    objective: nonEmpty,
    instruction: nonEmpty,
    payload: z.record(z.string(), z.unknown()),
    solution: z.record(z.string(), z.unknown()),
    hints: z.array(nonEmpty).default([]),
    explanation: nonEmpty,
    difficulty: z.number().int().min(1).max(5),
    source: z.enum(['seed', 'ai', 'user']).default('seed'),
    errorCategory: errorCategorySchema,
    lessonId: z.string().nullable().default(null),
    grammarTopicId: z.string().nullable().default(null),
    /** Practice set outside lessons/grammar (listening, speaking). */
    practiceId: z.string().nullable().default(null),
  })
  .superRefine((ex, ctx) => {
    const s = payloadSchemas[ex.type];
    const p = s.payload.safeParse(ex.payload);
    if (!p.success) ctx.addIssue({ code: 'custom', message: `payload ungültig (${ex.type}): ${p.error.issues.map((i) => i.path.join('.') + ' ' + i.message).join('; ')}` });
    const sol = s.solution.safeParse(ex.solution);
    if (!sol.success) ctx.addIssue({ code: 'custom', message: `solution ungültig (${ex.type}): ${sol.error.issues.map((i) => i.message).join('; ')}` });
    if (p.success && sol.success) {
      // consistency checks across types
      if (ex.type === 'multiple_choice') {
        const pl = p.data as z.infer<typeof mcPayload>;
        const so = sol.data as z.infer<typeof mcSolution>;
        if (so.correctIndex >= pl.options.length) ctx.addIssue({ code: 'custom', message: 'correctIndex außerhalb der Optionen' });
        if (pl.translation && pl.translation.options.length !== pl.options.length) ctx.addIssue({ code: 'custom', message: 'Übersetzung hat eine andere Zahl von Antworten' });
      }
      if (ex.type === 'cloze') {
        const gaps = (p.data as z.infer<typeof clozePayload>).text.split('___').length - 1;
        if (gaps !== (sol.data as z.infer<typeof clozeSolution>).blanks.length) ctx.addIssue({ code: 'custom', message: `Anzahl Lücken (${gaps}) ≠ Lösungen` });
      }
      if (ex.type === 'word_order') {
        // punctuation does not count: the solution shows commas, the tiles do not (1.5.1)
        const words = (list: string[]): string => list.map((x) => x.toLowerCase().replace(/[.,!?]+$/, '')).sort().join(' ');
        const tokens = words((p.data as z.infer<typeof wordOrderPayload>).tokens);
        for (const a of (sol.data as z.infer<typeof wordOrderSolution>).accepted) {
          if (words(a.split(/\s+/)) !== tokens) ctx.addIssue({ code: 'custom', message: `Lösung "${a}" nutzt nicht genau die Bausteine` });
        }
      }
      if (ex.type === 'error_detection') {
        const n = (p.data as z.infer<typeof errorDetectionPayload>).tokens.length;
        const so = sol.data as z.infer<typeof errorDetectionSolution>;
        if (so.errorIndex >= n) ctx.addIssue({ code: 'custom', message: 'errorIndex außerhalb' });
        if (so.also?.some((i) => i >= n || i === so.errorIndex)) ctx.addIssue({ code: 'custom', message: 'also außerhalb oder gleich errorIndex' });
        // at least one word must stay wrong to tap
        if (new Set([so.errorIndex, ...(so.also ?? [])]).size >= n) ctx.addIssue({ code: 'custom', message: 'jedes Wort wäre richtig' });
      }
      if (ex.type === 'conjugation' || ex.type === 'noun_inflection') {
        const labels = (p.data as { labels: string[] }).labels;
        const cells = (sol.data as { cells: { label: string }[] }).cells;
        if (labels.length !== cells.length || labels.some((l, i) => cells[i]?.label !== l)) ctx.addIssue({ code: 'custom', message: 'labels ≠ cells' });
      }
    }
  });
export type Exercise = z.infer<typeof exerciseSchema>;

/** Answer formats per exercise type (sent by the client). */
export const answerSchemas = {
  multiple_choice: z.object({ index: z.number().int().min(0).max(10) }),
  translation: z.object({ text: z.string().max(500) }),
  cloze: z.object({ blanks: z.array(z.string().max(100)).max(10) }),
  word_order: z.object({ order: z.array(z.number().int().min(0).max(20)).max(20) }),
  match_pairs: z.object({ mapping: z.array(z.number().int().min(-1).max(10)).max(10) }),
  flashcard: z.object({ knew: z.boolean() }),
  error_detection: z.object({ index: z.number().int().min(0).max(20) }),
  conjugation: z.object({ cells: z.array(z.string().max(60)).max(10) }),
  noun_inflection: z.object({ cells: z.array(z.string().max(60)).max(10) }),
  dictation: z.object({ text: z.string().max(500) }),
  /** typed: written from memory instead of spoken (1.11.0) */
  speak: z.object({ text: z.string().max(500), typed: z.boolean().optional() }),
} as const;

export type GradeResult = 'correct' | 'correct_with_typo' | 'almost' | 'incorrect' | 'revealed';
