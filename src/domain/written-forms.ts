/**
 * Different ways of writing the same thing (1.5.0, owner's report: the phone keyboard turns the spoken „Det koster femti kroner“
 * into „Det koster 50 kr“). Numbers, ordinals, times and abbreviations of an answer are rewritten the way the expected
 * sentence writes them; the normal comparison then decides. Everything that has no such counterpart stays as it was typed.
 */
import { NUMBER_WORDS, type NumberLang, type NumberWords } from '../course/number-words.ts';
import { normalizeAnswer } from './text.ts';

interface Token {
  text: string;
  /** value of a number, decimals with a comma */
  num?: string;
  /** written with digits */
  digits?: boolean;
  ordinal?: boolean;
  clock?: { h: number; m: number };
  /** index in the table of abbreviations */
  abbr?: number;
  short?: boolean;
  money?: boolean;
  /** „one“: as a number or as an article */
  one?: 'number' | 'article';
}

type AtomKind = 'unit' | 'teen' | 'ten' | 'hundred' | 'thousand' | 'and';
interface Atom {
  kind: AtomKind;
  value: number;
  word: number;
  one?: boolean;
}

interface Table {
  words: NumberWords;
  atoms: Map<string, Omit<Atom, 'word'>>;
  pattern: RegExp;
  /** all forms of the abbreviations as word lists, longest first */
  forms: { words: string[]; index: number; short: boolean; unit: boolean; money: boolean }[];
}

const tables = new Map<NumberLang, Table>();

function table(lang: NumberLang): Table {
  const known = tables.get(lang);
  if (known) return known;
  const words = NUMBER_WORDS[lang];
  const atoms: Table['atoms'] = new Map();
  for (const [w, value] of Object.entries(words.units)) atoms.set(w, { kind: 'unit', value });
  for (const w of [...words.one, ...words.article]) atoms.set(w, { kind: 'unit', value: 1, one: true });
  for (const [w, value] of Object.entries(words.teens)) atoms.set(w, { kind: 'teen', value });
  for (const [w, value] of Object.entries(words.tens)) atoms.set(w, { kind: 'ten', value });
  for (const w of words.hundred) atoms.set(w, { kind: 'hundred', value: 100 });
  for (const w of words.thousand) atoms.set(w, { kind: 'thousand', value: 1000 });
  for (const w of words.and) atoms.set(w, { kind: 'and', value: 0 });
  const pattern = new RegExp([...atoms.keys()].sort((a, b) => b.length - a.length).join('|'), 'y');
  const forms = words.abbreviations
    .flatMap((a, index) => [
      ...a.long.map((f) => ({ words: f.split(' '), index, short: false, unit: false, money: Boolean(a.money) })),
      ...a.short.map((f) => ({ words: f.split(' '), index, short: true, unit: Boolean(a.unit), money: Boolean(a.money) })),
    ])
    .sort((a, b) => b.words.length - a.words.length);
  const made = { words, atoms, pattern, forms };
  tables.set(lang, made);
  return made;
}

/** Splits a word into number parts („tjuefem“ → 20, 5) or null if something else is in it. */
function split(t: Table, word: string, index: number): Atom[] | null {
  const out: Atom[] = [];
  let at = 0;
  while (at < word.length) {
    if (word[at] === '-' && at > 0) {
      at++;
      continue;
    }
    t.pattern.lastIndex = at;
    const m = t.pattern.exec(word);
    if (!m) return null;
    out.push({ ...t.atoms.get(m[0])!, word: index });
    at += m[0].length;
  }
  return out.length ? out : null;
}

type Read = { value: number; next: number } | null;

function below100(t: Table, a: Atom[], p: number): Read {
  const x = a[p];
  if (!x) return null;
  const y = a[p + 1];
  if (t.words.compound === 'unit-first') {
    const z = a[p + 2];
    if (x.kind === 'unit' && y?.kind === 'and' && z?.kind === 'ten') return { value: x.value + z.value, next: p + 3 };
  } else if (x.kind === 'ten' && y?.kind === 'unit' && y.value > 0 && (y.word === x.word || t.words.compound === 'ten-first-spaced')) {
    return { value: x.value + y.value, next: p + 2 };
  }
  return x.kind === 'unit' || x.kind === 'teen' || x.kind === 'ten' ? { value: x.value, next: p + 1 } : null;
}

/** [amount] big [and] [rest] – for hundred and thousand */
function group(a: Atom[], p: number, big: 'hundred' | 'thousand', size: number, part: (p: number) => Read): Read {
  const amount = part(p);
  let next: number;
  let value: number;
  if (amount && a[amount.next]?.kind === big) {
    value = amount.value * size;
    next = amount.next + 1;
  } else if (a[p]?.kind === big) {
    value = size;
    next = p + 1;
  } else return amount;
  const rest = part(a[next]?.kind === 'and' ? next + 1 : next);
  return rest && rest.value < size ? { value: value + rest.value, next: rest.next } : { value, next };
}

function cardinal(t: Table, words: string[]): number | null {
  const atoms: Atom[] = [];
  for (const [i, w] of words.entries()) {
    const parts = split(t, w, i);
    if (!parts) return null;
    atoms.push(...parts);
  }
  if (atoms.length === 1 && atoms[0]!.one) return null;
  const all = group(atoms, 0, 'thousand', 1000, (p) => group(atoms, p, 'hundred', 100, (q) => below100(t, atoms, q)));
  return all && all.next === atoms.length ? all.value : null;
}

const LONGEST = 7;

function numberWords(t: Table, words: string[], i: number): { num: string; length: number; ordinal: boolean } | null {
  const first = words[i]!;
  if (t.words.halves[first]) return { num: t.words.halves[first], length: 1, ordinal: false };
  for (let n = Math.min(t.words.severalWords ? LONGEST : 1, words.length - i); n >= 1; n--) {
    const part = words.slice(i, i + n);
    const value = cardinal(t, part);
    if (value !== null) {
      const after = words.slice(i + n, i + n + 4).join(' ');
      const half = t.words.andHalf.find((h) => after === h || after.startsWith(`${h} `));
      if (half) return { num: `${value},5`, length: n + half.split(' ').length, ordinal: false };
      if (t.words.comma.includes(words[i + n] ?? '') && words[i + n + 1]) {
        const decimals = cardinal(t, [words[i + n + 1]!]) ?? (t.words.one.includes(words[i + n + 1]!) ? 1 : null);
        if (decimals !== null) return { num: `${value},${decimals}`.replace(/,(\d*?)0+$/, (_, d: string) => (d ? `,${d}` : '')), length: n + 2, ordinal: false };
      }
      return { num: String(value), length: n, ordinal: false };
    }
    const base = t.words.ordinal(part[n - 1]!);
    if (base === null) continue;
    const ordinal = n === 1 && [...t.words.one, ...t.words.article].includes(base) ? 1 : cardinal(t, [...part.slice(0, -1), base]);
    if (ordinal !== null) return { num: String(ordinal), length: n, ordinal: true };
  }
  return null;
}

/** thousands („1 000“, „1.000“) | time („15.30“, „3:05“) | decimals | number (English: „3rd“) | sign | word */
const PIECE = /(\d{1,3}(?:[ .]\d{3})+(?!\d))|(\d{1,2})[:.]([0-5]\d)(?![\d,])|(\d+)[,.](\d+)|(\d+)(?:(?:st|nd|rd|th)(?!\p{L}))?|([%€$£&+]|°(?:\s?c(?!\p{L}))?)|([^\s\d.,!?;:"¿¡()%€$£&+°][^\s.,!?;:"¿¡()%€$£&+°]*)/gu;

function tokens(text: string, lang: NumberLang): Token[] {
  const t = table(lang);
  const raw = text
    .normalize('NFC')
    .replace(/[\u00a0\u202f]/g, ' ')
    .replace(/[‘’‚′`´]/g, "'")
    .replace(/[“”„«»]/g, '"')
    .toLocaleLowerCase('nb-NO')
    // „50,-“ is a price
    .replace(/(\d)[,.][-–—]+/g, lang === 'de' ? '$1 € ' : '$1 kr ');
  const pieces: (Token & { word: string })[] = [];
  for (const m of raw.matchAll(PIECE)) {
    const base = { text: normalizeAnswer(m[0]), word: '' };
    if (m[1]) pieces.push({ ...base, num: String(Number(m[1].replace(/[ .]/g, ''))), digits: true });
    else if (m[2] && Number(m[2]) <= 24) pieces.push({ ...base, clock: { h: Number(m[2]), m: Number(m[3]) }, digits: true });
    else if (m[2] || m[4]) pieces.push({ ...base, num: `${Number(m[2] ?? m[4])},${m[3] ?? m[5]}`.replace(/,?0+$/, ''), digits: true });
    else if (m[6]) pieces.push({ ...base, num: String(Number(m[6])), digits: true });
    else if (m[7]) pieces.push({ ...base, text: m[7].replace(/\s?c$/, ''), word: m[7].replace(/\s?c$/, '') });
    else if (base.text) pieces.push({ ...base, word: t.words.fold(base.text) });
  }
  const words = pieces.map((p) => p.word);
  const out: Token[] = [];
  const join = (i: number, n: number): string => pieces.slice(i, i + n).map((p) => p.text).join(' ');
  for (let i = 0; i < pieces.length; ) {
    const { word, ...piece } = pieces[i]!;
    if (!word) {
      out.push(piece);
      i++;
      continue;
    }
    const end = words.indexOf('', i);
    const run = words.slice(0, end < 0 ? words.length : end);
    const n = numberWords(t, run, i);
    if (n) {
      out.push({ text: join(i, n.length), num: n.num, ordinal: n.ordinal });
      i += n.length;
      continue;
    }
    const before = out.at(-1);
    const f = t.forms.find((x) => x.words.every((w, k) => words[i + k] === w) && (!x.unit || before?.num !== undefined || before?.one !== undefined) &&
      // NOK, EUR, USD only next to an amount: „nok“ is also Norwegian for „enough“
      (!x.money || !x.short || !/^[a-z]{3}$/.test(word) || before?.num !== undefined || pieces[i + 1]?.num !== undefined));
    if (f) {
      out.push({ text: join(i, f.words.length), abbr: f.index, short: f.short, money: f.money });
      i += f.words.length;
      continue;
    }
    const one = t.words.one.includes(word) ? 'number' : t.words.article.includes(word) ? 'article' : undefined;
    out.push(one ? { ...piece, one } : piece);
    i++;
  }
  // „kr 50“, „€50“ → amount first
  for (let i = 0; i + 1 < out.length; i++) {
    const a = out[i]!;
    const b = out[i + 1]!;
    if (a.money && a.short && b.num !== undefined && out[i - 1]?.num === undefined) {
      out[i] = b;
      out[i + 1] = a;
      i++;
    }
  }
  return out;
}

const hourOf = (x: Token | undefined): number | null => {
  if (x?.one) return 1;
  if (x?.num === undefined || x.ordinal) return null;
  const n = Number(x.num);
  return Number.isInteger(n) && n <= 24 ? n : null;
};

/** Spoken times („halv fire“, „ti over tre“, „fünfzehn Uhr dreißig“) as one token – only needed when the other side is „15.30“. */
function withTimes(list: Token[], lang: NumberLang): Token[] {
  const w = NUMBER_WORDS[lang].time;
  const fold = NUMBER_WORDS[lang].fold;
  const has = (forms: string[], i: number): number => {
    for (const f of forms) {
      const parts = f.split(' ');
      if (parts.every((p, k) => list[i + k] && fold(list[i + k]!.text) === p)) return parts.length;
    }
    return 0;
  };
  /** full or half hour in minutes */
  const base = (i: number): { minutes: number; next: number; half: boolean } | null => {
    const half = has(w.half, i);
    const hour = hourOf(list[i + half]);
    if (hour === null) return null;
    return { minutes: hour * 60 + (half ? (w.halfBefore ? -30 : 30) : 0), next: i + half + 1, half: half > 0 };
  };
  const read = (i: number): { minutes: number; next: number } | null => {
    const quarter = has(w.quarter, i);
    const amount = quarter ? 15 : list[i]?.num !== undefined && !list[i]!.ordinal ? Number(list[i]!.num) : list[i]?.one ? 1 : null;
    if (amount !== null && amount < 30) {
      const at = i + (quarter || 1);
      const past = has(w.past, at);
      const to = past ? 0 : has(w.to, at);
      const rest = past || to ? base(at + past + to) : null;
      if (rest) return { minutes: rest.minutes + (past ? amount : -amount), next: rest.next };
    }
    const full = base(i);
    if (!full) return null;
    if (full.half) return full;
    const hourWord = has(w.hour, full.next);
    const minutes = list[full.next + hourWord];
    if (minutes?.num !== undefined && !minutes.ordinal && Number(minutes.num) < 60 && (hourWord || Number(minutes.num) >= 10)) return { minutes: full.minutes + Number(minutes.num), next: full.next + hourWord + 1 };
    return hourWord ? { minutes: full.minutes, next: full.next + hourWord } : null;
  };
  const out: Token[] = [];
  for (let i = 0; i < list.length; ) {
    const x = list[i]!;
    const t = x.clock ? null : read(i);
    const next = t ? t.next : i + 1 + (x.clock ? has(w.hour, i + 1) : 0);
    const text = list.slice(i, next).map((y) => y.text).join(' ');
    if (t) {
      const minutes = (t.minutes + 1440) % 1440;
      out.push({ text, clock: { h: Math.floor(minutes / 60), m: minutes % 60 } });
    } else out.push({ ...x, text });
    i = next;
  }
  return out;
}

function sameThing(expected: Token[], i: number, y: Token, spoken: boolean): boolean {
  const x = expected[i]!;
  if (x.text === y.text) return true;
  // sju/syv; a word against a word is otherwise a matter of the normal comparison (dritte/dritten)
  if (x.num !== undefined && y.num !== undefined) return x.num === y.num && (Boolean(x.digits) || Boolean(y.digits) || (!x.ordinal && !y.ordinal));
  if (x.clock && y.clock) return x.clock.m === y.clock.m && (x.digits && y.digits ? x.clock.h === y.clock.h : Boolean(x.digits || y.digits) && x.clock.h % 12 === y.clock.h % 12);
  const clock = x.clock ? x : y.clock ? y : null;
  if (clock) {
    const hour = hourOf(clock === x ? y : x);
    return Boolean(clock.digits) && clock.clock!.m === 0 && hour !== null && hour % 12 === clock.clock!.h % 12;
  }
  if (x.abbr !== undefined) return x.abbr === y.abbr && Boolean(x.short || y.short);
  // „1“ instead of an article would hide the gender – allowed before units („1 time“) and when speaking
  if (x.one && y.digits && y.num === '1') return x.one === 'number' || spoken || expected[i + 1]?.abbr !== undefined;
  if (y.one && x.digits && x.num === '1') return true;
  return false;
}

export interface Rewritten {
  expected: string;
  /** the answer, written like the expected text where it means the same */
  given: string;
  changed: boolean;
  /** the whole answer is one number or abbreviation („50“) */
  single: boolean;
}

/** `spoken`: the text comes from speech recognition, which decides itself between „en“ and „1“. */
export function writeLike(expected: string, given: string, lang: NumberLang, spoken = false): Rewritten {
  let e = tokens(expected, lang);
  let g = tokens(given, lang);
  if ([...e, ...g].some((x) => x.clock)) {
    e = withTimes(e, lang);
    g = withTimes(g, lang);
  }
  // longest common sequence, so that „2 … 3“ is never taken for „tre … to“
  const len = Array.from({ length: e.length + 1 }, () => new Array<number>(g.length + 1).fill(0));
  for (let i = e.length - 1; i >= 0; i--) for (let j = g.length - 1; j >= 0; j--) len[i]![j] = sameThing(e, i, g[j]!, spoken) ? len[i + 1]![j + 1]! + 1 : Math.max(len[i + 1]![j]!, len[i]![j + 1]!);
  const out = g.map((x) => x.text);
  let changed = false;
  for (let i = 0, j = 0; i < e.length && j < g.length; ) {
    if (sameThing(e, i, g[j]!, spoken)) {
      if (out[j] !== e[i]!.text) changed = true;
      out[j] = e[i]!.text;
      i++;
      j++;
    } else if (len[i + 1]![j]! >= len[i]![j + 1]!) i++;
    else j++;
  }
  return { expected: e.map((x) => x.text).join(' '), given: out.join(' '), changed, single: g.length === 1 };
}

/** Both texts contain numbers, but not the same ones – that is never a typing mistake (1990/1890, trettito/trettisju). */
export function otherNumbers(expected: string, given: string, lang: NumberLang): boolean {
  const values = (s: string): string[] => tokens(s, lang).flatMap((x) => (x.num !== undefined ? [x.num] : x.clock ? [`${x.clock.h}:${x.clock.m}`] : []));
  const a = values(expected);
  const b = values(given);
  return a.length === b.length && a.some((v, i) => v !== b[i]);
}
