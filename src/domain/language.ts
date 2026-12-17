/**
 * Rough language detection German / English / Norwegian (Bokmål) via common function words.
 * Purpose: check whether the AI really wrote explanations in the interface language
 * (models trained on Norwegian otherwise like to answer in Norwegian).
 * Deliberately simple and deterministic; short texts count as „unclear“.
 */

const GERMAN = new Set([
  'der', 'die', 'das', 'den', 'dem', 'des', 'und', 'ist', 'sind', 'nicht', 'ein', 'eine', 'einen', 'einem', 'einer', 'ich', 'wir', 'sie', 'es',
  'auf', 'mit', 'zu', 'von', 'für', 'auch', 'aber', 'oder', 'wenn', 'weil', 'dass', 'wird', 'werden', 'hier', 'bei', 'nach', 'im', 'ins',
  'kann', 'muss', 'wie', 'was', 'noch', 'schon', 'sehr', 'gut', 'richtig', 'falsch', 'heißt', 'bedeutet', 'steht', 'verb', 'satz',
  'wort', 'immer', 'nur', 'zum', 'zur', 'sich', 'diese', 'dieser', 'dieses', 'hat', 'haben', 'deine', 'dein', 'deinen',
]);

const NORWEGIAN = new Set([
  'og', 'er', 'ikke', 'jeg', 'vi', 'en', 'et', 'ei', 'på', 'til', 'som', 'det', 'den', 'av', 'for', 'med', 'har', 'om', 'men', 'eller',
  'hvis', 'fordi', 'at', 'blir', 'kan', 'må', 'skal', 'vil', 'her', 'hvordan', 'hva', 'også', 'bare', 'veldig', 'godt', 'riktig', 'feil',
  'betyr', 'brukes', 'setning', 'ordet', 'verbet', 'alltid', 'dette', 'disse', 'deg', 'din', 'ditt', 'dine', 'meg', 'nå', 'bra',
]);

/** Only words that do not exist like this in German and Norwegian (so no „in“, „was“, „for“). */
const ENGLISH = new Set([
  'the', 'is', 'are', 'and', 'of', 'to', 'not', 'this', 'that', 'these', 'with', 'you', 'your', 'it', 'be', 'can', 'should', 'must',
  'here', 'means', 'word', 'sentence', 'after', 'before', 'use', 'used', 'which', 'when', 'because', 'but', 'or', 'if', 'we', 'they',
  'there', 'has', 'have', 'correct', 'wrong', 'always', 'only', 'from', 'as', 'would', 'could', 'very', 'good', 'how', 'what', 'its',
]);

export type Lang = 'de' | 'en' | 'no' | 'unclear';

/** Quoted examples („…“, "…", “…”, '…', «…») do not count – in explanations they are usually Norwegian. */
function withoutQuotes(text: string): string {
  return text.replace(/„[^“”]*[“”]|“[^”]*”|"[^"]*"|«[^»]*»|‚[^‘’]*[‘’]|(^|[\s(])'[^']*'/g, ' ');
}

function words(text: string): string[] {
  return withoutQuotes(text).toLowerCase().match(/[a-zäöüßæøå]+/g) ?? [];
}

/** Number of typical function words per language (quoted examples excluded). */
export function languageScores(text: string): { de: number; en: number; no: number } {
  let de = 0;
  let no = 0;
  let en = 0;
  for (const w of words(text)) {
    if (GERMAN.has(w)) de++;
    if (NORWEGIAN.has(w)) no++;
    if (ENGLISH.has(w)) en++;
  }
  return { de, en, no };
}

/** Classifies a text as German, English or Norwegian by function words. */
export function detectLanguage(text: string): Lang {
  const { de, en, no } = languageScores(text);
  if (de + no + en < 3) return 'unclear';
  if (de >= Math.max(no, en) * 1.2) return 'de';
  if (en >= Math.max(de, no) * 1.2) return 'en';
  if (no > Math.max(de, en) * 1.5) return 'no';
  return 'unclear';
}

/** Does the text contain a recognisable part in this language (at least a few function words)? */
export function hasLanguagePart(text: string, lang: 'de' | 'en' | 'no'): boolean {
  const set = lang === 'en' ? ENGLISH : lang === 'no' ? NORWEGIAN : GERMAN;
  return words(text).filter((w) => set.has(w)).length >= 3;
}

/** Does the text contain a recognisable German part? */
export function hasGermanPart(text: string): boolean {
  return hasLanguagePart(text, 'de');
}

/** Typically German words that do not exist in Norwegian (for the mix check; without „es“, „die“, „im“ …). */
const GERMAN_ONLY = new Set(['ich', 'nicht', 'und', 'ist', 'sind', 'kann', 'muss', 'haben', 'hat', 'dir', 'dich', 'mich', 'mir', 'ein', 'eine', 'einen', 'das', 'der', 'auf', 'mit', 'zu', 'von', 'für', 'auch', 'aber', 'wenn', 'weil', 'dass', 'hier', 'bitte', 'danke', 'heute', 'morgen', 'wir', 'ihr', 'sehr', 'gut', 'helfen', 'arbeite', 'werkzeug']);

/**
 * Quoted sentence that mixes German and Norwegian (e.g. „Ja, ich kann hjelpe deg.“) – feedback 2026-12-09.
 * Returns the first such sentence or null.
 */
export function mixedLanguageQuote(text: string): string | null {
  const quotes = [...text.matchAll(/„([^“”]+)[“”]|“([^”]+)”|"([^"]+)"|«([^»]+)»/g)].map((m) => m[1] ?? m[2] ?? m[3] ?? m[4] ?? '');
  for (const q of quotes) {
    const ws = q.toLowerCase().match(/[a-zäöüßæøå]+/g) ?? [];
    if (ws.length < 4) continue;
    const de = ws.filter((w) => GERMAN_ONLY.has(w)).length;
    const no = ws.filter((w) => NORWEGIAN.has(w) && !GERMAN.has(w)).length + ws.filter((w) => /[æøå]/.test(w)).length;
    if (de >= 1 && no >= 2 && de + no >= 4) return q;
  }
  return null;
}
