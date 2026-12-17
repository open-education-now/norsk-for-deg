/**
 * Generates the phone app icons (0.16.0) from the logo (mountain and castle by the same water – one app, two languages) as PNG:
 *  public/app-icons/apple-touch-icon.png (180, iPhone – no border, iOS rounds the corners itself)
 *  public/app-icons/icon-192.png, icon-512.png (Android/Chrome)
 *  public/app-icons/icon-maskable-512.png (Android, with safe margin for round/rounded masks)
 * Run once or after a logo change: npx tsx scripts/app-icons.ts (uses the Playwright Chromium).
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'public/app-icons');
fs.mkdirSync(out, { recursive: true });

/** Logo on a 64-unit grid; `pad` = share of safe margin per side (maskable) */
const svg = (pad: number): string => {
  const s = 64 * (1 - 2 * pad);
  const o = 64 * pad;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#24365C"/>
  <g transform="translate(${o} ${o}) scale(${s / 64})">
    <path d="M2 44 L15 22 L22 33 L26 27 L38 44 Z" fill="#9DB6A6"/>
    <path d="M12.2 26.7 L15 22 L17.8 26.5 L16.3 25.8 L15 27.2 L13.6 25.8 Z" fill="#FFFFFF"/>
    <path d="M30 44 Q44 29 62 40 V44 Z" fill="#8FA6CE"/>
    <path d="M40 35 V21 H42.2 V23.4 H44.4 V21 H46.6 V23.4 H48.8 V21 H51 V25 H53 V22 L56 15.5 L59 22 V38 Q49 32 40 35 Z" fill="#F4F0E6"/>
    <path d="M52.4 22.6 L56 14.5 L59.6 22.6 Z" fill="#C9502F"/>
    <path d="M43.5 33.8 V30.4 Q45.5 27.6 47.5 30.4 V33 Z" fill="#24365C"/>
    <circle cx="31" cy="15" r="5" fill="#E5B84B"/>
    <path d="M4 49 Q12 45.5 20 49 T36 49 T52 49 T62 48.4 M10 55 Q18 51.5 26 55 T42 55 T56 55" stroke="#F4F0E6" stroke-width="2.4" stroke-linecap="round" fill="none"/>
  </g>
</svg>`;
};

const icons: { file: string; size: number; pad: number }[] = [
  { file: 'apple-touch-icon.png', size: 180, pad: 0.08 },
  { file: 'icon-192.png', size: 192, pad: 0.08 },
  { file: 'icon-512.png', size: 512, pad: 0.08 },
  { file: 'icon-maskable-512.png', size: 512, pad: 0.18 },
];

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const i of icons) {
    await page.setViewportSize({ width: i.size, height: i.size });
    await page.setContent(`<html><body style="margin:0">${svg(i.pad).replace('<svg ', `<svg width="${i.size}" height="${i.size}" `)}</body></html>`);
    await page.screenshot({ path: path.join(out, i.file), clip: { x: 0, y: 0, width: i.size, height: i.size } });
    console.log(`${i.file} (${i.size}×${i.size})`);
  }
  fs.writeFileSync(path.join(out, 'icon.svg'), svg(0.08));
  fs.writeFileSync(path.join(root, 'public/favicon.svg'), svg(0.04).replace('width="64" height="64" fill', 'width="64" height="64" rx="14" fill'));
} finally {
  await browser.close();
}
