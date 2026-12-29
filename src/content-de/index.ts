/** All content of the German course, checked against the same schemas as the Norwegian one. */
import * as z from 'zod';
import { T } from '../course/text.ts';
import type { Content } from '../content/index.ts';
import { speakable, withAudio } from '../content/lesson-audio.ts';
import { listeningItemSchema } from '../content/listening.ts';
import { norwayWorldSchema } from '../content/norway.ts';
import { grammarTopicSchema, lessonSchema, skillSchema, vocabSchema, type Skill } from '../content/schema.ts';
import { speakingScenarioSchema, speakingSetSchema } from '../content/speaking.ts';
import { exerciseSchema, type Area, type Level } from '../domain/exercise-schema.ts';
import { WORLDS } from './culture.ts';
import { grammarDrills } from './drills.ts';
import { ContentError, parseGrammar } from './dsl.ts';
import { buildFormDrills } from './form-drills.ts';
import { GRAMMAR_A } from './grammar-1.ts';
import { GRAMMAR_B } from './grammar-2.ts';
import { GRAMMAR_MORE } from './grammar-more.ts';
import { attachExamples, parseExampleLines } from '../domain/gap-cards.ts';
import { EXAMPLES_DE } from './examples.ts';
import { a0 } from './lessons-a0.ts';
import { a1 } from './lessons-a1.ts';
import { a2 } from './lessons-a2.ts';
import { b1 } from './lessons-b1.ts';
import { b2 } from './lessons-b2.ts';
import { c1 } from './lessons-c1.ts';
import { lexiconVocabulary } from './lexicon.ts';
import { listeningExercises, listeningItems, speakingExercises, speakingScenarios, speakingSets } from './practice.ts';
import { RELATIONS } from './relations.ts';

/** Increase on content changes – the app then updates the stored data. */
export const CONTENT_VERSION = 7;
export const CONTENT_SOURCE = T('Written editorially with Claude (Anthropic), December 2026; a review by a teacher of German is recommended.', 'Redaksjonelt laget med Claude (Anthropic), desember 2026; gjennomgang av en tysklærer anbefales.');

/** Grammar and practice skills: id | level | area | title | needs */
const SKILLS = `
g.pronouns | A0 | grammar | Pronouns/Pronomen |
g.verb_present | A0 | grammar | Verbs in the present/Verb i presens | g.pronouns
g.negation | A0 | grammar | nicht and kein/nicht og kein | g.verb_present
g.gender | A1 | grammar | der, die, das/der, die, das |
g.plural | A1 | grammar | Plural/Flertall | g.gender
g.possessive | A1 | grammar | mein, dein, sein/mein, dein, sein | g.pronouns
g.prepositions | A1 | grammar | Prepositions/Preposisjoner | g.gender
g.adjectives | A1 | grammar | Adjectives/Adjektiv | g.gender
g.modal | A1 | grammar | Modal verbs/Modalverb | g.verb_present
g.word_order | A1 | grammar | Word order/Ordstilling | g.verb_present
g.questions | A1 | grammar | Questions/Spørsmål | g.word_order
g.case | A1 | grammar | The four cases/De fire kasusene | g.gender
g.past | A2 | grammar | Talking about the past/Snakke om fortiden | g.verb_present
g.subordinate | A2 | grammar | Subordinate clauses/Leddsetninger | g.word_order
g.passive | B1 | grammar | Passive/Passiv | g.past
g.subjunctive | B1 | grammar | Subjunctive/Konjunktiv | g.past
g.style | B2 | grammar | Style and expression/Stil og uttrykk | g.subordinate
listen.basic | A1 | listening | Listening: basics/Lytte: grunnlag |
listen.everyday | A2 | listening | Listening: everyday life/Lytte: hverdag | listen.basic
listen.social | B1 | listening | Listening: work & media/Lytte: arbeid og medier | listen.everyday
listen.work | B2 | listening | Listening: job & nuances/Lytte: yrke og nyanser | listen.social
speak.basic | A1 | speaking | Speaking: basics/Snakke: grunnlag |
speak.everyday | A2 | speaking | Speaking: everyday life/Snakke: hverdag | speak.basic
speak.work | B1 | speaking | Speaking: job/Snakke: yrke | speak.everyday
`;
const ORDER: Level[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

let cached: Content | null = null;

export function loadContent(): Content {
  if (cached) return cached;
  const issues: string[] = [];
  const parse = <V>(schema: z.ZodType<V>, item: unknown, label: string): V | null => {
    const r = schema.safeParse(item);
    if (r.success) return r.data;
    issues.push(`${label}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    return null;
  };
  const all = <V>(schema: z.ZodType<V>, items: unknown[], label: string): V[] => items.map((x) => parse(schema, x, `${label} ${(x as { id: string }).id}`)).filter((x): x is Awaited<V> & V => x !== null);

  const parts = [a0, a1, a2, b1, b2, c1];
  const drafts = parts.flatMap((p) => p.lessons);
  // skills of the lessons: one after the other along the learning path
  const lessonSkills: Skill[] = drafts.map((l, i) => ({ id: l.skillIds[0]!, level: l.level, area: 'vocabulary' as Area, title: l.topic, prerequisiteIds: i ? [drafts[i - 1]!.skillIds[0]!] : [] }));
  const otherSkills: Skill[] = SKILLS.trim().split('\n').map((line) => {
    const [id, level, area, title, needs] = line.split('|').map((x) => x.trim());
    const [en, no] = title!.split('/');
    return { id: id!, level: level as Level, area: area as Area, title: T(en!, no!), prerequisiteIds: needs ? [needs] : [] };
  });
  const skills = all(skillSchema, [...lessonSkills, ...otherSkills], 'Skill');

  const lessonVocab = parts.flatMap((p) => p.vocab);
  const vocabulary = all(vocabSchema, [...lessonVocab, ...lexiconVocabulary(lessonVocab)], 'Vokabel');
  // 1.6.0: one example sentence per lesson word
  issues.push(...attachExamples(vocabulary, parseExampleLines(EXAMPLES_DE, 'v.de.'), (l) => T(l.en!, l.other!)));
  for (const [key, rel] of Object.entries(RELATIONS)) {
    // „laut#adj“: only that part of speech (the preposition „laut“ has no opposite)
    const [lemma, pos] = key.split('#');
    const hits = vocabulary.filter((v) => v.lemma === lemma && (!pos || v.pos === pos));
    if (!hits.length) issues.push(`Ähnliche Wörter: „${key}“ ist nicht im Wortschatz`);
    for (const v of hits) {
      v.synonyms = rel.syn;
      v.antonyms = rel.ant;
    }
  }

  const lessons = all(lessonSchema, drafts.map((l, i) => withAudio({ ...l, order: i + 1 }, drafts[i === 0 ? 1 : i - 1]!.examples.filter(speakable))), 'Lektion');
  const order = new Map(lessons.map((l) => [l.id, l.order]));
  const grammar = all(grammarTopicSchema, parseGrammar(`${GRAMMAR_A}\n${GRAMMAR_B}`, (id, make, unlock) => grammarDrills(id, make, lessonVocab, drafts.map((l) => l.id), unlock), GRAMMAR_MORE), 'Grammatik')
    .sort((a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level) || (order.get(a.unlockLessonId) ?? 0) - (order.get(b.unlockLessonId) ?? 0) || a.order - b.order);
  grammar.forEach((g, i) => (g.order = i + 1));

  const listening = all(listeningItemSchema, listeningItems, 'Hörtext');
  const speaking = all(speakingSetSchema, speakingSets, 'Sprechset');
  const scenarios = all(speakingScenarioSchema, speakingScenarios, 'Gespräch');
  const norway = all(norwayWorldSchema, WORLDS, 'Themenwelt');
  const practice = all(exerciseSchema, [...listeningExercises, ...speakingExercises, ...buildFormDrills(vocabulary)], 'Übung');
  const exercises = [...lessons.flatMap((l) => l.exercises), ...grammar.flatMap((g) => g.exercises), ...practice];

  const ids = (list: { id: string }[], label: string): Set<string> => {
    const seen = new Set<string>();
    for (const x of list) {
      if (seen.has(x.id)) issues.push(`${label}: doppelte Kennung ${x.id}`);
      seen.add(x.id);
    }
    return seen;
  };
  const skillIds = ids(skills, 'Skill');
  const lessonIds = ids(lessons, 'Lektion');
  const vocabIds = ids(vocabulary, 'Vokabel');
  const grammarIds = ids(grammar, 'Grammatik');
  ids(exercises, 'Übung');
  const need = (set: Set<string>, id: string, where: string): void => {
    if (!set.has(id)) issues.push(`${where}: „${id}“ fehlt`);
  };
  for (const s of skills) for (const p of s.prerequisiteIds) need(skillIds, p, `Skill ${s.id}`);
  for (const l of lessons) {
    l.prerequisiteIds.forEach((p) => need(lessonIds, p, `Lektion ${l.id}`));
    l.skillIds.forEach((s) => need(skillIds, s, `Lektion ${l.id}`));
    l.vocabularyIds.forEach((v) => need(vocabIds, v, `Lektion ${l.id}`));
    l.grammarTopicIds.forEach((g) => need(grammarIds, g, `Lektion ${l.id}`));
  }
  for (const g of grammar) {
    need(lessonIds, g.unlockLessonId, `Grammatik ${g.id}`);
    need(skillIds, g.skillId, `Grammatik ${g.id}`);
  }
  for (const w of norway) w.lessonIds.forEach((l) => need(lessonIds, l, `Themenwelt ${w.id}`));
  for (const e of exercises) need(skillIds, e.skillId, `Übung ${e.id}`);
  if (issues.length) throw new ContentError(`Inhalte des Deutschkurses prüfen:\n- ${issues.join('\n- ')}`);
  cached = { skills, lessons, vocabulary, grammar, exercises, norway, listening, speaking, speakingScenarios: scenarios };
  return cached;
}
