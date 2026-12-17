/**
 * Interface texts are loaded only when needed: each language is a file of its own (course().loadPack). `t()` reads the pack
 * of the current language; a missing text falls back to the source text, nothing breaks.
 */
import { course } from '../../course/current.ts';
import type { UiLang, UiPack } from '../../course/types.ts';

const EMPTY: UiPack = { ui: {}, fixes: {}, learning: {}, meanings: {} };
const packs = new Map<UiLang, UiPack>();
let active: UiPack = EMPTY;
let activeLang: UiLang | null = null;
let version = 0;

function activate(lang: UiLang): void {
  const p = packs.get(lang) ?? EMPTY;
  if (p === active && lang === activeLang) return;
  active = p;
  activeLang = lang;
  version++;
}
export function registerPack(lang: UiLang, p: UiPack): void {
  packs.set(lang, p);
  if (activeLang === lang) {
    active = p;
    version++;
  }
}
/** Called by i18n/index.ts whenever the language changes. */
export const usePackOf = activate;
export const pack = (): UiPack => active;
/** Changes with every switch – caches derived from the pack compare it. */
export const packVersion = (): number => version;
export const packLoaded = (lang: UiLang): boolean => packs.has(lang);

const loading = new Map<UiLang, Promise<void>>();
export function loadPack(lang: UiLang): Promise<void> {
  if (packs.has(lang)) return Promise.resolve();
  let p = loading.get(lang);
  if (!p) {
    p = course()
      .loadPack(lang)
      .then((x) => registerPack(lang, x))
      .finally(() => loading.delete(lang));
    loading.set(lang, p);
  }
  return p;
}
