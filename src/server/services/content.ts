/** Read access to content (lessons, exercises, grammar, vocabulary). */
import { exerciseSchema, type Exercise } from '../../domain/exercise-schema.ts';
import type { Example } from '../../content/schema.ts';
import type { LessonReading } from '../../domain/reading.ts';
import { type Db, json, type Row } from '../db/database.ts';
import { HttpError } from '../http.ts';

export interface ExerciseRow extends Row {
  id: string;
  type: string;
  level: string;
  skill_id: string;
  area: string;
  objective: string;
  instruction: string;
  payload: string;
  solution: string;
  hints: string;
  explanation: string;
  difficulty: number;
  source: string;
  error_category: string;
  lesson_id: string | null;
  grammar_topic_id: string | null;
  practice_id: string | null;
  owner_user_id: string | null;
  active: number;
}

export function rowToExercise(r: ExerciseRow): Exercise {
  return exerciseSchema.parse({
    id: r.id,
    type: r.type,
    level: r.level,
    skillId: r.skill_id,
    area: r.area,
    objective: r.objective,
    instruction: r.instruction,
    payload: json.parse(r.payload, {}),
    solution: json.parse(r.solution, {}),
    hints: json.parse(r.hints, []),
    explanation: r.explanation,
    difficulty: r.difficulty,
    source: r.source,
    errorCategory: r.error_category,
    lessonId: r.lesson_id,
    grammarTopicId: r.grammar_topic_id,
    practiceId: r.practice_id,
  });
}

import { LEARNER_NAME, personalize, sentenceName } from '../../domain/personalize.ts';
export { LEARNER_NAME, personalize };

/**
 * Current display name of the signed-in person – fresh from the database on every request
 * (fallback: user name). Without quotes and line breaks so that it is safe in the AI prompt.
 */
export function displayName(db: Db, userId: string): string {
  const p = db.get<{ display_name: string | null }>('SELECT display_name FROM profiles WHERE user_id = ?', userId);
  const u = db.get<{ username: string }>('SELECT username FROM users WHERE id = ?', userId);
  const name = (p?.display_name || u?.username || '').replace(/[\r\n"„“”«»<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  return name || LEARNER_NAME;
}

/** Display name for personal example sentences in exercises (only letters, spaces, hyphen). */
export function learnerName(db: Db, userId: string): string {
  return sentenceName(displayName(db, userId));
}

export function getExercise(db: Db, userId: string, id: string): Exercise {
  const r = db.get<ExerciseRow>('SELECT * FROM exercises WHERE id = ? AND (owner_user_id IS NULL OR owner_user_id = ?)', id, userId);
  if (!r) throw new HttpError(404, 'Übung nicht gefunden.', 'not_found');
  // Display and grading use the same personalised version (e.g. „Jeg heter Laura.“)
  return personalize(rowToExercise(r), learnerName(db, userId));
}

export function exerciseTypeMap(db: Db, ids: string[]): Map<string, string> {
  const m = new Map<string, string>();
  if (ids.length === 0) return m;
  const rows = db.all<{ id: string; type: string }>(`SELECT id, type FROM exercises WHERE id IN (${ids.map(() => '?').join(',')})`, ...ids);
  for (const r of rows) m.set(r.id, r.type);
  return m;
}

export interface LessonRow extends Row {
  id: string;
  level: string;
  sort: number;
  title: string;
  subtitle: string;
  topic: string;
  skill_ids: string;
  objectives: string;
  prerequisite_ids: string;
  estimated_minutes: number;
  intro: string;
  examples: string;
  reading: string | null;
  vocabulary_ids: string;
  grammar_topic_ids: string;
  exercise_ids: string;
  summary: string;
}

export interface LessonDto {
  id: string;
  level: string;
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
  exerciseIds: string[];
  summary: string;
}

export function rowToLesson(r: LessonRow): LessonDto {
  return {
    id: r.id,
    level: r.level,
    order: r.sort,
    title: r.title,
    subtitle: r.subtitle,
    topic: r.topic,
    skillIds: json.parse(r.skill_ids, []),
    objectives: json.parse(r.objectives, []),
    prerequisiteIds: json.parse(r.prerequisite_ids, []),
    estimatedMinutes: r.estimated_minutes,
    intro: json.parse(r.intro, []),
    examples: json.parse(r.examples, []),
    reading: json.parse(r.reading, null),
    vocabularyIds: json.parse(r.vocabulary_ids, []),
    grammarTopicIds: json.parse(r.grammar_topic_ids, []),
    exerciseIds: json.parse(r.exercise_ids, []),
    summary: r.summary,
  };
}

export function allLessons(db: Db): LessonDto[] {
  return db.all<LessonRow>('SELECT * FROM lessons ORDER BY sort').map(rowToLesson);
}

export function getLesson(db: Db, id: string): LessonDto {
  const r = db.get<LessonRow>('SELECT * FROM lessons WHERE id = ?', id);
  if (!r) throw new HttpError(404, 'Lektion nicht gefunden.', 'not_found');
  return rowToLesson(r);
}

export function completedLessonIds(db: Db, userId: string): Set<string> {
  return new Set(db.all<{ lesson_id: string }>("SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND status = 'completed'", userId).map((r) => r.lesson_id));
}

export function isLessonUnlocked(lesson: LessonDto, completed: Set<string>): boolean {
  return lesson.prerequisiteIds.every((p) => completed.has(p));
}

export interface GrammarRow extends Row {
  id: string;
  level: string;
  sort: number;
  title: string;
  category: string;
  skill_id: string;
  unlock_lesson_id: string;
  rule: string;
  explanation: string;
  contrast: string;
  examples: string;
  common_errors: string;
  exercise_ids: string;
}

export function rowToGrammar(r: GrammarRow) {
  return {
    id: r.id,
    level: r.level,
    order: r.sort,
    title: r.title,
    category: r.category,
    skillId: r.skill_id,
    unlockLessonId: r.unlock_lesson_id,
    rule: r.rule,
    explanation: json.parse<string[]>(r.explanation, []),
    contrast: r.contrast,
    examples: json.parse<Example[]>(r.examples, []),
    commonErrors: json.parse<{ wrong: string; right: string; note: string }[]>(r.common_errors, []),
    exerciseIds: json.parse<string[]>(r.exercise_ids, []),
  };
}
export type GrammarDto = ReturnType<typeof rowToGrammar>;

export function allGrammar(db: Db): GrammarDto[] {
  return db.all<GrammarRow>('SELECT * FROM grammar_topics ORDER BY sort').map(rowToGrammar);
}

export interface VocabRow extends Row {
  id: string;
  lemma: string;
  pos: string;
  gender: string | null;
  meaning_de: string;
  forms: string;
  examples: string;
  topic: string;
  level: string;
  lesson_id: string | null;
  note: string | null;
  source: string;
  owner_user_id: string | null;
  synonyms: string | null;
  antonyms: string | null;
}

export function rowToVocab(r: VocabRow) {
  return {
    id: r.id,
    lemma: r.lemma,
    pos: r.pos,
    gender: r.gender,
    meaningDe: r.meaning_de,
    forms: json.parse<string[]>(r.forms, []),
    examples: json.parse<Example[]>(r.examples, []),
    topic: r.topic,
    level: r.level,
    lessonId: r.lesson_id,
    note: r.note,
    source: r.source,
    synonyms: json.parse<string[]>(r.synonyms ?? '[]', []),
    antonyms: json.parse<string[]>(r.antonyms ?? '[]', []),
  };
}
export type VocabDto = ReturnType<typeof rowToVocab>;

/** Display form of a lemma, e.g. „et hus“ instead of „hus“. */
export function displayLemma(v: { lemma: string; pos: string; gender: string | null; forms: string[] }): string {
  if (v.pos === 'subst' && v.forms[0]) return v.forms[0];
  return v.lemma;
}

/** Words of a lesson for the quick questions of the introduction (0.29.0) – in the order of the content. */
export function introWords(db: Db, ids: string[]): { no: string; lemma: string; de: string }[] {
  if (!ids.length) return [];
  const rows = new Map(db.all<VocabRow>(`SELECT * FROM vocabulary WHERE id IN (${ids.map(() => '?').join(',')})`, ...ids).map((r) => [r.id, rowToVocab(r)]));
  return ids.flatMap((id) => {
    const v = rows.get(id);
    return v ? [{ no: displayLemma(v), lemma: v.lemma, de: v.meaningDe }] : [];
  });
}
