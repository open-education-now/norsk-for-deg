/**
 * Project-specific lint rules (in addition to the strict TypeScript type check).
 * Reason: typescript-eslint could not be installed offline; these rules
 * check the security- and requirement-relevant points specifically.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const problems: string[] = [];

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(e.name) ? [p] : [];
  });
}

/** Files that may read the AI key entered by the person (phone app) – full paths, so that no file with a similar name slips through. */
const KEY_FILES = ['src/client/local/ai-settings.ts', 'src/client/local/ai.ts', 'src/client/local/backend.ts', 'src/client/main-local.tsx', 'src/client/components/settings/AiSection.tsx'];
/** The only file that knows where the key is stored. */
const KEY_STORE_FILE = 'src/client/local/ai-settings.ts';
const rel = (f: string): string => path.relative(root, f);
const unix = (f: string): string => rel(f).split(path.sep).join('/');
/**
 * Keys as the providers issue them (Anthropic, OpenAI, Google, ElevenLabs; Mistral keys have no recognisable form). Strict enough
 * that the invented keys of the tests („sk-ant-test-…“) do not count.
 */
const REAL_KEYS = [/sk-ant-(?:api|admin)\d\d-[A-Za-z0-9_-]{20,}/, /sk-(?:proj|svcacct)-[A-Za-z0-9_-]{20,}/, /AIza[0-9A-Za-z_-]{35}/, /\bsk_[a-f0-9]{40,}\b/];

/**
 * Rule 1 (review 2026-12-29, engineering-13): the client reaches course content through `course()` only. Type-only imports
 * are fine (they leave no code); the one exception is the English language pack, which the Norwegian course loads itself
 * (`course/norwegian.ts`, `loadPack`). Works on the whole text, so an import over several lines is seen as well.
 */
export const CONTENT_IMPORT_FILES = ['src/client/i18n/en-pack.ts'];
/** Only the folders src/content and src/content-de, as the client reaches them (`../../content/…`) – not a folder that merely has the same name. */
const CONTENT_PATH = `['"](?:\\.\\.?/)+content(?:-de)?/[^'"]*['"]`;
const CONTENT_IMPORT = new RegExp(`\\b(?:import|export)\\s+(type\\s)?[^;'"]*?from\\s*${CONTENT_PATH}|\\bimport\\s*\\(\\s*${CONTENT_PATH}|\\bimport\\s*${CONTENT_PATH}`, 'g');
/** `file`: path from the project root with forward slashes. Returns the lines (1-based) of runtime imports from src/content or src/content-de. */
export function contentImportLines(file: string, text: string): number[] {
  if (!file.startsWith('src/client/') || CONTENT_IMPORT_FILES.includes(file)) return [];
  return [...text.matchAll(CONTENT_IMPORT)].filter((m) => !m[1]).map((m) => text.slice(0, m.index + m[0].length).split('\n').length);
}

/**
 * Rule 11 (review 2026-12-29, engineering-6): the class scanner of the build (scripts/build-lib.ts) cuts class names at round
 * brackets and commas – `lg:grid-cols-[minmax(0,1fr)_340px]` gets no CSS and the layout silently falls back. Plain bracket
 * values (`h-[18px]`) work and are not reported.
 */
const BRACKET_CLASS = /[^\s"'`{}<>=]*[A-Za-z0-9]-\[[^\]\s"'`]*[(,][^\]\s"'`]*\]/;
export const brokenBracketClass = (line: string): string | null => BRACKET_CLASS.exec(line)?.[0] ?? null;

/** All checks on the project; only when this file is started itself (`npm run lint`), not when a test imports the rules above. */
function run(): void {
  const srcFiles = walk(path.join(root, 'src'));
  for (const file of srcFiles) {
    const text = fs.readFileSync(file, 'utf8');
    const lines = text.split('\n');
    const isClient = file.includes(`${path.sep}client${path.sep}`);
    for (const n of contentImportLines(unix(file), text)) problems.push(`${rel(file)}:${n} Import aus src/content im Client – Inhalte nur über course() bzw. course/find.ts (Regel 1; „import type“ ist erlaubt)`);
    lines.forEach((line, i) => {
      const at = `${rel(file)}:${i + 1}`;
      if (/console\.(log|debug)\(/.test(line)) problems.push(`${at} console.log im Quellcode (Logs ohne Nutzerinhalte über process.stderr)`);
      if (/:\s*any\b|as any\b|<any>/.test(line)) problems.push(`${at} expliziter any-Typ`);
      if (/@ts-ignore|@ts-nocheck/.test(line)) problems.push(`${at} @ts-ignore/@ts-nocheck`);
      if (isClient) {
        if (/dangerouslySetInnerHTML|\.innerHTML\s*=/.test(line)) problems.push(`${at} HTML-Injektion im Client (NFR-01)`);
        if (/process\.env/.test(line)) problems.push(`${at} process.env im Client – Konfiguration gehört auf den Server (TECH-03)`);
        if (/fetch\(\s*['"`]https?:/.test(line)) problems.push(`${at} direkter Aufruf externer Dienste aus dem Browser`);
        if (/sk-ant-/.test(line)) problems.push(`${at} möglicher API-Schlüssel im Client`);
        // 0.31.0: the person's own key is read in one place and only goes to the provider adapter
        if (/aiKeySettings\(/.test(line) && !KEY_FILES.includes(unix(file))) problems.push(`${at} Zugriff auf den eigenen KI-Schlüssel außerhalb der dafür vorgesehenen Dateien`);
        // … and its place in the storage is named in one file only (no direct localStorage.getItem('norsk.ki') elsewhere)
        if (/['"`]norsk\.ki(?:\.verbrauch)?['"`]/.test(line) && unix(file) !== KEY_STORE_FILE) problems.push(`${at} Speicherort des eigenen KI-Schlüssels außerhalb von ai-settings.ts`);
        // Effects with an expression body return the value as cleanup function (e.g. a Promise from scrollIntoView → blank page)
        if (/use(Layout)?Effect\(\(\) => (?!\{|onVoicesChanged\()/.test(line)) problems.push(`${at} useEffect mit Ausdruckskörper – Blockkörper { … } verwenden`);
        const broken = brokenBracketClass(line);
        if (broken) problems.push(`${at} Tailwind-Klammerwert mit „(“ oder „,“ (${broken}) erzeugt kein CSS – einfache CSS-Klasse in styles.css verwenden (Regel 11)`);
      }
      if (/sk-ant-[A-Za-z0-9]/.test(line) || REAL_KEYS.some((k) => k.test(line))) problems.push(`${at} möglicher API-Schlüssel im Quellcode`);
    });
  }

  // Scripts and tests: no real key of a provider either (they are not part of the app, but of the public repository)
  for (const file of [...walk(path.join(root, 'scripts')), ...walk(path.join(root, 'tests'))]) {
    fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      if (REAL_KEYS.some((k) => k.test(line))) problems.push(`${rel(file)}:${i + 1} möglicher API-Schlüssel in Skripten/Tests`);
    });
  }

  // No dead navigation items: every menu entry has a route (UX-02)
  const layout = fs.readFileSync(path.join(root, 'src/client/components/Layout.tsx'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'src/client/App.tsx'), 'utf8');
  for (const m of layout.matchAll(/\{ to: '([^']+)'/g)) {
    if (!app.includes(`['${m[1]}',`)) problems.push(`Navigation: Route ${m[1]} fehlt in App.tsx`);
  }

  // .env must not be versioned
  const gitignore = fs.existsSync(path.join(root, '.gitignore')) ? fs.readFileSync(path.join(root, '.gitignore'), 'utf8') : '';
  if (!/^\.env$/m.test(gitignore)) problems.push('.gitignore schließt .env nicht aus');

  if (problems.length) {
    process.stderr.write(`Lint: ${problems.length} Problem(e)\n- ${problems.join('\n- ')}\n`);
    process.exit(1);
  }
  process.stdout.write(`Lint ok (${srcFiles.length} Dateien geprüft)\n`);
}

/** Same file? Compared by its real path and without regard to case on Windows (drive letter, junction) – otherwise `npm run lint` could end without checking anything. */
function sameFile(a: string, b: string): boolean {
  const real = (f: string): string => {
    try {
      return fs.realpathSync.native(f);
    } catch {
      return path.resolve(f);
    }
  };
  const norm = (f: string): string => (process.platform === 'win32' ? real(f).toLowerCase() : real(f));
  return norm(a) === norm(b);
}

if (process.argv[1] && sameFile(process.argv[1], fileURLToPath(import.meta.url))) run();
