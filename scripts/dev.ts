/**
 * Development mode: rebuilds client + CSS on changes and restarts the server
 * (tsx watch) when server/domain code changes.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { buildCss, clientOptions, context, copyStatic } from './build-lib.ts';

const root = path.resolve(import.meta.dirname, '..');

async function main(): Promise<void> {
  copyStatic();
  const ctx = await context({ ...clientOptions, minify: false });
  await ctx.rebuild();
  await buildCss();
  await ctx.watch();
  let timer: NodeJS.Timeout | undefined;
  fs.watch(path.join(root, 'src/client'), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      buildCss().catch((e: unknown) => process.stderr.write(`CSS-Fehler: ${String(e)}\n`));
    }, 150);
  });
  const server = spawn(
    process.execPath,
    ['--disable-warning=ExperimentalWarning', '--import', 'tsx', '--watch', '--watch-path=src/server', '--watch-path=src/domain', '--watch-path=src/content', '--watch-path=src/course', '--watch-path=src/content-de', '--watch-path=src/ai', 'src/server/main.ts'],
    { cwd: root, stdio: 'inherit', env: { ...process.env, NODE_ENV: 'development' } },
  );
  process.on('SIGINT', () => {
    server.kill();
    void ctx.dispose().then(() => process.exit(0));
  });
}

main().catch((err: unknown) => {
  process.stderr.write(`Dev-Start fehlgeschlagen: ${String(err)}\n`);
  process.exit(1);
});
