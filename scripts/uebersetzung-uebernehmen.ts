/**
 * Takes over corrections from the review list (docs/uebersetzung-pruefung.csv, column „Korrektur (Englisch)“)
 * into src/client/i18n/en-korrekturen.ts. Corrections take precedence over the machine translation and
 * are never overwritten by scripts/uebersetzen.ts.
 *   npm run uebersetzung:uebernehmen [-- path/to/list.csv]
 * Reads „CSV UTF-8“ and normal Excel CSV (Windows-1252), separator semicolon or comma.
 */
import fs from 'node:fs';
import path from 'node:path';
import { EN_FIXES } from '../src/client/i18n/en-korrekturen.ts';
import { learningTexts } from './lerntexte.ts';

const root = path.resolve(import.meta.dirname, '..');
const file = path.resolve(process.argv[2] ?? path.join(root, 'docs/uebersetzung-pruefung.csv'));
const OUT = path.join(root, 'src/client/i18n/en-korrekturen.ts');

const bytes = fs.readFileSync(file);
let text: string;
try {
  text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
} catch {
  text = new TextDecoder('windows-1252').decode(bytes); // Excel „CSV (Trennzeichen-getrennt)“ (comma/semicolon separated)
}
text = text.replace(/^﻿/, '');

function parseCsv(src: string): string[][] {
  const first = src.split(/\r?\n/, 1)[0] ?? '';
  const sep = (first.match(/;/g) ?? []).length >= (first.match(/,/g) ?? []).length ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]!;
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

const rows = parseCsv(text);
const header = rows[0]?.map((h) => h.trim()) ?? [];
const colDe = header.indexOf('Deutsch');
const colFix = header.findIndex((h) => h.startsWith('Korrektur'));
if (colDe < 0 || colFix < 0) throw new Error('Spalten „Deutsch“ und „Korrektur (Englisch)“ nicht gefunden – bitte die Kopfzeile der Prüfliste nicht ändern.');

const known = new Set(learningTexts().map((t) => t.text));
const fixes: Record<string, string> = { ...EN_FIXES };
let added = 0;
const unknown: string[] = [];
for (const r of rows.slice(1)) {
  const de = r[colDe]?.trim() ?? '';
  const fix = r[colFix]?.trim() ?? '';
  if (!de || !fix) continue;
  if (!known.has(de)) {
    unknown.push(de.slice(0, 60));
    continue;
  }
  if (fixes[de] !== fix) added++;
  fixes[de] = fix;
}
const body = Object.keys(fixes)
  .sort((a, b) => a.localeCompare(b, 'de'))
  .map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(fixes[k])},`)
  .join('\n');
const head = fs.readFileSync(OUT, 'utf8').split('export const EN_FIXES')[0];
fs.writeFileSync(OUT, `${head}export const EN_FIXES: Record<string, string> = {\n${body}${body ? '\n' : ''}};\n`, 'utf8');
console.log(`${added} Korrektur(en) übernommen, insgesamt ${Object.keys(fixes).length}. Datei: ${path.relative(root, OUT)}`);
if (unknown.length) console.log(`Nicht zugeordnet (Spalte „Deutsch“ verändert?): ${unknown.length}\n- ${unknown.slice(0, 10).join('\n- ')}`);
console.log('Danach start.bat neu starten (baut die App neu).');
