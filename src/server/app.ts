/** Assembly of the application – separate from the start so that integration tests can use it. */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import type { Config } from './config.ts';
import { Db, migrate } from './db/database.ts';
import { seedContent } from './db/seed.ts';
import { hostAllowed, requestUrl, securityHeaders, Router } from './http.ts';
import { userFromRequest } from './auth.ts';
import { joinCourse, syncAccounts, type Accounts } from './accounts.ts';
import { registerRoutes } from './routes.ts';
import { TtsService } from './tts.ts';
import { AiService, usageOf, type UsageSource } from './ai/service.ts';
import { AnthropicProvider, OpenAICompatibleProvider, type AiProvider } from '../ai/provider.ts';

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
  /** 1.2.0: shared accounts of both courses (data/norsk.db); without it the accounts are in `db` */
  accounts?: Db;
  /** For tests: own (mock) provider. null = AI disabled. */
  aiProvider?: AiProvider | null;
  staticDir?: string;
  /** AI usage of the other course for the budget of the whole PC (AI_BUDGET_TOTAL_USD); shared accounts are added by themselves */
  otherUsage?: UsageSource[];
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
  const accounts: Accounts = { db: opts.accounts ?? db, shared: Boolean(opts.accounts && opts.accounts !== db) };
  // German course of the PC version: the shared accounts are the database of the Norwegian course, with its AI usage
  const ai = new AiService(db, opts.config, provider, [...(accounts.shared ? [usageOf(accounts.db)] : []), ...(opts.otherUsage ?? [])]);
  const sync = syncAccounts(db, accounts);
  const router = new Router((req) => {
    const user = userFromRequest(accounts.db, req);
    if (user) joinCourse(db, accounts, user);
    return user;
  });
  const tts = new TtsService(opts.config);
  registerRoutes(router, db, opts.config, ai, tts, accounts);
  const staticDir = opts.staticDir ?? path.resolve(opts.config.root, 'dist/public');

  const pcName = os.hostname();
  const handler = (req: http.IncomingMessage, res: http.ServerResponse): void => {
    // the front door of the PC version passes the Host header on unchanged, so this covers both ways in
    if (!hostAllowed(req.headers.host, pcName, opts.config.ALLOWED_HOSTS)) {
      res.writeHead(421, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end('Vennskap ist unter diesem Namen nicht erreichbar. Bitte localhost oder die Adresse des PCs (z. B. 192.168.x.x) benutzen – weitere Namen: ALLOWED_HOSTS in der Datei .env.');
      return;
    }
    void (async () => {
      if (await router.handle(req, res)) return;
      serveStatic(staticDir, req, res);
    })().catch((err: unknown) => {
      // one broken request must never end the whole server
      process.stderr.write(`[server] Fehler bei ${req.method}: ${err instanceof Error ? err.message : 'unbekannt'}\n`);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end();
    });
  };
  const server = http.createServer(handler);
  return { server, handler, db, ai, tts, accounts, sync };
}

function serveStatic(dir: string, req: http.IncomingMessage, res: http.ServerResponse): void {
  securityHeaders(res, (req.url ?? '').startsWith('/app/'));
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405).end();
    return;
  }
  const address = requestUrl(req.url);
  if (!address) {
    res.writeHead(400).end();
    return;
  }
  if (address.url.pathname === '/app') {
    res.writeHead(301, { Location: '/app/' }).end();
    return;
  }
  let rel = address.path;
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
  const stat = fs.statSync(file);
  // ETag from size and modification time (0.17.1): unchanged files are answered with a short 304
  const etag = `"${stat.size.toString(36)}-${Math.floor(stat.mtimeMs).toString(36)}"`;
  // no-cache: the browser asks every time, so after an update the new interface appears immediately
  const headers: http.OutgoingHttpHeaders = { 'Content-Type': MIME[ext] ?? 'application/octet-stream', 'Cache-Control': 'no-cache', ETag: etag, Vary: 'Accept-Encoding' };
  const inm = req.headers['if-none-match'];
  if (inm && inm.split(',').some((t) => t.trim() === etag)) {
    res.writeHead(304, { ETag: etag, 'Cache-Control': 'no-cache', Vary: 'Accept-Encoding' }).end();
    return;
  }
  // Compression for text files (0.17.1): app.js is about 1 MB – over Wi-Fi to the phone this makes it ~4× smaller
  const encoding = COMPRESSIBLE.has(ext) && stat.size > 1024 ? acceptedEncoding(req.headers['accept-encoding']) : null;
  if (encoding) {
    const body = compressed(file, stat, encoding);
    res.writeHead(200, { ...headers, 'Content-Encoding': encoding, 'Content-Length': body.length });
    res.end(req.method === 'HEAD' ? undefined : body);
    return;
  }
  res.writeHead(200, { ...headers, 'Content-Length': stat.size });
  if (req.method === 'HEAD') res.end();
  // the file can disappear while it is read (npm run build with a running server)
  else fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
}

const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.svg', '.json', '.map', '.webmanifest']);

/** Brotli if the browser can (all current ones over https/localhost), otherwise gzip. */
export function acceptedEncoding(header: string | string[] | undefined): 'br' | 'gzip' | null {
  const v = (Array.isArray(header) ? header.join(',') : (header ?? '')).toLowerCase();
  const accepts = (name: string): boolean => v.split(',').some((part) => {
    const [token, ...params] = part.trim().split(';');
    return token === name && !params.some((p) => /^\s*q=0(\.0*)?\s*$/.test(p));
  });
  if (accepts('br')) return 'br';
  if (accepts('gzip')) return 'gzip';
  return null;
}

/** Compressed copies are computed once per file version and kept in memory (a few hundred KB). */
const compressCache = new Map<string, { key: string; body: Buffer }>();
function compressed(file: string, stat: fs.Stats, encoding: 'br' | 'gzip'): Buffer {
  const key = `${stat.size}-${stat.mtimeMs}`;
  const cacheKey = `${encoding}:${file}`;
  const hit = compressCache.get(cacheKey);
  if (hit && hit.key === key) return hit.body;
  const raw = fs.readFileSync(file);
  const body =
    encoding === 'br'
      ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length } })
      : zlib.gzipSync(raw, { level: 9 });
  compressCache.set(cacheKey, { key, body });
  return body;
}
