import crypto from 'node:crypto';

export const newId = (): string => crypto.randomUUID();
export const nowIso = (d: Date = new Date()): string => d.toISOString();
export const sha256 = (s: string): string => crypto.createHash('sha256').update(s).digest('hex');

/** Start of the local calendar day (server time zone) as an ISO string. */
export function startOfDay(d: Date = new Date()): string {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.toISOString();
}
