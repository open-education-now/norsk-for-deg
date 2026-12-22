/**
 * Voices of ElevenLabs to choose from: tools/stimmen-<no|de>.html plays the free samples of the voice library (native voices of the language, usual
 * price only). Costs no characters. The choice goes into scripts/eleven-voices.json.
 *
 *   npx tsx scripts/eleven-stimmen.ts no|de
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lang = process.argv[2];
if (lang !== 'de' && lang !== 'no') throw new Error('Aufruf: npx tsx scripts/eleven-stimmen.ts no|de');
const key = /^ELEVENLABS_API_KEY[ \t]*=[ \t]*["']?([^\s"'#]+)/m.exec(fs.readFileSync(path.join(root, '.env'), 'utf8'))?.[1];
if (!key) throw new Error('In der Datei .env fehlt ELEVENLABS_API_KEY (siehe docs/VERTONUNG.md).');

interface Voice {
  voice_id: string;
  name: string;
  accent?: string;
  age?: string;
  descriptive?: string;
  description?: string | null;
  preview_url?: string | null;
  rate?: number | null;
  notice_period?: number | null;
}
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const load = async (gender: string): Promise<Voice[]> => {
  const q = new URLSearchParams({ language: lang, gender, page_size: '40', sort: 'usage_character_count_1y', include_custom_rates: 'false' });
  const res = await fetch(`https://api.elevenlabs.io/v1/shared-voices?${q}`, { headers: { 'xi-api-key': key } });
  if (!res.ok) throw new Error(`ElevenLabs antwortet mit ${res.status}.`);
  return ((await res.json()) as { voices: Voice[] }).voices.filter((v) => v.preview_url?.startsWith('https://') && (v.rate ?? 1) <= 1);
};
const row = (v: Voice, i: number, g: string): string =>
  `<li><b>${g}${i + 1} · ${esc(v.name)}</b> <small>${esc([v.accent, v.age, v.descriptive].filter(Boolean).join(', '))}${v.notice_period ? `, ${v.notice_period} Tage Kündigungsfrist` : ''}</small><br><audio controls preload="none" src="${esc(v.preview_url)}"></audio><p>${esc(v.description)}</p><code>${esc(v.voice_id)}</code></li>`;
const [women, men] = await Promise.all([load('female'), load('male')]);
const out = path.join(root, 'tools', `stimmen-${lang}.html`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(
  out,
  `<!doctype html><html lang="de"><meta charset="utf-8"><title>Stimmen ${lang}</title><style>body{font:16px/1.5 system-ui;max-width:70rem;margin:2rem auto;padding:0 1rem}div{display:grid;grid-template-columns:repeat(auto-fit,minmax(20rem,1fr));gap:2rem}ol{list-style:none;padding:0}li{border:1px solid #ccc;border-radius:12px;padding:1rem;margin:0 0 1rem}p{margin:.5rem 0;font-size:.9rem}code{font-size:.75rem;color:#555}</style><h1>${lang === 'no' ? 'Norwegische' : 'Deutsche'} Stimmen</h1><p>Wähle drei Frauen und drei Männer, zum Beispiel „F1, F4, F7, M2, M3, M9“. Die erste Frau liest auch alle einzelnen Wörter und Sätze.</p><div><section><h2>Frauen</h2><ol>${women.map((v, i) => row(v, i, 'F')).join('')}</ol></section><section><h2>Männer</h2><ol>${men.map((v, i) => row(v, i, 'M')).join('')}</ol></section></div></html>`,
);
console.log(`${women.length} Frauen- und ${men.length} Männerstimmen: ${out}`);
