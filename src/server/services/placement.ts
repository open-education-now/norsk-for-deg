/**
 * Placement test (DID-05): state per user in `placement_tests`, logic in `domain/placement.ts`.
 * Applied results mark lessons as completed with `placed = 1` – so all
 * existing unlock rules apply, and the placement can be undone at any time.
 * Deliberately no flashcards are created for skipped lessons.
 */
import { course } from '../../course/current.ts';
import { answerPlacement, buildPlacementSources, lessonsToPlace, placementView, startPlacement, type PlacementSources, type PlacementState } from '../../domain/placement.ts';
import { type Db, json } from '../db/database.ts';
import { HttpError } from '../http.ts';
import { newId, nowIso } from '../util.ts';
import { allLessons, rowToExercise, type ExerciseRow } from './content.ts';

interface TestRow {
  id: string;
  status: 'active' | 'finished' | 'applied' | 'cancelled';
  state: string;
  result_level: string | null;
  created_at: string;
  [k: string]: string | null;
}

/** Seed exercises from lessons and listening sets including reading texts and listening situations. */
function sources(db: Db): PlacementSources {
  const exercises = db.all<ExerciseRow>('SELECT * FROM exercises WHERE owner_user_id IS NULL AND active = 1 AND (lesson_id IS NOT NULL OR practice_id IS NOT NULL)').map(rowToExercise);
  return buildPlacementSources(exercises, allLessons(db), course().loadContent().listening);
}

export function placedLessonCount(db: Db, userId: string): number {
  return db.get<{ n: number }>('SELECT COUNT(*) AS n FROM lesson_progress WHERE user_id = ? AND placed = 1', userId)?.n ?? 0;
}

function toDto(db: Db, row: TestRow, src = sources(db)) {
  const state = json.parse<PlacementState>(row.state, { seed: row.id, blocks: [], done: true, resultLevel: null });
  const view = placementView(state, src);
  return { id: row.id, status: row.status, createdAt: row.created_at, ...view, unlockCount: lessonsToPlace(allLessons(db), view.resultLevel).length };
}
export type PlacementDto = ReturnType<typeof toDto>;

function mustGet(db: Db, userId: string, id: string): TestRow {
  const row = db.get<TestRow>('SELECT * FROM placement_tests WHERE id = ? AND user_id = ?', id, userId);
  if (!row) throw new HttpError(404, 'Einstufungstest nicht gefunden.', 'not_found');
  return row;
}

/** Running or finished (not yet applied) test and the number of skipped lessons. */
export function placementOverview(db: Db, userId: string) {
  const row = db.get<TestRow>("SELECT * FROM placement_tests WHERE user_id = ? AND status IN ('active','finished') ORDER BY created_at DESC, rowid DESC LIMIT 1", userId);
  return { test: row ? toDto(db, row) : null, placedLessons: placedLessonCount(db, userId) };
}

export function startPlacementTest(db: Db, userId: string): PlacementDto {
  const id = newId();
  const now = nowIso();
  const src = sources(db);
  const state = startPlacement(src, id);
  db.tx(() => {
    db.run("UPDATE placement_tests SET status = 'cancelled', updated_at = ? WHERE user_id = ? AND status IN ('active','finished')", now, userId);
    db.run('INSERT INTO placement_tests (id, user_id, status, state, result_level, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)', id, userId, state.done ? 'finished' : 'active', json.str(state), state.resultLevel, now, now);
  });
  return toDto(db, mustGet(db, userId, id), src);
}

export function answerPlacementTest(db: Db, userId: string, id: string, exerciseId: string, answer: unknown, skipped = false): PlacementDto {
  const row = mustGet(db, userId, id);
  if (row.status !== 'active') throw new HttpError(409, 'Dieser Einstufungstest ist schon beendet.', 'placement_closed');
  const src = sources(db);
  const next = answerPlacement(json.parse<PlacementState>(row.state, { seed: id, blocks: [], done: true, resultLevel: null }), src, exerciseId, answer, { skipped });
  db.run('UPDATE placement_tests SET state = ?, status = ?, result_level = ?, updated_at = ? WHERE id = ? AND user_id = ?', json.str(next), next.done ? 'finished' : 'active', next.resultLevel, nowIso(), id, userId);
  return toDto(db, mustGet(db, userId, id), src);
}

/** Applies the result: lessons up to the level reached count as skipped. */
export function applyPlacementTest(db: Db, userId: string, id: string): { unlocked: number; resultLevel: string | null } {
  const row = mustGet(db, userId, id);
  if (row.status === 'applied') return { unlocked: 0, resultLevel: row.result_level };
  if (row.status !== 'finished') throw new HttpError(409, 'Der Einstufungstest ist noch nicht fertig.', 'placement_open');
  const ids = lessonsToPlace(allLessons(db), row.result_level);
  const now = nowIso();
  let unlocked = 0;
  db.tx(() => {
    for (const lessonId of ids) {
      const r = db.run(
        `INSERT INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at, placed) VALUES (?, ?, 'completed', NULL, ?, ?, 1)
         ON CONFLICT(user_id, lesson_id) DO UPDATE SET status = 'completed', placed = 1, completed_at = excluded.completed_at, updated_at = excluded.updated_at
         WHERE lesson_progress.status != 'completed'`,
        userId, lessonId, now, now,
      );
      unlocked += Number(r.changes);
    }
    db.run("UPDATE placement_tests SET status = 'applied', updated_at = ? WHERE id = ? AND user_id = ?", now, id, userId);
  });
  return { unlocked, resultLevel: row.result_level };
}

export function cancelPlacementTest(db: Db, userId: string, id: string): { ok: true } {
  mustGet(db, userId, id);
  db.run("UPDATE placement_tests SET status = 'cancelled', updated_at = ? WHERE id = ? AND user_id = ? AND status IN ('active','finished')", nowIso(), id, userId);
  return { ok: true };
}

/** Undoes the placement: only skipped lessons are locked again, real completions stay. */
export function undoPlacement(db: Db, userId: string): { removed: number } {
  const r = db.run('DELETE FROM lesson_progress WHERE user_id = ? AND placed = 1', userId);
  return { removed: Number(r.changes) };
}
