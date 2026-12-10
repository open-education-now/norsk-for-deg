/** Assembly of the application – separate from the start so that integration tests can use it. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import type { Config } from './config.ts';
import { Db, migrate } from './db/database.ts';
import { seedContent } from './db/seed.ts';
import { securityHeaders, Router } from './http.ts';
import { userFromRequest } from './auth.ts';
import { registerRoutes } from './routes.ts';
import { TtsService } from './tts.ts';
import { AiService } from './ai/service.ts';
import { AnthropicProvider, OpenAICompatibleProvider, type AiProvider } from './ai/provider.ts';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.map': 'application/json',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
};

export interface AppOptions {
  config: Config;
  db?: Db;
  /** For tests: own (mock) provider. null = AI disabled. */
  aiProvider?: AiProvider | null;
  staticDir?: string;
}

/** Chooses the AI provider from the configuration (exchangeable, TECH-03). */
export function createProvider(config: Config): AiProvider | null {
  const a = config.ai;
  if (!config.aiConfigured) return null;
  if (a.provider === 'anthropic') return new AnthropicProvider(a.apiKey as string, a.baseUrl, a.timeoutMs);
  if (a.provider === 'ollama' || a.provider === 'openai_compatible') return new OpenAICompatibleProvider(a.provider, a.baseUrl, a.timeoutMs, a.apiKey, a.jsonMode);
  return null;
}

export function createApp(opts: AppOptions) {
  const db = opts.db ?? new Db(path.resolve(opts.config.root, opts.config.DATABASE_PATH));
  migrate(db);
  seedContent(db);
  const provider = opts.aiProvider !== undefined ? opts.aiProvider : createProvider(opts.config);
  const ai = new AiService(db, opts.config, provider);
  const router = new Router((req) => userFromRequest(db, req));
  const tts = new TtsService(opts.config);
  registerRoutes(router, db, opts.config, ai, tts);
  const staticDir = opts.staticDir ?? path.resolve(opts.config.root, 'dist/public');

  const handler = (req: http.IncomingMessage, res: http.ServerResponse): void => {
    void (async () => {
      if (await router.handle(req, res)) return;
      serveStatic(staticDir, req, res);
    })();
  };
  const server = http.createServer(handler);
  return { server, handler, db, ai, tts };
}

function serveStatic(dir: string, req: http.IncomingMessage, res: http.ServerResponse): void {
  securityHeaders(res);
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405).end();
    return;
  }
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (url.pathname === '/app') {
    res.writeHead(301, { Location: '/app/' }).end();
    return;
  }
  let rel = decodeURIComponent(url.pathname);
  if (rel.includes('\0')) {
    res.writeHead(400).end();
    return;
  }
  let file = path.join(dir, path.normalize(rel).replace(/^(\.\.[/\\])+/, ''));
  if (!file.startsWith(dir)) {
    res.writeHead(403).end();
    return;
  }
  // Phone app (0.16.0): /app/ serves its own start page, also for unknown paths below it
  if (fs.existsSync(file) && fs.statSync(file).isDirectory() && fs.existsSync(path.join(file, 'index.html'))) file = path.join(file, 'index.html');
  else if (rel.startsWith('/app/') && !fs.existsSync(file) && fs.existsSync(path.join(dir, 'app', 'index.html'))) file = path.join(dir, 'app', 'index.html');
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    // SPA fallback: all pages serve index.html
    rel = '/index.html';
    file = path.join(dir, 'index.html');
    if (!fs.existsSync(file)) {
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Frontend nicht gebaut. Bitte zuerst "npm run build" ausführen.');
      return;
    }
  }
  const ext = path.extname(file);
  // no-cache: after an update the browser loads the new interface immediately (local, so no downside)
  res.writeHead(200, { 'Content-Type': MIME[ext] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' });
  if (req.method === 'HEAD') res.end();
  else fs.createReadStream(file).pipe(res);
}
