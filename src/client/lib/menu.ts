/**
 * Short menu for beginners (0.32.0): until five lessons are completed the menu only shows the most important areas,
 * the others are one tap away („Alle Bereiche anzeigen“). Nothing is locked – every address keeps working.
 */
import { course } from '../../course/current.ts';
export interface Counts {
  dueCards: number;
  openErrors: number;
  lessonsDone: number;
}

export const FULL_MENU_FROM = 5;
const KEY = `${course().storage.prefix}.menu.alles`;

/** Areas of the short menu (the settings are always there). */
export const BASIC_AREAS: readonly string[] = ['/', '/pfad', '/wortschatz', '/hoeren', '/sprechen', '/fortschritt'];

/** Last known counters: the menu does not jump when it is built again after a session. */
let last: Counts | null = null;
export const rememberCounts = (c: Counts): void => void (last = c);
export const lastCounts = (): Counts | null => last;

export const isBeginner = (c: Counts | null): boolean => c !== null && c.lessonsDone < FULL_MENU_FROM;

/** Is the entry visible in the short menu? The open page and a tutor that is set up always are. */
export function inShortMenu(to: string, opts: { active: boolean; aiConfigured: boolean }): boolean {
  return opts.active || BASIC_AREAS.includes(to) || (to === '/tutor' && opts.aiConfigured);
}

export function menuOpened(): boolean {
  try {
    return window.localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}
export function setMenuOpened(open: boolean): void {
  try {
    window.localStorage.setItem(KEY, open ? '1' : '0');
  } catch {
    /* without storage the choice only lasts until the next start */
  }
}
