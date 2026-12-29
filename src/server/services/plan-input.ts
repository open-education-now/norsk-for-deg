/**
 * Builds the inputs for the pure planner from the database (LP-02):
 * mastery values, error rate relative to attempts, last activity, unlocks.
 */
import { assemblePlannerInput, PlanError, type PlanPort } from '../../domain/plan-input-core.ts';
import type { ErrorCategory, ExerciseType } from '../../domain/exercise-schema.ts';
import { estimateLevel, pickNextLesson } from '../../domain/next-lesson.ts';
import { masteryScore } from '../../domain/mastery.ts';
import type { CandidateExercise, LessonCandidate, PlannerInput } from '../../domain/planner.ts';
import { type Db, json } from '../db/database.ts';
import type { FreeSelection } from '../../domain/free-practice.ts';
import { needsListening } from '../../domain/no-audio.ts';
import { exerciseDupKey } from '../../domain/solution-text.ts';
import { HttpError } from '../http.ts';
import { dueCardIds, newCardIds, newCardsIntroducedToday, upcomingCardIds } from './cards.ts';
import { allGrammar, allLessons, completedLessonIds, isLessonUnlocked, type LessonDto } from './content.ts';
import { latestAttempts } from './progress.ts';
import { pickCheckExercises } from '../../domain/check.ts';
import { localDay } from '../../domain/streak.ts';
import type { MistakeAttempt } from '../../domain/mistakes.ts';
import type { GradeResult } from '../../domain/exercise-schema.ts';

/** Attempts of all exercises that were ever answered wrongly (mistake repetition, 0.25.0). */
function mistakeAttempts(db: Db, userId: string): Map<string, MistakeAttempt[]> {
  const rows = db.all<{ exercise_id: string; result: string; created_at: string }>(
    `SELECT exercise_id, result, created_at FROM attempts WHERE user_id = ? AND exercise_id IN (
       SELECT exercise_id FROM attempts WHERE user_id = ? AND result IN ('incorrect', 'almost')) ORDER BY created_at`,
    userId, userId,
  );
  const m = new Map<string, MistakeAttempt[]>();
  for (const r of rows) m.set(r.exercise_id, [...(m.get(r.exercise_id) ?? []), { result: r.result as GradeResult, at: r.created_at }]);
  return m;
}

const DAY = 86_400_000;

/** Estimated working level from the learning path (for AI context and explanation language). */
export function learnerLevel(db: Db, userId: string): string {
  return estimateLevel(allLessons(db), completedLessonIds(db, userId));
}

export function nextLessonFor(db: Db, userId: string): LessonDto | null {
  const completed = completedLessonIds(db, userId);
  return pickNextLesson(allLessons(db), completed);
}

function lessonCandidate(db: Db, userId: string, lesson: LessonDto, repeatAll: boolean): LessonCandidate {
  const latest = latestAttempts(db, userId, lesson.exerciseIds);
  const types = new Map(
    db
      .all<{ id: string; type: string }>(`SELECT id, type FROM exercises WHERE lesson_id = ? AND active = 1`, lesson.id)
      .map((r) => [r.id, r.type as ExerciseType]),
  );
  const pending = lesson.exerciseIds.filter((id) => {
    if (!types.has(id)) return false;
    if (repeatAll) return true;
    const l = latest.get(id);
    return !l || !(l.result === 'correct' || l.result === 'correct_with_typo');
  });
  return {
    id: lesson.id,
    title: lesson.title,
    pendingExerciseIds: pending,
    pendingExerciseTypes: pending.map((id) => types.get(id) ?? 'cloze'),
    hasAttempts: latest.size > 0 && !repeatAll,
  };
}

function candidates(db: Db, userId: string, whereSql: string, params: (string | number)[]): CandidateExercise[] {
  const rows = db.all<{ id: string; type: string; skill_id: string; error_category: string; payload: string; solution: string; lesson_id: string | null }>(
    `SELECT id, type, skill_id, error_category, payload, solution, lesson_id FROM exercises WHERE active = 1 AND (owner_user_id IS NULL OR owner_user_id = ?) AND (${whereSql})`,
    userId, ...params,
  );
  const latest = latestAttempts(db, userId, rows.map((r) => r.id));
  return rows.map((r) => {
    const l = latest.get(r.id);
    const payload = json.parse<Record<string, unknown>>(r.payload, {});
    return {
      id: r.id,
      type: r.type as ExerciseType,
      skillId: r.skill_id,
      errorCategory: r.error_category as ErrorCategory,
      lastAttemptAt: l?.createdAt ?? null,
      lastCorrect: l ? l.result === 'correct' || l.result === 'correct_with_typo' : null,
      attempts: l?.attempts ?? 0,
      dupKey: exerciseDupKey({ type: r.type as ExerciseType, payload: payload as never, solution: json.parse(r.solution, {}) }),
      lessonId: r.lesson_id,
      listening: needsListening({ type: r.type, payload }),
    };
  });
}

/** dupKey per exercise (for lesson and check exercises, 0.15.4) */
function dupKeysFor(db: Db, ids: string[]): Record<string, string | null> {
  if (!ids.length) return {};
  const rows = db.all<{ id: string; type: string; payload: string; solution: string }>(`SELECT id, type, payload, solution FROM exercises WHERE id IN (${ids.map(() => '?').join(',')})`, ...ids);
  return Object.fromEntries(rows.map((r) => [r.id, exerciseDupKey({ type: r.type as ExerciseType, payload: json.parse(r.payload, {}), solution: json.parse(r.solution, {}) })]));
}

/** Error pressure per category: open mistakes of the last 30 days relative to the relevant attempts. */
export function errorWeights(db: Db, userId: string, now: Date): Partial<Record<ErrorCategory, number>> {
  const since = new Date(now.getTime() - 30 * DAY).toISOString();
  const errors = db.all<{ category: string; n: number; tutor: number }>(
    `SELECT category, COUNT(*) AS n, SUM(CASE WHEN source != 'exercise' THEN 1 ELSE 0 END) AS tutor FROM error_events
     WHERE user_id = ? AND status = 'open' AND created_at >= ? GROUP BY category`,
    userId, since,
  );
  const attempts = new Map(
    db
      .all<{ category: string; n: number }>(
        `SELECT e.error_category AS category, COUNT(*) AS n FROM attempts a JOIN exercises e ON e.id = a.exercise_id
         WHERE a.user_id = ? AND a.created_at >= ? GROUP BY e.error_category`,
        userId, since,
      )
      .map((r) => [r.category, r.n]),
  );
  const out: Partial<Record<ErrorCategory, number>> = {};
  for (const e of errors) {
    const exerciseErrors = e.n - e.tutor;
    const ratio = exerciseErrors / Math.max(1, attempts.get(e.category) ?? exerciseErrors);
    out[e.category as ErrorCategory] = Math.min(1.5, ratio + e.tutor * 0.2);
  }
  return out;
}

export function masteryBySkill(db: Db, userId: string): Record<string, number> {
  const out: Record<string, number> = {};
  const rows = db.all<{ skill_id: string; wc: number; wt: number; n: number }>(
    'SELECT skill_id, SUM(weighted_correct) AS wc, SUM(weighted_total) AS wt, SUM(attempts) AS n FROM mastery WHERE user_id = ? GROUP BY skill_id',
    userId,
  );
  for (const r of rows) {
    const s = masteryScore({ weightedCorrect: r.wc, weightedTotal: r.wt, attempts: r.n });
    if (s !== null) out[r.skill_id] = s;
  }
  return out;
}

/** Oldest due competence check including exercises (DID-05). */
export function dueCheck(db: Db, userId: string, now: Date, exclude: Set<string> = new Set()): PlannerInput['check'] {
  const row = db.get<{ lesson_id: string }>(
    "SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND status = 'completed' AND check_passed_at IS NULL AND check_due_at IS NOT NULL AND check_due_at <= ? ORDER BY check_due_at LIMIT 1",
    userId, now.toISOString(),
  );
  if (!row) return null;
  const lesson = allLessons(db).find((l) => l.id === row.lesson_id);
  if (!lesson) return null;
  const rows = db.all<{ id: string; type: string }>('SELECT id, type FROM exercises WHERE lesson_id = ? AND active = 1', lesson.id).filter((r) => !exclude.has(r.id));
  const ids = pickCheckExercises(rows.map((r) => ({ id: r.id, type: r.type as ExerciseType })), `${lesson.id}:${localDay(now)}`);
  if (ids.length === 0) return null;
  const types = new Map(rows.map((r) => [r.id, r.type as ExerciseType]));
  return { lessonId: lesson.id, title: lesson.title, exerciseIds: ids, types: ids.map((id) => types.get(id) ?? 'cloze') };
}

export interface PlanRequest {
  minutes: number;
  mode: PlannerInput['mode'];
  lessonId?: string;
  grammarTopicId?: string;
  /** Practice set (listening/speaking): only these exercises, without lesson and cards. */
  practiceId?: string;
  maxNewCards: number;
  excludeExerciseIds?: Set<string>;
  excludeCardIds?: Set<string>;
  focusCategories?: ErrorCategory[];
  /** Lesson session (0.15.0): 'open' = only wrong/unanswered exercises, 'all' = all from the beginning */
  lessonScope?: 'open' | 'all';
  /** Skip the introduction (already read on the lesson page) */
  skipIntro?: boolean;
  /** „Freies Üben“ (1.5.0) */
  free?: FreeSelection;
}

/** The server side of the shared planning rules (domain/plan-input-core.ts): answers from SQLite. */
export function serverPlanPort(db: Db, userId: string): PlanPort {
  const lessons = allLessons(db);
  const byId = new Map(lessons.map((l) => [l.id, l]));
  return {
    completedLessonIds: () => completedLessonIds(db, userId),
    lessonUnlocked: (id, completed) => {
      const l = byId.get(id);
      return l ? isLessonUnlocked(l, completed) : null;
    },
    nextLessonId: (completed) => pickNextLesson(lessons, completed)?.id ?? null,
    lessonCandidate: (id, repeatAll) => lessonCandidate(db, userId, byId.get(id)!, repeatAll),
    grammarTopics: () => allGrammar(db).map((g) => ({ id: g.id, unlockLessonId: g.unlockLessonId })),
    candidates: (f) => {
      const where: string[] = [];
      const params: string[] = [];
      const inList = (col: string, values: string[]): void => {
        if (!values.length) where.push('0');
        else {
          where.push(`${col} IN (${values.map(() => '?').join(',')})`);
          params.push(...values);
        }
      };
      if (f.ids) inList('id', f.ids);
      if (f.lessonIds) inList('lesson_id', f.lessonIds);
      if (f.grammarTopicIds) inList('grammar_topic_id', f.grammarTopicIds);
      if (f.practiceIds) inList('practice_id', f.practiceIds);
      if (f.lessonIdsOrNone) {
        where.push(f.lessonIdsOrNone.length ? `(lesson_id IS NULL OR lesson_id IN (${f.lessonIdsOrNone.map(() => '?').join(',')}))` : 'lesson_id IS NULL');
        params.push(...f.lessonIdsOrNone);
      }
      if (f.excludeFlashcards) where.push("type != 'flashcard'");
      return candidates(db, userId, where.length ? where.join(' AND ') : '1', params);
    },
    practiceExists: (id) => !!db.get('SELECT 1 FROM exercises WHERE practice_id = ? AND active = 1', id),
    mistakeAttempts: () => mistakeAttempts(db, userId),
    dueCardIds: (now) => dueCardIds(db, userId, now),
    newCardIds: (limit) => newCardIds(db, userId, limit),
    upcomingCardIds: (now, limit) => upcomingCardIds(db, userId, now, limit),
    newCardsIntroducedToday: (now) => newCardsIntroducedToday(db, userId, now),
    errorWeights: (now) => errorWeights(db, userId, now),
    masteryBySkill: () => masteryBySkill(db, userId),
    dueCheck: (now, exclude) => dueCheck(db, userId, now, exclude),
    dupKeys: (ids) => dupKeysFor(db, ids),
  };
}

/** Planner input from the database – the rules themselves are shared with the HTML version (plan-input-core.ts). */
export function buildPlannerInput(db: Db, userId: string, req: PlanRequest, now: Date = new Date()): PlannerInput {
  try {
    return assemblePlannerInput(serverPlanPort(db, userId), req, now);
  } catch (e) {
    if (e instanceof PlanError) throw new HttpError(e.status, e.message, e.code);
    throw e;
  }
}
