/**
 * Norskprøve training and stories (0.25.0) – shared by the server and the HTML version / phone app: views without
 * solutions (rule 6) and checking an answer, plus a rough result per part („sicher“, „knapp“, „noch nicht“).
 */
import { course } from '../course/current.ts';
import type { ExamLevel, ExamQuestion, ExamSet } from '../content/norskprove.ts';
import type { Story } from '../content/stories.ts';

const { exams: NORSKPROVE, stories: STORIES, cultureQuiz: CULTURE_QUIZ } = course();

export type PublicQuestion = Omit<ExamQuestion, 'correct'>;
const strip = (q: ExamQuestion): PublicQuestion => ({ id: q.id, q: q.q, options: q.options });

/** All questions by id (exam and stories). */
const QUESTIONS: Map<string, ExamQuestion> = new Map(
  [...NORSKPROVE.flatMap((s) => [...s.reading, ...s.listening].flatMap((t) => t.questions)), ...STORIES.flatMap((s) => s.questions), ...CULTURE_QUIZ].map((q) => [q.id, q]),
);

export const EXAM_LEVELS: ExamLevel[] = NORSKPROVE.map((s) => s.level);

/** Overview: levels with the number of tasks per part. */
export function examOverview(): { level: ExamLevel; minutes: ExamSet['minutes']; counts: Record<'reading' | 'listening' | 'writing' | 'speaking', number> }[] {
  return NORSKPROVE.map((s) => ({
    level: s.level,
    minutes: s.minutes,
    counts: { reading: s.reading.reduce((n, t) => n + t.questions.length, 0), listening: s.listening.reduce((n, t) => n + t.questions.length, 0), writing: s.writing.length, speaking: s.speaking.length },
  }));
}

/** Practice test of a level without solutions; the model texts of the writing tasks come only after own writing. */
export function publicExam(level: string) {
  const s = NORSKPROVE.find((x) => x.level === level);
  if (!s) return null;
  return {
    level: s.level,
    minutes: s.minutes,
    reading: s.reading.map((t) => ({ ...t, questions: t.questions.map(strip) })),
    listening: s.listening.map((t) => ({ ...t, questions: t.questions.map(strip) })),
    writing: s.writing.map(({ model: _m, ...w }) => w),
    speaking: s.speaking,
  };
}

/** Model text of a writing task (shown after the own text). */
export function writingModel(id: string): string | null {
  for (const s of NORSKPROVE) for (const w of s.writing) if (w.id === id) return w.model;
  return null;
}

export function publicStories() {
  return STORIES.map(({ questions, text: _t, ...s }) => ({ ...s, questions: questions.length }));
}

export function publicStory(id: string) {
  const s: Story | undefined = STORIES.find((x) => x.id === id);
  return s ? { ...s, questions: s.questions.map(strip) } : null;
}

/** Checks an answer (index of the option). null = unknown question. */
export function checkQuestion(id: string, answer: number): { correct: boolean; correctIndex: number } | null {
  const q = QUESTIONS.get(id);
  if (!q) return null;
  return { correct: answer === q.correct, correctIndex: q.correct };
}

/** Rough result of a part: from 70 % „sicher“, from 50 % „knapp“, below „noch nicht“ (practice test, no official result). */
export function partResult(right: number, total: number): 'sicher' | 'knapp' | 'noch_nicht' | null {
  if (total <= 0) return null;
  const share = right / total;
  return share >= 0.7 ? 'sicher' : share >= 0.5 ? 'knapp' : 'noch_nicht';
}

/** Words in a text (for the word counter of the writing tasks). */
export function countWords(text: string): number {
  return text.trim().split(/\s+/u).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}
