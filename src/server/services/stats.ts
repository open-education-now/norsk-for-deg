/** Dashboard and statistics exclusively from real data (UX-03, STAT-01). */
import { course } from '../../course/current.ts';
import { AREAS } from '../../domain/exercise-schema.ts';
import { masteryLabel, masteryScore } from '../../domain/mastery.ts';
import { dailyProgress } from '../../domain/streak.ts';
import { weekReview } from '../../domain/week-review.ts';
import type { Db } from '../db/database.ts';
import { startOfDay } from '../../domain/day.ts';
import { dueCardIds, newCardIds, newCardsIntroducedToday } from './cards.ts';
import { allLessons, completedLessonIds } from './content.ts';
import { nextLessonFor } from './plan-input.ts';
import { activeSession } from './sessions.ts';
import { placedLessonCount } from './placement.ts';

const DAY = 86_400_000;

export function areaMastery(db: Db, userId: string) {
  const rows = db.all<{ area: string; wc: number; wt: number; n: number }>(
    'SELECT area, SUM(weighted_correct) AS wc, SUM(weighted_total) AS wt, SUM(attempts) AS n FROM mastery WHERE user_id = ? GROUP BY area',
    userId,
  );
  const map = new Map(rows.map((r) => [r.area, { weightedCorrect: r.wc, weightedTotal: r.wt, attempts: r.n }]));
  return AREAS.map((area) => {
    const m = map.get(area) ?? null;
    return { area, score: masteryScore(m), attempts: m?.attempts ?? 0, label: masteryLabel(m) };
  });
}

/** Daily goal and streak from real data (answers, reviews, session time). */
export function dailyGoal(db: Db, userId: string, now = new Date()) {
  const since = new Date(now.getTime() - 400 * DAY).toISOString();
  const activity = [
    ...db.all<{ at: string }>('SELECT created_at AS at FROM attempts WHERE user_id = ? AND created_at >= ?', userId, since),
    ...db.all<{ at: string }>('SELECT reviewed_at AS at FROM reviews WHERE user_id = ? AND reviewed_at >= ?', userId, since),
  ].map((r) => r.at);
  const sessionSeconds = db
    .all<{ at: string; s: number }>("SELECT updated_at AS at, active_seconds AS s FROM learning_sessions WHERE user_id = ? AND status != 'abandoned' AND updated_at >= ?", userId, new Date(now.getTime() - 8 * DAY).toISOString())
    .map((r) => ({ at: r.at, seconds: r.s }));
  const goal = db.get<{ g: number }>('SELECT daily_goal_minutes AS g FROM user_settings WHERE user_id = ?', userId)?.g ?? 10;
  return dailyProgress({ activity, sessionSeconds, goalMinutes: goal, now });
}

/** Review of the last seven days (1.8.0) from real data. */
export function weekReviewFor(db: Db, userId: string, now = new Date()) {
  const since = new Date(now.getTime() - 8 * DAY).toISOString();
  const attempts = db
    .all<{ at: string; result: string; lesson: string | null }>(
      "SELECT a.created_at AS at, a.result, e.lesson_id AS lesson FROM attempts a JOIN exercises e ON e.id = a.exercise_id WHERE a.user_id = ? AND a.result != 'revealed' AND a.created_at >= ?",
      userId, since,
    )
    .map((r) => ({ at: r.at, correct: r.result === 'correct' || r.result === 'correct_with_typo', lessonId: r.lesson }));
  const firstReviews = db
    .all<{ v: string; at: string }>(
      'SELECT c.vocabulary_id AS v, MIN(r.reviewed_at) AS at FROM reviews r JOIN cards c ON c.id = r.card_id WHERE r.user_id = ? GROUP BY c.vocabulary_id HAVING MIN(r.reviewed_at) >= ?',
      userId, since,
    )
    .map((r) => ({ vocabularyId: r.v, at: r.at }));
  const completed = db
    .all<{ id: string; at: string }>("SELECT lesson_id AS id, completed_at AS at FROM lesson_progress WHERE user_id = ? AND status = 'completed' AND completed_at >= ? AND COALESCE(placed, 0) = 0", userId, since)
    .map((r) => ({ lessonId: r.id, at: r.at }));
  return weekReview({ daily: dailyGoal(db, userId, now), attempts, firstReviews, completed, lessons: allLessons(db).map((l) => ({ id: l.id, title: l.title })) });
}

export function dashboard(db: Db, userId: string, now = new Date()) {
  const lessons = allLessons(db);
  const completed = completedLessonIds(db, userId);
  const next = nextLessonFor(db, userId);
  const settings = db.get<{ max_new_cards: number; default_minutes: number }>('SELECT max_new_cards, default_minutes FROM user_settings WHERE user_id = ?', userId);
  const remainingNew = Math.max(0, (settings?.max_new_cards ?? 15) - newCardsIntroducedToday(db, userId, now));
  const time = db.get<{ s: number | null; n: number }>("SELECT SUM(active_seconds) AS s, COUNT(*) AS n FROM learning_sessions WHERE user_id = ? AND status != 'abandoned'", userId);
  const acc = db.get<{ ok: number | null; n: number }>(
    "SELECT SUM(CASE WHEN result IN ('correct','correct_with_typo') THEN 1 ELSE 0 END) AS ok, COUNT(*) AS n FROM attempts WHERE user_id = ? AND result != 'revealed' AND created_at >= ?",
    userId, new Date(now.getTime() - 30 * DAY).toISOString(),
  );
  const todaySeconds = db.get<{ s: number | null }>('SELECT SUM(active_seconds) AS s FROM learning_sessions WHERE user_id = ? AND updated_at >= ?', userId, startOfDay(now));
  const openErrors = db.get<{ n: number }>("SELECT COUNT(*) AS n FROM error_events WHERE user_id = ? AND status = 'open'", userId);
  const nextProgress = next ? db.get<{ status: string }>('SELECT status FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', userId, next.id) : undefined;
  return {
    isFirstUse: (time?.n ?? 0) === 0 && completed.size === 0,
    dueCards: dueCardIds(db, userId, now).length,
    newCardsAvailable: Math.min(remainingNew, newCardIds(db, userId, 1000).length),
    nextLesson: next ? { id: next.id, title: next.title, subtitle: next.subtitle, level: next.level, estimatedMinutes: next.estimatedMinutes, started: nextProgress?.status === 'in_progress' } : null,
    lessonsCompleted: completed.size,
    lessonsPlaced: placedLessonCount(db, userId),
    daily: dailyGoal(db, userId, now),
    lessonsTotal: lessons.length,
    totalActiveMinutes: Math.round((time?.s ?? 0) / 60),
    todayActiveMinutes: Math.round((todaySeconds?.s ?? 0) / 60),
    accuracy30d: acc && acc.n > 0 ? (acc.ok ?? 0) / acc.n : null,
    attempts30d: acc?.n ?? 0,
    openErrors: openErrors?.n ?? 0,
    activeSession: activeSession(db, userId),
    defaultMinutes: settings?.default_minutes ?? 15,
    areas: areaMastery(db, userId),
  };
}

export function statistics(db: Db, userId: string, now = new Date()) {
  // Weekly history of the last 8 weeks (Monday as start of the week)
  const weeks: { weekStart: string; minutes: number; attempts: number; correct: number; reviews: number }[] = [];
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  for (let i = 7; i >= 0; i--) {
    const start = new Date(monday.getTime() - i * 7 * DAY);
    const end = new Date(start.getTime() + 7 * DAY);
    const a = db.get<{ n: number; ok: number | null }>(
      "SELECT COUNT(*) AS n, SUM(CASE WHEN result IN ('correct','correct_with_typo') THEN 1 ELSE 0 END) AS ok FROM attempts WHERE user_id = ? AND result != 'revealed' AND created_at >= ? AND created_at < ?",
      userId, start.toISOString(), end.toISOString(),
    );
    const r = db.get<{ n: number }>('SELECT COUNT(*) AS n FROM reviews WHERE user_id = ? AND reviewed_at >= ? AND reviewed_at < ?', userId, start.toISOString(), end.toISOString());
    const t = db.get<{ s: number | null }>("SELECT SUM(active_seconds) AS s FROM learning_sessions WHERE user_id = ? AND status != 'abandoned' AND created_at >= ? AND created_at < ?", userId, start.toISOString(), end.toISOString());
    weeks.push({ weekStart: start.toISOString().slice(0, 10), minutes: Math.round((t?.s ?? 0) / 60), attempts: a?.n ?? 0, correct: a?.ok ?? 0, reviews: r?.n ?? 0 });
  }
  // Vocabulary: active = direction DE→NO last recalled successfully (≥ „Hard“), passive = NO→DE
  const vocabState = (direction: string) =>
    db.get<{ n: number }>(
      `SELECT COUNT(*) AS n FROM cards c WHERE c.user_id = ? AND c.direction = ? AND c.reps > 0 AND
        (SELECT r.rating FROM reviews r WHERE r.card_id = c.id ORDER BY r.reviewed_at DESC LIMIT 1) >= 2`,
      userId, direction,
    )?.n ?? 0;
  const cards = db.get<{ total: number; fresh: number }>("SELECT COUNT(*) AS total, SUM(CASE WHEN state = 'new' THEN 1 ELSE 0 END) AS fresh FROM cards WHERE user_id = ?", userId);
  const dict = db.get<{ n: number }>('SELECT COUNT(*) AS n FROM user_vocabulary WHERE user_id = ?', userId);
  const errorsByCat = db.all<{ category: string; open: number; total: number }>(
    "SELECT category, SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS open, COUNT(*) AS total FROM error_events WHERE user_id = ? GROUP BY category ORDER BY total DESC",
    userId,
  );
  const attemptsByCat = new Map(
    db.all<{ category: string; n: number }>('SELECT e.error_category AS category, COUNT(*) AS n FROM attempts a JOIN exercises e ON e.id = a.exercise_id WHERE a.user_id = ? GROUP BY e.error_category', userId).map((r) => [r.category, r.n]),
  );
  const skills = db.all<{ skill_id: string; title: string; level: string; wc: number; wt: number; n: number }>(
    'SELECT m.skill_id, s.title, s.level, SUM(m.weighted_correct) AS wc, SUM(m.weighted_total) AS wt, SUM(m.attempts) AS n FROM mastery m JOIN skills s ON s.id = m.skill_id WHERE m.user_id = ? GROUP BY m.skill_id ORDER BY s.level, s.title',
    userId,
  );
  return {
    weeks,
    weekReview: weekReviewFor(db, userId, now),
    areas: areaMastery(db, userId),
    vocabulary: { inDictionary: dict?.n ?? 0, cards: cards?.total ?? 0, unseenCards: cards?.fresh ?? 0, active: vocabState('de_no'), passive: vocabState('no_de') },
    errors: errorsByCat.map((e) => ({ ...e, attempts: attemptsByCat.get(e.category) ?? 0 })),
    skills: skills.map((s) => {
      const m = { weightedCorrect: s.wc, weightedTotal: s.wt, attempts: s.n };
      return { skillId: s.skill_id, title: s.title, level: s.level, score: masteryScore(m), attempts: s.n, label: masteryLabel(m) };
    }),
    definitions: {
      accuracy: 'Anteil richtiger Antworten an allen bewerteten Antworten (aufgedeckte Lösungen ausgenommen).',
      activeVocabulary: 'Wörter, deren Karte Deutsch → Norwegisch zuletzt mindestens mit „Schwer“ abgerufen wurde.',
      passiveVocabulary: 'Wörter, deren Karte Norwegisch → Deutsch zuletzt mindestens mit „Schwer“ abgerufen wurde.',
      learningTime: 'Aktive Zeit in Lernsitzungen: Bearbeitungszeit je Schritt, höchstens 5 Minuten pro Schritt.',
      mastery: 'Gewichtete Trefferquote je Teilkompetenz; neuere Versuche zählen stärker. Ohne Versuche: „unbekannt“. Eine Lernschätzung, kein Zertifikat.',
    },
  };
}

const USER_TABLES = [
  'profiles',
  'user_settings',
  'user_vocabulary',
  'lesson_progress',
  'cards',
  'reviews',
  'learning_sessions',
  'attempts',
  'mastery',
  'error_events',
  'conversations',
  'messages',
  'generated_content',
  'usage_events',
  'user_texts',
  'placement_tests',
] as const;

/** Complete JSON export of one's own learning data (DATA-03). */
export function exportData(db: Db, userId: string) {
  const out: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    format: `${course().storage.db}-export`,
    version: 1,
    user: db.get('SELECT id, username, created_at FROM users WHERE id = ?', userId),
  };
  for (const t of USER_TABLES) out[t] = db.all(`SELECT * FROM ${t} WHERE user_id = ?`, userId);
  out.ownVocabulary = db.all('SELECT * FROM vocabulary WHERE owner_user_id = ?', userId);
  out.ownExercises = db.all('SELECT * FROM exercises WHERE owner_user_id = ?', userId);
  return out;
}

/** Deletes all learning data (account and settings stay) or the whole account. */
export function deleteData(db: Db, userId: string, scope: 'learning' | 'account'): void {
  db.tx(() => {
    if (scope === 'account') {
      db.run('DELETE FROM users WHERE id = ?', userId); // ON DELETE CASCADE removes everything
      return;
    }
    for (const t of ['messages', 'conversations', 'error_events', 'mastery', 'attempts', 'learning_sessions', 'reviews', 'cards', 'lesson_progress', 'user_vocabulary', 'generated_content', 'user_texts', 'placement_tests'] as const) {
      db.run(`DELETE FROM ${t} WHERE user_id = ?`, userId);
    }
    db.run('DELETE FROM exercises WHERE owner_user_id = ?', userId);
    db.run('DELETE FROM vocabulary WHERE owner_user_id = ?', userId);
  });
}
