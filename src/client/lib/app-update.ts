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

let earlyReady = false;

/**
 * 1.0.0: called first thing at the start of the page. The rest of the app is loaded only after the choice of the course; a new
 * version that takes over in the meantime would otherwise go unnoticed (no notice, old version keeps running until the next start).
 */
export function watchFromStart(sw: ServiceWorkerContainer = navigator.serviceWorker): void {
  if (!sw.controller) return;
  sw.addEventListener(
    'controllerchange',
    () => {
      earlyReady = true;
      window.dispatchEvent(new Event(UPDATE_READY_EVENT));
    },
    { once: true },
  );
}

/** A new version took over before the notice was on the screen. */
export const updateReadyBeforeStart = (): boolean => earlyReady;

/**
 * Watches for new versions. `hadController`: the page was already controlled by a service worker when it loaded –
 * only then is a change of controller an update (the very first installation is not).
 */
export function watchForUpdates(reg: ServiceWorkerRegistration, sw: ServiceWorkerContainer = navigator.serviceWorker): () => void {
  const hadController = !!sw.controller;
  const onChange = (): void => {
    if (hadController) window.dispatchEvent(new Event(UPDATE_READY_EVENT));
  };
  sw.addEventListener('controllerchange', onChange);
  // Check again when the app comes back to the foreground and every hour while it stays open
  const check = (): void => {
    void reg.update().catch(() => undefined);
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
