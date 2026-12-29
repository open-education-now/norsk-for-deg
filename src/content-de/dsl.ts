/**
 * Compact format for the German content. Every explanation is written as `{English|Norsk}`; everything outside the braces is
 * German. Errors in the format stop the start with the line concerned.
 *
 * Lesson block:
 *   @ a1-09 | Im Café | {Ordering, tasting, paying|Bestille, smake, betale} | {Café|Kafé} | a1.cafe | g-…,g-…
 *   ! {goal} ; {goal} ; {goal}
 *   # {heading} : {text with „German words“}
 *   > German sentence. = {translation}
 *   + die Tasse, Tassen = {cup|kopp}            noun (article, plural)          – uncountable: „der Tee“
 *   + bestellen, bestellt, bestellte, hat bestellt = {to order|å bestille}       verb: infinitive, er-form, past, perfect
 *   + gut, besser, am besten = {good|god}        adjective with comparison (or „rot #adj“)
 *   + oft #adv = {often|ofte}                    other words with part of speech
 *   R Titel = text ( \n for line breaks )
 *   r {translation of the text}
 *   R2 Titel = text, r2 {translation}        second part of another text type with its own recording (optional)
 *   (exercises, see below)
 *   = {summary}
 * Grammar block:
 *   @ g-akkusativ | A1 | {title} | {category} | g.case | a1-05
 *   ! {rule}    ~ {explanation or table row lines joined with \n}    % {contrast}
 *   > example   x wrong sentence → right sentence : {note}
 * Exercises (`[category]` optional, `:: {why}` at the end, the first option is always the right one):
 *   mc: {question} = right ; wrong ; wrong :: {why}      rq: the same about the reading text
 *   gap: Ich ___ Anna. = heiße / bin ( variants with „/“, gaps with „;“ ) & heiße, heißt, heißen (word list) :: {why}
 *   de: {source} = German ; German      to: German = {a|b} ; {a|b}      ord: German sentence = {translation} ; other order
 *   err: Ich *bin* Hunger = habe :: {why}      pair: Tasse={cup|kopp} ; …      conj: sein = {to be} : ich=bin ; du=bist
 */
import { T } from '../course/text.ts';
import type { ErrorCategory, Level } from '../domain/exercise-schema.ts';
import type { LessonReading } from '../domain/reading.ts';
import { correctedTokens, seededPermutation } from '../domain/text.ts';
import { exercises, type Opts, type RawExercise } from '../content/builders.ts';
import type { Example, VocabItem } from '../content/schema.ts';

export class ContentError extends Error {}

/** `{English|Norsk}` → text with both languages. */
export function dual(s: string): string {
  return s.replace(/\{([^{}]*)\}/g, (m, inner: string) => {
    const i = inner.indexOf('|');
    if (i < 0 || inner.indexOf('|', i + 1) >= 0) throw new ContentError(`Zwei Sprachen erwartet: ${m.slice(0, 120)}`);
    const en = inner.slice(0, i).trim();
    const no = inner.slice(i + 1).trim();
    if (!en || !no) throw new ContentError(`Leere Übersetzung: ${m.slice(0, 120)}`);
    return T(en, no);
  });
}
const unescape = (s: string): string => s.replace(/\\n/g, '\n');
const text = (s: string): string => dual(unescape(s.trim()));

/** Splits at a separator outside of `{…}`. */
export function split(s: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === '{') depth++;
    if (ch === '}') depth--;
    if (depth === 0 && s.startsWith(sep, i)) {
      out.push(cur.trim());
      cur = '';
      i += sep.length - 1;
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}
function two(s: string, sep: string): [string, string] {
  const p = split(s, sep);
  if (p.length < 2) throw new ContentError(`„${sep}“ fehlt: ${s.slice(0, 120)}`);
  return [p[0]!, p.slice(1).join(` ${sep} `)];
}

// ───────────── words ─────────────

export const asciiSlug = (s: string): string =>
  s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/é/g, 'e').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

const GENDER: Record<string, VocabItem['gender']> = { der: 'm', die: 'f', das: 'n' };
const AUX = /^(hat|ist|hat\/ist|ist\/hat) /;

/** One line of vocabulary → dictionary entry. */
export function word(line: string, ctx: { lessonId: string | null; level: Level; topic: string }): VocabItem {
  const [left, meaning] = two(line, '=');
  const tag = /\s#([a-z]+)$/.exec(left);
  const parts = left.replace(/\s#[a-z]+$/, '').split(',').map((x) => x.trim()).filter(Boolean);
  const head = parts[0]!;
  const noun = /^(der|die|das) (\p{Lu}.*)$/u.exec(head);
  let pos: VocabItem['pos'];
  let gender: VocabItem['gender'] = null;
  let lemma = head;
  let forms: string[] = [];
  if (noun && (!tag || tag[1] === 'subst')) {
    pos = 'subst';
    lemma = noun[2]!;
    const pl = parts[1];
    gender = pl === 'pl' ? 'pl' : GENDER[noun[1]!]!;
    forms = pl && pl !== 'pl' ? [head, `die ${pl}`] : [head];
  } else if (!tag && parts.length === 4 && AUX.test(parts[3]!)) {
    pos = 'verb';
    forms = parts;
  } else if (!tag && parts.length === 3 && /^am /.test(parts[2]!)) {
    pos = 'adj';
    forms = parts;
  } else {
    if (!tag) throw new ContentError(`Wortart fehlt: ${line}`);
    pos = tag[1] as VocabItem['pos'];
    forms = parts.slice(1);
  }
  return { id: `v.de.${pos}.${asciiSlug(lemma)}`, lemma, pos, gender, meaningDe: dual(meaning), forms, examples: [], topic: ctx.topic, level: ctx.level, lessonId: ctx.lessonId };
}

// ───────────── exercises ─────────────

const CAT: Record<string, { cat: ErrorCategory; skill?: string }> = {
  voc: { cat: 'vocabulary' },
  sp: { cat: 'spelling' },
  uml: { cat: 'special_letters' },
  gen: { cat: 'gender_article', skill: 'g.gender' },
  art: { cat: 'definite_form', skill: 'g.gender' },
  pl: { cat: 'plural', skill: 'g.plural' },
  pres: { cat: 'verb_present', skill: 'g.verb_present' },
  past: { cat: 'verb_past', skill: 'g.past' },
  v2: { cat: 'word_order_v2', skill: 'g.word_order' },
  neg: { cat: 'negation', skill: 'g.negation' },
  q: { cat: 'question', skill: 'g.questions' },
  pron: { cat: 'pronoun', skill: 'g.pronouns' },
  poss: { cat: 'possessive', skill: 'g.possessive' },
  prep: { cat: 'preposition', skill: 'g.prepositions' },
  adj: { cat: 'adjective', skill: 'g.adjectives' },
  mod: { cat: 'modal_verb', skill: 'g.modal' },
  num: { cat: 'numbers' },
  time: { cat: 'time' },
  sub: { cat: 'subordinate_clause', skill: 'g.subordinate' },
  case: { cat: 'case', skill: 'g.case' },
  oth: { cat: 'other' },
};
const READ = 'Leseverstehen: Wähle die richtige Antwort.';

export type Make = ReturnType<typeof exercises>;

/** Puts the right option (always written first) at a fixed but varying position. */
function shuffled(options: string[], seed: string): { options: string[]; correct: number } {
  const perm = seededPermutation(options.length, seed);
  return { options: perm.map((i) => options[i]!), correct: perm.indexOf(0) };
}

export function exercise(line: string, make: Make, seed: string, defaults: { cat?: string } = {}): RawExercise {
  const m = /^(\w+)(?:\[(\w+)\])?:\s*(.+)$/s.exec(line);
  if (!m) throw new ContentError(`Übung nicht lesbar: ${line.slice(0, 120)}`);
  const kind = m[1]!;
  const tag = m[2] ?? defaults.cat;
  const parts = split(m[3]!, '::');
  const main = parts[0]!;
  const c = tag ? CAT[tag] : undefined;
  if (tag && !c) throw new ContentError(`Unbekannte Fehlerart [${tag}]: ${line.slice(0, 120)}`);
  const grammar = !!c && !['vocabulary', 'spelling', 'numbers', 'time'].includes(c.cat);
  const why = parts[1] ? text(parts[1]) : '';
  const o = (fallback: string): Opts => ({ why: why || fallback, ...(c ? { cat: c.cat, ...(c.skill ? { skill: c.skill } : {}) } : {}), ...(grammar ? { area: 'grammar' as const } : {}) });
  switch (kind) {
    case 'mc':
    case 'rq': {
      const [q, opts] = two(main, '=');
      const all = split(opts, ';').map(text);
      if (all.length < 2 || new Set(all).size !== all.length) throw new ContentError(`Antworten prüfen: ${line.slice(0, 140)}`);
      const s = shuffled(all, seed);
      const opt = o(`„${all[0]!}“`);
      return kind === 'rq' ? make.mc(text(q), s.options, s.correct, { ...opt, area: 'reading' }, READ) : make.mc(text(q), s.options, s.correct, opt);
    }
    case 'gap': {
      const [sentence, rest] = two(main, '=');
      const [answers, bank] = split(rest, '&');
      const blanks = split(answers!, ';').map((b) => b.split('/').map((x) => x.trim()).filter(Boolean));
      const gaps = sentence.split('___').length - 1;
      if (gaps !== blanks.length) throw new ContentError(`${gaps} Lücken, ${blanks.length} Lösungen: ${line.slice(0, 140)}`);
      const words = bank ? bank.split(',').map((x) => x.trim()) : undefined;
      if (words) for (const b of blanks) if (!words.includes(b[0]!)) throw new ContentError(`Wortliste ohne Lösung „${b[0]}“: ${line.slice(0, 140)}`);
      const perm = words ? seededPermutation(words.length, seed).map((i) => words[i]!) : undefined;
      return make.cloze(text(sentence), blanks, o(`„${sentence.split('___').map((p, i) => p + (blanks[i]?.[0] ?? '')).join('')}“`), perm);
    }
    case 'de': {
      const [src, acc] = two(main, '=');
      const all = split(acc, ';');
      return make.toNo(text(src), all, o(`„${all[0]}“`));
    }
    case 'to': {
      const [src, acc] = two(main, '=');
      const all = split(acc, ';').map(text);
      return make.toDe(src, all, o(all[0]!));
    }
    case 'ord': {
      const [sentence, rest] = two(main, '=');
      const [tr, ...also] = split(rest, ';');
      return make.order(sentence, { cat: 'word_order_v2', skill: 'g.word_order', ...o(`„${sentence}“`), translation: text(tr!), also });
    }
    case 'err': {
      const [sentence, right] = two(main, '=');
      const tokens = sentence.split(' ');
      const i = tokens.findIndex((x) => /^\*.+\*,?$/.test(x));
      if (i < 0) throw new ContentError(`Fehlerwort mit *…* markieren: ${line.slice(0, 140)}`);
      tokens[i] = tokens[i]!.replace(/\*/g, '');
      if (tokens[i] === right.trim()) throw new ContentError(`Fehlerwort und Lösung sind gleich: ${line.slice(0, 140)}`);
      return make.findError(tokens.join(' '), i, right.trim(), o(`„${correctedTokens(tokens, i, right.trim()).join(' ')}“`));
    }
    case 'pair': {
      const pairs = split(main, ';').map((p) => two(p, '=').map(text) as [string, string]);
      return make.pairs(pairs, o(T('Pairs that belong together.', 'Par som hører sammen.')));
    }
    case 'conj': {
      const [verb, rest] = two(main, '=');
      const [meaning, cells] = two(rest, ':');
      return make.conj(
        verb,
        text(meaning),
        split(cells, ';').map((x) => {
          const [l, a] = two(x, '=');
          return [text(l), ...a.split('/').map((y) => y.trim())] as [string, ...string[]];
        }),
        o(`„${verb}“`),
      );
    }
    default:
      throw new ContentError(`Unbekannte Übung „${kind}“`);
  }
}

// ───────────── lessons ─────────────

export interface RawLesson {
  id: string;
  level: Level;
  order: number;
  title: string;
  subtitle: string;
  topic: string;
  skillIds: string[];
  objectives: string[];
  prerequisiteIds: string[];
  estimatedMinutes: number;
  intro: { heading: string; body: string }[];
  examples: Example[];
  reading: LessonReading | null;
  vocabularyIds: string[];
  grammarTopicIds: string[];
  exercises: RawExercise[];
  summary: string;
}

const lines = (block: string): string[] => block.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//'));

/** Several lessons of a level in one text; each one needs the one before. */
export function parseLessons(level: Level, source: string, previous: string | null): { lessons: RawLesson[]; vocab: VocabItem[] } {
  const lessons: RawLesson[] = [];
  const vocab: VocabItem[] = [];
  let before = previous;
  const blocks = source.split(/^@ /m).slice(1);
  for (const [n, block] of blocks.entries()) {
    const [head, ...body] = lines(block);
    const [id, title, subtitle, topic, skill, grammar] = split(head!, '|').map((x) => x.trim());
    if (!id || !title || !subtitle || !topic || !skill) throw new ContentError(`Kopfzeile unvollständig: ${head}`);
    const l: RawLesson = {
      id, level, order: n + 1, title, subtitle: dual(subtitle), topic: dual(topic), skillIds: [skill], objectives: [], prerequisiteIds: before ? [before] : [], estimatedMinutes: level === 'A0' ? 12 : level === 'A1' ? 15 : level === 'A2' ? 18 : 22,
      intro: [], examples: [], reading: null, vocabularyIds: [], grammarTopicIds: grammar ? grammar.split(',').map((x) => x.trim()).filter(Boolean) : [], exercises: [], summary: '',
    };
    const make = exercises({ prefix: id, level, skillId: skill, objective: l.subtitle, lessonId: id });
    const raw: string[] = [];
    try {
      for (const line of body) {
        const rest = line.slice(1).trim();
        if (line.startsWith('! ')) l.objectives = split(rest, ';').map(text);
        else if (line.startsWith('# ')) {
          const [h, b] = two(rest, ':');
          l.intro.push({ heading: text(h), body: text(b) });
        } else if (line.startsWith('> ')) {
          const [no, de] = two(rest, '=');
          l.examples.push({ no, de: text(de) });
        } else if (line.startsWith('+ ')) vocab.push(word(rest, { lessonId: id, level, topic: l.topic }));
        else if (line.startsWith('R ')) {
          const [t, x] = two(rest, '=');
          l.reading = { title: t, text: unescape(x), translation: '' };
        } else if (line.startsWith('r ') && l.reading) l.reading.translation = text(rest);
        else if (line.startsWith('R2 ') && l.reading) {
          const [t, x] = two(line.slice(3), '=');
          l.reading.more = { title: t, text: unescape(x), translation: '' };
        } else if (line.startsWith('r2 ') && l.reading?.more) l.reading.more.translation = text(line.slice(3).trim());
        else if (line.startsWith('= ')) l.summary = text(rest);
        else raw.push(line);
      }
      const own = vocab.filter((v) => v.lessonId === id);
      l.vocabularyIds = own.map((v) => v.id);
      const written = raw.map((x, i) => exercise(x, make, `${id}.${i}`));
      // two matching exercises from the words of the lesson, the first one at the start
      const show = (v: VocabItem): string => (v.pos === 'subst' ? v.forms[0]! : v.lemma);
      const distinct = own.filter((v, i) => own.findIndex((w) => w.meaningDe === v.meaningDe) === i);
      const pairs = (from: number): RawExercise => make.pairs(distinct.slice(from, from + 5).map((v) => [show(v), v.meaningDe] as [string, string]), { why: T('The most important words of this lesson.', 'De viktigste ordene i denne leksjonen.') });
      const auto = [pairs(0), ...(distinct.length >= 10 ? [pairs(5)] : [])];
      l.exercises = [auto[0]!, ...written.slice(0, 5), ...auto.slice(1), ...written.slice(5)];
    } catch (e) {
      throw new ContentError(`Lektion ${id}: ${e instanceof Error ? e.message : String(e)}`);
    }
    lessons.push(l);
    before = id;
  }
  return { lessons, vocab };
}

// ───────────── grammar ─────────────

export interface RawTopic {
  id: string;
  level: Level;
  order: number;
  title: string;
  category: string;
  skillId: string;
  unlockLessonId: string;
  rule: string;
  explanation: string[];
  contrast: string;
  examples: Example[];
  commonErrors: { wrong: string; right: string; note: string }[];
  exercises: RawExercise[];
}

/** Typical mistakes and example sentences of a topic as exercises: right or wrong? What does it mean? */
function fromTopic(t: RawTopic, make: Make, cat: string): RawExercise[] {
  const clean = (s: string): boolean => !/[…/(]/.test(s) && s.split(' ').length >= 3;
  const o = (why: string): Opts => ({ why, cat: CAT[cat]!.cat, area: 'grammar' });
  const right = t.commonErrors.filter((e) => clean(e.wrong) && clean(e.right)).slice(0, 2).map((e, i) => {
    const s = shuffled([e.right, e.wrong], `${t.id}.x${i}`);
    return make.mc(T('Which sentence is correct?', 'Hvilken setning er riktig?'), s.options, s.correct, o(e.note));
  });
  const meaning = t.examples.length >= 3 ? t.examples.slice(0, 2).map((e, i) => {
    const others = t.examples.filter((x) => x !== e).slice(0, 2).map((x) => x.de);
    const s = shuffled([e.de, ...others], `${t.id}.m${i}`);
    return make.mc(`„${e.no}“`, s.options, s.correct, { ...o(`„${e.no}“ – ${e.de}`), area: 'reading' });
  }) : [];
  return [...right, ...meaning];
}

/** `more` = second round of exercises („@ id“ + exercise lines, grammar-more.ts). `extra` also gets the lesson that unlocks the topic. */
export function parseGrammar(source: string, extra: (id: string, make: Make, unlock: string) => RawExercise[], more = ''): RawTopic[] {
  const second = new Map(more.split(/^@ /m).slice(1).map((b) => {
    const [id, ...rest] = lines(b);
    return [id!, rest] as const;
  }));
  return source.split(/^@ /m).slice(1).map((block, n) => {
    const [head, ...body] = lines(block);
    const [id, level, title, category, skill, unlock] = split(head!, '|').map((x) => x.trim()) as [string, Level, string, string, string, string];
    if (!unlock) throw new ContentError(`Kopfzeile unvollständig: ${head}`);
    const t: RawTopic = { id, level, order: n + 1, title: dual(title), category: dual(category), skillId: skill, unlockLessonId: unlock, rule: '', explanation: [], contrast: '', examples: [], commonErrors: [], exercises: [] };
    const make = exercises({ prefix: id, level, skillId: skill, objective: t.title, grammarTopicId: id });
    const raw: string[] = [];
    const table: string[] = [];
    const flush = (): void => {
      if (table.length) t.explanation.push(table.splice(0).join('\n'));
    };
    try {
      for (const line of body) {
        const rest = line.slice(1).trim();
        if (line.startsWith('|')) {
          table.push(dual(line));
          continue;
        }
        flush();
        if (line.startsWith('! ')) t.rule = text(rest);
        else if (line.startsWith('~ ')) t.explanation.push(text(rest));
        else if (line.startsWith('% ')) t.contrast = text(rest);
        else if (line.startsWith('> ')) {
          const [no, de] = two(rest, '=');
          t.examples.push({ no, de: text(de) });
        } else if (line.startsWith('x ')) {
          const [pair, note] = two(rest, ' : ');
          const [wrong, right] = two(pair, '→');
          t.commonErrors.push({ wrong, right, note: text(note) });
        } else raw.push(line);
      }
      flush();
      const cat = SKILL_CAT[skill] ?? 'oth';
      t.exercises = [...[...raw, ...(second.get(id) ?? [])].map((x, i) => exercise(x, make, `${id}.${i}`, { cat })), ...fromTopic(t, make, cat), ...extra(id, make, unlock)];
    } catch (e) {
      throw new ContentError(`Grammatik ${id}: ${e instanceof Error ? e.message : String(e)}`);
    }
    return t;
  });
}

/** Default error type of a grammar skill. */
const SKILL_CAT: Record<string, string> = {
  'g.gender': 'gen', 'g.plural': 'pl', 'g.verb_present': 'pres', 'g.past': 'past', 'g.word_order': 'v2', 'g.negation': 'neg', 'g.questions': 'q', 'g.pronouns': 'pron', 'g.possessive': 'poss',
  'g.prepositions': 'prep', 'g.adjectives': 'adj', 'g.modal': 'mod', 'g.subordinate': 'sub', 'g.case': 'case', 'g.passive': 'oth', 'g.subjunctive': 'oth', 'g.style': 'oth',
};
