/**
 * Automatic backup at server start: at most one copy per day in
 * `<database folder>/backups/auto-YYYY-MM-DD.db` (1.1.0: other databases than norsk.db in their own subfolder, e.g.
 * `backups/deutsch/`), the oldest beyond `keep`
 * are removed. Manual backups (`npm run db:backup`) are not touched.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Db } from './database.ts';

const AUTO_PATTERN = /^auto-\d{4}-\d{2}-\d{2}\.db$/;

export interface AutoBackupResult {
  created: string | null;
  removed: string[];
  dir: string;
}

function localDate(d: Date): string {
  const p = (n: number): string => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Creates a consistent copy (if none exists today yet) and cleans up old ones. */
export function autoBackup(db: Db, dbFile: string, keep: number, now: Date = new Date()): AutoBackupResult | null {
  if (keep <= 0 || dbFile === ':memory:') return null;
  const base = path.basename(dbFile, path.extname(dbFile));
  const dir = base === 'norsk' ? path.join(path.dirname(dbFile), 'backups') : path.join(path.dirname(dbFile), 'backups', base);
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, `auto-${localDate(now)}.db`);
  let created: string | null = null;
  if (!fs.existsSync(target)) {
    // VACUUM INTO writes a complete, self-consistent copy (also in WAL mode)
    db.exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`);
    created = target;
  }
  const autos = fs
    .readdirSync(dir)
    .filter((f) => AUTO_PATTERN.test(f))
    .sort(); // the date format sorts chronologically
  const removed: string[] = [];
  for (const f of autos.slice(0, Math.max(0, autos.length - keep))) {
    fs.rmSync(path.join(dir, f), { force: true });
    removed.push(f);
  }
  return { created, removed, dir };
}
