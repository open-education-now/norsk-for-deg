/**
 * Entry point of the HTML version: loads the learning progress from IndexedDB, connects the
 * local API handler and renders the same app as the server version.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { getLang, initialLang, setLangValue } from './i18n/index.ts';
import { loadPack } from './i18n/registry.ts';
import { ApiError, setLocalHandler } from './lib/api.ts';
import { backupSummary, checkBackupFile, emptyData, LocalBackend, validateBackup, type LocalData } from './local/backend.ts';
import { onState, requestPersistence, StorageError, UnreadableError } from './local/storage.ts';
import { watchForUpdates } from './lib/app-update.ts';
import { loadPrerender } from './lib/tts.ts';
import { aiKeySettings } from './local/ai-settings.ts';
import { rememberName } from './local/shared-name.ts';
import type { LocalAi } from './local/ai.ts';

async function boot(): Promise<void> {
  const el = document.getElementById('root');
  if (!el) return;
  const backend = new LocalBackend(emptyData());
  let stored = false;
  const adopt = (data: unknown): object => {
    backend.data = validateBackup(data);
    stored = true;
    return backend.data;
  };
  try {
    await onState(adopt, () => ({ result: null, ...(stored ? {} : { save: backend.data }) }));
  } catch (e) {
    if (e instanceof UnreadableError) {
      // the data are there but cannot be read: say so and offer ways out – nothing is deleted or overwritten without a decision
      setLangValue(initialLang());
      await loadPack(initialLang()).catch(() => undefined);
      const { Rescue } = await import('./local/Rescue.tsx');
      createRoot(el).render(
        <StrictMode>
          <Rescue />
        </StrictMode>,
      );
      return;
    }
    if (stored) throw e;
    // no storage at all – the texts of the interface are not loaded yet, so all three languages
    el.textContent =
      'This browser does not allow the app to store data here (IndexedDB). Please leave private mode or open the app in another browser. · Denne nettleseren lar ikke appen lagre data her (IndexedDB). Gå ut av privat modus eller åpne appen i en annen nettleser. · Dieser Browser erlaubt der App hier keinen lokalen Speicher (IndexedDB). Bitte verlasse den privaten Modus oder öffne die App in einem anderen Browser.';
    return;
  }
  // 1.2.0: learners from before have their name only in their learning data – from now on the other course knows it too
  rememberName(backend.data.profile.displayName);
  void requestPersistence();

  // Process requests one after another so that saving and reading stay consistent (across tabs: onState in local/storage.ts)
  let queue: Promise<unknown> = Promise.resolve();
  const inQueue = <T,>(job: () => Promise<T>): Promise<T> => {
    const p = queue.then(job, job);
    queue = p.catch(() => undefined);
    return p;
  };
  // 0.31.0: AI tutor with the person's own key – own file, loaded on the first use. Requests to the provider take
  // seconds and must not hold up the learning data, therefore outside the queue; only saving goes through it.
  let ai: Promise<LocalAi> | null = null;
  const loadAi = (): Promise<LocalAi> =>
    (ai ??= import('./local/ai.ts').then(
      (m) =>
        new m.LocalAi(
          backend,
          (change) =>
            inQueue(() => onState(adopt, () => ({ result: change(backend), save: backend.data, oldChanged: backend.takeOldChanged() }))),
          getLang,
        ),
      (e: unknown) => {
        ai = null; // try again next time
        throw e;
      },
    ));
  const isAiPath = (path: string): boolean => /^\/api\/(tutor|ai)\/|^\/api\/reading\/(explain|texts\/[^/]+\/analyze)/.test(path) && path !== '/api/ai/status';

  setLocalHandler(async (method, path, body) => {
    if (isAiPath(path) && aiKeySettings()) {
      await inQueue(() => onState(adopt, () => ({ result: null })));
      const answer = (await loadAi()).handle(method, path, body);
      if (answer) return JSON.parse(JSON.stringify(await answer)) as unknown;
    }
    const run = async (): Promise<unknown> => {
      // restore a backup: checked completely before anything is replaced (outside the transaction, it takes a moment)
      const restore = method === 'POST' && (path === '/api/local/import' || path === '/api/local/import/check') ? checkBackupFile(body) : null;
      if (restore && path.endsWith('/check')) return backupSummary(restore);
      // what was there before – it comes back if the browser cannot store the backup
      const kept: { before: LocalData | null } = { before: null };
      try {
        const answer = await onState(adopt, () => {
          if (restore) {
            kept.before = backend.data;
            backend.data = restore;
            return { result: { ok: true } as unknown, save: backend.data };
          }
          const { data, mutated } = backend.handle(method, path, body === undefined ? undefined : JSON.parse(JSON.stringify(body)));
          return { result: data, ...(mutated ? { save: backend.data, oldChanged: backend.takeOldChanged() } : {}) };
        });
        return JSON.parse(JSON.stringify(answer)) as unknown;
      } catch (e) {
        if (kept.before) backend.data = kept.before;
        if (e instanceof StorageError) throw new ApiError(500, 'Speichern im Browser fehlgeschlagen. Bitte exportiere ein Backup (Einstellungen).', 'storage');
        throw e;
      }
    };
    return inQueue(run);
  });

  // 0.28.0: English texts are a separate file – load them first if the app starts in English
  setLangValue(initialLang());
  await loadPack(initialLang()).catch(() => undefined);
  createRoot(el).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void boot();

// Phone app: register offline storage (only possible under https or localhost); 0.18.2: notice on new versions
// 0.23.0: phone app – recordings with Piper voices (female and male), see scripts/vertonen.ts
if (document.documentElement.dataset.app === 'mobile') void loadPrerender();

if (document.documentElement.dataset.app === 'mobile' && 'serviceWorker' in navigator) {
  const register = (): void => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => watchForUpdates(reg))
      .catch(() => undefined);
  };
  // this file comes after the choice of the course (main.tsx) – the page is usually loaded by then
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
}
