/**
 * Local backend for the HTML version (without server): implements the same
 * /api routes as the Node server, in the browser. Uses the same domain logic
 * (FSRS-5, grading, planner, mastery) and the same editorial content.
 * Persistence: IndexedDB (see storage.ts). AI only with the person's own key (0.31.0, local/ai.ts, loaded on demand);
 * without a key the AI routes answer „not set up“.
 */
import { DEFAULT_NAME, forgetName, rememberName, sharedName } from './shared-name.ts';
import { backupFileSchema } from './backup-schema.ts';
import { isDeleteWord } from './delete-word.ts';
import { chooseSwap } from '../../domain/swap-core.ts';
import { assemblePlannerInput, PlanError, type PlanPort } from '../../domain/plan-input-core.ts';
import { freePracticeCounts, parseFreeSelection, type FreeSelection } from '../../domain/free-practice.ts';
import { needsListening, type NoAudioCandidate } from '../../domain/no-audio.ts';
import { course } from '../../course/current.ts';
import { displayLemma } from '../../domain/display-lemma.ts';
import type { UiLang } from '../../course/types.ts';
import { FORMS_PRACTICE } from '../../domain/forms.ts';
import { isOptionalExercise } from '../../domain/optional-exercise.ts';
import { firmNote, LESSON_PASS_ACCURACY } from '../../domain/lesson-pass.ts';
import { estimateLevel, pickNextLesson } from '../../domain/next-lesson.ts';
import { parseVocabularyCsv, sameWord } from '../../domain/csv-import.ts';
import type { Lesson, VocabItem } from '../../content/schema.ts';
import { AREAS, ERROR_CATEGORY_LABELS, type ErrorCategory, type Exercise, type ExerciseType, type GradeResult } from '../../domain/exercise-schema.ts';
import { fsrsScheduler, RATING_LABELS, type FsrsCard, type Rating } from '../../domain/fsrs.ts';
import { checkCard, gapForCard, type CardCheck } from '../../domain/gap-cards.ts';
import { grade, isCorrect, needsLessonReading, publicView, solutionDisplay, type GradeFeedback } from '../../domain/grading.ts';
import { lookupWord } from '../../domain/lookup.ts';
import { evidenceWeight, masteryLabel, masteryScore, typedInstead, updateMastery, type MasteryState } from '../../domain/mastery.ts';
import { estimateStepSeconds, MINUTE_OPTIONS, planSession, type CandidateExercise, type LessonCandidate, type PlannerInput, type PlanStep, queueCardRepeat } from '../../domain/planner.ts';
import { ApiError } from '../lib/api.ts';
import { dailyProgress, localDay } from '../../domain/streak.ts';
import { lastWeeks } from '../../domain/weeks.ts';
import { weekReview } from '../../domain/week-review.ts';
import type { MistakeAttempt } from '../../domain/mistakes.ts';
import { checkQuestion, examOverview, publicExam, publicStories, publicStory, writingModel } from '../../domain/exam.ts';
import { answerPlacement, buildPlacementSources, lessonsToPlace, placementView, startPlacement, type PlacementState } from '../../domain/placement.ts';
import { LEARNER_NAME, personalize, sentenceName } from '../../domain/personalize.ts';
import { endOfDay, startOfDay } from '../../domain/day.ts';
import { checkDueAfterCompletion, checkDueAfterFail, checkOutcome, pickCheckExercises } from '../../domain/check.ts';
import { getLang } from '../i18n/index.ts';
import { exerciseDupKey } from '../../domain/solution-text.ts';
import { languageForLevel } from '../../ai/prompts.ts';
import type { Scenario } from '../../ai/scenarios.ts';
import { RECENT } from './archive.ts';
import { aiKeySettings, aiUsage } from './ai-settings.ts';

// ───────────────────────── Data model ─────────────────────────

export interface Settings {
  aiMode: 'economy' | 'balanced' | 'intensive';
  correctionMode: 'immediate' | 'end' | 'on_request';
  tutorLanguage?: 'de' | 'mixed' | 'no' | 'auto';
  monthlyBudgetUsd: number;
  defaultMinutes: number;
  maxNewCards: number;
  theme: 'light' | 'dark' | 'system';
  fontScale: number;
  reducedMotion: boolean;
  ttsEnabled: boolean;
  dailyGoalMinutes?: number;
  /** Default interface language. */
  uiLanguage?: 'de' | 'en' | 'no';
}
interface Profile {
  displayName: string;
  targetLevel: string;
  goal: string;
  profession: string;
  interests: string[];
  /** Welcome flow done (missing in older backups). */
  onboardedAt?: string;
  /** App tour seen (0.17.0); null = not yet. Missing in older data – then it counts as seen if the welcome flow was done. */
  tourDoneAt?: string | null;
  /** Welcome flow completed, not skipped (0.21.0); null = not yet. Missing in older data – then like onboardedAt. */
  welcomeDoneAt?: string | null;
}
interface Card extends FsrsCard {
  id: string;
  vocabularyId: string;
  direction: 'de_no' | 'no_de';
  createdAt: string;
}
interface Review {
  id: string;
  cardId: string;
  requestId: string;
  sessionId: string | null;
  rating: Rating;
  elapsedDays: number;
  scheduledDays: number;
  stateBefore: string;
  reviewedAt: string;
}
interface Attempt {
  id: string;
  sessionId: string | null;
  exerciseId: string;
  requestId: string;
  answer: unknown;
  result: GradeResult;
  score: number;
  feedback: GradeFeedback & { explanation: string } & Record<string, unknown>;
  gradedBy: 'rules' | 'ai' | 'user';
  overridden: boolean;
  durationMs: number;
  createdAt: string;
}
interface ErrorEvent {
  id: string;
  attemptId: string | null;
  source: 'exercise' | 'tutor';
  category: string;
  skillId: string | null;
  original: string;
  correction: string;
  explanation: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
  updatedAt: string;
}
interface Evaluation {
  lessonId: string;
  status: 'completed' | 'in_progress';
  accuracy: number | null;
  missingExerciseIds: string[];
  weakExerciseIds: string[];
  newCards: number;
  alreadyCompleted: boolean;
  summary: string;
  nextGrammar?: { id: string; title: string }[];
}
interface StepResult {
  status: 'done' | 'answered' | 'revealed' | 'skipped' | 'reviewed';
  attemptId?: string;
  result?: string;
  score?: number;
  reviewId?: string;
  rating?: number;
  scheduledDays?: number;
  evaluation?: Evaluation;
}
type Mode = 'mixed' | 'reviews' | 'lesson' | 'grammar' | 'practice' | 'mistakes' | 'free';
interface Session {
  id: string;
  status: 'active' | 'paused' | 'completed' | 'abandoned';
  mode: Mode;
  plannedMinutes: number;
  steps: PlanStep[];
  results: Record<string, StepResult>;
  cursor: number;
  activeSeconds: number;
  reasons: string[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  /** „Freies Üben“ (1.5.0): the choice, so that extending and swapping stay within it */
  free?: FreeSelection;
}

/** Tutor conversation on the phone (0.31.0). */
export interface Conversation {
  id: string;
  title: string;
  mode: 'free' | 'guided';
  scenario: Scenario | null;
  createdAt: string;
  updatedAt: string;
  messages: { id: string; role: 'user' | 'assistant' | 'system_note'; content: string; structured: Record<string, unknown> | null; createdAt: string }[];
}

export interface LocalData {
  format: string;
  version: 1;
  createdAt: string;
  profile: Profile;
  settings: Settings;
  lessonProgress: Record<string, { status: 'in_progress' | 'completed'; accuracy: number | null; completedAt: string | null; updatedAt: string; /** skipped via placement */ placed?: boolean; /** Competence check (DID-05) */ checkDueAt?: string; checkPassedAt?: string }>;
  userVocab: Record<string, { note: string; addedFrom: string; createdAt: string }>;
  ownVocab: (VocabItem & { source: 'user' })[];
  cards: Card[];
  reviews: Review[];
  sessions: Session[];
  attempts: Attempt[];
  mastery: Record<string, MasteryState>;
  errors: ErrorEvent[];
  /** Own reading texts (L-01); not present in older backups. */
  userTexts?: { id: string; title: string; body: string; createdAt: string; /** AI translation (0.31.0) */ analysis?: unknown }[];
  /** Tutor conversations (0.31.0); not present in older backups. The API key is never stored here. */
  conversations?: Conversation[];
  /** Placement test (DID-05); not present in older backups. */
  placement?: { id: string; status: 'active' | 'finished' | 'applied' | 'cancelled'; state: PlacementState; createdAt: string } | null;
}

export function emptyData(): LocalData {
  return {
    format: BACKUP_FORMAT,
    version: 1,
    createdAt: new Date().toISOString(),
    // 1.2.0: the name from the other course of this device, if there is one
    profile: { displayName: sharedName() ?? DEFAULT_NAME, targetLevel: 'B2', goal: course().defaultGoal, profession: '', interests: [], tourDoneAt: null, welcomeDoneAt: null },
    settings: { aiMode: 'balanced', correctionMode: 'immediate', monthlyBudgetUsd: 0, defaultMinutes: 15, maxNewCards: 15, theme: 'system', fontScale: 1, reducedMotion: false, ttsEnabled: true },
    lessonProgress: {},
    userVocab: {},
    ownVocab: [],
    cards: [],
    reviews: [],
    sessions: [],
    attempts: [],
    mastery: {},
    errors: [],
    userTexts: [],
  };
}

// ───────────────────────── Helpers ─────────────────────────

const DAY = 86_400_000;
const nowIso = (d: Date = new Date()): string => d.toISOString();
const newId = (): string => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
const fail = (status: number, message: string, code = 'error'): never => {
  throw new ApiError(status, message, code);
};
const { contentSource: CONTENT_SOURCE, contentVersion: CONTENT_VERSION, solution: solutionWithTranslation, exerciseForLang, meaningAnswers, culture: publicCulture } = course();
const formsReady = course().forms.ready;
const BACKUP_FORMAT = course().storage.backup;
const content = course().loadContent();
const lessons: Lesson[] = content.lessons;
const lessonById = new Map(lessons.map((l) => [l.id, l]));
const exerciseById = new Map(content.exercises.map((e) => [e.id, e]));
const grammarList = content.grammar;
const seedVocab = new Map(content.vocabulary.map((v) => [v.id, v]));
const skillTitle = new Map(content.skills.map((s) => [s.id, s]));
const placementSrc = buildPlacementSources(content.exercises, content.lessons, content.listening);

function vocabDto(v: VocabItem & { source?: string }) {
  return { id: v.id, lemma: v.lemma, pos: v.pos, gender: v.gender, meaningDe: v.meaningDe, forms: v.forms, examples: v.examples, topic: v.topic, level: v.level, lessonId: v.lessonId, note: v.note ?? null, source: v.source ?? 'seed', synonyms: v.synonyms ?? [], antonyms: v.antonyms ?? [] };
}

// ───────────────────────── Backend ─────────────────────────

export class LocalBackend {
  constructor(public data: LocalData) {}
  /** Something old was touched that may already be put away (archive.ts); asked for when saving. */
  private oldChanged = false;
  takeOldChanged(): boolean {
    const x = this.oldChanged;
    this.oldChanged = false;
    return x;
  }
  /** Before changing an entry of a list that is put away: anything but the last ones counts as old. */
  private touchOld(list: unknown[], index: number, recent: number): void {
    if (index < list.length - recent) this.oldChanged = true;
  }

  private getVocab(id: string): (VocabItem & { source?: string }) | undefined {
    return seedVocab.get(id) ?? this.data.ownVocab.find((v) => v.id === id);
  }
  private getExercise(id: string): Exercise {
    // Display and grading use the same personalised version (as on the server)
    return personalize(exerciseById.get(id) ?? fail(404, 'Übung nicht gefunden.', 'not_found'), this.learnerName());
  }
  /** Display name for example sentences; the default name „Du“ does not count as a name. */
  private learnerName(): string {
    const n = this.data.profile.displayName?.trim();
    return n && n !== 'Du' ? sentenceName(n) : LEARNER_NAME;
  }
  /** Progress of a practice set: last answer per exercise. */
  private setStats(ids: string[]): { done: number; total: number; correct: number; lastAt: string | null } {
    const set = new Set(ids);
    const latest = new Map<string, Attempt>();
    for (const a of this.data.attempts) if (set.has(a.exerciseId)) latest.set(a.exerciseId, a);
    const all = this.data.attempts.filter((a) => set.has(a.exerciseId));
    return {
      done: latest.size,
      total: ids.length,
      correct: [...latest.values()].filter((a) => a.result === 'correct' || a.result === 'correct_with_typo').length,
      lastAt: all.length ? all[all.length - 1]!.createdAt : null,
    };
  }
  private completed(): Set<string> {
    return new Set(Object.entries(this.data.lessonProgress).filter(([, p]) => p.status === 'completed').map(([id]) => id));
  }
  private unlocked(l: Lesson, completed = this.completed()): boolean {
    return l.prerequisiteIds.every((p) => completed.has(p));
  }
  private nextLesson(): Lesson | null {
    const c = this.completed();
    return pickNextLesson(lessons, c);
  }

  private level(): string {
    return estimateLevel(lessons, this.completed());
  }
  private autoLanguage(): { level: string; language: 'de' | 'mixed' | 'no' } {
    const level = this.level();
    return { level, language: languageForLevel(level) };
  }
  /** Learning status for the AI tutor (local/ai.ts) – only what the instructions need. */
  learner() {
    const completed = this.completed();
    const p = this.data.placement;
    return {
      name: this.data.profile.displayName,
      level: this.level(),
      lessons,
      completed,
      next: this.nextLesson(),
      isUnlocked: (l: Lesson): boolean => this.unlocked(l, completed),
      tasksAllowed: completed.size > 0 || p?.status === 'finished' || p?.status === 'applied',
      errors: this.data.errors.filter((e) => e.status === 'open').slice(-6).reverse().map((e) => ({ category: e.category, original: e.original, correction: e.correction })),
      words: Object.entries(this.data.userVocab)
        .sort((a, b) => b[1].createdAt.localeCompare(a[1].createdAt))
        .slice(0, 25)
        .map(([id]) => this.getVocab(id)?.lemma)
        .filter((x): x is string => Boolean(x)),
      due: this.dueCardIds(new Date()).length,
      rule: this.recommendation().text,
      areas: this.areaMastery()
        .filter((a) => a.score !== null)
        .map((a) => `${a.area}: ${Math.round((a.score ?? 0) * 100)} % (${a.attempts} Versuche)`)
        .join(', '),
    };
  }

  // ── Progress ──
  private latest(exerciseIds: string[]): Map<string, { result: string; score: number; createdAt: string; attempts: number }> {
    const set = new Set(exerciseIds);
    const out = new Map<string, { result: string; score: number; createdAt: string; attempts: number }>();
    for (const a of this.data.attempts) {
      if (!set.has(a.exerciseId)) continue;
      const prev = out.get(a.exerciseId);
      if (!prev || a.createdAt >= prev.createdAt) out.set(a.exerciseId, { result: a.result, score: a.score, createdAt: a.createdAt, attempts: (prev?.attempts ?? 0) + 1 });
      else prev.attempts++;
    }
    return out;
  }
  private masteryKey(skill: string, area: string): string {
    return `${skill}|${area}`;
  }
  private recomputeMastery(skill: string, area: string): void {
    let m: MasteryState | null = null;
    for (const a of [...this.data.attempts].sort((x, y) => x.createdAt.localeCompare(y.createdAt))) {
      const ex = exerciseById.get(a.exerciseId);
      if (!ex || ex.skillId !== skill || ex.area !== area || typedInstead(ex.type, a.answer)) continue;
      m = updateMastery(m, a.score, evidenceWeight(ex.type, a.gradedBy) * (a.result === 'revealed' ? 0.5 : 1));
    }
    const k = this.masteryKey(skill, area);
    if (m) this.data.mastery[k] = m;
    else delete this.data.mastery[k];
  }
  private markLessonStarted(lessonId: string | null): void {
    if (lessonId && !this.data.lessonProgress[lessonId]) this.data.lessonProgress[lessonId] = { status: 'in_progress', accuracy: null, completedAt: null, updatedAt: nowIso() };
  }
  private answerText(ex: Exercise, answer: unknown): string {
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
  private recordAttempt(exerciseId: string, answer: unknown, requestId: string, sessionId: string | null, durationMs: number): Attempt {
    const existing = this.data.attempts.find((a) => a.requestId === requestId);
    if (existing) return existing;
    // English version: translations into German expect English answers (0.16.1)
    const ex = exerciseForLang(this.getExercise(exerciseId), getLang());
    let fb: GradeFeedback;
    try {
      fb = grade(ex, answer);
    } catch {
      return fail(400, 'Die Antwort hat nicht das erwartete Format.', 'bad_answer');
    }
    const now = nowIso();
    const attempt: Attempt = { id: newId(), sessionId, exerciseId, requestId, answer, result: fb.result, score: fb.score, feedback: { ...fb, explanation: ex.explanation, solution: solutionWithTranslation(ex, this.learnerName()) }, gradedBy: 'rules', overridden: false, durationMs: Math.max(0, Math.min(durationMs, 3_600_000)), createdAt: now };
    this.data.attempts.push(attempt);
    const k = this.masteryKey(ex.skillId, ex.area);
    if (!typedInstead(ex.type, answer)) this.data.mastery[k] = updateMastery(this.data.mastery[k] ?? null, fb.score, evidenceWeight(ex.type, 'rules'));
    this.markLessonStarted(ex.lessonId);
    if (isCorrect(fb.result)) {
      const ids = new Set(this.data.attempts.filter((a) => a.exerciseId === ex.id).map((a) => a.id));
      for (const e of this.data.errors) if (e.status === 'open' && e.attemptId && ids.has(e.attemptId)) Object.assign(e, { status: 'resolved', updatedAt: now });
    } else if (ex.type !== 'flashcard') {
      this.data.errors.push({ id: newId(), attemptId: attempt.id, source: 'exercise', category: fb.errorCategory ?? ex.errorCategory, skillId: ex.skillId, original: this.answerText(ex, answer).slice(0, 500), correction: (fb.correctAnswers[0] ?? '').slice(0, 500), explanation: ex.explanation, status: 'open', createdAt: now, updatedAt: now });
    }
    return attempt;
  }
  private reveal(exerciseId: string, requestId: string, sessionId: string): Attempt {
    const existing = this.data.attempts.find((a) => a.requestId === requestId);
    if (existing) return existing;
    const ex = exerciseForLang(this.getExercise(exerciseId), getLang());
    const attempt: Attempt = {
      id: newId(),
      sessionId,
      exerciseId,
      requestId,
      answer: null,
      result: 'revealed',
      score: 0,
      feedback: { result: 'revealed', score: 0, correctAnswers: solutionDisplay(ex), message: 'Lösung aufgedeckt.', reviewable: false, explanation: ex.explanation, solution: solutionWithTranslation(ex, this.learnerName()) },
      gradedBy: 'rules',
      overridden: false,
      durationMs: 0,
      createdAt: nowIso(),
    };
    this.data.attempts.push(attempt);
    const k = this.masteryKey(ex.skillId, ex.area);
    this.data.mastery[k] = updateMastery(this.data.mastery[k] ?? null, 0, 0.5 * evidenceWeight(ex.type, 'rules'));
    this.markLessonStarted(ex.lessonId);
    return attempt;
  }
  private override(attemptId: string, correct: boolean): Attempt {
    const a = this.data.attempts.find((x) => x.id === attemptId) ?? fail(404, 'Versuch nicht gefunden.', 'not_found');
    if (a.result === 'revealed') fail(400, 'Aufgedeckte Lösungen können nicht umgewertet werden.');
    this.touchOld(this.data.attempts, this.data.attempts.indexOf(a), RECENT.attempts);
    const ex = this.getExercise(a.exerciseId);
    a.feedback = { ...a.feedback, result: correct ? 'correct' : 'incorrect', overriddenBy: 'user', originalResult: a.feedback.originalResult ?? a.result };
    a.result = correct ? 'correct' : 'incorrect';
    a.score = correct ? 1 : 0;
    a.gradedBy = 'user';
    a.overridden = true;
    if (correct) for (const e of this.data.errors) if (e.attemptId === attemptId) Object.assign(e, { status: 'dismissed', updatedAt: nowIso() });
    this.recomputeMastery(ex.skillId, ex.area);
    // Update the step result
    this.data.sessions.forEach((s, i) => {
      for (const r of Object.values(s.results)) {
        if (r.attemptId !== attemptId) continue;
        this.touchOld(this.data.sessions, i, RECENT.sessions);
        Object.assign(r, { result: a.result, score: a.score });
      }
    });
    return a;
  }
  private evaluateLesson(lessonId: string): Evaluation {
    const lesson = lessonById.get(lessonId) ?? fail(404, 'Lektion nicht gefunden.', 'not_found');
    const ids = lesson.exercises.map((e) => e.id);
    const prev = this.data.lessonProgress[lessonId];
    const latest = this.latest(ids);
    const missing = ids.filter((id) => !latest.has(id) && !isOptionalExercise(id)); // 0.30.0: sound exercises are optional
    const weak = ids.filter((id) => {
      const l = latest.get(id);
      return l && !(l.result === 'correct' || l.result === 'correct_with_typo');
    });
    const counted = ids.filter((id) => latest.has(id) || !isOptionalExercise(id));
    const accuracy = latest.size === 0 ? null : counted.map((id) => latest.get(id)?.score ?? 0).reduce((a, b) => a + b, 0) / counted.length;
    const passed = missing.length === 0 && accuracy !== null && accuracy >= LESSON_PASS_ACCURACY;
    const alreadyCompleted = prev?.status === 'completed';
    let newCards = 0;
    if (passed || alreadyCompleted) {
      const placedStill = Boolean(prev?.placed && !passed);
      this.data.lessonProgress[lessonId] = {
        status: 'completed', accuracy: Math.max(prev?.accuracy ?? 0, accuracy ?? 0), completedAt: prev?.completedAt ?? nowIso(), updatedAt: nowIso(),
        ...(placedStill ? { placed: true } : {}),
        // Competence check a few days later (once; not for lessons skipped via placement)
        ...(prev?.checkPassedAt ? { checkPassedAt: prev.checkPassedAt } : {}),
        ...(placedStill ? {} : { checkDueAt: prev?.checkDueAt ?? checkDueAfterCompletion(new Date()) }),
      };
      newCards = this.addVocab(lesson.vocabularyIds, `lesson:${lessonId}`);
    } else {
      this.data.lessonProgress[lessonId] = { status: 'in_progress', accuracy, completedAt: null, updatedAt: nowIso() };
    }
    const pct = accuracy === null ? '–' : `${Math.round(accuracy * 100)} %`;
    const summary =
      passed || alreadyCompleted
        ? `${lesson.summary} Ergebnis: ${pct}.${newCards > 0 ? ` ${newCards} neue Karteikarten wurden angelegt.` : ''}${firmNote(accuracy, weak.length)}`
        : missing.length > 0
          ? `Lektion noch nicht abgeschlossen: ${missing.length} Übung(en) fehlen noch. Mit „Wiederholen“ übst du nur die offenen und falschen Aufgaben.`
          : `Ergebnis ${pct} – zum Abschluss sind ${Math.round(LESSON_PASS_ACCURACY * 100)} % nötig. Mit „Wiederholen“ übst du nur die offenen und falschen Aufgaben. Keine Sorge: Fehler gehören zum Lernen.`;
    const nextGrammar = grammarList.filter((g) => g.unlockLessonId === lessonId || lesson.grammarTopicIds.includes(g.id)).map((g) => ({ id: g.id, title: g.title }));
    return { lessonId, status: passed || alreadyCompleted ? 'completed' : 'in_progress', accuracy, missingExerciseIds: missing, weakExerciseIds: weak, newCards, alreadyCompleted, summary, nextGrammar };
  }

  // ── Cards ──
  private addVocab(ids: string[], from: string): number {
    let created = 0;
    const now = new Date();
    for (const vid of ids) {
      if (!this.data.userVocab[vid]) this.data.userVocab[vid] = { note: '', addedFrom: from, createdAt: nowIso(now) };
      for (const direction of ['no_de', 'de_no'] as const) {
        if (this.data.cards.some((c) => c.vocabularyId === vid && c.direction === direction)) continue;
        this.data.cards.push({ ...fsrsScheduler.newCard(now), id: newId(), vocabularyId: vid, direction, createdAt: nowIso(now) });
        created++;
      }
    }
    return created;
  }
  private dueCardIds(now: Date): string[] {
    return this.data.cards.filter((c) => c.state !== 'new' && c.due <= endOfDay(now)).sort((a, b) => a.due.localeCompare(b.due)).map((c) => c.id);
  }
  /** New cards: the words of the lesson finished last come first (while they are fresh), recognition before writing. */
  private newCardIds(limit: number): string[] {
    return this.data.cards
      .filter((c) => c.state === 'new')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || (a.direction === 'no_de' ? -1 : 1) - (b.direction === 'no_de' ? -1 : 1) || a.id.localeCompare(b.id))
      .slice(0, limit)
      .map((c) => c.id);
  }
  private newIntroducedToday(now: Date): number {
    const since = startOfDay(now);
    return this.data.reviews.filter((r) => r.reviewedAt >= since && r.stateBefore === 'new').length;
  }
  private card(id: string): Card {
    return this.data.cards.find((c) => c.id === id) ?? fail(404, 'Karte nicht gefunden.', 'not_found');
  }
  private cardFront(id: string, reviewed = false) {
    const c = this.card(id);
    const v = this.getVocab(c.vocabularyId) ?? fail(404, 'Wort fehlt.');
    const gap = gapForCard(c, v.examples, reviewed);
    return {
      cardId: c.id,
      direction: c.direction,
      isNew: c.state === 'new',
      prompt: c.direction === 'no_de' ? displayLemma(v) : v.meaningDe,
      promptLang: c.direction === 'no_de' ? course().tag : getLang(),
      pos: v.pos,
      hint: c.direction === 'de_no' && v.pos === 'subst' && !gap ? course().nounHint : null,
      gap: gap ? { before: gap.before, after: gap.after, de: gap.de } : null,
    };
  }
  private cardBack(id: string, typed: string | null, reviewed = false) {
    const c = this.card(id);
    const v = this.getVocab(c.vocabularyId) ?? fail(404, 'Wort fehlt.');
    const preview = fsrsScheduler.previewAll(c, new Date());
    const gap = gapForCard(c, v.examples, reviewed);
    let check: CardCheck | null = null;
    if (typed && typed.trim()) {
      const accepted =
        c.direction === 'de_no'
          ? [...new Set([v.lemma, displayLemma(v), ...(v.forms[0] ?? '').split('/').map((x) => x.trim()).filter(Boolean), ...(course().lookup.prefix && v.lemma.startsWith(course().lookup.prefix) ? [v.lemma.slice(course().lookup.prefix.length)] : [])])]
          : meaningAnswers(v.meaningDe, getLang());
      check = checkCard(typed, accepted, c.direction === 'no_de' ? 'de' : 'no', gap?.word);
    }
    return {
      cardId: c.id,
      answer: gap ? gap.word : c.direction === 'no_de' ? v.meaningDe : displayLemma(v),
      vocabulary: vocabDto(v),
      check,
      intervals: ([1, 2, 3, 4] as Rating[]).map((r) => ({ rating: r, label: RATING_LABELS[r], days: preview[r].ivl })),
    };
  }
  private reviewCard(cardId: string, rating: Rating, requestId: string, sessionId: string | null): Review {
    const existing = this.data.reviews.find((r) => r.requestId === requestId);
    if (existing) return existing;
    const c = this.card(cardId);
    const before = c.state;
    const out = fsrsScheduler.review(c, rating, new Date());
    Object.assign(c, out.card);
    const r: Review = { id: newId(), cardId, requestId, sessionId, rating, elapsedDays: out.elapsedDays, scheduledDays: out.scheduledDays, stateBefore: before, reviewedAt: nowIso() };
    this.data.reviews.push(r);
    return r;
  }

  // ── Planner inputs ──
  private candidates(filter: (e: Exercise) => boolean): CandidateExercise[] {
    const pool = content.exercises.filter(filter);
    const latest = this.latest(pool.map((e) => e.id));
    return pool.map((e) => {
      const l = latest.get(e.id);
      return { id: e.id, type: e.type, skillId: e.skillId, errorCategory: e.errorCategory, lastAttemptAt: l?.createdAt ?? null, lastCorrect: l ? l.result === 'correct' || l.result === 'correct_with_typo' : null, attempts: l?.attempts ?? 0, dupKey: exerciseDupKey(e), lessonId: e.lessonId ?? null, listening: needsListening(e) };
    });
  }
  private errorWeights(now: Date): Partial<Record<ErrorCategory, number>> {
    const since = nowIso(new Date(now.getTime() - 30 * DAY));
    const errs = new Map<string, number>();
    for (const e of this.data.errors) if (e.status === 'open' && e.createdAt >= since) errs.set(e.category, (errs.get(e.category) ?? 0) + 1);
    const attempts = new Map<string, number>();
    for (const a of this.data.attempts) {
      if (a.createdAt < since) continue;
      const cat = exerciseById.get(a.exerciseId)?.errorCategory;
      if (cat) attempts.set(cat, (attempts.get(cat) ?? 0) + 1);
    }
    const out: Partial<Record<ErrorCategory, number>> = {};
    for (const [cat, n] of errs) out[cat as ErrorCategory] = Math.min(1.5, n / Math.max(1, attempts.get(cat) ?? n));
    return out;
  }
  private masteryBySkill(): Record<string, number> {
    const agg = new Map<string, MasteryState>();
    for (const [k, m] of Object.entries(this.data.mastery)) {
      const skill = k.split('|')[0] as string;
      const p = agg.get(skill) ?? { weightedCorrect: 0, weightedTotal: 0, attempts: 0 };
      agg.set(skill, { weightedCorrect: p.weightedCorrect + m.weightedCorrect, weightedTotal: p.weightedTotal + m.weightedTotal, attempts: p.attempts + m.attempts });
    }
    const out: Record<string, number> = {};
    for (const [s, m] of agg) {
      const v = masteryScore(m);
      if (v !== null) out[s] = v;
    }
    return out;
  }
  private lessonCandidate(l: Lesson, repeatAll: boolean): LessonCandidate {
    const ids = l.exercises.map((e) => e.id);
    const latest = this.latest(ids);
    const pending = l.exercises.filter((e) => {
      if (repeatAll) return true;
      const x = latest.get(e.id);
      return !x || !(x.result === 'correct' || x.result === 'correct_with_typo');
    });
    return { id: l.id, title: l.title, pendingExerciseIds: pending.map((e) => e.id), pendingExerciseTypes: pending.map((e) => e.type), hasAttempts: latest.size > 0 && !repeatAll };
  }
  /** The device side of the shared planning rules (domain/plan-input-core.ts, 0.28.0) – same rules as the server. */
  private planPort(): PlanPort {
    return {
      completedLessonIds: () => this.completed(),
      lessonUnlocked: (id, completed) => {
        const l = lessonById.get(id);
        return l ? this.unlocked(l, completed) : null;
      },
      nextLessonId: (completed) => pickNextLesson(lessons, completed)?.id ?? null,
      lessonCandidate: (id, repeatAll) => this.lessonCandidate(lessonById.get(id)!, repeatAll),
      grammarTopics: () => grammarList.map((g) => ({ id: g.id, unlockLessonId: g.unlockLessonId })),
      candidates: (f) => {
        const ids = f.ids ? new Set(f.ids) : null;
        const lessonIds = f.lessonIds ? new Set(f.lessonIds) : null;
        const orNone = f.lessonIdsOrNone ? new Set(f.lessonIdsOrNone) : null;
        const topics = f.grammarTopicIds ? new Set(f.grammarTopicIds) : null;
        const practice = f.practiceIds ? new Set(f.practiceIds) : null;
        return this.candidates(
          (e) =>
            (!ids || ids.has(e.id)) &&
            (!lessonIds || (!!e.lessonId && lessonIds.has(e.lessonId))) &&
            (!orNone || !e.lessonId || orNone.has(e.lessonId)) &&
            (!topics || (!!e.grammarTopicId && topics.has(e.grammarTopicId))) &&
            (!practice || (!!e.practiceId && practice.has(e.practiceId))) &&
            (!f.excludeFlashcards || e.type !== 'flashcard'),
        );
      },
      practiceExists: (id) => content.exercises.some((e) => e.practiceId === id),
      mistakeAttempts: () => {
        const wrong = new Set(this.data.attempts.filter((a) => a.result === 'incorrect' || a.result === 'almost').map((a) => a.exerciseId));
        const byExercise = new Map<string, MistakeAttempt[]>();
        for (const a of [...this.data.attempts].sort((x, y) => x.createdAt.localeCompare(y.createdAt))) {
          if (wrong.has(a.exerciseId)) byExercise.set(a.exerciseId, [...(byExercise.get(a.exerciseId) ?? []), { result: a.result, at: a.createdAt }]);
        }
        return byExercise;
      },
      dueCardIds: (now) => this.dueCardIds(now),
      newCardIds: (limit) => this.newCardIds(limit),
      upcomingCardIds: (now, limit) =>
        this.data.cards
          .filter((c) => c.state !== 'new' && c.due > endOfDay(now))
          .sort((a, b) => a.due.localeCompare(b.due))
          .slice(0, limit)
          .map((c) => c.id),
      newCardsIntroducedToday: (now) => this.newIntroducedToday(now),
      errorWeights: (now) => this.errorWeights(now),
      masteryBySkill: () => this.masteryBySkill(),
      dueCheck: (now, exclude) => this.dueCheck(now, exclude),
      dupKeys: (ids) => {
        const set = new Set(ids);
        return Object.fromEntries(content.exercises.filter((e) => set.has(e.id)).map((e) => [e.id, exerciseDupKey(e)]));
      },
    };
  }

  private plannerInput(req: { minutes: number; mode: Mode; lessonId?: string; grammarTopicId?: string; practiceId?: string; exclude?: Set<string>; excludeCards?: Set<string>; focusCategories?: ErrorCategory[]; lessonScope?: 'open' | 'all'; skipIntro?: boolean; free?: FreeSelection }): PlannerInput {
    try {
      return assemblePlannerInput(
        this.planPort(),
        {
          minutes: req.minutes,
          mode: req.mode,
          lessonId: req.lessonId,
          grammarTopicId: req.grammarTopicId,
          practiceId: req.practiceId,
          maxNewCards: this.data.settings.maxNewCards,
          excludeExerciseIds: req.exclude,
          excludeCardIds: req.excludeCards,
          focusCategories: req.focusCategories,
          lessonScope: req.lessonScope,
          skipIntro: req.skipIntro,
          free: req.free,
        },
        new Date(),
      );
    } catch (e) {
      if (e instanceof PlanError) fail(e.status, e.message, e.code);
      throw e;
    }
  }

  /** Oldest due competence check including exercises (as on the server). */
  private dueCheck(now: Date, exclude: Set<string> = new Set()): PlannerInput['check'] {
    const due = Object.entries(this.data.lessonProgress)
      .filter(([, p]) => p.status === 'completed' && !p.checkPassedAt && p.checkDueAt && p.checkDueAt <= now.toISOString())
      .sort((a, b) => (a[1].checkDueAt ?? '').localeCompare(b[1].checkDueAt ?? ''))[0];
    const lesson = due ? lessonById.get(due[0]) : undefined;
    if (!lesson) return null;
    const ids = pickCheckExercises(lesson.exercises.filter((e) => !exclude.has(e.id)).map((e) => ({ id: e.id, type: e.type })), `${lesson.id}:${localDay(now)}`);
    if (!ids.length) return null;
    return { lessonId: lesson.id, title: lesson.title, exerciseIds: ids, types: ids.map((id) => exerciseById.get(id)?.type ?? 'cloze') };
  }

  /** Evaluate a competence check as soon as all its exercises are done. */
  private settleCheck(s: Session, index: number): void {
    const step = s.steps[index];
    if (step?.kind !== 'exercise' || step.block !== 'check' || !step.checkLessonId) return;
    const lessonId = step.checkLessonId;
    const idx = s.steps.flatMap((x, i) => (x.kind === 'exercise' && x.block === 'check' && x.checkLessonId === lessonId ? [i] : []));
    const outcome = checkOutcome(idx.map((i) => s.results[String(i)]));
    const p = this.data.lessonProgress[lessonId];
    if (!outcome || outcome.total === 0 || !p) return;
    if (outcome.passed) p.checkPassedAt = p.checkPassedAt ?? nowIso();
    else if (!p.checkPassedAt) p.checkDueAt = checkDueAfterFail(new Date());
  }

  // ── Sessions ──
  private session(id: string): Session {
    const i = this.data.sessions.findIndex((s) => s.id === id);
    // whoever asks for a session may change it
    if (i >= 0) this.touchOld(this.data.sessions, i, RECENT.sessions);
    return this.data.sessions[i] ?? fail(404, 'Sitzung nicht gefunden.', 'not_found');
  }
  private activeSession(): Session | null {
    return [...this.data.sessions].filter((s) => s.status === 'active' || s.status === 'paused').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null;
  }
  private touch(s: Session): void {
    s.updatedAt = nowIso();
  }
  private addTime(s: Session, ms: number | undefined): void {
    s.activeSeconds += Math.max(0, Math.min(300, Math.round((ms ?? 0) / 1000)));
  }
  private attemptDto(a: Attempt) {
    return { id: a.id, exerciseId: a.exerciseId, result: a.result, score: a.score, feedback: a.feedback, answer: a.answer, gradedBy: a.gradedBy, overridden: a.overridden, createdAt: a.createdAt };
  }
  private stepDetail(s: Session, index: number) {
    const step = s.steps[index];
    if (!step) return null;
    const res = s.results[String(index)] ?? null;
    switch (step.kind) {
      case 'intro': {
        const l = lessonById.get(step.lessonId) ?? fail(404, 'Lektion nicht gefunden.');
        return { kind: 'intro', index, block: step.block, lesson: personalize({ id: l.id, level: l.level, title: l.title, subtitle: l.subtitle, objectives: l.objectives, intro: l.intro, examples: l.examples, reading: l.reading, vocabulary: l.vocabularyIds.map((v) => seedVocab.get(v)).filter((v): v is VocabItem => !!v).map((v) => ({ no: displayLemma(v), lemma: v.lemma, de: v.meaningDe })) }, this.learnerName()), result: res };
      }
      case 'exercise': {
        const ex = this.getExercise(step.exerciseId);
        const a = res?.attemptId ? this.data.attempts.find((x) => x.id === res.attemptId) : undefined;
        // Reading comprehension: include the reading text of the lesson (0.15.0)
        const lessonReading = needsLessonReading(ex) && ex.lessonId ? personalize(lessonById.get(ex.lessonId)!, this.learnerName()).reading ?? null : null;
        return { kind: 'exercise', index, block: step.block, exercise: publicView(ex), attempt: a ? this.attemptDto(a) : null, result: res, reading: lessonReading };
      }
      case 'review':
        return { kind: 'review', index, block: step.block, card: this.cardFront(step.cardId, res?.status === 'reviewed'), back: res?.status === 'reviewed' ? this.cardBack(step.cardId, null, true) : null, result: res };
      case 'lesson_complete':
        return { kind: 'lesson_complete', index, block: step.block, lessonId: step.lessonId, evaluation: res?.evaluation ?? null, result: res };
    }
  }
  /** A card step whose card is gone – its word was deleted from the dictionary while the session was open. */
  private lostCardAt(s: Session, index: number): boolean {
    const step = s.steps[index];
    return step?.kind === 'review' && !this.data.cards.some((c) => c.id === step.cardId);
  }
  /** Steps over such cards instead of stopping with „Karte nicht gefunden“ (as services/sessions.ts skipLostCards). */
  private skipLostCards(s: Session): void {
    if (s.status === 'completed' || s.status === 'abandoned' || !this.lostCardAt(s, s.cursor)) return;
    while (this.lostCardAt(s, s.cursor)) {
      s.results[String(s.cursor)] ??= { status: 'skipped' };
      s.cursor++;
    }
    if (s.cursor >= s.steps.length) {
      s.status = 'completed';
      s.completedAt = nowIso();
    }
    this.touch(s);
  }
  /** Whether `view` will change the learning data: it evaluates the lesson at the cursor or steps over a deleted card. */
  private viewEvaluates(s: Session): boolean {
    if (s.status === 'completed' || s.status === 'abandoned') return false;
    let i = s.cursor;
    while (this.lostCardAt(s, i)) i++;
    return i !== s.cursor || (s.steps[i]?.kind === 'lesson_complete' && !s.results[String(i)]);
  }
  private view(s: Session) {
    this.skipLostCards(s);
    const cur = s.steps[s.cursor];
    if (cur?.kind === 'lesson_complete' && !s.results[String(s.cursor)] && s.status !== 'completed') {
      s.results[String(s.cursor)] = { status: 'done', evaluation: this.evaluateLesson(cur.lessonId) };
    }
    const typeOf = (id: string): ExerciseType | undefined => exerciseById.get(id)?.type;
    const remaining = s.steps.slice(s.cursor).reduce((a, st, i) => (s.results[String(s.cursor + i)] ? a : a + estimateStepSeconds(st, typeOf)), 0);
    return {
      id: s.id,
      status: s.status,
      mode: s.mode,
      plannedMinutes: s.plannedMinutes,
      cursor: s.cursor,
      activeSeconds: s.activeSeconds,
      remainingSecondsEstimate: remaining,
      reasons: s.reasons,
      plannerSource: 'rules',
      steps: s.steps.map((st, i) => ({ index: i, kind: st.kind, block: st.block, status: s.results[String(i)]?.status ?? 'open', result: s.results[String(i)]?.result ?? null })),
      current: s.status === 'completed' ? null : this.stepDetail(s, s.cursor),
      createdAt: s.createdAt,
    };
  }
  private requireCurrent(s: Session, index: number, kind: PlanStep['kind']): PlanStep {
    if (s.status === 'completed' || s.status === 'abandoned') fail(409, 'Diese Sitzung ist bereits beendet.', 'session_closed');
    if (index !== s.cursor) fail(409, 'Dieser Schritt ist nicht der aktuelle.', 'wrong_step');
    const step = s.steps[index];
    if (!step || step.kind !== kind) fail(400, 'Falscher Schritttyp.', 'wrong_kind');
    return step as PlanStep;
  }

  private createSession(b: { minutes: number; mode?: Mode; lessonId?: string; grammarTopicId?: string; practiceId?: string; replace?: boolean; focusCategories?: ErrorCategory[]; lessonScope?: 'open' | 'all'; skipIntro?: boolean; free?: FreeSelection }) {
    const existing = this.activeSession();
    if (existing && !b.replace) fail(409, 'Es gibt bereits eine offene Sitzung. Setze sie fort oder beende sie.', 'session_exists');
    const mode = b.mode ?? 'mixed';
    const plan = planSession(this.plannerInput({ minutes: b.minutes, mode, ...(b.lessonId ? { lessonId: b.lessonId } : {}), ...(b.grammarTopicId ? { grammarTopicId: b.grammarTopicId } : {}), ...(b.practiceId ? { practiceId: b.practiceId } : {}), ...(b.focusCategories ? { focusCategories: b.focusCategories } : {}), ...(b.lessonScope ? { lessonScope: b.lessonScope } : {}), ...(b.skipIntro ? { skipIntro: true } : {}), ...(b.free ? { free: b.free } : {}) }));
    if (plan.steps.length === 0) fail(422, plan.reasons.join(' ') || 'Für diese Auswahl gibt es gerade nichts zu lernen.', 'empty_plan');
    if (mode === 'practice') plan.reasons = [b.practiceId === FORMS_PRACTICE ? 'Formentraining: Wörter aus deinen Lektionen.' : 'Übungsset: alle Aufgaben dieses Sets.'];
    if (existing) for (const s of this.data.sessions) if (s.status === 'active' || s.status === 'paused') s.status = 'abandoned';
    const s: Session = { id: newId(), status: 'active', mode, plannedMinutes: b.minutes, steps: plan.steps, results: {}, cursor: 0, activeSeconds: 0, reasons: plan.reasons, createdAt: nowIso(), updatedAt: nowIso(), completedAt: null, ...(mode === 'free' && b.free ? { free: b.free } : {}) };
    this.data.sessions.push(s);
    return this.view(s);
  }
  private summary(s: Session) {
    const attempts = this.data.attempts.filter((a) => a.sessionId === s.id);
    const reviews = this.data.reviews.filter((r) => r.sessionId === s.id);
    const answered = attempts.filter((a) => a.result !== 'revealed');
    const correct = answered.filter((a) => isCorrect(a.result)).length;
    const cats = new Map<string, number>();
    for (const a of attempts) if (!isCorrect(a.result)) {
      const c = exerciseById.get(a.exerciseId)?.errorCategory ?? 'other';
      cats.set(c, (cats.get(c) ?? 0) + 1);
    }
    const evaluations = Object.values(s.results).flatMap((r) => (r.evaluation ? [r.evaluation] : []));
    const nextSteps: string[] = evaluations.map((e) => (e.status === 'completed' ? 'Lektion abgeschlossen – die nächste Lektion ist freigeschaltet.' : 'Die Lektion wird in der nächsten Sitzung fortgesetzt.'));
    for (const lessonId of new Set(s.steps.flatMap((x) => (x.kind === 'exercise' && x.block === 'check' && x.checkLessonId ? [x.checkLessonId] : [])))) {
      const p = this.data.lessonProgress[lessonId];
      const title = lessonById.get(lessonId)?.title ?? lessonId;
      if (p?.checkPassedAt && p.checkPassedAt >= s.createdAt) nextSteps.push(`Kompetenz-Check „${title}“ bestanden – die Lektion sitzt.`);
      else if (p?.checkDueAt && p.checkDueAt > s.createdAt) nextSteps.push(`Kompetenz-Check „${title}“ noch nicht bestanden – er kommt in zwei Tagen wieder.`);
    }
    if (cats.size) nextSteps.push('Deine Fehler stehen im Fehlerjournal und fließen in die nächste Planung ein.');
    if (reviews.some((r) => r.rating === 1)) nextSteps.push('Karten mit „Nochmal“ kommen morgen wieder.');
    if (!nextSteps.length) nextSteps.push('Weiter so – plane die nächste Sitzung, wann es dir passt.');
    return {
      id: s.id,
      status: s.status,
      activeSeconds: s.activeSeconds,
      exercises: { answered: answered.length, correct, revealed: attempts.length - answered.length, accuracy: answered.length ? correct / answered.length : null },
      reviews: { total: reviews.length, byRating: [1, 2, 3, 4].map((r) => reviews.filter((x) => x.rating === r).length) },
      lessons: evaluations,
      errorCategories: [...cats].map(([category, count]) => ({ category, count })),
      skipped: Object.values(s.results).filter((r) => r.status === 'skipped').length,
      nextSteps,
    };
  }

  // ── Statistics ──
  private areaMastery() {
    const agg = new Map<string, MasteryState>();
    for (const [k, m] of Object.entries(this.data.mastery)) {
      const area = k.split('|')[1] as string;
      const p = agg.get(area) ?? { weightedCorrect: 0, weightedTotal: 0, attempts: 0 };
      agg.set(area, { weightedCorrect: p.weightedCorrect + m.weightedCorrect, weightedTotal: p.weightedTotal + m.weightedTotal, attempts: p.attempts + m.attempts });
    }
    return AREAS.map((area) => {
      const m = agg.get(area) ?? null;
      return { area, score: masteryScore(m), attempts: m?.attempts ?? 0, label: masteryLabel(m) };
    });
  }
  private recommendation() {
    const due = this.dueCardIds(new Date()).length;
    const next = this.nextLesson();
    const counts = new Map<string, number>();
    for (const e of this.data.errors) if (e.status === 'open') counts.set(e.category, (counts.get(e.category) ?? 0) + 1);
    const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([c]) => c as ErrorCategory);
    const parts: string[] = [];
    if (due) parts.push(`${due} Karte(n) sind fällig – wiederhole sie zuerst, solange du sie noch abrufen kannst.`);
    if (top.length) parts.push(`Übe gezielt: ${top.map((c) => ERROR_CATEGORY_LABELS[c]).join(' und ')} (aus deinem Fehlerjournal).`);
    if (next) parts.push(`Als neue Inhalte steht „${next.title}“ an.`);
    if (!parts.length) parts.push('Starte mit deiner ersten Lektion – 15 Minuten reichen für den Einstieg.');
    return { text: parts.join(' '), focusCategories: top };
  }
  private placedCount(): number {
    return Object.values(this.data.lessonProgress).filter((x) => x.placed).length;
  }
  private daily(now = new Date()) {
    return dailyProgress({
      activity: [...this.data.attempts.map((a) => a.createdAt), ...this.data.reviews.map((r) => r.reviewedAt)],
      sessionSeconds: this.data.sessions.filter((x) => x.status !== 'abandoned').map((x) => ({ at: x.updatedAt, seconds: x.activeSeconds })),
      goalMinutes: this.data.settings.dailyGoalMinutes ?? 10,
      now,
    });
  }
  private placementDto() {
    const t = this.data.placement;
    if (!t) return null;
    const view = placementView(t.state, placementSrc);
    return { id: t.id, status: t.status, createdAt: t.createdAt, ...view, unlockCount: lessonsToPlace(lessons, view.resultLevel).length };
  }
  private welcomeDone(): boolean {
    const p = this.data.profile;
    return 'welcomeDoneAt' in p ? Boolean(p.welcomeDoneAt) : this.onboarded();
  }

  private tourDone(): boolean {
    const p = this.data.profile;
    return 'tourDoneAt' in p ? Boolean(p.tourDoneAt) : this.onboarded();
  }
  private onboarded(): boolean {
    return Boolean(this.data.profile.onboardedAt) || this.data.attempts.length > 0 || this.data.reviews.length > 0 || this.data.sessions.length > 0;
  }

  private dashboard() {
    const now = new Date();
    const completed = this.completed();
    const next = this.nextLesson();
    const since30 = nowIso(new Date(now.getTime() - 30 * DAY));
    const recent = this.data.attempts.filter((a) => a.result !== 'revealed' && a.createdAt >= since30);
    const live = this.data.sessions.filter((s) => s.status !== 'abandoned');
    const today = startOfDay(now);
    const active = this.activeSession();
    const remainingNew = Math.max(0, this.data.settings.maxNewCards - this.newIntroducedToday(now));
    return {
      isFirstUse: live.length === 0 && completed.size === 0,
      dueCards: this.dueCardIds(now).length,
      newCardsAvailable: Math.min(remainingNew, this.data.cards.filter((c) => c.state === 'new').length),
      newCardsWaiting: this.data.cards.filter((c) => c.state === 'new').length,
      nextLesson: next ? { id: next.id, title: next.title, subtitle: next.subtitle, level: next.level, estimatedMinutes: next.estimatedMinutes, started: this.data.lessonProgress[next.id]?.status === 'in_progress' } : null,
      lessonsCompleted: completed.size,
      lessonsPlaced: this.placedCount(),
      daily: this.daily(now),
      lessonsTotal: lessons.length,
      totalActiveMinutes: Math.round(live.reduce((a, s) => a + s.activeSeconds, 0) / 60),
      todayActiveMinutes: Math.round(live.filter((s) => s.updatedAt >= today).reduce((a, s) => a + s.activeSeconds, 0) / 60),
      accuracy30d: recent.length ? recent.filter((a) => isCorrect(a.result)).length / recent.length : null,
      attempts30d: recent.length,
      openErrors: this.data.errors.filter((e) => e.status === 'open').length,
      activeSession: active ? { id: active.id, status: active.status, cursor: active.cursor, total: active.steps.length, mode: active.mode, plannedMinutes: active.plannedMinutes } : null,
      defaultMinutes: this.data.settings.defaultMinutes,
      areas: this.areaMastery(),
      recommendation: this.recommendation(),
    };
  }
  /** Review of the last seven days (1.8.0). */
  private weekReview(now = new Date()) {
    const since = nowIso(new Date(now.getTime() - 8 * DAY));
    const first = new Map<string, string>();
    for (const r of this.data.reviews) {
      const prev = first.get(r.cardId);
      if (!prev || r.reviewedAt < prev) first.set(r.cardId, r.reviewedAt);
    }
    const vocabOf = new Map(this.data.cards.map((c) => [c.id, c.vocabularyId]));
    return weekReview({
      daily: this.daily(now),
      attempts: this.data.attempts
        .filter((a) => a.result !== 'revealed' && a.createdAt >= since)
        .map((a) => ({ at: a.createdAt, correct: isCorrect(a.result), lessonId: exerciseById.get(a.exerciseId)?.lessonId ?? null })),
      firstReviews: [...first].filter(([, at]) => at >= since).flatMap(([cardId, at]) => {
        const v = vocabOf.get(cardId);
        return v ? [{ vocabularyId: v, at }] : [];
      }),
      completed: Object.entries(this.data.lessonProgress)
        .filter(([, x]) => x.status === 'completed' && !x.placed && x.completedAt && x.completedAt >= since)
        .map(([lessonId, x]) => ({ lessonId, at: x.completedAt as string })),
      lessons: lessons.map((l) => ({ id: l.id, title: l.title })),
    });
  }
  private statistics() {
    const now = new Date();
    const weeks = [];
    // Monday as a local calendar date (domain/weeks.ts) – cut from the UTC time it was the Sunday before
    for (const { weekStart, start, end } of lastWeeks(now, 8)) {
      const at = this.data.attempts.filter((a) => a.result !== 'revealed' && a.createdAt >= start && a.createdAt < end);
      weeks.push({
        weekStart,
        minutes: Math.round(this.data.sessions.filter((s) => s.status !== 'abandoned' && s.createdAt >= start && s.createdAt < end).reduce((a, s) => a + s.activeSeconds, 0) / 60),
        attempts: at.length,
        correct: at.filter((a) => isCorrect(a.result)).length,
        reviews: this.data.reviews.filter((r) => r.reviewedAt >= start && r.reviewedAt < end).length,
      });
    }
    // 1.7.0: one pass – before, every card searched through all reviews
    const lastReview = new Map<string, Review>();
    for (const r of this.data.reviews) {
      const prev = lastReview.get(r.cardId);
      if (!prev || r.reviewedAt > prev.reviewedAt) lastReview.set(r.cardId, r);
    }
    const vocabState = (dir: string): number => this.data.cards.filter((c) => c.direction === dir && c.reps > 0 && (lastReview.get(c.id)?.rating ?? 0) >= 2).length;
    const errCats = new Map<string, { open: number; total: number }>();
    for (const e of this.data.errors) {
      const x = errCats.get(e.category) ?? { open: 0, total: 0 };
      x.total++;
      if (e.status === 'open') x.open++;
      errCats.set(e.category, x);
    }
    const attCats = new Map<string, number>();
    for (const a of this.data.attempts) {
      const c = exerciseById.get(a.exerciseId)?.errorCategory;
      if (c) attCats.set(c, (attCats.get(c) ?? 0) + 1);
    }
    const bySkill = new Map<string, MasteryState>();
    for (const [k, m] of Object.entries(this.data.mastery)) {
      const s = k.split('|')[0] as string;
      const p = bySkill.get(s) ?? { weightedCorrect: 0, weightedTotal: 0, attempts: 0 };
      bySkill.set(s, { weightedCorrect: p.weightedCorrect + m.weightedCorrect, weightedTotal: p.weightedTotal + m.weightedTotal, attempts: p.attempts + m.attempts });
    }
    return {
      weeks,
      weekReview: this.weekReview(now),
      areas: this.areaMastery(),
      vocabulary: { inDictionary: Object.keys(this.data.userVocab).length, cards: this.data.cards.length, unseenCards: this.data.cards.filter((c) => c.state === 'new').length, active: vocabState('de_no'), passive: vocabState('no_de') },
      errors: [...errCats].sort((a, b) => b[1].total - a[1].total).map(([category, x]) => ({ category, ...x, attempts: attCats.get(category) ?? 0 })),
      skills: [...bySkill].map(([skillId, m]) => ({ skillId, title: skillTitle.get(skillId)?.title ?? skillId, level: skillTitle.get(skillId)?.level ?? '', score: masteryScore(m), attempts: m.attempts, label: masteryLabel(m) })),
      definitions: {
        accuracy: 'Anteil richtiger Antworten an allen bewerteten Antworten (aufgedeckte Lösungen ausgenommen).',
        activeVocabulary: 'Wörter, deren Karte Deutsch → Norwegisch zuletzt mindestens mit „Schwer“ abgerufen wurde.',
        passiveVocabulary: 'Wörter, deren Karte Norwegisch → Deutsch zuletzt mindestens mit „Schwer“ abgerufen wurde.',
        learningTime: 'Aktive Zeit in Lernsitzungen: Bearbeitungszeit je Schritt, höchstens 5 Minuten pro Schritt.',
        mastery: 'Gewichtete Trefferquote je Teilkompetenz; neuere Versuche zählen stärker. Ohne Versuche: „unbekannt“. Eine Lernschätzung, kein Zertifikat.',
      },
    };
  }

  // ───────────────────────── Router ─────────────────────────

  /** Handles an API request. Returns whether data was changed. */
  handle(method: string, url: string, body: unknown): { data: unknown; mutated: boolean } {
    const u = new URL(url, 'http://local');
    const p = u.pathname.split('/').filter(Boolean).slice(1); // without "api"
    const q = u.searchParams;
    const b = (body ?? {}) as Record<string, unknown>;
    const is = (m: string, ...parts: string[]): boolean => method === m && parts.length === p.length && parts.every((x, i) => x === '*' || x === p[i]);
    const reqId = (): string => {
      const r = b.requestId;
      if (typeof r !== 'string' || r.length < 8) fail(400, 'Ungültige Eingabe.', 'validation');
      return r as string;
    };
    const num = (v: unknown, min: number, max: number): number => {
      const n = Number(v);
      if (!Number.isFinite(n) || n < min || n > max) fail(400, 'Ungültige Eingabe.', 'validation');
      return Math.round(n);
    };
    const R = (data: unknown, mutated = false) => ({ data, mutated });
    const aiOff = (): never => fail(503, 'Diese KI-Funktion gibt es hier nicht, oder der KI-Tutor ist noch nicht eingerichtet (Einstellungen → KI-Tutor). Alle Lernfunktionen bleiben nutzbar.', 'ai_not_configured');

    // Account
    if (is('GET', 'auth', 'status')) return R({ hasUsers: true, registrationOpen: false });
    if (is('GET', 'me'))
      return R({ user: { id: 'local', username: 'lokal' }, profile: { ...this.data.profile, onboarded: this.onboarded(), welcomeDone: this.welcomeDone(), tourDone: this.tourDone() }, settings: { ...this.data.settings, tutorLanguageAuto: this.data.settings.tutorLanguage === 'auto' ? this.autoLanguage() : null, dailyGoalMinutes: this.data.settings.dailyGoalMinutes ?? 10, uiLanguage: this.data.settings.uiLanguage ?? course().uiLangs[0]! }, ai: { configured: aiKeySettings() !== null }, content: { version: CONTENT_VERSION, source: CONTENT_SOURCE }, mode: 'local' });
    if (is('PUT', 'profile')) {
      const name = String(b.displayName ?? '').trim();
      if (!name) fail(400, 'Bitte einen Namen angeben.', 'validation');
      rememberName(name);
      this.data.profile = { displayName: name.slice(0, 60), targetLevel: String(b.targetLevel ?? 'B2'), goal: String(b.goal ?? '').slice(0, 300), profession: String(b.profession ?? '').slice(0, 120), interests: Array.isArray(b.interests) ? (b.interests as string[]).slice(0, 12) : [], ...(this.data.profile.onboardedAt ? { onboardedAt: this.data.profile.onboardedAt } : {}), ...('tourDoneAt' in this.data.profile ? { tourDoneAt: this.data.profile.tourDoneAt ?? null } : {}), ...('welcomeDoneAt' in this.data.profile ? { welcomeDoneAt: this.data.profile.welcomeDoneAt ?? null } : {}) };
      return R({ ok: true }, true);
    }
    if (is('PUT', 'settings')) {
      const s = b as unknown as Settings;
      this.data.settings = {
        ...this.data.settings,
        correctionMode: s.correctionMode,
        tutorLanguage: s.tutorLanguage && ['de', 'mixed', 'no', 'auto'].includes(s.tutorLanguage) ? s.tutorLanguage : 'de',
        aiMode: s.aiMode,
        monthlyBudgetUsd: Number(s.monthlyBudgetUsd) || 0,
        defaultMinutes: num(s.defaultMinutes, 1, 240),
        maxNewCards: num(s.maxNewCards, 0, 100),
        theme: ['light', 'dark', 'system'].includes(s.theme) ? s.theme : 'system',
        fontScale: Math.min(1.4, Math.max(0.85, Number(s.fontScale) || 1)),
        reducedMotion: Boolean(s.reducedMotion),
        ttsEnabled: Boolean(s.ttsEnabled),
        dailyGoalMinutes: s.dailyGoalMinutes === undefined ? (this.data.settings.dailyGoalMinutes ?? 10) : num(s.dailyGoalMinutes, 1, 240),
        uiLanguage: s.uiLanguage === undefined ? (this.data.settings.uiLanguage ?? course().uiLangs[0]!) : course().uiLangs.includes(s.uiLanguage as UiLang) ? (s.uiLanguage as UiLang) : course().uiLangs[0]!,
      };
      return R({ ok: true }, true);
    }
    if (is('POST', 'onboarding')) {
      if (b.skip !== true) {
        const name = String(b.displayName ?? '').trim();
        if (!name || !['A2', 'B1', 'B2', 'C1'].includes(String(b.targetLevel))) fail(400, 'Ungültige Eingabe.', 'validation');
        rememberName(name);
        this.data.profile = { ...this.data.profile, displayName: name.slice(0, 60), targetLevel: String(b.targetLevel), goal: String(b.goal ?? '').slice(0, 300), profession: String(b.profession ?? '').slice(0, 120), interests: Array.isArray(b.interests) ? (b.interests as unknown[]).map(String).slice(0, 12) : [], welcomeDoneAt: nowIso() };
        this.data.settings = { ...this.data.settings, dailyGoalMinutes: num(b.dailyGoalMinutes, 1, 240) };
      }
      this.data.profile = { ...this.data.profile, onboardedAt: this.data.profile.onboardedAt ?? nowIso() };
      return R({ ok: true }, true);
    }

    // App tour (0.17.0)
    if (is('POST', 'tour')) {
      this.data.profile = { ...this.data.profile, tourDoneAt: b.done === true ? nowIso() : null };
      return R({ ok: true }, true);
    }

    // Placement test (DID-05)
    if (is('GET', 'placement')) {
      const t = this.data.placement;
      return R({ test: t && (t.status === 'active' || t.status === 'finished') ? this.placementDto() : null, placedLessons: this.placedCount() });
    }
    if (is('POST', 'placement')) {
      const id = newId();
      const state = startPlacement(placementSrc, id);
      this.data.placement = { id, status: state.done ? 'finished' : 'active', state, createdAt: nowIso() };
      return R(this.placementDto(), true);
    }
    if (is('POST', 'placement', 'undo')) {
      let removed = 0;
      for (const [id, pr] of Object.entries(this.data.lessonProgress)) {
        if (pr.placed) {
          delete this.data.lessonProgress[id];
          removed++;
        }
      }
      return R({ removed }, true);
    }
    if (p[0] === 'placement' && p.length === 3 && method === 'POST') {
      const test = this.data.placement && this.data.placement.id === p[1] ? this.data.placement : fail(404, 'Einstufungstest nicht gefunden.', 'not_found');
      if (p[2] === 'answer') {
        if (test.status !== 'active') fail(409, 'Dieser Einstufungstest ist schon beendet.', 'placement_closed');
        test.state = answerPlacement(test.state, placementSrc, String(b.exerciseId ?? ''), b.answer, { skipped: b.skipped === true });
        if (test.state.done) test.status = 'finished';
        return R(this.placementDto(), true);
      }
      if (p[2] === 'cancel') {
        if (test.status === 'active' || test.status === 'finished') test.status = 'cancelled';
        return R({ ok: true }, true);
      }
      if (p[2] === 'apply') {
        if (test.status === 'applied') return R({ unlocked: 0, resultLevel: test.state.resultLevel });
        if (test.status !== 'finished') fail(409, 'Der Einstufungstest ist noch nicht fertig.', 'placement_open');
        let unlocked = 0;
        const now = nowIso();
        for (const id of lessonsToPlace(lessons, test.state.resultLevel)) {
          if (this.data.lessonProgress[id]?.status === 'completed') continue;
          this.data.lessonProgress[id] = { status: 'completed', accuracy: null, completedAt: now, updatedAt: now, placed: true };
          unlocked++;
        }
        test.status = 'applied';
        return R({ unlocked, resultLevel: test.state.resultLevel }, true);
      }
    }

    // Overview & learning path
    // read only: nothing is stored anew for opening the overview or the menu
    if (is('GET', 'dashboard')) return R(this.dashboard());
    if (is('GET', 'nav-counts')) return R({ dueCards: this.dueCardIds(new Date()).length, openErrors: this.data.errors.filter((e) => e.status === 'open').length, lessonsDone: Object.values(this.data.lessonProgress).filter((x) => x.status === 'completed').length });
    if (is('GET', 'path')) {
      const completed = this.completed();
      return R({
        lessons: lessons.map((l) => ({
          id: l.id,
          level: l.level,
          order: l.order,
          title: l.title,
          subtitle: l.subtitle,
          topic: l.topic,
          estimatedMinutes: l.estimatedMinutes,
          exerciseCount: l.exercises.length,
          status: this.data.lessonProgress[l.id]?.status ?? (this.unlocked(l, completed) ? 'available' : 'locked'),
          accuracy: this.data.lessonProgress[l.id]?.accuracy ?? null,
          placed: Boolean(this.data.lessonProgress[l.id]?.placed),
          solid: Boolean(this.data.lessonProgress[l.id]?.checkPassedAt),
          checkDue: !this.data.lessonProgress[l.id]?.checkPassedAt && Boolean(this.data.lessonProgress[l.id]?.checkDueAt && this.data.lessonProgress[l.id]!.checkDueAt! <= nowIso()),
          prerequisiteIds: l.prerequisiteIds,
        })),
        levels: course().levels.map((lv) => ({ ...lv, available: lessons.some((l) => l.level === lv.level) })),
      });
    }
    // Listening, speaking, reading
    if (is('GET', 'listening')) return R({ items: content.listening.map((i) => ({ ...i, stats: this.setStats(i.exerciseIds) })) });
    if (is('GET', 'speaking')) return R({ sets: content.speaking.map((x) => ({ ...x, stats: this.setStats(x.exerciseIds) })), scenarios: content.speakingScenarios });
    // Norskprøve training and stories (0.25.0) – same as on the server (domain/exam.ts)
    if (is('GET', 'norskprove')) return R({ levels: examOverview() });
    if (is('GET', 'norskprove', '*')) {
      const e = publicExam(p[1] as string);
      if (!e) fail(404, 'Diese Übungsprüfung gibt es nicht.', 'not_found');
      return R(e);
    }
    if (is('POST', 'norskprove', 'writing', '*', 'model')) {
      const model = writingModel(p[2] as string);
      if (model === null) fail(404, 'Diese Schreibaufgabe gibt es nicht.', 'not_found');
      return R({ model });
    }
    if (is('GET', 'kultur')) return R(publicCulture());
    if (is('GET', 'stories')) return R({ stories: publicStories() });
    if (is('GET', 'stories', '*')) {
      const st = publicStory(p[1] as string);
      if (!st) fail(404, 'Diese Geschichte gibt es nicht.', 'not_found');
      return R(st);
    }
    if (is('POST', 'questions', '*', 'check')) {
      const r2 = checkQuestion(p[1] as string, num(b.answer, 0, 9));
      if (!r2) fail(404, 'Diese Frage gibt es nicht.', 'not_found');
      return R(r2);
    }
    if (is('GET', 'reading')) {
      const completed = this.completed();
      return R({
        lessonTexts: lessons
          .filter((l) => l.reading)
          .map((l) => {
            const available = completed.has(l.id) || !!this.data.lessonProgress[l.id] || this.unlocked(l, completed);
            return { lessonId: l.id, level: l.level, lessonTitle: l.title, available, reading: available ? l.reading : { title: l.reading!.title, text: '', translation: '' } };
          }),
        ownTexts: (this.data.userTexts ?? []).map((t) => ({ id: t.id, title: t.title, preview: t.body.slice(0, 140), analyzed: Boolean(t.analysis), createdAt: t.createdAt })).reverse(),
      });
    }
    if (is('GET', 'reading', 'lookup')) {
      const w = (q.get('w') ?? '').trim().slice(0, 60);
      if (!w) fail(400, 'Kein Wort angegeben.', 'validation');
      const entries = [...content.vocabulary, ...this.data.ownVocab].map((v) => ({ ...v, inDictionary: !!this.data.userVocab[v.id] }));
      return R({ word: w, matches: lookupWord(w, entries).map((v) => ({ ...v, display: displayLemma(v) })) });
    }
    if (is('POST', 'reading', 'texts')) {
      const text = String(b.body ?? '').replace(/\r\n/g, '\n').trim();
      if (!text) fail(400, 'Der Text ist leer.', 'validation');
      if (text.length > 6000) fail(400, 'Der Text ist zu lang (max. 6000 Zeichen).', 'validation');
      const t = { id: newId(), title: String(b.title ?? '').trim().slice(0, 120) || text.slice(0, 40), body: text, createdAt: nowIso() };
      this.data.userTexts = [...(this.data.userTexts ?? []), t];
      return R({ ...t, analysis: null }, true);
    }
    if (is('GET', 'reading', 'texts', '*')) {
      const t = (this.data.userTexts ?? []).find((x) => x.id === p[2]) ?? fail(404, 'Text nicht gefunden.', 'not_found');
      return R({ ...t, analysis: t.analysis ?? null });
    }
    if (is('DELETE', 'reading', 'texts', '*')) {
      const before = (this.data.userTexts ?? []).length;
      this.data.userTexts = (this.data.userTexts ?? []).filter((x) => x.id !== p[2]);
      if (this.data.userTexts.length === before) fail(404, 'Text nicht gefunden.', 'not_found');
      return R({ ok: true }, true);
    }
    if (is('POST', 'reading', 'texts', '*', 'analyze') || is('POST', 'reading', 'explain')) aiOff();

    if (is('GET', 'norway')) {
      const completed = this.completed();
      return R({
        worlds: content.norway.map((w) => ({
          ...w,
          lessons: w.lessonIds
            .map((id) => lessonById.get(id))
            .filter((l): l is Lesson => !!l)
            .map((l) => ({ id: l.id, level: l.level, title: l.title, subtitle: l.subtitle, status: this.data.lessonProgress[l.id]?.status ?? (this.unlocked(l, completed) ? 'available' : 'locked') })),
        })),
        profession: null,
        professionPrompt: null,
      });
    }
    if (is('GET', 'lessons', '*')) {
      const l = lessonById.get(p[1] as string) ?? fail(404, 'Lektion nicht gefunden.', 'not_found');
      const ids = l.exercises.map((e) => e.id);
      const latest = this.latest(ids);
      const { exercises: _ex, ...rawRest } = l;
      void _ex;
      const rest = personalize(rawRest, this.learnerName());
      return R({
        ...rest,
        exerciseIds: ids,
        unlocked: this.unlocked(l),
        status: this.data.lessonProgress[l.id]?.status ?? null,
        accuracy: this.data.lessonProgress[l.id]?.accuracy ?? null,
        placed: Boolean(this.data.lessonProgress[l.id]?.placed),
        vocabulary: l.vocabularyIds.map((id) => seedVocab.get(id)).filter((v): v is VocabItem => !!v).map((v) => ({ ...vocabDto(v), display: displayLemma(v) })),
        exerciseStatus: ids.map((id) => ({ id, last: latest.get(id)?.result ?? null })),
        grammar: grammarList.filter((g) => l.grammarTopicIds.includes(g.id)).map((g) => ({ id: g.id, title: g.title })),
      });
    }

    // Sessions
    if (is('GET', 'free-practice')) {
      const counts = freePracticeCounts(this.planPort(), new Date());
      return R({ lessons: lessons.flatMap((l) => (counts[l.id] ? [{ id: l.id, level: l.level, title: l.title, counts: counts[l.id] }] : [])) });
    }
    if (is('POST', 'sessions')) {
      const free = parseFreeSelection(b.free);
      const minutes = num(b.minutes, 1, 240);
      const mode = (['mixed', 'reviews', 'lesson', 'grammar', 'practice', 'mistakes', 'free'].includes(String(b.mode)) ? b.mode : 'mixed') as Mode;
      return R(
        this.createSession({
          minutes,
          mode,
          ...(typeof b.lessonId === 'string' ? { lessonId: b.lessonId } : {}),
          ...(typeof b.grammarTopicId === 'string' ? { grammarTopicId: b.grammarTopicId } : {}),
          ...(typeof b.practiceId === 'string' ? { practiceId: b.practiceId } : {}),
          replace: Boolean(b.replace),
          ...(Array.isArray(b.focusCategories) ? { focusCategories: (b.focusCategories as ErrorCategory[]).filter((c) => c in ERROR_CATEGORY_LABELS).slice(0, 3) } : {}),
          ...(b.lessonScope === 'open' || b.lessonScope === 'all' ? { lessonScope: b.lessonScope } : {}),
          ...(b.skipIntro === true ? { skipIntro: true } : {}),
          ...(free ? { free } : {}),
        }),
        true,
      );
    }
    if (is('GET', 'sessions', 'active')) {
      // looking at a session only changes something when the lesson at the cursor is evaluated by it
      const s = this.activeSession();
      const evaluates = s ? this.viewEvaluates(s) : false;
      return R({ session: s ? this.view(s) : null }, evaluates);
    }
    if (is('GET', 'sessions', '*')) {
      const s = this.session(p[1] as string);
      const evaluates = this.viewEvaluates(s);
      return R(this.view(s), evaluates);
    }
    if (is('GET', 'sessions', '*', 'summary')) return R(this.summary(this.session(p[1] as string)));
    if (is('GET', 'sessions', '*', 'steps', '*')) {
      // Looking back at earlier steps (0.16.1) – read only
      const s = this.session(p[1] as string);
      const index = num(p[3], 0, 1000);
      if (index > s.cursor || index >= s.steps.length) fail(404, 'Diesen Schritt gibt es (noch) nicht.', 'not_found');
      return R(this.stepDetail(s, index));
    }
    if (p[0] === 'sessions' && p.length === 5 && p[2] === 'steps' && method === 'POST') {
      const s = this.session(p[1] as string);
      const index = num(p[3], 0, 1000);
      const action = p[4];
      if (action === 'card-back') {
        const step = s.steps[index];
        if (step && step.kind === 'exercise') {
          // 0.27.0: flashcard exercise turned over (as services/sessions.ts cardBackForStep)
          if (index !== s.cursor && !s.results[String(index)]) fail(409, 'Dieser Schritt ist nicht der aktuelle.', 'wrong_step');
          const ex = this.getExercise(step.exerciseId);
          if (ex.type !== 'flashcard') fail(400, 'Falscher Schritttyp.', 'wrong_kind');
          return R({ back: (ex.payload as { back: string }).back });
        }
        if (!step || step.kind !== 'review') fail(400, 'Falscher Schritttyp.', 'wrong_kind');
        // as on the server (cardBackForStep): only the current card or one already rated, not a later one
        if (index !== s.cursor && !s.results[String(index)]) fail(409, 'Dieser Schritt ist nicht der aktuelle.', 'wrong_step');
        return R(this.cardBack((step as Extract<PlanStep, { kind: 'review' }>).cardId, typeof b.typed === 'string' ? b.typed : null));
      }
      if (s.results[String(index)]) return R(this.view(s));
      if (action === 'answer') {
        const rid = reqId();
        if (this.data.attempts.some((a) => a.requestId === rid)) return R(this.view(s));
        const step = this.requireCurrent(s, index, 'exercise') as Extract<PlanStep, { kind: 'exercise' }>;
        const a = this.recordAttempt(step.exerciseId, b.answer, rid, s.id, Number(b.durationMs) || 0);
        s.results[String(index)] = { status: 'answered', attemptId: a.id, result: a.result, score: a.score };
        this.settleCheck(s, index);
        this.addTime(s, Number(b.durationMs));
        s.status = 'active';
        this.touch(s);
        return R(this.view(s), true);
      }
      if (action === 'reveal') {
        const step = this.requireCurrent(s, index, 'exercise') as Extract<PlanStep, { kind: 'exercise' }>;
        const a = this.reveal(step.exerciseId, reqId(), s.id);
        s.results[String(index)] = { status: 'revealed', attemptId: a.id, result: 'revealed', score: 0 };
        this.settleCheck(s, index);
        this.touch(s);
        return R(this.view(s), true);
      }
      if (action === 'review') {
        const step = this.requireCurrent(s, index, 'review') as Extract<PlanStep, { kind: 'review' }>;
        const rating = num(b.rating, 1, 4) as Rating;
        const ok = rating >= 2;
        if (step.block === 'retry') {
          // Practice round in the same session: the review schedule stays unchanged
          s.results[String(index)] = { status: 'reviewed', rating, result: ok ? 'correct' : 'incorrect', score: ok ? 1 : 0 };
        } else {
          const r = this.reviewCard(step.cardId, rating, reqId(), s.id);
          s.results[String(index)] = { status: 'reviewed', reviewId: r.id, rating: r.rating, scheduledDays: r.scheduledDays, result: ok ? 'correct' : 'incorrect', score: ok ? 1 : 0 };
          queueCardRepeat(s.steps, index, r.rating);
        }
        this.addTime(s, Number(b.durationMs));
        s.status = 'active';
        this.touch(s);
        return R(this.view(s), true);
      }
      if (action === 'swap') {
        if (index !== s.cursor) fail(409, 'Dieser Schritt ist nicht der aktuelle.', 'wrong_step');
        const step = s.steps[index];
        if (!step || step.kind === 'intro' || step.kind === 'lesson_complete') fail(400, 'Dieser Schritt kann nicht getauscht werden.');
        // 0.28.0: shared rules (domain/swap-core.ts) – same as services/sessions.ts swapStep
        const cand = (e: (typeof content.exercises)[number]): NoAudioCandidate => ({ id: e.id, type: e.type, payload: e.payload, lessonId: e.lessonId ?? null });
        const other = chooseSwap(s.steps, index, { noAudio: b.noAudio === true }, {
          plannerInput: () => this.plannerInput({ minutes: 5, ...(s.free ? { mode: 'free' as const, free: s.free } : { mode: 'mixed' as const }), exclude: new Set(s.steps.flatMap((x) => (x.kind === 'exercise' ? [x.exerciseId] : []))) }),
          exerciseInfo: (ids) => ids.map((id) => exerciseById.get(id)).filter((e): e is (typeof content.exercises)[number] => !!e).map(cand),
          lessonExercises: (lessonId) => content.exercises.filter((e) => e.lessonId === lessonId).map(cand),
        });
        if (other && step && step.kind === 'exercise') {
          s.steps[index] = { ...step, exerciseId: other };
          this.touch(s);
          return R(this.view(s), true);
        }
        s.results[String(index)] = { status: 'skipped' };
        this.settleCheck(s, index);
        this.touch(s);
        return R(this.view(s), true);
      }
    }
    if (is('POST', 'sessions', '*', 'advance')) {
      const s = this.session(p[1] as string);
      const from = num(b.from, 0, 10000);
      if (from !== s.cursor || s.status === 'completed') return R(this.view(s));
      const step = s.steps[from] ?? fail(400, 'Kein weiterer Schritt.');
      const res = s.results[String(from)];
      if (step.kind === 'intro') s.results[String(from)] = { status: 'done' };
      else if (step.kind === 'lesson_complete') {
        if (!res) s.results[String(from)] = { status: 'done', evaluation: this.evaluateLesson(step.lessonId) };
      } else if (!res) fail(409, 'Bitte beantworte zuerst die Aufgabe oder überspringe sie.', 'step_open');
      if (step.kind === 'intro' || step.kind === 'lesson_complete') this.addTime(s, Number(b.durationMs));
      s.cursor = from + 1;
      if (s.cursor >= s.steps.length) {
        s.status = 'completed';
        s.completedAt = nowIso();
      } else s.status = 'active';
      this.touch(s);
      return R(this.view(s), true);
    }
    if (is('POST', 'sessions', '*', 'pause') || is('POST', 'sessions', '*', 'resume')) {
      const s = this.session(p[1] as string);
      if (s.status === 'completed' || s.status === 'abandoned') fail(409, 'Diese Sitzung ist bereits beendet.', 'session_closed');
      s.status = p[2] === 'pause' ? 'paused' : 'active';
      this.touch(s);
      return R(this.view(s), true);
    }
    if (is('POST', 'sessions', '*', 'finish')) {
      const s = this.session(p[1] as string);
      if (s.status !== 'completed') {
        s.status = 'completed';
        s.completedAt = nowIso();
      }
      this.touch(s);
      return R(this.view(s), true);
    }
    if (is('POST', 'sessions', '*', 'shorten')) {
      const s = this.session(p[1] as string);
      const minutes = num(b.minutes, 1, 240);
      const typeOf = (id: string): ExerciseType | undefined => exerciseById.get(id)?.type;
      let budget = Math.max(0, minutes * 60 - s.activeSeconds);
      const head = s.steps.slice(0, s.cursor + 1);
      const kept: PlanStep[] = [];
      for (const st of s.steps.slice(s.cursor + 1)) {
        const c = estimateStepSeconds(st, typeOf);
        if (c <= budget) {
          kept.push(st);
          budget -= c;
        }
      }
      const all = [...head, ...kept];
      const lessonSteps = s.steps.filter((x) => x.kind === 'exercise' && x.block === 'new');
      s.steps = all.filter((st) => st.kind !== 'lesson_complete' || lessonSteps.every((x) => all.includes(x)));
      s.plannedMinutes = minutes;
      if (s.cursor >= s.steps.length) {
        s.status = 'completed';
        s.completedAt = nowIso();
      }
      this.touch(s);
      return R(this.view(s), true);
    }
    if (is('POST', 'sessions', '*', 'extend')) {
      const s = this.session(p[1] as string);
      if (s.status === 'abandoned') fail(409, 'Diese Sitzung ist bereits beendet.', 'session_closed');
      const minutes = num(b.minutes, 1, 240);
      const usedEx = new Set(s.steps.flatMap((x) => (x.kind === 'exercise' ? [x.exerciseId] : [])));
      const usedCards = new Set(s.steps.flatMap((x) => (x.kind === 'review' ? [x.cardId] : [])));
      const plan = planSession(this.plannerInput({ minutes, mode: s.mode === 'lesson' || s.mode === 'practice' || (s.mode === 'free' && !s.free) ? 'mixed' : s.mode, ...(s.free ? { free: s.free } : {}), exclude: usedEx, excludeCards: usedCards }));
      if (!plan.steps.length) fail(422, 'Es gibt gerade keine weiteren passenden Inhalte.', 'empty_plan');
      s.steps.push(...plan.steps);
      s.plannedMinutes += minutes;
      s.status = 'active';
      s.completedAt = null;
      this.touch(s);
      return R(this.view(s), true);
    }
    if (is('POST', 'attempts', '*', 'override')) return R({ attempt: this.attemptDto(this.override(p[1] as string, Boolean(b.correct))) }, true);
    if (is('POST', 'attempts', '*', 'ai-review')) return aiOff();

    // Vocabulary
    if (is('GET', 'vocabulary')) {
      const term = (q.get('q') ?? '').trim().toLowerCase();
      const scope = q.get('scope') === 'all' ? 'all' : 'mine';
      const topic = q.get('topic') ?? '';
      const all = [...content.vocabulary, ...this.data.ownVocab];
      const items = all
        .filter((v) => (scope === 'all' || this.data.userVocab[v.id]) && (!topic || v.topic === topic) && (!term || [v.lemma, v.meaningDe, v.forms.join(' ')].join(' ').toLowerCase().includes(term)))
        .sort((a, b2) => a.level.localeCompare(b2.level) || a.topic.localeCompare(b2.topic) || a.lemma.localeCompare(b2.lemma))
        .slice(0, 500)
        .map((v) => ({
          ...vocabDto(v),
          display: displayLemma(v),
          inDictionary: !!this.data.userVocab[v.id],
          userNote: this.data.userVocab[v.id]?.note ?? '',
          addedFrom: this.data.userVocab[v.id]?.addedFrom ?? null,
          cards: this.data.cards.filter((c) => c.vocabularyId === v.id).map((c) => ({ direction: c.direction, state: c.state, dueAt: c.due, reps: c.reps })),
        }));
      return R({ items: personalize(items, this.learnerName()), topics: [...new Set(all.map((v) => v.topic))].sort(), formsReady: formsReady(this.completed()) });
    }
    if (is('POST', 'vocabulary')) {
      const lemma = String(b.lemma ?? '').trim();
      const meaningDe = String(b.meaningDe ?? '').trim();
      const pos = String(b.pos ?? 'phrase') as VocabItem['pos'];
      if (!lemma || !meaningDe) fail(400, 'Bitte Wort und Bedeutung angeben.', 'validation');
      const dupes = [...content.vocabulary, ...this.data.ownVocab].filter((v) => v.lemma.toLowerCase() === lemma.toLowerCase() && v.pos === pos);
      const same = dupes.find((d) => d.meaningDe.toLowerCase().includes(meaningDe.toLowerCase()) || meaningDe.toLowerCase().includes(d.meaningDe.toLowerCase()));
      if (same && !b.force) {
        this.addVocab([same.id], 'user');
        return R({ status: 'existing', item: vocabDto(same) }, true);
      }
      if (dupes.length && !b.force) return R({ status: 'possible_duplicate', candidates: dupes.map(vocabDto) });
      const ex = b.example as { no: string; de: string } | null;
      const item = {
        id: `v.u.${newId().slice(0, 13)}`,
        lemma,
        pos,
        gender: (b.gender as VocabItem['gender']) ?? null,
        meaningDe,
        forms: Array.isArray(b.forms) ? (b.forms as string[]).slice(0, 6) : [],
        examples: ex && ex.no && ex.de ? [ex] : [],
        topic: 'Eigene Wörter',
        level: 'A1' as const,
        lessonId: null,
        source: 'user' as const,
      };
      this.data.ownVocab.push(item);
      this.addVocab([item.id], 'user');
      return R({ status: 'created', item: vocabDto(item) }, true);
    }
    if (is('POST', 'vocabulary', 'import')) {
      const parsed = parseVocabularyCsv(String(b.csv ?? ''), course().id);
      let created = 0;
      let existing = 0;
      for (const it of parsed.items) {
        const same = [...content.vocabulary, ...this.data.ownVocab].find((v) => sameWord(v, it));
        if (same) {
          this.addVocab([same.id], 'user');
          existing++;
          continue;
        }
        const item = { id: `v.u.${newId().slice(0, 13)}`, lemma: it.lemma, pos: it.pos, gender: it.gender, meaningDe: it.meaningDe, forms: it.forms, examples: it.example ? [it.example] : [], topic: 'Eigene Wörter', level: 'A1' as const, lessonId: null, source: 'user' as const };
        this.data.ownVocab.push(item);
        this.addVocab([item.id], 'user');
        const uv = this.data.userVocab[item.id];
        if (uv && it.note) uv.note = it.note;
        created++;
      }
      return R({ created, existing, errors: parsed.errors.slice(0, 20) }, created + existing > 0);
    }
    if (is('POST', 'vocabulary', '*', 'add')) {
      if (!this.getVocab(p[1] as string)) fail(404, 'Wort nicht gefunden.', 'not_found');
      return R({ created: this.addVocab([p[1] as string], 'manual') }, true);
    }
    if (is('PUT', 'vocabulary', '*', 'note')) {
      const uv = this.data.userVocab[p[1] as string] ?? fail(404, 'Wort ist nicht in deinem Wörterbuch.', 'not_found');
      uv.note = String(b.note ?? '').slice(0, 500);
      return R({ ok: true }, true);
    }
    if (is('DELETE', 'vocabulary', '*')) {
      const id = p[1] as string;
      this.data.cards = this.data.cards.filter((c) => c.vocabularyId !== id);
      delete this.data.userVocab[id];
      this.data.ownVocab = this.data.ownVocab.filter((v) => v.id !== id);
      return R({ ok: true }, true);
    }

    // Grammar
    if (is('GET', 'grammar')) {
      const completed = this.completed();
      const next = this.nextLesson();
      const bySkill = new Map<string, MasteryState>();
      for (const [k, m] of Object.entries(this.data.mastery)) {
        const s = k.split('|')[0] as string;
        const x = bySkill.get(s) ?? { weightedCorrect: 0, weightedTotal: 0, attempts: 0 };
        bySkill.set(s, { weightedCorrect: x.weightedCorrect + m.weightedCorrect, weightedTotal: x.weightedTotal + m.weightedTotal, attempts: x.attempts + m.attempts });
      }
      return R(
        grammarList.map((g) => ({
          id: g.id,
          level: g.level,
          order: g.order,
          title: g.title,
          category: g.category,
          skillId: g.skillId,
          unlockLessonId: g.unlockLessonId,
          rule: g.rule,
          explanation: g.explanation,
          contrast: g.contrast,
          examples: g.examples,
          commonErrors: g.commonErrors,
          exerciseIds: g.exercises.map((e) => e.id),
          unlocked: completed.has(g.unlockLessonId) || next?.id === g.unlockLessonId,
          unlockLessonTitle: lessonById.get(g.unlockLessonId)?.title ?? '',
          lessons: [...lessonById.values()].filter((l) => l.id === g.unlockLessonId || l.grammarTopicIds.includes(g.id)).map((l) => ({ id: l.id, title: l.title, level: l.level })),
          mastery: masteryLabel(bySkill.get(g.skillId) ?? null),
          aiExerciseCount: 0,
        })),
      );
    }

    // Error journal
    if (is('GET', 'errors')) {
      const status = q.get('status') ?? 'open';
      const counts = new Map<string, number>();
      for (const a of this.data.attempts) {
        const c = exerciseById.get(a.exerciseId)?.errorCategory;
        if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
      }
      return R(
        this.data.errors
          .filter((e) => status === 'all' || e.status === status)
          .sort((a, b2) => b2.createdAt.localeCompare(a.createdAt))
          .slice(0, 300)
          .map((e) => {
            const a = e.attemptId ? this.data.attempts.find((x) => x.id === e.attemptId) : undefined;
            const ex = a ? exerciseById.get(a.exerciseId) : undefined;
            return { ...e, exerciseId: ex?.id ?? null, instruction: ex?.instruction ?? null, relevantAttempts: counts.get(e.category) ?? 0 };
          }),
      );
    }
    if (is('PATCH', 'errors', '*')) {
      const e = this.data.errors.find((x) => x.id === p[1]) ?? fail(404, 'Eintrag nicht gefunden.', 'not_found');
      const st = String(b.status);
      if (!['open', 'resolved', 'dismissed'].includes(st)) fail(400, 'Ungültiger Status.', 'validation');
      e.status = st as ErrorEvent['status'];
      e.updatedAt = nowIso();
      return R({ ok: true }, true);
    }

    // Statistics, export, deletion
    if (is('GET', 'stats')) return R(this.statistics());
    if (is('GET', 'export')) return R(this.data);
    if (is('GET', 'vocabulary', 'export.csv')) {
      // a field that starts with = + - @ would run as a formula in Excel/LibreOffice: a leading apostrophe makes it text (as server/routes.ts, csvSafe)
      const esc = (s: string): string => `"${(/^[=+\-@\t\r\n]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
      const rows = Object.entries(this.data.userVocab)
        .map(([id, uv]) => ({ v: this.getVocab(id), uv }))
        .filter((x): x is { v: VocabItem; uv: { note: string; addedFrom: string; createdAt: string } } => !!x.v)
        .sort((a, b2) => a.v.lemma.localeCompare(b2.v.lemma));
      return R('﻿' + ['lemma;wortart;genus;bedeutung;formen;notiz', ...rows.map(({ v, uv }) => [v.lemma, v.pos, v.gender ?? '', v.meaningDe, v.forms.join(' | '), uv.note].map((x) => esc(String(x))).join(';'))].join('\n'));
    }
    if (is('POST', 'account', 'delete')) {
      if (!isDeleteWord(b.confirm)) fail(400, 'Bitte zur Bestätigung LÖSCHEN eingeben.', 'validation');
      const keep = { profile: this.data.profile, settings: this.data.settings };
      // everything of this course: the name shared with the other course goes too, otherwise the empty profile takes it over again
      if (b.scope === 'account') forgetName();
      this.data = { ...emptyData(), ...(b.scope === 'account' ? {} : keep) };
      return R({ ok: true }, true);
    }
    if (is('POST', 'account', 'change-password')) fail(400, 'Die HTML-Version hat kein Passwort – sie läuft nur in deinem Browser.');

    // AI with the person's own key: those requests go to local/ai.ts before they get here – this answers without a key
    if (is('GET', 'ai', 'status')) {
      const k = aiKeySettings();
      const u = aiUsage();
      return R({ configured: k !== null, mode: this.data.settings.aiMode, provider: k?.provider ?? 'none', free: false, monthSpentUsd: 0, monthlyBudgetUsd: 0, budgetReached: false, monthRequests: u.requests, monthInputTokens: u.inputTokens, monthOutputTokens: u.outputTokens, models: { main: k?.model ?? '–', light: k?.model ?? '–' }, pricesPerMTok: { main: { input: 0, output: 0 }, light: { input: 0, output: 0 } }, costIsEstimate: true });
    }
    if (is('GET', 'tutor', 'conversations') || is('GET', 'ai', 'exercises') || is('GET', 'ai', 'usage')) return R([]);
    if (p[0] === 'ai' || p[0] === 'tutor') return aiOff();
    if (is('GET', 'meta')) return R({ minuteOptions: MINUTE_OPTIONS, errorCategories: Object.keys(ERROR_CATEGORY_LABELS), contentVersion: CONTENT_VERSION });
    if (is('POST', 'auth', 'logout')) return R({ ok: true });
    return fail(404, 'Diese Schnittstelle gibt es nicht.', 'not_found');
  }
}

/**
 * Roughly checks learning data for format and required fields – used for what the app itself has stored (start, other tab).
 * A file somebody chose goes through `checkBackupFile`.
 */
export function validateBackup(x: unknown): LocalData {
  const d = x as Partial<LocalData>;
  if (!d || d.format !== BACKUP_FORMAT || d.version !== 1) throw new ApiError(400, 'Das ist keine Sicherungsdatei der HTML-Version.', 'bad_backup');
  for (const k of ['cards', 'reviews', 'sessions', 'attempts', 'errors', 'ownVocab'] as const) if (!Array.isArray(d[k])) throw new ApiError(400, `Sicherung unvollständig (${k}).`, 'bad_backup');
  // without these two nothing works (every page asks for them) – better the rescue page at the start than an empty one
  for (const k of ['profile', 'settings'] as const) if (!d[k] || typeof d[k] !== 'object' || Array.isArray(d[k])) throw new ApiError(400, `Sicherung unvollständig (${k}).`, 'bad_backup');
  const { archive: _archive, ...rest } = d as Partial<LocalData> & { archive?: unknown }; // only the saved form knows pieces (archive.ts)
  void _archive;
  return { ...emptyData(), ...rest } as LocalData;
}

/** What a backup contains – shown before it replaces the learning data. */
export interface BackupSummary {
  createdAt: string | null;
  lessons: number;
  cards: number;
  answers: number;
}
export const backupSummary = (d: LocalData): BackupSummary => ({
  // the newest entry: `createdAt` of the data is the day the learning began
  createdAt: [...d.attempts.map((a) => a.createdAt), ...d.reviews.map((r) => r.reviewedAt), ...d.sessions.map((s) => s.updatedAt)].reduce<string | null>((max, v) => (max === null || v > max ? v : max), null),
  lessons: Object.values(d.lessonProgress).filter((p) => p.status === 'completed').length,
  cards: d.cards.length,
  answers: d.attempts.length,
});

const BROKEN_BACKUP = 'Diese Sicherung ist beschädigt oder unvollständig. Dein Lernstand wurde nicht verändert.';

/**
 * Checks a backup file somebody chose before it replaces the learning data: the format, the type of every part
 * (backup-schema.ts) and – on a copy – whether the pages every start needs can be built from it. Throws an ApiError
 * (`bad_backup`) and leaves everything as it is otherwise.
 */
export function checkBackupFile(x: unknown): LocalData {
  const rough = validateBackup(x);
  const parsed = backupFileSchema.safeParse(rough);
  if (!parsed.success) {
    // where it is wrong: only the name of the part, nothing from the file itself
    const where = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? '')))].filter((k) => k in rough).slice(0, 3);
    throw new ApiError(400, BROKEN_BACKUP, 'bad_backup', where.length ? [`(${where.join(', ')})`] : []);
  }
  try {
    const trial = new LocalBackend(JSON.parse(JSON.stringify(rough)) as LocalData);
    for (const path of ['/api/me', '/api/dashboard', '/api/nav-counts', '/api/path', '/api/stats']) trial.handle('GET', path, undefined);
  } catch {
    throw new ApiError(400, BROKEN_BACKUP, 'bad_backup');
  }
  return rough;
}
