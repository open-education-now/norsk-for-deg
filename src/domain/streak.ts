/**
 * Daily goal and streak – pure calculation from real activity data (without I/O),
 * used by the server and the HTML version.
 *
 * - A day counts for the streak as soon as something was practised on it (answer or card review).
 * - The streak only breaks once a whole day has passed without practice: if you have not
 *   practised yet today, the streak counts up to yesterday („still open today“).
 * - Daily goal = active study minutes today (from the study sessions) compared with the goal.
 */

/** Local calendar date YYYY-MM-DD (time zone of the device or server). */
export function localDay(d: Date): string {
  const p = (n: number): string => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function shiftDay(d: Date, days: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

export interface DailyInput {
  /** Points in time (ISO) at which there was practice – answers and card reviews. */
  activity: string[];
  /** Active study time per study session with the day it was last worked on. */
  sessionSeconds: { at: string; seconds: number }[];
  goalMinutes: number;
  now: Date;
}

export interface DailyProgress {
  goalMinutes: number;
  todayMinutes: number;
  goalReached: boolean;
  activeToday: boolean;
  /** Consecutive days with practice (up to today, or up to yesterday if today is still open). */
  streak: number;
  longestStreak: number;
  /** The last 7 days, oldest first. */
  week: { date: string; minutes: number; active: boolean; goalReached: boolean }[];
}

/**
 * One time per quarter of an hour (1.7.0): the calendar day is slow to work out and a history has tens of thousands of times.
 * Every time zone differs from UTC by whole quarters, so all times of one quarter are on the same day.
 */
function onePerQuarter(times: string[]): string[] {
  const seen = new Map<string, string>();
  for (const iso of times) seen.set(iso.endsWith('Z') ? `${iso.slice(0, 14)}${Math.floor(Number(iso.slice(14, 16)) / 15)}` : iso, iso);
  return [...seen.values()];
}

export function dailyProgress(input: DailyInput): DailyProgress {
  const goal = Math.max(1, Math.round(input.goalMinutes));
  const activeDays = new Set(onePerQuarter(input.activity).map((iso) => localDay(new Date(iso))));
  const seconds = new Map<string, number>();
  for (const s of input.sessionSeconds) {
    const day = localDay(new Date(s.at));
    seconds.set(day, (seconds.get(day) ?? 0) + Math.max(0, s.seconds));
  }
  const minutesOf = (day: string): number => Math.round((seconds.get(day) ?? 0) / 60);

  const today = localDay(input.now);
  const activeToday = activeDays.has(today);
  let streak = 0;
  for (let d = activeToday ? input.now : shiftDay(input.now, -1); activeDays.has(localDay(d)); d = shiftDay(d, -1)) streak++;

  // Longest streak over all days (sorted calendar days, gap of exactly one day)
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of [...activeDays].sort()) {
    run = prev !== null && localDay(shiftDay(new Date(`${prev}T12:00:00`), 1)) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = day;
  }

  const week = Array.from({ length: 7 }, (_, i) => {
    const date = localDay(shiftDay(input.now, i - 6));
    const minutes = minutesOf(date);
    return { date, minutes, active: activeDays.has(date), goalReached: minutes >= goal };
  });
  const todayMinutes = minutesOf(today);
  return { goalMinutes: goal, todayMinutes, goalReached: todayMinutes >= goal, activeToday, streak, longestStreak: Math.max(longest, streak), week };
}

export const DAILY_GOAL_OPTIONS = [5, 10, 15, 20, 30, 45, 60] as const;
