/**
 * Importing words from a CSV file (V-03, 0.14.0) – pure functions for the server and the HTML version.
 * Understands the own export format (lemma;wortart;genus;bedeutung;formen;notiz), Excel lists with a header row
 * (e.g. „Norwegisch;Deutsch“) and lists without a header (1st column: language learned, 2nd column: meaning).
 * In the German course „deutsch“ is the word itself and der/die/das give noun and gender.
 * Separator semicolon, comma or tab; quotes as in Excel.
 */
export const IMPORT_MAX_ROWS = 500;
export const IMPORT_MAX_CHARS = 200_000;

type Pos = 'subst' | 'verb' | 'adj' | 'adv' | 'pron' | 'prep' | 'konj' | 'num' | 'interj' | 'phrase' | 'det';
type Gender = 'm' | 'f' | 'n' | 'pl' | null;

export interface ImportItem {
  line: number;
  lemma: string;
  pos: Pos;
  gender: Gender;
  meaningDe: string;
  forms: string[];
  note: string;
  example: { no: string; de: string } | null;
  /** Part of speech only guessed (no „Wortart“ column) – do not compare when matching existing words */
  posGuessed: boolean;
}

export interface ImportResult {
  items: ImportItem[];
  errors: { line: number; reason: string }[];
}

/** Splits CSV text into rows and fields (quotes, doubled "" and line breaks in fields). */
export function parseCsv(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field === '') quoted = true;
    else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += ch;
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function detectDelimiter(firstLine: string): string {
  const counts = [';', '\t', ','].map((d) => ({ d, n: firstLine.split(d).length - 1 }));
  return counts.sort((a, b) => b.n - a.n)[0]!.n > 0 ? counts[0]!.d : ';';
}

const HEADERS: Record<string, keyof Omit<ImportItem, 'line' | 'example'> | 'exampleNo' | 'exampleDe'> = {
  lemma: 'lemma', wort: 'lemma', norwegisch: 'lemma', norsk: 'lemma', bokmål: 'lemma', word: 'lemma', norwegian: 'lemma',
  bedeutung: 'meaningDe', deutsch: 'meaningDe', übersetzung: 'meaningDe', meaning: 'meaningDe', german: 'meaningDe', tysk: 'meaningDe',
  wortart: 'pos', pos: 'pos', ordklasse: 'pos',
  genus: 'gender', geschlecht: 'gender', gender: 'gender', kjønn: 'gender',
  formen: 'forms', forms: 'forms', former: 'forms',
  notiz: 'note', note: 'note', notizen: 'note',
  beispiel: 'exampleNo', example: 'exampleNo', eksempel: 'exampleNo',
  'beispiel deutsch': 'exampleDe', 'beispiel_de': 'exampleDe', 'example german': 'exampleDe',
};

/** Same columns seen from the German course: German is the language learned, English or Norwegian the meaning. */
const HEADERS_DE: typeof HEADERS = {
  ...HEADERS,
  deutsch: 'lemma', german: 'lemma', tysk: 'lemma', ord: 'lemma',
  norwegisch: 'meaningDe', norsk: 'meaningDe', bokmål: 'meaningDe', norwegian: 'meaningDe',
  englisch: 'meaningDe', english: 'meaningDe', engelsk: 'meaningDe', translation: 'meaningDe', betydning: 'meaningDe', oversettelse: 'meaningDe',
  'beispiel deutsch': 'exampleNo', 'example german': 'exampleNo', 'beispiel übersetzung': 'exampleDe', 'example translation': 'exampleDe',
};

const POS_ALIASES: Record<string, Pos> = {
  subst: 'subst', substantiv: 'subst', nomen: 'subst', noun: 'subst',
  verb: 'verb', adj: 'adj', adjektiv: 'adj', adjective: 'adj', adv: 'adv', adverb: 'adv',
  pron: 'pron', pronomen: 'pron', prep: 'prep', präposition: 'prep', preposition: 'prep',
  konj: 'konj', konjunktion: 'konj', num: 'num', zahlwort: 'num', interj: 'interj', interjektion: 'interj',
  phrase: 'phrase', wendung: 'phrase', ausdruck: 'phrase', det: 'det', determinativ: 'det',
};

const GENDER_ALIASES: Record<string, Gender> = {
  der: 'm', die: 'f', das: 'n',
  m: 'm', maskulin: 'm', männlich: 'm', en: 'm', f: 'f', feminin: 'f', weiblich: 'f', ei: 'f', n: 'n', neutrum: 'n', sächlich: 'n', et: 'n', pl: 'pl', plural: 'pl',
};

/** Guess part of speech and gender from the form of the word if the file does not give them. */
function guess(lemma: string, learned: 'no' | 'de'): { lemma: string; pos: Pos; gender: Gender } {
  if (learned === 'de') {
    // „das Haus“, „die Erste Hilfe“ – but not a sentence („Das ist gut“)
    const noun = /^(der|die|das)\s+((?:\p{Lu}\S*\s+)?\p{Lu}[^\s.!?]*)$/iu.exec(lemma);
    if (noun && /^\p{Lu}/u.test(noun[2]!)) return { lemma: noun[2]!, pos: 'subst', gender: GENDER_ALIASES[noun[1]!.toLowerCase()] ?? null };
    // „gestern“ and „neben“ end like verbs – only „sich freuen“ is certain
    if (/^sich\s+\S+n$/.test(lemma)) return { lemma, pos: 'verb', gender: null };
    return { lemma, pos: 'phrase', gender: null };
  }
  const art = /^(en|ei|et)\s+(.+)$/i.exec(lemma);
  if (art) return { lemma: art[2]!.trim(), pos: 'subst', gender: GENDER_ALIASES[art[1]!.toLowerCase()] ?? null };
  if (/^å\s+\S/i.test(lemma)) return { lemma, pos: 'verb', gender: null };
  return { lemma, pos: 'phrase', gender: null };
}

export function parseVocabularyCsv(raw: string, learned: 'no' | 'de' = 'no'): ImportResult {
  const errors: ImportResult['errors'] = [];
  const text = raw.replace(/^﻿/, '').slice(0, IMPORT_MAX_CHARS);
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const rows = parseCsv(text, detectDelimiter(firstLine));
  const header = (rows[0] ?? []).map((h) => h.trim().toLowerCase());
  const mapped = header.map((h) => (learned === 'de' ? HEADERS_DE : HEADERS)[h]);
  const hasHeader = mapped.includes('lemma') && mapped.includes('meaningDe');
  const cols = hasHeader ? mapped : ['lemma', 'meaningDe', undefined, undefined, undefined, undefined];
  const items: ImportItem[] = [];
  rows.slice(hasHeader ? 1 : 0).forEach((r, i) => {
    const line = i + (hasHeader ? 2 : 1);
    if (r.every((x) => !x.trim())) return;
    if (items.length >= IMPORT_MAX_ROWS) {
      if (items.length === IMPORT_MAX_ROWS && !errors.some((e) => e.reason.startsWith('Mehr als'))) errors.push({ line, reason: `Mehr als ${IMPORT_MAX_ROWS} Wörter – der Rest wurde nicht übernommen.` });
      return;
    }
    const get = (k: string): string => {
      const idx = cols.indexOf(k as never);
      // the export puts an apostrophe before a field that a spreadsheet would read as a formula – take it away again
      return idx >= 0 ? (r[idx] ?? '').trim().replace(/^'(?=[=+\-@])/, '') : '';
    };
    const lemmaRaw = get('lemma').slice(0, 80);
    const meaningDe = get('meaningDe').slice(0, 160);
    if (!lemmaRaw || !meaningDe) {
      errors.push({ line, reason: 'Wort oder Bedeutung fehlt.' });
      return;
    }
    const guessed = guess(lemmaRaw, learned);
    const posRaw = get('pos').toLowerCase();
    const genderRaw = get('gender').toLowerCase();
    const pos = POS_ALIASES[posRaw] ?? guessed.pos;
    const gender = genderRaw ? (GENDER_ALIASES[genderRaw] ?? null) : pos === 'subst' ? guessed.gender : null;
    const forms = get('forms')
      .split('|')
      .map((x) => x.trim().slice(0, 60))
      .filter(Boolean)
      .slice(0, 6);
    const exNo = get('exampleNo').slice(0, 200);
    const exDe = get('exampleDe').slice(0, 200);
    // German nouns are shown with their article (first form)
    if (learned === 'de' && pos === 'subst' && !forms.length && gender && gender !== 'pl') forms.push(`${{ m: 'der', f: 'die', n: 'das' }[gender]} ${posRaw ? lemmaRaw.replace(/^(der|die|das)\s+/i, '') : guessed.lemma}`);
    items.push({
      line,
      lemma: posRaw && !(learned === 'de' && guessed.pos === 'subst') ? lemmaRaw : guessed.lemma,
      pos,
      gender,
      meaningDe,
      forms,
      note: get('note').slice(0, 300),
      example: exNo && exDe ? { no: exNo, de: exDe } : null,
      posGuessed: !POS_ALIASES[posRaw],
    });
  });
  if (!items.length && !errors.length) errors.push({ line: 1, reason: 'Keine Wörter gefunden.' });
  return { items, errors };
}

/** Same word with the same meaning already present? (as when creating an own word) */
export function sameWord(a: { lemma: string; pos: string; meaningDe: string }, b: { lemma: string; pos: string; meaningDe: string; posGuessed?: boolean }): boolean {
  if (a.lemma.toLowerCase() !== b.lemma.toLowerCase() || (!b.posGuessed && a.pos !== b.pos)) return false;
  const x = a.meaningDe.toLowerCase();
  const y = b.meaningDe.toLowerCase();
  return x.includes(y) || y.includes(x);
}
