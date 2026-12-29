/**
 * One course of the PC version (started by src/server/main.ts with `--kurs=…`): migrate + seed its database, then answer
 * on 127.0.0.1:INTERNAL_PORT. The front door reports addresses, https and the AI; this process only reports its port.
 */
import http from 'node:http';
import path from 'node:path';
import { course } from '../course/current.ts';
import { loadConfig } from './config.ts';
import { createApp } from './app.ts';
import { autoBackup } from './db/backup.ts';
import { Db } from './db/database.ts';
import { usageOfFile } from './ai/service.ts';

const config = loadConfig();
const dbFile = path.resolve(config.root, course().id === 'de' ? config.DATABASE_PATH_DE : config.DATABASE_PATH);
const database = new Db(dbFile);

// Backup before the migrations: this keeps the state from before an update
let backup = '';
try {
  const r = autoBackup(database, dbFile, config.BACKUP_KEEP);
  backup = r ? `${r.created ? 'heute angelegt' : 'heute schon vorhanden'} – ${r.dir} (behalte ${config.BACKUP_KEEP})` : 'aus (BACKUP_KEEP=0)';
} catch (e) {
  // A failed backup must not prevent the start
  backup = `fehlgeschlagen: ${e instanceof Error ? e.message : String(e)}`;
}

// 1.2.0: one account for both courses – the German course checks sign-ins in the database of the Norwegian course, which the
// front door has started (and migrated) before it
const accounts = course().id === 'de' ? new Db(path.resolve(config.root, config.DATABASE_PATH)) : undefined;
// budget of the whole PC (AI_BUDGET_TOTAL_USD): the Norwegian course also counts the AI usage of the German course (its file is
// only read); the German course gets the usage of the Norwegian one through the shared accounts
const otherUsage = course().id === 'de' ? [] : [usageOfFile(path.resolve(config.root, config.DATABASE_PATH_DE))];
const { handler, db, tts, sync } = createApp({ config, db: database, otherUsage, ...(accounts ? { accounts } : {}) });
const accountInfo = [
  sync.adopted.length ? `übernommen: ${sync.adopted.join(', ')}` : '',
  sync.renamed.length ? `umbenannt (Name schon vergeben): ${sync.renamed.join(', ')}` : '',
  sync.removed.length ? `gelöscht (Konto gibt es nicht mehr): ${sync.removed.join(', ')}` : '',
].filter(Boolean).join(' · ');
const server = http.createServer(handler);

server.listen(config.INTERNAL_PORT ?? 0, '127.0.0.1', () => {
  const port = (server.address() as { port: number }).port;
  const info = {
    type: 'ready',
    course: course().id,
    port,
    database: path.relative(config.root, dbFile),
    backup,
    accounts: accountInfo,
    tts: tts.available ? `Piper (lokal) – ${tts.voices.map((v) => v.label).join(', ')}` : course().id === 'de' ? 'Aufnahmen und Stimmen des Geräts' : 'Stimmen des Browsers',
  };
  if (process.send) process.send(info);
  else process.stdout.write(`${JSON.stringify(info)}\n`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  process.stderr.write(`  Kurs ${course().id}: Server konnte nicht starten: ${err.message}\n`);
  process.exit(1);
});

const shutdown = (): void => {
  server.close(() => {
    db.close();
    accounts?.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 2000).unref();
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('disconnect', shutdown);
