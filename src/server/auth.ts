/**
 * Local authentication: password hash with scrypt, session token as an
 * HttpOnly cookie (only the hash in the database). Login rate limit against guessing.
 */
import crypto from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import type { Db } from './db/database.ts';
import { HttpError, parseCookies, type AuthUser } from './http.ts';
import { course } from '../course/current.ts';

/** Sign-in cookie per course (1.1.0): both courses run under the same address with their own accounts. Norwegian keeps
 * the name from before, so nobody is signed out by the update. */
export const cookieName = (): string => (course().id === 'de' ? 'vsk_de_session' : 'nsc_session');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [alg, saltB64, hashB64] = stored.split('$');
  if (alg !== 'scrypt' || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, 'base64');
  const actual = crypto.scryptSync(password, Buffer.from(saltB64, 'base64'), expected.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(expected, actual);
}

const sha256 = (s: string): string => crypto.createHash('sha256').update(s).digest('hex');

export function createAuthSession(db: Db, userId: string, ttlDays: number): { token: string; expires: Date } {
  const token = crypto.randomBytes(32).toString('base64url');
  const now = new Date();
  const expires = new Date(now.getTime() + ttlDays * 86_400_000);
  db.run('INSERT INTO auth_sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)', sha256(token), userId, now.toISOString(), expires.toISOString());
  db.run('DELETE FROM auth_sessions WHERE expires_at < ?', now.toISOString());
  return { token, expires };
}

export function destroyAuthSession(db: Db, req: IncomingMessage): void {
  const token = parseCookies(req.headers.cookie)[cookieName()];
  if (token) db.run('DELETE FROM auth_sessions WHERE token_hash = ?', sha256(token));
}

export function userFromRequest(db: Db, req: IncomingMessage): AuthUser | null {
  const token = parseCookies(req.headers.cookie)[cookieName()];
  if (!token || token.length > 100) return null;
  const row = db.get<{ id: string; username: string; is_admin: number; expires_at: string }>(
    'SELECT u.id, u.username, u.is_admin, s.expires_at FROM auth_sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?',
    sha256(token),
  );
  if (!row || row.expires_at < new Date().toISOString()) return null;
  return { id: row.id, username: row.username, isAdmin: row.is_admin === 1 };
}

export function sessionCookie(token: string, expires: Date, secure: boolean): string {
  return `${cookieName()}=${token}; Path=/; HttpOnly; SameSite=Strict; Expires=${expires.toUTCString()}${secure ? '; Secure' : ''}`;
}

export function clearCookie(secure: boolean): string {
  return `${cookieName()}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? '; Secure' : ''}`;
}

/**
 * Address of the person signing in. Behind the front door of the PC version (src/server/front.ts) every request comes from
 * 127.0.0.1; the front door passes the real address on – only trusted from there.
 */
export function clientAddress(req: IncomingMessage): string {
  const own = req.socket.remoteAddress ?? '';
  const passed = req.headers['x-vennskap-client'];
  return (own === '127.0.0.1' || own === '::1' || own === '::ffff:127.0.0.1') && typeof passed === 'string' && passed ? passed : own;
}

/** Simple sliding window per key (in memory, sufficient for local use). */
export class RateLimiter {
  private hits = new Map<string, number[]>();
  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}
  check(key: string, message = 'Zu viele Anfragen. Bitte warte kurz.'): void {
    const now = Date.now();
    const list = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (list.length >= this.limit) throw new HttpError(429, message, 'rate_limited');
    list.push(now);
    this.hits.set(key, list);
  }
}
