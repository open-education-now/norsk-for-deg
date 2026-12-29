/**
 * First start (1.3.0): the language spoken and the course chosen on the start page (pages/Start.tsx). No course is set yet when the
 * page is shown – nothing here may call `course()`.
 */
import type { CourseId, UiLang } from '../../course/types.ts';

/** Courses that are explained in a language, the first one on top (checked against the courses in tests/unit/start-page*.test.ts). */
export const COURSES_IN: Record<UiLang, CourseId[]> = { en: ['de', 'no'], no: ['de'], de: ['no'] };
/** Number of lessons shown on the cards (also checked there). */
export const LESSONS: Record<CourseId, number> = { de: 50, no: 46 };

/** First language of the device that the app speaks, otherwise English. */
export function deviceLang(languages: readonly string[]): UiLang {
  for (const l of languages) {
    const code = l.toLowerCase().split('-')[0];
    if (code === 'nb' || code === 'nn' || code === 'no') return 'no';
    if (code === 'de' || code === 'en') return code;
  }
  return 'en';
}

/**
 * Passed on over a restart of the app (sessionStorage, read once by client/main.tsx): „course“ = the course was switched in the menu –
 * then only the language is open; a language = chosen on the start page together with the other course; „page“ = the app only loads
 * another page (privacy notice, new version).
 */
const PASS_ON = 'fordeg.passOn';
export function passOn(value: UiLang | 'course' | 'page'): void {
  try {
    window.sessionStorage.setItem(PASS_ON, value);
  } catch {
    /* then the start page comes again */
  }
}
let restarted = false;
/** The app restarted itself – no opening (opening.ts). */
export const isRestart = (): boolean => restarted;
let switched = false;
/** The course was just switched in the menu. */
export const isSwitched = (): boolean => switched;
let courseGiven = false;
/** The course is already decided for this start (menu or address) – the start page does not ask for it again. */
export const isCourseGiven = (): boolean => courseGiven;
export function readPassedOn(): void {
  let value: string | null = null;
  try {
    value = window.sessionStorage.getItem(PASS_ON);
    window.sessionStorage.removeItem(PASS_ON);
  } catch {
    /* nothing passed on */
  }
  restarted = value !== null;
  switched = value === 'course';
  courseGiven = switched || new URL(window.location.href).searchParams.has('kurs');
  if (value === 'en' || value === 'no' || value === 'de') setStartLang(value);
}

/** Time in the background after which returning to the app counts as a new start (0.22.1). */
export const RESUME_AS_START_MS = 10_000;
/**
 * Does coming back from the background count as a new start (language page and welcome flow again while the welcome flow is open)?
 * Never in the middle of a study session: whoever looks something up in another app comes back to the same exercise.
 */
export const resumeIsStart = (hiddenMs: number, path: string): boolean => hiddenMs >= RESUME_AS_START_MS && !path.startsWith('/sitzung/');

let chosen: UiLang | null = null;
/** The language was just chosen on the start page: the app does not ask for it again in this start. */
export const setStartLang = (lang: UiLang): void => {
  chosen = lang;
};
export const startLang = (): UiLang | null => chosen;
