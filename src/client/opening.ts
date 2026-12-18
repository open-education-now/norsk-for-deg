/**
 * Opening of „Vennskap“ (1.4.0): plays every time the app is opened, before any course is known. Fjord and castle glide together and
 * become the app icon, „Hei!“ and „Hallo!“ greet each other, then the name in both languages. Plain DOM and CSS (styles.css, „opening“),
 * so that it starts at once while the app loads underneath.
 * - a tap or a key skips it; „reduce motion“ (system or app setting) switches it off
 * - not after a restart the app makes itself (course chosen or switched, privacy notice) – lib/start-choice.ts
 * The animation of the chosen course (components/Splash.tsx) comes after the choice.
 */
import { isNightTime } from './lib/night.ts';

/** Length until the picture fades out, then the fade itself (the same in styles.css). */
export const OPENING_MS = 4000;
const FADE_MS = 400;

type Attrs = Record<string, string | number>;
function add<T extends Element>(e: T, attrs: Attrs, children: (Node | string)[]): T {
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  e.append(...children);
  return e;
}
const el = (tag: string, attrs: Attrs = {}, ...children: (Node | string)[]): HTMLElement => add(document.createElement(tag), attrs, children);
const svg = (tag: string, attrs: Attrs = {}, ...children: Node[]): SVGElement => add(document.createElementNS('http://www.w3.org/2000/svg', tag), attrs, children);
const path = (d: string, fill: string): SVGElement => svg('path', { d, fill });

const flag = (id: 'no' | 'de'): SVGElement =>
  id === 'de'
    ? svg('svg', { viewBox: '0 0 5 3' }, path('M0 0h5v1H0z', '#111'), path('M0 1h5v1H0z', '#D00'), path('M0 2h5v1H0z', '#FFCE00'))
    : svg('svg', { viewBox: '0 0 22 16' }, path('M0 0h22v16H0z', '#BA0C2F'), path('M6 0h4v16H6zM0 6h22v4H0z', '#fff'), path('M7 0h2v16H7zM0 7h22v2H0z', '#00205B'));

/** App icon (public/app-icons/icon.svg) in layers that move on their own. */
const icon = (): SVGElement =>
  svg(
    'svg',
    { viewBox: '0 0 64 64', class: 'opening-icon' },
    svg('defs', {}, svg('clipPath', { id: 'opening-tile' }, svg('rect', { width: 64, height: 64, rx: 15 }))),
    svg(
      'g',
      { 'clip-path': 'url(#opening-tile)' },
      svg('rect', { width: 64, height: 64, fill: '#24365C' }),
      svg(
        'g',
        { transform: 'translate(5.12 5.12) scale(0.84)' },
        svg('circle', { class: 'opening-sun', cx: 31, cy: 15, r: 5, fill: '#E5B84B' }),
        svg('g', { class: 'opening-fjord' }, path('M2 44 L15 22 L22 33 L26 27 L38 44 Z', '#9DB6A6'), path('M12.2 26.7 L15 22 L17.8 26.5 L16.3 25.8 L15 27.2 L13.6 25.8 Z', '#fff')),
        svg(
          'g',
          { class: 'opening-castle' },
          path('M30 44 Q44 29 62 40 V44 Z', '#8FA6CE'),
          path('M40 35 V21 H42.2 V23.4 H44.4 V21 H46.6 V23.4 H48.8 V21 H51 V25 H53 V22 L56 15.5 L59 22 V38 Q49 32 40 35 Z', '#F4F0E6'),
          path('M52.4 22.6 L56 14.5 L59.6 22.6 Z', '#C9502F'),
          path('M43.5 33.8 V30.4 Q45.5 27.6 47.5 30.4 V33 Z', '#24365C'),
        ),
        // the water hides the sun before it rises
        svg('rect', { x: -8, y: 44, width: 80, height: 30, fill: '#24365C' }),
        svg(
          'g',
          { stroke: '#F4F0E6', 'stroke-width': 2.4, 'stroke-linecap': 'round', fill: 'none' },
          svg('path', { class: 'opening-wave', pathLength: 1, d: 'M4 49 Q12 45.5 20 49 T36 49 T52 49 T62 48.4' }),
          svg('path', { class: 'opening-wave opening-wave-2', pathLength: 1, d: 'M10 55 Q18 51.5 26 55 T42 55 T56 55' }),
        ),
      ),
    ),
  );

const reduced = (): boolean => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
  try {
    return window.localStorage.getItem('norsk.reducedMotion') === '1'; // REDUCED_MOTION_KEY in components/Splash.tsx (needs a course)
  } catch {
    return false;
  }
};

export function playOpening(): void {
  if (reduced()) return;
  const box = document.createElement('div');
  box.className = `opening ${isNightTime() ? 'opening-night' : 'opening-day'}`;
  box.setAttribute('aria-hidden', 'true');
  box.dataset.testid = 'opening';
  box.append(
    el(
      'div',
      { class: 'opening-stage' },
      el('div', { class: 'opening-top' }, icon(), el('span', { class: 'opening-hello opening-hei', lang: 'nb' }, flag('no'), 'Hei!'), el('span', { class: 'opening-hello opening-hallo', lang: 'de' }, flag('de'), 'Hallo!')),
      el('div', { class: 'opening-name' }, ...[...'Vennskap'].map((ch, i) => el('span', { style: `--i:${i}` }, ch))),
      el('div', { class: 'opening-lines' }, el('span', { class: 'opening-de', lang: 'de' }, 'Freundschaft'), el('span', { class: 'opening-en', lang: 'en' }, 'Learn together')),
    ),
  );
  let over = false;
  const close = (): void => {
    if (over) return;
    over = true;
    window.removeEventListener('keydown', close);
    box.classList.add('opening-out');
    window.setTimeout(() => box.remove(), FADE_MS);
  };
  box.addEventListener('click', close);
  window.addEventListener('keydown', close);
  window.setTimeout(close, OPENING_MS);
  document.body.append(box);
}
