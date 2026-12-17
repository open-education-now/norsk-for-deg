/** 0.25.0: reminder to download a backup (HTML version / phone app). */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { backupDue, BACKUP_INTERVAL_DAYS, daysSince } from '../../src/client/lib/data-safety.ts';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 11, 11, 12);

test('Backup reminder only with progress, never or after two weeks', () => {
  assert.equal(backupDue(false, null, now), false, 'no progress – nothing to back up');
  assert.equal(backupDue(true, null, now), true, 'never backed up');
  assert.equal(backupDue(true, now - (BACKUP_INTERVAL_DAYS - 1) * DAY, now), false);
  assert.equal(backupDue(true, now - BACKUP_INTERVAL_DAYS * DAY, now), true);
  assert.equal(daysSince(now - 3 * DAY - 1000, now), 3);
  assert.equal(daysSince(null, now), null);
});
