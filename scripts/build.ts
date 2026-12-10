import { buildAll } from './build-lib.ts';

buildAll().catch((err: unknown) => {
  process.stderr.write(`Build fehlgeschlagen: ${String(err)}\n`);
  process.exit(1);
});
