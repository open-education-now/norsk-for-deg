/**
 * Start of the PC version (1.1.0): `node dist/server.mjs`.
 *
 * Both courses run side by side, each in its own process with its own database (`data/norsk.db`, `data/deutsch.db`).
 * The engine reads the course once at the start (`course()`), so one process per course is the simple and safe way.
 * This process is the front door: it listens on PORT (and HTTPS_PORT in the network) and passes every request to the
 * course the browser has chosen (cookie `vennskap_course`, set by the app at the start; default Norwegian, so existing
 * accounts keep working). With `--kurs=no|de` this file starts a course server instead.
 */
import { isCourseId, setCourse } from '../course/current.ts';

const arg = process.argv.find((a) => a.startsWith('--kurs='))?.slice('--kurs='.length);

if (arg !== undefined) {
  if (!isCourseId(arg)) {
    process.stderr.write(`Unbekannter Kurs: ${arg}\n`);
    process.exit(1);
  }
  setCourse(arg === 'de' ? (await import('../course/german.ts')).german : (await import('../course/norwegian.ts')).norwegian);
  await import('./course-server.ts');
} else {
  await import('./front.ts');
}
