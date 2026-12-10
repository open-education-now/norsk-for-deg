/** Test helpers: app on a random port, HTTP client with cookie, sample answers from solutions. */
import type { AddressInfo } from 'node:net';
import { createApp } from '../src/server/app.ts';
import { loadConfig } from '../src/server/config.ts';
import { Db } from '../src/server/db/database.ts';
import type { AiProvider } from '../src/server/ai/provider.ts';
import type { Exercise } from '../src/domain/exercise-schema.ts';
import type { PublicExercise } from '../src/domain/grading.ts';

export async function startTestApp(opts: { aiProvider?: AiProvider | null; env?: Record<string, string>; staticDir?: string } = {}) {
  const config = loadConfig({ DATABASE_PATH: ':memory:', ANTHROPIC_API_KEY: '', AI_RATE_LIMIT_PER_MINUTE: '100', ...opts.env });
  const db = new Db(':memory:');
  const app = createApp({ config, db, aiProvider: 'aiProvider' in opts ? opts.aiProvider : null, staticDir: opts.staticDir ?? '/nonexistent' });
  await new Promise<void>((resolve) => app.server.listen(0, '127.0.0.1', resolve));
  const port = (app.server.address() as AddressInfo).port;
  return {
    ...app,
    base: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((resolve) => app.server.close(() => resolve())),
  };
}

export class Client {
  cookie = '';
  constructor(readonly base: string) {}
  async req<T = any>(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<{ status: number; data: T }> {
    const res = await fetch(this.base + path, {
      method,
      headers: { 'content-type': 'application/json', 'x-requested-with': 'norsk-app', ...(this.cookie ? { cookie: this.cookie } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const set = res.headers.get('set-cookie');
    if (set) this.cookie = set.split(';')[0] ?? '';
    const text = await res.text();
    let data: unknown = text;
    try {
      data = JSON.parse(text);
    } catch {
      /* text */
    }
    return { status: res.status, data: data as T };
  }
  get<T = any>(p: string) {
    return this.req<T>('GET', p);
  }
  post<T = any>(p: string, b: unknown = {}) {
    return this.req<T>('POST', p, b);
  }
}

let rid = 0;
export const reqId = (): string => `test-req-${Date.now()}-${++rid}`;

/** Creates a correct answer from the stored solution (tests only). */
export function correctAnswer(ex: Exercise, view: PublicExercise): unknown {
  const sol = ex.solution as any;
  const v = view.view as any;
  switch (ex.type) {
    case 'multiple_choice':
      return { index: sol.correctIndex };
    case 'translation':
    case 'dictation':
    case 'speak':
      return { text: sol.accepted[0] };
    case 'cloze':
      return { blanks: sol.blanks.map((b: string[]) => b[0]) };
    case 'word_order': {
      const target: string[] = sol.accepted[0].split(' ');
      const used = new Set<number>();
      return {
        order: target.map((t) => {
          const i = (v.tokens as string[]).findIndex((x, idx) => !used.has(idx) && x.toLowerCase() === t.toLowerCase());
          used.add(i);
          return i;
        }),
      };
    }
    case 'match_pairs': {
      const pairs = (ex.payload as any).pairs as { left: string; right: string }[];
      return { mapping: pairs.map((p) => (v.right as string[]).indexOf(p.right)) };
    }
    case 'flashcard':
      return { knew: true };
    case 'error_detection':
      return { index: sol.errorIndex };
    case 'conjugation':
    case 'noun_inflection':
      return { cells: sol.cells.map((c: { accepted: string[] }) => c.accepted[0]) };
  }
}

/** Wrong answer matching the type. */
export function wrongAnswer(ex: Exercise, view: PublicExercise): unknown {
  const v = view.view as any;
  switch (ex.type) {
    case 'multiple_choice':
      return { index: ((ex.solution as any).correctIndex + 1) % (v.options as string[]).length };
    case 'translation':
    case 'dictation':
    case 'speak':
      return { text: 'helt feil svar' };
    case 'cloze':
      return { blanks: (ex.solution as any).blanks.map(() => 'xyz') };
    case 'word_order':
      return { order: [] };
    case 'match_pairs':
      return { mapping: (v.left as string[]).map(() => -1) };
    case 'flashcard':
      return { knew: false };
    case 'error_detection':
      return { index: ((ex.solution as any).errorIndex + 1) % (v.tokens as string[]).length };
    case 'conjugation':
    case 'noun_inflection':
      return { cells: (v.labels as string[]).map(() => 'xyz') };
  }
}
