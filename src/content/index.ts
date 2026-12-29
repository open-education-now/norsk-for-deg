/**
 * Competence graph and initial content (DID-01, DID-04). All content is validated here
 * against the schemas; an error prevents the seed.
 */
import { withMore } from './grammar-more.ts';
import { grammarTopicsNew } from './grammar-new.ts';
import { grammarTopicsB2 } from './grammar-b2.ts';
import { grammarTopicsC1 } from './grammar-c1.ts';
import { lexiconVocabulary } from './lexicon.ts';
import { buildFormDrills } from './form-drills.ts';
import type { RawExercise } from './builders.ts';
import * as z from 'zod';
import { grammarTopics } from './grammar.ts';
import { grammarTopicsPlus } from './grammar-plus.ts';
import { lessonsA0, vocabA0 } from './lessons-a0.ts';
import { lessonsA1, vocabA1 } from './lessons-a1.ts';
import { lessonsA2, vocabA2 } from './lessons-a2.ts';
import { lessonsB1, vocabB1 } from './lessons-b1.ts';
import { lessonsB2, vocabB2 } from './lessons-b2.ts';
import { lessonsC1, vocabC1 } from './lessons-c1.ts';
import { lessonsPlus, vocabPlus } from './lessons-plus.ts';
import { lessonsPlus2, vocabPlus2 } from './lessons-plus2.ts';
import { RELATIONS } from './relations.ts';
import { lessonsEveryday, vocabEveryday } from './lessons-everyday.ts';
import { speakable, withAudio } from './lesson-audio.ts';
import { attachExamples, parseExampleLines } from '../domain/gap-cards.ts';
import { EXAMPLES_NO } from './examples-no.ts';
import { inNorwegian } from './questions-no.ts';
import { norwayWorlds, norwayWorldSchema, type NorwayWorld } from './norway.ts';
import { listeningExercises, listeningItems, listeningItemSchema, type ListeningItem } from './listening.ts';
import { speakingExercises, speakingScenarios, speakingScenarioSchema, speakingSets, speakingSetSchema, type SpeakingScenario, type SpeakingSet } from './speaking.ts';
import { grammarTopicSchema, lessonSchema, skillSchema, vocabSchema, type GrammarTopic, type Lesson, type Skill, type VocabItem } from './schema.ts';
import { exerciseSchema, type Exercise } from '../domain/exercise-schema.ts';

/** Increase on content changes – the seed then updates the content (user data stays). */
export const CONTENT_VERSION = 24;
export const CONTENT_SOURCE = 'Redaktionell erstellt mit Claude (Anthropic), Stand 2026-12; Prüfung durch eine norwegische Lehrkraft empfohlen.';

const rawSkills: Skill[] = [
  { id: 'a0.greetings', level: 'A0', area: 'vocabulary', title: 'Begrüßung & Höflichkeit', prerequisiteIds: [] },
  { id: 'a0.sounds', level: 'A0', area: 'reading', title: 'Alphabet & Laute', prerequisiteIds: ['a0.greetings'] },
  { id: 'a0.numbers', level: 'A0', area: 'vocabulary', title: 'Zahlen 0–20', prerequisiteIds: ['a0.sounds'] },
  { id: 'a0.first_sentences', level: 'A0', area: 'writing', title: 'Erste Sätze', prerequisiteIds: ['a0.numbers'] },
  { id: 'a0.feelings', level: 'A0', area: 'vocabulary', title: 'Befinden', prerequisiteIds: ['a0.first_sentences'] },
  { id: 'a1.introduce', level: 'A1', area: 'writing', title: 'Sich vorstellen', prerequisiteIds: ['a0.feelings'] },
  { id: 'a1.family', level: 'A1', area: 'vocabulary', title: 'Familie', prerequisiteIds: ['a1.introduce'] },
  { id: 'a1.nouns', level: 'A1', area: 'grammar', title: 'Substantive & Artikel', prerequisiteIds: ['a1.family'] },
  { id: 'a1.time', level: 'A1', area: 'vocabulary', title: 'Uhrzeit & Wochentage', prerequisiteIds: ['a1.nouns'] },
  { id: 'a1.shopping', level: 'A1', area: 'vocabulary', title: 'Einkaufen', prerequisiteIds: ['a1.time'] },
  { id: 'a1.daily', level: 'A1', area: 'writing', title: 'Alltag', prerequisiteIds: ['a1.shopping'] },
  { id: 'a1.questions', level: 'A1', area: 'grammar', title: 'Fragen', prerequisiteIds: ['a1.daily'] },
  { id: 'a1.weather', level: 'A1', area: 'vocabulary', title: 'Wetter & Kleidung', prerequisiteIds: ['a1.questions'] },
  { id: 'a1.cafe', level: 'A1', area: 'vocabulary', title: 'Café', prerequisiteIds: ['a1.weather'] },
  { id: 'a1.hobbies', level: 'A1', area: 'vocabulary', title: 'Hobbys', prerequisiteIds: ['a1.cafe'] },
  { id: 'a1.dates', level: 'A1', area: 'vocabulary', title: 'Geburtstag & Datum', prerequisiteIds: ['a1.hobbies'] },
  { id: 'a1.town', level: 'A1', area: 'vocabulary', title: 'In der Stadt', prerequisiteIds: ['a1.dates'] },
  { id: 'g.pronouns', level: 'A0', area: 'grammar', title: 'Personalpronomen', prerequisiteIds: [] },
  { id: 'g.verb_present', level: 'A0', area: 'grammar', title: 'Verben im Präsens', prerequisiteIds: ['g.pronouns'] },
  { id: 'g.negation', level: 'A0', area: 'grammar', title: 'Verneinung', prerequisiteIds: ['g.verb_present'] },
  { id: 'g.gender', level: 'A1', area: 'grammar', title: 'Genus', prerequisiteIds: [] },
  { id: 'g.definite', level: 'A1', area: 'grammar', title: 'Bestimmte Form', prerequisiteIds: ['g.gender'] },
  { id: 'g.plural', level: 'A1', area: 'grammar', title: 'Plural', prerequisiteIds: ['g.definite'] },
  { id: 'g.adjectives', level: 'A1', area: 'grammar', title: 'Adjektive', prerequisiteIds: ['g.gender'] },
  { id: 'g.possessive', level: 'A1', area: 'grammar', title: 'Possessivpronomen', prerequisiteIds: ['g.pronouns'] },
  { id: 'g.prepositions', level: 'A1', area: 'grammar', title: 'Präpositionen', prerequisiteIds: [] },
  { id: 'g.modal', level: 'A1', area: 'grammar', title: 'Modalverben', prerequisiteIds: ['g.verb_present'] },
  { id: 'g.v2', level: 'A1', area: 'grammar', title: 'V2-Regel', prerequisiteIds: ['g.verb_present'] },
  { id: 'g.questions', level: 'A1', area: 'grammar', title: 'Fragesätze', prerequisiteIds: ['g.v2'] },
  { id: 'g.perfect', level: 'A2', area: 'grammar', title: 'Perfekt', prerequisiteIds: ['g.verb_present'] },
  { id: 'g.subordinate', level: 'A2', area: 'grammar', title: 'Nebensätze', prerequisiteIds: ['g.v2', 'g.negation'] },
  // A2
  { id: 'a2.housing', level: 'A2', area: 'vocabulary', title: 'Wohnen', prerequisiteIds: ['a1.questions'] },
  { id: 'a2.moving', level: 'A2', area: 'writing', title: 'Umzug & Erzählen', prerequisiteIds: ['a2.housing'] },
  { id: 'a2.transport', level: 'A2', area: 'vocabulary', title: 'Verkehr', prerequisiteIds: ['a2.moving'] },
  { id: 'a2.health', level: 'A2', area: 'vocabulary', title: 'Gesundheit', prerequisiteIds: ['a2.transport'] },
  { id: 'a2.leisure', level: 'A2', area: 'vocabulary', title: 'Freizeit', prerequisiteIds: ['a2.health'] },
  { id: 'a2.plans', level: 'A2', area: 'writing', title: 'Pläne & Verabredungen', prerequisiteIds: ['a2.leisure'] },
  { id: 'a2.money', level: 'A2', area: 'vocabulary', title: 'Bank & Geld', prerequisiteIds: ['a2.plans'] },
  { id: 'a2.cooking', level: 'A2', area: 'vocabulary', title: 'Kochen', prerequisiteIds: ['a2.money'] },
  { id: 'a2.travel', level: 'A2', area: 'vocabulary', title: 'Reise & Hotel', prerequisiteIds: ['a2.cooking'] },
  { id: 'a2.phone', level: 'A2', area: 'vocabulary', title: 'Telefon & Internet', prerequisiteIds: ['a2.travel'] },
  { id: 'a2.clothes', level: 'A2', area: 'vocabulary', title: 'Kleidung kaufen', prerequisiteIds: ['a2.phone'] },
  { id: 'g.preterite', level: 'A2', area: 'grammar', title: 'Präteritum', prerequisiteIds: ['g.verb_present'] },
  { id: 'g.reflexive', level: 'A2', area: 'grammar', title: 'Reflexive Verben', prerequisiteIds: ['g.pronouns'] },
  { id: 'g.comparison', level: 'A2', area: 'grammar', title: 'Komparation', prerequisiteIds: ['g.adjectives'] },
  { id: 'g.future', level: 'A2', area: 'grammar', title: 'Zukunft', prerequisiteIds: ['g.modal'] },
  // B1
  { id: 'b1.authorities', level: 'B1', area: 'reading', title: 'Behörden', prerequisiteIds: ['a2.plans'] },
  { id: 'b1.work', level: 'B1', area: 'vocabulary', title: 'Arbeitsplatz', prerequisiteIds: ['b1.authorities'] },
  { id: 'b1.news', level: 'B1', area: 'reading', title: 'Nachrichten', prerequisiteIds: ['b1.work'] },
  { id: 'b1.social', level: 'B1', area: 'writing', title: 'Soziale Kontakte', prerequisiteIds: ['b1.news'] },
  { id: 'b1.texts', level: 'B1', area: 'writing', title: 'Erzählen & Argumentieren', prerequisiteIds: ['b1.social'] },
  { id: 'b1.healthcare', level: 'B1', area: 'reading', title: 'Gesundheitssystem', prerequisiteIds: ['b1.texts'] },
  { id: 'b1.school', level: 'B1', area: 'vocabulary', title: 'Kindergarten & Schule', prerequisiteIds: ['b1.healthcare'] },
  { id: 'g.relative', level: 'B1', area: 'grammar', title: 'Relativsätze', prerequisiteIds: ['g.subordinate'] },
  { id: 'g.passive', level: 'B1', area: 'grammar', title: 'Passiv', prerequisiteIds: ['g.preterite'] },
  { id: 'g.indirect', level: 'B1', area: 'grammar', title: 'Indirekte Rede', prerequisiteIds: ['g.subordinate'] },
  // B2
  { id: 'b2.application', level: 'B2', area: 'writing', title: 'Bewerbung', prerequisiteIds: ['b1.texts'] },
  { id: 'b2.interview', level: 'B2', area: 'speaking', title: 'Vorstellungsgespräch', prerequisiteIds: ['b2.application'] },
  { id: 'b2.meetings', level: 'B2', area: 'writing', title: 'Meetings & E-Mails', prerequisiteIds: ['b2.interview'] },
  { id: 'b2.presentation', level: 'B2', area: 'speaking', title: 'Präsentation & Diskussion', prerequisiteIds: ['b2.meetings'] },
  { id: 'b2.society', level: 'B2', area: 'reading', title: 'Politik & Gesellschaft', prerequisiteIds: ['b2.presentation'] },
  { id: 'b2.worklife', level: 'B2', area: 'reading', title: 'Arbeitsleben & Rechte', prerequisiteIds: ['b2.society'] },
  { id: 'g.hypothetical', level: 'B2', area: 'grammar', title: 'Hypothetische Sätze', prerequisiteIds: ['g.preterite'] },
  { id: 'g.past_perfect', level: 'B2', area: 'grammar', title: 'Plusquamperfekt', prerequisiteIds: ['g.perfect', 'g.preterite'] },
  { id: 'g.connectors', level: 'B2', area: 'grammar', title: 'Genaue Bindewörter', prerequisiteIds: ['g.subordinate'] },
  { id: 'g.sentence_adverbs', level: 'B2', area: 'grammar', title: 'Stellung der Satzadverbien', prerequisiteIds: ['g.subordinate'] },
  { id: 'g.fixed_prepositions', level: 'B2', area: 'grammar', title: 'Feste Präpositionen', prerequisiteIds: ['g.prepositions'] },
  { id: 'g.cleft', level: 'B2', area: 'grammar', title: 'Hervorheben mit „det er … som“', prerequisiteIds: ['g.relative'] },
  { id: 'g.participles', level: 'B2', area: 'grammar', title: 'Partizipien als Adjektive', prerequisiteIds: ['g.perfect', 'g.adjectives'] },
  // Listening & speaking (practice sets)
  { id: 'listen.basic', level: 'A1', area: 'listening', title: 'Hören: Grundlagen', prerequisiteIds: [] },
  { id: 'listen.everyday', level: 'A2', area: 'listening', title: 'Hören: Alltag', prerequisiteIds: ['listen.basic'] },
  { id: 'listen.social', level: 'B1', area: 'listening', title: 'Hören: Arbeit & Medien', prerequisiteIds: ['listen.everyday'] },
  { id: 'listen.work', level: 'B2', area: 'listening', title: 'Hören: Beruf & Nuancen', prerequisiteIds: ['listen.social'] },
  { id: 'speak.basic', level: 'A1', area: 'speaking', title: 'Sprechen: Grundlagen', prerequisiteIds: [] },
  { id: 'speak.everyday', level: 'A2', area: 'speaking', title: 'Sprechen: Alltag', prerequisiteIds: ['speak.basic'] },
  { id: 'speak.work', level: 'B1', area: 'speaking', title: 'Sprechen: Beruf', prerequisiteIds: ['speak.everyday'] },
  // C1
  { id: 'c1.idioms', level: 'C1', area: 'vocabulary', title: 'Redewendungen', prerequisiteIds: ['b2.presentation'] },
  { id: 'c1.register', level: 'C1', area: 'writing', title: 'Nuancen & Register', prerequisiteIds: ['c1.idioms'] },
  { id: 'c1.professional', level: 'C1', area: 'reading', title: 'Fachsprache', prerequisiteIds: ['c1.register'] },
  { id: 'c1.debate', level: 'C1', area: 'speaking', title: 'Debatte & Argumentation', prerequisiteIds: ['c1.professional'] },
  { id: 'c1.dialects', level: 'C1', area: 'listening', title: 'Dialekte & Schriftsprachen', prerequisiteIds: ['c1.debate'] },
  { id: 'g.correlatives', level: 'C1', area: 'grammar', title: 'Zweiteilige Bindewörter', prerequisiteIds: ['g.connectors'] },
  { id: 'g.particles', level: 'C1', area: 'grammar', title: 'Partikeln: jo, vel, nok, visst', prerequisiteIds: ['g.sentence_adverbs'] },
  { id: 'g.noun_style', level: 'C1', area: 'grammar', title: 'Nominalstil', prerequisiteIds: ['g.passive'] },
  { id: 'g.s_verbs', level: 'C1', area: 'grammar', title: 's-Verben & Passiv', prerequisiteIds: ['g.passive'] },
  { id: 'g.assumptions', level: 'C1', area: 'grammar', title: 'Vermutung & Hörensagen', prerequisiteIds: ['g.modal', 'g.perfect'] },
  { id: 'g.reflexive_possessive', level: 'C1', area: 'grammar', title: '„sin“ in langen Sätzen', prerequisiteIds: ['g.possessive', 'g.subordinate'] },
];

export interface Content {
  skills: Skill[];
  lessons: Lesson[];
  vocabulary: VocabItem[];
  grammar: GrammarTopic[];
  exercises: Exercise[];
  norway: NorwayWorld[];
  listening: ListeningItem[];
  speaking: SpeakingSet[];
  speakingScenarios: SpeakingScenario[];
}

let cached: Content | null = null;

/** Loads and validates all content. Throws an understandable error message on inconsistencies. */
export function loadContent(): Content {
  if (cached) return cached;
  const issues: string[] = [];
  const parse = <T>(schema: z.ZodType<T>, item: unknown, label: string): T | null => {
    const r = schema.safeParse(item);
    if (!r.success) {
      issues.push(`${label}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
      return null;
    }
    return r.data;
  };
  const skills = rawSkills.map((s) => parse(skillSchema, s, `Skill ${s.id}`)).filter((x): x is Skill => !!x);
  const lessonVocab = [...vocabA0, ...vocabA1, ...vocabA2, ...vocabB1, ...vocabB2, ...vocabC1, ...vocabPlus, ...vocabPlus2, ...vocabEveryday];
  // 0.27.0: basic dictionary – every word of the learning texts that no lesson contains (content/lexicon-data.ts)
  const vocabulary = [...lessonVocab, ...lexiconVocabulary(lessonVocab)].map((v) => parse(vocabSchema, v, `Vokabel ${v.id}`)).filter((x): x is VocabItem => !!x);
  // 1.6.0: one example sentence per lesson word
  issues.push(...attachExamples(vocabulary, parseExampleLines(EXAMPLES_NO, 'v.'), (l) => l.other!));
  // Attach synonyms/antonyms; every lemma must occur in the vocabulary
  for (const [lemma, rel] of Object.entries(RELATIONS)) {
    const hits = vocabulary.filter((v) => v.lemma === lemma);
    if (!hits.length) issues.push(`Synonyme/Gegenteile: unbekanntes Wort „${lemma}“`);
    for (const v of hits) {
      v.synonyms = rel.syn ?? [];
      v.antonyms = rel.ant ?? [];
    }
  }
  // 0.30.0: lessons are numbered here (level, then `order` within the level) – new ones only need an order within their level
  const LEVEL_ORDER = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
  const drafts = [...lessonsA0, ...lessonsA1, ...lessonsA2, ...lessonsB1, ...lessonsB2, ...lessonsC1, ...lessonsPlus, ...lessonsPlus2, ...lessonsEveryday]
    .sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level) || a.order - b.order)
    // 0.30.0: listening and speaking in every lesson; wrong answers may come from the neighbouring lesson
    .map((l, i, all) => withAudio({ ...l, order: i + 1 }, (all[i === 0 ? 1 : i - 1]!.examples as { no: string; de: string }[]).filter(speakable)));
  const lessons = drafts.map((l) => ({ ...l, exercises: (l.exercises as RawExercise[]).map(inNorwegian) })).map((l) => parse(lessonSchema, l, `Lektion ${l.id}`)).filter((x): x is Lesson => !!x);
  // 0.27.0: fuller explanations (grammar-more.ts), new topics (grammar-new.ts), sorted like the learning path
  const lessonOrder = new Map(lessons.map((l) => [l.id, l.order]));
  const LEVEL_RANK = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
  const grammar = [...grammarTopics, ...grammarTopicsPlus, ...grammarTopicsNew, ...grammarTopicsB2, ...grammarTopicsC1]
    .map((g) => withMore(g))
    .map((g) => parse(grammarTopicSchema, g, `Grammatik ${g.id}`))
    .filter((x): x is GrammarTopic => !!x)
    .sort((a, b) => LEVEL_RANK.indexOf(a.level) - LEVEL_RANK.indexOf(b.level) || (lessonOrder.get(a.unlockLessonId) ?? 0) - (lessonOrder.get(b.unlockLessonId) ?? 0) || a.order - b.order);
  grammar.forEach((g, i) => {
    g.order = i + 1;
  });

  // Referential integrity
  const skillIds = new Set(skills.map((s) => s.id));
  const lessonIds = new Set(lessons.map((l) => l.id));
  const vocabIds = new Set<string>();
  for (const v of vocabulary) {
    if (vocabIds.has(v.id)) issues.push(`Doppelte Vokabel-ID ${v.id}`);
    vocabIds.add(v.id);
  }
  const grammarIds = new Set(grammar.map((g) => g.id));
  for (const s of skills) for (const p of s.prerequisiteIds) if (!skillIds.has(p)) issues.push(`Skill ${s.id}: unbekannte Voraussetzung ${p}`);
  for (const l of lessons) {
    for (const p of l.prerequisiteIds) if (!lessonIds.has(p)) issues.push(`Lektion ${l.id}: unbekannte Voraussetzung ${p}`);
    for (const s of l.skillIds) if (!skillIds.has(s)) issues.push(`Lektion ${l.id}: unbekannter Skill ${s}`);
    for (const v of l.vocabularyIds) if (!vocabIds.has(v)) issues.push(`Lektion ${l.id}: unbekannte Vokabel ${v}`);
    for (const g of l.grammarTopicIds) if (!grammarIds.has(g)) issues.push(`Lektion ${l.id}: unbekanntes Grammatikthema ${g}`);
  }
  for (const g of grammar) {
    if (!lessonIds.has(g.unlockLessonId)) issues.push(`Grammatik ${g.id}: unbekannte Lektion ${g.unlockLessonId}`);
    if (!skillIds.has(g.skillId)) issues.push(`Grammatik ${g.id}: unbekannter Skill ${g.skillId}`);
  }
  const norway = norwayWorlds.map((w) => parse(norwayWorldSchema, w, `Norwegen-Welt ${w.id}`)).filter((x): x is NorwayWorld => !!x);
  for (const w of norway) for (const id of w.lessonIds) if (!lessonIds.has(id)) issues.push(`Norwegen-Welt ${w.id}: unbekannte Lektion ${id}`);
  const listening = listeningItems.map((x) => parse(listeningItemSchema, x, `Hörtext ${x.id}`)).filter((x): x is ListeningItem => !!x);
  const speaking = speakingSets.map((x) => parse(speakingSetSchema, x, `Sprechset ${x.id}`)).filter((x): x is SpeakingSet => !!x);
  const scenarios = speakingScenarios.map((x) => parse(speakingScenarioSchema, x, `Sprechszenario ${x.id}`)).filter((x): x is SpeakingScenario => !!x);
  // 0.18.0: form training generated from the vocabulary forms (only words of a lesson)
  const practiceExercises = [...listeningExercises.map(inNorwegian), ...speakingExercises, ...buildFormDrills(vocabulary)].map((e) => parse(exerciseSchema, e, `Übung ${e.id}`)).filter((x): x is Exercise => !!x);
  const exercises = [...lessons.flatMap((l) => l.exercises), ...grammar.flatMap((g) => g.exercises), ...practiceExercises];
  const exIds = new Set<string>();
  for (const e of exercises) {
    if (exIds.has(e.id)) issues.push(`Doppelte Übungs-ID ${e.id}`);
    exIds.add(e.id);
    if (!skillIds.has(e.skillId)) issues.push(`Übung ${e.id}: unbekannter Skill ${e.skillId}`);
  }
  // Lessons must be reachable in order (no skipped prerequisites)
  const sorted = [...lessons].sort((a, b) => a.order - b.order);
  sorted.forEach((l, i) => {
    for (const p of l.prerequisiteIds) {
      const idx = sorted.findIndex((x) => x.id === p);
      if (idx >= i) issues.push(`Lektion ${l.id}: Voraussetzung ${p} liegt nicht davor`);
    }
  });
  if (issues.length > 0) throw new Error(`Inhaltsvalidierung fehlgeschlagen:\n- ${issues.join('\n- ')}`);
  cached = { skills, lessons: sorted, vocabulary, grammar: [...grammar].sort((a, b) => a.order - b.order), exercises, norway, listening, speaking, speakingScenarios: scenarios };
  return cached;
}
