/**
 * Rule-based adaptive study planner (LP-01, LP-02).
 * Pure function without database access – the backend provides the inputs and
 * validates that only unlocked content (prerequisites) is included.
 * The AI may suggest focus areas (focusCategories); the composition
 * and the time budget are always decided by this planner.
 */
import type { ErrorCategory, ExerciseType } from './exercise-schema.ts';
import { takeTurns } from './free-practice.ts';

export type PlanBlock = 'review' | 'new' | 'grammar' | 'application' | 'retry' | 'check' | 'mistake';

export type PlanStep =
  | { kind: 'intro'; lessonId: string; block: 'new' }
  | { kind: 'exercise'; exerciseId: string; block: PlanBlock; /** Competence check: for which lesson */ checkLessonId?: string }
  | { kind: 'review'; cardId: string; /** 'retry' = practice round in the same session (does not count for FSRS) */ block: 'review' | 'retry' }
  | { kind: 'lesson_complete'; lessonId: string; block: 'new' };

export interface CandidateExercise {
  id: string;
  type: ExerciseType;
  skillId: string;
  errorCategory: ErrorCategory;
  lastAttemptAt: string | null;
  lastCorrect: boolean | null;
  attempts: number;
  /** exercise with the same content (domain/solution-text.ts `exerciseDupKey`) – never twice per session (0.15.4) */
  dupKey?: string | null;
  lessonId?: string | null;
  /** only works with sound (1.5.0, „Freies Üben“ → listening) */
  listening?: boolean;
}

export interface LessonCandidate {
  id: string;
  title: string;
  /** Exercises of the lesson not (last) answered correctly yet – in lesson order */
  pendingExerciseIds: string[];
  pendingExerciseTypes: ExerciseType[];
  hasAttempts: boolean;
}

export interface PlannerInput {
  minutes: number;
  now: Date;
  /** 0.25.0: 'mistakes' = only the own mistakes (exercises answered wrongly, not yet learned) */
  mode: 'mixed' | 'reviews' | 'lesson' | 'grammar' | 'mistakes' | 'free';
  /** 1.5.0: chosen exercises of completed lessons (mode 'free'); `mistakes` = own mistakes, already in order */
  free?: { pool: CandidateExercise[]; lessons: number; mistakes: boolean };
  dueCardIds: string[];
  newCardIds: string[];
  /** 0.27.0: „Wiederholen“ with nothing due – cards that come up next (practice round, does not change the schedule) */
  upcomingCardIds?: string[];
  maxNewCards: number;
  nextLesson: LessonCandidate | null;
  grammarPool: CandidateExercise[];
  applicationPool: CandidateExercise[];
  /** 0.25.0: exercises from the mistake repetition (domain/mistakes.ts), oldest mistake first */
  mistakePool?: CandidateExercise[];
  /** Error pressure per category: unresolved mistakes / relevant attempts (0..1+) */
  errorWeights: Partial<Record<ErrorCategory, number>>;
  /** Mastery value per skill (0..1), missing = unknown */
  masteryBySkill: Record<string, number>;
  focusCategories?: ErrorCategory[];
  /** Due competence check (lesson completed a few days ago) – only in mixed sessions. */
  check?: { lessonId: string; title: string; exerciseIds: string[]; types: ExerciseType[] } | null;
  /** Keys of the lesson and check exercises (id → dupKey) so that grammar/application do not repeat them */
  dupKeys?: Record<string, string | null>;
}

export interface PlanResult {
  steps: PlanStep[];
  budgetSeconds: Record<'review' | 'new' | 'grammar' | 'application', number>;
  estimatedSeconds: number;
  reasons: string[];
}

export const SECONDS_PER_REVIEW = 20;
export const SECONDS_INTRO = 150;
export const SECONDS_BY_TYPE: Record<ExerciseType, number> = {
  multiple_choice: 25,
  translation: 60,
  cloze: 40,
  word_order: 45,
  match_pairs: 60,
  flashcard: 20,
  error_detection: 35,
  conjugation: 60,
  noun_inflection: 60,
  dictation: 50,
  speak: 40,
};
/** Ratio according to LP-01 (example 30 min: 7 review, 8 new, 5 grammar, 10 application) */
export const BLOCK_RATIOS = { review: 7 / 30, new: 8 / 30, grammar: 5 / 30, application: 10 / 30 } as const;
export const MINUTE_OPTIONS = [5, 15, 30, 60, 90] as const;

const DAY = 86_400_000;

/** Priority of an exercise: error pressure, weakness, wrong last answer, novelty; recently practised = penalty. */
export function exercisePriority(ex: CandidateExercise, input: Pick<PlannerInput, 'errorWeights' | 'masteryBySkill' | 'now' | 'focusCategories'>): number {
  let p = 0;
  p += 3 * Math.min(1.5, input.errorWeights[ex.errorCategory] ?? 0);
  if (input.focusCategories?.includes(ex.errorCategory)) p += 1.5;
  const m = input.masteryBySkill[ex.skillId];
  p += m === undefined ? 0.5 : 1 - m;
  if (ex.lastCorrect === false) p += 1.2;
  if (ex.attempts === 0) p += 0.4;
  if (ex.lastAttemptAt) {
    const ageDays = (input.now.getTime() - new Date(ex.lastAttemptAt).getTime()) / DAY;
    if (ageDays < 1) p -= 1.5;
    else p += Math.min(1, ageDays / 14) * 0.5; // not practised for a while → slightly prefer
  }
  return p;
}

function pickExercises(pool: CandidateExercise[], budget: number, input: PlannerInput, used: Set<string>, usedKeys: Set<string>): { ids: string[]; spent: number } {
  const sorted = [...pool]
    .filter((e) => !used.has(e.id) && !(e.dupKey && usedKeys.has(e.dupKey)))
    .map((e) => ({ e, p: exercisePriority(e, input) }))
    .sort((a, b) => b.p - a.p || a.e.id.localeCompare(b.e.id));
  const ids: string[] = [];
  let spent = 0;
  for (const { e } of sorted) {
    const cost = SECONDS_BY_TYPE[e.type];
    if (spent + cost > budget) continue;
    if (e.dupKey && usedKeys.has(e.dupKey)) continue; // the same exercise from another source is already chosen
    ids.push(e.id);
    used.add(e.id);
    if (e.dupKey) usedKeys.add(e.dupKey);
    spent += cost;
  }
  return { ids, spent };
}

/** „Freies Üben“ (1.5.0): only the chosen exercises – no cards, nothing new. */
function planFree(input: PlannerInput, total: number): PlanResult {
  const { pool, lessons, mistakes } = input.free ?? { pool: [], lessons: 0, mistakes: false };
  const byPriority = (): CandidateExercise[] =>
    pool.map((e) => ({ e, p: exercisePriority(e, input) })).sort((a, b) => b.p - a.p || a.e.id.localeCompare(b.e.id)).map((x) => x.e);
  const steps: PlanStep[] = [];
  const keys = new Set<string>();
  let spent = 0;
  for (const e of mistakes ? pool : takeTurns(byPriority())) {
    const cost = SECONDS_BY_TYPE[e.type];
    if (spent + cost > total || (e.dupKey && keys.has(e.dupKey))) continue;
    if (e.dupKey) keys.add(e.dupKey);
    steps.push({ kind: 'exercise', exerciseId: e.id, block: mistakes ? 'mistake' : 'application' });
    spent += cost;
  }
  const reasons = steps.length ? [lessons === 1 ? 'Freies Üben: Aufgaben aus einer Lektion.' : `Freies Üben: Aufgaben aus ${lessons} Lektionen.`] : ['Für diese Auswahl gibt es gerade keine passenden Inhalte.'];
  if (steps.length && spent < total * 0.6) reasons.push('Deine Auswahl hat weniger Aufgaben, als in die gewählte Zeit passen.');
  return { steps, budgetSeconds: { review: 0, new: 0, grammar: 0, application: spent }, estimatedSeconds: spent, reasons };
}

export function planSession(input: PlannerInput): PlanResult {
  const total = Math.max(60, Math.round(input.minutes * 60));
  if (input.mode === 'free') return planFree(input, total);
  const reasons: string[] = [];
  const steps: PlanStep[] = [];
  const used = new Set<string>();
  const usedKeys = new Set<string>();
  const markKey = (id: string): void => {
    const k = input.dupKeys?.[id];
    if (k) usedKeys.add(k);
  };

  let ratios: Record<'review' | 'new' | 'grammar' | 'application', number> = { ...BLOCK_RATIOS };
  if (input.mode === 'reviews') ratios = { review: 1, new: 0, grammar: 0, application: 0 };
  if (input.mode === 'lesson') ratios = { review: 0, new: 1, grammar: 0, application: 0 };
  if (input.mode === 'grammar') ratios = { review: 0, new: 0, grammar: 1, application: 0 };
  if (input.mode === 'mistakes') ratios = { review: 0, new: 0, grammar: 0, application: 0 };

  const budget = {
    review: Math.round(total * ratios.review),
    new: Math.round(total * ratios.new),
    grammar: Math.round(total * ratios.grammar),
    application: Math.round(total * ratios.application),
  };

  // Many due cards: raise the review share up to 40 % (avoid forgetting)
  const reviewDemand = (input.dueCardIds.length + Math.min(input.newCardIds.length, input.maxNewCards)) * SECONDS_PER_REVIEW;
  if (input.mode === 'mixed' && reviewDemand > budget.review) {
    const extra = Math.min(reviewDemand - budget.review, Math.round(total * 0.4) - budget.review);
    if (extra > 0) {
      budget.review += extra;
      budget.application = Math.max(0, budget.application - extra);
      reasons.push('Viele fällige Wiederholungen – Wiederholungsanteil erhöht.');
    }
  }

  // Redistribute unused budget: new > application > grammar > review
  const lessonDemand = input.nextLesson
    ? (input.nextLesson.hasAttempts ? 0 : SECONDS_INTRO) + input.nextLesson.pendingExerciseTypes.reduce((a, t) => a + SECONDS_BY_TYPE[t], 0)
    : 0;
  const grammarDemand = input.grammarPool.reduce((a, e) => a + SECONDS_BY_TYPE[e.type], 0);
  const applicationDemand = input.applicationPool.reduce((a, e) => a + SECONDS_BY_TYPE[e.type], 0);
  const demand = { review: reviewDemand, new: lessonDemand, grammar: grammarDemand, application: applicationDemand };
  let spare = 0;
  for (const k of ['review', 'new', 'grammar', 'application'] as const) {
    if (budget[k] > demand[k]) {
      spare += budget[k] - demand[k];
      budget[k] = demand[k];
    }
  }
  if (input.mode === 'mixed') {
    for (const k of ['new', 'application', 'grammar', 'review'] as const) {
      const room = demand[k] - budget[k];
      if (room > 0 && spare > 0) {
        const add = Math.min(room, spare);
        budget[k] += add;
        spare -= add;
      }
    }
  }

  // 1) Reviews: due cards first, then new cards (limited). When more is due than fits, a third of the places stays free for
  // new cards: otherwise the words of a finished lesson never came up, because the due cards alone filled every session.
  const places = Math.floor(budget.review / SECONDS_PER_REVIEW);
  const keptForNew = Math.min(input.newCardIds.length, input.maxNewCards, Math.ceil(places / 3));
  let reviewSpent = 0;
  for (const id of input.dueCardIds) {
    if (reviewSpent + SECONDS_PER_REVIEW > budget.review - keptForNew * SECONDS_PER_REVIEW) break;
    steps.push({ kind: 'review', cardId: id, block: 'review' });
    reviewSpent += SECONDS_PER_REVIEW;
  }
  let newCount = 0;
  for (const id of input.newCardIds) {
    if (newCount >= input.maxNewCards || reviewSpent + SECONDS_PER_REVIEW > budget.review) break;
    steps.push({ kind: 'review', cardId: id, block: 'review' });
    reviewSpent += SECONDS_PER_REVIEW;
    newCount++;
  }
  if (input.dueCardIds.length > 0) reasons.push(`${input.dueCardIds.length} fällige Karte(n) priorisiert.`);
  // 0.27.0: „Wiederholen“ although nothing is due → practise the cards that come up next (block 'retry': the FSRS
  // schedule stays unchanged), instead of the error „nothing to learn“
  if (input.mode === 'reviews' && reviewSpent === 0 && (input.upcomingCardIds?.length ?? 0) > 0) {
    // the review budget was shrunk to 0 for lack of due cards – the whole session time is available
    for (const id of input.upcomingCardIds ?? []) {
      if (reviewSpent + SECONDS_PER_REVIEW > total) break;
      steps.push({ kind: 'review', cardId: id, block: 'retry' });
      reviewSpent += SECONDS_PER_REVIEW;
    }
    budget.review = reviewSpent;
    reasons.push('Gerade ist nichts fällig – du übst die Wörter, die als Nächstes dran sind. Das verschiebt deinen Wiederholungsplan nicht.');
  }

  // 1b) Competence check: takes time from the application share (it applies what was learned)
  let checkSpent = 0;
  if (input.mode === 'mixed' && input.check && input.check.exerciseIds.length > 0) {
    input.check.exerciseIds.forEach((id, i) => {
      steps.push({ kind: 'exercise', exerciseId: id, block: 'check', checkLessonId: input.check!.lessonId });
      used.add(id);
      markKey(id);
      checkSpent += SECONDS_BY_TYPE[input.check!.types[i] ?? 'cloze'];
    });
    budget.application = Math.max(0, budget.application - checkSpent);
    reasons.push(`Kompetenz-Check zu „${input.check.title}“: Sitzt die Lektion nach ein paar Tagen noch?`);
  }

  // 1c) Own mistakes (0.25.0): due repetitions first – in mixed sessions up to half of the application share
  // (at least one exercise), with „Fehler üben“ the whole time. Kept in the order of the mistakes (oldest first).
  let mistakeSpent = 0;
  const mistakes = (input.mistakePool ?? []).filter((e) => !used.has(e.id) && !(e.dupKey && usedKeys.has(e.dupKey)));
  if (mistakes.length && (input.mode === 'mixed' || input.mode === 'mistakes')) {
    // half of the nominal application share – independent of how many application exercises are unlocked
    const limit = input.mode === 'mistakes' ? total : Math.max(Math.round((total * BLOCK_RATIOS.application) / 2), SECONDS_BY_TYPE[mistakes[0]!.type]);
    let n = 0;
    for (const e of mistakes) {
      const cost = SECONDS_BY_TYPE[e.type];
      if (mistakeSpent + cost > limit) continue;
      if (e.dupKey && usedKeys.has(e.dupKey)) continue;
      steps.push({ kind: 'exercise', exerciseId: e.id, block: 'mistake' });
      used.add(e.id);
      if (e.dupKey) usedKeys.add(e.dupKey);
      mistakeSpent += cost;
      n++;
    }
    if (input.mode === 'mixed') budget.application = Math.max(0, budget.application - mistakeSpent);
    if (n) reasons.push(`${n} Aufgabe(n) wiederholen, die du früher falsch hattest.`);
  }

  // 2) New content: next unlocked lesson
  let newSpent = 0;
  const lesson = input.nextLesson;
  if (lesson && budget.new > 0) {
    if (!lesson.hasAttempts) {
      steps.push({ kind: 'intro', lessonId: lesson.id, block: 'new' });
      newSpent += SECONDS_INTRO;
    }
    let included = 0;
    for (let i = 0; i < lesson.pendingExerciseIds.length; i++) {
      const id = lesson.pendingExerciseIds[i] as string;
      const cost = SECONDS_BY_TYPE[lesson.pendingExerciseTypes[i] ?? 'cloze'];
      // Keep the lesson order; at least 3 exercises so that short sessions also make progress
      if (newSpent + cost > budget.new && included >= 3) break;
      steps.push({ kind: 'exercise', exerciseId: id, block: 'new' });
      used.add(id);
      markKey(id);
      newSpent += cost;
      included++;
    }
    if (included === lesson.pendingExerciseIds.length) steps.push({ kind: 'lesson_complete', lessonId: lesson.id, block: 'new' });
    reasons.push(
      included === lesson.pendingExerciseIds.length
        ? `Lektion „${lesson.title}“ ${lesson.hasAttempts ? 'abschließen' : 'beginnen'}.`
        : `Lektion „${lesson.title}“ teilweise (${included} von ${lesson.pendingExerciseIds.length} Übungen) – Rest in der nächsten Sitzung.`,
    );
  }

  // 3) Grammar – weighted by error journal and weaknesses
  const g = pickExercises(input.grammarPool, budget.grammar, input, used, usedKeys);
  for (const id of g.ids) steps.push({ kind: 'exercise', exerciseId: id, block: 'grammar' });
  const topErrors = Object.entries(input.errorWeights)
    .filter(([, v]) => (v ?? 0) > 0)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
    .slice(0, 2)
    .map(([k]) => k);
  if (topErrors.length > 0 && g.ids.length > 0) reasons.push(`Schwerpunkt aus dem Fehlerjournal: ${topErrors.join(', ')}.`);

  // 4) Application – exercises from completed lessons
  const a = pickExercises(input.applicationPool, budget.application, input, used, usedKeys);
  for (const id of a.ids) steps.push({ kind: 'exercise', exerciseId: id, block: 'application' });

  const estimatedSeconds = reviewSpent + checkSpent + mistakeSpent + newSpent + g.spent + a.spent;
  if (steps.length === 0 && input.mode === 'reviews') reasons.push('Du hast noch keine Karten zum Wiederholen. Schließe eine Lektion ab oder füge im Wörterbuch eigene Wörter hinzu.');
  else if (steps.length === 0) reasons.push('Für diese Auswahl gibt es gerade keine passenden Inhalte.');
  else if (estimatedSeconds < total * 0.6) reasons.push('Es sind weniger Inhalte freigeschaltet, als in die gewählte Zeit passen würden.');
  return { steps, budgetSeconds: budget, estimatedSeconds, reasons };
}

export function estimateStepSeconds(step: PlanStep, typeOf: (exerciseId: string) => ExerciseType | undefined): number {
  switch (step.kind) {
    case 'intro':
      return SECONDS_INTRO;
    case 'review':
      return SECONDS_PER_REVIEW;
    case 'lesson_complete':
      return 0;
    case 'exercise':
      return SECONDS_BY_TYPE[typeOf(step.exerciseId) ?? 'cloze'];
  }
}

/** At most this many cards are shown a second time in one session. */
export const MAX_CARD_REPEATS = 5;

/**
 * Show a card rated „Again“ once more at the end of the same session (0.14.0).
 * The repeat is a pure practice round: the review schedule (FSRS) was already set by the first rating
 * and stays unchanged. Each card comes back at most once.
 */
export function queueCardRepeat(steps: PlanStep[], index: number, rating: number): boolean {
  const step = steps[index];
  if (!step || step.kind !== 'review' || step.block !== 'review' || rating !== 1) return false;
  if (steps.filter((x) => x.kind === 'review' && x.block === 'retry').length >= MAX_CARD_REPEATS) return false;
  if (steps.some((x, i) => i > index && x.kind === 'review' && x.cardId === step.cardId)) return false;
  steps.push({ kind: 'review', cardId: step.cardId, block: 'retry' });
  return true;
}
