/**
 * Updates of the phone app (0.18.2): the service worker loads a new version in the background and takes over at once
 * (skipWaiting + clients.claim in sw.js). The page still runs the old version until it is reloaded – so the app shows a
 * notice „Neue Version geladen – neu starten“. Learning progress stays: it is in IndexedDB, not in the app cache.
 */

declare const __APP_VERSION__: string | undefined;

/** Version of the running app (set at build time; „dev“ in tests). */
export const APP_VERSION: string = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev';

/** Event on `window` when a new version has taken over and a restart shows it. */
export const UPDATE_READY_EVENT = 'norsk:update-ready';

/** A new version has taken over and this page still runs the old one. Stays true until the restart. */
let ready = false;
function announce(): void {
  ready = true;
  window.dispatchEvent(new Event(UPDATE_READY_EVENT));
}

/** „Hinweis schließen“ means „later“ (1.7.1): the notice comes back when the app is opened again after this time, at the latest after an hour. */
export const NOTICE_PAUSE_MS = 10 * 60_000;
export const NOTICE_AGAIN_MS = 60 * 60_000;
export const noticeDue = (closedAt: number, now: number, returned: boolean): boolean => now - closedAt >= (returned ? NOTICE_PAUSE_MS : NOTICE_AGAIN_MS);

/**
 * A sleeping app can miss the change (iPhone). The names of the stored app files tell it as well: sw.js deletes the files of the
 * old version when the new one takes over. While a new version is still loading, the old files are there – then nothing is ready yet.
 */
export function newerVersionStored(cacheNames: string[], running = APP_VERSION): boolean {
  const app = cacheNames.filter((n) => n.startsWith('norsk-app-'));
  return app.length > 0 && !app.some((n) => n.startsWith(`norsk-app-${running}-`));
}

/**
 * 1.0.0: called first thing at the start of the page. The rest of the app is loaded only after the choice of the course; a new
 * version that takes over in the meantime would otherwise go unnoticed (no notice, old version keeps running until the next start).
 */
export function watchFromStart(sw: ServiceWorkerContainer = navigator.serviceWorker): void {
  if (!sw.controller) return;
  sw.addEventListener(
    'controllerchange',
    announce,
    { once: true },
  );
}

/** Is a restart due? Also true if the new version took over before the notice was on the screen. */
export const updateReady = (): boolean => ready;

/**
 * Watches for new versions. `hadController`: the page was already controlled by a service worker when it loaded –
 * only then is a change of controller an update (the very first installation is not).
 */
export function watchForUpdates(reg: ServiceWorkerRegistration, sw: ServiceWorkerContainer = navigator.serviceWorker): () => void {
  const hadController = !!sw.controller;
  const onChange = (): void => {
    if (hadController) announce();
  };
  sw.addEventListener('controllerchange', onChange);
  // Check again when the app comes back to the foreground and every hour while it stays open
  const check = (): void => {
    void reg.update().catch(() => undefined);
    if (hadController && !ready && typeof caches !== 'undefined') void caches.keys().then((names) => newerVersionStored(names) && announce(), () => undefined);
  };
  const onVisible = (): void => {
    if (document.visibilityState === 'visible') check();
  };
  document.addEventListener('visibilitychange', onVisible);
  const timer = window.setInterval(check, 60 * 60 * 1000);
  return () => {
    sw.removeEventListener('controllerchange', onChange);
    document.removeEventListener('visibilitychange', onVisible);
    window.clearInterval(timer);
  };
}

export type UpdateResult = 'ready' | 'current' | 'failed';

/**
 * „Nach Updates suchen“ in the settings (1.7.2). „ready“ only when the new version is stored completely and a restart really shows it;
 * „failed“ = no connection or the download broke off – never „you have the newest version“ without having asked.
 */
export async function searchForUpdate(sw: ServiceWorkerContainer = navigator.serviceWorker, patienceMs = 120_000): Promise<UpdateResult> {
  if (ready) return 'ready';
  try {
    const reg = await sw.getRegistration();
    if (!reg) return 'failed';
    const before = reg.active;
    await reg.update();
    const next = reg.installing ?? reg.waiting ?? (reg.active !== before ? reg.active : null);
    if (next) {
      const done = await new Promise<boolean>((resolve) => {
        const look = (): void => {
          if (next.state === 'activated') resolve(true);
          else if (next.state === 'redundant') resolve(false);
        };
        next.addEventListener('statechange', look);
        setTimeout(() => resolve(false), patienceMs);
        look();
      });
      if (!done) return 'failed';
      announce();
    }
    return updateReady() ? 'ready' : 'current';
  } catch {
    return 'failed';
  }
}
