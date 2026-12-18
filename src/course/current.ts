/**
 * The course of this start. It is chosen before anything else is loaded (client/main.ts, tests: course/use-*.ts); the other
 * modules read it when they are loaded. Switching the course restarts the app.
 */
import type { UiLang, Course, CourseId } from './types.ts';

let current: Course | null = null;

export function setCourse(c: Course): void {
  if (current && current.id !== c.id) throw new Error('Course cannot change while the app is running');
  current = c;
}
export function course(): Course {
  if (!current) throw new Error('No course chosen – import course/use-norwegian.ts or course/use-german.ts first');
  return current;
}

export const COURSE_KEY = 'fordeg.course';
export const isCourseId = (v: unknown): v is CourseId => v === 'no' || v === 'de';

/**
 * Language of the server when a request does not name one (PC version, 1.1.0). „Norsk for Deg“ on the PC has always
 * explained in German – accounts from before keep that; the German course starts in English like the app.
 */
export function defaultUiLang(): UiLang {
  return course().id === 'no' ? 'de' : course().uiLangs[0]!;
}
