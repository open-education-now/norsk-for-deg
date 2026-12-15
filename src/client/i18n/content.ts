/**
 * Learning content in English (0.15.0, request „English everywhere – also grammar explanations and lesson texts“).
 * With the English interface, every response from the server/HTML version has the German explanation texts that
 * have a translation (`EN_LEARNING`, machine-made; `EN_FIXES`, corrected by hand) replaced.
 * Norwegian is never touched: only strings that exactly match a German content text are replaced.
 * Content is personalised („Maxim“ → display name, normalised by the server, e.g. „laura“ → „Laura“). So that this
 * works regardless of spelling, the inserted name is detected in the sentence itself (0.15.3).
 * Safe, because requests to the server only contain indices or text typed by the user.
 */
import { english, englishVersion } from './registry.ts';
import { LEXICON_EN } from '../../content/lexicon.ts';
import { GRAMMAR_EN } from '../../content/grammar-more.ts';
import '../../content/grammar-new.ts';
import '../../content/solution-translations-more.ts';
import { getLang, t as tUi } from './index.ts';
import { sentenceName } from '../../domain/personalize.ts';

const PLACEHOLDER = 'Maxim';
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 0.27.0: the basic dictionary brings its own English meanings; existing translations take precedence.
// 0.28.0: the machine translations and corrections are loaded on demand (registry.ts) – rebuilt when they arrive.
let built = -1;
let ALL: Record<string, string> = {};
/** Texts with placeholder names as patterns: „Hallo! Ich heiße (Name).“ */
let NAMED: { re: RegExp; en: string; first: string }[] = [];
function maps(): void {
  if (built === englishVersion()) return;
  built = englishVersion();
  ALL = { ...LEXICON_EN, ...english().learning, ...GRAMMAR_EN, ...english().fixes };
  NAMED = Object.entries(ALL)
    .filter(([de]) => de.includes(PLACEHOLDER))
    .map(([de, en]) => ({
      // Name = 1–3 capitalised words („Laura“, „Anna-Lena Berg“)
      re: new RegExp(`^${escape(de).split(PLACEHOLDER).join('(\\p{Lu}[\\p{L}-]*(?: \\p{Lu}[\\p{L}-]*){0,2})')}$`, 'u'),
      en,
      first: de.split(PLACEHOLDER)[0] ?? '',
    }));
}

let learnerName = '';

/** Display name of the signed-in person – in the same form the server inserts (`sentenceName`). */
export function setContentName(name: string | null | undefined): void {
  const n = name ? sentenceName(name) : '';
  learnerName = n && n !== PLACEHOLDER ? n : '';
}

function translateString(s: string): string {
  // 0.30.1: the whole text first – reading texts and tables are translated as a whole, not line by line
  const whole = lookup(s.trim());
  if (whole !== undefined) return whole;
  // Multi-line texts (e.g. listening dialogue „Kari: Hallo! …“ as a whole solution sentence, 0.16.1): line by line, names stay
  if (s.includes('\n')) return s.split('\n').map((line) => translateLine(line)).join('\n');
  return translateOne(s);
}

function translateLine(line: string): string {
  const m = /^(\s*[\p{Lu}][\p{L} ]{0,24}:\s*)(.+)$/u.exec(line);
  if (m) {
    const en = translateOne(m[2]!);
    if (en !== m[2]) return m[1] + en;
  }
  return translateOne(line);
}

/** Exact text – also with the display name in place of the placeholder. */
function lookup(key: string): string | undefined {
  maps();
  const direct = ALL[key];
  if (direct !== undefined) return direct;
  // 1) known name of the signed-in person (also lower-case name parts like „Anna lena“)
  if (learnerName && key.includes(learnerName)) {
    const en = ALL[key.split(learnerName).join(PLACEHOLDER)];
    if (en !== undefined) return en.split(PLACEHOLDER).join(learnerName);
  }
  // 2) detect the name in the sentence (different spelling, account switched)
  for (const n of NAMED) {
    if (!key.startsWith(n.first)) continue;
    const m = n.re.exec(key);
    if (m) return n.en.split(PLACEHOLDER).join(m[1]!);
  }
  return undefined;
}

function translateOne(s: string): string {
  const key = s.trim();
  const found = lookup(key);
  if (found !== undefined) return found;
  // 3) label + solution („Präsens: spiser“): translate the label, keep the Norwegian part (0.16.1)
  const colon = /^([^:]{2,30}):\s(.+)$/.exec(key);
  if (colon) {
    const label = translateOne(colon[1]!);
    const labelUi = label === colon[1] ? tUi(colon[1]!) : label;
    if (labelUi !== colon[1]) return `${labelUi}: ${colon[2]}`;
  }
  // 4) word pair as solution („skje – Löffel“): halves one by one (0.16.1)
  if (key.includes(' – ')) {
    const parts = key.split(' – ');
    const tr = parts.map((p) => translateOne(p));
    if (tr.some((x, i) => x !== parts[i])) return tr.join(' – ');
  }
  return s;
}

/** Replaces German content texts in an API response with the English version (only with the English interface). */
export function localizeContent<T>(data: T): T {
  if (getLang() !== 'en') return data;
  return walk(data) as T;
}

/** Fields that hold the meaning of a word – here „er“ or „alt“ is German, not Norwegian (0.30.1). */
const MEANING_FIELDS = new Set(['meaningDe', 'meaning', 'de']);
function isMeaning(o: Record<string, unknown>, key: string): boolean {
  if (MEANING_FIELDS.has(key)) return true;
  // flashcards: front (prompt) or back (answer), depending on the direction
  return 'cardId' in o && ((key === 'prompt' && o.direction === 'de_no') || (key === 'answer' && (o.vocabulary as { meaningDe?: unknown } | undefined)?.meaningDe === o.answer));
}

function walk(v: unknown): unknown {
  if (typeof v === 'string') return v.length > 1 ? translateString(v) : v;
  if (Array.isArray(v)) return v.map(walk);
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) {
      const meaning = typeof x === 'string' && isMeaning(v as Record<string, unknown>, k) ? english().meanings[x.trim()] : undefined;
      out[k] = meaning ?? walk(x);
    }
    return out;
  }
  return v;
}
