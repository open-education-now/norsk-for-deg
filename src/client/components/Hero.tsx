/** Greeting on the overview in front of the Norwegian landscape (0.31.0); at Christmas with fairy lights and knitted band. */
import { useWideScreen } from '../lib/hooks.ts';
import { useScene } from '../lib/scene.ts';
import { FjordScene } from './FjordScene.tsx';

const BULBS = Array.from({ length: 17 }, (_, i) => {
  const x = 12 + i * 48.5;
  // the cable hangs in four bows
  const bow = (x % 200) / 200;
  return { x, y: 5 + 18 * 4 * bow * (1 - bow), color: ['#FFD98A', '#E86A55', '#8FD0A8', '#FFD98A', '#9CC4E4'][i % 5] as string, delay: `${(i % 4) * 0.6}s` };
});

function FairyLights() {
  return (
    <svg viewBox="0 0 800 32" preserveAspectRatio="xMidYMin slice" className="fairy-lights" aria-hidden focusable="false" data-testid="fairy-lights">
      <path d="M0 5 Q100 41 200 5 Q300 41 400 5 Q500 41 600 5 Q700 41 800 5" fill="none" stroke="#22352E" strokeWidth="1.4" strokeOpacity="0.8" />
      {BULBS.map((b, i) => (
        <ellipse key={i} cx={b.x} cy={b.y + 4} rx="3.4" ry="4.6" fill={b.color} className="scene-light" style={{ animationDelay: b.delay }} />
      ))}
    </svg>
  );
}

export function Hero({ date, title, note }: { date: string; title: string; note: string }) {
  const scene = useScene();
  const wide = useWideScreen();
  // dark design: the landscape at night – a bright picture would dazzle
  const time = document.documentElement.classList.contains('dark') ? 'night' : scene.time;
  const { season } = scene;
  const dark = time === 'night' || time === 'evening';
  return (
    <header className={dark ? 'hero is-dark' : 'hero'} data-testid="hero">
      <FjordScene time={time} season={season} narrow={!wide} className="hero-scene" />
      {season === 'christmas' ? <FairyLights /> : null}
      <div className="hero-text">
        <p className="hero-date">{date}</p>
        <h1>{title}</h1>
        <p className="hero-note">{note}</p>
      </div>
      <div className="knit-band" aria-hidden />
    </header>
  );
}
