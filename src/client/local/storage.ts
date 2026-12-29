/**
 * Persistence of the HTML version in IndexedDB (larger and more robust than localStorage).
 * Every change is saved immediately; in addition the browser is asked for
 * persistent storage (navigator.storage.persist).
 */
import { course } from '../../course/current.ts';
import { pack, PIECE_PREFIX, piecesOf, unpack, type Piece } from './archive.ts';

const DB_NAME = course().storage.db;
const STORE = 'state';
const KEY = 'data';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => {
      // the system can close the connection (iPhone, app long in the background) – then open it again next time
      req.result.onclose = () => (dbPromise = null);
      resolve(req.result);
    };
    req.onerror = () => reject(req.error ?? new Error('IndexedDB nicht verfügbar'));
  });
}

let dbPromise: Promise<IDBDatabase> | null = null;
const db = (): Promise<IDBDatabase> =>
  (dbPromise ??= open().catch((e: unknown) => {
    dbPromise = null;
    throw e;
  }));

/** Stands for „the browser could not store it“ – in contrast to an error of the request itself. */
export class StorageError extends Error {}

/** The stored learning data are there but cannot be read (a piece is missing, wrong format) – nothing was changed. */
export class UnreadableError extends Error {}

/** Number of the last saved state; every save gets a new one, so another open tab notices the change (1.5.1). */
const REVISION = 'revision';
/** Revision this tab has in memory; undefined = nothing read yet. */
let known: string | null | undefined;
/** What is already put away (archive.ts) of which state object. A new object (backup read in, everything deleted) is not in here and is written anew. */
let putAway = new WeakMap<object, Piece[]>();
/** Pieces already read – they never change, so taking over from another tab only reads what is new. */
let pieceCache = new Map<string, unknown[]>();

/**
 * One step on the learning data (1.5.1). Several tabs share one stored state; before, each saved its own copy and wiped out
 * what the other had learned. Now everything happens in ONE write transaction – the browser lets only one at a time run,
 * across all tabs: if another tab has saved in the meantime its state is taken over first (`adopt`), then `job` runs and
 * its result is saved. `job` must not wait for anything (the transaction would end).
 * `adopt` returns the object the state now lives in. `oldChanged`: something that may already be put away was changed – write all pieces anew.
 */
export async function onState<T>(adopt: (stored: unknown) => object, job: () => { result: T; save?: object; oldChanged?: boolean }): Promise<T> {
  const d = await db();
  return new Promise<T>((resolve, reject) => {
    const tx = d.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    let result: { value: T } | null = null;
    let failed: { error: unknown } | null = null;
    let saved: string | null = null;
    let after: (() => void) | null = null;
    const run = (): void => {
      let r: { result: T; save?: object; oldChanged?: boolean };
      try {
        r = job();
      } catch (error) {
        failed = { error };
        return;
      }
      result = { value: r.result };
      if (r.save === undefined) return;
      try {
        saved = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
        const state = r.save;
        const before = r.oldChanged ? undefined : putAway.get(state);
        const packed = pack(state as Record<string, unknown>, before ?? []);
        for (const w of packed.write) store.put(w.items, w.key);
        store.put(packed.data, KEY);
        store.put(saved, REVISION);
        if (!before?.length) removeOtherPieces(store, packed.pieces);
        after = () => {
          putAway.set(state, packed.pieces);
          const cache = new Map<string, unknown[]>();
          for (const p of packed.pieces) {
            const items = pieceCache.get(p.key) ?? packed.write.find((w) => w.key === p.key)?.items;
            if (items) cache.set(p.key, items);
          }
          pieceCache = cache;
        };
      } catch (error) {
        failed = { error: new StorageError(String(error)) };
        tx.abort();
      }
    };
    const revision = store.get(REVISION);
    revision.onsuccess = () => {
      const current = (revision.result as string | undefined) ?? null;
      if (known === current) return run();
      const data = store.get(KEY);
      data.onsuccess = () => {
        const pieces = piecesOf(data.result);
        const read = new Map<string, unknown[]>();
        const takeOver = (): void => {
          try {
            if (data.result !== undefined) {
              putAway.set(adopt(unpack(data.result, (key) => read.get(key))), pieces);
              pieceCache = read;
            }
            known = current;
          } catch (error) {
            failed = { error: new UnreadableError(error instanceof Error ? error.message : String(error)) };
            return;
          }
          run();
        };
        let open = pieces.length;
        if (!open) return takeOver();
        for (const p of pieces) {
          const cached = pieceCache.get(p.key);
          const get = cached ? null : store.get(p.key);
          const done = (items: unknown): void => {
            if (Array.isArray(items)) read.set(p.key, items);
            if (--open === 0) takeOver();
          };
          if (get) get.onsuccess = () => done(get.result);
          else done(cached);
        }
      };
    };
    tx.oncomplete = () => {
      if (saved) known = saved;
      after?.();
      if (result && !failed) resolve(result.value);
      else reject(failed?.error ?? new StorageError('Speichern fehlgeschlagen'));
    };
    tx.onabort = () => {
      // what is in memory is no longer certain to match the pieces – write them anew next time
      putAway = new WeakMap();
      pieceCache = new Map();
      reject(failed?.error ?? new StorageError(tx.error?.message ?? 'Speichern fehlgeschlagen'));
    };
  });
}

/** Everything the browser has stored for this course, as it is – to save it as a file when it cannot be read (rescue page). */
export async function readRaw(): Promise<Record<string, unknown>> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const keys = store.getAllKeys();
    const values = store.getAll();
    tx.oncomplete = () => resolve(Object.fromEntries(keys.result.map((k, i) => [String(k), (values.result as unknown[])[i]])));
    tx.onerror = () => reject(tx.error ?? new Error('Lesen fehlgeschlagen'));
    tx.onabort = () => reject(tx.error ?? new Error('Lesen fehlgeschlagen'));
  });
}

/**
 * Replaces the stored learning data without reading them first – only for the rescue page, when they cannot be read and
 * the person has decided so. One transaction: either everything is replaced or nothing.
 */
export async function overwriteState(state: object): Promise<void> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    try {
      const packed = pack(state as Record<string, unknown>, []);
      for (const w of packed.write) store.put(w.items, w.key);
      store.put(packed.data, KEY);
      store.put(`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`, REVISION);
      removeOtherPieces(store, packed.pieces);
    } catch (error) {
      tx.abort();
      reject(new StorageError(String(error)));
      return;
    }
    tx.oncomplete = () => {
      // this tab reads everything anew with the next step
      known = undefined;
      putAway = new WeakMap();
      pieceCache = new Map();
      resolve();
    };
    tx.onabort = () => reject(new StorageError(tx.error?.message ?? 'Speichern fehlgeschlagen'));
  });
}

/** After everything was written anew: pieces nobody refers to any more. Part of the same transaction. */
function removeOtherPieces(store: IDBObjectStore, keep: Piece[]): void {
  const wanted = new Set(keep.map((p) => p.key));
  const keys = store.getAllKeys(IDBKeyRange.bound(PIECE_PREFIX, `${PIECE_PREFIX}\uffff`));
  keys.onsuccess = () => {
    for (const k of keys.result) if (!wanted.has(String(k))) store.delete(k);
  };
}

/** Switch and texts of the app's own reminder (lib/reminder.ts) – read by the service worker (0.31.0). */
export const saveReminderState = (value: { on: boolean; title: string; body: string }): Promise<void> => put('reminder', value);

/** „Delete everything of this course“: the reminder record of this course goes too (the service worker then shows nothing for it). */
export async function forgetReminderState(): Promise<void> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete('reminder');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Löschen fehlgeschlagen'));
    tx.onabort = () => reject(tx.error ?? new Error('Löschen fehlgeschlagen'));
  });
}

async function put(key: string, value: unknown): Promise<void> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Speichern fehlgeschlagen'));
    // a full storage ends the transaction with „abort“ – without this the promise would never settle
    tx.onabort = () => reject(tx.error ?? new Error('Speichern fehlgeschlagen'));
  });
}

export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist();
  } catch {
    /* not supported */
  }
  return false;
}
