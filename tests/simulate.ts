/** Plays a learning history through the backend of the phone app: one session per day, with a moving clock (1.7.0). The course must be chosen before the import. */
import { mock } from 'node:test';
import type { LocalBackend } from '../src/client/local/backend.ts';
import { loadContent } from '../src/content/index.ts';
import { correctAnswer, wrongAnswer } from './helpers.ts';

const DAY = 86_400_000;
const exercises = new Map(loadContent().exercises.map((e) => [e.id, e]));

export function simulateDays(be: LocalBackend, days: number, hooks: { afterCall?: () => void; afterDay?: (day: number) => void } = {}): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const call = (p: string, b: unknown): any => {
    const r = be.handle('POST', p, b);
    if (r.mutated) hooks.afterCall?.();
    return r.data;
  };
  const end = Date.now();
  let n = 0;
  let seed = 7;
  const random = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
  mock.timers.enable({ apis: ['Date'], now: end - days * DAY });
  try {
    for (let day = 0; day < days; day++) {
      mock.timers.setTime(end - (days - day) * DAY);
      let v = call('/api/sessions', { minutes: 15, mode: 'mixed', replace: true });
      // every seventh session is left unfinished
      for (let i = 0; i < (day % 7 === 6 ? 5 : 150) && v.status !== 'completed'; i++) {
        const c = v.current;
        mock.timers.tick(15_000);
        const requestId = `simulated-request-${++n}`;
        if (c.kind === 'exercise' && !c.result) {
          const e = exercises.get(c.exercise.id)!;
          v = call(`/api/sessions/${v.id}/steps/${c.index}/answer`, { requestId, answer: random() < 0.2 ? wrongAnswer(e, c.exercise) : correctAnswer(e, c.exercise), durationMs: 15_000 });
        } else if (c.kind === 'review' && !c.result) v = call(`/api/sessions/${v.id}/steps/${c.index}/review`, { requestId, rating: random() < 0.1 ? 1 : 3, durationMs: 8000 });
        else v = call(`/api/sessions/${v.id}/advance`, { from: c.index });
      }
      hooks.afterDay?.(day);
    }
  } finally {
    mock.timers.reset();
  }
}
