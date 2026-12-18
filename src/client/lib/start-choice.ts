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

let chosen: UiLang | null = null;
/** The language was just chosen on the start page: the app does not ask for it again in this start. */
export const setStartLang = (lang: UiLang): void => {
  chosen = lang;
};
export const startLang = (): UiLang | null => chosen;
