/**
 * Phone app / HTML version, data safety (review 2026-12-29): a backup file is checked completely before it replaces the
 * learning data, deleting works with a word of every interface language, „delete everything“ also forgets the shared name,
 * the cookie of the PC version is not set in the phone app, and the texts of the rescue page are translated.
 */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { backupSummary, checkBackupFile, emptyData, LocalBackend, validateBackup, type LocalData } from '../../src/client/local/backend.ts';
import { DELETE_WORDS, isDeleteWord } from '../../src/client/local/delete-word.ts';
import { rememberName, sharedName } from '../../src/client/local/shared-name.ts';
import { ApiError } from '../../src/client/lib/api.ts';
import { EN } from '../../src/client/i18n/en.ts';
import { NO } from '../../src/client/i18n/no.ts';
import { simulateDays } from '../simulate.ts';

const SRC = path.resolve(import.meta.dirname, '../../src');
const be = new LocalBackend(emptyData());
simulateDays(be, 12);
const real = (): LocalData => JSON.parse(JSON.stringify(be.data)) as LocalData;
/** A real backup with one part changed. */
const broken = (change: (d: Record<string, unknown>) => void): unknown => {
  const d = real() as unknown as Record<string, unknown>;
  change(d);
  return d;
};
const first = (d: Record<string, unknown>, list: string): Record<string, unknown> => (d[list] as Record<string, unknown>[])[0]!;

test('restore: a real backup after days of learning is accepted unchanged', () => {
  assert.ok(be.data.attempts.length > 50 && be.data.cards.length > 5 && be.data.sessions.length >= 12, 'the simulation produced learning data');
  const checked = checkBackupFile(real());
  assert.deepEqual(checked, real());
  const s = backupSummary(checked);
  assert.equal(s.cards, be.data.cards.length);
  assert.equal(s.answers, be.data.attempts.length);
  assert.ok(s.lessons >= 1);
  assert.match(s.createdAt ?? '', /^\d{4}-\d{2}-\d{2}T/);
  // an empty course is a valid backup too, and fields of a newer version stay in the data
  assert.equal(backupSummary(checkBackupFile(emptyData())).createdAt, null);
  assert.equal((checkBackupFile({ ...real(), fromLater: { a: 1 } }) as unknown as { fromLater: unknown }).fromLater !== undefined, true);
});

test('restore: broken files are rejected with a translated message instead of being stored', () => {
  const cases: [string, unknown][] = [
    ['profile null', broken((d) => (d.profile = null))],
    ['profile without name', broken((d) => (d.profile = { targetLevel: 'B2' }))],
    ['settings as text', broken((d) => (d.settings = 'dark'))],
    ['setting of the wrong type', broken((d) => ((d.settings as Record<string, unknown>).defaultMinutes = '15'))],
    ['card without due date', broken((d) => delete first(d, 'cards').due)],
    ['card without creation date', broken((d) => delete first(d, 'cards').createdAt)],
    ['card as text', broken((d) => ((d.cards as unknown[])[0] = 'x'))],
    ['session without steps', broken((d) => delete first(d, 'sessions').steps)],
    ['answer without exercise', broken((d) => delete first(d, 'attempts').exerciseId)],
    ['lesson progress as list', broken((d) => (d.lessonProgress = []))],
    ['lesson with unknown status', broken((d) => (d.lessonProgress = { 'a0-01': { status: 'fertig' } }))],
    ['own texts as text', broken((d) => (d.userTexts = 'x'))],
    ['list missing', broken((d) => delete d.reviews)],
    ['other format', broken((d) => (d.format = 'anders'))],
    ['not an object', 'x'],
    ['nothing', null],
  ];
  for (const [name, file] of cases) {
    assert.throws(
      () => checkBackupFile(file),
      (e: unknown) => {
        assert.ok(e instanceof ApiError, name);
        assert.equal(e.code, 'bad_backup', name);
        assert.equal(e.status, 400, name);
        // dynamic texts of the rough check („Sicherung unvollständig (x)“) existed before; the new message is translated
        if (!/^Sicherung unvollständig|keine Sicherungsdatei/.test(e.message)) {
          assert.ok(EN[e.message], `English: ${e.message}`);
          assert.ok(NO[e.message], `Norwegian: ${e.message}`);
        }
        // only the name of the part is reported, never content of the file
        for (const i of e.issues) assert.match(i, /^\([a-zA-Z, ]+\)$/, name);
        return true;
      },
      name,
    );
  }
});

test('stored data without profile or settings are not adopted at the start (rescue page instead of a broken app)', () => {
  assert.throws(() => validateBackup(broken((d) => (d.profile = null))), /unvollständig \(profile\)/);
  assert.throws(() => validateBackup(broken((d) => (d.settings = []))), /unvollständig \(settings\)/);
  assert.deepEqual(validateBackup(real()), real());
});

test('deleting: the word of every interface language counts, also in lower case', () => {
  assert.deepEqual([...DELETE_WORDS], ['LÖSCHEN', 'DELETE', 'SLETT']);
  for (const w of ['LÖSCHEN', 'löschen', 'DELETE', 'Delete', 'SLETT', ' slett ']) assert.equal(isDeleteWord(w), true, w);
  for (const w of ['', 'LOSCHEN', 'ja', 'DELETE!', undefined, 5]) assert.equal(isDeleteWord(w), false, String(w));
  // the hints name the word of their language
  assert.match(EN['Zur Bestätigung LÖSCHEN eingeben']!, /DELETE/);
  assert.match(NO['Zur Bestätigung LÖSCHEN eingeben']!, /SLETT/);
  assert.match(EN['Bitte zur Bestätigung LÖSCHEN eingeben.']!, /DELETE/);
  assert.match(NO['Bitte zur Bestätigung LÖSCHEN eingeben.']!, /SLETT/);
  const b = new LocalBackend(real());
  assert.throws(() => b.handle('POST', '/api/account/delete', { scope: 'learning', confirm: 'nein' }), /LÖSCHEN eingeben/);
  assert.ok(b.data.attempts.length > 0, 'nothing deleted without the word');
  b.handle('POST', '/api/account/delete', { scope: 'learning', confirm: 'slett' });
  assert.equal(b.data.attempts.length, 0);
});

test('„delete everything“ in the phone app also forgets the name shared with the other course', () => {
  const store = new Map<string, string>();
  const g = globalThis as { localStorage?: unknown };
  const had = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } });
  try {
    rememberName('Kari');
    const b = new LocalBackend(real());
    b.data.profile.displayName = 'Kari';
    // only the learning data: name and settings stay
    b.handle('POST', '/api/account/delete', { scope: 'learning', confirm: 'DELETE' });
    assert.equal(b.data.profile.displayName, 'Kari');
    assert.equal(sharedName(), 'Kari');
    b.handle('POST', '/api/account/delete', { scope: 'account', confirm: 'DELETE' });
    assert.equal(sharedName(), null);
    assert.notEqual(b.data.profile.displayName, 'Kari');
    assert.equal(b.data.cards.length, 0);
  } finally {
    if (had) Object.defineProperty(globalThis, 'localStorage', had);
    else delete g.localStorage;
  }
});

test('the course cookie is only set in the PC version', () => {
  const main = fs.readFileSync(path.join(SRC, 'client/main.tsx'), 'utf8');
  assert.equal(main.match(/document\.cookie/g)?.length, 1);
  assert.match(main, /if \(document\.documentElement\.dataset\.app === 'server'\) \{\r?\n(?:\s*\/\/[^\n]*\n)*\s*document\.cookie = `vennskap_course=[^\n]*\n\s*await import\('\.\/main-server\.tsx'\);\r?\n\s*\} else await import\('\.\/main-local\.tsx'\);/);
  for (const file of ['client/main-local.tsx', 'client/local/storage.ts', 'client/local/backend.ts', 'client/local/Rescue.tsx']) assert.doesNotMatch(fs.readFileSync(path.join(SRC, file), 'utf8'), /document\.cookie/, file);
});

test('rescue page: every text exists in English and Norwegian, and unreadable data lead to it', () => {
  const rescue = fs.readFileSync(path.join(SRC, 'client/local/Rescue.tsx'), 'utf8');
  const keys = [...rescue.matchAll(/\bt\('((?:[^'\\]|\\.)+)'/g)].map((m) => m[1]!);
  assert.ok(keys.length >= 15, `${keys.length} texts found`);
  const ph = (s: string): string => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const k of keys) {
    assert.ok(EN[k], `English: ${k}`);
    assert.ok(NO[k], `Norwegian: ${k}`);
    assert.equal(ph(EN[k]!), ph(k), k);
    assert.equal(ph(NO[k]!), ph(k), k);
  }
  const local = fs.readFileSync(path.join(SRC, 'client/main-local.tsx'), 'utf8');
  assert.match(local, /e instanceof UnreadableError/);
  assert.doesNotMatch(local, /Bitte öffne die Datei in Chrome, Edge oder Firefox/);
  // a missing piece or a wrong format is reported as „unreadable“, not as „no storage“
  assert.match(fs.readFileSync(path.join(SRC, 'client/local/storage.ts'), 'utf8'), /failed = \{ error: new UnreadableError\(/);
});
