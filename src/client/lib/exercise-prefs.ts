/**
 * 0.29.0: small per-device choices for exercises – check multiple choice on the first tap, and which „So geht's“
 * explanations have already been used (then they are folded).
 */
const INSTANT = 'norsk.sofortPruefen';
const SEEN = 'norsk.sogehts';

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* without storage the default applies */
  }
}

/** Multiple choice: a tap answers directly (default). */
export function instantCheck(): boolean {
  return read(INSTANT) !== '0';
}
export function setInstantCheck(on: boolean): void {
  write(INSTANT, on ? '1' : '0');
}

const seen = (): string[] => (read(SEEN) ?? '').split(',').filter(Boolean);
export function howToSeen(type: string): boolean {
  return seen().includes(type);
}
export function markHowToSeen(type: string): void {
  const s = seen();
  if (!s.includes(type)) write(SEEN, [...s, type].join(','));
}

/** Touch device without a mouse/keyboard as the main input: no hints about keys. */
export function touchOnly(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches);
}
