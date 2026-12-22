/** Old learning data of the phone app are put away in pieces (1.7.0): nothing may be lost or stay behind the state in memory. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pack, piecesOf, unpack, type Piece } from '../../src/client/local/archive.ts';
import { emptyData, LocalBackend, validateBackup, type LocalData } from '../../src/client/local/backend.ts';
import { simulateDays } from '../simulate.ts';

/** Behaves like storage.ts, with a Map instead of IndexedDB. */
class Store {
  saved = new Map<string, unknown>();
  written = 0;
  pieces: Piece[] = [];
  save(be: LocalBackend): void {
    const p = pack(be.data as unknown as Record<string, unknown>, be.takeOldChanged() ? [] : this.pieces);
    for (const w of p.write) this.saved.set(w.key, structuredClone(w.items));
    this.written += p.write.length;
    // the recent part is saved completely every time, only the pieces can fall behind – they are the copies that matter
    this.saved.set('data', p.data);
    this.pieces = p.pieces;
  }
  load(): LocalData {
    return validateBackup(unpack(this.saved.get('data'), (k) => this.saved.get(k) as unknown[] | undefined));
  }
}

const be = new LocalBackend(emptyData());
const store = new Store();
const days = 90;

test('three months of learning: after every day the saved form gives back exactly what is in memory', () => {
  simulateDays(be, days, {
    afterCall: () => store.save(be),
    afterDay: (day) => {
      if (day % 10 === 9) assert.deepEqual(store.load(), be.data, `day ${day + 1}`);
    },
  });
  assert.ok(be.data.attempts.length > 700, `${be.data.attempts.length} answers`);
  const data = store.saved.get('data') as LocalData;
  assert.ok(data.attempts.length < 500 && data.reviews.length < 500 && data.sessions.length < 50, 'only recent entries are saved with every answer');
  assert.ok(store.written < 15, `${store.written} pieces, not one per answer`);
});

test('an old answer graded differently and an old session opened again are saved, too', () => {
  const old = be.data.attempts.find((a) => a.result === 'incorrect')!;
  assert.ok(be.data.attempts.indexOf(old) < 100);
  be.handle('POST', `/api/attempts/${old.id}/override`, { correct: true });
  store.save(be);
  const back = store.load();
  assert.equal(back.attempts.find((a) => a.id === old.id)!.result, 'correct');
  assert.deepEqual(back, be.data);
  const abandoned = be.data.sessions.find((s) => s.status === 'abandoned')!;
  be.handle('GET', `/api/sessions/${abandoned.id}`, undefined);
  store.save(be);
  assert.deepEqual(store.load(), be.data);
});

test('data from before 1.7.0 are read as they are and put away with the next save', () => {
  const before = structuredClone(be.data);
  assert.deepEqual(piecesOf(before), []);
  assert.deepEqual(unpack(before, () => undefined), before);
  const p = pack(before as unknown as Record<string, unknown>, []);
  assert.ok(p.write.length > 3);
  assert.ok(JSON.stringify(p.data).length < JSON.stringify(before).length / 2);
  assert.deepEqual(before, be.data, 'the state in memory is not touched');
});

test('a missing piece is an error and not silently lost progress; a backup never names pieces', () => {
  assert.throws(() => unpack(store.saved.get('data'), () => undefined), /Archiv unvollständig/);
  assert.ok(!('archive' in (be.handle('GET', '/api/export', undefined).data as object)));
  assert.ok(!('archive' in validateBackup(store.saved.get('data'))));
});

test('an open session is never put away', () => {
  const s = (status: string) => ({ status });
  const p = pack({ sessions: [...Array.from({ length: 10 }, () => s('completed')), s('active'), ...Array.from({ length: 80 }, () => s('completed'))] }, []);
  assert.equal(p.pieces.reduce((n, x) => n + x.count, 0), 10);
});
