/**
 * Listening (H-01), speaking (S-01/S-02) and reading (L-01): overviews with real progress,
 * word look-up for clickable words and own reading texts.
 */
import { course } from '../../course/current.ts';
import { lookupWord } from '../../domain/lookup.ts';
import { type Db, json } from '../db/database.ts';
import { HttpError } from '../http.ts';
import { newId, nowIso } from '../util.ts';
import { allLessons, completedLessonIds, displayLemma, rowToVocab, type VocabRow } from './content.ts';

interface SetStats {
  done: number;
  total: number;
  correct: number;
  lastAt: string | null;
}

/** Progress per practice set: the last answer per exercise counts. */
function setStats(db: Db, userId: string, exerciseIds: string[]): SetStats {
  if (!exerciseIds.length) return { done: 0, total: 0, correct: 0, lastAt: null };
  const rows = db.all<{ exercise_id: string; result: string; created_at: string }>(
    `SELECT exercise_id, result, created_at FROM attempts WHERE user_id = ? AND exercise_id IN (${exerciseIds.map(() => '?').join(',')}) ORDER BY created_at`,
    userId, ...exerciseIds,
  );
  const latest = new Map<string, { result: string; at: string }>();
  for (const r of rows) latest.set(r.exercise_id, { result: r.result, at: r.created_at });
  const correct = [...latest.values()].filter((l) => l.result === 'correct' || l.result === 'correct_with_typo').length;
  const lastAt = rows.length ? rows[rows.length - 1]!.created_at : null;
  return { done: latest.size, total: exerciseIds.length, correct, lastAt };
}

export function listeningOverview(db: Db, userId: string) {
  return course().loadContent().listening.map((i) => ({ ...i, stats: setStats(db, userId, i.exerciseIds) }));
}

export function speakingOverview(db: Db, userId: string) {
  const c = course().loadContent();
  return {
    sets: c.speaking.map((s) => ({ ...s, stats: setStats(db, userId, s.exerciseIds) })),
    scenarios: c.speakingScenarios,
  };
}

// ───────────── Reading ─────────────

const MAX_TEXT = 6000;

export function readingOverview(db: Db, userId: string) {
  const completed = completedLessonIds(db, userId);
  const lessons = allLessons(db);
  const progress = new Map(db.all<{ lesson_id: string; status: string }>('SELECT lesson_id, status FROM lesson_progress WHERE user_id = ?', userId).map((p) => [p.lesson_id, p.status]));
  const texts = lessons
    .filter((l) => l.reading)
    .map((l) => ({
      lessonId: l.id,
      level: l.level,
      lessonTitle: l.title,
      // Available: completed, started and unlocked lessons
      available: completed.has(l.id) || progress.has(l.id) || l.prerequisiteIds.every((p) => completed.has(p)),
      reading: l.reading,
    }));
  const own = db.all<{ id: string; title: string; body: string; analysis: string | null; created_at: string }>(
    'SELECT id, title, body, analysis, created_at FROM user_texts WHERE user_id = ? ORDER BY created_at DESC',
    userId,
  );
  return {
    lessonTexts: texts.map((t) => (t.available ? t : { ...t, reading: t.reading ? { title: t.reading.title, text: '', translation: '' } : null })),
    ownTexts: own.map((t) => ({ id: t.id, title: t.title, preview: t.body.slice(0, 140), analyzed: !!t.analysis, createdAt: t.created_at })),
  };
}

export function getUserText(db: Db, userId: string, id: string) {
  const t = db.get<{ id: string; title: string; body: string; analysis: string | null; created_at: string }>('SELECT id, title, body, analysis, created_at FROM user_texts WHERE id = ? AND user_id = ?', id, userId);
  if (!t) throw new HttpError(404, 'Text nicht gefunden.', 'not_found');
  return { id: t.id, title: t.title, body: t.body, analysis: t.analysis ? json.parse<unknown>(t.analysis, null) : null, createdAt: t.created_at };
}

export function createUserText(db: Db, userId: string, input: { title: string; body: string }) {
  const body = input.body.replace(/\r\n/g, '\n').trim();
  if (!body) throw new HttpError(400, 'Der Text ist leer.', 'validation');
  if (body.length > MAX_TEXT) throw new HttpError(400, `Der Text ist zu lang (max. ${MAX_TEXT} Zeichen).`, 'validation');
  const count = db.get<{ n: number }>('SELECT COUNT(*) AS n FROM user_texts WHERE user_id = ?', userId)?.n ?? 0;
  if (count >= 100) throw new HttpError(400, 'Du hast bereits 100 eigene Texte. Lösche zuerst einen.', 'limit');
  const id = newId();
  db.run('INSERT INTO user_texts (id, user_id, title, body, analysis, created_at, updated_at) VALUES (?, ?, ?, ?, NULL, ?, ?)', id, userId, input.title.trim() || body.slice(0, 40), body, nowIso(), nowIso());
  return getUserText(db, userId, id);
}

export function deleteUserText(db: Db, userId: string, id: string) {
  const r = db.run('DELETE FROM user_texts WHERE id = ? AND user_id = ?', id, userId);
  if (!r.changes) throw new HttpError(404, 'Text nicht gefunden.', 'not_found');
  return { ok: true };
}

export function saveTextAnalysis(db: Db, userId: string, id: string, analysis: unknown) {
  db.run('UPDATE user_texts SET analysis = ?, updated_at = ? WHERE id = ? AND user_id = ?', json.str(analysis), nowIso(), id, userId);
}

/** Word look-up in the dictionary (seed + own words) for clickable words. */
export function lookupVocabulary(db: Db, userId: string, word: string) {
  const rows = db.all<VocabRow & { in_dict: number | null }>(
    `SELECT v.*, uv.user_id IS NOT NULL AS in_dict FROM vocabulary v
     LEFT JOIN user_vocabulary uv ON uv.vocabulary_id = v.id AND uv.user_id = ?
     WHERE v.owner_user_id IS NULL OR v.owner_user_id = ?`,
    userId, userId,
  );
  const entries = rows.map((r) => ({ ...rowToVocab(r), inDictionary: r.in_dict === 1 }));
  return lookupWord(word, entries).map((v) => ({ ...v, display: displayLemma(v) }));
}
