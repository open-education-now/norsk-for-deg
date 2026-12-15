/**
 * Handing over a suggested text to another page (e.g. role play → AI tutor,
 * writing task → writing training). Only in the memory of the running app – nothing is
 * stored; once picked up, the text is gone.
 */
const pending = new Map<string, string>();

export function setHandoff(key: 'tutor' | 'writing', text: string): void {
  pending.set(key, text);
}

export function takeHandoff(key: 'tutor' | 'writing'): string | null {
  const v = pending.get(key) ?? null;
  pending.delete(key);
  return v;
}

/**
 * 0.28.0: read the handed-over text without removing it – a page that is loaded on demand may be rendered more than
 * once before it appears. `clearHandoff` (in an effect after the page appeared) removes it.
 */
export function peekHandoff(key: 'tutor' | 'writing'): string | null {
  return pending.get(key) ?? null;
}
export function clearHandoff(key: 'tutor' | 'writing'): void {
  pending.delete(key);
}
