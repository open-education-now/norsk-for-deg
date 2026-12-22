/**
 * Review of the last seven days (1.8.0, idea „Wochenrückblick zum Teilen“) – pure calculation from real data,
 * used by the server and the HTML version. Nothing is estimated: every number is counted from answers, card reviews,
 * finished lessons and session time.
 *
 * - The seven days are the same as in the daily goal (`DailyProgress.week`): today and the six days before, local time.
 * - A word counts as new when the first review of any of its cards falls into these days.
 * - Lessons skipped via the placement test do not count as finished here.
 * - The lesson of the week is the one with the most answers in these days (ties: the earlier one in the course).
 */
import { localDay, type DailyProgress } from './streak.ts';

export interface WeekReviewInput {
  daily: DailyProgress;
  /** Graded answers (without revealed solutions); older ones are ignored. */
  attempts: { at: string; correct: boolean; lessonId: string | null }[];
  /** First review per card. */
  firstReviews: { vocabularyId: string; at: string }[];
  /** Lessons finished by learning (not by placement). */
  completed: { lessonId: string; at: string }[];
  /** Lessons in course order, for the title and to break ties. */
  lessons: { id: string; title: string }[];
}

export interface WeekReview {
  from: string;
  to: string;
  minutes: number;
  activeDays: number;
  answers: number;
  correct: number;
  newWords: number;
  lessonsCompleted: number;
  topLesson: { id: string; title: string; answers: number } | null;
  streak: number;
  longestStreak: number;
  /** One entry per day, oldest first (minutes and whether there was practice). */
  days: { date: string; minutes: number; active: boolean }[];
}

export function weekReview(input: WeekReviewInput): WeekReview {
  const week = input.daily.week;
  const from = week[0]?.date ?? localDay(new Date());
  const to = week[week.length - 1]?.date ?? from;
  const inWeek = (iso: string): boolean => {
    const d = localDay(new Date(iso));
    return d >= from && d <= to;
  };

  const answers = input.attempts.filter((a) => inWeek(a.at));
  const perLesson = new Map<string, number>();
  for (const a of answers) if (a.lessonId) perLesson.set(a.lessonId, (perLesson.get(a.lessonId) ?? 0) + 1);
  let topLesson: WeekReview['topLesson'] = null;
  for (const l of input.lessons) {
    const n = perLesson.get(l.id) ?? 0;
    if (n > 0 && (!topLesson || n > topLesson.answers)) topLesson = { id: l.id, title: l.title, answers: n };
  }

  // Earliest review per word over all its cards
  const firstPerWord = new Map<string, string>();
  for (const r of input.firstReviews) {
    const prev = firstPerWord.get(r.vocabularyId);
    if (!prev || r.at < prev) firstPerWord.set(r.vocabularyId, r.at);
  }
  const newWords = [...firstPerWord.values()].filter(inWeek).length;

  return {
    from,
    to,
    minutes: week.reduce((s, d) => s + d.minutes, 0),
    activeDays: week.filter((d) => d.active).length,
    answers: answers.length,
    correct: answers.filter((a) => a.correct).length,
    newWords,
    lessonsCompleted: new Set(input.completed.filter((c) => inWeek(c.at)).map((c) => c.lessonId)).size,
    topLesson,
    streak: input.daily.streak,
    longestStreak: input.daily.longestStreak,
    days: week.map((d) => ({ date: d.date, minutes: d.minutes, active: d.active })),
  };
}
