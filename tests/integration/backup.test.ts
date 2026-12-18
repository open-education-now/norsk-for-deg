import { test } from 'node:test';
import '../../src/course/use-norwegian.ts';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Db, migrate } from '../../src/server/db/database.ts';
import { autoBackup } from '../../src/server/db/backup.ts';

test('Automatic backup: one per day, old ones are cleaned up, in-memory is skipped', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'norsk-backup-'));
  const file = path.join(dir, 'norsk.db');
  const db = new Db(file);
  try {
    migrate(db);
    const day = (d: number): Date => new Date(2026, 11, d, 12, 0, 0);

    const first = autoBackup(db, file, 3, day(1));
    assert.ok(first?.created);
    assert.ok(fs.existsSync(first.created));
    // The copy is a valid database with the migrated tables
    const copy = new Db(first.created);
    assert.ok(copy.all(`SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'users'`).length === 1);
    copy.close();

    // no second copy on the same day
    assert.equal(autoBackup(db, file, 3, day(1))?.created, null);

    for (const d of [2, 3, 4, 5]) autoBackup(db, file, 3, day(d));
    const left = fs.readdirSync(path.join(dir, 'backups')).sort();
    assert.deepEqual(left, ['auto-2026-12-03.db', 'auto-2026-12-04.db', 'auto-2026-12-05.db']);

    // foreign files in the folder stay untouched
    fs.writeFileSync(path.join(dir, 'backups', 'meine-kopie.db'), 'x');
    autoBackup(db, file, 1, day(6));
    assert.ok(fs.existsSync(path.join(dir, 'backups', 'meine-kopie.db')));

    assert.equal(autoBackup(db, file, 0, day(7)), null);
    assert.equal(autoBackup(db, ':memory:', 3, day(7)), null);
  } finally {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
