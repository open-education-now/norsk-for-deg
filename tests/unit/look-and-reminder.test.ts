/** 0.31.0: landscape by time and season, learning trail, series of correct answers, calendar reminder, settings areas. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sceneSeason, sceneTime } from '../../src/client/lib/scene.ts';
import { countCombo, praise } from '../../src/client/lib/combo.ts';
import { reminderCalendar } from '../../src/client/lib/reminder.ts';
import { trailHeight } from '../../src/client/components/LearningTrail.tsx';
import { securityHeaders } from '../../src/server/http.ts';

test('landscape: Christmas from the 1st Advent Sunday to 13 January, then winter, off with the winter switch', () => {
  assert.equal(sceneSeason(new Date(2026, 10, 28), true), 'autumn');
  assert.equal(sceneSeason(new Date(2026, 10, 29), true), 'christmas'); // 1st Advent Sunday 2026
  assert.equal(sceneSeason(new Date(2026, 11, 24), true), 'christmas');
  assert.equal(sceneSeason(new Date(2027, 0, 13), true), 'christmas');
  assert.equal(sceneSeason(new Date(2027, 0, 14), true), 'winter');
  assert.equal(sceneSeason(new Date(2027, 2, 1), true), 'spring');
  assert.equal(sceneSeason(new Date(2027, 6, 1), true), 'summer');
  for (const d of [new Date(2026, 11, 24), new Date(2027, 1, 1)]) assert.ok(!['christmas', 'winter'].includes(sceneSeason(d, false)));
});

test('landscape: it gets dark earlier in winter than in summer', () => {
  assert.equal(sceneTime(new Date(2026, 11, 10, 12)), 'day');
  assert.equal(sceneTime(new Date(2026, 11, 10, 16)), 'evening');
  assert.equal(sceneTime(new Date(2026, 6, 10, 16)), 'day');
  assert.equal(sceneTime(new Date(2026, 6, 10, 21)), 'evening');
  assert.equal(sceneTime(new Date(2026, 11, 10, 2)), 'night');
});

test('learning trail: the path stays in the picture and ends higher than it starts', () => {
  for (let x = 0; x <= 1; x += 0.05) assert.ok(trailHeight(x) > 10 && trailHeight(x) < 50, `height at ${x}`);
  assert.ok(trailHeight(1) < trailHeight(0));
});

test('series: counts every answer once, a mistake or a new session starts again', () => {
  assert.equal(countCombo('s1', 'a', true), 1);
  assert.equal(countCombo('s1', 'a', true), 1, 'the same answer drawn again does not count twice');
  assert.equal(countCombo('s1', 'b', true), 2);
  assert.equal(countCombo('s1', 'c', true), 3);
  assert.equal(countCombo('s1', 'd', false), 0);
  assert.equal(countCombo('s1', 'e', true), 1);
  assert.equal(countCombo('s2', 'f', true), 1);
  assert.equal(praise(2), null);
  assert.equal(praise(3), 'Bra jobba!');
});

test('calendar reminder: next chosen day, weekly repetition, alarm, valid line format', () => {
  // Tuesday 15 December 2026, 20:00 – 19:00 is already over today
  const ics = reminderCalendar({ time: '19:00', days: [2, 5] }, { title: 'Norwegisch lernen', note: 'Kurz, aber oft; los!\nhttps://example.org' }, new Date(2026, 11, 15, 20));
  assert.match(ics, /DTSTART:20261218T190000\r\n/, 'Friday is the next chosen day');
  assert.match(ics, /DTEND:20261218T191000\r\n/);
  assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=TU,FR\r\n/);
  assert.match(ics, /BEGIN:VALARM[\s\S]*TRIGGER:PT0M[\s\S]*END:VALARM/);
  assert.match(ics, /DESCRIPTION:Kurz\\, aber oft\\; los!\\nhttps:\/\/example\.org\r\n/);
  assert.ok(ics.split('\r\n').every((l) => !l.includes('\n')));
  const today = reminderCalendar({ time: '21:30', days: [1, 2, 3, 4, 5, 6, 7] }, { title: 'x', note: 'y' }, new Date(2026, 11, 15, 20));
  assert.match(today, /DTSTART:20261215T213000/);
});

test('security policy: only the phone app may talk to the AI providers', () => {
  const policy = (phone: boolean): string => {
    const h: Record<string, string> = {};
    securityHeaders({ setHeader: (k: string, v: string) => (h[k] = v) } as never, phone);
    return /connect-src ([^;]+)/.exec(h['Content-Security-Policy'] ?? '')?.[1] ?? '';
  };
  assert.equal(policy(false), "'self'");
  assert.match(policy(true), /^'self' https:\/\/api\.anthropic\.com /);
});
