/**
 * Splash animation „Norsk for Deg“:
 * 1. The Norwegian flag and the lettering fade in.
 * 2. A Viking helmet (comic style) drops gently onto the „g“ of „Deg“ and stays there.
 * 3. At the same time a comic figure fades in to the right, walks a few steps, crouches,
 *    takes the helmet from the „g“ and puts it on.
 * Background white or dark depending on the device time (dark from 7 pm to 7 am); always dark in the dark design.
 *    Helmet and figure are drawn in the same three-quarter view (looking left).
 *
 * The figure is moved by code (not with fixed keyframes): the steps follow the
 * distance covered (no sliding feet), get smaller when slowing down, and the arm reaches
 * exactly to the helmet with a two-joint calculation (shoulder/elbow).
 *
 * German course („Deutsch für Dich“): the same scene with a felt hat on the „h“ of „Dich“ and a dachshund.
 *
 * - after choosing a course on the start page or in the menu; opening the app has its own animation (client/opening.ts)
 * - skipped with „reduce animations“ (system setting or app setting)
 * - click or key press skips it; the app loads in the background meanwhile
 */
import { course } from '../../course/current.ts';
import { isNightTime } from '../lib/daytime.ts';
import { isSwitched, startLang } from '../lib/start-choice.ts';
import { Dachshund } from './RhineScene.tsx';
import { useEffect, useRef, useState } from 'react';

export const PRODUCT_NAME = course().product;
/** Remembers the app setting „reduce animations“ for the next start. */
export const REDUCED_MOTION_KEY = 'norsk.reducedMotion';
const FADE_OUT_MS = 500;
/** Start of the comic scene (after the lettering). */
const SCENE_START = 1650;
/** Emergency brake in case something goes wrong. */
const MAX_MS = 12_000;

// ───────────── Drawing style (comic) ─────────────
const OUT = '#1f2a26';
const SW = 3;
const C = {
  skin: '#F2C7A2',
  hair: '#E7B858',
  shirt: '#5F8573',
  shirtFar: '#4C6D5E',
  pants: '#2E4038',
  pantsFar: '#22322B',
  shoe: '#6B4430',
  steel: '#AAB5B7',
  steelShade: '#8D999C',
  bronze: '#C99A5B',
  horn: '#F3E7CC',
  hornFar: '#DCCCA6',
};

/** German course: a felt hat with a feather hangs on the „h“ of „Dich“, checked shirt, a dachshund comes along. */
const DE = course().id === 'de';
if (DE) Object.assign(C, { shirt: '#4F74B8', shirtFar: '#3E5F9C', pants: '#5B4434', pantsFar: '#473528', shoe: '#3A2A20' });
/** Where the hat/helmet hangs: share of the letter width, height above the baseline. */
const HANG = DE ? { x: 0.2, y: 73 } : { x: 0.5, y: 50 };

// ───────────── Geometry (units: 1/100 of the font size, origin = top left corner of the „g“) ─────────────
const THIGH = 36;
const SHIN = 34;
const SOLE = 6;
const UPPER_ARM = 30;
const FOREARM = 28;
const SHOULDER = { x: 0, y: -54 };
const NECK_Y = -60;
const HELMET_ON_HEAD = { x: -1, y: -36 };
const HELMET_GRIP = { x: 20, y: -4 };
const LEG_SWING = 28;
/** Knee bend when grabbing the helmet (degrees per thigh). */
const CROUCH = DE ? 38 : 50;
/** Dark background in the evening/at night (device time) – shared with the radio scene, see lib/daytime.ts. */
export { isNightTime } from '../lib/daytime.ts';
/** Distance the figure walks while fading in (about 3 font sizes). */
const WALK_IN = 300;
const FADE_IN_MS = 450;
const STRIDE = 4 * (THIGH + SHIN) * Math.sin((LEG_SWING * Math.PI) / 180);

interface Pt {
  x: number;
  y: number;
}
const rad = (d: number): number => (d * Math.PI) / 180;
const deg = (r: number): number => (r * 180) / Math.PI;
const rot = (p: Pt, d: number): Pt => {
  const c = Math.cos(rad(d));
  const s = Math.sin(rad(d));
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
};
const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number): number => 1 - (1 - t) ** 3;
const norm180 = (d: number): number => ((((d + 180) % 360) + 360) % 360) - 180;
const between = (t: number, a: number, b: number): number => ease(clamp01((t - a) / (b - a)));

/** Hand position for arm angles (arm points down at 0°, positive = forward/left). */
function armHand(r1: number, r2: number): Pt {
  const e = add(SHOULDER, rot({ x: 0, y: UPPER_ARM }, r1));
  return add(e, rot({ x: 0, y: FOREARM }, r1 + r2));
}
const REST_NEAR = { r1: 6, r2: 14 };
const REST_HAND = armHand(REST_NEAR.r1, REST_NEAR.r2);

/**
 * Two-joint calculation: angles for upper and lower arm so that the hand reaches point p (torso coordinates).
 * elbowUp 0 = elbow forward/down (grabbing), 1 = up/back (lifting, the face stays free);
 * intermediate values pass smoothly through the stretched arm.
 */
function reach(p: Pt, elbowUp = 0): { r1: number; r2: number } {
  const dx = p.x - SHOULDER.x;
  const dy = p.y - SHOULDER.y;
  const d = Math.min(UPPER_ARM + FOREARM - 0.5, Math.max(Math.abs(UPPER_ARM - FOREARM) + 0.5, Math.hypot(dx, dy)));
  const phi = Math.atan2(dy, dx);
  const alpha = Math.acos((UPPER_ARM ** 2 + d ** 2 - FOREARM ** 2) / (2 * UPPER_ARM * d));
  const p1 = phi - alpha * (1 - 2 * elbowUp);
  const elbow = { x: SHOULDER.x + UPPER_ARM * Math.cos(p1), y: SHOULDER.y + UPPER_ARM * Math.sin(p1) };
  const p2 = Math.atan2(p.y - elbow.y, p.x - elbow.x);
  return { r1: deg(p1) - 90, r2: norm180(deg(p2 - p1)) };
}

interface Geo {
  gW: number;
  base: number;
  ground: number;
  standX: number;
  startX: number;
  fadeIn: boolean;
  walkMs: number;
}

function safeGet(store: Storage | undefined, key: string): string | null {
  try {
    return store?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function shouldShow(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  if (safeGet(window.localStorage, REDUCED_MOTION_KEY) === '1') return false;
  // 1.4.0: the animation of the course comes after it was chosen (start page, menu); opening the app has its own one (opening.ts)
  return startLang() !== null || isSwitched();
}

/** Felt hat with cord and feather (origin: bottom edge centre, like the helmet). */
function FeltHat() {
  const stroke = { stroke: OUT, strokeWidth: SW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <>
      <path d="M 14 -14 C 30 -24 42 -40 44 -58 C 30 -52 18 -38 10 -18 Z" fill="#F4EFE3" {...stroke} />
      <path d="M 13 -16 C 24 -28 34 -42 42 -55" fill="none" stroke="#B5462F" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M -20 -6 C -23 -24 -18 -36 -9 -36 C -4 -36 -3 -31 2 -31 C 7 -31 8 -36 13 -35 C 22 -33 24 -20 22 -6 Z" fill="#6F8552" {...stroke} />
      <path d="M -20.5 -13 Q 1 -7 22.5 -13 L 22.5 -5 Q 1 1 -20.5 -5 Z" fill="#3F4F30" {...stroke} strokeWidth={2.4} />
      <path d="M -36 -5 Q 0 8 38 -6 Q 36 4 22 5 Q 0 9 -22 5 Q -35 3 -36 -5 Z" fill="#7E955F" {...stroke} />
      <circle cx={14} cy={-11} r={4} fill="#E5B84B" {...stroke} strokeWidth={2} />
    </>
  );
}

export function Splash() {
  const [phase, setPhase] = useState<'show' | 'out' | 'done'>(() => (shouldShow() ? 'show' : 'done'));
  // Background by device time; in the dark design always dark (a white page would flash, review 2026-12-29)
  const [night] = useState(() => isNightTime() || document.documentElement.classList.contains('dark'));
  const gRef = useRef<HTMLSpanElement>(null);
  const baseRef = useRef<HTMLSpanElement>(null);
  const parts = useRef<Record<string, SVGElement | null>>({});
  const part = (key: string) => (el: SVGElement | null): void => {
    parts.current[key] = el;
  };

  useEffect(() => {
    if (phase === 'done') return;
    const skip = (): void => setPhase((p) => (p === 'show' ? 'out' : p));
    const safety = window.setTimeout(skip, MAX_MS);
    window.addEventListener('keydown', skip, { once: true });

    const set = (key: string, attr: string, value: string | number): void => {
      parts.current[key]?.setAttribute(attr, String(value));
    };
    const measure = (): Geo | null => {
      const g = gRef.current;
      const b = baseRef.current;
      if (!g || !b) return null;
      const gr = g.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      const fontPx = parseFloat(getComputedStyle(g).fontSize) || 36;
      const k = 100 / fontPx;
      const gW = gr.width * k;
      const base = (br.top - gr.top) * k;
      // close to the „g“ so that the figure reaches the lying helmet while crouching
      const standX = gW + 32;
      // The figure fades in briefly to the right of its place (close to the helmet) and walks a few steps
      const startX = standX + WALK_IN;
      const walkMs = Math.min(1800, Math.max(1000, ((startX - standX) / (STRIDE * 1.9)) * 1000));
      return { gW, base, ground: base + 1, standX, startX, fadeIn: true, walkMs };
    };

    /** Draws the scene at time ts (ms since scene start); returns the end (ms since scene start). */
    const render = (ts: number, geo: Geo): number => {
      const { gW, base, ground, standX, startX, fadeIn, walkMs } = geo;
      // Walking: constant speed, then slow down gently
      const u = clamp01(ts / walkMs);
      const v0 = 1 / 0.825;
      const progress = u < 0.65 ? v0 * u : v0 * 0.65 + v0 * (u - 0.65) - (v0 * (u - 0.65) ** 2) / (2 * 0.35);
      const amp = u >= 1 ? 0 : u < 0.65 ? 1 : 1 - (u - 0.65) / 0.35;
      const x = startX + (standX - startX) * progress;
      const phi = (2 * Math.PI * (startX - x)) / STRIDE;
      const sinp = Math.sin(phi);
      const cosp = Math.cos(phi);

      const tA = ts - walkMs; // time since arrival
      const uLook = ease(clamp01(tA / 300));
      const uReach = ease(clamp01((tA - 200) / 450));
      const uLift = ease(clamp01((tA - 650) / 700));
      const uBack = ease(clamp01((tA - 1400) / 400));
      const bounce = Math.sin(Math.PI * clamp01((tA - 1350) / 260));

      let lean = -5 * amp;
      let tilt = 0;
      // Crouch to take the helmet from the „g“; stand up again while lifting
      const crouch = tA > 0 ? CROUCH * uReach * (1 - uLift) : 0;
      if (tA > 0) {
        lean = lerp(lerp(0, -22, uReach), 0, uLift);
        tilt = lerp(-8 * uLook, 0, uLift);
      }
      const hipY = -(SOLE + (THIGH + SHIN) * Math.cos(rad(amp * LEG_SWING * Math.abs(sinp))) * Math.cos(rad(crouch))) + 3 * bounce;

      const torsoToScene = (p: Pt): Pt => add({ x, y: ground + hipY }, rot(p, lean));
      const sceneToTorso = (q: Pt): Pt => rot({ x: q.x - x, y: q.y - ground - hipY }, -lean);
      const headToScene = (p: Pt): Pt => torsoToScene(add(rot(p, tilt), { x: 0, y: NECK_Y }));

      // Helmet: lies on the „g“ (bottom edge on the top edge of the letter) until it is grabbed
      const hangPos = { x: gW * HANG.x, y: base - HANG.y };
      const hangRot = (_t: number): number => -4;
      const headPose = { pos: headToScene(HELMET_ON_HEAD), rot: lean + tilt - 4 };
      const grabAt = walkMs + 650;
      let helmet = { pos: hangPos, rot: hangRot(ts) };
      if (tA >= 650 && tA < 1350) {
        const rot0 = hangRot(grabAt);
        helmet = { pos: add(lerpPt(hangPos, headPose.pos, uLift), { x: 0, y: -35 * Math.sin(Math.PI * uLift) }), rot: lerp(rot0, headPose.rot, uLift) };
      } else if (tA >= 1350) {
        helmet = headPose;
      }
      const grip = (pose: { pos: Pt; rot: number }): Pt => add(pose.pos, rot(HELMET_GRIP, pose.rot));
      // Fade in: drops gently onto the „g“ and bounces briefly
      const helmetIn = easeOut(clamp01(ts / 650));
      const settle = Math.sin(Math.PI * clamp01((ts - 420) / 260)) * 3;
      set('helmet', 'transform', `translate(${helmet.pos.x.toFixed(2)} ${(helmet.pos.y - 30 * (1 - helmetIn) - settle).toFixed(2)}) rotate(${helmet.rot.toFixed(2)})`);
      set('helmet', 'opacity', helmetIn.toFixed(3));

      // Arms: opposite to the legs while walking, then the front arm grabs the helmet
      let near = { r1: REST_NEAR.r1 - amp * 26 * sinp, r2: REST_NEAR.r2 + amp * 14 };
      const far = { r1: -6 + amp * 26 * sinp + 10 * (lean / -12), r2: 12 + amp * 14 };
      if (tA >= 200 && tA < 1800) {
        const rest = torsoToScene(REST_HAND);
        let target: Pt;
        if (tA < 650) target = lerpPt(rest, grip({ pos: hangPos, rot: hangRot(ts) }), uReach);
        else if (tA < 1400) target = grip(helmet);
        else target = lerpPt(grip(headPose), rest, uBack);
        const elbowUp = tA < 1400 ? between(uLift, 0.1, 0.45) : 1 - between(uBack, 0.3, 0.75);
        near = reach(sceneToTorso(target), elbowUp);
      }

      // Legs: stride length follows the distance, knee bends when swinging forward
      const thN = amp * LEG_SWING * sinp + crouch;
      set('person', 'transform', `translate(${x.toFixed(2)} ${ground.toFixed(2)})`);
      set('person', 'opacity', fadeIn ? easeOut(clamp01(ts / FADE_IN_MS)).toFixed(3) : '1');
      set('hip', 'transform', `translate(0 ${hipY.toFixed(2)})`);
      set('torso', 'transform', `rotate(${lean.toFixed(2)})`);
      set('thighN', 'transform', `rotate(${thN.toFixed(2)})`);
      set('thighF', 'transform', `rotate(${(-amp * LEG_SWING * sinp + crouch).toFixed(2)})`);
      // Knees: bend while walking, when crouching the lower legs go back so the feet stay under the hips
      set('shinN', 'transform', `translate(0 ${THIGH}) rotate(${(-amp * 42 * Math.max(0, cosp) - 2 * crouch).toFixed(2)})`);
      set('shinF', 'transform', `translate(0 ${THIGH}) rotate(${(-amp * 42 * Math.max(0, -cosp) - 2 * crouch).toFixed(2)})`);
      set('upperN', 'transform', `translate(${SHOULDER.x} ${SHOULDER.y}) rotate(${near.r1.toFixed(2)})`);
      set('foreN', 'transform', `translate(0 ${UPPER_ARM}) rotate(${near.r2.toFixed(2)})`);
      set('upperF', 'transform', `translate(${SHOULDER.x} ${SHOULDER.y}) rotate(${far.r1.toFixed(2)})`);
      set('foreF', 'transform', `translate(0 ${UPPER_ARM}) rotate(${far.r2.toFixed(2)})`);
      set('head', 'transform', `translate(0 ${NECK_Y}) rotate(${tilt.toFixed(2)})`);
      set('speed', 'opacity', (amp * 0.85).toFixed(3));
      set('speed', 'transform', `translate(${(3 * Math.sin(phi * 2)).toFixed(2)} 0)`);

      // Face: blink after arrival, beam with the helmet on
      const blink = (tA > 150 && tA < 270) || (tA > 2000 && tA < 2110);
      set('eyes', 'transform', blink ? 'translate(0 -26) scale(1 0.15) translate(0 26)' : '');
      set('faceNormal', 'opacity', tA >= 1420 ? 0 : 1);
      set('faceHappy', 'opacity', tA >= 1420 ? 1 : 0);

      // little dust clouds when stopping
      const puff = clamp01((tA + 150) / 500);
      set('puff', 'opacity', puff > 0 && puff < 1 ? (0.75 * (1 - puff)).toFixed(3) : 0);
      set('puff', 'transform', `translate(${(standX - 16).toFixed(2)} ${(ground - 4).toFixed(2)}) scale(${(0.5 + puff).toFixed(3)})`);

      // sparkle when the helmet is on
      const sp = clamp01((tA - 1350) / 600);
      const anchor = add(headPose.pos, { x: 0, y: -30 });
      set('sparkles', 'transform', `translate(${anchor.x.toFixed(2)} ${anchor.y.toFixed(2)})`);
      ['s1', 's2', 's3'].forEach((key, i) => {
        const local = clamp01(sp * 1.3 - i * 0.15);
        const s = Math.sin(Math.PI * local);
        const [ox, oy] = [[-36, -6], [32, -14], [2, -40]][i] as [number, number];
        set(key, 'transform', `translate(${ox} ${oy}) rotate(${(local * 60).toFixed(1)}) scale(${s.toFixed(3)})`);
      });

      return walkMs + 2500;
    };

    let raf = 0;
    let geo: Geo | null = null;
    let ended = false;
    const t0 = performance.now();
    const finish = (): void => {
      if (ended) return;
      ended = true;
      skip();
    };
    const frame = (now: number): void => {
      const t = now - t0;
      if (t >= SCENE_START) {
        geo ??= measure();
        if (!geo) {
          if (t > 3200) finish();
        } else if (render(t - SCENE_START, geo) <= t - SCENE_START) {
          finish();
        }
      }
      raf = window.requestAnimationFrame(frame);
    };
    raf = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(safety);
      window.removeEventListener('keydown', skip);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'out') return;
    const t = window.setTimeout(() => setPhase('done'), FADE_OUT_MS);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === 'done') return null;
  const letters = [...PRODUCT_NAME];
  const last = letters.length - 1;
  const stroke = { stroke: OUT, strokeWidth: SW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

  const leg = (key: 'N' | 'F') => {
    const fill = key === 'N' ? C.pants : C.pantsFar;
    return (
      <g ref={part(`thigh${key}`)}>
        <rect x={-7} y={-4} width={14} height={THIGH + 6} rx={7} fill={fill} {...stroke} />
        <g ref={part(`shin${key}`)} transform={`translate(0 ${THIGH})`}>
          <rect x={-6.5} y={-3} width={13} height={SHIN + 3} rx={6.5} fill={fill} {...stroke} />
          <path d={`M 6 ${SHIN - 5} L 6 ${SHIN + 2} Q 6 ${SHIN + SOLE} 2 ${SHIN + SOLE} L -12 ${SHIN + SOLE} Q -19 ${SHIN + SOLE} -19 ${SHIN + 1} Q -18 ${SHIN - 5} -9 ${SHIN - 6} Z`} fill={C.shoe} {...stroke} />
        </g>
      </g>
    );
  };
  const arm = (key: 'N' | 'F') => {
    const fill = key === 'N' ? C.shirt : C.shirtFar;
    return (
      <g ref={part(`upper${key}`)} transform={`translate(${SHOULDER.x} ${SHOULDER.y})`}>
        <rect x={-6} y={-5} width={12} height={UPPER_ARM + 7} rx={6} fill={fill} {...stroke} />
        <g ref={part(`fore${key}`)} transform={`translate(0 ${UPPER_ARM})`}>
          <rect x={-5.5} y={-3} width={11} height={FOREARM} rx={5.5} fill={fill} {...stroke} />
          <circle cx={0} cy={FOREARM + 1} r={6.5} fill={C.skin} {...stroke} />
        </g>
      </g>
    );
  };
  const star = 'M 0 -9 Q 1.6 -1.6 9 0 Q 1.6 1.6 0 9 Q -1.6 1.6 -9 0 Q -1.6 -1.6 0 -9 Z';

  return (
    <div className={`splash ${night ? 'splash-night' : 'splash-day'} ${phase === 'out' ? 'splash-out' : ''}`} onClick={() => setPhase('out')} aria-hidden="true" data-testid="splash">
      <div className="flex flex-col items-center gap-5">
        {/* Norwegian flag as the sign at the top (instead of the mountain logo; 22 : 16, cross 6-1-2-1-12 / 6-1-2-1-6) */}
        {DE ? (
          <svg viewBox="0 0 25 15" className="splash-flag" style={{ width: '5.5rem', height: 'auto', animationDelay: '0ms' }} aria-hidden>
            <clipPath id="dfd-flag">
              <rect width="25" height="15" rx="1.6" />
            </clipPath>
            <g clipPath="url(#dfd-flag)">
              <rect width="25" height="5" fill="#1D1D1B" />
              <rect y="5" width="25" height="5" fill="#DD0000" />
              <rect y="10" width="25" height="5" fill="#FFCE00" />
            </g>
            <rect x="0.3" y="0.3" width="24.4" height="14.4" rx="1.3" fill="none" stroke={OUT} strokeWidth="0.6" />
          </svg>
        ) : (
        <svg viewBox="0 0 22 16" className="splash-flag" style={{ width: '5.5rem', height: 'auto', animationDelay: '0ms' }} aria-hidden>
          <defs>
            <clipPath id="nfd-flag">
              <rect width="22" height="16" rx="1.6" />
            </clipPath>
          </defs>
          <g clipPath="url(#nfd-flag)">
            <rect width="22" height="16" fill="#BA0C2F" />
            <rect x="6" width="4" height="16" fill="#FFFFFF" />
            <rect y="6" width="22" height="4" fill="#FFFFFF" />
            <rect x="7" width="2" height="16" fill="#00205B" />
            <rect y="7" width="22" height="2" fill="#00205B" />
          </g>
          <rect x="0.3" y="0.3" width="21.4" height="15.4" rx="1.3" fill="none" stroke={OUT} strokeWidth="0.6" />
        </svg>
        )}
        {/* Room on the right for the figure so that everything is centred together */}
        <div className="text-4xl sm:text-5xl lg:text-6xl" style={{ paddingRight: DE ? '1.6em' : '0.9em' }}>
          <div className="flex flex-col items-center">
            <p className="splash-title font-display leading-[1.15] font-semibold tracking-tight whitespace-nowrap">
              {letters.map((ch, i) => (
                <span key={i} ref={i === last ? gRef : undefined} className={`splash-letter${i === last ? ' relative' : ''}`} style={{ animationDelay: `${450 + i * 45}ms` }}>
                  {ch === ' ' ? ' ' : ch}
                  {i === last ? (
                    <>
                      <span ref={baseRef} className="inline-block h-0 w-0 align-baseline" />
                      <svg className="splash-scene" viewBox="0 0 100 100" overflow="visible" aria-hidden>
                        <defs>
                          <clipPath id="nfd-torso">
                            <path d="M -14 2 L -16 -36 Q -17 -55 -2 -57 L 4 -57 Q 17 -55 16 -38 L 15 2 Q 0 6 -14 2 Z" />
                          </clipPath>
                        </defs>
                        {/* Figure (looking left) */}
                        <g ref={part('person')} transform="translate(100000 0)">
                          {DE ? <Dachshund x={76} scale={1.35} flip className="splash-dog" /> : null}
                          <g ref={part('speed')} opacity={0}>
                            {[-118, -94, -66].map((y, i) => (
                              <path key={y} d={`M ${28 + i * 4} ${y} L ${52 + i * 6} ${y}`} stroke={OUT} strokeWidth={2.6} strokeLinecap="round" />
                            ))}
                          </g>
                          <g ref={part('hip')} transform={`translate(0 ${-(THIGH + SHIN + SOLE)})`}>
                            {leg('F')}
                            {leg('N')}
                            <g ref={part('torso')}>
                              {arm('F')}
                              <path d="M -14 2 L -16 -36 Q -17 -55 -2 -57 L 4 -57 Q 17 -55 16 -38 L 15 2 Q 0 6 -14 2 Z" fill={C.shirt} />
                              <g clipPath="url(#nfd-torso)">
                                {/* Norwegian sweater pattern */}
                                {DE ? (
                                  <path d="M -18 -50 H 18 M -18 -38 H 18 M -18 -26 H 18 M -18 -14 H 18 M -18 -2 H 18 M -12 -60 V 4 M 0 -60 V 4 M 12 -60 V 4" stroke="#FFFFFF" strokeWidth={2.2} opacity={0.5} />
                                ) : (
                                  <>
                                <rect x={-18} y={-47} width={36} height={8} fill="#F7F6F2" />
                                {[-12, -4, 4, 12].map((cx) => (
                                  <path key={cx} d={`M ${cx} -46 L ${cx + 3} -43 L ${cx} -40 L ${cx - 3} -43 Z`} fill="#B8434A" />
                                ))}
                                <rect x={-18} y={-6} width={36} height={4} fill="#F7F6F2" />
                                  </>
                                )}
                              </g>
                              <path d="M -14 2 L -16 -36 Q -17 -55 -2 -57 L 4 -57 Q 17 -55 16 -38 L 15 2 Q 0 6 -14 2 Z" fill="none" {...stroke} />
                              <rect x={-4.5} y={-64} width={9} height={10} rx={3} fill={C.skin} {...stroke} />
                              <g ref={part('head')} transform={`translate(0 ${NECK_Y})`}>
                                <circle cx={-2} cy={-24} r={23} fill={C.skin} {...stroke} />
                                <path d="M -24 -30 C -22 -46 -6 -52 8 -48 C 20 -44 24 -32 21 -18 C 19 -14 16 -13 14 -14 C 15 -22 13 -28 6 -31 C -4 -35 -14 -33 -24 -30 Z" fill={C.hair} {...stroke} />
                                <ellipse cx={9} cy={-21} rx={4.5} ry={6} fill={C.skin} {...stroke} />
                                <path d="M -23.5 -24 Q -29.5 -19 -24 -15" fill={C.skin} {...stroke} />
                                <g ref={part('faceNormal')}>
                                  <g ref={part('eyes')}>
                                    <ellipse cx={-15} cy={-26} rx={2.3} ry={3.2} fill={OUT} />
                                    <ellipse cx={-6} cy={-26} rx={2.3} ry={3.2} fill={OUT} />
                                  </g>
                                  <path d="M -19 -11.5 Q -14 -7.5 -9 -10.5" fill="none" {...stroke} strokeWidth={2.4} />
                                </g>
                                <g ref={part('faceHappy')} opacity={0}>
                                  <path d="M -18 -25 Q -15 -29.5 -12 -25 M -9 -25 Q -6 -29.5 -3 -25" fill="none" {...stroke} strokeWidth={2.4} />
                                  <path d="M -20 -13 Q -14 -3 -7 -12 Z" fill="#7A2E2E" {...stroke} strokeWidth={2.2} />
                                </g>
                                <path d="M -19 -33 Q -16 -35 -12 -34 M -9 -34 Q -6 -35.5 -3 -34" fill="none" {...stroke} strokeWidth={2} />
                              </g>
                              {arm('N')}
                            </g>
                          </g>
                        </g>
                        {/* little dust clouds */}
                        <g ref={part('puff')} opacity={0}>
                          <circle cx={-8} cy={0} r={5} fill="#D8D2C2" />
                          <circle cx={2} cy={-4} r={6} fill="#E2DDD0" />
                          <circle cx={12} cy={0} r={4.5} fill="#D8D2C2" />
                        </g>
                        {/* Viking helmet in three-quarter view, looking left like the figure (origin: bottom edge centre) */}
                        <g ref={part('helmet')} opacity={0}>
                          {DE ? <FeltHat /> : (
                            <>
                              {/* the far horn peeks out behind the cap */}
                          <path d="M -14 -20 C -24 -26 -31 -37 -29 -53 C -23 -42 -15 -35 -3 -30 Z" fill={C.hornFar} {...stroke} />
                          <path d="M -26 -2 C -26 -24 -13 -33 1 -33 C 15 -33 28 -23 28 -2 Z" fill={C.steel} {...stroke} />
                          <path d="M 13 -29 C 22 -24 25 -14 25 -5 L 18 -5 C 19 -14 17 -22 13 -29 Z" fill={C.steelShade} />
                          <path d="M -18 -21 C -14 -27 -8 -29.5 -3 -29.5" fill="none" stroke="#EEF3F3" strokeWidth={3} strokeLinecap="round" />
                          {/* band from front to back (curved in perspective) and band over the ear */}
                          <path d="M -21 -6 C -20 -22 -12 -31 -2 -32.5 L 3 -32.5 C -7 -30 -14 -21 -14 -6 Z" fill={C.bronze} {...stroke} strokeWidth={2.4} />
                          <path d="M 4 -32.8 C 10 -26 13 -16 13 -6 L 20 -6 C 20 -17 16 -27 9 -32 Z" fill={C.bronze} {...stroke} strokeWidth={2.4} />
                          {/* rim runs around the head: lower at the front, higher at the back */}
                          <path d="M -29.5 -8 Q 0 -2 30 -10 L 30 -1 Q 0 7 -29.5 1 Z" fill={C.bronze} {...stroke} />
                          {[[-20, -2.5], [-8, -1], [8, -1], [20, -3]].map(([cx, cy]) => (
                            <circle key={cx} cx={cx} cy={cy} r={1.6} fill={OUT} />
                          ))}
                          {/* nose guard at the front */}
                          <path d="M -25 -1 L -24 9 Q -22 11 -20 9 L -20 0 Z" fill={C.steel} {...stroke} strokeWidth={2.4} />
                          {/* the near horn grows out of the cap above the ear */}
                          <path d="M 11 -26 C 14 -40 26 -52 40 -58 C 32 -48 27 -37 27 -24 L 24 -11 Z" fill={C.horn} {...stroke} />
                          <ellipse cx={17.5} cy={-18.5} rx={4.2} ry={9.5} transform="rotate(-41 17.5 -18.5)" fill={C.bronze} {...stroke} strokeWidth={2.2} />
                            </>
                          )}
                        </g>
                        {/* sparkle */}
                        <g ref={part('sparkles')}>
                          {['s1', 's2', 's3'].map((key, i) => (
                            <path key={key} ref={part(key)} d={star} transform="scale(0)" fill={i === 1 ? '#F3D36B' : '#FFFFFF'} {...stroke} strokeWidth={1.8} />
                          ))}
                        </g>
                      </svg>
                    </>
                  ) : null}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
