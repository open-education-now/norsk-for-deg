/**
 * Playful radio scene (request 2026-12-09): the figure from the intro sits at the kitchen table and looks out of the
 * window at the mountains. On the table are a cup and the radio, the Viking helmet lies on the window sill.
 * While the radio plays, the head bobs slightly, the figure smiles, notes rise and the cup steams
 * (no animation with „reduce motion“). Colours and outlines as in components/Splash.tsx.
 */
import { t } from '../i18n/index.ts';

const OUT = '#1f2a26';
const C = {
  skin: '#F2C7A2',
  hair: '#E7B858',
  cheek: '#EE9C8C',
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
const stroke = { stroke: OUT, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function Note({ x, y, delay, double = false }: { x: number; y: number; delay: number; double?: boolean }) {
  return (
    <g className="radio-note" style={{ animationDelay: `${delay}s` }}>
      <g transform={`translate(${x} ${y})`}>
        <ellipse cx={0} cy={0} rx={3.4} ry={2.6} transform="rotate(-20)" fill={OUT} />
        <path d="M 3 -1 L 3 -14" {...stroke} />
        {double ? (
          <>
            <ellipse cx={9} cy={-2} rx={3.4} ry={2.6} transform="rotate(-20 9 -2)" fill={OUT} />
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

export function RadioScene({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 320 140" className="h-auto w-full" role="img" aria-label={playing ? t('Figur sitzt am Küchentisch, hört Radio und schaut auf die Berge') : t('Figur sitzt am Küchentisch und schaut auf die Berge, das Radio ist aus')} data-playing={playing}>
      {/* Window with mountains */}
      <clipPath id="radio-window">
        <rect x={150} y={8} width={142} height={78} rx={4} />
      </clipPath>
      <g clipPath="url(#radio-window)">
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
      </g>
      <rect x={150} y={8} width={142} height={78} rx={4} fill="none" {...stroke} />
      <path d="M 221 8 L 221 86 M 150 47 L 292 47" stroke={C.woodDark} strokeWidth={2.6} />
      <rect x={150} y={8} width={142} height={78} rx={4} fill="none" {...stroke} />
      {/* window sill with Viking helmet */}
      <path d="M 144 88 L 298 88" {...stroke} strokeWidth={4} />
      <g transform="translate(166 87) scale(0.36)">
        <path d="M -26 -2 C -26 -24 -13 -33 1 -33 C 15 -33 28 -23 28 -2 Z" fill={C.steel} {...stroke} strokeWidth={4.5} />
        <path d="M -29.5 -8 Q 0 -2 30 -10 L 30 -1 Q 0 7 -29.5 1 Z" fill={C.bronze} {...stroke} strokeWidth={4.5} />
        <path d="M 11 -26 C 14 -40 26 -52 40 -58 C 32 -48 27 -37 27 -24 L 24 -11 Z" fill={C.horn} {...stroke} strokeWidth={4.5} />
        <path d="M -11 -26 C -14 -40 -26 -52 -40 -58 C -32 -48 -27 -37 -27 -24 L -24 -11 Z" fill={C.horn} {...stroke} strokeWidth={4.5} />
      </g>

      {/* floor */}
      <path d="M 4 133 L 316 133" {...stroke} strokeWidth={1.6} opacity={0.35} />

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
        <clipPath id="radio-torso">
          <path d="M 78 103 L 77 80 Q 77 66 93 66 Q 108 66 109 80 L 110 103 Z" />
        </clipPath>
        <g clipPath="url(#radio-torso)">
          <rect x={74} y={74} width={40} height={6} fill={C.sheet} />
          {[82, 90, 98, 106].map((x) => (
            <path key={x} d={`M ${x} 74.5 L ${x + 2.5} 77 L ${x} 79.5 L ${x - 2.5} 77 Z`} fill={C.red} />
          ))}
        </g>
        <rect x={89} y={60} width={8} height={8} rx={2.5} fill={C.skin} {...stroke} />

        {/* Head – bobs slightly while music plays */}
        <g className={playing ? 'radio-head' : undefined} style={{ transformOrigin: '93px 64px' }}>
          <circle cx={94} cy={48} r={14} fill={C.skin} {...stroke} />
          {/* Hair on top and at the back (facing away from the window) */}
          <path d="M 80 52 C 77 40 84 32 95 33 C 103 33 108 37 109 43 C 103 40 97 40 92 42 C 87 44 84 48 80 52 Z" fill={C.hair} {...stroke} />
          {/* ear */}
          <ellipse cx={86} cy={50} rx={3} ry={4.2} fill={C.skin} {...stroke} strokeWidth={1.6} />
          <circle cx={104.5} cy={53.5} r={2.3} fill={C.cheek} opacity={0.55} />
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

      {/* cup (steams while listening to the radio) */}
      {playing ? (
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
          <Note x={232} y={72} delay={0} />
          <Note x={220} y={64} delay={0.8} double />
          <Note x={236} y={56} delay={1.6} />
        </g>
      ) : null}
    </svg>
  );
}
