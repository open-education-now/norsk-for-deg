/**
 * User management (admin): list accounts, reset password, admin right, delete account.
 * Used by the admin API (settings) and by the command-line tool (benutzer.bat),
 * so that a forgotten password can also be reset without signing in.
 */
import { hashPassword } from '../auth.ts';
import type { Db } from '../db/database.ts';
import { HttpError } from '../http.ts';
import { deleteData } from './stats.ts';

export interface UserRow {
  id: string;
  username: string;
  displayName: string;
  isAdmin: boolean;
  createdAt: string;
  lastActive: string | null;
}

export const MIN_PASSWORD = 8;

export function listUsers(db: Db): UserRow[] {
  return db
    .all<{ id: string; username: string; display_name: string | null; is_admin: number; created_at: string; last_active: string | null }>(
      `SELECT u.id, u.username, p.display_name, u.is_admin, u.created_at,
              (SELECT MAX(created_at) FROM attempts a WHERE a.user_id = u.id) AS last_active
         FROM users u LEFT JOIN profiles p ON p.user_id = u.id
        ORDER BY u.created_at, u.rowid`,
    )
    .map((r) => ({ id: r.id, username: r.username, displayName: r.display_name ?? r.username, isAdmin: r.is_admin === 1, createdAt: r.created_at, lastActive: r.last_active }));
}

export function findUser(db: Db, idOrName: string): UserRow | null {
  return listUsers(db).find((u) => u.id === idOrName || u.username.toLowerCase() === idOrName.toLowerCase()) ?? null;
}

function mustFind(db: Db, id: string): UserRow {
  const u = findUser(db, id);
  if (!u) throw new HttpError(404, 'Benutzer nicht gefunden.', 'not_found');
  return u;
}

const adminCount = (db: Db): number => db.get<{ n: number }>('SELECT COUNT(*) AS n FROM users WHERE is_admin = 1')?.n ?? 0;

/** Sets a new password and signs the user out everywhere. */
export function resetPassword(db: Db, id: string, password: string): UserRow {
  const u = mustFind(db, id);
  if (password.length < MIN_PASSWORD) throw new HttpError(400, `Das Passwort braucht mindestens ${MIN_PASSWORD} Zeichen.`, 'validation');
  if (password.length > 200) throw new HttpError(400, 'Das Passwort ist zu lang.', 'validation');
  db.tx(() => {
    db.run('UPDATE users SET password_hash = ? WHERE id = ?', hashPassword(password), u.id);
    db.run('DELETE FROM auth_sessions WHERE user_id = ?', u.id);
  });
  return u;
}

/** Grants or revokes admin rights; the last admin always stays. */
export function setAdmin(db: Db, id: string, isAdmin: boolean): UserRow {
  const u = mustFind(db, id);
  if (!isAdmin && u.isAdmin && adminCount(db) <= 1) throw new HttpError(400, 'Es muss mindestens ein Admin bleiben.', 'last_admin');
  db.run('UPDATE users SET is_admin = ? WHERE id = ?', isAdmin ? 1 : 0, u.id);
  return { ...u, isAdmin };
}

/** Deletes an account with all its data; one's own account and the last admin are protected. */
export function deleteUser(db: Db, id: string, actingUserId: string | null): UserRow {
  const u = mustFind(db, id);
  if (actingUserId && u.id === actingUserId) throw new HttpError(400, 'Dein eigenes Konto löschst du unter „Daten löschen“.', 'self');
  if (u.isAdmin && adminCount(db) <= 1) throw new HttpError(400, 'Der letzte Admin kann nicht gelöscht werden. Erst einem anderen Konto Admin-Rechte geben.', 'last_admin');
  deleteData(db, u.id, 'account');
  return u;
}
