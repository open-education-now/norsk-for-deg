/**
 * Keeping the learning progress safe (0.25.0) – HTML version and phone app store everything only in the browser.
 * Safari may delete website data that was not used for a while (7-day limit for script storage); an app on the home
 * screen is much safer. Hence: a notice to add the app to the home screen while it runs in a browser tab, and a
 * reminder to download a backup regularly.
 */
import { course } from '../../course/current.ts';

const LAST_BACKUP_KEY = `${course().storage.prefix}.lastBackup`;
const SNOOZE_KEY = `${course().storage.prefix}.safetySnooze`;
export const BACKUP_INTERVAL_DAYS = 14;
const SNOOZE_DAYS = 3;
const DAY = 24 * 60 * 60 * 1000;

function read(key: string): number | null {
  try {
    const v = Number(window.localStorage.getItem(key));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

function write(key: string, value: number): void {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    /* without storage the reminder simply comes again */
  }
}

/** Remember that a backup was downloaded (settings and reminder). */
export function markBackup(now = Date.now()): void {
  write(LAST_BACKUP_KEY, now);
}

export function lastBackup(): number | null {
  return read(LAST_BACKUP_KEY);
}

/** „Später“: hide the notices for a few days. */
export function snoozeSafety(now = Date.now()): void {
  write(SNOOZE_KEY, now);
}

export function safetySnoozed(now = Date.now()): boolean {
  const s = read(SNOOZE_KEY);
  return s !== null && now - s < SNOOZE_DAYS * DAY;
}

/** Days since the last backup (null = never). */
export function daysSince(ts: number | null, now = Date.now()): number | null {
  return ts === null ? null : Math.floor((now - ts) / DAY);
}

/** Backup due: there is progress and never a backup or the last one is at least two weeks old. */
export function backupDue(hasProgress: boolean, last: number | null, now = Date.now()): boolean {
  if (!hasProgress) return false;
  const d = daysSince(last, now);
  return d === null || d >= BACKUP_INTERVAL_DAYS;
}

/** Started from the home screen (installed web app)? */
export function isStandalone(): boolean {
  try {
    return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  } catch {
    return false;
  }
}

/** Phone or tablet (touch, small or Apple mobile) – the home-screen notice only makes sense there. */
export function isMobileDevice(): boolean {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

export function isAppleDevice(): boolean {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}
