/**
 * Swapping a session step (LP-03, 0.27.0 „Kann ich gerade nicht anhören“) – shared by the server and the HTML
 * version/phone app (0.28.0, before two copies). Returns the new exercise for the step or null (= skip, stays open).
 */
import { needsListening, noAudioReplacement, type NoAudioCandidate } from './no-audio.ts';
import { exercisePriority, type PlannerInput, type PlanStep } from './planner.ts';

export interface SwapSource {
  /** planner input for a short mixed session without the exercises already in the session */
  plannerInput(): PlannerInput;
  /** type/payload/lesson of exercises (unknown ids are left out) */
  exerciseInfo(ids: string[]): NoAudioCandidate[];
  /** exercises of a lesson in content order */
  lessonExercises(lessonId: string): NoAudioCandidate[];
}

export function chooseSwap(steps: PlanStep[], index: number, opts: { noAudio?: boolean }, src: SwapSource): string | null {
  const step = steps[index];
  if (!step || step.kind !== 'exercise') return null;
  const used = new Set(steps.flatMap((x) => (x.kind === 'exercise' ? [x.exerciseId] : [])));
  let input: PlannerInput | null = null;
  const plan = (): PlannerInput => (input ??= src.plannerInput());
  const ranked = (pool: PlannerInput['grammarPool']): string[] => [...pool].sort((a, b) => exercisePriority(b, plan()) - exercisePriority(a, plan())).map((c) => c.id);

  if (opts.noAudio) {
    const cur = src.exerciseInfo([step.exerciseId])[0];
    if (cur && needsListening(cur)) {
      const sameLesson = cur.lessonId ? src.lessonExercises(cur.lessonId) : [];
      // beginners without a completed lesson: exercises of the current lesson come last
      const ids = [...ranked([...plan().applicationPool, ...plan().grammarPool]), ...(plan().nextLesson?.pendingExerciseIds ?? [])];
      const byId = new Map(src.exerciseInfo(ids).map((c) => [c.id, c]));
      const pools = ids.map((x) => byId.get(x)).filter((c): c is NoAudioCandidate => !!c);
      const other = noAudioReplacement(cur, sameLesson, pools, used);
      if (other) return other;
    }
  }
  if (step.block === 'grammar' || step.block === 'application') {
    return ranked(step.block === 'grammar' ? plan().grammarPool : plan().applicationPool)[0] ?? null;
  }
  return null;
}
