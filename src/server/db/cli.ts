/**
 * Database tools: migrate | seed | reset | backup
 * Users: users | user-password <name> | user-admin <name> [--off] | user-delete <name> --yes
 * The new password comes from the environment variable NORSK_NEW_PASSWORD (not as an argument,
 * so that it does not show up in the process list). Convenient by double-click: benutzer.bat.
 * 1.1.0: `--kurs=de` works on the database of the German course (data/deutsch.db), without it on the Norwegian one.
 * 1.2.0: the accounts are shared by both courses (in data/norsk.db) – the user commands always work there; deleting an account
 * also removes its learning data of the German course.
 */
import fs from 'node:fs';
import path from 'node:path';
import { setCourse } from '../../course/current.ts';
import { german } from '../../course/german.ts';
import { norwegian } from '../../course/norwegian.ts';
import { loadConfig } from '../config.ts';
import { Db, migrate } from './database.ts';
import { seedContent } from './seed.ts';
import { HttpError } from '../http.ts';
import { deleteUser, findUser, listUsers, resetPassword, setAdmin } from '../services/users.ts';

const cmd = process.argv[2];
const german_ = process.argv.includes('--kurs=de');
setCourse(german_ ? german : norwegian);
const config = loadConfig();
const file = path.resolve(config.root, german_ ? config.DATABASE_PATH_DE : config.DATABASE_PATH);
const out = (s: string): void => {
  process.stdout.write(s + '\n');
};

if (cmd === 'reset') {
  if (!process.argv.includes('--yes')) {
    out('Achtung: Dies löscht ALLE Daten inkl. Lernfortschritt. Erst ein Backup anlegen (npm run db:backup).');
    out('Zum Bestätigen: npm run db:reset -- --yes');
    process.exit(1);
  }
  for (const f of [file, `${file}-wal`, `${file}-shm`]) fs.rmSync(f, { force: true });
  out('Datenbank gelöscht.');
}

if (cmd === 'backup') {
  if (!fs.existsSync(file)) {
    out('Keine Datenbank gefunden.');
    process.exit(1);
  }
  const db = new Db(file);
  const target = path.join(path.dirname(file), `backup-${new Date().toISOString().replace(/[:.]/g, '-')}.db`);
  db.exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`);
  db.close();
  out(`Backup erstellt: ${target}`);
  out('Wiederherstellen: Server stoppen, Backup-Datei an den Ort von DATABASE_PATH kopieren, Server starten.');
  process.exit(0);
}

if (cmd === 'users' || cmd?.startsWith('user-')) {
  const accountsFile = path.resolve(config.root, config.DATABASE_PATH);
  if (!fs.existsSync(accountsFile)) {
    out('Keine Datenbank gefunden – die App wurde noch nie gestartet.');
    process.exit(1);
  }
  const udb = new Db(accountsFile);
  migrate(udb);
  const name = process.argv.slice(3).find((a) => !a.startsWith('--')) ?? '';
  try {
    if (cmd === 'users') {
      const users = listUsers(udb);
      if (!users.length) out('Noch keine Benutzer angelegt.');
      for (const u of users) {
        out(`${u.isAdmin ? '[Admin] ' : '        '}${u.username.padEnd(24)} ${u.displayName.padEnd(24)} angelegt ${u.createdAt.slice(0, 10)}  zuletzt aktiv ${u.lastActive ? u.lastActive.slice(0, 10) : '–'}`);
      }
    } else if (!name || !findUser(udb, name)) {
      out(name ? `Benutzer „${name}“ nicht gefunden.` : 'Bitte einen Benutzernamen angeben.');
      process.exitCode = 1;
    } else if (cmd === 'user-password') {
      const pw = process.env.NORSK_NEW_PASSWORD ?? '';
      const u = resetPassword(udb, name, pw);
      out(`Neues Passwort für „${u.username}“ gesetzt. Alle Anmeldungen dieses Kontos wurden beendet.`);
    } else if (cmd === 'user-admin') {
      const on = !process.argv.includes('--off');
      const u = setAdmin(udb, name, on);
      out(on ? `„${u.username}“ ist jetzt Admin.` : `„${u.username}“ ist kein Admin mehr.`);
    } else if (cmd === 'user-delete') {
      if (!process.argv.includes('--yes')) {
        out(`Löscht „${name}“ mit allen Lerndaten endgültig. Bestätigen mit: --yes`);
        process.exitCode = 1;
      } else {
        const u = deleteUser(udb, name, null);
        const germanFile = path.resolve(config.root, config.DATABASE_PATH_DE);
        if (fs.existsSync(germanFile)) {
          const gdb = new Db(germanFile);
          gdb.run('DELETE FROM users WHERE id = ?', u.id); // with its learning data of the German course
          gdb.close();
        }
        out(`Konto „${u.username}“ und alle zugehörigen Daten wurden gelöscht.`);
      }
    } else {
      out(`Unbekannter Befehl: ${cmd}`);
      process.exitCode = 1;
    }
  } catch (e) {
    out(e instanceof HttpError ? e.message : `Fehler: ${e instanceof Error ? e.message : String(e)}`);
    process.exitCode = 1;
  }
  udb.close();
  process.exit();
}

const db = new Db(file);
const applied = migrate(db);
out(applied.length ? `Migrationen angewendet: ${applied.join(', ')}` : 'Datenbankschema ist aktuell.');
if (cmd === 'seed' || cmd === 'reset' || cmd === 'migrate') {
  const r = seedContent(db, cmd === 'seed');
  out(r.seeded ? `Inhalte (Version ${r.version}) eingespielt.` : `Inhalte sind aktuell (Version ${r.version}).`);
}
db.close();
