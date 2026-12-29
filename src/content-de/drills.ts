/**
 * Generated grammar exercises (the „case trainer“ and others). German grammar needs a lot of repetition; from the words of
 * the lessons and the tables below the app builds many correct exercises – no AI, graded reliably. Only forms that follow
 * from fixed tables are generated; everything else is written by hand in grammar-1.ts / grammar-2.ts.
 */
import { T } from '../course/text.ts';
import type { VocabItem } from '../content/schema.ts';
import { seededPermutation } from '../domain/text.ts';
import type { RawExercise } from '../content/builders.ts';
import type { Make } from './dsl.ts';
import { verbForms } from './form-drills.ts';

type G = 'm' | 'f' | 'n' | 'pl';
type Case = 'nom' | 'acc' | 'dat' | 'gen';
const DER: Record<Case, Record<G, string>> = {
  nom: { m: 'der', f: 'die', n: 'das', pl: 'die' },
  acc: { m: 'den', f: 'die', n: 'das', pl: 'die' },
  dat: { m: 'dem', f: 'der', n: 'dem', pl: 'den' },
  gen: { m: 'des', f: 'der', n: 'des', pl: 'der' },
};
const EIN: Record<Case, Record<'m' | 'f' | 'n', string>> = {
  nom: { m: 'ein', f: 'eine', n: 'ein' },
  acc: { m: 'einen', f: 'eine', n: 'ein' },
  dat: { m: 'einem', f: 'einer', n: 'einem' },
  gen: { m: 'eines', f: 'einer', n: 'eines' },
};
/** Ending after der/die/das. */
export const weak = (c: Case, g: G): string => (c === 'nom' && g !== 'pl') || (c === 'acc' && (g === 'f' || g === 'n')) ? 'e' : 'en';
/** Ending after ein/mein/kein. */
export const mixed = (c: Case, g: G): string => (c === 'nom' && g === 'm' ? 'er' : (c === 'nom' || c === 'acc') && g === 'n' ? 'es' : weak(c, g));
/** Ending without an article. */
export const strong = (c: Case, g: G): string => ({ nom: { m: 'er', f: 'e', n: 'es', pl: 'e' }, acc: { m: 'en', f: 'e', n: 'es', pl: 'e' }, dat: { m: 'em', f: 'er', n: 'em', pl: 'en' }, gen: { m: 'en', f: 'er', n: 'en', pl: 'er' } })[c][g];

const CASE_NAME: Record<Case, string> = { nom: T('nominative', 'nominativ'), acc: T('accusative', 'akkusativ'), dat: T('dative', 'dativ'), gen: T('genitive', 'genitiv') };
const GENDER: Record<G, string> = { m: 'der', f: 'die', n: 'das', pl: T('plural', 'flertall') };

// Only nouns whose plural looks different: „Ich suche die Koffer“ or „mit den Mädchen“ would be right as well (plural).
/** Sentences in which any of the given things makes sense. ✱ = place of article (+ adjective) + noun. */
const THINGS: [string, 'm' | 'f' | 'n'][] = [
  ['Mantel', 'm'], ['Tasche', 'f'], ['Buch', 'n'], ['Schrank', 'm'], ['Lampe', 'f'], ['Bild', 'n'], ['Stuhl', 'm'], ['Uhr', 'f'], ['Handy', 'n'], ['Teppich', 'm'], ['Jacke', 'f'], ['Fahrrad', 'n'], ['Tisch', 'm'], ['Flasche', 'f'], ['Geschenk', 'n'],
];
const PEOPLE: [string, 'm' | 'f' | 'n'][] = [
  ['Mann', 'm'], ['Frau', 'f'], ['Kind', 'n'], ['Arzt', 'm'], ['Ärztin', 'f'], ['Freund', 'm'], ['Nachbarin', 'f'], ['Baby', 'n'], ['Chef', 'm'], ['Kellnerin', 'f'],
];
const PLACES: [string, 'm' | 'f' | 'n'][] = [['Garten', 'm'], ['Küche', 'f'], ['Haus', 'n'], ['Park', 'm'], ['Stadt', 'f'], ['Büro', 'n'], ['Zoo', 'm'], ['Schule', 'f'], ['Museum', 'n'], ['Wald', 'm'], ['Kirche', 'f'], ['Hotel', 'n']];
const ADJ_THINGS = ['neu', 'alt', 'klein', 'groß', 'schön'];
const ADJ_PEOPLE = ['nett', 'jung', 'alt', 'freundlich'];

interface Frame {
  text: string;
  c: Case;
  who: 'thing' | 'person' | 'place';
  why: [string, string];
}
const f = (text: string, c: Case, who: Frame['who'], en: string, no: string): Frame => ({ text, c, who, why: [en, no] });

const ACC_FRAMES = [
  f('Ich suche ✱.', 'acc', 'thing', 'what I am looking for is the object', 'det jeg leter etter, er objektet'),
  f('Siehst du ✱?', 'acc', 'thing', 'what you see is the object', 'det du ser, er objektet'),
  f('Wir kaufen ✱.', 'acc', 'thing', 'what we buy is the object', 'det vi kjøper, er objektet'),
  f('✱ ist hier.', 'nom', 'thing', 'this is the subject', 'dette er subjektet'),
  f('✱ gehört mir.', 'nom', 'thing', 'this is the subject', 'dette er subjektet'),
];
const DAT_FRAMES = [
  f('Ich helfe ✱.', 'dat', 'person', '„helfen“ takes the dative', '„helfen“ krever dativ'),
  f('Wir danken ✱.', 'dat', 'person', '„danken“ takes the dative', '„danken“ krever dativ'),
  f('Das Auto gehört ✱.', 'dat', 'person', '„gehören“ takes the dative', '„gehören“ krever dativ'),
  f('Er gibt ✱ das Geld.', 'dat', 'person', 'the person who receives something', 'personen som får noe'),
  f('Sie zeigt ✱ den Weg.', 'dat', 'person', 'the person who is shown something', 'personen som får se noe'),
];
const PREP_ACC = [
  f('Das ist für ✱.', 'acc', 'person', '„für“ + accusative', '„für“ + akkusativ'),
  f('Es geht nicht ohne ✱.', 'acc', 'thing', '„ohne“ + accusative', '„ohne“ + akkusativ'),
  f('Wir gehen durch ✱.', 'acc', 'place', '„durch“ + accusative', '„durch“ + akkusativ'),
  f('Sie laufen um ✱.', 'acc', 'place', '„um“ + accusative', '„um“ + akkusativ'),
];
const PREP_DAT = [
  f('Ich spreche mit ✱.', 'dat', 'person', '„mit“ + dative', '„mit“ + dativ'),
  f('Das ist ein Brief von ✱.', 'dat', 'person', '„von“ + dative', '„von“ + dativ'),
  f('Er wohnt bei ✱.', 'dat', 'person', '„bei“ + dative', '„bei“ + dativ'),
  f('Sie kommt aus ✱.', 'dat', 'place', '„aus“ + dative', '„aus“ + dativ'),
];
const TWO_WAY = [
  f('Wir sind in ✱.', 'dat', 'place', 'where? → dative', 'hvor? → dativ'),
  f('Wir gehen in ✱ hinein.', 'acc', 'place', 'where to? → accusative', 'hvor hen? → akkusativ'),
  f('Er steht vor ✱.', 'dat', 'place', 'where? → dative', 'hvor? → dativ'),
  f('Er stellt das Fahrrad hinter ✱.', 'acc', 'place', 'where to? → accusative', 'hvor hen? → akkusativ'),
];
/** Genitive of the masculine and neuter words above; feminine ones do not change. */
const GENITIVE: Record<string, string> = {
  Mantel: 'Mantels', Buch: 'Buches', Schrank: 'Schrankes', Bild: 'Bildes', Stuhl: 'Stuhls', Handy: 'Handys', Teppich: 'Teppichs', Fahrrad: 'Fahrrads', Tisch: 'Tisches', Geschenk: 'Geschenks',
  Mann: 'Mannes', Kind: 'Kindes', Arzt: 'Arztes', Freund: 'Freundes', Baby: 'Babys', Chef: 'Chefs',
  Garten: 'Gartens', Haus: 'Hauses', Park: 'Parks', Büro: 'Büros', Zoo: 'Zoos', Museum: 'Museums', Wald: 'Waldes', Hotel: 'Hotels',
};
const GEN_FRAMES = [
  f('Das ist das Auto ✱.', 'gen', 'person', 'whose? → genitive', 'hvem sin? → genitiv'),
  f('Das ist die Adresse ✱.', 'gen', 'person', 'whose? → genitive', 'hvem sin? → genitiv'),
  f('Die Farbe ✱ gefällt mir.', 'gen', 'thing', 'the colour of what? → genitive', 'fargen på hva? → genitiv'),
  f('Wir treffen uns in der Nähe ✱.', 'gen', 'place', '„in der Nähe“ + genitive', '„in der Nähe“ + genitiv'),
];

const listOf = (who: Frame['who']): [string, 'm' | 'f' | 'n'][] => (who === 'thing' ? THINGS : who === 'person' ? PEOPLE : PLACES);
/** Combinations that nobody would say (running around a kitchen, a bike behind a town). */
const odd = (fr: Frame, w: string): boolean =>
  (fr.text.startsWith('Sie laufen um') && ['Küche', 'Büro'].includes(w)) || (fr.text.includes('in der Nähe') && w === 'Küche') || (fr.text.startsWith('Er stellt das Fahrrad hinter') && !['Haus', 'Schule', 'Museum', 'Kirche', 'Hotel'].includes(w));
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function pick<X>(items: X[], n: number, seed: string): X[] {
  return seededPermutation(items.length, seed).slice(0, n).map((i) => items[i]!);
}

interface Combo {
  fr: Frame;
  w: string;
  g: 'm' | 'f' | 'n';
}
/**
 * Words that do not fit a sentence: a baby that owns, gets or is shown something, a child with a car, standing „vor der Stadt“ –
 * and „bei dem / von dem / in dem“, which are said as „beim / vom / im“ (so these sentences only come with feminine words).
 */
const unfit = (fr: Frame, w: string, g: G, article: 'der' | 'ein'): boolean =>
  (w === 'Baby' && fr.c !== 'acc') ||
  (w === 'Kind' && fr.text.includes('Auto')) ||
  (fr.text.startsWith('Er steht vor') && ['Küche', 'Stadt'].includes(w)) ||
  (article === 'der' && fr.c === 'dat' && g !== 'f' && /(^| )(bei|von|in) ✱/.test(fr.text));
/**
 * Replaces unfitting words after the draw, so that the draw itself – and with it every other exercise – stays as it was.
 * The next fitting word of the list is taken: the same gender first, and no sentence twice.
 */
function settle(picked: Combo[], article: 'der' | 'ein'): Combo[] {
  const key = (c: Combo): string => `${c.fr.text}|${c.w}`;
  const used = new Set(picked.filter((c) => !unfit(c.fr, c.w, c.g, article)).map(key));
  return picked.map((c) => {
    if (!unfit(c.fr, c.w, c.g, article)) return c;
    const list = listOf(c.fr.who);
    const from = list.findIndex(([w]) => w === c.w);
    const rest = [...list.slice(from + 1), ...list.slice(0, from)].filter(([w, g]) => !odd(c.fr, w) && !unfit(c.fr, w, g, article)).map(([w, g]) => ({ fr: c.fr, w, g }));
    const ordered = [...rest.filter((x) => x.g === c.g), ...rest.filter((x) => x.g !== c.g)];
    const next = ordered.find((x) => !used.has(key(x))) ?? ordered[0];
    if (!next) return c;
    used.add(key(next));
    return next;
  });
}

/** Article in a gap with a word list. */
function articleGaps(make: Make, frames: Frame[], n: number, seed: string, article: 'der' | 'ein'): RawExercise[] {
  const combos: Combo[] = frames.flatMap((fr) => listOf(fr.who).filter(([w]) => !odd(fr, w)).map(([w, g]) => ({ fr, w, g })));
  return settle(pick(combos, n, seed), article).map(({ fr, w: base, g }) => {
    const table = article === 'der' ? DER : EIN;
    const at = fr.text.startsWith('✱');
    const right = at ? cap(table[fr.c][g]) : table[fr.c][g];
    const w = fr.c === 'gen' && g !== 'f' ? GENITIVE[base]! : base;
    const forms = article === 'ein' ? ['ein', 'eine', 'einen', 'einem', 'einer'] : fr.c === 'gen' ? ['der', 'die', 'das', 'des', 'dem'] : ['der', 'die', 'das', 'den', 'dem'];
    const bank = forms.map((x) => (at ? cap(x) : x));
    return make.cloze(fr.text.replace('✱', `___ ${w}`), [[right]], {
      why: `${DER.nom[g]} ${base} · ${CASE_NAME[fr.c]}: ${T(fr.why[0], fr.why[1])} → „${table[fr.c][g]} ${w}“`,
      cat: 'case', skill: 'g.case', area: 'grammar',
    }, bank);
  });
}

/** Adjective ending to type, with the basic form given. */
function adjectiveGaps(make: Make, kind: 'weak' | 'mixed', n: number, seed: string): RawExercise[] {
  const frames = [...ACC_FRAMES, ...DAT_FRAMES, ...PREP_DAT.filter((x) => x.who === 'person')];
  const combos: Combo[] = frames.flatMap((fr) => listOf(fr.who).filter(([w]) => w !== 'Baby').map(([w, g]) => ({ fr, w, g })));
  return settle(pick(combos, n, seed), kind === 'weak' ? 'der' : 'ein').map(({ fr, w, g }, i) => {
    const adjs = fr.who === 'person' ? ADJ_PEOPLE : ADJ_THINGS;
    const chosen = adjs[i % adjs.length]!;
    const a = w === 'Kind' && chosen === 'alt' ? 'nett' : chosen;
    const art = (kind === 'weak' ? DER : EIN)[fr.c][g];
    const end = (kind === 'weak' ? weak : mixed)(fr.c, g);
    const shown = fr.text.startsWith('✱') ? cap(art) : art;
    return make.cloze(`${fr.text.replace('✱', `${shown} ___ ${w}`)} (${a})`, [[a + end]], {
      why: `${GENDER[g]} ${w} · ${CASE_NAME[fr.c]} → „${art} ${a}${end} ${w}“`,
      cat: 'adjective', skill: 'g.adjectives', area: 'grammar',
    });
  });
}

// ───────────── from the vocabulary of the lessons ─────────────

const MORE = T('From the words of your lessons.', 'Fra ordene i leksjonene dine.');

/** Where a topic sits on the learning path: the lessons in order and the lesson that unlocks the topic. */
interface Path {
  lessons: string[];
  unlock: string;
}
/**
 * Only words somebody has met when the topic opens (lessons up to the unlocking one). If these are fewer than the exercises
 * need, the words of the next lessons fill up, nearest first – so the number of exercises (and with it their ids) stays the same.
 * Without a known unlocking lesson nothing is filtered.
 */
function known(pool: VocabItem[], n: number, path: Path): VocabItem[] {
  const at = (id: string | null): number => {
    const i = id ? path.lessons.indexOf(id) : -1;
    return i < 0 ? Infinity : i;
  };
  const limit = at(path.unlock);
  const learned = pool.filter((v) => at(v.lessonId) <= limit);
  if (learned.length >= n) return learned;
  const later = pool.filter((v) => at(v.lessonId) > limit).sort((a, b) => at(a.lessonId) - at(b.lessonId));
  return [...learned, ...later.slice(0, n - learned.length)];
}
/** Modal verbs follow their own pattern (own topic) and are not used in the spoken perfect. */
const MODALS = ['können', 'müssen', 'dürfen', 'wollen', 'sollen', 'mögen', 'möchten'];
/** Not „e → i/ie, a → ä“ either: wissen – weiß, werden – wird. */
const NO_VOWEL_RULE = [...MODALS, 'wissen', 'werden'];

function articlesOfWords(make: Make, vocab: VocabItem[], levels: string[], n: number, seed: string, path: Path): RawExercise[] {
  const nouns = vocab.filter((v) => v.pos === 'subst' && levels.includes(v.level) && v.forms[1] && v.forms[1] !== `die ${v.lemma}` && (v.gender === 'm' || v.gender === 'f' || v.gender === 'n'));
  return pick(known(nouns, n, path), n, seed).map((v) =>
    make.cloze(`___ ${v.lemma}`, [[DER.nom[v.gender as 'm']]], { why: `„${v.forms[0]}“ – ${v.meaningDe}. ${MORE}`, cat: 'gender_article', skill: 'g.gender', area: 'grammar' }, ['der', 'die', 'das']),
  );
}
function plurals(make: Make, vocab: VocabItem[], n: number, seed: string, path: Path): RawExercise[] {
  const nouns = vocab.filter((v) => v.pos === 'subst' && ['A0', 'A1', 'A2'].includes(v.level) && v.forms.length === 2);
  return pick(known(nouns, n, path), n, seed).map((v) => {
    const pl = v.forms[1]!.replace(/^die /, '');
    return make.cloze(`${v.forms[0]} – zwei ___`, [[pl]], { why: `„${v.forms[0]}, ${v.forms[1]}“ – ${v.meaningDe}`, cat: 'plural', skill: 'g.plural', area: 'grammar' });
  });
}
const REFLEXIVE_OR_ODD = /[ /]/;
const verbs = (vocab: VocabItem[], levels: string[]): VocabItem[] => vocab.filter((v) => v.pos === 'verb' && v.forms.length === 4 && levels.includes(v.level) && !REFLEXIVE_OR_ODD.test(v.lemma));

function participles(make: Make, vocab: VocabItem[], n: number, seed: string, aux: boolean, path: Path): RawExercise[] {
  return pick(known(verbs(vocab, ['A1', 'A2']).filter((v) => !MODALS.includes(v.lemma)), n, path), n, seed).map((v) => {
    const [a, ...p] = v.forms[3]!.split(' ');
    const part = p.join(' ');
    return aux
      ? make.mc(T(`Perfect of „${v.lemma}“: which is right?`, `Perfektum av „${v.lemma}“: hva er riktig?`), [`er hat ${part}`, `er ist ${part}`], a === 'ist' ? 1 : 0, { why: `„${v.lemma} – ${v.forms[3]}“ (${v.meaningDe})`, cat: 'verb_past', skill: 'g.past', area: 'grammar' })
      : make.cloze(`${v.lemma} – er ${a} ___`, [[part]], { why: `„${v.lemma} – ${v.forms[2]} – ${v.forms[3]}“ (${v.meaningDe})`, cat: 'verb_past', skill: 'g.past', area: 'grammar' });
  });
}
function simplePast(make: Make, vocab: VocabItem[], n: number, seed: string, path: Path): RawExercise[] {
  return pick(known(verbs(vocab, ['A1', 'A2', 'B1']).filter((v) => !v.forms[2]!.includes(' ')), n, path), n, seed).map((v) =>
    make.cloze(`${v.lemma} – er ___ (Präteritum)`, [verbForms(v, 2)], { why: `„${v.lemma} – ${v.forms[2]} – ${v.forms[3]}“ (${v.meaningDe})`, cat: 'verb_past', skill: 'g.past', area: 'grammar' }),
  );
}
function thirdPerson(make: Make, vocab: VocabItem[], levels: string[], n: number, seed: string, changing: boolean, path: Path): RawExercise[] {
  const all = verbs(vocab, levels).filter((v) => !v.forms[1]!.includes(' '));
  const regular = (v: VocabItem): boolean => v.forms[1] === v.lemma.replace(/e?n$/, '') + 't' || v.forms[1] === v.lemma.replace(/e?n$/, '') + 'et';
  const pool = all.filter((v) => regular(v) !== changing && !['sein', 'haben'].includes(v.lemma) && !(changing && NO_VOWEL_RULE.includes(v.lemma)));
  return pick(known(pool, n, path), n, seed).map((v) =>
    make.cloze(`${v.lemma} – er ___ (Präsens)`, [verbForms(v, 1)], { why: `„${v.lemma}, er ${v.forms[1]}“ – ${v.meaningDe}`, cat: 'verb_present', skill: 'g.verb_present', area: 'grammar' }),
  );
}
function comparatives(make: Make, vocab: VocabItem[], n: number, seed: string, path: Path): RawExercise[] {
  return pick(known(vocab.filter((v) => v.pos === 'adj' && v.forms.length === 3 && ['A0', 'A1', 'A2'].includes(v.level)), n, path), n, seed).map((v, i) =>
    i % 2
      ? make.cloze(`${v.lemma} – ___ – ${v.forms[2]}`, [[v.forms[1]!]], { why: `„${v.forms.join(' – ')}“ (${v.meaningDe})`, cat: 'adjective', skill: 'g.adjectives', area: 'grammar' })
      : make.cloze(`${v.lemma} – ${v.forms[1]} – am ___`, [[v.forms[2]!.replace(/^am /, '')]], { why: `„${v.forms.join(' – ')}“ (${v.meaningDe})`, cat: 'adjective', skill: 'g.adjectives', area: 'grammar' }),
  );
}

// ───────────── possessives ─────────────

const OWNER: [string, string][] = [['ich', 'mein'], ['du', 'dein'], ['Paul', 'sein'], ['Anna', 'ihr'], ['wir', 'unser']];
function possessives(make: Make, n: number, seed: string): RawExercise[] {
  const combos = OWNER.flatMap((o) => [...THINGS.slice(0, 9), ...PEOPLE.filter(([w]) => ['Freund', 'Nachbarin', 'Chef'].includes(w))].flatMap(([w, g]) => (['nom', 'acc'] as const).map((c) => ({ o, w, g, c }))));
  return pick(combos, n, seed).map(({ o, w, g, c }) => {
    const form = o[1] + EIN[c][g].slice(3);
    return make.cloze(c === 'nom' ? `Das ist ___ ${w}. (${o[0]})` : `Ich suche ___ ${w}. (${o[0]})`, [[form]], {
      why: `${o[0]} → „${o[1]}“ · ${DER.nom[g]} ${w}, ${CASE_NAME[c]} → „${form} ${w}“`, cat: 'possessive', skill: 'g.possessive', area: 'grammar',
    });
  });
}

/** Extra exercises per grammar topic. `lessons` (ids in order) and `unlock` limit the words to those known when the topic opens. */
export function grammarDrills(id: string, make: Make, vocab: VocabItem[], lessons: string[] = [], unlock = ''): RawExercise[] {
  const path: Path = { lessons, unlock };
  switch (id) {
    case 'g-praesens': return thirdPerson(make, vocab, ['A0', 'A1'], 8, id, false, path);
    case 'g-vokalwechsel': return thirdPerson(make, vocab, ['A0', 'A1', 'A2'], 10, id, true, path);
    case 'g-genus': return articlesOfWords(make, vocab, ['A0', 'A1'], 16, id, path);
    case 'g-ein-kein': return articleGaps(make, ACC_FRAMES.filter((x) => x.c === 'nom'), 6, id, 'ein');
    case 'g-plural': return plurals(make, vocab, 16, id, path);
    case 'g-possessiv': return possessives(make, 14, id);
    case 'g-akkusativ': return [...articleGaps(make, ACC_FRAMES, 10, id, 'der'), ...articleGaps(make, ACC_FRAMES.filter((x) => x.c === 'acc'), 8, `${id}e`, 'ein')];
    case 'g-praep-akk': return articleGaps(make, PREP_ACC, 12, id, 'der');
    case 'g-wechsel': return articleGaps(make, TWO_WAY, 16, id, 'der');
    case 'g-praep-dat': return articleGaps(make, PREP_DAT, 12, id, 'der');
    case 'g-dativ': return [...articleGaps(make, DAT_FRAMES, 10, id, 'der'), ...articleGaps(make, DAT_FRAMES, 8, `${id}e`, 'ein')];
    case 'g-genitiv': return articleGaps(make, GEN_FRAMES, 12, id, 'der');
    case 'g-perfekt': return participles(make, vocab, 12, id, true, path);
    case 'g-partizip': return participles(make, vocab, 16, id, false, path);
    case 'g-praeteritum': return simplePast(make, vocab, 16, id, path);
    case 'g-adj-best': return adjectiveGaps(make, 'weak', 16, id);
    case 'g-adj-unbest': return adjectiveGaps(make, 'mixed', 16, id);
    case 'g-komparativ': return comparatives(make, vocab, 12, id, path);
    default: return [];
  }
}
