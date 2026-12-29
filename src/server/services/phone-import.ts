/**
 * 0.29.0: takes over a backup of the phone app / HTML version into an account of the PC version.
 * The backup is added, nothing is replaced: the further progress wins per lesson and per card, answers and reviews are
 * united. Importing the same or a newer backup again is safe (ids are derived from account + original id).
 * The file comes from outside – everything is validated and only known content (lessons, exercises, words) is accepted.
 */
import { course } from '../../course/current.ts';
import { createHash } from 'node:crypto';
import * as z from 'zod';
import { sameWord } from '../../domain/csv-import.ts';
import { errorCategorySchema } from '../../domain/exercise-schema.ts';
import { POS } from '../../content/schema.ts';
import { type Db, json } from '../db/database.ts';
import type { VocabRow } from './content.ts';
import { recomputeMastery } from './progress.ts';

/** A year of daily practice is a few megabytes. */
export const PHONE_BACKUP_MAX_BYTES = 40 * 1024 * 1024;

const id = z.string().min(1).max(100);
const iso = z.string().datetime({ offset: true });
const text = (n: number) => z.string().max(n);
const count = z.number().int().min(0).max(1_000_000);

export const phoneBackupSchema = z.object({
  // the backup of the same course (norsk-local-backup / deutsch-local-backup) – checked when reading, the course is set by then
  format: z.string().refine((v) => v === course().storage.backup, { error: 'Das ist keine Sicherung der Handy-App.' }),
  version: z.literal(1),
  lessonProgress: z.record(
    id,
    z.object({
      status: z.enum(['in_progress', 'completed']),
      accuracy: z.number().min(0).max(1).nullable(),
      completedAt: iso.nullable(),
      updatedAt: iso,
      placed: z.boolean().optional(),
      checkDueAt: iso.nullish(),
      checkPassedAt: iso.nullish(),
    }),
  ),
  userVocab: z.record(id, z.object({ note: text(1000), addedFrom: text(100), createdAt: iso })),
  ownVocab: z
    .array(
      z.object({
        id,
        lemma: text(120).min(1),
        pos: z.enum(POS),
        gender: z.enum(['m', 'f', 'n', 'pl']).nullable(),
        meaningDe: text(400),
        forms: z.array(text(120)).max(20),
        examples: z.array(z.object({ no: text(500), de: text(500) })).max(20),
        topic: text(120),
        level: text(4),
      }),
    )
    .max(20_000),
  cards: z
    .array(
      z.object({
        id,
        vocabularyId: id,
        direction: z.enum(['de_no', 'no_de']),
        state: z.enum(['new', 'review', 'relearning']),
        stability: z.number().min(0).max(100_000),
        difficulty: z.number().min(0).max(10),
        due: iso,
        lastReview: iso.nullable(),
        reps: count,
        lapses: count,
        scheduledDays: count,
        createdAt: iso,
      }),
    )
    .max(50_000),
  reviews: z.array(z.object({ requestId: id, cardId: id, sessionId: id.nullable(), rating: z.number().int().min(1).max(4), elapsedDays: count, scheduledDays: count, stateBefore: z.enum(['new', 'review', 'relearning']), reviewedAt: iso })).max(300_000),
  sessions: z.array(z.object({ id, status: z.enum(['active', 'paused', 'completed', 'abandoned']), mode: text(30), plannedMinutes: z.number().int().min(1).max(600), activeSeconds: count, createdAt: iso, updatedAt: iso })).max(50_000),
  attempts: z
    .array(
      z.object({
        id,
        sessionId: id.nullable(),
        exerciseId: id,
        requestId: id,
        answer: z.unknown(),
        result: z.enum(['correct', 'correct_with_typo', 'almost', 'incorrect', 'revealed']),
        score: z.number().min(0).max(1),
        feedback: z.record(z.string(), z.unknown()),
        gradedBy: z.enum(['rules', 'ai', 'user']),
        overridden: z.boolean(),
        durationMs: z.number().min(0).max(3_600_000),
        createdAt: iso,
      }),
    )
    .max(300_000),
  errors: z.array(z.object({ id, attemptId: id.nullable(), category: errorCategorySchema, skillId: id.nullable(), original: text(4000), correction: text(4000), explanation: text(4000), status: z.enum(['open', 'resolved', 'dismissed']), createdAt: iso, updatedAt: iso })).max(100_000),
  userTexts: z.array(z.object({ id, title: text(200), body: text(50_000), createdAt: iso })).max(2000).optional(),
});
export type PhoneBackup = z.infer<typeof phoneBackupSchema>;

export interface PhoneImportResult {
  /** lessons that are completed now and were not before */
  lessons: number;
  answers: number;
  words: number;
  cards: number;
}

export function importPhoneBackup(db: Db, userId: string, b: PhoneBackup): PhoneImportResult {
  // Derived ids: the same file can be imported again (and by another account) without collisions
  const own = (kind: string, original: string): string => createHash('sha256').update(`${userId}|${kind}|${original}`).digest('hex').slice(0, 32);
  const known = (sql: string): Set<string> => new Set(db.all<{ id: string }>(sql).map((r) => r.id));
  const lessonIds = known('SELECT id FROM lessons');
  const exercises = new Map(db.all<{ id: string; skill_id: string; area: string }>('SELECT id, skill_id, area FROM exercises WHERE owner_user_id IS NULL').map((r) => [r.id, r]));
  const seedWords = known('SELECT id FROM vocabulary WHERE owner_user_id IS NULL');
  const out: PhoneImportResult = { lessons: 0, answers: 0, words: 0, cards: 0 };

  db.tx(() => {
    // ── lessons: the further state wins ──
    for (const [lessonId, p] of Object.entries(b.lessonProgress)) {
      if (!lessonIds.has(lessonId)) continue;
      const before = db.get<{ status: string }>('SELECT status FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', userId, lessonId);
      db.run(
        `INSERT INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at, placed, check_due_at, check_passed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, lesson_id) DO UPDATE SET
           placed = CASE WHEN lesson_progress.status = 'completed' AND excluded.status = 'completed' THEN MIN(lesson_progress.placed, excluded.placed)
                         WHEN excluded.status = 'completed' THEN excluded.placed ELSE lesson_progress.placed END,
           accuracy = CASE WHEN excluded.accuracy IS NULL THEN lesson_progress.accuracy ELSE MAX(COALESCE(lesson_progress.accuracy, 0), excluded.accuracy) END,
           completed_at = COALESCE(lesson_progress.completed_at, excluded.completed_at),
           check_due_at = COALESCE(lesson_progress.check_due_at, excluded.check_due_at),
           check_passed_at = COALESCE(lesson_progress.check_passed_at, excluded.check_passed_at),
           updated_at = MAX(lesson_progress.updated_at, excluded.updated_at),
           status = CASE WHEN lesson_progress.status = 'completed' THEN 'completed' ELSE excluded.status END`,
        userId, lessonId, p.status, p.accuracy, p.completedAt, p.updatedAt, p.placed ? 1 : 0, p.checkDueAt ?? null, p.checkPassedAt ?? null,
      );
      if (p.status === 'completed' && before?.status !== 'completed') out.lessons++;
    }

    // ── words: own words are matched with existing ones, editorial words keep their id ──
    const wordId = new Map<string, string>();
    for (const w of b.ownVocab) {
      const candidates = db.all<VocabRow>('SELECT * FROM vocabulary WHERE LOWER(lemma) = LOWER(?) AND (owner_user_id IS NULL OR owner_user_id = ?)', w.lemma, userId);
      const same = candidates.find((d) => sameWord({ lemma: d.lemma, pos: d.pos, meaningDe: d.meaning_de }, w));
      if (same) {
        wordId.set(w.id, same.id);
        continue;
      }
      const nid = `v.u.${own('word', w.id)}`;
      db.run(
        `INSERT OR IGNORE INTO vocabulary (id, lemma, pos, gender, meaning_de, forms, examples, topic, level, lesson_id, note, source, owner_user_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 'user', ?, ?)`,
        nid, w.lemma, w.pos, w.gender, w.meaningDe, json.str(w.forms), json.str(w.examples), w.topic, w.level, userId, b.userVocab[w.id]?.createdAt ?? new Date().toISOString(),
      );
      wordId.set(w.id, nid);
    }
    const mapWord = (original: string): string | null => wordId.get(original) ?? (seedWords.has(original) ? original : null);
    for (const [original, uv] of Object.entries(b.userVocab)) {
      const vid = mapWord(original);
      if (!vid) continue;
      out.words += db.run('INSERT OR IGNORE INTO user_vocabulary (user_id, vocabulary_id, note, added_from, created_at) VALUES (?, ?, ?, ?, ?)', userId, vid, uv.note, uv.addedFrom, uv.createdAt).changes;
      if (uv.note) db.run("UPDATE user_vocabulary SET note = ? WHERE user_id = ? AND vocabulary_id = ? AND note = ''", uv.note, userId, vid);
    }

    // ── cards: the one reviewed last wins ──
    const cardId = new Map<string, string>();
    for (const c of b.cards) {
      const vid = mapWord(c.vocabularyId);
      if (!vid) continue;
      const have = db.get<{ id: string; last_review_at: string | null }>('SELECT id, last_review_at FROM cards WHERE user_id = ? AND vocabulary_id = ? AND direction = ?', userId, vid, c.direction);
      if (!have) {
        const nid = own('card', `${vid}|${c.direction}`);
        db.run(
          `INSERT INTO cards (id, user_id, vocabulary_id, direction, state, stability, difficulty, due_at, last_review_at, reps, lapses, scheduled_days, suspended, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
          nid, userId, vid, c.direction, c.state, c.stability, c.difficulty, c.due, c.lastReview, c.reps, c.lapses, c.scheduledDays, c.createdAt,
        );
        cardId.set(c.id, nid);
        out.cards++;
        continue;
      }
      cardId.set(c.id, have.id);
      if (c.lastReview && (!have.last_review_at || Date.parse(c.lastReview) > Date.parse(have.last_review_at))) {
        db.run(
          'UPDATE cards SET state = ?, stability = ?, difficulty = ?, due_at = ?, last_review_at = ?, reps = ?, lapses = ?, scheduled_days = ? WHERE id = ? AND user_id = ?',
          c.state, c.stability, c.difficulty, c.due, c.lastReview, c.reps, c.lapses, c.scheduledDays, have.id, userId,
        );
      }
    }

    // ── sessions: only the learning time counts – a session open on the phone is continued there ──
    for (const s of b.sessions) {
      const status = s.status === 'abandoned' ? 'abandoned' : 'completed';
      db.run(
        `INSERT INTO learning_sessions (id, user_id, status, mode, planned_minutes, steps, step_results, cursor, active_seconds, reasons, planner_source, created_at, updated_at, completed_at)
         VALUES (?, ?, ?, ?, ?, '[]', '{}', 0, ?, '[]', 'rules', ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET status = excluded.status, active_seconds = excluded.active_seconds, updated_at = excluded.updated_at, completed_at = excluded.completed_at`,
        own('session', s.id), userId, status, s.mode, s.plannedMinutes, s.activeSeconds, s.createdAt, s.updatedAt, s.updatedAt,
      );
    }
    const sessionIds = new Set(b.sessions.map((s) => s.id));
    const session = (original: string | null): string | null => (original && sessionIds.has(original) ? own('session', original) : null);

    for (const r of b.reviews) {
      const cid = cardId.get(r.cardId);
      if (!cid) continue;
      db.run(
        `INSERT OR IGNORE INTO reviews (id, user_id, card_id, request_id, session_id, rating, typed_answer, elapsed_days, scheduled_days, state_before, state_after, reviewed_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, '{}', ?)`,
        own('review', r.requestId), userId, cid, r.requestId, session(r.sessionId), r.rating, r.elapsedDays, r.scheduledDays, json.str({ state: r.stateBefore }), r.reviewedAt,
      );
    }

    // ── answers and mistakes; mastery is recomputed from the united history ──
    const touched = new Map<string, { skill: string; area: string }>();
    const attemptIds = new Set<string>();
    for (const a of b.attempts) {
      const ex = exercises.get(a.exerciseId);
      if (!ex) continue;
      const n = db.run(
        `INSERT OR IGNORE INTO attempts (id, user_id, session_id, exercise_id, request_id, answer, result, score, feedback, graded_by, overridden, duration_ms, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        own('attempt', a.id), userId, session(a.sessionId), a.exerciseId, a.requestId, json.str(a.answer ?? null), a.result, a.score, json.str(a.feedback), a.gradedBy, a.overridden ? 1 : 0, Math.round(a.durationMs), a.createdAt,
      ).changes;
      attemptIds.add(a.id);
      if (!n) continue;
      out.answers++;
      touched.set(`${ex.skill_id}|${ex.area}`, { skill: ex.skill_id, area: ex.area });
    }
    for (const e of b.errors) {
      db.run(
        `INSERT INTO error_events (id, user_id, attempt_id, source, category, skill_id, original, correction, explanation, status, created_at, updated_at)
         VALUES (?, ?, ?, 'exercise', ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at WHERE excluded.updated_at > error_events.updated_at`,
        own('error', e.id), userId, e.attemptId && attemptIds.has(e.attemptId) ? own('attempt', e.attemptId) : null, e.category, e.skillId, e.original, e.correction, e.explanation, e.status, e.createdAt, e.updatedAt,
      );
    }
    for (const { skill, area } of touched.values()) recomputeMastery(db, userId, skill, area);

    for (const x of b.userTexts ?? []) {
      db.run('INSERT OR IGNORE INTO user_texts (id, user_id, title, body, analysis, created_at, updated_at) VALUES (?, ?, ?, ?, NULL, ?, ?)', own('text', x.id), userId, x.title, x.body, x.createdAt, x.createdAt);
    }
    // whoever has learned on the phone does not need the welcome flow on the PC
    db.run('UPDATE profiles SET onboarded_at = COALESCE(onboarded_at, ?), welcome_done_at = COALESCE(welcome_done_at, ?) WHERE user_id = ?', new Date().toISOString(), new Date().toISOString(), userId);
  });
  return out;
}
