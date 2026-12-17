/**
 * Learning animation (0.31.0):
 * - `LearningTrail`: progress of the session as a hike to the cabin – with every solved step the figure walks on (in winter
 *   on skis). Replaces the plain bar, but stays a progress bar for screen readers.
 * - `Sparks`: short burst after a correct answer.
 * - `Arrival`: the cabin at the end of the session with flag and northern lights or sun.
 * All movement is CSS (styles.css, „trail-…“, „sparks“, „arrival-…“) and stops with „reduce motion“.
 */
import { useId } from 'react';
import { useScene } from '../lib/scene.ts';
import { course } from '../../course/current.ts';
import { Landscape } from './Landscape.tsx';
import { Castle, Dachshund } from './RhineScene.tsx';

/** Height of the path at the position x (0–1): a few hills, uphill to the cabin. */
export function trailHeight(x: number): number {
  return 40 - 16 * x - 5 * Math.sin(x * Math.PI * 3.2) * (1 - x * 0.6);
}
const W = 600;
const START = 16;
const END = 548;
const at = (v: number): { x: number; y: number } => ({ x: START + (END - START) * v, y: trailHeight(v) });
const path = (to: number): string => {
  const n = 48;
  return Array.from({ length: n + 1 }, (_, i) => at((i / n) * to))
    .map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
};

function Hiker({ skis, hat }: { skis: boolean; hat: string }) {
  return (
    <g className="trail-hiker">
      {skis ? <path d="M-12 1 H11 Q14 1 15 -2" stroke="#A23B2E" strokeWidth="2" fill="none" strokeLinecap="round" /> : null}
      <path d="M-7 -13 L-9 0 M8 -14 L11 0" stroke="#7D5A3C" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M0 -9 L-4 0 M0 -9 L4 0" stroke="#34443D" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M0 -19 V-9" stroke="#A23B2E" strokeWidth="7" strokeLinecap="round" />
      <rect x="-8" y="-20" width="5" height="9" rx="2" fill="#4A6858" />
      <path d="M1 -17 L7 -13" stroke="#A23B2E" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="0.5" cy="-26" r="4.4" fill="#F0C9A8" />
      <path d="M-4.4 -27 Q0.5 -34 5.4 -27 Z" fill={hat} />
      <circle cx="0.5" cy="-32" r="1.7" fill="#FDFCFA" />
    </g>
  );
}

export function LearningTrail({ value, label }: { value: number; label: string }) {
  const { season } = useScene();
  const id = useId().replace(/[^a-z0-9]/gi, '');
  const v = Math.max(0, Math.min(1, value));
  const pos = at(v);
  const de = course().id === 'de';
  const snowy = season === 'winter' || season === 'christmas';
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} className="trail" data-testid="learning-trail">
      <svg viewBox={`0 -12 ${W} 66`} aria-hidden focusable="false">
        <defs>
          <clipPath id={`${id}done`}>
            {/* the walked part grows with the figure */}
            <rect x="0" y="-12" height="70" className="trail-done" style={{ width: `${pos.x}px` }} />
          </clipPath>
        </defs>
        <path d={`${path(1)} L${W} ${trailHeight(1)} V54 H0 V${trailHeight(0)} Z`} className={snowy ? 'trail-ground is-snow' : 'trail-ground'} />
        <path d={path(1)} className="trail-open" />
        <path d={path(1)} className="trail-walked" clipPath={`url(#${id}done)`} />
        {/* destination: cabin with pennant or castle */}
        {de ? <Castle x={END + 4} y={trailHeight(1) + 1} scale={0.5} lit={v >= 1} color="#D9CCB4" roof="#A6452F" /> : (
        <g transform={`translate(${END + 4} ${trailHeight(1) + 1})`}>
          <rect x="6" y="-16" width="28" height="16" fill="#A23B2E" />
          <path d="M2 -15 L20 -28 L38 -15 Z" fill={snowy ? '#F7FAFC' : '#3B4643'} stroke="#3B4643" strokeWidth="1" />
          <rect x="11" y="-12" width="7" height="6" fill={v >= 1 ? '#FFD98A' : '#E9EEF0'} />
          <rect x="23" y="-12" width="6" height="12" fill="#FDFCFA" />
        </g>
        )}
        <g className="trail-figure" style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}>
          {de ? <Dachshund scale={0.86} className="trail-hiker" collar={season === 'christmas' ? '#2F8A57' : '#C9302C'} /> : <Hiker skis={snowy} hat={season === 'christmas' ? '#B3261E' : '#27407A'} />}
        </g>
      </svg>
    </div>
  );
}

const SPARKS = Array.from({ length: 12 }, (_, i) => ({ angle: (i / 12) * 360 + (i % 2) * 11, far: 2.6 + (i % 3) * 0.8, color: (course().id === 'de' ? ['#34508F', '#E5B84B', '#B5462F', '#7FA3D8'] : ['#4A6858', '#C9A789', '#A23B2E', '#7BA0B4'])[i % 4] as string }));

/** Short burst next to the check mark; plays once when it appears. */
export function Sparks() {
  return (
    <span className="sparks" aria-hidden data-testid="sparks">
      {SPARKS.map((s, i) => (
        <i key={i} style={{ background: s.color, ['--a' as string]: `${s.angle}deg`, ['--far' as string]: `${s.far}rem` }} />
      ))}
    </span>
  );
}

const CONFETTI = Array.from({ length: 26 }, (_, i) => ({ left: `${(i * 37) % 100}%`, delay: `${(i % 9) * 0.16}s`, time: `${2.4 + (i % 5) * 0.35}s`, color: (course().id === 'de' ? ['#1D1D1B', '#CF2B1E', '#F2C230', '#34508F'] : ['#BA2B2B', '#FDFCFA', '#27407A', '#E0B04A'])[i % 4] as string }));

/** Picture at the end of a session: arrived at the cabin, with confetti in the colours of the flag. */
export function Arrival() {
  const scene = useScene();
  return (
    <div className="arrival" aria-hidden data-testid="arrival">
      <Landscape scene={scene} />
      {CONFETTI.map((c, i) => (
        <i key={i} className="arrival-confetti" style={{ left: c.left, background: c.color, animationDelay: c.delay, animationDuration: c.time }} />
      ))}
    </div>
  );
}
