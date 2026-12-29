/**
 * Shape of a backup file of the phone app / HTML version, checked before it replaces the learning data (restore in the
 * settings). The file comes from outside: a wrong type (profile: null, a card without a date) would otherwise be stored
 * and break the app at every start. Only the shape is checked and nothing is removed – fields this version does not know
 * (from a newer one) stay in the data. The PC import has its own, stricter schema (server/services/phone-import.ts).
 */
import * as z from 'zod';

/** A year of daily practice is a few megabytes (same limit as the PC import). */
export const BACKUP_MAX_BYTES = 40 * 1024 * 1024;

const id = z.string().min(1).max(200);
const date = z.string().min(1).max(40);
const text = (n: number) => z.string().max(n);
/** Numbers may be missing or null: a value that was not a number in memory (NaN) is stored as null and must not lock anybody out. */
const num = z.number().nullish();
const obj = z.looseObject;

export const backupFileSchema = obj({
  version: z.literal(1),
  createdAt: date.optional(),
  profile: obj({
    displayName: text(200),
    targetLevel: text(10).optional(),
    goal: text(2000).optional(),
    profession: text(1000).optional(),
    interests: z.array(text(200)).max(100).optional(),
    onboardedAt: date.nullish(),
    tourDoneAt: date.nullish(),
    welcomeDoneAt: date.nullish(),
  }),
  settings: obj({
    aiMode: text(20).optional(),
    correctionMode: text(20).optional(),
    tutorLanguage: text(10).optional(),
    monthlyBudgetUsd: num,
    defaultMinutes: num,
    maxNewCards: num,
    theme: text(10).optional(),
    fontScale: num,
    reducedMotion: z.boolean().optional(),
    ttsEnabled: z.boolean().optional(),
    dailyGoalMinutes: num,
    uiLanguage: text(5).optional(),
  }),
  lessonProgress: z.record(id, obj({ status: z.enum(['in_progress', 'completed']), accuracy: num, completedAt: date.nullish(), updatedAt: date.optional() })),
  userVocab: z.record(id, obj({ note: text(5000).optional(), addedFrom: text(200).optional(), createdAt: date.optional() })),
  ownVocab: z.array(obj({ id, lemma: text(500).min(1), pos: text(40), meaningDe: text(2000), forms: z.array(z.string()), examples: z.array(z.unknown()) })).max(20_000),
  cards: z
    .array(obj({ id, vocabularyId: id, direction: z.enum(['de_no', 'no_de']), state: text(20), stability: num, difficulty: num, due: date, lastReview: date.nullish(), reps: num, lapses: num, scheduledDays: num, createdAt: date }))
    .max(50_000),
  reviews: z.array(obj({ cardId: id, requestId: id.optional(), sessionId: id.nullish(), rating: num, reviewedAt: date })).max(300_000),
  sessions: z
    .array(obj({ id, status: z.enum(['active', 'paused', 'completed', 'abandoned']), mode: text(30), plannedMinutes: num, steps: z.array(z.unknown()), results: z.record(z.string(), z.unknown()), cursor: num, activeSeconds: num, createdAt: date, updatedAt: date }))
    .max(50_000),
  attempts: z.array(obj({ id, sessionId: id.nullish(), exerciseId: id, result: text(30), score: num, feedback: z.record(z.string(), z.unknown()), createdAt: date })).max(300_000),
  mastery: z.record(id, z.record(z.string(), z.unknown())).optional(),
  errors: z.array(obj({ id, attemptId: id.nullish(), category: text(60), skillId: id.nullish(), original: z.string(), correction: z.string(), explanation: z.string(), status: z.enum(['open', 'resolved', 'dismissed']), createdAt: date, updatedAt: date })).max(100_000),
  userTexts: z.array(obj({ id, title: z.string(), body: z.string(), createdAt: date })).max(5000).optional(),
  conversations: z.array(obj({ id, title: z.string(), messages: z.array(obj({ role: text(20), content: z.string() })), createdAt: date, updatedAt: date })).max(5000).optional(),
  placement: obj({ id, status: text(20) }).nullish(),
});
