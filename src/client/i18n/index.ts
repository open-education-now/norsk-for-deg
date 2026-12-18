/**
 * Interface language (German/English). The German texts are written directly in the code and are
 * at the same time the key for the translation: `t('Übersicht')` returns „Overview“ in English.
 * If a translation is missing, the German text appears (nothing breaks).
 *
 * - Learning content is translated separately (see i18n/content.ts).
 * - Texts with placeholders: `t('{n} Min.', { n: 5 })`. Fixed messages from the server are also translated via
 *   `t()`; dictionary entries with `{…}` also match texts with inserted numbers/names.
 * - Language switch: the app re-renders (see App.tsx), `t()` reads the current language.
 */
import { course } from '../../course/current.ts';
import { isDual, loc } from '../../course/text.ts';
import type { UiLang } from '../../course/types.ts';
import { pack, packVersion, usePackOf } from './registry.ts';

export type Lang = UiLang;
export const LANG_LABELS: Record<Lang, string> = { de: 'Deutsch', en: 'English', no: 'Norsk' };

/** Current language of this browser session (switcher at the top right). */
export const SESSION_LANG_KEY = 'norsk.lang';
/**
 * Last known default language of the account – for the sign-in page before login. 1.1.0: per course (the courses offer different
 * languages); the Norwegian course keeps the names from before („norsk.defaultLang“, „norsk.langChosen“).
 */
export const defaultLangKey = (): string => `${course().storage.prefix}.defaultLang`;
/** Language chosen on the first start of this device (0.17.0), per course. */
export const langChosenKey = (): string => `${course().storage.prefix}.langChosen`;

/**
 * Was a language already chosen on this device? Devices that already know an account language count as chosen
 * (existing users do not see the language page).
 */
export function langChosen(): boolean {
  try {
    return window.localStorage.getItem(langChosenKey()) === '1' || isLang(window.localStorage.getItem(defaultLangKey()));
  } catch {
    return true;
  }
}

/** Remembers the language chosen on the first start (also as the default for the sign-in page). */
export function markLangChosen(lang: Lang): void {
  try {
    window.localStorage.setItem(langChosenKey(), '1');
    window.localStorage.setItem(defaultLangKey(), lang);
  } catch {
    /* storage not available – then the page appears again next time */
  }
}

let current: Lang = 'de';

export function getLang(): Lang {
  return current;
}
export function setLangValue(lang: Lang): void {
  current = lang;
  usePackOf(lang);
  if (typeof document !== 'undefined') document.documentElement.lang = lang === 'no' ? 'nb' : lang;
}
export const isLang = (v: unknown): v is Lang => typeof v === 'string' && (course().uiLangs as string[]).includes(v);
export const locale = (): string => (current === 'en' ? 'en-GB' : current === 'no' ? 'nb-NO' : 'de-DE');

const interpolate = (s: string, params?: Record<string, string | number>): string =>
  params ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m)) : s;

interface Pattern {
  re: RegExp;
  names: string[];
  en: string;
  /** Length of the fixed text – more specific patterns are checked first. */
  fixed: number;
  /**
   * Short patterns that start with a placeholder („{0} Tage“) only match numbers/levels –
   * otherwise German learning content like „zwei Tage“ would be half translated.
   */
  numeric: boolean;
}
const NUMERIC = /^(?:[ABC]\d|\d)[\d\s.,:%~+/–-]*$/;
let patterns: Pattern[] | null = null;
let patternsFor = -1;
const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function getPatterns(): Pattern[] {
  if (patterns && patternsFor === packVersion()) return patterns;
  patternsFor = packVersion();
  patterns = Object.entries(pack().ui)
    .filter(([de]) => /\{\w+\}/.test(de))
    .map(([de, en]) => {
      const names: string[] = [];
      const src = de
        .split(/(\{\w+\})/)
        .map((part) => {
          const m = /^\{(\w+)\}$/.exec(part);
          if (!m) return escapeRe(part);
          names.push(m[1] as string);
          return '(.+?)';
        })
        .join('');
      const fixed = de.replace(/\{\w+\}/g, '').length;
      return { re: new RegExp('^' + src + '$', 's'), names, en, fixed, numeric: de.startsWith('{') && fixed < 12 };
    })
    .sort((a, b) => b.fixed - a.fixed);
  return patterns;
}

/** Translates a German interface text into the current language. */
/**
 * Phone app (0.16.0): it uses the same interface as the HTML version but should call itself „Handy-App“ (phone app).
 */
function appWording(s: string): string {
  if (typeof document === 'undefined' || document.documentElement.dataset.app !== 'mobile') return s;
  return s
    .replace(/HTML-Version/g, 'Handy-App')
    .replace(/HTML version/g, 'phone app')
    .replace(/die Vollversion \((?:start\.bat|npm start[^)]*)\)/g, 'die Vollversion am PC')
    .replace(/the full version \((?:start\.bat|npm start[^)]*)\)/g, 'the full version on your PC')
    .replace(/in diesem Browser/g, 'auf diesem Handy')
    .replace(/in this browser/g, 'on this phone');
}

export function t(de: string, params?: Record<string, string | number>): string {
  return appWording(tRaw(isDual(de) ? loc(de, current) : de, params));
}

function tRaw(de: string, params?: Record<string, string | number>): string {
  if (current === 'de' || !de) return interpolate(de, params);
  // Spaces at the edges belong to the sentence structure (JSX), not to the key
  const lead = /^\s*/.exec(de)?.[0] ?? '';
  const trail = /\s*$/.exec(de)?.[0] ?? '';
  const key = de.trim();
  // translations corrected by hand (review list) take precedence
  const exact = pack().fixes[key] ?? pack().ui[key];
  if (exact !== undefined) return lead + interpolate(exact, params) + trail;
  if (!params) {
    for (const p of getPatterns()) {
      const m = p.re.exec(key);
      if (m && (!p.numeric || m.slice(1).every((v) => NUMERIC.test(v)))) {
        const values: Record<string, string> = {};
        p.names.forEach((n, i) => {
          values[n] = t(m[i + 1] as string);
        });
        return lead + interpolate(p.en, values) + trail;
      }
    }
  }
  return interpolate(de, params);
}

/**
 * Translates a text composed of several sentences (e.g. notes from the server) sentence by sentence.
 * Sentences without a translation (such as learning content) stay unchanged.
 */
export function tText(raw: string): string {
  const de = loc(raw, current);
  if (current === 'de' || !de) return de;
  // whole text only on an exact match – a pattern would otherwise match across sentence boundaries
  if (pack().ui[de.trim()] !== undefined) return t(de);
  return de
    .split(/(?<=[.!?)])\s+(?=[A-ZÄÖÜ„(0-9])/)
    .map((part) => t(part))
    .join(' ');
}

/** Object with German labels that are translated when read (e.g. AREA_LABELS[area]). */
export function translated<T extends Record<string, string>>(labels: T): T {
  return new Proxy(labels, {
    get: (target, prop, receiver) => {
      const v = Reflect.get(target, prop, receiver) as unknown;
      return typeof v === 'string' ? t(v) : v;
    },
  });
}

/** Start language: session (switcher) → account default → last known default → German. */
export function initialLang(accountDefault?: string | null): Lang {
  try {
    const session = window.sessionStorage.getItem(SESSION_LANG_KEY);
    if (isLang(session)) return session;
  } catch {
    /* storage not available */
  }
  if (isLang(accountDefault)) return accountDefault;
  try {
    const stored = window.localStorage.getItem(defaultLangKey());
    if (isLang(stored)) return stored;
  } catch {
    /* storage not available */
  }
  return course().uiLangs[0]!;
}
