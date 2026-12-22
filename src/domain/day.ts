/** Calendar days in local time – learning goes by days, not by 24 hours (1.5.1). */
const DAY_MS = 86_400_000;

/** Start of the local calendar day as an ISO string. */
export function startOfDay(d: Date = new Date()): string {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.toISOString();
}

/** Last moment of the local calendar day as an ISO string: whatever is due today counts as due from the morning on. */
export function endOfDay(d: Date = new Date()): string {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x.toISOString();
}

/** Calendar days between two moments (yesterday evening → this morning = 1), never negative. Rounded because of summer time. */
export function daysBetween(from: string, to: Date): number {
  return Math.max(0, Math.round((new Date(startOfDay(to)).getTime() - new Date(startOfDay(new Date(from))).getTime()) / DAY_MS));
}
