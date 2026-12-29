/**
 * Test helpers of the PC version (1.1.0): server of one course on a random port, HTTP client with cookie. The course is the one
 * the test sets first (`import '../../src/course/use-norwegian.ts'` / `use-german.ts`).
 */
import type { AddressInfo } from 'node:net';
import { createApp } from '../src/server/app.ts';
import { loadConfig } from '../src/server/config.ts';
import { Db } from '../src/server/db/database.ts';
import type { AiProvider } from '../src/ai/provider.ts';
export * from './helpers.ts';

export async function startTestApp(opts: { aiProvider?: AiProvider | null; env?: Record<string, string>; staticDir?: string } = {}) {
  const config = loadConfig({ DATABASE_PATH: ':memory:', ANTHROPIC_API_KEY: '', AI_RATE_LIMIT_PER_MINUTE: '100', ALLOW_REGISTRATION: 'true', ...opts.env });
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
