/**
 * One account for both courses (PC version, 1.2.0).
 *
 * The accounts (users, sign-ins) live in the database of „Norsk for Deg“ (data/norsk.db) – the accounts from before stay what
 * they are. The German course keeps its learning data in data/deutsch.db and checks sign-ins against the shared accounts; on
 * the first visit of a person it creates their entry there (same id, so that all its tables can refer to it). Learning
 * progress stays separate per course. In tests and in the Norwegian course the shared accounts are simply the course's own
 * database (`shared` = false).
 */
import { course } from '../course/current.ts';
import { norwegian } from '../course/norwegian.ts';
import type { UiLang } from '../course/types.ts';
import type { Db } from './db/database.ts';
import type { AuthUser } from './http.ts';

export interface Accounts {
  db: Db;
  /** true: the accounts are in another database than the learning data (German course of the PC version) */
  shared: boolean;
}

const now = (): string => new Date().toISOString();

/** Interface language for a course: only languages it offers. */
export function langFor(courseUiLangs: readonly UiLang[], wanted: unknown, fallback: UiLang): UiLang {
  return courseUiLangs.includes(wanted as UiLang) ? (wanted as UiLang) : fallback;
}

/** Profile and settings of a person in one course database (if not there yet). */
export function ensureProfile(db: Db, userId: string, displayName: string, goal: string, uiLanguage: UiLang): void {
  const t = now();
  db.run('INSERT OR IGNORE INTO profiles (user_id, display_name, goal, created_at, updated_at) VALUES (?, ?, ?, ?, ?)', userId, displayName, goal, t, t);
  db.run('INSERT OR IGNORE INTO user_settings (user_id, updated_at, ui_language, theme) VALUES (?, ?, ?, \'system\')', userId, t, uiLanguage);
}

/** Display name of the account (profile of the Norwegian course), otherwise the user name. */
function accountName(accounts: Db, user: AuthUser): string {
  return accounts.get<{ display_name: string | null }>('SELECT display_name FROM profiles WHERE user_id = ?', user.id)?.display_name || user.username;
}

/**
 * Called on every signed-in request: makes sure the person exists in the learning database of this course and that the
 * display name is the same everywhere (a change in one course shows in the other).
 */
export function joinCourse(local: Db, accounts: Accounts, user: AuthUser): void {
  if (!accounts.shared) {
    // registered in the other course: profile of this course with its defaults
    if (!local.get('SELECT user_id FROM profiles WHERE user_id = ?', user.id)) ensureProfile(local, user.id, user.username, course().defaultGoal, course().uiLangs[0]!);
    return;
  }
  const name = accountName(accounts.db, user);
  local.tx(() => {
    const row = local.get<{ username: string; is_admin: number }>('SELECT username, is_admin FROM users WHERE id = ?', user.id);
    // the password is only checked in the shared accounts – here a value that never matches
    if (!row) local.run('INSERT INTO users (id, username, password_hash, created_at, is_admin) VALUES (?, ?, ?, ?, ?)', user.id, user.username, '!shared', now(), user.isAdmin ? 1 : 0);
    else if (row.username !== user.username || row.is_admin !== (user.isAdmin ? 1 : 0)) local.run('UPDATE users SET username = ?, is_admin = ? WHERE id = ?', user.username, user.isAdmin ? 1 : 0, user.id);
    ensureProfile(local, user.id, name, course().defaultGoal, course().uiLangs[0]!);
    local.run('UPDATE profiles SET display_name = ? WHERE user_id = ? AND display_name != ?', name, user.id, name);
  });
}

/** A change of the display name in the German course also goes to the account (and from there to the Norwegian course). */
export function shareDisplayName(accounts: Accounts, userId: string, displayName: string): void {
  if (accounts.shared) accounts.db.run('UPDATE profiles SET display_name = ?, updated_at = ? WHERE user_id = ?', displayName, now(), userId);
}

/** New account from the German course: entry in the shared accounts with a profile of the Norwegian course. */
export function createSharedAccount(accounts: Db, id: string, username: string, passwordHash: string, isAdmin: boolean, displayName: string, uiLanguage: unknown): void {
  const t = now();
  accounts.tx(() => {
    accounts.run('INSERT INTO users (id, username, password_hash, created_at, is_admin) VALUES (?, ?, ?, ?, ?)', id, username, passwordHash, t, isAdmin ? 1 : 0);
    ensureProfile(accounts, id, displayName, norwegian.defaultGoal, langFor(norwegian.uiLangs, uiLanguage, 'de'));
  });
}

/**
 * At the start of the German course server: once, accounts that were made in the German course before 1.2.0 are moved into
 * the shared accounts (same password; if the name is taken, it becomes „name-de“); afterwards people whose account was deleted in the other course lose their German
 * learning data too.
 */
export function syncAccounts(local: Db, accounts: Accounts): { adopted: string[]; renamed: string[]; removed: string[] } {
  const result = { adopted: [] as string[], renamed: [] as string[], removed: [] as string[] };
  if (!accounts.shared) return result;
  const done = local.get<{ value: string }>("SELECT value FROM content_meta WHERE key = 'accounts'")?.value === 'shared';
  const users = local.all<{ id: string; username: string; password_hash: string; is_admin: number; created_at: string }>('SELECT id, username, password_hash, is_admin, created_at FROM users');
  for (const u of users) {
    if (accounts.db.get('SELECT id FROM users WHERE id = ?', u.id)) continue;
    if (done) {
      local.run('DELETE FROM users WHERE id = ?', u.id); // ON DELETE CASCADE removes the learning data
      result.removed.push(u.username);
    } else {
      // the name may be taken by another person of the Norwegian course: then the German account gets „name-de“
      let name = u.username;
      for (let i = 2; accounts.db.get('SELECT id FROM users WHERE username = ?', name); i++) name = i === 2 ? `${u.username}-de` : `${u.username}-de${i}`;
      if (name !== u.username) {
        local.run('UPDATE users SET username = ? WHERE id = ?', name, u.id);
        result.renamed.push(`${u.username} → ${name}`);
      }
      const p = local.get<{ display_name: string | null }>('SELECT display_name FROM profiles WHERE user_id = ?', u.id);
      accounts.db.tx(() => {
        accounts.db.run('INSERT INTO users (id, username, password_hash, created_at, is_admin) VALUES (?, ?, ?, ?, ?)', u.id, name, u.password_hash, u.created_at, u.is_admin);
        ensureProfile(accounts.db, u.id, p?.display_name || u.username, norwegian.defaultGoal, 'de');
      });
      local.run('UPDATE users SET password_hash = ? WHERE id = ?', '!shared', u.id);
      result.adopted.push(name);
    }
  }
  local.run("INSERT INTO content_meta (key, value) VALUES ('accounts', 'shared') ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  return result;
}
