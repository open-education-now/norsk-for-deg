/** A course server that ends unexpectedly is started again (1.5.1) – with real processes, but a tiny program instead of a course. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fork, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { keepRunning, restartDelay } from '../../src/server/course-process.ts';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vennskap-process-'));
const program = path.join(dir, 'course.mjs');
fs.writeFileSync(program, "process.send({ type: 'ready', pid: process.pid });\nsetInterval(() => {}, 1000);\nprocess.on('disconnect', () => process.exit(0));\n");
const broken = path.join(dir, 'broken.mjs');
fs.writeFileSync(broken, 'process.exit(3);\n');
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

const ready = (m: unknown): { pid: number } | null => ((m as { type?: string }).type === 'ready' ? (m as { pid: number }) : null);

test('ends unexpectedly → starts again, after too many ends it stays down', async () => {
  const up: number[] = [];
  const down: boolean[] = [];
  let child: ChildProcess | null = null;
  let wake = (): void => undefined;
  const next = (): Promise<void> => new Promise((r) => (wake = r));
  const p = keepRunning({
    start: () => (child = fork(program, { execArgv: [] })),
    ready,
    onUp: (i, restarted) => {
      up.push(i.pid);
      if (restarted) wake();
    },
    onDown: (_code, retry) => {
      down.push(retry);
      if (!retry) wake();
    },
    delays: [10, 10],
  });
  await p.first;
  for (let i = 0; i < 3; i++) {
    const again = next();
    child!.kill();
    await again;
  }
  assert.equal(new Set(up).size, 3);
  assert.deepEqual(down, [true, true, false]);
  p.stop();
});

test('ends before it is ready → error, no restart; stop() is no unexpected end', async () => {
  let downs = 0;
  const onDown = (): void => void downs++;
  await assert.rejects(keepRunning({ start: () => fork(broken, { execArgv: [] }), ready, onUp: () => undefined, onDown }).first, /Code 3/);
  let child: ChildProcess | null = null;
  const p = keepRunning({ start: () => (child = fork(program, { execArgv: [] })), ready, onUp: () => undefined, onDown });
  await p.first;
  const gone = new Promise((r) => child!.once('exit', r));
  p.stop();
  await gone;
  assert.equal(downs, 0);
});

test('only ends of the last ten minutes count', () => {
  const now = Date.now();
  assert.equal(restartDelay([], now), 500);
  assert.equal(restartDelay([now - 60_000], now), 2000);
  assert.equal(restartDelay([now - 11 * 60_000], now), 500);
  assert.equal(restartDelay([1, 2, 3, 4, 5].map((i) => now - i), now), null);
});
