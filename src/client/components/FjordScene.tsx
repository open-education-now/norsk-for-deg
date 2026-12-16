/**
 * Norwegian landscape (0.31.0): fjord, mountains and red cabins by the water. Follows the device clock (morning, day,
 * evening, night) and the season; in the Christmas season with a lit tree, northern lights, snow on the roofs and a nisse.
 * Pure decoration (aria-hidden); all movement is CSS and stops with „reduce motion“.
 */
import { useId, type ReactNode } from 'react';
import type { SceneSeason, SceneTime } from '../lib/scene.ts';

interface Palette {
  sky: [string, string, string];
  far: string;
  mid: string;
  near: string;
  water: [string, string];
  shore: string;
  snow: string;
}

const PALETTES: Record<SceneTime, Palette> = {
  morning: { sky: ['#BFD3DC', '#F0D9C6', '#F8E9D6'], far: '#A9BBC0', mid: '#7F9A98', near: '#56746B', water: ['#B9CBCD', '#8FAFB0'], shore: '#4A6858', snow: '#FBF7F2' },
  day: { sky: ['#A9CBDD', '#CFE2E8', '#EEF3EF'], far: '#9DB7C1', mid: '#70919A', near: '#4C7066', water: ['#A7C6D0', '#6E9BA8'], shore: '#4A6858', snow: '#FFFFFF' },
  evening: { sky: ['#33475C', '#8B6F7E', '#E3A27C'], far: '#5E6679', mid: '#44566A', near: '#2C4048', water: ['#A9868A', '#4B5E72'], shore: '#24362F', snow: '#DCD8E2' },
  night: { sky: ['#0B1622', '#13293A', '#1F3F4C'], far: '#2A4152', mid: '#1E3341', near: '#152730', water: ['#1C3A48', '#0E2029'], shore: '#101D1A', snow: '#C6D5E0' },
};

/** Meadows and trees by season (by day); in winter everything is under snow. */
const GREEN: Record<SceneSeason, string | null> = { spring: '#7FA27A', summer: '#4F7F5B', autumn: '#A9793F', winter: null, christmas: null };

const STARS = Array.from({ length: 34 }, (_, i) => {
  const r = (n: number): number => (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1;
  return { x: r(1) * 800, y: r(2) * 150, s: 0.7 + r(3) * 1.2, d: r(4) * 4 };
});

function Cabin({ x, y, scale = 1, color, lit, snowy, smoke = false }: { x: number; y: number; scale?: number; color: string; lit: boolean; snowy: boolean; smoke?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {smoke ? (
        <g className="scene-smoke" fill="#FFFFFF" opacity="0.5">
          <circle cx="31" cy="-39" r="3" />
          <circle cx="35" cy="-47" r="4" />
          <circle cx="41" cy="-57" r="5" />
        </g>
      ) : null}
      <rect x="28" y="-34" width="6" height="13" fill="#5B4A42" />
      <rect x="0" y="-18" width="44" height="18" fill={color} />
      <path d="M-4 -17 L22 -35 L48 -17 Z" fill="#3B4643" />
      {snowy ? <path d="M-5 -17 L22 -36 L49 -17 Q45 -13 40 -17 Q35 -20 30 -18 Q24 -15 18 -18 Q11 -21 5 -17 Q0 -14 -5 -17 Z" fill="#F7FAFC" /> : null}
      <g fill={lit ? '#FFD98A' : '#E9EEF0'} className={lit ? 'scene-window' : undefined}>
        <rect x="6" y="-13" width="8" height="7" />
        <rect x="30" y="-13" width="8" height="7" />
      </g>
      <g stroke="#FDFCFA" strokeWidth="1.2" fill="none">
        <rect x="6" y="-13" width="8" height="7" />
        <path d="M10 -13 V-6 M34 -13 V-6" />
        <rect x="30" y="-13" width="8" height="7" />
      </g>
      <rect x="18" y="-13" width="8" height="13" fill="#FDFCFA" />
    </g>
  );
}

function Spruce({ x, y, h, color, snowy }: { x: number; y: number; h: number; color: string; snowy: boolean }) {
  const w = h * 0.52;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 ${-h} L${w / 2} ${-h * 0.5} H${w * 0.28} L${w * 0.62} 0 H${-w * 0.62} L${-w * 0.28} ${-h * 0.5} H${-w / 2} Z`} fill={color} />
      {snowy ? <path d={`M0 ${-h} L${w * 0.3} ${-h * 0.7} Q0 ${-h * 0.62} ${-w * 0.3} ${-h * 0.7} Z`} fill="#F7FAFC" opacity="0.92" /> : null}
    </g>
  );
}

const LIGHTS: [number, number, string][] = [
  [0, -52, '#FFD98A'], [-7, -42, '#E86A55'], [7, -39, '#FFD98A'], [-3, -32, '#FFD98A'], [11, -26, '#E86A55'],
  [-12, -24, '#FFD98A'], [3, -18, '#FFD98A'], [-17, -9, '#E86A55'], [16, -8, '#FFD98A'], [-4, -6, '#FFD98A'],
];

/** Christmas tree with lights and star in front of the cabins. */
function ChristmasTree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="0" cy="-28" r="46" fill="#FFD98A" opacity="0.13" />
      <rect x="-3" y="-4" width="6" height="8" fill="#5B4A42" />
      <path d="M0 -64 L14 -42 H8 L20 -22 H12 L25 0 H-25 L-12 -22 H-20 L-8 -42 H-14 Z" fill="#2F5D47" />
      <path d="M0 -64 L6 -54 Q0 -51 -6 -54 Z M-14 -42 Q-8 -38 -3 -41 Q3 -37 8 -42 L14 -42 L10 -48 Q0 -43 -10 -48 Z M-20 -22 Q-12 -17 -5 -21 Q2 -16 10 -21 L20 -22 L15 -30 Q0 -23 -15 -30 Z" fill="#F7FAFC" opacity="0.9" />
      {LIGHTS.map(([cx, cy, fill], i) => (
        <circle key={i} cx={cx} cy={cy} r="2" fill={fill} className="scene-light" style={{ animationDelay: `${(i % 5) * 0.5}s` }} />
      ))}
      <path d="M0 -76 L2.6 -68.6 L10.4 -68.4 L4.2 -63.6 L6.4 -56 L0 -60.4 L-6.4 -56 L-4.2 -63.6 L-10.4 -68.4 L-2.6 -68.6 Z" fill="#FFCF5C" />
    </g>
  );
}

/** Nisse with red cap and lantern – peeks out next to the cabin. */
function Nisse({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="scene-nisse">
        <path d="M-9 0 Q-10 -17 0 -18 Q10 -17 9 0 Z" fill="#6B7C86" />
        <path d="M-6 -17 Q0 1 6 -17 Z" fill="#F4F1EA" />
        <circle cx="0" cy="-21" r="6" fill="#F0C9A8" />
        <circle cx="0" cy="-19.5" r="1.7" fill="#DE9478" />
        <path d="M-7.5 -23 Q0 -27 7.5 -23 Q6 -34 -3 -42 Q-1 -33 -7.5 -23 Z" fill="#B3261E" />
        <circle cx="-3.4" cy="-42" r="2.2" fill="#FDFCFA" />
        <path d="M9 -10 H14" stroke="#6B7C86" strokeWidth="3" strokeLinecap="round" />
        <rect x="12" y="-10" width="5" height="7" rx="1" fill="#FFD98A" className="scene-window" />
      </g>
    </g>
  );
}

/** Flag pole with vimpel: the long pennant that hangs at Norwegian cabins all year round. */
function Pennant({ x, y, children }: { x: number; y: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 V-58" stroke="#F4F1EA" strokeWidth="1.8" />
      <g className="scene-flag">
        <path d="M1 -57 L26 -51 L1 -45 Z" fill="#BA2B2B" />
        <path d="M1 -52.6 L21 -51 L1 -49.4 Z" fill="#FDFCFA" />
        <path d="M1 -51.8 L23 -51 L1 -50.2 Z" fill="#27407A" />
      </g>
      {children}
    </g>
  );
}

export function FjordScene({ time, season, className, narrow = false }: { time: SceneTime; season: SceneSeason; className?: string; /** narrow picture: show the right shore with the cabin instead of the open water */ narrow?: boolean }) {
  const id = useId().replace(/[^a-z0-9]/gi, '');
  const p = PALETTES[time];
  const dark = time === 'night' || time === 'evening';
  const christmas = season === 'christmas';
  const snowy = christmas || season === 'winter';
  const ground = snowy ? (dark ? '#8FA5B5' : '#EEF4F7') : dark ? p.shore : (GREEN[season] ?? p.shore);
  const tree = snowy ? (dark ? '#1F3D36' : '#4B6F60') : dark ? '#16302A' : season === 'autumn' ? '#6E7F4C' : '#3E6B52';
  return (
    <svg viewBox="0 0 800 300" preserveAspectRatio={narrow ? 'xMaxYMax slice' : 'xMidYMax slice'} aria-hidden focusable="false" className={className} data-testid="fjord-scene" data-time={time} data-season={season}>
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
        <linearGradient id={`${id}aurora`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7BE0B0" stopOpacity="0" />
          <stop offset="0.45" stopColor="#7BE0B0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#6FA8D8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="800" height="300" fill={`url(#${id}sky)`} />

      {time === 'night' ? (
        <g fill="#F4F7FA">
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.s} className="scene-star" style={{ animationDelay: `${s.d}s` }} />
          ))}
          <circle cx="660" cy="52" r="15" fill="#F2EEDC" />
          <circle cx="653" cy="48" r="13" fill={p.sky[0]} />
        </g>
      ) : (
        <circle cx={time === 'day' ? 640 : 752} cy={time === 'day' ? 62 : 128} r="22" fill={time === 'evening' ? '#F6C08A' : '#FBEBC8'} />
      )}
      {time === 'night' && snowy ? (
        <g className="scene-aurora" fill={`url(#${id}aurora)`}>
          <path d="M-80 140 Q110 10 290 84 T560 48 T900 96 V154 Q680 92 540 118 T270 146 T-80 200 Z" />
          <path d="M-80 100 Q110 50 260 34 T520 20 T900 44 V88 Q640 48 480 70 T240 88 T-80 156 Z" opacity="0.6" />
        </g>
      ) : null}

      {/* mountains: far, middle with snow caps, near */}
      <path d="M0 196 L70 138 L128 172 L210 98 L286 168 L352 126 L432 184 L520 108 L604 176 L676 130 L740 172 L800 140 V236 H0 Z" fill={p.far} />
      <path d="M210 98 L236 122 L222 128 L208 120 L194 130 L184 122 Z M520 108 L546 130 L530 136 L516 126 L502 138 L494 131 Z M70 138 L88 149 L74 154 L60 150 L54 151 Z M676 130 L694 143 L680 148 L666 143 L660 144 Z" fill={p.snow} />
      <path d="M0 222 L96 156 L176 214 L262 166 L338 224 L470 226 L566 162 L640 212 L716 150 L800 206 V246 H0 Z" fill={p.mid} />
      {snowy ? <path d="M96 156 L134 184 L116 190 L98 178 L76 190 L62 180 Z M262 166 L292 188 L276 193 L260 184 L238 194 L229 186 Z M566 162 L598 184 L580 190 L562 180 L546 190 L538 183 Z M716 150 L754 177 L736 184 L716 172 L694 184 L682 178 Z" fill={p.snow} /> : null}
      <path d="M0 238 Q90 198 190 230 Q250 246 330 240 H0 Z M800 232 Q700 196 600 228 Q540 244 470 240 H800 Z" fill={p.near} />

      {/* fjord */}
      <rect y="236" width="800" height="64" fill={`url(#${id}water)`} />
      <g stroke={p.snow} strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" className="scene-waves">
        <path d="M330 250 H392 M430 258 H470 M352 268 H376 M498 250 H528 M398 278 H450" />
      </g>
      {snowy ? null : (
        <g transform="translate(420 262)" className="scene-boat">
          <path d="M-16 0 H16 L10 7 H-11 Z" fill="#A23B2E" />
          <path d="M0 -1 V-24 L13 -3 Z" fill="#FDFCFA" />
        </g>
      )}

      {/* shores with cabins */}
      <path d="M0 262 Q90 236 178 252 Q250 264 292 300 H0 Z" fill={ground} />
      <path d="M800 256 Q700 234 610 254 Q540 270 512 300 H800 Z" fill={ground} />
      <Spruce x={24} y={266} h={56} color={tree} snowy={snowy} />
      <Spruce x={52} y={260} h={42} color={tree} snowy={snowy} />
      <Spruce x={196} y={262} h={38} color={tree} snowy={snowy} />
      <Spruce x={776} y={262} h={62} color={tree} snowy={snowy} />
      <Spruce x={742} y={256} h={44} color={tree} snowy={snowy} />
      <Cabin x={82} y={262} color="#A23B2E" lit={dark || snowy} snowy={snowy} smoke={snowy || time === 'morning'} />
      <Cabin x={138} y={268} scale={0.82} color="#C08A3E" lit={dark} snowy={snowy} />
      <Cabin x={622} y={264} scale={1.16} color="#A23B2E" lit={dark || snowy} snowy={snowy} smoke={christmas} />
      <Pennant x={690} y={262} />
      {christmas ? (
        <>
          <ChristmasTree x={586} y={280} scale={0.92} />
          <Nisse x={720} y={284} scale={0.86} />
        </>
      ) : null}
    </svg>
  );
}
