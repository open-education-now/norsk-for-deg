/** German for English and Norwegian speakers („Deutsch für Dich“) – content in src/content-de. */
import type { Exercise } from '../domain/exercise-schema.ts';
import { LEARNER_NAME } from '../domain/personalize.ts';
import { solutionText } from '../domain/solution-text.ts';
import { ADVENT, CULTURE_QUIZ, publicCulture } from '../content-de/culture.ts';
import { exams, stories } from '../content-de/exam.ts';
import { formDrillOpen, FORMS_LOCKED, formsReady } from '../content-de/form-drills.ts';
import { CONTENT_SOURCE, CONTENT_VERSION, loadContent } from '../content-de/index.ts';
import { guidedDialogues, writingModels } from '../content-de/practice.ts';
import { WRITING_NEEDS_DE } from '../content-de/writing-needs.ts';
import { parseNeeds } from '../domain/writing-check.ts';
import { DLF_HOSTS } from '../domain/radio.ts';
import { loc, locDeep, T } from './text.ts';
import type { Course } from './types.ts';

const dlf = (n: 1 | 2 | 3): { url: string; fallback: string } => {
  const base = `https://${DLF_HOSTS[n - 1]}/dlf/0${n}`;
  return { url: `${base}/high/aac/stream.aac`, fallback: `${base}/128/mp3/stream.mp3` };
};

/** ä/ö/ü/ß can also be written ae/oe/ue/ss (keyboard without umlauts, Switzerland) – that is no mistake. */
const plain = (s: string): string => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');

const EIN = /^(k|m|d|s)?ein(e|en|em|er|es)?$/;

/** „to know (a fact); to be able (to)“ → single answers; notes in brackets do not have to be typed. */
function meanings(m: string): string[] {
  const bare = m.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  const parts = bare.split(/[,;/]/).map((x) => x.trim()).filter(Boolean);
  // „to buy“ / „å kjøpe“: also without „to“/„å“
  return [...new Set([...parts, bare, m, ...parts.map((x) => x.replace(/^(to|å|the|a|an) /i, ''))].filter(Boolean))];
}

let known: Map<string, string> | null = null;
/** Translations of whole sentences: examples, word-order exercises, listening dialogues. */
function sentences(): Map<string, string> {
  if (known) return known;
  const c = loadContent();
  known = new Map();
  const add = (no: string, de: string): void => {
    known!.set(no.trim(), de);
    known!.set(no.trim().replace(/[.!?]$/, ''), de);
  };
  for (const l of c.lessons) for (const e of l.examples) add(e.no, e.de);
  for (const g of c.grammar) for (const e of g.examples) add(e.no, e.de);
  for (const l of c.listening) for (const x of l.lines) add(x.no, x.de);
  for (const s of c.speaking) for (const x of s.sentences) add(x.no, x.de);
  return known;
}

const NEEDS = parseNeeds(WRITING_NEEDS_DE);

export const german: Course = {
  id: 'de',
  brand: ['Deutsch', 'für Dich'],
  product: 'Deutsch für Dich',
  tag: 'de',
  speechLang: 'de-DE',
  voiceLang: /^de(-|_|$)/i,
  locale: 'de-DE',
  uiLangs: ['en', 'no'],
  contentLang: null,
  loadPack: async (lang) => (lang === 'no' ? (await import('../client/i18n/no-pack.ts')).NO_PACK : (await import('../client/i18n/en-de-pack.ts')).EN_DE_PACK),
  storage: { db: 'deutsch-fuer-dich', prefix: 'deutsch', backup: 'deutsch-local-backup' },
  audioBase: './audio-de/',
  contentVersion: CONTENT_VERSION,
  contentSource: CONTENT_SOURCE,
  loadContent,
  calendar: ADVENT,
  culture: publicCulture,
  cultureQuiz: CULTURE_QUIZ,
  exams,
  stories,
  dialogues: guidedDialogues,
  writing: writingModels.map((m) => ({ ...m, needs: NEEDS.get(m.id) })),
  levels: [
    { level: 'A0', title: T('First steps', 'De første stegene'), description: T('Umlauts, ß, sounds, greetings, numbers, first sentences', 'Omlyder, ß, lyder, hilsener, tall, de første setningene'), available: true },
    { level: 'A1', title: T('Basics', 'Grunnlag'), description: T('Introducing yourself, family, time, shopping, der/die/das, accusative, modal verbs', 'Presentere seg, familie, klokka, handling, der/die/das, akkusativ, modalverb'), available: true },
    { level: 'A2', title: T('Everyday life', 'Hverdagen'), description: T('Housing, trains, doctor, travelling, dative, perfect tense, subordinate clauses, adjective endings', 'Bolig, tog, lege, reise, dativ, perfektum, leddsetninger, adjektivendelser'), available: true },
    { level: 'B1', title: T('On your own feet', 'På egne bein'), description: T('Authorities, work, news, neighbours, passive, relative clauses, genitive, subjunctive', 'Myndigheter, arbeid, nyheter, naboer, passiv, relativsetninger, genitiv, konjunktiv'), available: true },
    { level: 'B2', title: T('Confident at work', 'Trygg på jobben'), description: T('Application, meetings, presenting, politics, labour law, reported speech, nuances of certainty', 'Søknad, møter, presentasjon, politikk, arbeidsrett, indirekte tale, grader av sikkerhet'), available: true },
    { level: 'C1', title: T('Nuances', 'Nyanser'), description: T('Idioms, modal particles, technical language, debate, dialects, literature', 'Uttrykk, modalpartikler, fagspråk, debatt, dialekter, litteratur'), available: true },
  ],
  defaultGoal: T('Living and working in Germany', 'Bo og jobbe i Tyskland'),
  forms: { ready: formsReady, open: formDrillOpen, locked: FORMS_LOCKED },
  solution: (ex: Exercise, name = LEARNER_NAME) => {
    const swap = (s: string, from: string, to: string): string => (from && from !== to ? s.split(from).join(to) : s);
    const tr = (ex.payload as { translation?: unknown }).translation;
    const s = solutionText(ex, (no) => {
      const hit = sentences().get(swap(no, name, LEARNER_NAME)) ?? (ex.type === 'word_order' && typeof tr === 'string' ? tr : undefined);
      return hit === undefined ? undefined : swap(hit, LEARNER_NAME, name);
    });
    // options of multiple choice may be explanations, not German sentences
    return s;
  },
  exerciseForLang: (ex, lang) => locDeep(ex, lang),
  meaningAnswers: (m, lang) => [...new Set([...meanings(loc(m, lang)), ...meanings(loc(m, 'en'))])],
  specialChars: ['ä', 'ö', 'ü', 'ß'],
  spelling: {
    fold: (s) => plain(s).replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u').replace(/ss/g, 's'),
    special: /[äöüß]/,
    note: T('Mind ä, ö, ü and ß – they change the meaning: „schon“ (already) is not „schön“ (beautiful). Without those keys you can write ae, oe, ue, ss.', 'Pass på ä, ö, ü og ß – de endrer betydningen: „schon“ (allerede) er ikke „schön“ (pen). Uten disse tastene kan du skrive ae, oe, ue, ss.'),
    same: (a, b) => plain(a) === plain(b),
    otherWord: (a, b) => {
      const x = a.split(' ');
      const y = b.split(' ');
      // short words (dem/den, sie/sich, wo/wie) and the family of „ein“: one letter makes another word
      return x.length !== y.length || x.some((w, i) => w !== y[i] && (Math.min(w.length, y[i]!.length) < 5 || (EIN.test(w) && EIN.test(y[i]!))));
    },
    remark: (expected, given) => {
      const words = (s: string): string[] => s.normalize('NFC').replace(/[^\p{L}\p{N}\s-]/gu, ' ').split(/\s+/).filter(Boolean);
      const x = words(expected);
      const y = words(given);
      const small = x.filter((w, i) => i > 0 && /^\p{Lu}/u.test(w) && y[i] !== undefined && /^\p{Ll}/u.test(y[i]!));
      return small.length ? T(`Right! In German every noun has a capital letter: „${small[0]}“.`, `Riktig! På tysk skrives alle substantiv med stor bokstav: „${small[0]}“.`) : null;
    },
  },
  answerLangs: { learned: 'de', explained: ['en', 'no'] },
  lookup: { prefix: '', endings: ['esten', 'ester', 'estes', 'eren', 'erer', 'eres', 'sten', 'ste', 'ere', 'ern', 'ten', 'tet', 'est', 'en', 'em', 'er', 'es', 'et', 'st', 'te', 'e', 'n', 's', 't'] },
  nounHint: T('Answer with the article (der/die/das).', 'Svar med artikkel (der/die/das).'),
  praise: { series: ['Gut gemacht!', 'Sehr gut!', 'Beeindruckend!', 'Ausgezeichnet!'], done: 'Gut gemacht!', sorry: 'Entschuldigung!' },
  radio: {
    title: T('German radio', 'Tysk radio'),
    stations: [
      { id: 'dlf', name: 'Deutschlandfunk', hint: T('News, background, interviews – clear pronunciation.', 'Nyheter, bakgrunn, intervjuer – tydelig uttale.'), ...dlf(1) },
      { id: 'kultur', name: 'Deutschlandfunk Kultur', hint: T('Culture, radio plays and conversations.', 'Kultur, hørespill og samtaler.'), ...dlf(2) },
      { id: 'nova', name: 'Deutschlandfunk Nova', hint: T('Young programme: science, everyday life, casual language.', 'Ungt program: vitenskap, hverdag, uformelt språk.'), ...dlf(3) },
    ],
  },
};
