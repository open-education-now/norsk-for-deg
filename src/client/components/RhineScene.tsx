/**
 * German landscape („Deutsch für Dich“): river between vineyards, a castle on the hill, half-timbered houses, a linden tree and a
 * village church. Follows the device clock and the season like the fjord picture; on top of that the feasts of the year
 * (lib/season.ts `germanFeast`): carnival, Easter, harvest & Oktoberfest, St Martin’s lanterns, Christmas market.
 * Pure decoration (aria-hidden); all movement is CSS and stops with „reduce motion“.
 */
import { useId, type ReactNode } from 'react';
import type { Feast } from '../lib/season.ts';
import type { SceneSeason, SceneTime } from '../lib/scene.ts';

interface Palette {
  sky: [string, string, string];
  far: string;
  mid: string;
  near: string;
  water: [string, string];
  light: string;
}
const PALETTES: Record<SceneTime, Palette> = {
  morning: { sky: ['#B9CBE6', '#F2DCC8', '#FBEFD9'], far: '#A9B7D0', mid: '#8EA3A8', near: '#7C9770', water: ['#C9D5E4', '#93ABCB'], light: '#FFF6E4' },
  day: { sky: ['#9FC2EC', '#CBE0F5', '#F3F4EA'], far: '#9DB3D3', mid: '#86A4A6', near: '#7EA06A', water: ['#B0CBE8', '#6F97C8'], light: '#FFFFFF' },
  evening: { sky: ['#33406B', '#946C86', '#F0A96F'], far: '#5F6590', mid: '#4A567A', near: '#3A4A52', water: ['#B98A8C', '#4D5C88'], light: '#E7D7DE' },
  night: { sky: ['#0C1430', '#17244A', '#27396A'], far: '#293A66', mid: '#1F2D52', near: '#18233F', water: ['#20315B', '#0E1731'], light: '#C5CFE8' },
};
const GROUND: Record<SceneSeason, string | null> = { spring: '#8DB26B', summer: '#76A05A', autumn: '#B58D45', winter: null, christmas: null };
const LEAVES: Record<SceneSeason, string[]> = { spring: ['#F3C3D3', '#F8DDE6', '#E9A9C0'], summer: ['#4F8547', '#5F9850', '#3F7340'], autumn: ['#D08A2E', '#C0622B', '#E0A93F'], winter: [], christmas: [] };

const STARS = Array.from({ length: 32 }, (_, i) => {
  const r = (n: number): number => (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1;
  return { x: r(1) * 800, y: r(2) * 120, s: 0.7 + r(3) * 1.1, d: r(4) * 4 };
});

/** Half-timbered house („Fachwerkhaus“). */
export function TimberHouse({ x, y, scale = 1, lit, snowy, wall = '#F6EEDC', beam = '#5E3B2A', roof = '#A6452F', smoke = false }: { x: number; y: number; scale?: number; lit: boolean; snowy: boolean; wall?: string; beam?: string; roof?: string; smoke?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {smoke ? (
        <g className="scene-smoke" fill="#FFFFFF" opacity="0.5">
          <circle cx="31" cy="-66" r="3" />
          <circle cx="35" cy="-74" r="4" />
        </g>
      ) : null}
      <rect x="28" y="-61" width="6" height="14" fill="#8A4A38" />
      <path d="M0 0 V-30 L21 -60 L42 -30 V0 Z" fill={wall} />
      <path d="M-5 -27 L21 -64 L47 -27 L43 -25 L21 -56 L-1 -25 Z" fill={roof} />
      {snowy ? <path d="M-5 -27 L21 -64 L47 -27 Q40 -27 36 -34 L21 -56 L7 -35 Q2 -27 -5 -27 Z" fill="#F7FAFC" /> : null}
      <path d="M1 0 V-29 M41 0 V-29 M1 -29 H41 M1 -14.5 H41 M14 -29 V0 M28 -29 V0 M10 -41 H32 M21 -55 V-41 M1 -14.5 L14 -29 M41 -14.5 L28 -29" stroke={beam} strokeWidth="2.2" strokeLinecap="square" fill="none" />
      <g fill={lit ? '#FFD98A' : '#C9DCEB'} className={lit ? 'scene-window' : undefined}>
        <rect x="17.5" y="-25.5" width="7" height="7.5" />
        <rect x="4" y="-11" width="7" height="7.5" />
        <rect x="31" y="-11" width="7" height="7.5" />
        <rect x="17.5" y="-38.5" width="7" height="6" />
      </g>
      <path d="M17 0 V-9 Q21 -13 25 -9 V0 Z" fill={beam} />
      {/* window boxes with geraniums – not in winter */}
      {snowy ? null : <path d="M3 -3 H12 M30 -3 H39 M16.5 -17.5 H25.5" stroke="#D2403A" strokeWidth="2" strokeLinecap="round" />}
    </g>
  );
}

export function Castle({ x, y, scale = 1, lit, color, roof }: { x: number; y: number; scale?: number; lit: boolean; color: string; roof: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 0 V-24 H4 V-28 H8 V-24 H12 V-28 H16 V-24 H20 V-28 H24 V-24 H52 V0 Z" fill={color} />
      <path d="M24 -8 V-50 H42 V-8 Z M-8 0 V-34 H4 V0 Z M52 0 V-38 H62 V0 Z" fill={color} />
      <path d="M21 -50 L33 -70 L45 -50 Z M-10 -34 L-2 -48 L6 -34 Z M50 -38 L57 -52 L64 -38 Z" fill={roof} />
      <path d="M33 -70 V-80" stroke={color} strokeWidth="1.4" />
      <g className="scene-flag">
        <path d="M33.5 -80 H46 V-77.4 H33.5 Z" fill="#1D1D1B" />
        <path d="M33.5 -77.4 H46 V-74.8 H33.5 Z" fill="#CF2B1E" />
        <path d="M33.5 -74.8 H46 V-72.2 H33.5 Z" fill="#F2C230" />
      </g>
      <g fill={lit ? '#FFD98A' : '#5C6580'} className={lit ? 'scene-window' : undefined}>
        <rect x="31" y="-44" width="4" height="7" rx="2" />
        <rect x="31" y="-30" width="4" height="7" rx="2" />
        <rect x="-4" y="-27" width="3" height="6" rx="1.5" />
        <rect x="55.5" y="-31" width="3" height="6" rx="1.5" />
      </g>
      <path d="M8 0 V-9 Q13 -15 18 -9 V0 Z" fill="#3A3F52" opacity="0.75" />
    </g>
  );
}

function Linden({ x, y, scale = 1, leaves, dark, children }: { x: number; y: number; scale?: number; leaves: string[]; dark: boolean; children?: ReactNode }) {
  const c = dark && leaves.length ? ['#22374A', '#2A4255', '#1C2F40'] : leaves;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-3 0 Q-1 -16 -2 -26 L-14 -42 M-1 -24 L12 -44 M-1 -28 V-52 M3 0 Q1 -16 2 -26" stroke="#5B4434" strokeWidth="4" fill="none" strokeLinecap="round" />
      {c.length ? (
        <>
          <circle cx="-15" cy="-46" r="15" fill={c[0]} />
          <circle cx="14" cy="-47" r="16" fill={c[1]} />
          <circle cx="0" cy="-61" r="18" fill={c[0]} />
          <circle cx="-2" cy="-44" r="14" fill={c[2]} opacity="0.75" />
          <circle cx="9" cy="-60" r="9" fill={c[1]} opacity="0.9" />
        </>
      ) : (
        <path d="M-14 -42 L-21 -50 M-14 -42 L-11 -54 M12 -44 L20 -52 M12 -44 L9 -56 M-1 -52 L-7 -62 M-1 -52 L5 -64" stroke="#5B4434" strokeWidth="2.2" strokeLinecap="round" />
      )}
      {children}
    </g>
  );
}

/** Long dog, short legs. Origin: ground under the body. */
export function Dachshund({ x = 0, y = 0, scale = 1, flip = false, className, collar = '#C9302C', children }: { x?: number; y?: number; scale?: number; flip?: boolean; className?: string; collar?: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <g className={className}>
        <path d="M-19 -11 Q-27 -14 -30 -22" stroke="#7A4526" strokeWidth="3" fill="none" strokeLinecap="round" className="dog-tail" />
        <path d="M-14 -6 V0 M-9 -6 V0 M11 -6 V0 M16 -6 V0" stroke="#63361D" strokeWidth="4" strokeLinecap="round" />
        <path d="M-19 -10 Q-19 -16 -12 -16 H14 Q21 -16 21 -10 Q21 -5 14 -5 H-13 Q-19 -5 -19 -10 Z" fill="#8A5230" />
        <path d="M15 -14 L20 -24 L27 -20 L21 -8 Z" fill="#8A5230" />
        <path d="M18 -25 Q22 -31 29 -29 L41 -24.5 Q43 -22 40 -21 L28 -19.5 Q19 -19 18 -25 Z" fill="#8A5230" />
        <circle cx="41" cy="-23.6" r="1.9" fill="#231815" />
        <circle cx="30" cy="-25.6" r="1.2" fill="#231815" />
        <path d="M22 -28 Q15 -27 17 -16 Q22 -13 25 -19 Z" fill="#63361D" />
        <path d="M17.5 -14.5 L23.5 -11.5" stroke={collar} strokeWidth="2.4" strokeLinecap="round" />
        {children}
      </g>
    </g>
  );
}

function ExcursionBoat({ dark }: { dark: boolean }) {
  return (
    <g transform="translate(420 262)" className="scene-boat">
      <path d="M-34 0 H34 L26 9 H-27 Z M-22 -9 H18 V0 H-22 Z" fill="#F7F3EA" />
      <path d="M-33 1.5 H33" stroke="#34508F" strokeWidth="2" />
      <path d="M-25 -10 H21" stroke="#34508F" strokeWidth="2.6" strokeLinecap="round" />
      <g fill={dark ? '#FFD98A' : '#9DB9DC'} className={dark ? 'scene-window' : undefined}>
        {[-18, -9, 0, 9].map((x) => (
          <rect key={x} x={x} y="-7" width="6" height="4.5" rx="0.8" />
        ))}
      </g>
    </g>
  );
}

const LIGHTS: [number, number, string][] = [
  [0, -52, '#FFD98A'], [-7, -42, '#FFD98A'], [7, -39, '#E86A55'], [-3, -32, '#FFD98A'], [11, -26, '#FFD98A'],
  [-12, -24, '#E86A55'], [3, -18, '#FFD98A'], [-17, -9, '#FFD98A'], [16, -8, '#E86A55'], [-4, -6, '#FFD98A'],
];

function Stall({ x, color, children }: { x: number; color: string; children: ReactNode }) {
  return (
    <g transform={`translate(${x} 286)`}>
      <rect x="2" y="-20" width="38" height="20" fill="#6B4630" />
      <rect x="5" y="-18" width="32" height="10" fill="#FFD98A" className="scene-window" />
      <path d="M-3 -20 L21 -33 L45 -20 Z" fill="#F7FAFC" />
      <path d="M-3 -20 H45 V-16 H-3 Z M1 -16 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0" fill={color} />
      {children}
    </g>
  );
}

/** Christmas market: two stalls, tree with a many-pointed star and a wooden pyramid. */
function ChristmasMarket() {
  return (
    <g data-testid="christmas-market">
      <Stall x={548} color="#A8281F">
        <path d="M12 -11 q2 -4 4 0 q2 4 4 0" stroke="#7A4526" strokeWidth="1.8" fill="none" />
        <circle cx="28" cy="-11" r="2.4" fill="#A8281F" />
      </Stall>
      <Stall x={692} color="#2F5D47">
        <path d="M14 -13 l2.5 4 h-5 Z M25 -13 l2.5 4 h-5 Z" fill="#8A5230" />
      </Stall>
      <g transform="translate(618 286)">
        <circle cx="0" cy="-28" r="46" fill="#FFD98A" opacity="0.13" />
        <path d="M0 -64 L14 -42 H8 L20 -22 H12 L25 0 H-25 L-12 -22 H-20 L-8 -42 H-14 Z" fill="#2F5D47" />
        <path d="M0 -64 L6 -54 Q0 -51 -6 -54 Z M-14 -42 Q-8 -38 -3 -41 Q3 -37 8 -42 L14 -42 L10 -48 Q0 -43 -10 -48 Z M-20 -22 Q-12 -17 -5 -21 Q2 -16 10 -21 L20 -22 L15 -30 Q0 -23 -15 -30 Z" fill="#F7FAFC" opacity="0.9" />
        {LIGHTS.map(([cx, cy, fill], i) => (
          <circle key={i} cx={cx} cy={cy} r="2" fill={fill} className="scene-light" style={{ animationDelay: `${(i % 5) * 0.5}s` }} />
        ))}
        {/* star from Herrnhut */}
        <g transform="translate(0 -70)">
          <circle r="11" fill="#FFD98A" opacity="0.35" />
          <path d="M0 -10 L2 -3 L8 -7 L4 -1.5 L10 0 L4 1.5 L8 7 L2 3 L0 10 L-2 3 L-8 7 L-4 1.5 L-10 0 L-4 -1.5 L-8 -7 L-2 -3 Z" fill="#FFCF5C" />
        </g>
      </g>
      <g transform="translate(666 288)">
        <path d="M-16 0 L-9 -34 M16 0 L9 -34 M0 0 V-38" stroke="#8A5A1C" strokeWidth="1.8" />
        <path d="M-18 0 H18 M-13 -13 H13 M-10 -25 H10" stroke="#C08A3E" strokeWidth="3" strokeLinecap="round" />
        <g className="scene-pyramid">
          <path d="M-17 -39 Q0 -45 17 -39 Q0 -36 -17 -39 Z" fill="#E3B768" />
        </g>
        {[-7, 0, 7].map((x) => (
          <g key={x}>
            <path d={`M${x} -13 v-5`} stroke="#A8281F" strokeWidth="2.4" />
            <circle cx={x} cy="-20" r="1.8" fill="#F4E3C8" />
          </g>
        ))}
        {[-15, 15].map((x) => (
          <g key={x}>
            <path d={`M${x} 0 v-6`} stroke="#FDFCFA" strokeWidth="2.2" />
            <circle cx={x} cy="-8.5" r="2" fill="#FFC14D" className="scene-light" />
          </g>
        ))}
      </g>
    </g>
  );
}

const PARTY = ['#E4572E', '#F2C230', '#2E86AB', '#7FB069', '#B5559E'];
const CONFETTI = Array.from({ length: 30 }, (_, i) => ({ x: (i * 83) % 800, y: 128 + ((i * 47) % 130), c: PARTY[i % 5] as string, d: `${(i % 7) * 0.5}s` }));
/** Height of the garland (two bows) at x. */
const bow = (x: number): number => 2 + 16 * Math.sin((Math.PI * (x % 400)) / 400);
function Carnival() {
  const xs = Array.from({ length: 20 }, (_, i) => 20 + i * 40);
  return (
    <g data-testid="feast-carnival">
      <path d={`M0 ${bow(0)} ${xs.map((x) => `L${x} ${bow(x).toFixed(1)}`).join(' ')} L800 2`} stroke="#3A3F52" strokeWidth="1" fill="none" opacity="0.6" />
      {xs.map((x, i) => (
        <path key={x} d={`M${x - 8} ${bow(x).toFixed(1)} h16 l-8 15 Z`} fill={PARTY[i % 5]} />
      ))}
      {CONFETTI.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width="5" height="5" rx="1" fill={c.c} transform={`rotate(${i * 31} ${c.x} ${c.y})`} className="scene-light" style={{ animationDelay: c.d }} />
      ))}
    </g>
  );
}

const EGGS = [[-22, -34, '#E4572E'], [-9, -32, '#F2C230'], [8, -31, '#2E86AB'], [22, -35, '#B5559E'], [0, -41, '#7FB069']] as const;
function EasterEggs() {
  return (
    <g data-testid="feast-easter">
      {EGGS.map(([x, y, c]) => (
        <g key={x}>
          <path d={`M${x} ${y} v6`} stroke="#5B4434" strokeWidth="1" />
          <ellipse cx={x} cy={y + 11} rx="4" ry="5.4" fill={c} />
          <path d={`M${x - 3.6} ${y + 11} h7.2`} stroke="#FDFCFA" strokeWidth="1.4" />
        </g>
      ))}
    </g>
  );
}
function EasterBunny() {
  return (
    <g transform="translate(702 286)">
      <g className="scene-nisse" fill="#B79B82">
        <ellipse cx="0" cy="-9" rx="9" ry="9.5" />
        <circle cx="5" cy="-21" r="6" />
        <path d="M2 -26 Q-2 -40 3 -42 Q7 -38 6 -26 Z M7 -26 Q8 -40 13 -40 Q15 -35 10 -25 Z" />
        <circle cx="-9" cy="-6" r="3" fill="#FDFCFA" />
        <circle cx="7.5" cy="-22" r="1" fill="#231815" />
      </g>
      <circle cx="-25" cy="-10" r="3" fill="#E4572E" />
      <circle cx="-20" cy="-11" r="3" fill="#2E86AB" />
      <circle cx="-15.5" cy="-10" r="3" fill="#F2C230" />
      <path d="M-32 -9 h21 l-3 9 h-15 Z" fill="#C08A3E" />
    </g>
  );
}

/** Harvest and Oktoberfest: pole with wreath, blue-and-white pennants and pumpkins. */
function Harvest() {
  return (
    <g data-testid="feast-harvest">
      <g transform="translate(582 288)">
        <path d="M0 0 V-92" stroke="#F4F0E6" strokeWidth="4.5" />
        <path d="M0 -4 V-92" stroke="#3E74C4" strokeWidth="4.5" strokeDasharray="7 7" />
        <ellipse cx="0" cy="-74" rx="17" ry="5" fill="none" stroke="#4F8547" strokeWidth="4.5" />
        <path d="M-15 -72 l-3 12 M15 -72 l3 12 M0 -69 v12" stroke="#E4572E" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <path d="M582 198 Q660 238 742 200" stroke="#F4F0E6" strokeWidth="1.2" fill="none" />
      {Array.from({ length: 7 }, (_, i) => {
        const x = 600 + i * 20;
        return <path key={i} d={`M${x - 6} ${199 + 19 * Math.sin((Math.PI * (x - 582)) / 160)} h12 l-6 11 Z`} fill={i % 2 ? '#F7F3EA' : '#3E74C4'} />;
      })}
      {([[706, 288, 1], [722, 290, 0.8], [692, 291, 0.65]] as const).map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <ellipse cx="0" cy="-7" rx="11" ry="8" fill="#E07B28" />
          <path d="M-5 -14 Q-9 -7 -5 0 M0 -15 V1 M5 -14 Q9 -7 5 0" stroke="#B85A16" strokeWidth="1.4" fill="none" />
          <path d="M0 -15 v-4" stroke="#4F6B33" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

const KIDS = [['#A8281F', '#FFD35C', 0], ['#34508F', '#FF9E57', 26], ['#4F8547', '#FFD35C', 50], ['#8A4A78', '#FFB347', 76]] as const;
/** St Martin: children walk with their lanterns. */
function Lanterns() {
  return (
    <g transform="translate(610 290)" data-testid="feast-lanterns">
      {KIDS.map(([coat, light, x], i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <g className="scene-nisse" style={{ animationDelay: `${i * -1.3}s` }}>
            <path d="M-5 0 L-4 -13 Q0 -17 4 -13 L5 0 Z" fill={coat} />
            <circle cx="0" cy="-18.5" r="4.6" fill="#F0C9A8" />
            <path d="M-5 -19 Q0 -27 5 -19 Z" fill={coat} />
            <path d="M4 -11 L14 -22 V-17" stroke="#5B4434" strokeWidth="1.4" fill="none" />
            <circle cx="14" cy="-12" r="11" fill={light} opacity="0.25" />
            <circle cx="14" cy="-12" r="5" fill={light} className="scene-window" />
            <path d="M9.5 -12 h9 M14 -17 v10" stroke="#B85A16" strokeWidth="0.8" />
          </g>
        </g>
      ))}
    </g>
  );
}

export function RhineScene({ time, season, feast, className, narrow = false }: { time: SceneTime; season: SceneSeason; feast: Feast | null; className?: string; /** narrow picture: the right bank with castle and house */ narrow?: boolean }) {
  const id = useId().replace(/[^a-z0-9]/gi, '');
  const p = PALETTES[time];
  const dark = time === 'night' || time === 'evening';
  const christmas = season === 'christmas';
  const snowy = christmas || season === 'winter';
  const ground = snowy ? (dark ? '#93A3C4' : '#EEF2F8') : dark ? '#1B2A3C' : (GROUND[season] ?? '#76A05A');
  const near = snowy ? (dark ? '#62739A' : '#D6DFEC') : dark ? p.near : season === 'autumn' ? '#B7914C' : p.near;
  const vines = dark ? '#2B4A45' : season === 'autumn' ? '#C98A2C' : season === 'spring' ? '#6D9A4C' : '#3F7340';
  const church = dark ? '#B9B4C0' : '#F6EEDC';
  const lit = dark || snowy || feast === 'lanterns';
  return (
    <svg viewBox="0 0 800 300" preserveAspectRatio={narrow ? 'xMaxYMax slice' : 'xMidYMax slice'} aria-hidden focusable="false" className={className} data-testid="rhine-scene" data-time={time} data-season={season} data-feast={feast ?? undefined}>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} />
          <stop offset="0.6" stopColor={p.sky[1]} />
          <stop offset="1" stopColor={p.sky[2]} />
        </linearGradient>
        <linearGradient id={`${id}water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.water[0]} />
          <stop offset="1" stopColor={p.water[1]} />
        </linearGradient>
      </defs>
      <rect width="800" height="300" fill={`url(#${id}sky)`} />
      {time === 'night' ? (
        <g fill="#F4F7FA">
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.s} className="scene-star" style={{ animationDelay: `${s.d}s` }} />
          ))}
          <circle cx="585" cy="46" r="15" fill="#F6EFD2" />
          <circle cx="578" cy="42" r="13" fill={p.sky[0]} />
        </g>
      ) : (
        <circle cx={time === 'day' ? 764 : 470} cy={time === 'day' ? (narrow ? 34 : 78) : 168} r="22" fill={time === 'evening' ? '#FBC98C' : '#FCEBBE'} />
      )}
      {dark ? null : <path d="M90 62 q5 -11 17 -8 q8 -10 20 -2 q12 0 12 10 Z" fill={p.light} opacity="0.85" />}

      {/* low mountain range */}
      <path d="M0 190 Q70 150 150 172 T320 156 T500 172 T660 150 T800 170 V246 H0 Z" fill={p.far} />
      <path d="M0 214 Q90 162 190 206 Q260 232 330 208 Q400 190 470 214 Q540 232 590 206 Q670 150 800 196 V248 H0 Z" fill={snowy ? (dark ? '#50618C' : '#C3CFE2') : p.mid} />
      {/* castle on the right hill, always visible on phones */}
      <path d="M590 244 Q640 192 700 190 Q760 190 800 214 V248 H590 Z" fill={near} />
      <Castle x={690} y={196} scale={0.74} lit={lit} color={dark ? '#A9A5B4' : '#EDE4D2'} roof={dark ? '#6C3A3A' : '#A6452F'} />
      <path d="M0 244 Q60 190 150 206 Q240 224 300 246 H0 Z" fill={near} />
      {snowy ? null : <path d="M30 218 Q84 196 150 214 M40 226 Q92 206 158 222 M52 234 Q100 216 166 230" stroke={vines} strokeWidth="3.4" strokeDasharray="4 4" fill="none" opacity="0.85" />}

      {/* river */}
      <rect y="236" width="800" height="64" fill={`url(#${id}water)`} />
      <g stroke={p.light} strokeOpacity="0.5" strokeWidth="1.6" strokeLinecap="round" className="scene-waves">
        <path d="M330 250 H392 M430 244 H470 M352 280 H376 M498 252 H528 M398 288 H450" />
      </g>
      {snowy ? null : <ExcursionBoat dark={dark} />}

      {/* left bank: village with church */}
      <path d="M0 264 Q90 238 190 254 Q262 266 306 300 H0 Z" fill={ground} />
      <g transform="translate(34 262)">
        <path d="M0 0 V-46 H18 V-22 H48 V0 Z" fill={church} />
        <path d="M-3 -46 L9 -78 L21 -46 Z" fill="#4C5A74" />
        <path d="M18 -21 V-30 L24 -36 H46 L52 -21 Z" fill={snowy ? '#F7FAFC' : '#A6452F'} />
        <circle cx="9" cy="-36" r="4" fill="#FFF6DC" stroke="#4C5A74" strokeWidth="1" />
        <path d="M9 -36 V-39 M9 -36 L11 -35" stroke="#24365C" strokeWidth="0.9" />
        <path d="M9 -78 V-86 M6 -83 H12" stroke="#C9A33C" strokeWidth="1.5" />
        <path d="M26 -5 V-13 Q28.5 -17 31 -13 V-5 Z M37 -5 V-13 Q39.5 -17 42 -13 V-5 Z" fill={lit ? '#FFD98A' : '#8FA6C4'} />
      </g>
      <TimberHouse x={100} y={266} scale={0.86} lit={lit} snowy={snowy} smoke={snowy} />
      <TimberHouse x={144} y={268} scale={0.74} lit={lit} snowy={snowy} wall="#EBD9A8" roof="#8F3B2A" />
      <TimberHouse x={182} y={272} scale={0.64} lit={lit} snowy={snowy} wall="#F2E3DC" beam="#7A2E22" />

      {/* right bank */}
      <path d="M800 252 Q700 238 606 256 Q536 270 508 300 H800 Z" fill={ground} />
      <TimberHouse x={742} y={276} scale={1.04} lit={lit} snowy={snowy} smoke={snowy || time === 'morning'} />
      {christmas ? (
        <ChristmasMarket />
      ) : (
        <Linden x={632} y={274} scale={0.94} leaves={LEAVES[season]} dark={dark}>
          {feast === 'easter' ? <EasterEggs /> : null}
        </Linden>
      )}
      {feast === 'harvest' ? <Harvest /> : feast === 'easter' ? <EasterBunny /> : feast === 'lanterns' ? <Lanterns /> : null}
      {feast === 'carnival' ? <Carnival /> : null}
      {christmas || (feast && feast !== 'carnival') ? null : (
        <Dachshund x={704} y={289} scale={0.82} className="scene-dog" flip>
          {feast === 'carnival' ? <path d="M22 -29 L27 -43 L31 -29 Z" fill="#E4572E" /> : null}
        </Dachshund>
      )}
    </svg>
  );
}
