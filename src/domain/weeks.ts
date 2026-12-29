/**
 * Calendar weeks for the statistics – the same in the PC version and the phone app.
 * A week starts on Monday 00:00 local time. The label is the local calendar date of that Monday (not the UTC date:
 * in Germany and Norway Monday 00:00 is still Sunday evening in UTC). The limits are worked out by calendar days,
 * so they stay at midnight across the change to and from summer time.
 */
import { localDay } from './streak.ts';

export interface Week {
  /** Local calendar date of the Monday, YYYY-MM-DD. */
  weekStart: string;
  /** First moment of the week (ISO, UTC) – inclusive. */
  start: string;
  /** First moment of the next week (ISO, UTC) – exclusive. */
  end: string;
}

/** The last `count` weeks up to the one that contains `now`, oldest first. */
export function lastWeeks(now: Date, count: number): Week[] {
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const mondayBefore = (weeks: number): Date => {
    const d = new Date(monday);
    d.setDate(d.getDate() - weeks * 7);
    return d;
  };
  const out: Week[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const start = mondayBefore(i);
    out.push({ weekStart: localDay(start), start: start.toISOString(), end: mondayBefore(i - 1).toISOString() });
  }
  return out;
}
