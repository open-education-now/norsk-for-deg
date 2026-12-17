import { locale, t, translated } from '../i18n/index.ts';

export const AREA_LABELS: Record<string, string> = translated({
  vocabulary: 'Wortschatz',
  grammar: 'Grammatik',
  reading: 'Lesen',
  writing: 'Schreiben',
  listening: 'Hören',
  speaking: 'Sprechen',
});

export const ERROR_LABELS: Record<string, string> = translated({
  case: 'Fälle: Nominativ, Akkusativ, Dativ, Genitiv',
  vocabulary: 'Wörter & Bedeutung',
  spelling: 'Rechtschreibung',
  special_letters: 'Sonderbuchstaben æ, ø, å',
  gender_article: 'en, ei, et – Geschlecht der Nomen (Genus)',
  definite_form: '„der/die/das“ als Endung: bilen, huset (bestimmte Form)',
  plural: 'Mehrzahl (Plural)',
  verb_present: 'Verben in der Gegenwart (Präsens)',
  verb_past: 'Verben in der Vergangenheit',
  word_order_v2: 'Satzbau: Verb an 2. Stelle (V2)',
  negation: 'Verneinung mit „ikke“',
  question: 'Fragen bilden',
  pronoun: 'jeg, du, meg … (Pronomen)',
  possessive: 'min, din, sin … – wem gehört was (Possessivpronomen)',
  preposition: 'i, på, til … – kleine Ortswörter (Präpositionen)',
  adjective: 'Eigenschaftswörter: stor, stort, store (Adjektive)',
  modal_verb: 'kan, må, vil, skal – Hilfsverben (Modalverben)',
  numbers: 'Zahlen',
  time: 'Uhrzeit & Datum',
  subordinate_clause: 'Nebensätze mit fordi, at, hvis …',
  other: 'Sonstiges',
});

/** Error types grouped by topic (error journal). Order = display order. */
export const ERROR_GROUPS: { label: string; categories: string[] }[] = [
  { label: 'Wörter & Schreibweise', categories: ['vocabulary', 'spelling', 'special_letters'] },
  { label: 'Nomen & Eigenschaftswörter', categories: ['case', 'gender_article', 'definite_form', 'plural', 'adjective'] },
  { label: 'Verben', categories: ['verb_present', 'verb_past', 'modal_verb'] },
  { label: 'Satzbau', categories: ['word_order_v2', 'negation', 'question', 'subordinate_clause'] },
  { label: 'Pronomen & kleine Wörter', categories: ['pronoun', 'possessive', 'preposition'] },
  { label: 'Zahlen & Zeit', categories: ['numbers', 'time'] },
  { label: 'Sonstiges', categories: ['other'] },
];

/** Assigns entries to the topic groups; unknown categories end up under „Sonstiges“ (other). */
export function groupByErrorGroup<T extends { category: string }>(items: T[]): { label: string; items: T[] }[] {
  const order = ERROR_GROUPS.flatMap((g) => g.categories);
  const groupOf = (c: string): string => ERROR_GROUPS.find((g) => g.categories.includes(c))?.label ?? 'Sonstiges';
  return ERROR_GROUPS.map((g) => ({
    label: g.label,
    items: items
      .filter((e) => groupOf(e.category) === g.label)
      .sort((a, b) => (order.indexOf(a.category) + 1 || 99) - (order.indexOf(b.category) + 1 || 99)),
  })).filter((g) => g.items.length > 0);
}

export const POS_LABELS: Record<string, string> = translated({
  subst: 'Substantiv',
  verb: 'Verb',
  adj: 'Adjektiv',
  adv: 'Adverb',
  pron: 'Pronomen',
  prep: 'Präposition',
  konj: 'Konjunktion',
  num: 'Zahlwort',
  interj: 'Interjektion',
  phrase: 'Wendung',
  det: 'Determinativ',
});

export const GENDER_LABELS: Record<string, string> = translated({ m: 'maskulin (en)', f: 'feminin (ei/en)', n: 'neutrum (et)', pl: 'nur Plural' });

export const TYPE_LABELS: Record<string, string> = translated({
  multiple_choice: 'Auswahl',
  translation: 'Übersetzung',
  cloze: 'Lückentext',
  word_order: 'Satzbau',
  match_pairs: 'Wortpaare',
  flashcard: 'Karteikarte',
  error_detection: 'Fehler finden',
  conjugation: 'Konjugation',
  noun_inflection: 'Substantivformen',
  dictation: 'Diktat',
  speak: 'Nachsprechen',
});

export const BLOCK_LABELS: Record<string, string> = translated({ review: 'Wiederholung', new: 'Neu', grammar: 'Grammatik', application: 'Anwendung', retry: 'Nochmal', check: 'Kompetenz-Check', mistake: 'Fehler wiederholen' });

export const pct = (v: number | null | undefined): string => (v === null || v === undefined ? '–' : `${Math.round(v * 100)} %`);

export function minutesLabel(min: number): string {
  if (min < 60) return t('{0} Min.', { 0: min });
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? t('{0} Std. {1} Min.', { 0: h, 1: m }) : t('{0} Std.', { 0: h });
}

export function dateLabel(iso: string): string {
  return new Date(iso).toLocaleDateString(locale(), { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function daysLabel(d: number): string {
  if (d < 1) return t('heute');
  if (d === 1) return t('1 Tag');
  if (d < 31) return t('{0} Tage', { 0: d });
  if (d < 365) return t('{0} Mon.', { 0: Math.round(d / 30) });
  return t('{0} J.', { 0: (d / 365).toFixed(1) });
}

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}
