/**
 * Persistent study sessions (LP-03): plan, position (cursor) and answers are
 * saved after every step. Pausing, resuming, shortening, extending and
 * swapping exercises are possible – without penalty for breaks.
 */
import type { UiLang } from '../../course/types.ts';
import { FORMS_PRACTICE } from '../../domain/forms.ts';
import type { ErrorCategory, ExerciseType } from '../../domain/exercise-schema.ts';
import { needsLessonReading, publicView, solutionDisplay } from '../../domain/grading.ts';
import type { Rating } from '../../domain/fsrs.ts';
import { estimateStepSeconds, planSession, type PlanStep, queueCardRepeat, SECONDS_BY_TYPE } from '../../domain/planner.ts';
import { type Db, json } from '../db/database.ts';
import { HttpError } from '../http.ts';
import { newId, nowIso } from '../util.ts';
import { cardBack, cardFront, reviewCard } from './cards.ts';
import { exerciseTypeMap, getExercise, getLesson, introWords, learnerName, personalize } from './content.ts';
import { buildPlannerInput, type PlanRequest } from './plan-input.ts';
import { evaluateLesson, recordAttempt, revealSolution, rowToAttempt, type AttemptRecord, type LessonEvaluation } from './progress.ts';
import { checkDueAfterFail, checkOutcome } from '../../domain/check.ts';
import type { NoAudioCandidate } from '../../domain/no-audio.ts';
import { parseFreeSelection, type FreeSelection } from '../../domain/free-practice.ts';
import { chooseSwap } from '../../domain/swap-core.ts';

export type SessionMode = 'mixed' | 'reviews' | 'lesson' | 'grammar' | 'practice' | 'mistakes' | 'free';

export interface StepResult {
  status: 'done' | 'answered' | 'revealed' | 'skipped' | 'reviewed';
  attemptId?: string;
  result?: string;
  score?: number;
  reviewId?: string;
  rating?: number;
  scheduledDays?: number;
  evaluation?: LessonEvaluation;
}

interface SessionRow {
  id: string;
  user_id: string;
  status: 'active' | 'paused' | 'completed' | 'abandoned';
  mode: SessionMode;
  planned_minutes: number;
  steps: string;
  step_results: string;
  cursor: number;
  active_seconds: number;
  reasons: string;
  planner_source: string;
  /** „Freies Üben“ (1.5.0): FreeSelection as JSON */
  selection: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  [k: string]: string | number | null;
}

interface Session {
  row: SessionRow;
  steps: PlanStep[];
  results: Record<string, StepResult>;
}

const MAX_STEP_SECONDS = 300;

function load(db: Db, userId: string, id: string): Session {
  const row = db.get<SessionRow>('SELECT * FROM learning_sessions WHERE id = ? AND user_id = ?', id, userId);
  if (!row) throw new HttpError(404, 'Sitzung nicht gefunden.', 'not_found');
  return { row, steps: json.parse<PlanStep[]>(row.steps, []), results: json.parse<Record<string, StepResult>>(row.step_results, {}) };
}

function save(db: Db, s: Session, patch: Partial<Pick<SessionRow, 'status' | 'cursor' | 'active_seconds' | 'completed_at' | 'planned_minutes'>> = {}): void {
  const r = { ...s.row, ...patch };
  db.run(
    'UPDATE learning_sessions SET steps = ?, step_results = ?, cursor = ?, status = ?, active_seconds = ?, completed_at = ?, planned_minutes = ?, updated_at = ? WHERE id = ? AND user_id = ?',
    json.str(s.steps), json.str(s.results), r.cursor, r.status, r.active_seconds, r.completed_at, r.planned_minutes, nowIso(), s.row.id, s.row.user_id,
  );
  s.row = { ...r, updated_at: nowIso() };
}

/** Choice of a „Freies Üben“ session – extending and swapping stay within it. */
const freeOf = (s: Session): FreeSelection | null => (s.row.mode === 'free' ? parseFreeSelection(json.parse<unknown>(s.row.selection ?? 'null', null)) : null);

function addTime(s: Session, durationMs: number | undefined): number {
  const sec = Math.max(0, Math.min(MAX_STEP_SECONDS, Math.round((durationMs ?? 0) / 1000)));
  return s.row.active_seconds + sec;
}

export function activeSession(db: Db, userId: string): { id: string; status: string; cursor: number; total: number; mode: string; plannedMinutes: number } | null {
  const r = db.get<SessionRow>("SELECT * FROM learning_sessions WHERE user_id = ? AND status IN ('active','paused') ORDER BY updated_at DESC LIMIT 1", userId);
  if (!r) return null;
  return { id: r.id, status: r.status, cursor: r.cursor, total: json.parse<PlanStep[]>(r.steps, []).length, mode: r.mode, plannedMinutes: r.planned_minutes };
}

export interface CreateSessionInput {
  minutes: number;
  mode: SessionMode;
  lessonId?: string | undefined;
  grammarTopicId?: string | undefined;
  practiceId?: string | undefined;
  replace?: boolean | undefined;
  focusCategories?: ErrorCategory[] | undefined;
  plannerSource?: 'rules' | 'ai';
  lessonScope?: 'open' | 'all' | undefined;
  skipIntro?: boolean | undefined;
  /** „Freies Üben“ (1.5.0) */
  free?: FreeSelection | undefined;
  /** fixed exercise list (AI exercise, 0.16.1) instead of the planner */
  exerciseIds?: string[] | undefined;
  reasons?: string[] | undefined;
}

export function createSession(db: Db, userId: string, input: CreateSessionInput, maxNewCards: number, now: Date = new Date()) {
  const existing = activeSession(db, userId);
  if (existing && !input.replace) throw new HttpError(409, 'Es gibt bereits eine offene Sitzung. Setze sie fort oder beende sie.', 'session_exists');
  if (input.mode === 'practice' && !input.practiceId) throw new HttpError(400, 'Übungsset fehlt.', 'validation');
  const req: PlanRequest = { minutes: input.minutes, mode: input.mode === 'practice' ? 'grammar' : input.mode, maxNewCards, ...(input.practiceId ? { practiceId: input.practiceId } : {}), ...(input.lessonId ? { lessonId: input.lessonId } : {}), ...(input.grammarTopicId ? { grammarTopicId: input.grammarTopicId } : {}), ...(input.focusCategories ? { focusCategories: input.focusCategories } : {}), ...(input.lessonScope ? { lessonScope: input.lessonScope } : {}), ...(input.skipIntro ? { skipIntro: true } : {}), ...(input.free ? { free: input.free } : {}) };
  if (input.exerciseIds) {
    // only own or general, active exercises
    for (const eid of input.exerciseIds) if (!db.get('SELECT 1 FROM exercises WHERE id = ? AND active = 1 AND (owner_user_id IS NULL OR owner_user_id = ?)', eid, userId)) throw new HttpError(404, 'Übung nicht gefunden.', 'not_found');
  }
  const plan = input.exerciseIds
    ? { steps: input.exerciseIds.map((exerciseId) => ({ kind: 'exercise' as const, exerciseId, block: 'grammar' as const })), reasons: input.reasons ?? [] }
    : planSession(buildPlannerInput(db, userId, req, now));
  // Practice sets are deliberately short – no hint about „too little content“
  if (input.mode === 'practice') plan.reasons = [input.practiceId === FORMS_PRACTICE ? 'Formentraining: Wörter aus deinen Lektionen.' : 'Übungsset: alle Aufgaben dieses Sets.'];
  if (plan.steps.length === 0) throw new HttpError(422, plan.reasons.join(' ') || 'Für diese Auswahl gibt es gerade nichts zu lernen.', 'empty_plan');
  const id = newId();
  db.tx(() => {
    if (existing) db.run("UPDATE learning_sessions SET status = 'abandoned', updated_at = ? WHERE user_id = ? AND status IN ('active','paused')", nowIso(), userId);
    db.run(
      `INSERT INTO learning_sessions (id, user_id, status, mode, planned_minutes, steps, step_results, cursor, active_seconds, reasons, planner_source, selection, created_at, updated_at)
       VALUES (?, ?, 'active', ?, ?, ?, '{}', 0, 0, ?, ?, ?, ?, ?)`,
      id, userId, input.mode, input.minutes, json.str(plan.steps), json.str(plan.reasons), input.plannerSource ?? 'rules', input.mode === 'free' && input.free ? json.str(input.free) : null, nowIso(now), nowIso(now),
    );
  });
  return getSessionView(db, userId, id);
}

function stepSummary(s: Session) {
  return s.steps.map((st, i) => {
    const r = s.results[String(i)];
    return { index: i, kind: st.kind, block: st.block, status: r?.status ?? 'open', result: r?.result ?? null };
  });
}

function stepDetail(db: Db, userId: string, s: Session, index: number) {
  const step = s.steps[index];
  if (!step) return null;
  const res = s.results[String(index)];
  switch (step.kind) {
    case 'intro': {
      const l = personalize(getLesson(db, step.lessonId), learnerName(db, userId));
      return { kind: 'intro' as const, index, block: step.block, lesson: { id: l.id, level: l.level, title: l.title, subtitle: l.subtitle, objectives: l.objectives, intro: l.intro, examples: l.examples, reading: l.reading, vocabulary: introWords(db, l.vocabularyIds) }, result: res ?? null };
    }
    case 'exercise': {
      const ex = getExercise(db, userId, step.exerciseId);
      let attempt: AttemptRecord | null = null;
      if (res?.attemptId) {
        const row = db.get('SELECT * FROM attempts WHERE id = ? AND user_id = ?', res.attemptId, userId);
        if (row) attempt = rowToAttempt(row as unknown as Parameters<typeof rowToAttempt>[0]);
      }
      // Reading comprehension: include the reading text of the lesson (0.15.0)
      const lessonReading = needsLessonReading(ex) && ex.lessonId ? personalize(getLesson(db, ex.lessonId), learnerName(db, userId)).reading : null;
      return { kind: 'exercise' as const, index, block: step.block, exercise: publicView(ex), attempt, result: res ?? null, reading: lessonReading };
    }
    case 'review': {
      const reviewed = res?.status === 'reviewed';
      const front = cardFront(db, userId, step.cardId, undefined, reviewed);
      const back = reviewed ? cardBack(db, userId, step.cardId, null, new Date(), undefined, true) : null;
      return { kind: 'review' as const, index, block: step.block, card: front, back, result: res ?? null };
    }
    case 'lesson_complete': {
      return { kind: 'lesson_complete' as const, index, block: step.block, lessonId: step.lessonId, evaluation: res?.evaluation ?? null, result: res ?? null };
    }
  }
}

/**
 * A card step whose card is gone (its word was deleted from the dictionary while the session was open) is stepped over –
 * before, the session stopped with „Karte nicht gefunden“ and could not be continued.
 */
function skipLostCards(db: Db, userId: string, s: Session): void {
  if (s.row.status === 'completed' || s.row.status === 'abandoned') return;
  const lost = (index: number): boolean => {
    const step = s.steps[index];
    return step?.kind === 'review' && !db.get('SELECT 1 AS x FROM cards WHERE id = ? AND user_id = ?', step.cardId, userId);
  };
  let cursor = s.row.cursor;
  while (lost(cursor)) {
    s.results[String(cursor)] ??= { status: 'skipped' };
    cursor++;
  }
  if (cursor === s.row.cursor) return;
  const done = cursor >= s.steps.length;
  save(db, s, { cursor, ...(done ? { status: 'completed' as const, completed_at: nowIso() } : {}) });
}

export function getSessionView(db: Db, userId: string, id: string) {
  const s = load(db, userId, id);
  skipLostCards(db, userId, s);
  // Evaluate lesson completion when it is reached (idempotent)
  const cur = s.steps[s.row.cursor];
  if (cur?.kind === 'lesson_complete' && !s.results[String(s.row.cursor)] && s.row.status !== 'completed') {
    const evaluation = evaluateLesson(db, userId, cur.lessonId);
    s.results[String(s.row.cursor)] = { status: 'done', evaluation };
    save(db, s);
  }
  const types = exerciseTypeMap(db, s.steps.flatMap((st) => (st.kind === 'exercise' ? [st.exerciseId] : [])));
  const remaining = s.steps.slice(s.row.cursor).reduce((a, st, i) => (s.results[String(s.row.cursor + i)] ? a : a + estimateStepSeconds(st, (eid) => types.get(eid) as ExerciseType | undefined)), 0);
  return {
    id: s.row.id,
    status: s.row.status,
    mode: s.row.mode,
    plannedMinutes: s.row.planned_minutes,
    cursor: s.row.cursor,
    activeSeconds: s.row.active_seconds,
    remainingSecondsEstimate: remaining,
    reasons: json.parse<string[]>(s.row.reasons, []),
    plannerSource: s.row.planner_source,
    steps: stepSummary(s),
    current: s.row.status === 'completed' ? null : stepDetail(db, userId, s, s.row.cursor),
    createdAt: s.row.created_at,
  };
}
export type SessionView = ReturnType<typeof getSessionView>;

/** Looking back at an earlier step (0.16.1, „Vorherige Aufgabe“) – read only, only up to the current position. */
export function getSessionStep(db: Db, userId: string, id: string, index: number) {
  const s = load(db, userId, id);
  if (!Number.isInteger(index) || index < 0 || index > s.row.cursor || index >= s.steps.length) throw new HttpError(404, 'Diesen Schritt gibt es (noch) nicht.', 'not_found');
  return stepDetail(db, userId, s, index);
}

/**
 * Tutor in the study session (UX-05): context for the current step for the system prompt.
 * Before the answer the model does not get the solution (only the exercise) and the answer is additionally
 * checked for revealed solutions (`forbidden`). After answering/revealing it may explain the solution.
 */
export function sessionTutorContext(db: Db, userId: string, id: string): { context: string; forbidden: string[] } {
  const s = load(db, userId, id);
  const index = s.row.cursor;
  const step = s.steps[index];
  const res = s.results[String(index)];
  const head = 'Die Person stellt dir die Frage während einer Lernsitzung. Antworte kurz (höchstens 4–6 Sätze) und bleib beim Thema der aktuellen Aufgabe.';
  if (step?.kind === 'exercise') {
    const ex = getExercise(db, userId, step.exerciseId);
    const pv = publicView(ex);
    const task = `Aktuelle Aufgabe (Niveau ${ex.level}, Typ ${ex.type}): ${ex.instruction}
Inhalt: ${JSON.stringify(pv.view).slice(0, 900)}`;
    const answered = res && res.status !== 'skipped';
    if (!answered) {
      return {
        context: `${head}
${task}
Die Person hat diese Aufgabe NOCH NICHT gelöst. Verrate die Lösung nicht – auch nicht teilweise oder als Beispiel mit denselben Wörtern. Hilf mit Denkanstößen, der passenden Regel und einem ANDEREN Beispiel.`,
        forbidden: solutionDisplay(ex),
      };
    }
    let given = '';
    if (res.attemptId) {
      const a = db.get<{ answer: string }>('SELECT answer FROM attempts WHERE id = ? AND user_id = ?', res.attemptId, userId);
      if (a) given = `
Antwort der Person: ${a.answer.slice(0, 400)}`;
    }
    return { context: `${head}
${task}
Lösung: ${solutionDisplay(ex).join(' / ').slice(0, 400)}${given}
Die Aufgabe ist schon beantwortet – du darfst die Lösung erklären.`, forbidden: [] };
  }
  if (step?.kind === 'review') {
    const reviewed = res?.status === 'reviewed';
    const front = cardFront(db, userId, step.cardId, undefined, reviewed);
    const back = reviewed ? cardBack(db, userId, step.cardId, null, new Date(), undefined, true) : null;
    return {
      context: `${head}
Aktuell: Vokabelkarte „${front.prompt}“.${front.gap ? ` Lückensatz: ${front.gap.before}___${front.gap.after}` : ''}${back ? ` Antwort: ${back.answer}.` : ' Die Person hat die Karte noch nicht aufgedeckt – verrate die Antwort nicht.'}`,
      forbidden: reviewed ? [] : [cardBack(db, userId, step.cardId, null).answer],
    };
  }
  if (step?.kind === 'intro') {
    const l = getLesson(db, step.lessonId);
    return { context: `${head}
Aktuell: Einführung der Lektion „${l.title}“ (${l.level}) – Lernziele: ${l.objectives.join('; ')}`, forbidden: [] };
  }
  return { context: head, forbidden: [] };
}

function requireCurrent(s: Session, index: number, kind: PlanStep['kind']): PlanStep {
  if (s.row.status === 'completed' || s.row.status === 'abandoned') throw new HttpError(409, 'Diese Sitzung ist bereits beendet.', 'session_closed');
  if (index !== s.row.cursor) throw new HttpError(409, 'Dieser Schritt ist nicht der aktuelle.', 'wrong_step');
  const step = s.steps[index];
  if (!step || step.kind !== kind) throw new HttpError(400, 'Falscher Schritttyp.', 'wrong_kind');
  return step;
}


/**
 * Evaluate a competence check as soon as all its exercises are done (only the first answer counts):
 * passed → lesson „gefestigt“ (consolidated), otherwise the check comes back in two days.
 */
function settleCheck(db: Db, userId: string, s: Session, index: number): void {
  const step = s.steps[index];
  if (step?.kind !== 'exercise' || step.block !== 'check' || !step.checkLessonId) return;
  const lessonId = step.checkLessonId;
  const idx = s.steps.flatMap((x, i) => (x.kind === 'exercise' && x.block === 'check' && x.checkLessonId === lessonId ? [i] : []));
  const outcome = checkOutcome(idx.map((i) => s.results[String(i)]));
  if (!outcome || outcome.total === 0) return;
  const now = new Date();
  if (outcome.passed) {
    db.run('UPDATE lesson_progress SET check_passed_at = COALESCE(check_passed_at, ?), check_attempts = check_attempts + 1 WHERE user_id = ? AND lesson_id = ?', now.toISOString(), userId, lessonId);
  } else {
    db.run('UPDATE lesson_progress SET check_due_at = ?, check_attempts = check_attempts + 1 WHERE user_id = ? AND lesson_id = ? AND check_passed_at IS NULL', checkDueAfterFail(now), userId, lessonId);
  }
}

export function answerStep(db: Db, userId: string, id: string, index: number, input: { requestId: string; answer: unknown; durationMs: number }, lang?: UiLang) {
  return db.tx(() => {
    const s = load(db, userId, id);
    // Idempotency: same requestId → stored state
    const prior = db.get<{ id: string }>('SELECT id FROM attempts WHERE user_id = ? AND request_id = ?', userId, input.requestId);
    if (prior || s.results[String(index)]) return getSessionView(db, userId, id);
    const step = requireCurrent(s, index, 'exercise') as Extract<PlanStep, { kind: 'exercise' }>;
    const { attempt } = recordAttempt(db, userId, { exerciseId: step.exerciseId, answer: input.answer, requestId: input.requestId, sessionId: id, durationMs: input.durationMs }, lang);
    s.results[String(index)] = { status: 'answered', attemptId: attempt.id, result: attempt.result, score: attempt.score };
    settleCheck(db, userId, s, index);
    save(db, s, { active_seconds: addTime(s, input.durationMs), status: 'active' });
    return getSessionView(db, userId, id);
  });
}

export function revealStep(db: Db, userId: string, id: string, index: number, requestId: string, lang?: UiLang) {
  return db.tx(() => {
    const s = load(db, userId, id);
    if (s.results[String(index)]) return getSessionView(db, userId, id);
    const step = requireCurrent(s, index, 'exercise') as Extract<PlanStep, { kind: 'exercise' }>;
    const attempt = revealSolution(db, userId, step.exerciseId, requestId, id, lang);
    s.results[String(index)] = { status: 'revealed', attemptId: attempt.id, result: 'revealed', score: 0 };
    settleCheck(db, userId, s, index);
    save(db, s);
    return getSessionView(db, userId, id);
  });
}

/** Update the step result together with the attempt (e.g. AI/user correction). */
export function syncStepWithAttempt(db: Db, userId: string, attemptId: string): void {
  const a = db.get<{ session_id: string | null; result: string; score: number }>('SELECT session_id, result, score FROM attempts WHERE id = ? AND user_id = ?', attemptId, userId);
  if (!a?.session_id) return;
  const s = load(db, userId, a.session_id);
  for (const [k, r] of Object.entries(s.results)) {
    if (r.attemptId === attemptId) s.results[k] = { ...r, result: a.result, score: a.score };
  }
  save(db, s);
}

export function cardBackForStep(db: Db, userId: string, id: string, index: number, typed: string | null, lang?: UiLang) {
  const s = load(db, userId, id);
  const step = s.steps[index];
  if (step?.kind === 'exercise') {
    // 0.27.0: flashcard exercise – the learner turns the card over on purpose (deliberate reveal, rule 6)
    if (index !== s.row.cursor && !s.results[String(index)]) throw new HttpError(409, 'Dieser Schritt ist nicht der aktuelle.', 'wrong_step');
    const ex = getExercise(db, userId, step.exerciseId);
    if (ex.type !== 'flashcard') throw new HttpError(400, 'Falscher Schritttyp.', 'wrong_kind');
    return { back: (ex.payload as { back: string }).back };
  }
  if (!step || step.kind !== 'review') throw new HttpError(400, 'Falscher Schritttyp.', 'wrong_kind');
  if (index !== s.row.cursor && !s.results[String(index)]) throw new HttpError(409, 'Dieser Schritt ist nicht der aktuelle.', 'wrong_step');
  return cardBack(db, userId, step.cardId, typed, new Date(), lang);
}

export function reviewStep(db: Db, userId: string, id: string, index: number, input: { requestId: string; rating: Rating; typed: string | null; durationMs: number }) {
  return db.tx(() => {
    const s = load(db, userId, id);
    if (s.results[String(index)]) return getSessionView(db, userId, id);
    const step = requireCurrent(s, index, 'review') as Extract<PlanStep, { kind: 'review' }>;
    const ok = input.rating >= 2;
    if (step.block === 'retry') {
      // Practice round: only record, do not change the review schedule again
      s.results[String(index)] = { status: 'reviewed', rating: input.rating, result: ok ? 'correct' : 'incorrect', score: ok ? 1 : 0 };
    } else {
      const r = reviewCard(db, userId, { cardId: step.cardId, rating: input.rating, requestId: input.requestId, sessionId: id, typed: input.typed });
      s.results[String(index)] = { status: 'reviewed', reviewId: r.reviewId, rating: r.rating, scheduledDays: r.scheduledDays, result: ok ? 'correct' : 'incorrect', score: ok ? 1 : 0 };
      queueCardRepeat(s.steps, index, r.rating);
    }
    save(db, s, { active_seconds: addTime(s, input.durationMs), status: 'active' });
    return getSessionView(db, userId, id);
  });
}

export function advance(db: Db, userId: string, id: string, from: number, durationMs: number) {
  return db.tx(() => {
    const s = load(db, userId, id);
    if (from !== s.row.cursor) return getSessionView(db, userId, id); // duplicate request
    if (s.row.status === 'completed') return getSessionView(db, userId, id);
    const step = s.steps[from];
    if (!step) throw new HttpError(400, 'Kein weiterer Schritt.');
    const res = s.results[String(from)];
    if (step.kind === 'intro') s.results[String(from)] = { status: 'done' };
    else if (step.kind === 'lesson_complete') {
      if (!res) s.results[String(from)] = { status: 'done', evaluation: evaluateLesson(db, userId, step.lessonId) };
    } else if (!res) throw new HttpError(409, 'Bitte beantworte zuerst die Aufgabe oder überspringe sie.', 'step_open');
    const cursor = from + 1;
    const done = cursor >= s.steps.length;
    save(db, s, {
      cursor,
      active_seconds: step.kind === 'intro' || step.kind === 'lesson_complete' ? addTime(s, durationMs) : s.row.active_seconds,
      status: done ? 'completed' : 'active',
      completed_at: done ? nowIso() : null,
    });
    return getSessionView(db, userId, id);
  });
}

/** Candidates without the personalisation (only type/payload/lesson matter for the replacement). */
function noAudioCandidates(db: Db, userId: string, sql: string, ...args: string[]): NoAudioCandidate[] {
  return db
    .all<{ id: string; type: string; payload: string; lesson_id: string | null }>(`SELECT id, type, payload, lesson_id FROM exercises WHERE active = 1 AND (owner_user_id IS NULL OR owner_user_id = ?) AND ${sql}`, userId, ...args)
    .map((r) => ({ id: r.id, type: r.type, payload: JSON.parse(r.payload) as unknown, lessonId: r.lesson_id }));
}

/** Swap exercise (LP-03): alternative exercise of the same block; otherwise skip.
 *  0.27.0 `noAudio`: a listening exercise is replaced by an exercise without sound (same lesson first) – never counted. */
export function swapStep(db: Db, userId: string, id: string, index: number, maxNewCards: number, opts: { noAudio?: boolean } = {}) {
  return db.tx(() => {
    const s = load(db, userId, id);
    if (s.results[String(index)]) return getSessionView(db, userId, id);
    if (index !== s.row.cursor) throw new HttpError(409, 'Dieser Schritt ist nicht der aktuelle.', 'wrong_step');
    const step = s.steps[index];
    if (!step || step.kind === 'intro' || step.kind === 'lesson_complete') throw new HttpError(400, 'Dieser Schritt kann nicht getauscht werden.');
    // 0.28.0: shared rules (domain/swap-core.ts) – same as the HTML version
    const free = freeOf(s);
    const other = chooseSwap(s.steps, index, opts, {
      plannerInput: () => buildPlannerInput(db, userId, { minutes: 5, ...(free ? { mode: 'free' as const, free } : { mode: 'mixed' as const }), maxNewCards, excludeExerciseIds: new Set(s.steps.flatMap((x) => (x.kind === 'exercise' ? [x.exerciseId] : []))) }, new Date()),
      exerciseInfo: (ids) => (ids.length ? noAudioCandidates(db, userId, `id IN (${ids.map(() => '?').join(',')})`, ...ids) : []),
      lessonExercises: (lessonId) => noAudioCandidates(db, userId, 'lesson_id = ?', lessonId).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true })), // content order: .2 before .10
    });
    if (other && step.kind === 'exercise') {
      s.steps[index] = { ...step, exerciseId: other };
      save(db, s);
      return getSessionView(db, userId, id);
    }
    // Lesson exercises and cards are skipped (stay open for later)
    s.results[String(index)] = { status: 'skipped' };
    settleCheck(db, userId, s, index);
    save(db, s);
    return getSessionView(db, userId, id);
  });
}

export function setPaused(db: Db, userId: string, id: string, paused: boolean) {
  const s = load(db, userId, id);
  if (s.row.status === 'completed' || s.row.status === 'abandoned') throw new HttpError(409, 'Diese Sitzung ist bereits beendet.', 'session_closed');
  save(db, s, { status: paused ? 'paused' : 'active' });
  return getSessionView(db, userId, id);
}

export function finishSession(db: Db, userId: string, id: string) {
  const s = load(db, userId, id);
  if (s.row.status !== 'completed') save(db, s, { status: 'completed', completed_at: nowIso() });
  return getSessionView(db, userId, id);
}

/** Shorten: remove open steps from the end until the remaining time fits. */
export function shortenSession(db: Db, userId: string, id: string, minutes: number) {
  return db.tx(() => {
    const s = load(db, userId, id);
    const types = exerciseTypeMap(db, s.steps.flatMap((st) => (st.kind === 'exercise' ? [st.exerciseId] : [])));
    const est = (st: PlanStep): number => estimateStepSeconds(st, (eid) => types.get(eid) as ExerciseType | undefined);
    let budget = Math.max(0, minutes * 60 - s.row.active_seconds);
    const head = s.steps.slice(0, s.row.cursor + 1);
    const kept: PlanStep[] = [];
    for (const st of s.steps.slice(s.row.cursor + 1)) {
      const c = est(st);
      if (c <= budget) {
        kept.push(st);
        budget -= c;
      }
    }
    // Only keep the lesson completion if all lesson exercises are kept
    const all = [...head, ...kept];
    s.steps = all.filter((st) => {
      if (st.kind !== 'lesson_complete') return true;
      const lessonSteps = s.steps.filter((x) => x.kind === 'exercise' && x.block === 'new');
      return lessonSteps.every((x) => all.includes(x));
    });
    if (s.row.cursor >= s.steps.length) save(db, s, { planned_minutes: minutes, status: 'completed', completed_at: nowIso() });
    else save(db, s, { planned_minutes: minutes });
    return getSessionView(db, userId, id);
  });
}

/** Extend: plan and append additional steps. */
export function extendSession(db: Db, userId: string, id: string, minutes: number, maxNewCards: number) {
  return db.tx(() => {
    const s = load(db, userId, id);
    if (s.row.status === 'abandoned') throw new HttpError(409, 'Diese Sitzung ist bereits beendet.', 'session_closed');
    const usedEx = new Set(s.steps.flatMap((x) => (x.kind === 'exercise' ? [x.exerciseId] : [])));
    const usedCards = new Set(s.steps.flatMap((x) => (x.kind === 'review' ? [x.cardId] : [])));
    const free = freeOf(s);
    const mode: PlanRequest['mode'] = free ? 'free' : s.row.mode === 'lesson' || s.row.mode === 'practice' || s.row.mode === 'free' ? 'mixed' : s.row.mode;
    const input = buildPlannerInput(db, userId, { minutes, mode, ...(free ? { free } : {}), maxNewCards, excludeExerciseIds: usedEx, excludeCardIds: usedCards }, new Date());
    const plan = planSession(input);
    if (plan.steps.length === 0) throw new HttpError(422, 'Es gibt gerade keine weiteren passenden Inhalte.', 'empty_plan');
    s.steps.push(...plan.steps);
    save(db, s, { planned_minutes: s.row.planned_minutes + minutes, status: 'active', completed_at: null });
    return getSessionView(db, userId, id);
  });
}

export function sessionSummary(db: Db, userId: string, id: string) {
  const s = load(db, userId, id);
  const attempts = db.all<{ result: string; category: string; exercise_id: string }>(
    'SELECT a.result, e.error_category AS category, a.exercise_id FROM attempts a JOIN exercises e ON e.id = a.exercise_id WHERE a.user_id = ? AND a.session_id = ?',
    userId, id,
  );
  const reviews = db.all<{ rating: number }>('SELECT rating FROM reviews WHERE user_id = ? AND session_id = ?', userId, id);
  const answered = attempts.filter((a) => a.result !== 'revealed');
  const correct = answered.filter((a) => a.result === 'correct' || a.result === 'correct_with_typo').length;
  const errorCats = new Map<string, number>();
  for (const a of attempts) if (!(a.result === 'correct' || a.result === 'correct_with_typo')) errorCats.set(a.category, (errorCats.get(a.category) ?? 0) + 1);
  const evaluations = Object.values(s.results).flatMap((r) => (r.evaluation ? [r.evaluation] : []));
  const nextSteps: string[] = [];
  for (const e of evaluations) {
    if (e.status === 'completed') nextSteps.push('Lektion abgeschlossen – die nächste Lektion ist freigeschaltet.');
    else nextSteps.push('Die Lektion wird in der nächsten Sitzung fortgesetzt.');
  }
  // Competence checks of this session
  const checkLessons = [...new Set(s.steps.flatMap((x) => (x.kind === 'exercise' && x.block === 'check' && x.checkLessonId ? [x.checkLessonId] : [])))];
  for (const lessonId of checkLessons) {
    const p = db.get<{ check_passed_at: string | null; check_due_at: string | null }>('SELECT check_passed_at, check_due_at FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', userId, lessonId);
    const title = getLesson(db, lessonId).title;
    if (p?.check_passed_at && p.check_passed_at >= s.row.created_at) nextSteps.push(`Kompetenz-Check „${title}“ bestanden – die Lektion sitzt.`);
    else if (p?.check_due_at && p.check_due_at > s.row.created_at) nextSteps.push(`Kompetenz-Check „${title}“ noch nicht bestanden – er kommt in zwei Tagen wieder.`);
  }
  if (errorCats.size > 0) nextSteps.push('Deine Fehler stehen im Fehlerjournal und fließen in die nächste Planung ein.');
  if (reviews.some((r) => r.rating === 1)) nextSteps.push('Karten mit „Nochmal“ kommen morgen wieder.');
  if (nextSteps.length === 0) nextSteps.push('Weiter so – plane die nächste Sitzung, wann es dir passt.');
  return {
    id,
    status: s.row.status,
    activeSeconds: s.row.active_seconds,
    exercises: { answered: answered.length, correct, revealed: attempts.length - answered.length, accuracy: answered.length ? correct / answered.length : null },
    reviews: { total: reviews.length, byRating: [1, 2, 3, 4].map((r) => reviews.filter((x) => x.rating === r).length) },
    lessons: evaluations,
    errorCategories: [...errorCats.entries()].map(([category, count]) => ({ category, count })),
    skipped: Object.values(s.results).filter((r) => r.status === 'skipped').length,
    nextSteps,
  };
}

export function estimateExerciseSeconds(type: ExerciseType): number {
  return SECONDS_BY_TYPE[type];
}
