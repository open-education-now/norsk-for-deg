/**
 * Picture of the week review for sharing (1.8.0): 1080 × 1350 px (portrait 4:5, fits Instagram and messengers).
 * Drawn on a canvas in the colours of the current course; only numbers from the review, no name and no other data.
 */
import { course } from '../../course/current.ts';
import { locale, t } from '../i18n/index.ts';
import type { WeekReview } from '../../domain/week-review.ts';

const W = 1080;
const H = 1350;

function color(name: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
  return v || fallback;
}

function dayLabel(date: string, opts: Intl.DateTimeFormatOptions): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString(locale(), opts);
}

/** Shortens a text with „…“ until it fits the width. */
function fit(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > width) s = s.slice(0, -1);
  return `${s.trimEnd()}…`;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number): void {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawWeekImage(canvas: HTMLCanvasElement, r: WeekReview): void {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const snow = color('snow', '#F7F6F2');
  const paper = color('paper', '#FDFCFA');
  const accent = color('fjord-strong', '#4A6858');
  const soft = color('sage', '#DCE4DA');
  const text = color('forest', '#283B34');
  const muted = color('forest-soft', '#4B5A54');
  const warm = color('sand', '#C9A789');
  const font = (weight: number, size: number): string => `${weight} ${size}px "Segoe UI", system-ui, -apple-system, sans-serif`;

  ctx.fillStyle = snow;
  ctx.fillRect(0, 0, W, H);

  // Head
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, 300);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = font(600, 40);
  ctx.fillText(course().brand.join(' '), 80, 110);
  ctx.font = font(700, 84);
  ctx.fillText(t('Meine Woche'), 80, 205);
  ctx.font = font(400, 36);
  ctx.fillText(`${dayLabel(r.from, { day: 'numeric', month: 'long' })} – ${dayLabel(r.to, { day: 'numeric', month: 'long' })}`, 80, 262);

  // Four numbers
  const tiles: [string, string][] = [
    [String(r.minutes), t('Minuten gelernt')],
    [String(r.newWords), t('neue Wörter')],
    [String(r.answers), r.answers ? t('Antworten, {0} % richtig', { 0: Math.round((100 * r.correct) / r.answers) }) : t('Antworten')],
    [String(r.streak), r.streak === 1 ? t('Tag Lernserie') : t('Tage Lernserie')],
  ];
  tiles.forEach(([value, label], i) => {
    const x = 80 + (i % 2) * 470;
    const y = 360 + Math.floor(i / 2) * 250;
    ctx.fillStyle = paper;
    roundRect(ctx, x, y, 450, 220, 32);
    ctx.fill();
    ctx.fillStyle = text;
    ctx.font = font(700, 96);
    ctx.fillText(value, x + 40, y + 120);
    ctx.fillStyle = muted;
    ctx.font = font(400, 34);
    ctx.fillText(fit(ctx, label, 370), x + 40, y + 180);
  });

  // Seven days: a light track per day, filled in the accent colour by the minutes
  const top = 880;
  const track = 190;
  const max = Math.max(10, ...r.days.map((d) => d.minutes));
  r.days.forEach((d, i) => {
    const x = 80 + i * 134 + 22;
    ctx.fillStyle = soft;
    roundRect(ctx, x, top, 80, track, 20);
    ctx.fill();
    if (d.active || d.minutes > 0) {
      const h = Math.max(40, (d.minutes / max) * track);
      ctx.fillStyle = accent;
      roundRect(ctx, x, top + track - h, 80, h, 20);
      ctx.fill();
    }
    ctx.fillStyle = muted;
    ctx.font = font(500, 30);
    ctx.textAlign = 'center';
    ctx.fillText(dayLabel(d.date, { weekday: 'short' }).replace('.', ''), x + 40, top + track + 45);
    ctx.textAlign = 'left';
  });

  // Lesson of the week
  ctx.fillStyle = warm;
  ctx.fillRect(80, 1160, 10, 90);
  ctx.fillStyle = muted;
  ctx.font = font(400, 32);
  ctx.fillText(r.topLesson ? t('Lektion der Woche') : t('Lektionen abgeschlossen'), 115, 1195);
  ctx.fillStyle = text;
  ctx.font = font(600, 44);
  ctx.fillText(fit(ctx, r.topLesson ? r.topLesson.title : String(r.lessonsCompleted), W - 200), 115, 1248);

  ctx.fillStyle = muted;
  ctx.font = font(500, 28);
  ctx.textAlign = 'right';
  ctx.fillText('Vennskap', W - 80, H - 40);
  ctx.textAlign = 'left';
}

/** Shares the picture where the device can (phones), otherwise downloads it. Returns what happened. */
export async function shareWeekImage(r: WeekReview): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const canvas = document.createElement('canvas');
  drawWeekImage(canvas, r);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) throw new Error(t('Das Bild konnte nicht erstellt werden.'));
  const name = `${course().storage.prefix}-woche-${r.to}.png`;
  const file = new File([blob], name, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
  if (nav.canShare?.({ files: [file] }) && typeof nav.share === 'function') {
    try {
      await nav.share({ files: [file], title: t('Meine Woche') });
      return 'shared';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'downloaded';
}
