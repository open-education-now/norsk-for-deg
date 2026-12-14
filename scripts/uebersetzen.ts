/**
 * Translates the German explanation texts of the learning content into English (0.15.0, request „English everywhere“)
 * with the local language model (Ollama) and writes `src/client/i18n/en-learning.ts`.
 *
 *   npx tsx scripts/uebersetzen.ts [--model gemma3:12b] [--limit 200]
 *
 * - Resumable: existing translations are kept, only missing ones are translated.
 * - Norwegian stays unchanged: passages in „…“ must appear verbatim in the translation,
 *   otherwise the entry is discarded (stays German).
 * - Machine-translated, not checked by a native speaker – noted in the file header.
 */
import { GRAMMAR_EN } from '../src/content/grammar-more.ts';
import '../src/content/grammar-new.ts';
import '../src/content/solution-translations-more.ts';
import { LEXICON_EN } from '../src/content/lexicon.ts';
import { existsSync, writeFileSync } from 'node:fs';
import { learningTexts } from './lerntexte.ts';
import { EN_FIXES } from '../src/client/i18n/en-korrekturen.ts';
import { EN } from '../src/client/i18n/en.ts';
import { EN_CONTENT } from '../src/client/i18n/en-content.ts';
import { germanLeftover, isNorwegianSegment, quotedSegments } from './norwegian-text.ts';

const args = process.argv.slice(2);
const flag = (name: string, def: string): string => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1]! : def;
};
const MODEL = flag('--model', 'gemma3:12b');
const LIMIT = Number(flag('--limit', '100000'));
const OUT = 'src/client/i18n/en-learning.ts';
const BATCH = 12;

// ── collect German texts (locations: scripts/lerntexte.ts) ──
const de = new Set(learningTexts().map((x) => x.text));

// ── existing translations ──
const done: Record<string, string> = {};
if (existsSync(OUT)) {
  const mod = (await import(`../${OUT}`)) as { EN_LEARNING: Record<string, string> };
  Object.assign(done, mod.EN_LEARNING);
}
// Texts already translated as interface text (e.g. heading „Antworten“) are taken over directly
for (const s of de) {
  const ui = EN[s] ?? EN_CONTENT[s];
  if (done[s] === undefined && ui !== undefined) done[s] = ui;
}
// Re-translate older translations that left German example sentences in „…“ unchanged (0.15.2)
// The target audience does not speak German: regenerate translations with German leftovers
// --redo-german: also regenerate translations with „German“ comparisons (used once for 0.15.2)
const REDO_GERMAN = args.includes('--redo-german');
// Keep only entries that belong to German content texts (never replace purely Norwegian texts)
for (const k of Object.keys(done)) if (!de.has(k)) delete done[k];
for (const [k, v] of Object.entries(done)) if (germanLeftover(k, v) ||(REDO_GERMAN && /\bGerman\b/.test(v))) delete done[k];
// Never machine-translate texts corrected by hand (en-korrekturen.ts)
// 0.27.0: the basic dictionary and the grammar additions bring their own English
const todo = [...de].filter((s) => done[s] === undefined && EN_FIXES[s] === undefined && GRAMMAR_EN[s] === undefined && LEXICON_EN[s] === undefined).slice(0, LIMIT);
console.log(`${de.size} Texte, ${Object.keys(done).length} schon übersetzt, ${todo.length} offen (Modell ${MODEL})`);

const SYSTEM = `You translate explanations from a Norwegian course into natural, simple English.
The course was written for German speakers. The English version is for people who do NOT speak German.
Rules:
- Translate all German. The result must contain no German at all.
- Norwegian words and sentences stay exactly as they are (Bokmål, keep æ ø å), including Norwegian text in „…“ quotes.
- German text in „…“ quotes (translations, literal meanings, glosses, single words): translate it into English and keep the „ “ quote marks: „Wie hast du es?“ → „How do you have it?“, „ganz gut“ → „quite good“, „Tschüss“ → „bye“.
- Comparisons with German ("like the German „nicht“", "like the German „ä“", "as in German …"): rewrite them for English speakers, e.g. "like English „not“", "similar to the vowel in „bed“". If there is no good English equivalent, describe the sound simply.
- Keep **bold** markers, numbers and punctuation. Labels: "Achtung:" → "Note:", "Merke:" → "Remember:", "Tipp:" → "Tip:".
- Address the learner informally ("you").
- Use English grammar terms (e.g. "accusative", "main clause").
- Fixed terms: Wiederholungen → reviews, Lektion → lesson, Karteikarte → flashcard, Lücke → gap, Übung → exercise.
- "Maxim" is the learner's name: keep it.
Answer with JSON: {"items": [{"i": <index>, "en": "<translation>"}]} – one item per input, same order.`;


async function translateBatch(items: string[]): Promise<(string | null)[]> {
  const res = await fetch('http://127.0.0.1:11434/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.1,
      max_tokens: 4000,
      reasoning_effort: 'none',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: JSON.stringify({ items: items.map((de, i) => ({ i, de })) }) },
      ],
    }),
  });
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const raw = data.choices?.[0]?.message?.content ?? '';
  let parsed: { items?: { i: number; en: string }[] } = {};
  try {
    parsed = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)) as typeof parsed;
  } catch {
    return items.map(() => null);
  }
  return items.map((src, i) => {
    const en = parsed.items?.find((x) => x.i === i)?.en?.trim();
    if (!en || en === src) return null;
    // Norwegian in „…“ must be preserved
    // Norwegian in „…“ must be preserved; German examples in „…“ may (should) be translated
    if (!quotedSegments(src).filter(isNorwegianSegment).every((q) => en.includes(q))) return null;
    if (germanLeftover(src, en)) return null; // German leftovers
    return en;
  });
}

function write(): void {
  const keys = Object.keys(done).sort((a, b) => a.localeCompare(b, 'de'));
  const body = keys.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(done[k])},`).join('\n');
  writeFileSync(
    OUT,
    `/**\n * Englische Fassung der deutschen Erklärtexte in den Lerninhalten (Grammatik, Lektionen, Übungen, Wortschatz).\n * MASCHINELL ÜBERSETZT mit dem lokalen Modell (${MODEL}) über scripts/uebersetzen.ts – nicht muttersprachlich geprüft.\n * Wird bei englischer Oberfläche zentral angewendet (i18n/content.ts). Fehlt ein Eintrag, bleibt der Text Deutsch.\n * Nicht von Hand sortieren; neu erzeugen mit: npx tsx scripts/uebersetzen.ts\n */\nexport const EN_LEARNING: Record<string, string> = {\n${body}\n};\n`,
    'utf8',
  );
}

let ok = 0;
let failed = 0;
const t0 = Date.now();
for (let i = 0; i < todo.length; i += BATCH) {
  const batch = todo.slice(i, i + BATCH);
  let out = await translateBatch(batch);
  // Follow up one by one on what failed in the batch
  for (let k = 0; k < batch.length; k++) {
    if (out[k] === null) out[k] = (await translateBatch([batch[k]!]))[0] ?? null;
  }
  batch.forEach((src, k) => {
    if (out[k]) {
      done[src] = out[k]!;
      ok++;
    } else failed++;
  });
  if ((i / BATCH) % 5 === 0 || i + BATCH >= todo.length) {
    write();
    const rate = (i + batch.length) / ((Date.now() - t0) / 1000);
    console.log(`${i + batch.length}/${todo.length} · ok ${ok} · verworfen ${failed} · ca. ${Math.round((todo.length - i - batch.length) / rate / 60)} Min. übrig`);
  }
}
write();
console.log(`Fertig: ${ok} übersetzt, ${failed} bleiben Deutsch. Datei: ${OUT}`);
