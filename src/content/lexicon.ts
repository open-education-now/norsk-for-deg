/**
 * Basic dictionary (0.27.0): turns `LEXICON_DATA` into dictionary entries without a lesson (topic „Grundwortschatz“)
 * and provides the English meanings (`LEXICON_EN`, used by i18n/content.ts like the other learning texts).
 * Words that a lesson already contains (same lemma and part of speech) are left out – the lesson entry wins.
 */
import { vocab } from './builders.ts';
import { LEXICON_DATA } from './lexicon-data.ts';
import { POS, type VocabItem } from './schema.ts';

type Level = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
const LEVELS: Level[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

export interface LexiconLine {
  lemma: string;
  pos: VocabItem['pos'];
  gender: VocabItem['gender'];
  de: string;
  en: string;
  forms: string[];
  level: Level;
}

export function parseLexicon(data: string = LEXICON_DATA): LexiconLine[] {
  const out: LexiconLine[] = [];
  for (const raw of data.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const f = line.split('|');
    if (f.length !== 7) throw new Error(`Grundwortschatz: falsches Format „${line}“`);
    const [lemma, pos, gender, de, en, forms, level] = f.map((x) => x.trim()) as [string, string, string, string, string, string, string];
    if (!(POS as readonly string[]).includes(pos)) throw new Error(`Grundwortschatz: unbekannte Wortart „${pos}“ bei „${lemma}“`);
    if (!LEVELS.includes(level as Level)) throw new Error(`Grundwortschatz: unbekannte Stufe „${level}“ bei „${lemma}“`);
    if (gender && !['m', 'f', 'n', 'pl'].includes(gender)) throw new Error(`Grundwortschatz: unbekanntes Genus „${gender}“ bei „${lemma}“`);
    out.push({
      lemma,
      pos: pos as VocabItem['pos'],
      gender: (gender || null) as VocabItem['gender'],
      de,
      en,
      forms: forms ? forms.split(';').map((x) => x.trim()).filter(Boolean) : [],
      level: level as Level,
    });
  }
  return out;
}

const LINES = parseLexicon();

/** Id of a dictionary word (also kept when a lesson teaches the word later, see `keepLexiconId`). */
const lexiconId = (lemma: string, pos: string): string => `v.lex.${pos}.${lemma.toLowerCase().replace(/^å /, '').replace(/é/g, 'e').replace(/[^a-z0-9æøå]+/g, '-') || 'aa'}`;

const LEXICON_KEYS = new Set(LINES.map((l) => `${l.lemma.toLowerCase()}|${l.pos}`));

/**
 * 0.30.0: a dictionary word that becomes a lesson word keeps its id – otherwise cards learners made from the dictionary
 * would point to a word that no longer exists (phone app) or the word would appear twice (server).
 */
export function keepLexiconId(v: VocabItem): VocabItem {
  return LEXICON_KEYS.has(`${v.lemma.toLowerCase()}|${v.pos}`) ? { ...v, id: lexiconId(v.lemma, v.pos) } : v;
}

/** English meanings of the basic dictionary (German meaning → English). */
export const LEXICON_EN: Record<string, string> = Object.fromEntries(LINES.map((l) => [l.de, l.en]));

/** Dictionary entries of the basic dictionary that no lesson contains yet. */
export function lexiconVocabulary(lessonVocab: VocabItem[]): VocabItem[] {
  const known = new Set(lessonVocab.map((v) => `${v.lemma.toLowerCase()}|${v.pos}`));
  return LINES.filter((l) => !known.has(`${l.lemma.toLowerCase()}|${l.pos}`)).map((l) =>
    vocab(null, l.level, 'Grundwortschatz')(l.lemma, l.pos, l.gender, l.de, { forms: l.forms, id: lexiconId(l.lemma, l.pos) }),
  );
}
