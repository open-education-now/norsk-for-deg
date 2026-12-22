/**
 * Persistence of the HTML version in IndexedDB (larger and more robust than localStorage).
 * Every change is saved immediately; in addition the browser is asked for
 * persistent storage (navigator.storage.persist).
 */
import { course } from '../../course/current.ts';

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

/** Number of the last saved state; every save gets a new one, so another open tab notices the change (1.5.1). */
const REVISION = 'revision';
/** Revision this tab has in memory; undefined = nothing read yet. */
let known: string | null | undefined;

/**
 * One step on the learning data (1.5.1). Several tabs share one stored state; before, each saved its own copy and wiped out
 * what the other had learned. Now everything happens in ONE write transaction – the browser lets only one at a time run,
 * across all tabs: if another tab has saved in the meantime its state is taken over first (`adopt`), then `job` runs and
 * its result is saved. `job` must not wait for anything (the transaction would end).
 */
export async function onState<T>(adopt: (stored: unknown) => void, job: () => { result: T; save?: unknown }): Promise<T> {
  const d = await db();
  return new Promise<T>((resolve, reject) => {
    const tx = d.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    let result: { value: T } | null = null;
    let failed: { error: unknown } | null = null;
    let saved: string | null = null;
    const run = (): void => {
      let r: { result: T; save?: unknown };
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
        store.put(r.save, KEY);
        store.put(saved, REVISION);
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
        try {
          if (data.result !== undefined) adopt(data.result);
          known = current;
        } catch (error) {
          failed = { error };
          return;
        }
        run();
      };
    };
    tx.oncomplete = () => {
      if (saved) known = saved;
      if (result && !failed) resolve(result.value);
      else reject(failed?.error ?? new StorageError('Speichern fehlgeschlagen'));
    };
    tx.onabort = () => reject(failed?.error ?? new StorageError(tx.error?.message ?? 'Speichern fehlgeschlagen'));
  });
}

/** Switch and texts of the app's own reminder (lib/reminder.ts) – read by the service worker (0.31.0). */
export const saveReminderState = (value: { on: boolean; title: string; body: string }): Promise<void> => put('reminder', value);

async function put(key: string, value: unknown): Promise<void> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Speichern fehlgeschlagen'));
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
