/**
 * Translates the Norwegian solution sentences of the exercises into German (0.15.4) and writes
 * src/content/solution-translations.ts. Machine translation (local model), not checked by a native speaker.
 * Resumable; existing entries are kept.
 *   npx tsx scripts/loesungen-uebersetzen.ts [--model gemma4:12b]
 */
import { existsSync, writeFileSync } from 'node:fs';
import { loadContent } from '../src/content/index.ts';
import { solutionNorwegian, solutionText } from '../src/domain/solution-text.ts';
import { isNorwegianSegment } from './norwegian-text.ts';

const args = process.argv.slice(2);
const MODEL = args.includes('--model') ? args[args.indexOf('--model') + 1]! : 'gemma4:12b';
const OUT = 'src/content/solution-translations.ts';
const BATCH = 15;

const c = loadContent();
const wanted = new Set<string>();
for (const ex of c.exercises) {
  const no = solutionNorwegian(ex)?.trim();
  if (!no || no.includes('\n')) continue; // Listening dialogues: the translation comes from the dialogue lines
  if (solutionText(ex, () => undefined)?.de) continue; // has its own translation in the content (translation, dictation, speaking)
  if (ex.type === 'multiple_choice' && !isNorwegianSegment(no)) continue; // German answer option
  wanted.add(no);
}

const done: Record<string, string> = {};
if (existsSync(OUT)) Object.assign(done, ((await import(`../${OUT}`)) as { SOLUTION_DE: Record<string, string> }).SOLUTION_DE);
const todo = [...wanted].filter((s) => done[s] === undefined);
console.log(`${wanted.size} Lösungssätze, ${todo.length} offen (Modell ${MODEL})`);

const SYSTEM = `Du übersetzt kurze norwegische Sätze (Bokmål) aus einem Sprachkurs ins Deutsche.
Regeln: natürliches, einfaches Deutsch; Anrede immer „du“; Namen unverändert („Maxim“ ist die lernende Person).
Übersetze den ganzen Satz sinngemäß, keine Erklärungen.
Antworte mit JSON: {"items": [{"i": <index>, "de": "<Übersetzung>"}]} – ein Eintrag je Satz, gleiche Reihenfolge.`;

async function batch(items: string[]): Promise<(string | null)[]> {
  const res = await fetch('http://127.0.0.1:11434/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.1,
      max_tokens: 3000,
      reasoning_effort: 'none',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: JSON.stringify({ items: items.map((no, i) => ({ i, no })) }) },
      ],
    }),
  });
  const raw = ((await res.json()) as { choices?: { message?: { content?: string } }[] }).choices?.[0]?.message?.content ?? '';
  try {
    const parsed = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)) as { items?: { i: number; de: string }[] };
    return items.map((no, i) => {
      const de = parsed.items?.find((x) => x.i === i)?.de?.trim();
      // no empty/identical answer, no Norwegian left (æ/ø/å only in names)
      if (!de || de === no || /\b(jeg|ikke|og|hun|vi|dere)\b/.test(de)) return null;
      return de;
    });
  } catch {
    return items.map(() => null);
  }
}

function write(): void {
  const keys = Object.keys(done).sort((a, b) => a.localeCompare(b, 'nb'));
  writeFileSync(
    OUT,
    `/**\n * Deutsche Übersetzung der norwegischen Lösungssätze (Lücken gefüllt, Satzbau, Fehler korrigiert, Antworten).\n * MASCHINELL ÜBERSETZT mit ${MODEL} über scripts/loesungen-uebersetzen.ts – nicht muttersprachlich geprüft.\n * Angezeigt nach jeder Antwort unter „Ganzer Satz“ (domain/solution-text.ts).\n */\nexport const SOLUTION_DE: Record<string, string> = {\n${keys.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(done[k])},`).join('\n')}\n};\n`,
    'utf8',
  );
}

let ok = 0;
for (let i = 0; i < todo.length; i += BATCH) {
  const items = todo.slice(i, i + BATCH);
  const out = await batch(items);
  for (let k = 0; k < items.length; k++) if (out[k] === null) out[k] = (await batch([items[k]!]))[0] ?? null;
  items.forEach((no, k) => {
    if (out[k]) {
      done[no] = out[k]!;
      ok++;
    }
  });
  write();
  console.log(`${Math.min(i + BATCH, todo.length)}/${todo.length} · übersetzt ${ok}`);
}
write();
console.log(`Fertig: ${ok} neu, ${Object.keys(done).length} insgesamt. Datei: ${OUT}`);
