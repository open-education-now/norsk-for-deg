import crypto from 'node:crypto';

export const newId = (): string => crypto.randomUUID();
export const nowIso = (d: Date = new Date()): string => d.toISOString();
export const sha256 = (s: string): string => crypto.createHash('sha256').update(s).digest('hex');
