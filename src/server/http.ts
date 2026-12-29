/**
 * Lean HTTP router with validation, authentication per request,
 * origin check (CSRF protection), security headers and safe error output (NFR-01).
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { ZodError, type ZodTypeAny, type output } from 'zod';
import { RADIO_SOURCES } from '../domain/radio.ts';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code = 'error',
  ) {
    super(message);
  }
}

export interface AuthUser {
  id: string;
  username: string;
  isAdmin: boolean;
}

export interface Ctx {
  req: IncomingMessage;
  res: ServerResponse;
  params: Record<string, string>;
  query: URLSearchParams;
  user: AuthUser | null;
  /** `maxBytes`: only for routes that need more than the general limit (backup of the phone app) */
  body: <S extends ZodTypeAny>(schema: S, maxBytes?: number) => Promise<output<S>>;
  setCookie: (cookie: string) => void;
}

export type Handler = (ctx: Ctx & { user: AuthUser }) => Promise<unknown> | unknown;
export type PublicHandler = (ctx: Ctx) => Promise<unknown> | unknown;

interface RouteDef {
  method: string;
  parts: string[];
  handler: PublicHandler;
  auth: boolean;
}

export const MAX_BODY_BYTES = 256 * 1024;

async function readBody(req: IncomingMessage, maxBytes = MAX_BODY_BYTES): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > maxBytes) throw new HttpError(413, 'Anfrage ist zu groß.');
    chunks.push(chunk as Buffer);
  }
  if (size === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'Ungültiges JSON in der Anfrage.');
  }
}

export function sendJson(res: ServerResponse, status: number, data: unknown): void {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

/** AI providers the phone app may talk to directly with the person's own key (0.31.0, client/local/ai-settings.ts). */
const AI_HOSTS = ['api.anthropic.com', 'api.openai.com', 'generativelanguage.googleapis.com', 'api.mistral.ai'];

export function securityHeaders(res: ServerResponse, phoneApp = false): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  // Microphone only for this page itself (speaking, after consent); camera/location stay blocked
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), microphone=(self)');
  res.setHeader(
    'Content-Security-Policy',
    `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'${phoneApp ? AI_HOSTS.map((h) => ` https://${h}`).join('') : ''}; media-src 'self' ${RADIO_SOURCES.join(' ')}; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`,
  );
}

/** Address of a request; null if it cannot be read („//“, broken percent signs) – such requests must never stop the server (1.5.1). */
export function requestUrl(raw: string | undefined): { url: URL; path: string } | null {
  try {
    const url = new URL(`http://localhost${raw?.startsWith('/') ? raw : `/${raw ?? ''}`}`);
    return { url, path: decodeURIComponent(url.pathname) };
  } catch {
    return null;
  }
}

export class Router {
  private routes: RouteDef[] = [];

  constructor(private readonly resolveUser: (req: IncomingMessage) => AuthUser | null) {}

  private add(method: string, path: string, handler: PublicHandler, auth: boolean): void {
    this.routes.push({ method, parts: path.split('/').filter(Boolean), handler, auth });
  }
  get(path: string, h: Handler): void {
    this.add('GET', path, h as PublicHandler, true);
  }
  post(path: string, h: Handler): void {
    this.add('POST', path, h as PublicHandler, true);
  }
  put(path: string, h: Handler): void {
    this.add('PUT', path, h as PublicHandler, true);
  }
  patch(path: string, h: Handler): void {
    this.add('PATCH', path, h as PublicHandler, true);
  }
  delete(path: string, h: Handler): void {
    this.add('DELETE', path, h as PublicHandler, true);
  }
  public(method: string, path: string, h: PublicHandler): void {
    this.add(method, path, h, false);
  }

  private match(method: string, pathname: string): { route: RouteDef; params: Record<string, string> } | null {
    const parts = pathname.split('/').filter(Boolean);
    for (const route of this.routes) {
      if (route.method !== method || route.parts.length !== parts.length) continue;
      const params: Record<string, string> = {};
      let ok = true;
      for (let i = 0; i < parts.length; i++) {
        const rp = route.parts[i] as string;
        const p = decodeURIComponent(parts[i] as string);
        if (rp.startsWith(':')) params[rp.slice(1)] = p;
        else if (rp !== p) {
          ok = false;
          break;
        }
      }
      if (ok) return { route, params };
    }
    return null;
  }

  /** Returns true if the request was handled. */
  async handle(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
    const url = requestUrl(req.url)?.url;
    if (!url) {
      securityHeaders(res);
      sendJson(res, 400, { error: 'Diese Adresse ist ungültig.', code: 'bad_address' });
      return true;
    }
    if (!url.pathname.startsWith('/api/')) return false;
    securityHeaders(res);
    try {
      const method = req.method ?? 'GET';
      const found = this.match(method, url.pathname);
      if (!found) throw new HttpError(404, 'Diese Schnittstelle gibt es nicht.', 'not_found');
      if (method !== 'GET' && method !== 'HEAD') assertSameOrigin(req);
      const user = this.resolveUser(req);
      if (found.route.auth && !user) throw new HttpError(401, 'Bitte melde dich an.', 'unauthorized');
      const cookies: string[] = [];
      let bodyCache: unknown;
      const ctx: Ctx = {
        req,
        res,
        params: found.params,
        query: url.searchParams,
        user,
        body: async <S extends ZodTypeAny>(schema: S, maxBytes?: number): Promise<output<S>> => {
          if (bodyCache === undefined) bodyCache = await readBody(req, maxBytes);
          return schema.parse(bodyCache) as output<S>;
        },
        setCookie: (c) => cookies.push(c),
      };
      const result = await found.route.handler(ctx);
      if (cookies.length) res.setHeader('Set-Cookie', cookies);
      if (!res.headersSent) sendJson(res, 200, result ?? { ok: true });
    } catch (err) {
      if (res.headersSent) {
        res.end();
        return true;
      }
      if (err instanceof HttpError) sendJson(res, err.status, { error: err.message, code: err.code });
      else if (err instanceof ZodError)
        sendJson(res, 400, { error: 'Ungültige Eingabe.', code: 'validation', issues: err.issues.slice(0, 5).map((i) => `${i.path.join('.') || 'Eingabe'}: ${i.message}`) });
      else {
        // No details to the outside, no user content in the log
        process.stderr.write(`[server] Fehler bei ${req.method} ${url.pathname}: ${err instanceof Error ? err.message : 'unbekannt'}\n`);
        sendJson(res, 500, { error: 'Interner Fehler. Bitte versuche es erneut.', code: 'internal' });
      }
    }
    return true;
  }
}

/** Endings home routers give to the names of devices (FRITZ!Box: „.fritz.box“). */
const LOCAL_SUFFIXES = ['', '.local', '.lan', '.home', '.home.arpa', '.internal', '.fritz.box'];

/**
 * Protection against „DNS rebinding“: a foreign website whose name suddenly points to 127.0.0.1 (or the PC's address) reaches
 * this server with its own name in the Host header. Accepted are therefore only: localhost, plain IP addresses (a name
 * is needed for the trick), the name of this PC and names listed in ALLOWED_HOSTS. Requests without a Host header do not
 * come from browsers and are let through.
 */
export function hostAllowed(header: string | undefined, pcName: string, extra: string[] = []): boolean {
  if (!header) return true;
  let host = header.trim().toLowerCase();
  if (host.startsWith('[')) return /^\[[0-9a-f:.]+\](:\d+)?$/.test(host);
  host = host.replace(/:\d+$/, '').replace(/\.$/, '');
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true;
  if (host === 'localhost' || host.endsWith('.localhost')) return true;
  const pc = pcName.trim().toLowerCase();
  if (pc && LOCAL_SUFFIXES.some((s) => host === pc + s)) return true;
  return extra.some((name) => host === name.trim().toLowerCase() && host !== '');
}

/** CSRF protection: state-changing requests must come from the own origin. */
function assertSameOrigin(req: IncomingMessage): void {
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (!origin) {
    // Without an Origin header (e.g. Node test client/curl) only accept with the own header
    if (req.headers['x-requested-with'] === 'norsk-app') return;
    throw new HttpError(403, 'Anfrage abgelehnt (Herkunft unbekannt).', 'forbidden_origin');
  }
  try {
    if (new URL(origin).host === host) return;
  } catch {
    /* falls through */
  }
  throw new HttpError(403, 'Anfrage abgelehnt (fremde Herkunft).', 'forbidden_origin');
}

export function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const value = part.slice(i + 1).trim();
    try {
      out[part.slice(0, i).trim()] = decodeURIComponent(value);
    } catch {
      // cookies of other programs on localhost may contain a single „%“
      out[part.slice(0, i).trim()] = value;
    }
  }
  return out;
}
