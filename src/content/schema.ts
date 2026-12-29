/** Schemas for editorial learning content (DID-01, DID-04, V-02, G-01). */
import * as z from 'zod';
import { areaSchema, exerciseSchema, levelSchema } from '../domain/exercise-schema.ts';

const t = z.string().trim().min(1);
const example = z.object({ no: t, de: t, note: z.string().optional() });
/** Example of a word; `gap` = the word in the form of the sentence (1.6.0, domain/gap-cards.ts) */
const wordExample = example.extend({ gap: t.optional() });
export type Example = z.infer<typeof example>;

export const POS = ['subst', 'verb', 'adj', 'adv', 'pron', 'prep', 'konj', 'num', 'interj', 'phrase', 'det'] as const;
export const POS_LABELS: Record<(typeof POS)[number], string> = {
  subst: 'Substantiv',
  verb: 'Verb',
  adj: 'Adjektiv',
  adv: 'Adverb',
  pron: 'Pronomen',
  prep: 'Präposition',
  konj: 'Konjunktion',
  num: 'Zahlwort',
  interj: 'Interjektion',
  phrase: 'Wendung',
  det: 'Determinativ',
};

export const vocabSchema = z.object({
  id: z.string().regex(/^v\.[a-z0-9æøå_.-]+$/),
  lemma: t,
  pos: z.enum(POS),
  gender: z.enum(['m', 'f', 'n', 'pl']).nullable(),
  meaningDe: t,
  forms: z.array(t).default([]),
  examples: z.array(wordExample).default([]),
  topic: t,
  level: levelSchema,
  lessonId: z.string().nullable(),
  note: z.string().optional(),
  /** similar words and antonyms (0.14.0, from content/relations.ts) */
  synonyms: z.array(t).optional(),
  antonyms: z.array(t).optional(),
});
export type VocabItem = z.infer<typeof vocabSchema>;

export const skillSchema = z.object({
  id: t,
  level: levelSchema,
  area: areaSchema,
  title: t,
  prerequisiteIds: z.array(t).default([]),
});
export type Skill = z.infer<typeof skillSchema>;

export const lessonSchema = z.object({
  id: z.string().regex(/^[abc][0-9]-[0-9]{2}$/),
  level: levelSchema,
  order: z.number().int(),
  title: t,
  subtitle: t,
  topic: t,
  skillIds: z.array(t).min(1),
  objectives: z.array(t).min(1),
  prerequisiteIds: z.array(t),
  estimatedMinutes: z.number().int().positive(),
  intro: z.array(z.object({ heading: t, body: t })).min(1),
  examples: z.array(example).min(3),
  // more: second part of another text type (domain/reading.ts)
  reading: z.object({ title: t, text: t, translation: t, more: z.object({ title: t, text: t, translation: t }).optional() }).nullable().default(null),
  vocabularyIds: z.array(t),
  grammarTopicIds: z.array(t).default([]),
  exercises: z.array(exerciseSchema).min(4),
  summary: t,
});
export type Lesson = z.infer<typeof lessonSchema>;

export const grammarTopicSchema = z.object({
  id: z.string().regex(/^g-[a-z0-9-]+$/),
  level: levelSchema,
  order: z.number().int(),
  title: t,
  category: t,
  skillId: t,
  unlockLessonId: t,
  rule: t,
  explanation: z.array(t).min(1),
  contrast: t,
  examples: z.array(example).min(2),
  commonErrors: z.array(z.object({ wrong: t, right: t, note: t })).min(1),
  exercises: z.array(exerciseSchema).min(2),
});
export type GrammarTopic = z.infer<typeof grammarTopicSchema>;
