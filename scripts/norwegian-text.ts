/**
 * Detects whether a passage in „…“ is Norwegian (must stay unchanged in translations) or a German
 * comparison („Wie hast du es?“, „ganz gut“) that may be translated. Basis: all Norwegian words
 * of the content (examples, reading texts, vocabulary, solutions). Used by scripts/uebersetzen.ts and the test.
 */
import { loadContent } from '../src/content/index.ts';

let words: Set<string> | null = null;

const tokens = (s: string): string[] => s.toLocaleLowerCase('nb-NO').match(/[a-zæøåéèêóòôü]+/g) ?? [];

function norwegianWords(): Set<string> {
  if (words) return words;
  const c = loadContent();
  const out = new Set<string>();
  const add = (s: unknown): void => {
    if (typeof s === 'string') for (const w of tokens(s)) out.add(w);
  };
  for (const v of c.vocabulary) {
    add(v.lemma);
    v.forms.forEach(add);
    v.examples.forEach((e) => add(e.no));
  }
  for (const l of c.lessons) {
    l.examples.forEach((e) => add(e.no));
    add(l.reading?.text);
    add(l.title);
  }
  for (const g of c.grammar) {
    g.examples.forEach((e) => add(e.no));
    g.commonErrors.forEach((e) => (add(e.wrong), add(e.right)));
  }
  for (const li of c.listening) li.lines.forEach((x) => add(x.no));
  for (const s of c.speaking) s.sentences.forEach((x) => add(x.no));
  for (const w of c.norway) w.phrases.forEach((p) => p.items.forEach((i) => add(i.no)));
  // common German words that happen to look Norwegian do not count as evidence
  for (const de of ['wie', 'es', 'hast', 'ganz', 'gut', 'nicht', 'ich', 'bin', 'ist', 'und', 'der', 'die', 'das', 'mit', 'auf']) out.delete(de);
  words = out;
  return out;
}

/** Norwegian if æ/ø/å occurs or (almost) all words are known from the Norwegian content. */
export function isNorwegianSegment(raw: string): boolean {
  // Place names such as „Köln“ or „Grünerløkka“ do not count as German
  // (only in sentences – a single word like „Tschüss“ is not a place name)
  const segment = /\s/.test(raw.trim()) ? raw.replace(/(^|[^\p{L}])\p{Lu}[\p{L}-]*/gu, (m) => (/[äöüß]/i.test(m) ? ' ' : m)) : raw;
  if (/^einwanderer/i.test(segment)) return false; // „Einwanderer-Bokmål“: German compound with a Norwegian part
  if (/[æøå]/i.test(segment)) return true;
  if (/[äöüß]/i.test(segment)) return false;
  const ws = tokens(segment);
  if (!ws.length) return true; // Symbols, numbers: leave unchanged
  const known = ws.filter((w) => norwegianWords().has(w)).length;
  return known / ws.length >= 0.75;
}

export const quotedSegments = (s: string): string[] => [...s.matchAll(/„([^“]+)“/g)].map((m) => m[1]!);

/**
 * Checks an English translation for German leftovers (the target audience does not speak German). Allowed are:
 * Norwegian, proper names from the original (Köln, Grünerløkka) and short pronunciation hints in „…“ („va“, „jem“).
 * Returns the reason or null.
 */
export function germanLeftover(src: string, en: string): string | null {
  const names = new Set((src.match(/\b[A-ZÄÖÜ][\wäöüßæøå-]*[äöüß][\wäöüßæøå-]*/g) ?? []).map((w) => w.toLowerCase()));
  const umlautWords = (en.match(/[\wäöüßæøå-]*[äöüß][\wäöüßæøå-]*/gi) ?? []).filter((w) => !names.has(w.toLowerCase()));
  if (umlautWords.length) return `Umlaut: ${umlautWords.join(', ')}`;
  // 0.16.1: typically German words outside „…“ (e.g. „ikke (nicht)“, „(Mein Name ist …)“)
  const outside = en.replace(/„[^“]*“/g, ' ').toLowerCase().match(/[a-zäöüß]+/g) ?? [];
  const germanWords = outside.filter((w) => GERMAN_TELLTALE.has(w));
  if (germanWords.length) return `deutsche Wörter: ${germanWords.join(', ')}`;
  for (const q of quotedSegments(src)) {
    if (isNorwegianSegment(q) || q.replace(/[^a-zäöüß]/gi, '').length <= 4) continue;
    if (en.includes(`„${q}“`)) return `nicht übersetzt: „${q}“`;
  }
  return null;
}

/** Text without German parts (e.g. „spise → spiste, kjøpe → kjøpte“) – needs no translation. */
export function isNorwegianOnly(text: string): boolean {
  let rest = text;
  for (const q of quotedSegments(text)) if (isNorwegianSegment(q)) rest = rest.split(`„${q}“`).join(' ');
  const ws = tokens(rest);
  if (!ws.length) return true;
  if (/[äöüß]/i.test(rest.replace(/(^|[^\p{L}])\p{Lu}[\p{L}-]*/gu, ' '))) return false;
  const known = ws.filter((w) => norwegianWords().has(w)).length;
  return known / ws.length >= 0.85;
}

/** Words that do not exist in English (or Norwegian) – a sign of German leftovers in a translation. */
const GERMAN_TELLTALE = new Set(['nicht', 'und', 'ist', 'sind', 'ich', 'mein', 'meine', 'heißt', 'heisst', 'wie', 'sagt', 'bedeutet', 'auch', 'oder', 'aber', 'wenn', 'weil', 'dass', 'nach', 'viertel', 'sieben', 'danke', 'bitte', 'schön', 'mit', 'für', 'eine', 'das', 'zu', 'wir', 'ihr', 'noch', 'schon', 'sehr', 'hier', 'heute', 'abend']);
