/**
 * Texts in two explanation languages inside one string. In the German course every explanation is written as
 * `T('English', 'Norsk')`; the interface picks the language when it shows the text (`loc`). Both versions always stay
 * together – the Norwegian app looked translations up by the exact source text, which broke with every small edit.
 * The markers are invisible characters that occur in no normal text.
 */
export const T_OPEN = '\u2063';
export const T_MID = '\u2064';
export const T_CLOSE = '\u2062';
const PARTS = /\u2063([^\u2062-\u2064]*)\u2064([^\u2062-\u2064]*)\u2062/g;

export const T = (en: string, no: string): string => `${T_OPEN}${en}${T_MID}${no}${T_CLOSE}`;
export const isDual = (s: string): boolean => s.includes(T_OPEN);

/** Text in the wanted language; texts without markers stay as they are. */
export function loc(s: string, lang: string): string {
  return isDual(s) ? s.replace(PARTS, (_m, en: string, no: string) => (lang === 'no' ? no : en)) : s;
}

/** The same for every string in an object (API answers, exercises). */
export function locDeep<V>(value: V, lang: string): V {
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return loc(v, lang);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(value) as V;
}
