/**
 * Builds the inputs for the pure planner from the database (LP-02):
 * mastery values, error rate relative to attempts, last activity, unlocks.
 */
import { FORMS_PRACTICE, formsPracticeId } from '../../content/form-drills.ts';
import type { ErrorCategory, ExerciseType } from '../../domain/exercise-schema.ts';
import { estimateLevel, pickNextLesson } from '../../domain/next-lesson.ts';
import { masteryScore } from '../../domain/mastery.ts';
import type { CandidateExercise, LessonCandidate, PlannerInput } from '../../domain/planner.ts';
import { type Db, json } from '../db/database.ts';
import { exerciseDupKey } from '../../domain/solution-text.ts';
import { HttpError } from '../http.ts';
import { dueCardIds, newCardIds, newCardsIntroducedToday, upcomingCardIds } from './cards.ts';
import { allGrammar, allLessons, completedLessonIds, isLessonUnlocked, type LessonDto } from './content.ts';
import { latestAttempts } from './progress.ts';
import { pickCheckExercises } from '../../domain/check.ts';
import { mistakeExercises, type MistakeAttempt } from '../../domain/mistakes.ts';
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
  const rows = db.all<{ id: string; type: string; skill_id: string; error_category: string; payload: string; solution: string }>(
    `SELECT id, type, skill_id, error_category, payload, solution FROM exercises WHERE active = 1 AND (owner_user_id IS NULL OR owner_user_id = ?) AND (${whereSql})`,
    userId, ...params,
  );
  const latest = latestAttempts(db, userId, rows.map((r) => r.id));
  return rows.map((r) => {
    const l = latest.get(r.id);
    return {
      id: r.id,
      type: r.type as ExerciseType,
      skillId: r.skill_id,
      errorCategory: r.error_category as ErrorCategory,
      lastAttemptAt: l?.createdAt ?? null,
      lastCorrect: l ? l.result === 'correct' || l.result === 'correct_with_typo' : null,
      attempts: l?.attempts ?? 0,
      dupKey: exerciseDupKey({ type: r.type as ExerciseType, payload: json.parse(r.payload, {}), solution: json.parse(r.solution, {}) }),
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
  const ids = pickCheckExercises(rows.map((r) => ({ id: r.id, type: r.type as ExerciseType })), `${lesson.id}:${now.toISOString().slice(0, 10)}`);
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
}

export function buildPlannerInput(db: Db, userId: string, req: PlanRequest, now: Date = new Date()): PlannerInput {
  const completed = completedLessonIds(db, userId);
  const lessons = allLessons(db);
  let nextLesson: LessonCandidate | null = null;
  if (req.mode === 'lesson' && req.lessonId) {
    const lesson = lessons.find((l) => l.id === req.lessonId);
    if (!lesson) throw new HttpError(404, 'Lektion nicht gefunden.', 'not_found');
    if (!isLessonUnlocked(lesson, completed)) throw new HttpError(403, 'Diese Lektion ist noch nicht freigeschaltet – schließe zuerst die vorherigen Lektionen ab.', 'locked');
    nextLesson = lessonCandidate(db, userId, lesson, req.lessonScope === 'all' ? true : req.lessonScope === 'open' ? false : completed.has(lesson.id));
    if (req.skipIntro && nextLesson) nextLesson = { ...nextLesson, hasAttempts: true };
  } else if (!req.practiceId && !req.focusCategories?.length && (req.mode === 'mixed' || req.mode === 'lesson')) {
    // „Practise mistakes“ (focusCategories) deliberately plans no new lesson
    const next = pickNextLesson(lessons, completed);
    if (next) nextLesson = lessonCandidate(db, userId, next, false);
  }

  // Grammar: topics whose linked lesson is completed or currently active
  const activeLessonId = nextLesson?.id;
  let grammarIds = allGrammar(db)
    .filter((g) => completed.has(g.unlockLessonId) || g.unlockLessonId === activeLessonId)
    .map((g) => g.id);
  if (req.mode === 'grammar' && req.grammarTopicId) {
    if (!grammarIds.includes(req.grammarTopicId)) throw new HttpError(403, 'Dieses Grammatikthema wird mit der zugehörigen Lektion freigeschaltet.', 'locked');
    grammarIds = [req.grammarTopicId];
  }
  // Form training (0.18.0): words of all completed lessons plus the current one
  const formSets = req.practiceId === FORMS_PRACTICE ? [...completed, ...[pickNextLesson(lessons, completed)?.id].filter((x): x is string => !!x)].map(formsPracticeId) : [];
  if (req.practiceId === FORMS_PRACTICE && formSets.length === 0) throw new HttpError(404, 'Das Formentraining startet, sobald du eine Lektion mit Substantiven, Verben oder Adjektiven begonnen hast.', 'not_found');
  const grammarPool = req.practiceId
    ? req.practiceId === FORMS_PRACTICE
      ? candidates(db, userId, `practice_id IN (${formSets.map(() => '?').join(',')})`, formSets)
      : candidates(db, userId, 'practice_id = ?', [req.practiceId])
    : grammarIds.length
      ? candidates(db, userId, `grammar_topic_id IN (${grammarIds.map(() => '?').join(',')})`, grammarIds)
      : [];
  if (req.practiceId === FORMS_PRACTICE && grammarPool.length === 0) throw new HttpError(404, 'Das Formentraining startet, sobald du eine Lektion mit Substantiven, Verben oder Adjektiven begonnen hast.', 'not_found');
  if (req.practiceId && grammarPool.length === 0) throw new HttpError(404, 'Dieses Übungsset gibt es nicht.', 'not_found');
  const completedIds = [...completed];
  const applicationPool = completedIds.length
    ? candidates(db, userId, `lesson_id IN (${completedIds.map(() => '?').join(',')}) AND type != 'flashcard'`, completedIds)
    : [];

  const exclude = req.excludeExerciseIds ?? new Set<string>();
  const excludeCards = req.excludeCardIds ?? new Set<string>();
  // 0.25.0: own mistakes – due ones in mixed sessions, all not yet learned ones with „Fehler üben“
  const mistakeIds = req.practiceId || !(req.mode === 'mixed' || req.mode === 'mistakes') ? [] : mistakeExercises(mistakeAttempts(db, userId), now, { all: req.mode === 'mistakes' });
  const mistakeById = new Map(
    // 0.27.0: „Heute lernen“ only repeats mistakes from completed lessons (or grammar/practice) – open lessons repeat
    // their own exercises; „Fehler üben“ (mode 'mistakes') takes all
    (mistakeIds.length
      ? candidates(db, userId, `type != 'flashcard' AND id IN (${mistakeIds.map(() => '?').join(',')}) ${req.mode === 'mistakes' ? '' : ` AND (lesson_id IS NULL${completedIds.length ? ` OR lesson_id IN (${completedIds.map(() => '?').join(',')})` : ''})`}`, req.mode === 'mistakes' ? mistakeIds : [...mistakeIds, ...completedIds])
      : []
    ).map((c) => [c.id, c]),
  );
  const mistakePool = mistakeIds.map((id) => mistakeById.get(id)).filter((c): c is CandidateExercise => !!c && !exclude.has(c.id));
  const remainingNew = Math.max(0, req.maxNewCards - newCardsIntroducedToday(db, userId, now));
  if (nextLesson) {
    const keep = nextLesson.pendingExerciseIds.map((id, i) => ({ id, t: nextLesson!.pendingExerciseTypes[i] })).filter((x) => !exclude.has(x.id));
    nextLesson = { ...nextLesson, pendingExerciseIds: keep.map((x) => x.id), pendingExerciseTypes: keep.map((x) => x.t ?? 'cloze'), hasAttempts: nextLesson.hasAttempts || exclude.size > 0 };
    if (nextLesson.pendingExerciseIds.length === 0) nextLesson = null;
  }
  // Only when planning a new session (not when extending/swapping) – otherwise duplicate checks
  const check = req.mode === 'mixed' && !req.practiceId && exclude.size === 0 ? dueCheck(db, userId, now, exclude) : null;
  return {
    check,
    dupKeys: dupKeysFor(db, [...(nextLesson?.pendingExerciseIds ?? []), ...(check?.exerciseIds ?? [])]),
    minutes: req.minutes,
    now,
    mode: req.mode,
    dueCardIds: req.practiceId ? [] : dueCardIds(db, userId, now).filter((id) => !excludeCards.has(id)),
    ...(req.mode === 'reviews' ? { upcomingCardIds: upcomingCardIds(db, userId, now).filter((id) => !excludeCards.has(id)) } : {}),
    newCardIds: req.practiceId ? [] : newCardIds(db, userId, remainingNew + excludeCards.size).filter((id) => !excludeCards.has(id)).slice(0, remainingNew),
    maxNewCards: req.practiceId ? 0 : remainingNew,
    nextLesson,
    grammarPool: grammarPool.filter((e) => !exclude.has(e.id)),
    applicationPool: req.practiceId ? [] : applicationPool.filter((e) => !exclude.has(e.id)),
    mistakePool,
    errorWeights: errorWeights(db, userId, now),
    masteryBySkill: masteryBySkill(db, userId),
    ...(req.focusCategories ? { focusCategories: req.focusCategories } : {}),
  };
}
