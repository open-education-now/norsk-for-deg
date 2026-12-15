/**
 * English texts are loaded only when needed (0.28.0): they make up about a third of the app (≈ 700 KB) but only
 * people with the English interface need them. `loadEnglish()` loads `en-pack.ts` as its own file; t() and
 * localizeContent() read the registered maps. Without English loaded, everything stays German (nothing breaks).
 */
export interface EnglishPack {
  /** interface texts (i18n/en.ts incl. headings of the content) */
  ui: Record<string, string>;
  /** hand corrections (i18n/en-korrekturen.ts) – take precedence */
  fixes: Record<string, string>;
  /** machine translations of the learning content (i18n/en-learning.ts) */
  learning: Record<string, string>;
  /** meanings that are also Norwegian words – only for fields that hold a meaning (EN_MEANINGS) */
  meanings: Record<string, string>;
}

let pack: EnglishPack = { ui: {}, fixes: {}, learning: {}, meanings: {} };
let version = 0;

export function registerEnglish(p: EnglishPack): void {
  pack = p;
  version++;
}
export const english = (): EnglishPack => pack;
/** Changes with every registration – caches derived from the maps compare it. */
export const englishVersion = (): number => version;
export const englishLoaded = (): boolean => version > 0;

let loading: Promise<void> | null = null;
/** Loads the English texts once (own file in the phone app/PC version, already contained in the HTML file). */
export function loadEnglish(): Promise<void> {
  if (englishLoaded()) return Promise.resolve();
  loading ??= import('./en-pack.ts').then(
    () => undefined,
    (e: unknown) => {
      loading = null; // try again next time
      throw e;
    },
  );
  return loading;
}
