/**
 * Learning reminders (0.31.0). Findings on push notifications: docs/PUSH-NOTIFICATIONS.md. In short: real push messages
 * always need a server that sends them – this app deliberately has none. What works without a server:
 * 1. A repeating calendar entry (.ics) with an alarm – the calendar of the phone or PC reminds, also when the app is closed.
 * 2. Installed app in Chrome/Edge (Android, PC): „periodic background sync“ – the browser wakes the app about once a day
 *    and the service worker shows a notice if nothing was practised yet. The browser decides on the exact time.
 */
import { course } from '../../course/current.ts';
import { saveReminderState } from '../local/storage.ts';

export interface Reminder {
  /** HH:MM */
  time: string;
  /** 1 = Monday … 7 = Sunday */
  days: number[];
}
export const DEFAULT_REMINDER: Reminder = { time: '19:00', days: [1, 2, 3, 4, 5, 6, 7] };

const KEY = 'norsk.erinnerung';
const BYDAY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

export function loadReminder(): Reminder {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as Partial<Reminder> | null;
    if (v && /^([01]\d|2[0-3]):[0-5]\d$/.test(v.time ?? '') && Array.isArray(v.days)) {
      const days = [...new Set(v.days.filter((d) => Number.isInteger(d) && d >= 1 && d <= 7))].sort();
      if (days.length) return { time: v.time as string, days };
    }
  } catch {
    /* unreadable: default */
  }
  return DEFAULT_REMINDER;
}
export function saveReminder(r: Reminder): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(r));
  } catch {
    /* only for this view */
  }
}

const pad = (n: number): string => String(n).padStart(2, '0');
const stamp = (d: Date): string => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
/** Special characters of the calendar format. */
const escapeText = (s: string): string => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');

/**
 * Calendar file with a weekly repeating entry of 10 minutes and an alarm at the start. Times without a time zone =
 * „at 19:00 wherever the phone is“. The fixed UID makes calendars replace the entry when it is added again.
 */
export function reminderCalendar(r: Reminder, text: { title: string; note: string }, now = new Date()): string {
  const [h = 19, m = 0] = r.time.split(':').map(Number);
  // first chosen day whose time is still to come
  const first = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
  while (first <= now || !r.days.includes(first.getDay() || 7)) first.setDate(first.getDate() + 1);
  const end = new Date(first.getTime() + 10 * 60_000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${course().product}//Lernerinnerung//DE`,
    'BEGIN:VEVENT',
    `UID:lernerinnerung@${course().id === 'de' ? 'deutsch-fuer-dich' : 'norsk-for-deg'}`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART:${stamp(first)}`,
    `DTEND:${stamp(end)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${[...r.days].sort().map((d) => BYDAY[d - 1]).join(',')}`,
    `SUMMARY:${escapeText(text.title)}`,
    `DESCRIPTION:${escapeText(text.note)}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(text.title)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

// ───────────── Notice from the installed app ─────────────

interface PeriodicSync {
  register(tag: string, options: { minInterval: number }): Promise<void>;
  unregister(tag: string): Promise<void>;
  getTags(): Promise<string[]>;
}
export const SYNC_TAG = 'norsk-erinnerung';
const TWELVE_HOURS = 12 * 3600 * 1000;

async function periodicSync(): Promise<PeriodicSync | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || document.documentElement.dataset.app !== 'mobile') return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return (reg as unknown as { periodicSync?: PeriodicSync } | undefined)?.periodicSync ?? null;
}
/** Can this device show notices from the app? (Chrome/Edge; not on iPhone/iPad, not in Firefox) */
export async function appNoticeSupported(): Promise<boolean> {
  return typeof Notification !== 'undefined' && (await periodicSync()) !== null;
}
export async function appNoticeActive(): Promise<boolean> {
  const p = await periodicSync();
  return Boolean(p && typeof Notification !== 'undefined' && Notification.permission === 'granted' && (await p.getTags()).includes(SYNC_TAG));
}

export type NoticeResult = 'on' | 'denied' | 'not_installed';
/** Asks for permission and registers the daily check; only call it after a tap. */
export async function enableAppNotice(texts: { title: string; body: string }): Promise<NoticeResult> {
  const p = await periodicSync();
  if (!p) return 'not_installed';
  if ((await Notification.requestPermission()) !== 'granted') return 'denied';
  try {
    await p.register(SYNC_TAG, { minInterval: TWELVE_HOURS });
  } catch {
    // Chrome only allows this for installed apps that are used regularly
    return 'not_installed';
  }
  // the service worker cannot read localStorage – texts and switch go into IndexedDB
  await saveReminderState({ on: true, ...texts });
  return 'on';
}
export async function disableAppNotice(): Promise<void> {
  await (await periodicSync())?.unregister(SYNC_TAG);
  await saveReminderState({ on: false, title: '', body: '' });
}
