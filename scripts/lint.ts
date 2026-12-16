/**
 * Project-specific lint rules (in addition to the strict TypeScript type check).
 * Reason: typescript-eslint could not be installed offline; these rules
 * check the security- and requirement-relevant points specifically.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const problems: string[] = [];

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(e.name) ? [p] : [];
  });
}

/** Files that may read the AI key entered by the person (phone app). */
const KEY_FILES = ['ai-settings.ts', 'ai.ts', 'backend.ts', 'main-local.tsx', 'AiSection.tsx'];
const rel = (f: string): string => path.relative(root, f);
const srcFiles = walk(path.join(root, 'src'));

for (const file of srcFiles) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split('\n');
  const isClient = file.includes(`${path.sep}client${path.sep}`);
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
      if (/aiKeySettings\(/.test(line) && !KEY_FILES.some((f) => file.endsWith(f))) problems.push(`${at} Zugriff auf den eigenen KI-Schlüssel außerhalb der dafür vorgesehenen Dateien`);
      // Effects with an expression body return the value as cleanup function (e.g. a Promise from scrollIntoView → blank page)
      if (/use(Layout)?Effect\(\(\) => (?!\{|onVoicesChanged\()/.test(line)) problems.push(`${at} useEffect mit Ausdruckskörper – Blockkörper { … } verwenden`);
    }
    if (/sk-ant-[A-Za-z0-9]/.test(line)) problems.push(`${at} möglicher API-Schlüssel im Quellcode`);
  });
}

// No dead navigation items: every menu entry has a route (UX-02)
const layout = fs.readFileSync(path.join(root, 'src/client/components/Layout.tsx'), 'utf8');
const app = fs.readFileSync(path.join(root, 'src/client/App.tsx'), 'utf8');
for (const m of layout.matchAll(/\{ to: '([^']+)'/g)) {
  if (!app.includes(`['${m[1]}',`)) problems.push(`Navigation: Route ${m[1]} fehlt in App.tsx`);
}

// .env must not be versioned, .env.example must exist
const gitignore = fs.existsSync(path.join(root, '.gitignore')) ? fs.readFileSync(path.join(root, '.gitignore'), 'utf8') : '';
if (!/^\.env$/m.test(gitignore)) problems.push('.gitignore schließt .env nicht aus');
if (!fs.existsSync(path.join(root, '.env.example'))) problems.push('.env.example fehlt');
else if (/ANTHROPIC_API_KEY=\S+/.test(fs.readFileSync(path.join(root, '.env.example'), 'utf8'))) problems.push('.env.example enthält einen Schlüsselwert');

if (problems.length) {
  process.stderr.write(`Lint: ${problems.length} Problem(e)\n- ${problems.join('\n- ')}\n`);
  process.exit(1);
}
process.stdout.write(`Lint ok (${srcFiles.length} Dateien geprüft)\n`);
