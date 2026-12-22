/**
 * One set of rules for what a session may contain (0.28.0) – shared by the server (SQLite, services/plan-input.ts)
 * and the HTML version/phone app (device storage, local/backend.ts). Before, both had their own copy and drifted
 * apart (0.25.0/0.27.0 fixes had to be made twice). The storage side only answers the questions of `PlanPort`.
 */
import { course } from '../course/current.ts';
import { FORMS_PRACTICE, formsPracticeId } from '../domain/forms.ts';
import type { ErrorCategory } from './exercise-schema.ts';
import { freePool, type FreeSelection } from './free-practice.ts';
import { mistakeExercises, type MistakeAttempt } from './mistakes.ts';
import type { CandidateExercise, LessonCandidate, PlannerInput } from './planner.ts';

/** Which exercises a pool may contain (all conditions together). */
export interface CandidateFilter {
  ids?: string[];
  lessonIds?: string[];
  /** lesson in the list or no lesson at all (grammar, practice sets) */
  lessonIdsOrNone?: string[];
  grammarTopicIds?: string[];
  practiceIds?: string[];
  excludeFlashcards?: boolean;
}

/** What the planner needs to know from the storage (server or device). */
export interface PlanPort {
  completedLessonIds(): Set<string>;
  /** null = lesson does not exist */
  lessonUnlocked(lessonId: string, completed: Set<string>): boolean | null;
  nextLessonId(completed: Set<string>): string | null;
  lessonCandidate(lessonId: string, repeatAll: boolean): LessonCandidate;
  grammarTopics(): { id: string; unlockLessonId: string }[];
  candidates(filter: CandidateFilter): CandidateExercise[];
  practiceExists(practiceId: string): boolean;
  mistakeAttempts(): Map<string, MistakeAttempt[]>;
  dueCardIds(now: Date): string[];
  newCardIds(limit: number): string[];
  upcomingCardIds(now: Date, limit: number): string[];
  newCardsIntroducedToday(now: Date): number;
  errorWeights(now: Date): Partial<Record<ErrorCategory, number>>;
  masteryBySkill(): Record<string, number>;
  dueCheck(now: Date, exclude: Set<string>): PlannerInput['check'];
  dupKeys(ids: string[]): Record<string, string | null>;
}

export interface PlanRequestCore {
  minutes: number;
  mode: PlannerInput['mode'] | 'practice';
  lessonId?: string | undefined;
  grammarTopicId?: string | undefined;
  /** practice set (listening/speaking/forms): only these exercises, no lesson and no cards */
  practiceId?: string | undefined;
  maxNewCards: number;
  excludeExerciseIds?: Set<string> | undefined;
  excludeCardIds?: Set<string> | undefined;
  focusCategories?: ErrorCategory[] | undefined;
  /** lesson session: 'open' = only wrong/unanswered exercises, 'all' = all from the beginning */
  lessonScope?: 'open' | 'all' | undefined;
  /** skip the introduction (already read on the lesson page) */
  skipIntro?: boolean | undefined;
  /** mode 'free' (1.5.0): chosen lessons and kind of exercise */
  free?: FreeSelection | undefined;
}

/** Refusal with HTTP status – the server turns it into an HttpError, the HTML version into an ApiError. */
export class PlanError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code: string,
  ) {
    super(message);
  }
}

/** „Freies Üben“ (1.5.0): only exercises of the chosen, completed lessons. The application pool serves „Austauschen“. */
function freeInput(port: PlanPort, req: PlanRequestCore, completed: Set<string>, exclude: Set<string>, now: Date): PlannerInput {
  const sel = req.free;
  if (!sel?.lessonIds.length) throw new PlanError(400, 'Wähle mindestens eine Lektion aus.', 'validation');
  if (sel.lessonIds.some((id) => !completed.has(id))) throw new PlanError(403, 'Frei üben kannst du nur Lektionen, die du schon abgeschlossen hast.', 'locked');
  const pool = freePool(port, sel, now).filter((e) => !exclude.has(e.id));
  return {
    minutes: req.minutes,
    now,
    mode: 'free',
    free: { pool, lessons: sel.lessonIds.length, mistakes: sel.kind === 'mistakes' },
    dueCardIds: [],
    newCardIds: [],
    maxNewCards: 0,
    nextLesson: null,
    grammarPool: [],
    applicationPool: pool,
    errorWeights: port.errorWeights(now),
    masteryBySkill: port.masteryBySkill(),
  };
}

export function assemblePlannerInput(port: PlanPort, req: PlanRequestCore, now: Date): PlannerInput {
  const practiceId = req.practiceId;
  const mode: PlannerInput['mode'] = req.mode === 'practice' ? 'grammar' : req.mode;
  const completed = port.completedLessonIds();
  const exclude = req.excludeExerciseIds ?? new Set<string>();
  const excludeCards = req.excludeCardIds ?? new Set<string>();
  if (mode === 'free') return freeInput(port, req, completed, exclude, now);

  // Lesson: the chosen one (only if unlocked, DID-01) or the next one in the path
  let nextLesson: LessonCandidate | null = null;
  if (mode === 'lesson' && req.lessonId && !practiceId) {
    const unlocked = port.lessonUnlocked(req.lessonId, completed);
    if (unlocked === null) throw new PlanError(404, 'Lektion nicht gefunden.', 'not_found');
    if (!unlocked) throw new PlanError(403, 'Diese Lektion ist noch nicht freigeschaltet – schließe zuerst die vorherigen Lektionen ab.', 'locked');
    nextLesson = port.lessonCandidate(req.lessonId, req.lessonScope === 'all' ? true : req.lessonScope === 'open' ? false : completed.has(req.lessonId));
    if (req.skipIntro) nextLesson = { ...nextLesson, hasAttempts: true };
  } else if (!practiceId && !req.focusCategories?.length && (mode === 'mixed' || mode === 'lesson')) {
    // „Fehler gezielt üben“ (focusCategories) deliberately plans no new lesson
    const id = port.nextLessonId(completed);
    if (id) nextLesson = port.lessonCandidate(id, false);
  }

  // Grammar: topics whose linked lesson is completed or currently active
  let grammarIds = port
    .grammarTopics()
    .filter((g) => completed.has(g.unlockLessonId) || g.unlockLessonId === nextLesson?.id)
    .map((g) => g.id);
  if (mode === 'grammar' && req.grammarTopicId && !practiceId) {
    if (!grammarIds.includes(req.grammarTopicId)) throw new PlanError(403, 'Dieses Grammatikthema wird mit der zugehörigen Lektion freigeschaltet.', 'locked');
    grammarIds = [req.grammarTopicId];
  }

  let grammarPool: CandidateExercise[];
  if (practiceId === FORMS_PRACTICE) {
    // 0.27.1: form training only from completed lessons and only the form types the path has taught
    grammarPool = completed.size ? port.candidates({ practiceIds: [...completed].map(formsPracticeId) }).filter((c) => course().forms.open(c.skillId, completed)) : [];
    if (grammarPool.length === 0) throw new PlanError(404, course().forms.locked, 'not_found');
  } else if (practiceId) {
    if (!port.practiceExists(practiceId)) throw new PlanError(404, 'Dieses Übungsset gibt es nicht.', 'not_found');
    grammarPool = port.candidates({ practiceIds: [practiceId] });
  } else {
    grammarPool = grammarIds.length ? port.candidates({ grammarTopicIds: grammarIds }) : [];
  }
  const applicationPool = practiceId || completed.size === 0 ? [] : port.candidates({ lessonIds: [...completed], excludeFlashcards: true });

  // 0.25.0: own mistakes – due ones in mixed sessions, all not yet learned ones with „Fehler üben“;
  // 0.27.0: „Heute lernen“ only from completed lessons (or grammar/practice) – open lessons repeat their own exercises
  const mistakeIds = practiceId || !(mode === 'mixed' || mode === 'mistakes') ? [] : mistakeExercises(port.mistakeAttempts(), now, { all: mode === 'mistakes' });
  const mistakeById = new Map(
    (mistakeIds.length ? port.candidates({ ids: mistakeIds, excludeFlashcards: true, ...(mode === 'mistakes' ? {} : { lessonIdsOrNone: [...completed] }) }) : []).map((c) => [c.id, c]),
  );
  const mistakePool = mistakeIds.map((id) => mistakeById.get(id)).filter((c): c is CandidateExercise => !!c && !exclude.has(c.id));

  const remainingNew = Math.max(0, req.maxNewCards - port.newCardsIntroducedToday(now));
  if (nextLesson) {
    const keep = nextLesson.pendingExerciseIds.map((id, i) => ({ id, t: nextLesson!.pendingExerciseTypes[i] })).filter((x) => !exclude.has(x.id));
    nextLesson = keep.length ? { ...nextLesson, pendingExerciseIds: keep.map((x) => x.id), pendingExerciseTypes: keep.map((x) => x.t ?? 'cloze'), hasAttempts: nextLesson.hasAttempts || exclude.size > 0 } : null;
  }
  // Competence check only when planning a new session (not when extending/swapping) – otherwise duplicate checks
  const check = mode === 'mixed' && !practiceId && exclude.size === 0 ? port.dueCheck(now, exclude) : null;
  return {
    check,
    dupKeys: port.dupKeys([...(nextLesson?.pendingExerciseIds ?? []), ...(check?.exerciseIds ?? [])]),
    minutes: req.minutes,
    now,
    mode,
    dueCardIds: practiceId ? [] : port.dueCardIds(now).filter((id) => !excludeCards.has(id)),
    // 0.27.0: „Wiederholen“ with nothing due practises the cards that come up next
    ...(mode === 'reviews' && !practiceId ? { upcomingCardIds: port.upcomingCardIds(now, 60).filter((id) => !excludeCards.has(id)) } : {}),
    newCardIds: practiceId ? [] : port.newCardIds(remainingNew + excludeCards.size).filter((id) => !excludeCards.has(id)).slice(0, remainingNew),
    maxNewCards: practiceId ? 0 : remainingNew,
    nextLesson,
    grammarPool: grammarPool.filter((e) => !exclude.has(e.id)),
    applicationPool: applicationPool.filter((e) => !exclude.has(e.id)),
    mistakePool,
    errorWeights: port.errorWeights(now),
    masteryBySkill: port.masteryBySkill(),
    ...(req.focusCategories ? { focusCategories: req.focusCategories } : {}),
  };
}
