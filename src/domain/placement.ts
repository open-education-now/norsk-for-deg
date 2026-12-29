/**
 * Placement test (DID-05) – pure logic without I/O, used by the server and the HTML version.
 *
 * Flow: level by level (A0 → C1) 5 exercises each: grammar/vocabulary from the lessons,
 * plus – if available – a reading exercise (with the lesson's reading text) and a listening exercise
 * (with listening text, situation and speakers). Each exercise thus contains everything needed to answer.
 * All 5 correct: next level. 3 or 4 correct is too close to decide (1.11.0): five more exercises of the same level follow, and
 * 8 of 10 are needed. Fewer: the test ends. Somebody who knows 60–70 % of a level now passes it in about 19–41 % of the
 * cases instead of 34–53 %; somebody who knows 85 % passes as often as before (83 %).
 * Listening exercises may be skipped (e.g. without a Norwegian voice). 0.21.0: a suitable exercise of the same level
 * without listening takes their place (reading or grammar/vocabulary); only if there is none left, they do not count.
 * The result is the highest level passed. Deliberately no solutions during the test.
 */
import type { Exercise } from './exercise-schema.ts';
import { grade, isCorrect, publicView, type PublicExercise } from './grading.ts';
import { wholeReading } from './reading.ts';
import { seededPermutation } from './text.ts';

export const PLACEMENT_LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'] as const;
/** Exercise types that are graded automatically and unambiguously (no free translation). */
export const PLACEMENT_TYPES: ReadonlySet<string> = new Set(['multiple_choice', 'cloze', 'word_order', 'error_detection']);
export const ITEMS_PER_LEVEL = 5;
export const PASS_SHARE = 0.8;
/** From this share on (and below 100 %) the first round of a level is too close to decide. */
export const CLOSE_SHARE = 0.6;

/** Additional information shown with the exercise. */
export type PlacementContext =
  | { kind: 'reading'; title: string; text: string }
  | { kind: 'listening'; title: string; situation: string; speakers: string[] };

/** Everything from which the test takes exercises and their additional information. */
export interface PlacementSources {
  exercises: Exercise[];
  /** Reading text per lesson (without translation). */
  readings: Map<string, { title: string; text: string }>;
  /** Listening dialogue per practice set: title, situation, speakers in order of their first appearance. */
  listening: Map<string, { title: string; situation: string; speakers: string[] }>;
}

export function buildPlacementSources(
  exercises: Exercise[],
  lessons: { id: string; reading?: Parameters<typeof wholeReading>[0] | null }[],
  listening: { id: string; title: string; situation: string; lines: { speaker: string }[] }[],
): PlacementSources {
  return {
    exercises,
    readings: new Map(lessons.filter((l) => l.reading).map((l) => [l.id, wholeReading(l.reading!)])),
    listening: new Map(listening.map((l) => [l.id, { title: l.title, situation: l.situation, speakers: [...new Set(l.lines.map((x) => x.speaker))] }])),
  };
}

type Kind = 'core' | 'reading' | 'listening';

/** Kind of exercise in the test, or null if it is not suitable (missing information, type, source). */
function kindOf(e: Exercise, src: PlacementSources): Kind | null {
  if (!PLACEMENT_TYPES.has(e.type)) return null;
  if (e.area === 'reading') return e.lessonId && src.readings.has(e.lessonId) ? 'reading' : null;
  if (e.area === 'listening') {
    const listen = (e.payload as { listen?: unknown }).listen;
    return e.type === 'multiple_choice' && typeof listen === 'string' && listen && e.practiceId && src.listening.has(e.practiceId) ? 'listening' : null;
  }
  return e.lessonId ? 'core' : null;
}

export function placementContext(e: Exercise, src: PlacementSources): PlacementContext | null {
  const kind = kindOf(e, src);
  if (kind === 'reading') return { kind, ...src.readings.get(e.lessonId as string)! };
  if (kind === 'listening') return { kind, ...src.listening.get(e.practiceId as string)! };
  return null;
}

/** Sentinel for „I can't listen right now“. */
const SKIPPED = { skipped: true } as const;
const isSkipped = (v: unknown): boolean => typeof v === 'object' && v !== null && (v as { skipped?: unknown }).skipped === true && Object.keys(v).length === 1;

export interface PlacementBlock {
  level: string;
  exerciseIds: string[];
  answers: Record<string, unknown>;
  correct?: number;
  /** Number of graded exercises (without skipped listening exercises). */
  counted?: number;
  passed?: boolean;
  /** Second round added because the first one was too close (1.11.0). */
  extended?: boolean;
}

export interface PlacementState {
  seed: string;
  blocks: PlacementBlock[];
  done: boolean;
  /** Highest level passed or null (start at A0). */
  resultLevel: string | null;
}

function shuffle<T>(items: T[], seed: string): T[] {
  return seededPermutation(items.length, seed).map((i) => items[i] as T);
}

/**
 * Chooses the exercises of a level: at most one reading and one listening exercise (at the end),
 * the rest grammar/vocabulary – from different lessons where possible.
 */
export function pickPlacementItems(src: PlacementSources, level: string, seed: string, count = ITEMS_PER_LEVEL): string[] {
  const groups = new Map<string, Exercise[]>();
  const reading: Exercise[] = [];
  const listening: Exercise[] = [];
  for (const e of src.exercises) {
    if (e.level !== level) continue;
    const kind = kindOf(e, src);
    if (kind === 'reading') reading.push(e);
    else if (kind === 'listening') listening.push(e);
    else if (kind === 'core') {
      const g = groups.get(e.lessonId as string) ?? [];
      g.push(e);
      groups.set(e.lessonId as string, g);
    }
  }
  const extras = [shuffle(reading, `${seed}:${level}:r`)[0], shuffle(listening, `${seed}:${level}:h`)[0]].filter((e): e is Exercise => !!e).slice(0, Math.max(0, count - 1));
  const coreCount = count - extras.length;
  const lessonOrder = shuffle([...groups.keys()].sort(), `${seed}:${level}`);
  const pools = lessonOrder.map((id) => shuffle(groups.get(id) ?? [], `${seed}:${id}`));
  const picked: string[] = [];
  for (let round = 0; picked.length < coreCount && pools.some((p) => p.length > round); round++) {
    for (const pool of pools) {
      const e = pool[round];
      if (e && picked.length < coreCount) picked.push(e.id);
    }
  }
  return [...picked, ...extras.map((e) => e.id)];
}

/**
 * Replacement for a skipped listening exercise (0.21.0): an exercise of the same level without listening that is not
 * in the test yet – a reading exercise if the block has none, otherwise grammar/vocabulary, preferably from a lesson
 * that is not in the block yet. Deterministic per test (seed). null = nothing left.
 */
export function replacementFor(state: PlacementState, src: PlacementSources, level: string, skippedId: string): string | null {
  const used = new Set(state.blocks.flatMap((b) => b.exerciseIds));
  const byId = new Map(src.exercises.map((e) => [e.id, e]));
  const block = state.blocks[state.blocks.length - 1];
  const blockLessons = new Set((block?.exerciseIds ?? []).map((id) => byId.get(id)?.lessonId).filter(Boolean));
  const hasReading = (block?.exerciseIds ?? []).some((id) => byId.get(id)?.area === 'reading');
  const candidates = src.exercises.filter((e) => e.level === level && !used.has(e.id) && (kindOf(e, src) === 'core' || kindOf(e, src) === 'reading'));
  if (candidates.length === 0) return null;
  const rank = (e: Exercise): number => (kindOf(e, src) === 'reading' ? (hasReading ? 2 : 0) : blockLessons.has(e.lessonId) ? 1 : 0);
  const mixed = shuffle(candidates, `${state.seed}:${level}:ersatz:${skippedId}`);
  return [...mixed].sort((a, b) => rank(a) - rank(b))[0]!.id;
}

/** Second round of a level: grammar/vocabulary exercises that were not in the test yet, one per lesson as long as possible. */
export function moreItems(state: PlacementState, src: PlacementSources, level: string, count = ITEMS_PER_LEVEL): string[] {
  const used = new Set(state.blocks.flatMap((b) => b.exerciseIds));
  const mixed = shuffle(src.exercises.filter((e) => e.level === level && !used.has(e.id) && kindOf(e, src) === 'core'), `${state.seed}:${level}:mehr`);
  const perLesson = new Map<string, number>();
  const round = new Map(mixed.map((e) => {
    const n = perLesson.get(e.lessonId as string) ?? 0;
    perLesson.set(e.lessonId as string, n + 1);
    return [e.id, n] as const;
  }));
  return [...mixed].sort((a, b) => round.get(a.id)! - round.get(b.id)!).slice(0, count).map((e) => e.id);
}

export function startPlacement(src: PlacementSources, seed: string): PlacementState {
  for (const level of PLACEMENT_LEVELS) {
    const ids = pickPlacementItems(src, level, seed);
    if (ids.length) return { seed, blocks: [{ level, exerciseIds: ids, answers: {} }], done: false, resultLevel: null };
  }
  return { seed, blocks: [], done: true, resultLevel: null };
}

function highestPassed(blocks: PlacementBlock[]): string | null {
  let result: string | null = null;
  for (const b of blocks) {
    if (!b.passed) break;
    result = b.level;
  }
  return result;
}

/**
 * Saves an answer (or „skipped“ – only for listening exercises). When the block is complete,
 * it is graded and – if passed – the next block is appended.
 * Unknown or already answered exercises change nothing.
 */
export function answerPlacement(state: PlacementState, src: PlacementSources, exerciseId: string, answer: unknown, opts: { skipped?: boolean } = {}): PlacementState {
  if (state.done) return state;
  const block = state.blocks[state.blocks.length - 1];
  if (!block || !block.exerciseIds.includes(exerciseId) || exerciseId in block.answers) return state;
  const byId = new Map(src.exercises.map((e) => [e.id, e]));
  const ex = byId.get(exerciseId);
  const skip = Boolean(opts.skipped) && ex?.area === 'listening';
  if (skip) {
    // 0.21.0: a suitable exercise without listening takes the place of the skipped one (same position in the block)
    const other = replacementFor(state, src, block.level, exerciseId);
    if (other) {
      const exerciseIds = block.exerciseIds.map((id) => (id === exerciseId ? other : id));
      return { ...state, blocks: [...state.blocks.slice(0, -1), { ...block, exerciseIds }] };
    }
  }
  const answers = { ...block.answers, [exerciseId]: skip ? SKIPPED : (answer ?? null) };
  const blocks = [...state.blocks.slice(0, -1), { ...block, answers }];
  if (Object.keys(answers).length < block.exerciseIds.length) return { ...state, blocks };

  let correct = 0;
  let counted = 0;
  for (const id of block.exerciseIds) {
    const e = byId.get(id);
    if (!e || isSkipped(answers[id])) continue;
    counted++;
    try {
      if (isCorrect(grade(e, answers[id]).result)) correct++;
    } catch {
      // an answer in the wrong format counts as wrong
    }
  }
  const close = correct < counted && correct >= CLOSE_SHARE * counted;
  if (close && !block.extended) {
    const more = moreItems(state, src, block.level);
    if (more.length === ITEMS_PER_LEVEL) {
      blocks[blocks.length - 1] = { ...block, answers, exerciseIds: [...block.exerciseIds, ...more], extended: true };
      return { ...state, blocks };
    }
  }
  const passed = counted > 0 && correct >= Math.ceil(PASS_SHARE * counted);
  blocks[blocks.length - 1] = { ...block, answers, correct, counted, passed };

  if (passed) {
    const nextLevel = PLACEMENT_LEVELS[PLACEMENT_LEVELS.indexOf(block.level as (typeof PLACEMENT_LEVELS)[number]) + 1];
    const ids = nextLevel ? pickPlacementItems(src, nextLevel, state.seed) : [];
    if (nextLevel && ids.length) return { ...state, blocks: [...blocks, { level: nextLevel, exerciseIds: ids, answers: {} }] };
  }
  return { ...state, blocks, done: true, resultLevel: highestPassed(blocks) };
}

export interface PlacementView {
  done: boolean;
  resultLevel: string | null;
  level: string | null;
  /** Number of the current exercise in the level (1-based) and the count in the level. */
  position: number;
  total: number;
  /** Exercises answered so far in total. */
  answeredTotal: number;
  /** Second round of a level because the first one was close (1.11.0). */
  extended: boolean;
  current: PublicExercise | null;
  /** Reading text or listening situation for the current exercise. */
  context: PlacementContext | null;
  /** May the current exercise be skipped (listening exercise)? */
  canSkip: boolean;
  blocks: { level: string; correct: number | null; total: number; skipped: number; passed: boolean | null }[];
}

/** View for the client – without solutions. */
export function placementView(state: PlacementState, src: PlacementSources): PlacementView {
  const byId = new Map(src.exercises.map((e) => [e.id, e]));
  const block = state.blocks[state.blocks.length - 1];
  const nextId = !state.done && block ? block.exerciseIds.find((id) => !(id in block.answers)) : undefined;
  const ex = nextId ? byId.get(nextId) : undefined;
  return {
    done: state.done,
    resultLevel: state.resultLevel,
    level: block?.level ?? null,
    position: block ? Object.keys(block.answers).length + 1 : 0,
    total: block?.exerciseIds.length ?? 0,
    answeredTotal: state.blocks.reduce((n, b) => n + Object.keys(b.answers).length, 0),
    extended: Boolean(block?.extended),
    current: ex ? publicView(ex) : null,
    context: ex ? placementContext(ex, src) : null,
    canSkip: ex?.area === 'listening',
    blocks: state.blocks.map((b) => {
      const skipped = Object.values(b.answers).filter(isSkipped).length;
      return { level: b.level, correct: b.correct ?? null, total: b.counted ?? b.exerciseIds.length - skipped, skipped, passed: b.passed ?? null };
    }),
  };
}

/** Lessons that are skipped with this result (the level and all below it). */
export function lessonsToPlace(lessons: { id: string; level: string }[], resultLevel: string | null): string[] {
  if (!resultLevel) return [];
  const max = PLACEMENT_LEVELS.indexOf(resultLevel as (typeof PLACEMENT_LEVELS)[number]);
  if (max < 0) return [];
  return lessons.filter((l) => {
    const i = PLACEMENT_LEVELS.indexOf(l.level as (typeof PLACEMENT_LEVELS)[number]);
    return i >= 0 && i <= max;
  }).map((l) => l.id);
}
