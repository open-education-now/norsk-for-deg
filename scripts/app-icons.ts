/**
 * Generates the phone app icons (0.16.0) from the logo (mountain + sun) as PNG:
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
  <rect width="64" height="64" fill="#283B34"/>
  <g transform="translate(${o} ${o}) scale(${s / 64})">
    <path d="M10 48 L26 22 L35 36 L41 28 L54 48 Z" fill="#DCE4DA"/>
    <path d="M22.5 27.7 L26 22 L29.6 27.6 L27.6 26.6 L26 28.3 L24.3 26.6 Z" fill="#FFFFFF"/>
    <circle cx="46" cy="17" r="5.5" fill="#C9A789"/>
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
} finally {
  await browser.close();
}
