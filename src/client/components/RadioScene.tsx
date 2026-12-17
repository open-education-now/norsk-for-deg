/**
 * Playful radio scene (request 2026-12-09): the figure from the intro sits at the kitchen table and looks out of the
 * window at the mountains. On the table are a cup and the radio, the Viking helmet lies on the window sill.
 * While the radio plays, the head bobs slightly, the figure smiles, notes rise and the cup steams
 * (no animation with „reduce motion“). Colours and outlines as in components/Splash.tsx.
 * Evening (0.17.2, from 19:00 to 7:00 like the dark splash, `lib/daytime.ts`): night sky with stars, crescent moon and
 * northern lights (they dance while the radio plays), dusky kitchen with a pendant lamp and a flickering candle.
 */
import { useId } from 'react';
import { course } from '../../course/current.ts';
import { Castle, Dachshund, TimberHouse } from './RhineScene.tsx';
import { t } from '../i18n/index.ts';

const OUT = '#1f2a26';
const C = {
  skin: '#F2C7A2',
  hair: '#E7B858',
  shirt: '#5F8573',
  shirtDark: '#4C6D5E',
  trousers: '#3E5566',
  trousersDark: '#2F4350',
  shoe: '#3A2F28',
  wood: '#B98A5E',
  woodDark: '#8E6642',
  sheet: '#F7F6F2',
  steel: '#AAB5B7',
  bronze: '#C99A5B',
  horn: '#F3E7CC',
  radio: '#C9A789',
  radioDark: '#9C7B5C',
  red: '#B8434A',
  sky: '#CFE3EC',
  mountain: '#6F8E9A',
  mountainFar: '#9DB6C0',
  hill: '#4C6D5E',
  snow: '#FFFFFF',
  sun: '#F3D36B',
};
/** Evening colours (0.17.2) */
const N = {
  skyTop: '#152139',
  skyBottom: '#2C4569',
  star: '#FFFFFF',
  moon: '#F4EFD6',
  aurora: '#7CF0B4',
  auroraBlue: '#6FD3E8',
  mountainFar: '#33475E',
  mountain: '#26394C',
  snow: '#C9D6E2',
  fjord: '#22405A',
  hill: '#1C2F27',
  wallTop: '#2E3550',
  wallBottom: '#615749',
  floor: '#6E604F',
  glow: '#FFD98A',
  shade: '#D9B27A',
  candle: '#F3EBD8',
  flame: '#FFC14D',
  flameCore: '#FFF1C2',
};

/** Window by day: sun, cloud, mountains, fjord. */
function DayWindow() {
  return (
    <>
      <rect x={150} y={8} width={142} height={78} fill={C.sky} />
      <circle cx={268} cy={24} r={7} fill={C.sun} />
      <path d="M 176 24 q 4 -6 10 -2 q 6 -5 11 1 q 5 0 4 5 l -25 0 q -4 -3 0 -4 z" fill={C.snow} opacity={0.9} />
      {/* distant mountain range */}
      <path d="M 150 62 L 170 44 L 184 54 L 206 30 L 226 50 L 244 38 L 262 54 L 280 42 L 292 50 L 292 86 L 150 86 Z" fill={C.mountainFar} />
      {/* near mountains with snow */}
      <path d="M 150 72 L 178 40 L 196 58 L 220 34 L 244 62 L 266 46 L 292 70 L 292 86 L 150 86 Z" fill={C.mountain} {...stroke} strokeWidth={1.4} />
      <path d="M 171 48 L 178 40 L 185 48 L 181 46 L 178 49 L 174 46 Z" fill={C.snow} />
      <path d="M 212 43 L 220 34 L 228 43 L 224 41 L 220 45 L 216 41 Z" fill={C.snow} />
      <path d="M 260 52 L 266 46 L 272 52 L 269 50 L 266 53 L 263 50 Z" fill={C.snow} />
      {/* fjord and green hills in front */}
      <rect x={150} y={74} width={142} height={6} fill="#8DB6C4" />
      <path d="M 150 80 Q 184 70 220 80 Q 252 72 292 79 L 292 86 L 150 86 Z" fill={C.hill} />
    </>
  );
}

const STARS: [number, number, number][] = [
  [158, 14, 1], [171, 29, 0.8], [189, 17, 1.1], [204, 11, 0.8], [214, 25, 0.7], [237, 19, 1], [251, 11, 0.8], [283, 33, 0.9], [229, 31, 0.7], [196, 35, 0.8], [282, 12, 1.1], [163, 39, 0.7],
];

/** Window in the evening: stars, crescent moon, northern lights over the mountains, moon reflection in the fjord. */
function NightWindow({ id, playing }: { id: string; playing: boolean }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={N.skyTop} />
          <stop offset="1" stopColor={N.skyBottom} />
        </linearGradient>
        <filter id={`${id}-soft`} x="-10%" y="-40%" width="120%" height="180%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
      <rect x={150} y={8} width={142} height={78} fill={`url(#${id}-sky)`} />
      {STARS.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={N.star} opacity={0.85} />
      ))}
      {/* northern lights: soft green/turquoise bands, they move while the radio plays */}
      <g className={playing ? 'radio-aurora' : undefined} filter={`url(#${id}-soft)`} opacity={0.8}>
        <path d="M 150 44 C 168 26 184 40 202 30 S 236 18 254 28 S 280 34 296 20" fill="none" stroke={N.aurora} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
        <path d="M 156 52 C 176 38 194 50 214 40 S 248 30 268 40 S 286 42 296 34" fill="none" stroke={N.auroraBlue} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
        <path d="M 182 34 L 184 46 M 206 27 L 207 40 M 236 22 L 236 35 M 262 29 L 261 41" stroke={N.aurora} strokeWidth={2.2} strokeLinecap="round" opacity={0.5} />
      </g>
      {/* crescent moon */}
      <circle cx={270} cy={20} r={7} fill={N.moon} />
      <circle cx={273.5} cy={17.5} r={6.2} fill={N.skyTop} />
      {/* mountains in the moonlight */}
      <path d="M 150 62 L 170 44 L 184 54 L 206 30 L 226 50 L 244 38 L 262 54 L 280 42 L 292 50 L 292 86 L 150 86 Z" fill={N.mountainFar} />
      <path d="M 150 72 L 178 40 L 196 58 L 220 34 L 244 62 L 266 46 L 292 70 L 292 86 L 150 86 Z" fill={N.mountain} {...stroke} strokeWidth={1.4} />
      <path d="M 171 48 L 178 40 L 185 48 L 181 46 L 178 49 L 174 46 Z" fill={N.snow} />
      <path d="M 212 43 L 220 34 L 228 43 L 224 41 L 220 45 L 216 41 Z" fill={N.snow} />
      <path d="M 260 52 L 266 46 L 272 52 L 269 50 L 266 53 L 263 50 Z" fill={N.snow} />
      <rect x={150} y={74} width={142} height={6} fill={N.fjord} />
      <path d="M 262 76 L 276 76 M 265 78.5 L 273 78.5" stroke={N.moon} strokeWidth={1} strokeLinecap="round" opacity={0.6} />
      <path d="M 150 80 Q 184 70 220 80 Q 252 72 292 79 L 292 86 L 150 86 Z" fill={N.hill} />
    </>
  );
}

/** German course: view over the river to castle and half-timbered houses. */
function RiverWindow({ night, snowy }: { night: boolean; snowy: boolean }) {
  return (
    <>
      <rect x={150} y={8} width={142} height={78} fill={night ? '#1B2A50' : '#CBE0F5'} />
      {night ? STARS.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={N.star} opacity={0.85} />) : <path d="M 176 24 q 4 -6 10 -2 q 6 -5 11 1 q 5 0 4 5 l -25 0 q -4 -3 0 -4 z" fill={C.snow} opacity={0.9} />}
      <circle cx={170} cy={19} r={6.5} fill={night ? N.moon : C.sun} />
      <path d="M 150 60 Q 176 44 204 56 T 258 50 T 292 56 V 86 H 150 Z" fill={night ? '#2B3D6B' : '#9DB3D3'} />
      <path d="M 196 72 Q 226 44 262 46 Q 282 48 292 60 V 86 H 196 Z" fill={snowy ? (night ? '#8394BC' : '#E4EBF4') : night ? '#1F3050' : '#7EA06A'} />
      <Castle x={240} y={50} scale={0.36} lit={night} color={night ? '#B4AFBC' : '#EDE4D2'} roof={night ? '#6C3A3A' : '#A6452F'} />
      <rect x={150} y={70} width={142} height={16} fill={night ? '#20315B' : '#8FB2DA'} />
      <path d="M 162 78 H 178 M 196 82 H 210 M 232 77 H 246" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={1} strokeLinecap="round" />
      <path d="M 150 80 Q 172 73 198 82 L 206 86 H 150 Z M 292 78 Q 272 74 254 86 H 292 Z" fill={snowy ? '#F4F8FA' : night ? '#1B2A3C' : '#76A05A'} />
      <TimberHouse x={153} y={82} scale={0.44} lit={night} snowy={snowy} />
      <TimberHouse x={174} y={83} scale={0.36} lit={night} snowy={snowy} wall="#EBD9A8" roof="#8F3B2A" />
    </>
  );
}

/** Cuckoo clock on the wall; the bird looks out while the radio plays. */
function CuckooClock({ playing }: { playing: boolean }) {
  return (
    <g transform="translate(34 22)" data-testid="radio-cuckoo">
      <path d="M -3 22 V 44 M 4 22 V 50" stroke={OUT} strokeWidth={1.2} />
      <path d="M -5 43 h 4 l 1 8 h -6 Z M 2 49 h 4 l 1 8 h -6 Z" fill="#7A5A34" {...stroke} strokeWidth={1.2} />
      <path d="M -13 2 V 21 H 13 V 2 Z" fill={C.wood} {...stroke} strokeWidth={1.8} />
      <path d="M -18 4 L 0 -13 L 18 4 L 13 6 L 0 -6 L -13 6 Z" fill={C.woodDark} {...stroke} strokeWidth={1.8} />
      <rect x={-4} y={-3} width={8} height={7} rx={1} fill={OUT} />
      {playing ? <path d="M -2 3 Q -3 -2 1 -2 Q 4 -2 4 1 L 8 2 L 4 3 Z" fill="#E5B84B" {...stroke} strokeWidth={0.9} /> : null}
      <circle cx={0} cy={13} r={6} fill={C.sheet} {...stroke} strokeWidth={1.4} />
      <path d="M 0 13 V 9 M 0 13 L 3 15" stroke={OUT} strokeWidth={1.2} strokeLinecap="round" />
      <circle cx={0} cy={26} r={2.4} fill={C.bronze} {...stroke} strokeWidth={1.1} />
    </g>
  );
}

/** Pretzel and geraniums on the window sill. */
function SillGerman({ snowy }: { snowy: boolean }) {
  return (
    <g>
      <path d="M 158 85 C 152 80 157 73 163 77 C 167 80 163 84 160 79 C 158 84 170 88 172 79 C 168 84 164 80 168 77 C 174 73 179 80 173 85" fill="none" stroke={OUT} strokeWidth={4.8} strokeLinecap="round" />
      <path d="M 158 85 C 152 80 157 73 163 77 C 167 80 163 84 160 79 C 158 84 170 88 172 79 C 168 84 164 80 168 77 C 174 73 179 80 173 85" fill="none" stroke="#B0703A" strokeWidth={2.8} strokeLinecap="round" />
      {snowy ? null : (
        <g>
          <path d="M 190 80 H 212 L 210 87 H 192 Z" fill="#B5462F" {...stroke} strokeWidth={1.4} />
          {[192, 197, 202, 207, 211].map((x, i) => (
            <circle key={x} cx={x} cy={76 - (i % 2) * 3} r={3.4} fill={i % 2 ? '#D2403A' : '#4F8547'} {...stroke} strokeWidth={0.9} />
          ))}
        </g>
      )}
    </g>
  );
}

/** Evening kitchen behind everything: dusky wall, warm light of the pendant lamp, lighter floor. */
function NightRoom({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={N.wallTop} />
          <stop offset="1" stopColor={N.wallBottom} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="122" cy="34" r="150" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={N.glow} stopOpacity={0.55} />
          <stop offset="0.45" stopColor={N.glow} stopOpacity={0.22} />
          <stop offset="1" stopColor={N.glow} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-10} y={-10} width={340} height={160} fill={`url(#${id}-wall)`} />
      <rect x={-10} y={133} width={340} height={20} fill={N.floor} />
      <rect x={-10} y={-10} width={340} height={160} fill={`url(#${id}-glow)`} />
    </>
  );
}

/** Pendant lamp above the table (evening). */
function PendantLamp() {
  return (
    <g>
      <path d="M 122 -2 L 122 14" stroke={OUT} strokeWidth={1.4} />
      <path d="M 112 25 L 115 15.5 Q 122 12.5 129 15.5 L 132 25 Z" fill={N.shade} {...stroke} strokeWidth={1.6} />
      <path d="M 118 25 A 4 3.2 0 0 0 126 25 Z" fill={N.flameCore} {...stroke} strokeWidth={1.2} />
    </g>
  );
}

/** Candle on the table (evening), the flame flickers softly. */
function Candle() {
  return (
    <g>
      <circle cx={210} cy={80} r={9} fill={N.glow} opacity={0.3} />
      <g className="radio-flame" style={{ transformOrigin: '210px 84px' }}>
        <path d="M 210 75 Q 214 80 210 84 Q 206 80 210 75 Z" fill={N.flame} {...stroke} strokeWidth={1} />
        <path d="M 210 78.5 Q 211.6 81 210 83 Q 208.4 81 210 78.5 Z" fill={N.flameCore} />
      </g>
      <path d="M 210 84 L 210 87" stroke={OUT} strokeWidth={1.2} strokeLinecap="round" />
      <rect x={207} y={86.5} width={6} height={12.5} rx={1} fill={N.candle} {...stroke} strokeWidth={1.6} />
      <ellipse cx={210} cy={99.2} rx={6.5} ry={1.9} fill={C.bronze} {...stroke} strokeWidth={1.4} />
    </g>
  );
}
if (course().id === 'de') Object.assign(C, { shirt: '#4F74B8', shirtDark: '#3E5F9C', red: '#B5462F' });
const stroke = { stroke: OUT, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function Note({ x, y, delay, double = false, color = OUT }: { x: number; y: number; delay: number; double?: boolean; /** light in the evening (dark sky) */ color?: string }) {
  const stroke = { stroke: color, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <g className="radio-note" style={{ animationDelay: `${delay}s` }}>
      <g transform={`translate(${x} ${y})`}>
        <ellipse cx={0} cy={0} rx={3.4} ry={2.6} transform="rotate(-20)" fill={color} />
        <path d="M 3 -1 L 3 -14" {...stroke} />
        {double ? (
          <>
            <ellipse cx={9} cy={-2} rx={3.4} ry={2.6} transform="rotate(-20 9 -2)" fill={color} />
            <path d="M 12 -3 L 12 -16 M 3 -14 L 12 -16" {...stroke} strokeWidth={2.6} />
          </>
        ) : (
          <path d="M 3 -14 Q 9 -11 8 -5" fill="none" {...stroke} />
        )}
      </g>
    </g>
  );
}

/** A leg in side view: thigh and lower leg as a thick outlined line, shoe on the floor. */
function Leg({ hip, knee, foot, color }: { hip: readonly [number, number]; knee: readonly [number, number]; foot: readonly [number, number]; color: string }) {
  const d = `M ${hip[0]} ${hip[1]} L ${knee[0]} ${knee[1]} L ${foot[0]} ${foot[1]}`;
  const [fx, fy] = foot;
  return (
    <g>
      <path d={d} fill="none" stroke={OUT} strokeWidth={12.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${fx - 5} ${fy - 1} L ${fx + 7} ${fy - 1} Q ${fx + 12} ${fy - 1} ${fx + 12} ${fy + 3.5} L ${fx + 12} 133 L ${fx - 5} 133 Z`} fill={C.shoe} {...stroke} strokeWidth={1.6} />
    </g>
  );
}

/** Winter design (0.19.0): which winter details the scene shows (from lib/season.ts). */
export interface SceneSeason {
  winter: boolean;
  /** lit Advent candles 0–4 (0 = no Advent candlestick) */
  candles: number;
  /** paper star in the window */
  star: boolean;
}
const NO_SEASON: SceneSeason = { winter: false, candles: 0, star: false };

const WINDOW_SNOW: [number, number, number, number][] = [
  // x, radius, duration (s), delay (s)
  [156, 1.3, 7, 0], [164, 1, 9, -3], [173, 1.6, 8, -5], [183, 1.1, 10, -1], [192, 1.4, 7.5, -6], [201, 1, 9.5, -2],
  [210, 1.5, 8.5, -4], [229, 1.2, 7, -6.5], [238, 1.6, 9, -1.5], [247, 1, 8, -3.5], [256, 1.3, 10, -7], [265, 1.1, 7.5, -2.5],
  [274, 1.5, 9, -5.5], [283, 1.2, 8, -0.5], [289, 1, 10, -4.5],
];

/** Winter outside the window: snowy hills, frost in the corners, by day falling snow. */
function WinterWindow({ night }: { night: boolean }) {
  const snow = night ? '#B9C6D2' : '#F4F8FA';
  const frost = night ? 'rgba(220,232,242,0.55)' : 'rgba(255,255,255,0.85)';
  return (
    <g data-testid="radio-winter">
      {/* snow on the hills and the near mountain foot */}
      <path d="M 150 80 Q 184 70 220 80 Q 252 72 292 79 L 292 83 Q 252 77 220 84 Q 184 75 150 84 Z" fill={snow} />
      {/* frost patterns in the window corners */}
      <g stroke={frost} strokeWidth={0.9} strokeLinecap="round" fill="none">
        <path d="M 150 8 Q 161 10 166 22 M 150 8 Q 152 19 164 24 M 150 14 L 157 17 M 156 8 L 159 15 M 150 20 L 154 21 M 162 8 L 163 12" />
        <path d="M 292 86 Q 281 84 276 72 M 292 86 Q 290 75 278 70 M 292 80 L 285 77 M 286 86 L 283 79 M 292 74 L 288 73" />
      </g>
      {/* snowman outside (0.19.1) */}
      <g data-testid="radio-snowman" {...stroke} strokeWidth={1}>
        <path d="M 279.5 69 L 274.5 65 M 290.5 69 L 294 64.5" fill="none" stroke={C.woodDark} strokeWidth={1} />
        <circle cx={285} cy={78.5} r={6} fill={snow} />
        <circle cx={285} cy={69.8} r={4.4} fill={snow} />
        <circle cx={285} cy={63.2} r={3.3} fill={snow} />
        <path d="M 281.4 60.6 L 288.6 60.6 L 287.6 56.2 L 282.4 56.2 Z" fill={OUT} strokeWidth={0.8} />
        <circle cx={286.4} cy={62.6} r={0.55} fill={OUT} stroke="none" />
        <path d="M 288 64 L 291.6 64.6 L 288 65.2 Z" fill="#E8893A" strokeWidth={0.5} />
        <circle cx={285.8} cy={69} r={0.6} fill={OUT} stroke="none" />
        <circle cx={285.8} cy={71.6} r={0.6} fill={OUT} stroke="none" />
      </g>
      {/* falling snow by day */}
      {night
        ? null
        : WINDOW_SNOW.map(([x, r, dur, delay]) => (
            <circle key={x} className="radio-snow" cx={x} cy={8} r={r} fill="#FFFFFF" style={{ animationDuration: `${dur}s`, animationDelay: `${delay}s` }} />
          ))}
    </g>
  );
}

/** Norwegian paper star hanging in the window in Advent („julestjerne“). */
function PaperStar({ night }: { night: boolean }) {
  const cx = 243;
  const cy = 24;
  const points = Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI / 8) * i - Math.PI / 2;
    const r = i % 2 === 0 ? 9 : 4.2;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
  return (
    <g data-testid="radio-star">
      <path d={`M ${cx} 8 L ${cx} 15`} stroke={OUT} strokeWidth={1} />
      {night ? <circle cx={cx} cy={cy} r={14} fill={N.glow} opacity={0.45} /> : null}
      <polygon points={points} fill={night ? '#FFE3A3' : '#F3C96B'} {...stroke} strokeWidth={1.3} />
      <circle cx={cx} cy={cy} r={2.2} fill={night ? '#FFF6D8' : '#FBE3A6'} />
    </g>
  );
}

/** Advent candlestick with four candles; `lit` of them burn (one more per Advent Sunday). */
function AdventCandles({ lit, night }: { lit: number; night: boolean }) {
  const xs = [186, 199, 212, 225];
  return (
    <g data-testid="radio-advent" data-lit={lit}>
      {xs.map((x, i) =>
        i < lit ? (
          <g key={x}>
            {night ? <circle cx={x + 2.5} cy={81} r={7} fill={N.glow} opacity={0.3} /> : null}
            <g className="radio-flame" style={{ transformOrigin: `${x + 2.5}px 85px`, animationDelay: `${-i * 0.4}s` }}>
              <path d={`M ${x + 2.5} 77 Q ${x + 5.5} 81 ${x + 2.5} 85 Q ${x - 0.5} 81 ${x + 2.5} 77 Z`} fill={N.flame} {...stroke} strokeWidth={0.9} />
              <path d={`M ${x + 2.5} 79.8 Q ${x + 3.7} 82 ${x + 2.5} 84 Q ${x + 1.3} 82 ${x + 2.5} 79.8 Z`} fill={N.flameCore} />
            </g>
          </g>
        ) : null,
      )}
      {xs.map((x) => (
        <g key={`c${x}`}>
          <path d={`M ${x + 2.5} 85 L ${x + 2.5} 87.5`} stroke={OUT} strokeWidth={1} strokeLinecap="round" />
          <rect x={x} y={87} width={5} height={10} rx={0.8} fill={N.candle} {...stroke} strokeWidth={1.3} />
        </g>
      ))}
      <rect x={180} y={96.5} width={56} height={3.8} rx={1.5} fill={C.bronze} {...stroke} strokeWidth={1.3} />
    </g>
  );
}

/**
 * Winter clothes of the figure (0.19.1): in the Christmas season a Norwegian „nisselue“ (Santa hat with the tip falling
 * backwards), otherwise a knitted hat with a pompom.
 */
function WinterHat({ christmas }: { christmas: boolean }) {
  return (
    <g data-testid={christmas ? 'radio-nisselue' : 'radio-lue'}>
      {christmas ? (
        <>
          <path d="M 80 42 C 78 30 88 21 99 24 C 106 27 110 33 109.5 39 Z" fill={C.red} {...stroke} />
          <path d="M 88 26 C 79 25 72 31 70.5 41 C 75 36 80 33.5 86 33.5 Z" fill={C.red} {...stroke} />
          <path d="M 78.5 46.5 Q 93 38.5 110.5 40.5 L 109.6 34.4 Q 93 33.2 78.6 40.4 Z" fill={C.sheet} {...stroke} />
          <circle cx={70.5} cy={42.5} r={3.6} fill={C.sheet} {...stroke} strokeWidth={1.6} />
        </>
      ) : (
        <>
          <circle cx={96} cy={22.8} r={3.8} fill={C.sheet} {...stroke} strokeWidth={1.6} />
          <path d="M 80 42 C 78 30 88 25 96 25.5 C 104 26 110 32 109.5 39 Z" fill={C.red} {...stroke} />
          <path d="M 78.5 46.5 Q 93 38.5 110.5 40.5 L 109.6 34.4 Q 93 33.2 78.6 40.4 Z" fill={C.shirtDark} {...stroke} />
          <path d="M 83 43.5 L 82.6 38.4 M 88 41.3 L 87.8 36.3 M 93 40.2 L 93 35.2 M 98 39.8 L 98.2 34.8 M 103 39.9 L 103.3 34.9" stroke={OUT} strokeWidth={0.8} opacity={0.45} />
        </>
      )}
    </g>
  );
}

/** Woollen scarf with stripes, one end hanging down the front. */
function Scarf() {
  return (
    <g data-testid="radio-scarf">
      <path d="M 96.5 68 L 103 81 L 98.5 82.5 L 93.5 69 Z" fill={C.horn} {...stroke} strokeWidth={1.6} />
      <path d="M 97.8 72.4 L 100.4 71.4 M 99.4 76 L 102 75" stroke={C.red} strokeWidth={1.6} />
      <path d="M 85.5 63.5 Q 93 68 101.5 63.5 L 102 69.5 Q 93 74 85 69.5 Z" fill={C.horn} {...stroke} strokeWidth={1.6} />
      <path d="M 89 65.8 L 89 71.4 M 97.5 65.8 L 97.5 71.4" stroke={C.red} strokeWidth={1.6} />
    </g>
  );
}

/** Pair of cross-country skis with poles leaning against the wall. */
function Skis() {
  return (
    <g data-testid="radio-skis" transform="rotate(-6 30 133)">
      <path d="M 41 133 L 41 50 M 47 133 L 47 53" stroke={OUT} strokeWidth={1.6} strokeLinecap="round" />
      <path d="M 38.5 50 L 43.5 50 M 44.5 53 L 49.5 53" stroke={OUT} strokeWidth={3} strokeLinecap="round" />
      <path d="M 38.6 124 L 43.4 124 M 44.6 125 L 49.4 125" stroke={OUT} strokeWidth={1.4} strokeLinecap="round" />
      <path d="M 20 133 L 20 46 Q 20 38 24 36 Q 25 40 25 46 L 25 133 Z" fill={C.red} {...stroke} strokeWidth={1.6} />
      <path d="M 27 133 L 27 46 Q 27 38 31 36 Q 32 40 32 46 L 32 133 Z" fill={C.red} {...stroke} strokeWidth={1.6} />
      <path d="M 19.5 94 L 25.5 94 M 26.5 94 L 32.5 94" stroke={OUT} strokeWidth={2.6} />
    </g>
  );
}

export function RadioScene({ playing, night = false, season = NO_SEASON }: { playing: boolean; /** evening scene (19:00–7:00) */ night?: boolean; /** winter design */ season?: SceneSeason }) {
  const id = `rs${useId().replace(/:/g, '')}`;
  const de = course().id === 'de';
  const label = de
    ? playing
      ? t('Figur sitzt am Küchentisch, hört Radio und schaut auf Fluss und Burg')
      : t('Figur sitzt am Küchentisch und schaut auf Fluss und Burg, das Radio ist aus')
    : night
    ? playing
      ? t('Figur sitzt abends am Küchentisch, hört Radio und schaut auf die Nordlichter')
      : t('Figur sitzt abends am Küchentisch und schaut auf die Nordlichter, das Radio ist aus')
    : playing
      ? t('Figur sitzt am Küchentisch, hört Radio und schaut auf die Berge')
      : t('Figur sitzt am Küchentisch und schaut auf die Berge, das Radio ist aus');
  return (
    <svg viewBox="0 0 320 140" className="h-auto w-full" role="img" aria-label={label} data-playing={playing} data-night={night}>
      {night ? <NightRoom id={id} /> : null}
      {/* Window with mountains */}
      <clipPath id={`${id}-window`}>
        <rect x={150} y={8} width={142} height={78} rx={4} />
      </clipPath>
      <g clipPath={`url(#${id}-window)`}>
        {de ? <RiverWindow night={night} snowy={season.winter} /> : night ? <NightWindow id={id} playing={playing} /> : <DayWindow />}
        {season.winter ? <WinterWindow night={night} /> : null}
      </g>
      <rect x={150} y={8} width={142} height={78} rx={4} fill="none" {...stroke} />
      <path d="M 221 8 L 221 86 M 150 47 L 292 47" stroke={C.woodDark} strokeWidth={2.6} />
      <rect x={150} y={8} width={142} height={78} rx={4} fill="none" {...stroke} />
      {season.star ? <PaperStar night={night} /> : null}
      {/* window sill with Viking helmet */}
      <path d="M 144 88 L 298 88" {...stroke} strokeWidth={4} />
      {season.winter ? <path d="M 146 86.5 Q 149 82.8 156 83.6 L 286 83.6 Q 295 83 296.5 86.5 Z" fill="#FFFFFF" {...stroke} strokeWidth={1.1} /> : null}
      {de ? <SillGerman snowy={season.winter} /> : (
      <g transform="translate(166 87) scale(0.36)">
        <path d="M -26 -2 C -26 -24 -13 -33 1 -33 C 15 -33 28 -23 28 -2 Z" fill={C.steel} {...stroke} strokeWidth={4.5} />
        <path d="M -29.5 -8 Q 0 -2 30 -10 L 30 -1 Q 0 7 -29.5 1 Z" fill={C.bronze} {...stroke} strokeWidth={4.5} />
        <path d="M 11 -26 C 14 -40 26 -52 40 -58 C 32 -48 27 -37 27 -24 L 24 -11 Z" fill={C.horn} {...stroke} strokeWidth={4.5} />
        <path d="M -11 -26 C -14 -40 -26 -52 -40 -58 C -32 -48 -27 -37 -27 -24 L -24 -11 Z" fill={C.horn} {...stroke} strokeWidth={4.5} />
      </g>
      )}
      {de ? <CuckooClock playing={playing} /> : null}

      {/* floor */}
      <path d="M 4 133 L 316 133" {...stroke} strokeWidth={1.6} opacity={night ? 0.6 : 0.35} />
      {season.winter && !de ? <Skis /> : null}
      {de ? <Dachshund x={212} y={133} scale={0.78} flip /> : null}

      {/*
        Chair in side view (0.17.1): backrest slightly tilted backwards directly behind the back, seat under the
        figure, back and front leg with a stretcher. Before, the table top ran through seat and figure and the legs
        were missing. Chair and figure sit 6 units lower than before so that the thighs fit under the table.
      */}
      <path d="M 68 118 L 66 133 M 99 118 L 101 133" {...stroke} strokeWidth={3.5} />
      <path d="M 67 127 L 100 127" {...stroke} strokeWidth={2} />
      <g transform="translate(0 6)">
        <path d="M 66 109 L 63 58 Q 63 54 67 54 L 70 54 Q 73 54 73.5 58 L 75 109 Z" fill={C.wood} {...stroke} />
        <rect x={63} y={106} width={41} height={6} rx={2} fill={C.wood} {...stroke} />
      </g>
      {/* Legs: thigh on the seat, knee under the table edge, foot on the floor; the far one darker. The sweater covers the hips. */}
      <Leg hip={[88, 107]} knee={[117, 108]} foot={[115, 128]} color={C.trousersDark} />
      <Leg hip={[90, 108]} knee={[123, 109]} foot={[123, 128]} color={C.trousers} />
      <g transform="translate(0 6)">
        {/* Figure: upper body in a Norwegian sweater, looking right towards the window */}
        <path d="M 78 103 L 77 80 Q 77 66 93 66 Q 108 66 109 80 L 110 103 Z" fill={C.shirt} {...stroke} />
        <clipPath id={`${id}-torso`}>
          <path d="M 78 103 L 77 80 Q 77 66 93 66 Q 108 66 109 80 L 110 103 Z" />
        </clipPath>
        <g clipPath={`url(#${id}-torso)`}>
          {de ? <path d="M 74 72 H 114 M 74 82 H 114 M 74 92 H 114 M 82 64 V 106 M 92 64 V 106 M 102 64 V 106" stroke="#FFFFFF" strokeWidth={1.6} opacity={0.5} /> : <rect x={74} y={74} width={40} height={6} fill={C.sheet} />}
          {(de ? [] : [82, 90, 98, 106]).map((x) => (
            <path key={x} d={`M ${x} 74.5 L ${x + 2.5} 77 L ${x} 79.5 L ${x - 2.5} 77 Z`} fill={C.red} />
          ))}
        </g>
        <rect x={89} y={60} width={8} height={8} rx={2.5} fill={C.skin} {...stroke} />
        {season.winter ? <Scarf /> : null}

        {/* Head – bobs slightly while music plays */}
        <g className={playing ? 'radio-head' : undefined} style={{ transformOrigin: '93px 64px' }}>
          <circle cx={94} cy={48} r={14} fill={C.skin} {...stroke} />
          {/* Hair on top and at the back (facing away from the window) */}
          <path d="M 80 52 C 77 40 84 32 95 33 C 103 33 108 37 109 43 C 103 40 97 40 92 42 C 87 44 84 48 80 52 Z" fill={C.hair} {...stroke} />
          {season.winter ? <WinterHat christmas={season.star} /> : null}
          {/* ear */}
          <ellipse cx={86} cy={50} rx={3} ry={4.2} fill={C.skin} {...stroke} strokeWidth={1.6} />
          {/* eyes side by side, looking towards the window */}
          <ellipse cx={100.5} cy={47} rx={1.5} ry={2.1} fill={OUT} />
          <ellipse cx={106.2} cy={47} rx={1.4} ry={2.1} fill={OUT} />
          {playing ? (
            <path d="M 99 54 Q 102.5 57.5 106 53.5" fill="none" {...stroke} strokeWidth={1.8} />
          ) : (
            <path d="M 99.5 54.5 Q 102.5 56 105.5 54" fill="none" {...stroke} strokeWidth={1.8} />
          )}
        </g>
      </g>

      {/* arm on the table, hand on the cup */}
      <path d="M 101 80 Q 108 94 124 96" fill="none" stroke={OUT} strokeWidth={9} strokeLinecap="round" />
      <path d="M 101 80 Q 108 94 124 96" fill="none" stroke={C.shirtDark} strokeWidth={5.6} strokeLinecap="round" />

      {/* table – starts in front of the figure, the knees are under its edge */}
      <rect x={113} y={100} width={187} height={7} rx={2} fill={C.wood} {...stroke} />
      <path d="M 140 107 L 140 133 M 288 107 L 288 133" {...stroke} strokeWidth={4} />
      {night ? (
        <>
          <PendantLamp />
          {season.candles > 0 ? null : <Candle />}
        </>
      ) : null}
      {season.candles > 0 ? <AdventCandles lit={season.candles} night={night} /> : null}

      {/* cup (steams while listening to the radio; in winter always – hot cocoa) */}
      {playing || season.winter ? (
        <g className="radio-steam">
          <path d="M 133 80 q -3 -4 0 -8 q 3 -4 0 -8" fill="none" stroke={OUT} strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />
          <path d="M 139 81 q -3 -4 0 -8 q 3 -4 0 -8" fill="none" stroke={OUT} strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />
        </g>
      ) : null}
      <path d="M 129 84 L 144 84 L 142.5 100 L 130.5 100 Z" fill={C.sheet} {...stroke} />
      <path d="M 129.6 89 L 143.4 89" stroke={C.red} strokeWidth={2.4} />
      <path d="M 144 87 Q 151 88 148 95 Q 146 97 143 96" fill="none" {...stroke} />
      <circle cx={127} cy={96} r={4.2} fill={C.skin} {...stroke} />

      {/* radio on the table */}
      <path d="M 268 80 L 278 60" {...stroke} />
      <circle cx={278} cy={60} r={2.2} fill={C.red} {...stroke} strokeWidth={1.4} />
      <rect x={242} y={78} width={34} height={22} rx={5} fill={C.radio} {...stroke} />
      <circle cx={253} cy={89} r={6.5} fill={C.radioDark} {...stroke} strokeWidth={1.6} />
      <path d="M 249 87 L 257 87 M 248 90 L 258 90 M 249 93 L 257 93" stroke={OUT} strokeWidth={1} opacity={0.6} />
      <rect x={263} y={83} width={9} height={4} rx={1.5} fill={playing ? C.sun : C.sheet} {...stroke} strokeWidth={1.2} />
      <circle cx={267.5} cy={93} r={2} fill={C.radioDark} {...stroke} strokeWidth={1.2} />

      {/* notes rise from the radio */}
      {playing ? (
        <g>
          <Note x={232} y={72} delay={0} color={night ? N.moon : OUT} />
          <Note x={220} y={64} delay={0.8} double color={night ? N.moon : OUT} />
          <Note x={236} y={56} delay={1.6} color={night ? N.moon : OUT} />
        </g>
      ) : null}
    </svg>
  );
}
