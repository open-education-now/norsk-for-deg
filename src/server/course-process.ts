/**
 * Keeps one course server of the PC version running (1.5.1): if the process ends unexpectedly it is started again after a
 * short pause. Too many ends in a short time mean a real problem – then it stays down with a message instead of an endless loop.
 */
import type { ChildProcess } from 'node:child_process';

/** Pauses before the 1st, 2nd, … restart within WINDOW_MS; afterwards no further attempt. */
const DELAYS_MS = [500, 2000, 5000, 15_000, 30_000];
const WINDOW_MS = 10 * 60_000;

/** Pause before the next restart, or null if the process ended too often lately. `ends`: times of the earlier ends. */
export function restartDelay(ends: number[], now: number, delays: number[] = DELAYS_MS): number | null {
  return delays[ends.filter((t) => now - t < WINDOW_MS).length] ?? null;
}

export interface KeepRunning<R> {
  start: () => ChildProcess;
  /** the message with which the process reports that it answers, otherwise null */
  ready: (message: unknown) => R | null;
  /** the process answers (again) */
  onUp: (info: R, restarted: boolean) => void;
  /** the process ended; `retry`: it will be started again */
  onDown: (code: number | null, retry: boolean) => void;
  delays?: number[];
}

/** Starts the process. Resolves with the first ready message; rejects if it ends before that (then nothing is restarted). */
export function keepRunning<R>(o: KeepRunning<R>): { first: Promise<R>; stop: () => void } {
  const ends: number[] = [];
  let child: ChildProcess | null = null;
  let timer: NodeJS.Timeout | null = null;
  let stopping = false;
  let wasUp = false;
  const first = new Promise<R>((resolve, reject) => {
    const run = (): void => {
      child = o.start();
      let ended = false;
      const down = (code: number | null): void => {
        if (ended) return;
        ended = true;
        if (stopping) return;
        if (!wasUp) {
          reject(new Error(`Code ${code ?? '?'}`));
          return;
        }
        const now = Date.now();
        const delay = restartDelay(ends, now, o.delays);
        ends.push(now);
        if (delay !== null) timer = setTimeout(run, delay);
        o.onDown(code, delay !== null);
      };
      child.on('message', (m) => {
        const info = o.ready(m);
        if (info === null) return;
        const restarted = wasUp;
        wasUp = true;
        o.onUp(info, restarted);
        resolve(info);
      });
      child.on('error', () => down(null));
      child.on('exit', (code) => down(code));
    };
    run();
  });
  return {
    first,
    stop: () => {
      stopping = true;
      if (timer) clearTimeout(timer);
      child?.kill();
    },
  };
}
