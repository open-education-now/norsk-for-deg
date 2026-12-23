/**
 * „Add to the home screen“ (1.9.0): which device and browser is this, and does the browser offer to install by itself?
 * Used by the start page, too – nothing here may read `course()`.
 */
import { useSyncExternalStore } from 'react';

export type InstallDevice = 'ios' | 'android' | 'other';
/** `embedded` = browser inside another app (Instagram, Facebook …): nothing can be installed from there. */
export type InstallBrowser = 'safari' | 'chrome' | 'samsung' | 'embedded' | 'other';

export function detectDevice(ua: string, touchPoints = 0): InstallDevice {
  if (/Android/i.test(ua)) return 'android';
  // an iPad calls itself a Mac, but has a touch screen
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)) return 'ios';
  return 'other';
}

export function detectBrowser(ua: string, touchPoints = 0): InstallBrowser {
  const device = detectDevice(ua, touchPoints);
  if (/FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|BytedanceWebview|Snapchat|Pinterest|LinkedInApp|\bLine\//i.test(ua)) return 'embedded';
  if (device === 'android') return /; wv\)/.test(ua) ? 'embedded' : /SamsungBrowser/i.test(ua) ? 'samsung' : /Firefox|OPR\/|EdgA/i.test(ua) ? 'other' : /Chrome\//.test(ua) ? 'chrome' : 'other';
  if (device === 'ios') return /CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|DuckDuckGo/i.test(ua) ? 'other' : /Safari\//.test(ua) ? 'safari' : 'embedded';
  return 'other';
}

export const thisDevice = (): InstallDevice => detectDevice(navigator.userAgent, navigator.maxTouchPoints);
export const thisBrowser = (): InstallBrowser => detectBrowser(navigator.userAgent, navigator.maxTouchPoints);

/** Started from the home screen (installed web app)? */
export function isStandalone(): boolean {
  try {
    return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  } catch {
    return false;
  }
}

/** The guide is offered where it helps: the phone app in the browser of a phone or tablet. */
export function installPossible(): boolean {
  return document.documentElement.dataset.app === 'mobile' && thisDevice() !== 'other' && !isStandalone();
}

/** Event of Chrome, Edge and Samsung Internet; Safari and Firefox do not have it. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
let offer: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const tell = (): void => listeners.forEach((l) => l());

/** Called once at the start: the event comes early and only once. */
export function watchInstall(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    offer = e as InstallPromptEvent;
    tell();
  });
  window.addEventListener('appinstalled', () => {
    offer = null;
    installed = true;
    tell();
  });
}

const subscribe = (l: () => void): (() => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** `offered`: the browser can show its own install window. `installed`: that has just happened. */
export function useInstallOffer(): 'offered' | 'installed' | 'none' {
  return useSyncExternalStore(subscribe, () => (installed ? 'installed' : offer ? 'offered' : 'none'));
}

/** Opens the install window of the browser. An offer can only be used once. */
export async function installNow(): Promise<void> {
  const e = offer;
  if (!e) return;
  offer = null;
  try {
    await e.prompt();
    await e.userChoice;
  } catch {
    /* the steps are still there */
  }
  tell();
}
