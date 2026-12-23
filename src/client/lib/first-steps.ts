/**
 * State of the guide „first steps“ (1.9.0, pages/FirstSteps.tsx): it opens the first time the app is used and comes back each time
 * the app is opened until its last step is confirmed. Runs before a course is known – nothing here may call `course()`.
 */
import type { UiLang } from '../../course/types.ts';

export const STEP_IDS = ['welcome', 'install', 'course', 'about-you', 'practise', 'daily'] as const;
export type StepId = (typeof STEP_IDS)[number];
export interface FirstStepsState {
  /** step shown last; „done“ = finished, never again by itself */
  step: StepId | 'done';
  lang: UiLang | null;
}

const KEY = 'fordeg.firstSteps';

export function parseFirstSteps(raw: string | null): FirstStepsState | null {
  const [step, lang] = (raw ?? '').split(':');
  if (step !== 'done' && !(STEP_IDS as readonly string[]).includes(step ?? '')) return null;
  return { step: step as StepId | 'done', lang: lang === 'en' || lang === 'no' || lang === 'de' ? lang : null };
}
export function readFirstSteps(): FirstStepsState | null {
  try {
    return parseFirstSteps(window.localStorage.getItem(KEY));
  } catch {
    return null;
  }
}
export function saveFirstSteps(step: StepId | 'done', lang: UiLang): void {
  try {
    window.localStorage.setItem(KEY, `${step}:${lang}`);
  } catch {
    /* without storage the guide simply comes again */
  }
}
/** The language chosen on the start page counts for the guide, too. */
export function keepFirstStepsLang(lang: UiLang): void {
  const s = readFirstSteps();
  if (s) saveFirstSteps(s.step, lang);
}

/** Never seen: only for people who are new here (no course yet). Once started: until it is finished. */
export const firstStepsDue = (state: FirstStepsState | null, courseKnown: boolean): boolean => (state ? state.step !== 'done' : !courseKnown);

/** Steps for this device, and where to go on: the step shown last or, if it no longer applies (app installed by now), the one after it. */
export const stepsFor = (canInstall: boolean): StepId[] => STEP_IDS.filter((s) => s !== 'install' || canInstall);
export function resumeAt(steps: StepId[], last: FirstStepsState['step'] | undefined): number {
  if (!last || last === 'done') return 0;
  const i = steps.findIndex((s) => STEP_IDS.indexOf(s) >= STEP_IDS.indexOf(last));
  return Math.max(0, i);
}
