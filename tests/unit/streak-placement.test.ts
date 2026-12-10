import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailyProgress, localDay } from '../../src/domain/streak.ts';
import { answerPlacement, buildPlacementSources, lessonsToPlace, pickPlacementItems, placementContext, placementView, startPlacement, PLACEMENT_TYPES } from '../../src/domain/placement.ts';
import { loadContent } from '../../src/content/index.ts';

const at = (y: number, m: number, d: number, h = 12): string => new Date(y, m - 1, d, h).toISOString();

test('Streak: counts consecutive days; today still open does not interrupt it', () => {
  const now = new Date(2026, 11, 10, 9);
  const base = { sessionSeconds: [], goalMinutes: 10, now };
  // practised on the 7th, 8th, 9th, not yet today (10th)
  let p = dailyProgress({ ...base, activity: [at(2026, 12, 7), at(2026, 12, 8), at(2026, 12, 9, 23)] });
  assert.equal(p.streak, 3);
  assert.equal(p.activeToday, false);
  // gap on the 9th → streak broken
  p = dailyProgress({ ...base, activity: [at(2026, 12, 7), at(2026, 12, 8)] });
  assert.equal(p.streak, 0);
  assert.equal(p.longestStreak, 2);
  // practised today
  p = dailyProgress({ ...base, activity: [at(2026, 12, 9), at(2026, 12, 10, 8)] });
  assert.equal(p.streak, 2);
  assert.equal(p.activeToday, true);
  // change of month
  p = dailyProgress({ ...base, now: new Date(2026, 11, 1, 20), activity: [at(2026, 11, 30), at(2026, 12, 1)] });
  assert.equal(p.streak, 2);
});

test('Daily goal: minutes from today\'s session time, week with 7 days', () => {
  const now = new Date(2026, 11, 10, 18);
  const p = dailyProgress({ activity: [at(2026, 12, 10)], sessionSeconds: [{ at: at(2026, 12, 10, 10), seconds: 420 }, { at: at(2026, 12, 10, 17), seconds: 240 }, { at: at(2026, 12, 9), seconds: 900 }], goalMinutes: 10, now });
  assert.equal(p.todayMinutes, 11);
  assert.equal(p.goalReached, true);
  assert.equal(p.week.length, 7);
  assert.equal(p.week[6]?.date, localDay(now));
  assert.equal(p.week[5]?.minutes, 15);
  assert.equal(p.week[5]?.active, false); // only session time, no answer
});

const content = loadContent();
const src = buildPlacementSources(content.exercises, content.lessons, content.listening);
const byId = new Map(content.exercises.map((e) => [e.id, e]));

test('Placement: 5 exercises per level, unambiguously gradable, with reading and listening', () => {
  for (const level of ['A0', 'A1', 'A2', 'B1', 'B2', 'C1']) {
    const ids = pickPlacementItems(src, level, 'seed');
    assert.equal(ids.length, 5, level);
    const exs = ids.map((id) => byId.get(id)!);
    assert.ok(exs.every((e) => e.level === level && PLACEMENT_TYPES.has(e.type)), level);
    assert.ok(exs.filter((e) => e.area === 'reading').length <= 1, level);
    assert.equal(exs.filter((e) => e.area === 'listening').length, 1, `${level}: eine Höraufgabe`);
    if (level !== 'A0') assert.equal(exs.filter((e) => e.area === 'reading').length, 1, `${level}: eine Leseaufgabe`);
  }
  assert.deepEqual(pickPlacementItems(src, 'A1', 'x'), pickPlacementItems(src, 'A1', 'x'));
});

test('Placement: every reading and listening exercise brings all necessary information', () => {
  for (const level of ['A0', 'A1', 'A2', 'B1', 'B2', 'C1']) {
    for (let seed = 0; seed < 25; seed++) {
      for (const id of pickPlacementItems(src, level, `s${seed}`)) {
        const e = byId.get(id)!;
        const ctx = placementContext(e, src);
        if (e.area === 'reading') {
          assert.equal(ctx?.kind, 'reading', id);
          assert.ok(ctx?.kind === 'reading' && ctx.text.length > 20, id);
        } else if (e.area === 'listening') {
          assert.equal(ctx?.kind, 'listening', id);
          assert.ok(typeof (e.payload as { listen?: string }).listen === 'string', `${id}: Hörtext in der Aufgabe`);
          assert.ok(ctx?.kind === 'listening' && ctx.speakers.length >= 1 && ctx.situation, id);
        } else {
          assert.equal(ctx, null, id);
          // no reference to material the test does not show
          assert.ok(!/Lies (den|die|das|„)|Hör dir/.test(JSON.stringify(e.payload) + e.instruction), id);
        }
      }
    }
  }
});

test('Placement: all wrong → no level; view without solution', () => {
  let s = startPlacement(src, 'abc');
  assert.equal(s.blocks[0]?.level, 'A0');
  const v = placementView(s, src);
  assert.equal(v.position, 1);
  assert.ok(v.current && !('solution' in v.current));
  for (const id of s.blocks[0]!.exerciseIds) s = answerPlacement(s, src, id, { index: -1, blanks: [], order: [] });
  assert.equal(s.done, true);
  assert.equal(s.resultLevel, null);
  assert.deepEqual(lessonsToPlace(content.lessons, s.resultLevel), []);
  assert.equal(lessonsToPlace(content.lessons, 'A0').length, content.lessons.filter((l) => l.level === 'A0').length);
});

test('Placement: a skipped listening exercise does not count; other exercises cannot be skipped', () => {
  let s = startPlacement(src, 'skip');
  const ids = s.blocks[0]!.exerciseIds;
  const listenId = ids.find((id) => byId.get(id)!.area === 'listening')!;
  const other = ids.find((id) => byId.get(id)!.area !== 'listening')!;
  const right = (id: string) => {
    const e = byId.get(id)!;
    const sol = e.solution as any;
    return e.type === 'multiple_choice' ? { index: sol.correctIndex } : e.type === 'cloze' ? { blanks: sol.blanks.map((b: string[]) => b[0]) } : e.type === 'error_detection' ? { index: sol.errorIndex } : null;
  };
  // „skip“ on a non-listening exercise counts as wrong
  s = answerPlacement(s, src, other, null, { skipped: true });
  for (const id of ids) {
    if (id === other) continue;
    if (id === listenId) {
      assert.equal(placementView(s, src).canSkip, placementView(s, src).current?.id === listenId);
      s = answerPlacement(s, src, id, null, { skipped: true });
    } else s = answerPlacement(s, src, id, right(id) ?? {});
  }
  const b = placementView(s, src).blocks[0]!;
  assert.equal(b.skipped, 1);
  assert.equal(b.total, 4);
});
