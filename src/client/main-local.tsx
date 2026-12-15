/**
 * Entry point of the HTML version: loads the learning progress from IndexedDB, connects the
 * local API handler and renders the same app as the server version.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { initialLang } from './i18n/index.ts';
import { loadEnglish } from './i18n/registry.ts';
import { ApiError, setLocalHandler } from './lib/api.ts';
import { emptyData, LocalBackend, validateBackup, type LocalData } from './local/backend.ts';
import { loadState, requestPersistence, saveState } from './local/storage.ts';
import { watchForUpdates } from './lib/app-update.ts';
import { loadPrerender } from './lib/tts.ts';

async function boot(): Promise<void> {
  const el = document.getElementById('root');
  if (!el) return;
  let stored: LocalData | null = null;
  try {
    stored = await loadState<LocalData>();
  } catch {
    el.textContent = 'Dein Browser erlaubt hier keinen lokalen Speicher (IndexedDB). Bitte öffne die Datei in Chrome, Edge oder Firefox und nicht im privaten Modus.';
    return;
  }
  const backend = new LocalBackend(stored ? validateBackup(stored) : emptyData());
  if (!stored) await saveState(backend.data);
  void requestPersistence();

  // Process requests one after another so that saving and reading stay consistent
  let queue: Promise<unknown> = Promise.resolve();
  setLocalHandler((method, path, body) => {
    const run = async (): Promise<unknown> => {
      if (method === 'POST' && path === '/api/local/import') {
        backend.data = validateBackup(body);
        await saveState(backend.data);
        return { ok: true };
      }
      const { data, mutated } = backend.handle(method, path, body === undefined ? undefined : JSON.parse(JSON.stringify(body)));
      if (mutated) {
        try {
          await saveState(backend.data);
        } catch {
          throw new ApiError(500, 'Speichern im Browser fehlgeschlagen. Bitte exportiere ein Backup (Einstellungen).', 'storage');
        }
      }
      return JSON.parse(JSON.stringify(data));
    };
    const p = queue.then(run, run);
    queue = p.catch(() => undefined);
    return p;
  });

  // 0.28.0: English texts are a separate file – load them first if the app starts in English
  if (initialLang() === 'en') await loadEnglish().catch(() => undefined);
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
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => watchForUpdates(reg))
      .catch(() => undefined);
  });
}
