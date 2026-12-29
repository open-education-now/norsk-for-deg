/**
 * Learning progress: attempts, mastery, error journal and lesson completion.
 * All writes are transactional and idempotent via request_id (DATA-02).
 */
import { defaultUiLang } from '../../course/current.ts';
import type { UiLang } from '../../course/types.ts';
import { isOptionalExercise } from '../../domain/optional-exercise.ts';
import { firmNote, LESSON_PASS_ACCURACY } from '../../domain/lesson-pass.ts';
import { course } from '../../course/current.ts';
import type { Exercise, GradeResult } from '../../domain/exercise-schema.ts';
import { grade, isCorrect, publicView, solutionDisplay, type GradeFeedback } from '../../domain/grading.ts';
import { evidenceWeight, typedInstead, updateMastery, type MasteryState } from '../../domain/mastery.ts';
import { seededPermutation } from '../../domain/text.ts';
import { checkDueAfterCompletion } from '../../domain/check.ts';
import { type Db, json } from '../db/database.ts';
import { HttpError } from '../http.ts';
import { newId, nowIso } from '../util.ts';
import { allGrammar, getExercise, getLesson, learnerName } from './content.ts';
import type { SolutionText } from '../../domain/solution-text.ts';
import { addVocabularyToUser } from './cards.ts';

export interface AttemptRecord {
  id: string;
  exerciseId: string;
  result: GradeResult;
  score: number;
  feedback: GradeFeedback & { explanation: string; /** whole solution sentence with translation (0.15.4) */ solution?: SolutionText | null };
  answer: unknown;
  gradedBy: 'rules' | 'ai' | 'user';
  overridden: boolean;
  createdAt: string;
}

interface AttemptRow {
  id: string;
  exercise_id: string;
  result: string;
  score: number;
  feedback: string;
  answer: string;
  graded_by: string;
  overridden: number;
  created_at: string;
  [k: string]: string | number | null;
}

export function rowToAttempt(r: AttemptRow): AttemptRecord {
  return {
    id: r.id,
    exerciseId: r.exercise_id,
    result: r.result as GradeResult,
    score: r.score,
    feedback: json.parse(r.feedback, {} as AttemptRecord['feedback']),
    answer: json.parse(r.answer, null),
    gradedBy: r.graded_by as AttemptRecord['gradedBy'],
    overridden: r.overridden === 1,
    createdAt: r.created_at,
  };
}

/** Human-readable version of an answer (for the error journal and display). */
export function answerText(ex: Exercise, answer: unknown): string {
  const a = (answer ?? {}) as Record<string, unknown>;
  const v = publicView(ex).view;
  switch (ex.type) {
    case 'translation':
    case 'dictation':
    case 'speak':
      return String(a.text ?? '');
    case 'cloze':
      return ((a.blanks as string[]) ?? []).join(' / ');
    case 'conjugation':
    case 'noun_inflection':
      return ((a.cells as string[]) ?? []).join(' / ');
    case 'multiple_choice':
      return String(((v.options as string[]) ?? [])[Number(a.index)] ?? '');
    case 'word_order':
      return ((a.order as number[]) ?? []).map((i) => ((v.tokens as string[]) ?? [])[i]).join(' ');
    case 'error_detection':
      return String(((v.tokens as string[]) ?? [])[Number(a.index)] ?? '');
    case 'match_pairs':
      return 'Zuordnung';
    case 'flashcard':
      return a.knew ? 'gewusst' : 'nicht gewusst';
  }
}

function loadMastery(db: Db, userId: string, skillId: string, area: string): MasteryState | null {
  const r = db.get<{ weighted_correct: number; weighted_total: number; attempts: number }>(
    'SELECT weighted_correct, weighted_total, attempts FROM mastery WHERE user_id = ? AND skill_id = ? AND area = ?',
    userId, skillId, area,
  );
  return r ? { weightedCorrect: r.weighted_correct, weightedTotal: r.weighted_total, attempts: r.attempts } : null;
}

function saveMastery(db: Db, userId: string, skillId: string, area: string, m: MasteryState): void {
  db.run(
    `INSERT INTO mastery (user_id, skill_id, area, weighted_correct, weighted_total, attempts, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, skill_id, area) DO UPDATE SET weighted_correct=excluded.weighted_correct, weighted_total=excluded.weighted_total, attempts=excluded.attempts, updated_at=excluded.updated_at`,
    userId, skillId, area, m.weightedCorrect, m.weightedTotal, m.attempts, nowIso(),
  );
}

/** Recomputes the mastery of a skill/area from the history (after corrections). */
export function recomputeMastery(db: Db, userId: string, skillId: string, area: string): void {
  const rows = db.all<{ score: number; type: string; graded_by: string; result: string; answer: string }>(
    `SELECT a.score, e.type, a.graded_by, a.result, a.answer FROM attempts a JOIN exercises e ON e.id = a.exercise_id
     WHERE a.user_id = ? AND e.skill_id = ? AND e.area = ? ORDER BY a.created_at, a.rowid`,
    userId, skillId, area,
  );
  let m: MasteryState | null = null;
  for (const r of rows) if (r.type !== 'speak' || !typedInstead(r.type, json.parse<unknown>(r.answer, null))) m = updateMastery(m, r.score, evidenceWeight(r.type, r.graded_by) * (r.result === 'revealed' ? 0.5 : 1));
  if (m) saveMastery(db, userId, skillId, area, m);
  else db.run('DELETE FROM mastery WHERE user_id = ? AND skill_id = ? AND area = ?', userId, skillId, area);
}

function markLessonStarted(db: Db, userId: string, lessonId: string | null): void {
  if (!lessonId) return;
  db.run(
    `INSERT INTO lesson_progress (user_id, lesson_id, status, updated_at) VALUES (?, ?, 'in_progress', ?)
     ON CONFLICT(user_id, lesson_id) DO NOTHING`,
    userId, lessonId, nowIso(),
  );
}

export interface AttemptInput {
  exerciseId: string;
  answer: unknown;
  requestId: string;
  sessionId: string | null;
  durationMs: number;
}

/** Grades and stores an answer. A duplicate requestId returns the stored attempt. */
export function recordAttempt(db: Db, userId: string, input: AttemptInput, lang?: UiLang): { attempt: AttemptRecord; duplicate: boolean } {
  const existing = db.get<AttemptRow>('SELECT * FROM attempts WHERE user_id = ? AND request_id = ?', userId, input.requestId);
  if (existing) return { attempt: rowToAttempt(existing), duplicate: true };
  // English version: translations into German expect English answers (0.16.1)
  const ex = course().exerciseForLang(getExercise(db, userId, input.exerciseId), lang ?? defaultUiLang());
  let fb: GradeFeedback;
  try {
    fb = grade(ex, input.answer);
  } catch {
    throw new HttpError(400, 'Die Antwort hat nicht das erwartete Format.', 'bad_answer');
  }
  const feedback = { ...fb, explanation: ex.explanation, solution: course().solution(ex, learnerName(db, userId)) };
  const id = newId();
  const now = nowIso();
  db.tx(() => {
    db.run(
      `INSERT INTO attempts (id, user_id, session_id, exercise_id, request_id, answer, result, score, feedback, graded_by, overridden, duration_ms, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'rules', 0, ?, ?)`,
      id, userId, input.sessionId, ex.id, input.requestId, json.str(input.answer), fb.result, fb.score, json.str(feedback), Math.max(0, Math.min(input.durationMs, 3_600_000)), now,
    );
    if (!typedInstead(ex.type, input.answer)) saveMastery(db, userId, ex.skillId, ex.area, updateMastery(loadMastery(db, userId, ex.skillId, ex.area), fb.score, evidenceWeight(ex.type, 'rules')));
    markLessonStarted(db, userId, ex.lessonId);
    if (isCorrect(fb.result)) {
      // A correct solution of the same exercise resolves its open journal entries
      db.run(
        `UPDATE error_events SET status = 'resolved', updated_at = ? WHERE user_id = ? AND status = 'open' AND attempt_id IN (SELECT id FROM attempts WHERE user_id = ? AND exercise_id = ?)`,
        now, userId, userId, ex.id,
      );
    } else if (ex.type !== 'flashcard') {
      db.run(
        `INSERT INTO error_events (id, user_id, attempt_id, source, category, skill_id, original, correction, explanation, status, created_at, updated_at)
         VALUES (?, ?, ?, 'exercise', ?, ?, ?, ?, ?, 'open', ?, ?)`,
        newId(), userId, id, fb.errorCategory ?? ex.errorCategory, ex.skillId, answerText(ex, input.answer).slice(0, 500), (fb.correctAnswers[0] ?? '').slice(0, 500), ex.explanation, now, now,
      );
    }
  });
  return { attempt: rowToAttempt(db.get<AttemptRow>('SELECT * FROM attempts WHERE id = ?', id) as AttemptRow), duplicate: false };
}

/** Deliberately revealing the solution (UE-03) – counts as not known, but not as a mistake. */
export function revealSolution(db: Db, userId: string, exerciseId: string, requestId: string, sessionId: string | null, lang?: UiLang): AttemptRecord {
  const existing = db.get<AttemptRow>('SELECT * FROM attempts WHERE user_id = ? AND request_id = ?', userId, requestId);
  if (existing) return rowToAttempt(existing);
  const ex = course().exerciseForLang(getExercise(db, userId, exerciseId), lang ?? defaultUiLang());
  const feedback = { result: 'revealed', score: 0, correctAnswers: solutionDisplay(ex), message: 'Lösung aufgedeckt.', reviewable: false, explanation: ex.explanation, solution: course().solution(ex, learnerName(db, userId)) };
  const id = newId();
  db.tx(() => {
    db.run(
      `INSERT INTO attempts (id, user_id, session_id, exercise_id, request_id, answer, result, score, feedback, graded_by, overridden, duration_ms, created_at)
       VALUES (?, ?, ?, ?, ?, 'null', 'revealed', 0, ?, 'rules', 0, 0, ?)`,
      id, userId, sessionId, ex.id, requestId, json.str(feedback), nowIso(),
    );
    saveMastery(db, userId, ex.skillId, ex.area, updateMastery(loadMastery(db, userId, ex.skillId, ex.area), 0, 0.5 * evidenceWeight(ex.type, 'rules')));
    markLessonStarted(db, userId, ex.lessonId);
  });
  return rowToAttempt(db.get<AttemptRow>('SELECT * FROM attempts WHERE id = ?', id) as AttemptRow);
}

/** User correction of a grading (KI-03, AC-04): overwrite the result, recompute mastery. */
export function overrideAttempt(db: Db, userId: string, attemptId: string, correct: boolean, gradedBy: 'user' | 'ai', extraFeedback?: Record<string, unknown>): AttemptRecord {
  const row = db.get<AttemptRow & { user_id: string }>('SELECT * FROM attempts WHERE id = ? AND user_id = ?', attemptId, userId);
  if (!row) throw new HttpError(404, 'Versuch nicht gefunden.', 'not_found');
  if (row.result === 'revealed') throw new HttpError(400, 'Aufgedeckte Lösungen können nicht umgewertet werden.');
  const ex = getExercise(db, userId, row.exercise_id);
  const fb = json.parse<Record<string, unknown>>(row.feedback, {});
  const newFb = { ...fb, ...extraFeedback, result: correct ? 'correct' : 'incorrect', overriddenBy: gradedBy, originalResult: fb.originalResult ?? row.result };
  db.tx(() => {
    db.run(
      'UPDATE attempts SET result = ?, score = ?, graded_by = ?, overridden = 1, feedback = ? WHERE id = ?',
      correct ? 'correct' : 'incorrect', correct ? 1 : 0, gradedBy, json.str(newFb), attemptId,
    );
    if (correct) db.run("UPDATE error_events SET status = 'dismissed', updated_at = ? WHERE attempt_id = ? AND user_id = ?", nowIso(), attemptId, userId);
    recomputeMastery(db, userId, ex.skillId, ex.area);
  });
  return rowToAttempt(db.get<AttemptRow>('SELECT * FROM attempts WHERE id = ?', attemptId) as AttemptRow);
}

/** Last attempt per exercise (without duplicates). */
export function latestAttempts(db: Db, userId: string, exerciseIds: string[]): Map<string, { result: string; score: number; createdAt: string; attempts: number }> {
  const out = new Map<string, { result: string; score: number; createdAt: string; attempts: number }>();
  if (exerciseIds.length === 0) return out;
  const rows = db.all<{ exercise_id: string; result: string; score: number; created_at: string; n: number }>(
    `SELECT a.exercise_id, a.result, a.score, a.created_at, c.n FROM attempts a
     JOIN (SELECT exercise_id, MAX(created_at) AS mx, COUNT(*) AS n FROM attempts WHERE user_id = ? GROUP BY exercise_id) c
       ON c.exercise_id = a.exercise_id AND c.mx = a.created_at
     WHERE a.user_id = ? AND a.exercise_id IN (${exerciseIds.map(() => '?').join(',')})`,
    userId, userId, ...exerciseIds,
  );
  for (const r of rows) out.set(r.exercise_id, { result: r.result, score: r.score, createdAt: r.created_at, attempts: r.n });
  return out;
}

export interface LessonEvaluation {
  lessonId: string;
  status: 'completed' | 'in_progress';
  accuracy: number | null;
  missingExerciseIds: string[];
  weakExerciseIds: string[];
  newCards: number;
  alreadyCompleted: boolean;
  summary: string;
  /** Grammar for this lesson – useful before continuing with the next lesson (0.15.0) */
  nextGrammar?: { id: string; title: string }[];
}

/** Evaluates a lesson. Passed from 60 % (last attempt per exercise) → cards are created. */
export function evaluateLesson(db: Db, userId: string, lessonId: string): LessonEvaluation {
  const lesson = getLesson(db, lessonId);
  const prev = db.get<{ status: string }>('SELECT status FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', userId, lessonId);
  const latest = latestAttempts(db, userId, lesson.exerciseIds);
  // 0.30.0: sound exercises are optional – not answered, they neither block the completion nor lower the result
  const missing = lesson.exerciseIds.filter((id) => !latest.has(id) && !isOptionalExercise(id));
  const weak = lesson.exerciseIds.filter((id) => {
    const l = latest.get(id);
    return l && !(l.result === 'correct' || l.result === 'correct_with_typo');
  });
  const scores = lesson.exerciseIds.filter((id) => latest.has(id) || !isOptionalExercise(id)).map((id) => latest.get(id)?.score ?? 0);
  const accuracy = latest.size === 0 ? null : scores.reduce((a, b) => a + b, 0) / scores.length;
  const passed = missing.length === 0 && accuracy !== null && accuracy >= LESSON_PASS_ACCURACY;
  const alreadyCompleted = prev?.status === 'completed';
  let newCards = 0;
  db.tx(() => {
    if (passed || alreadyCompleted) {
      db.run(
        `INSERT INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at) VALUES (?, ?, 'completed', ?, ?, ?)
         ON CONFLICT(user_id, lesson_id) DO UPDATE SET status = 'completed', placed = CASE WHEN ? = 1 THEN 0 ELSE lesson_progress.placed END, accuracy = MAX(COALESCE(lesson_progress.accuracy, 0), excluded.accuracy),
           completed_at = COALESCE(lesson_progress.completed_at, excluded.completed_at), updated_at = excluded.updated_at`,
        userId, lessonId, accuracy ?? 0, nowIso(), nowIso(), passed ? 1 : 0,
      );
      newCards = addVocabularyToUser(db, userId, lesson.vocabularyIds, `lesson:${lessonId}`);
      // Schedule a competence check a few days later (only once, not for skipped lessons)
      db.run('UPDATE lesson_progress SET check_due_at = COALESCE(check_due_at, ?) WHERE user_id = ? AND lesson_id = ? AND placed = 0', checkDueAfterCompletion(new Date()), userId, lessonId);
    } else {
      db.run(
        `INSERT INTO lesson_progress (user_id, lesson_id, status, accuracy, updated_at) VALUES (?, ?, 'in_progress', ?, ?)
         ON CONFLICT(user_id, lesson_id) DO UPDATE SET accuracy = excluded.accuracy, updated_at = excluded.updated_at`,
        userId, lessonId, accuracy, nowIso(),
      );
    }
  });
  const pct = accuracy === null ? '–' : `${Math.round(accuracy * 100)} %`;
  const summary = passed || alreadyCompleted
    ? `${lesson.summary} Ergebnis: ${pct}.${newCards > 0 ? ` ${newCards} neue Karteikarten wurden angelegt.` : ''}${firmNote(accuracy, weak.length)}`
    : missing.length > 0
      ? `Lektion noch nicht abgeschlossen: ${missing.length} Übung(en) fehlen noch. Mit „Wiederholen“ übst du nur die offenen und falschen Aufgaben.`
      : `Ergebnis ${pct} – zum Abschluss sind ${Math.round(LESSON_PASS_ACCURACY * 100)} % nötig. Mit „Wiederholen“ übst du nur die offenen und falschen Aufgaben. Keine Sorge: Fehler gehören zum Lernen.`;
  const nextGrammar = allGrammar(db)
    .filter((g) => g.unlockLessonId === lessonId || lesson.grammarTopicIds.includes(g.id))
    .map((g) => ({ id: g.id, title: g.title }));
  return { lessonId, status: passed || alreadyCompleted ? 'completed' : 'in_progress', accuracy, missingExerciseIds: missing, weakExerciseIds: weak, newCards, alreadyCompleted, summary, nextGrammar };
}

/** Public view of an exercise incl. stable shuffling (identical for tests/client). */
export function exerciseForClient(ex: Exercise) {
  return publicView(ex);
}

export { seededPermutation };
