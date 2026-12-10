/**
 * Review list of the English translation: docs/uebersetzung-pruefung.csv (Excel, semicolon, UTF-8).
 * Per row: area, location, German, English, status and an empty column „Korrektur“ (correction).
 *   npm run uebersetzung:pruefen
 */
import fs from 'node:fs';
import path from 'node:path';
import { learningTexts } from './lerntexte.ts';
import { EN_LEARNING } from '../src/client/i18n/en-learning.ts';
import { EN_FIXES } from '../src/client/i18n/en-korrekturen.ts';

const root = path.resolve(import.meta.dirname, '..');
const cell = (s: string): string => `"${s.replace(/"/g, '""')}"`;
const rows: string[][] = [['Nr', 'Bereich', 'Fundstelle', 'Deutsch', 'Englisch', 'Status', 'Korrektur (Englisch)', 'Anmerkung']];
let n = 0;
const stats = { maschinell: 0, korrigiert: 0, fehlt: 0 };
for (const t of learningTexts()) {
  const fix = EN_FIXES[t.text];
  const en = fix ?? EN_LEARNING[t.text] ?? '';
  const status = fix ? 'von dir korrigiert' : en ? 'maschinell' : 'fehlt – bleibt Deutsch';
  if (fix) stats.korrigiert++;
  else if (en) stats.maschinell++;
  else stats.fehlt++;
  rows.push([String(++n), t.area, t.where + (t.count > 1 ? ` (+${t.count - 1} weitere)` : ''), t.text, en, status, '', '']);
}
const out = path.join(root, 'docs/uebersetzung-pruefung.csv');
fs.writeFileSync(out, `﻿${rows.map((r) => r.map(cell).join(';')).join('\r\n')}\r\n`, 'utf8');
console.log(`${n} Texte: ${stats.maschinell} maschinell, ${stats.korrigiert} korrigiert, ${stats.fehlt} fehlen. Datei: ${path.relative(root, out)}`);
