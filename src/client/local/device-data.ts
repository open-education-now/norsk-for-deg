/**
 * „Alles von diesem Kurs auf diesem Gerät löschen“ (phone app, review 2026-12-29, sec-client-5): what a course keeps on the
 * device besides its learning data – display choices in localStorage/sessionStorage and the switch of the app's reminder.
 *
 * Deliberately a list of names and not „everything that starts with the prefix“: for historical reasons the settings shared
 * by BOTH courses are called `norsk.…` as well (voice, microphone, reduced motion, the AI key), so a prefix match in the
 * Norwegian course would take them along. `tests/unit/review-client-tools.test.ts` checks that every entry the client stores under
 * `course().storage.prefix` is in one of the two lists.
 *
 * Not removed here: the other course, the shared settings, the stored recordings (one cache of the service worker for both
 * courses, nothing personal in it).
 */
import { course } from '../../course/current.ts';
import { forgetReminderState } from './storage.ts';

/** Entries of one course: `<prefix>.<name>` and everything below it (`<prefix>.<name>.<account or year>`). */
export const COURSE_ENTRIES: readonly string[] = ['sections', 'radio', 'reviewNotice', 'julekalender', 'uebersicht', 'lastBackup', 'safetySnooze', 'menu.alles', 'deviceVoice', 'kultur.offen', 'norskprove'];
/** Stored under the prefix as well, but kept: the interface language chosen at the first start – otherwise the app would restart in a language the person may not read. */
export const KEPT_ENTRIES: readonly string[] = ['defaultLang', 'langChosen'];

/** Which of `keys` belong to the course with this prefix (pure, for the test). */
export function courseEntryKeys(prefix: string, keys: readonly string[]): string[] {
  const names = COURSE_ENTRIES.map((n) => `${prefix}.${n}`);
  return keys.filter((k) => names.some((n) => k === n || k.startsWith(`${n}.`)));
}

type Store = Pick<Storage, 'length' | 'key' | 'removeItem'>;

/** Removes the entries of the current course from one storage; returns how many. Never throws (private mode, blocked storage). */
export function clearCourseEntries(store: Store): number {
  try {
    const keys = Array.from({ length: store.length }, (_, i) => store.key(i)).filter((k): k is string => k !== null);
    const mine = courseEntryKeys(course().storage.prefix, keys);
    for (const k of mine) store.removeItem(k);
    return mine.length;
  } catch {
    return 0;
  }
}

/** Everything of this course on the device besides the learning data (those are emptied by `/api/account/delete`). */
export async function forgetCourseOnDevice(): Promise<void> {
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    try {
      clearCourseEntries(window[name]);
    } catch {
      /* storage not available */
    }
  }
  // the reminder of the installed app must not go on with the texts of a course that was deleted
  await forgetReminderState().catch(() => undefined);
}
