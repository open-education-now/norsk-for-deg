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
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB nicht verfügbar'));
  });
}

let dbPromise: Promise<IDBDatabase> | null = null;
const db = (): Promise<IDBDatabase> => (dbPromise ??= open());

export async function loadState<T>(): Promise<T | null> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const req = d.transaction(STORE, 'readonly').objectStore(STORE).get(KEY);
    req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
    req.onerror = () => reject(req.error ?? new Error('Lesen fehlgeschlagen'));
  });
}

export const saveState = (value: unknown): Promise<void> => put(KEY, value);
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
