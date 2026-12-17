/** Structured AI output (KI-05) – every answer is checked against these schemas on the server. */
import * as z from 'zod';
import { ERROR_CATEGORIES } from '../../domain/exercise-schema.ts';
import { POS } from '../../content/schema.ts';

const category = z.enum(ERROR_CATEGORIES).catch('other');
const s = (max: number) => z.string().trim().max(max);
/** Score 0–5; texts like „4/5“ are read. */
const score = z.preprocess((v) => (typeof v === 'string' ? Number.parseFloat(v) : v), z.number().min(0).max(5));

export const correctionSchema = z.object({
  original: s(400).min(1),
  corrected: s(400).min(1),
  explanation: s(800).min(1),
  category,
  kind: z.enum(['error', 'variant', 'style']).catch('error'),
});
export type Correction = z.infer<typeof correctionSchema>;

export const vocabSuggestionSchema = z.object({
  lemma: s(80).min(1),
  pos: z.enum(POS).catch('phrase'),
  gender: z.enum(['m', 'f', 'n']).nullable().catch(null),
  meaning_de: s(160).min(1),
  example_no: s(200).nullable().optional(),
});
export type VocabSuggestion = z.infer<typeof vocabSuggestionSchema>;

export const tutorReplySchema = z.object({
  reply: s(6000).min(1),
  corrections: z.array(correctionSchema).max(8).default([]),
  vocabulary_suggestions: z.array(vocabSuggestionSchema).max(6).default([]),
  // 0.16.1: lesson_id = matching lesson (the server checks whether it is unlocked)
  exercise_suggestion: z.object({ category, description: s(300).min(1), lesson_id: z.string().max(12).nullable().catch(null).default(null) }).nullable().default(null),
  uncertainty: s(400).nullable().default(null),
});
export type TutorReply = z.infer<typeof tutorReplySchema>;

/** Answer in a conversation exercise: role text separate from translation and help. */
export const scenarioReplySchema = z.object({
  role_reply: s(1500).min(1),
  translation_de: s(1500).nullable().default(null),
  help_de: s(3000).nullable().default(null),
  corrections: z.array(correctionSchema).max(8).default([]),
  vocabulary_suggestions: z.array(vocabSuggestionSchema).max(6).default([]),
  uncertainty: s(400).nullable().default(null),
});
export type ScenarioReply = z.infer<typeof scenarioReplySchema>;

export const conversationReviewSchema = z.object({
  summary: s(2000).min(1),
  corrections: z.array(correctionSchema).max(15).default([]),
  uncertainty: s(400).nullable().default(null),
});

export const openGradeSchema = z.object({
  verdict: z.enum(['correct', 'acceptable_variant', 'incorrect']),
  confidence: z.number().min(0).max(1),
  corrected: s(500),
  explanation: s(1000).min(1),
  category: category.nullable().default(null),
});
export type OpenGrade = z.infer<typeof openGradeSchema>;

export const generatedExercisesSchema = z.object({
  exercises: z
    .array(
      z.object({
        type: z.enum(['multiple_choice', 'translation', 'cloze', 'word_order', 'error_detection']),
        instruction: s(200).min(1),
        payload: z.record(z.string(), z.unknown()),
        solution: z.record(z.string(), z.unknown()),
        // Lenient hints: a single text, null or more than three entries are no reason to reject
        hints: z.preprocess((v) => (typeof v === 'string' ? [v] : (v ?? [])), z.array(z.string().trim().min(1).transform((x) => x.slice(0, 200)))).transform((a) => a.slice(0, 3)).catch([]),
        explanation: s(800).min(1),
        difficulty: z.number().int().min(1).max(5).catch(2),
        error_category: category,
      }),
    )
    .min(1)
    .max(12),
});

export const writingFeedbackSchema = z.object({
  corrected_text: s(6000).min(1),
  changes: z.array(correctionSchema).max(25).default([]),
  overall_feedback: s(1500).min(1),
  /** The text misses the task or is not meaningful Norwegian text – then no individual corrections. */
  off_task: z.boolean().catch(false).default(false),
  // Lenient scores: „4“, „4/5“ or missing values do not make the whole feedback invalid
  scores: z
    .object({ spelling: score, grammar: score, vocabulary: score, style: score, clarity: score, naturalness: score })
    .nullable()
    .catch(null)
    .default(null),
  uncertainty: s(400).nullable().default(null),
});

export const recommendationSchema = z.object({
  recommendation: s(1200).min(1),
  // Lenient (0.13.0): unknown focus areas are dropped, more than three are cut, minutes rounded to allowed values
  focus_categories: z
    .preprocess((v) => (Array.isArray(v) ? v : typeof v === 'string' ? [v] : []), z.array(z.unknown()))
    .transform((a) => a.filter((c): c is (typeof ERROR_CATEGORIES)[number] => typeof c === 'string' && (ERROR_CATEGORIES as readonly string[]).includes(c)).slice(0, 3))
    .catch([]),
  suggested_minutes: z.preprocess((v) => {
    const n = typeof v === 'string' ? Number.parseFloat(v) : v;
    if (typeof n !== 'number' || !Number.isFinite(n)) return 15;
    return [5, 15, 30, 60, 90].reduce((best, m) => (Math.abs(m - n) < Math.abs(best - n) ? m : best), 15);
  }, z.number()),
});

/** Reading (L-01): analysis of an imported text – sentence translation, summary, questions. */
export const readingAnalysisSchema = z.object({
  summary_de: s(1200).min(1),
  level_estimate: z.enum(['A0', 'A1', 'A2', 'B1', 'B2', 'C1']).catch('B1'),
  sentences: z.array(z.object({ no: s(600).min(1), de: s(800).min(1) })).min(1).max(60),
  questions: z.array(z.object({ question: s(300).min(1), answer: s(400).min(1) })).max(5).default([]),
  uncertainty: s(400).nullable().default(null),
});

/** Reading (L-01): explain a word in context if it is not in the dictionary. */
export const wordExplainSchema = z.object({
  lemma: s(80).min(1),
  pos: z.enum(POS).catch('phrase'),
  gender: z.enum(['m', 'f', 'n', 'pl']).nullable().catch(null),
  meaning_de: s(160).min(1),
  meaning_in_context: s(300).min(1),
  forms: z.array(s(60).min(1)).max(6).default([]),
  uncertainty: s(300).nullable().default(null),
});

/** Specialist vocabulary for one's own job (NO-03, 0.14.0): suggestions that the person chooses from before saving. */
export const professionTermSchema = z.object({
  lemma: s(80).min(1),
  pos: z.enum(POS).catch('phrase'),
  gender: z.enum(['m', 'f', 'n']).nullable().catch(null),
  meaning_de: s(160).min(1),
  example_no: s(200).nullable().catch(null).default(null),
  example_de: s(200).nullable().catch(null).default(null),
});
export const professionVocabSchema = z.object({
  terms: z.preprocess((v) => (Array.isArray(v) ? v : []), z.array(z.unknown()))
    .transform((arr) => arr.flatMap((x) => {
      const r = professionTermSchema.safeParse(x);
      return r.success ? [r.data] : [];
    }).slice(0, 20))
    .refine((arr) => arr.length >= 3, 'zu wenige gültige Begriffe'),
  uncertainty: s(400).nullable().catch(null).default(null),
});
