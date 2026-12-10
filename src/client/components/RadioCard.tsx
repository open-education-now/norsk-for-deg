/**
 * Norwegian radio (feedback 2026-12-06): NRK live streams directly in the browser.
 * - Only on click (design rule „audio never automatic“), `preload="none"` – no connection to NRK before that.
 * - The browser loads the stream directly from NRK; the app stores and forwards nothing.
 *   With `Referrer-Policy: same-origin` NRK does not learn from which page it is being listened to.
 * - The allowed source is in the CSP (`media-src`, `server/http.ts` → `RADIO_HOST`).
 * Addresses checked on 2026-12-07 (official NRK streaming server, audio/mpeg).
 */
import { useEffect, useRef, useState } from 'react';
import { LuRadio, LuSquare, LuPlay } from 'react-icons/lu';
import { Button, Card, Select } from './ui.tsx';
import { t } from '../i18n/index.ts';
import { RADIO_HOST } from '../../domain/radio.ts';
import { RadioScene } from './RadioScene.tsx';
import { useNightTime } from '../lib/daytime.ts';
import { useSeason } from '../lib/season.ts';

const STATIONS = [
  { id: 'p2', name: 'NRK P2', hint: 'Kultur, Gespräche und Nachrichten – viel gesprochenes Norwegisch.' },
  { id: 'nyheter', name: 'NRK Alltid Nyheter', hint: 'Rund um die Uhr Nachrichten – klare, deutliche Aussprache.' },
  { id: 'p1', name: 'NRK P1', hint: 'Das große Programm: Musik, Unterhaltung und Regionales.' },
  { id: 'p3', name: 'NRK P3', hint: 'Junges Programm mit Pop und lockerer Alltagssprache.' },
  { id: 'klassisk', name: 'NRK Klassisk', hint: 'Klassische Musik mit norwegischer Moderation.' },
] as const;
type StationId = (typeof STATIONS)[number]['id'];

const KEY = 'norsk.radio';
const streamUrl = (id: StationId): string => `https://${RADIO_HOST}/${id}_mp3_h`;

function storedStation(): StationId {
  try {
    const v = localStorage.getItem(KEY);
    return STATIONS.some((s) => s.id === v) ? (v as StationId) : 'p2';
  } catch {
    return 'p2';
  }
}

export function RadioCard() {
  // Evening scene by the device time (same trigger as the dark splash animation)
  const night = useNightTime();
  // Winter design (0.19.0): snow, paper star and Advent candles
  const season = useSeason();
  const [station, setStation] = useState<StationId>(storedStation);
  const [state, setState] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');
  const audio = useRef<HTMLAudioElement | null>(null);
  const info = STATIONS.find((s) => s.id === station)!;

  // Close the connection when leaving the page
  useEffect(() => {
    return () => stop();
  }, []);

  function stop(): void {
    const a = audio.current;
    if (!a) return;
    a.pause();
    a.removeAttribute('src');
    a.load(); // aborts the running download
    setState('idle');
  }

  function play(id: StationId): void {
    const a = audio.current;
    if (!a) return;
    setState('loading');
    a.src = streamUrl(id);
    a.play().catch(() => setState('error'));
  }

  const choose = (id: StationId): void => {
    setStation(id);
    try {
      localStorage.setItem(KEY, id);
    } catch {
      /* never mind */
    }
    if (state === 'playing' || state === 'loading') play(id);
  };

  const active = state === 'playing' || state === 'loading';
  return (
    <Card>
      <div className="mb-3 flex items-center gap-2">
        <LuRadio className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden />
        <h2 className="font-semibold">{t("Norwegisches Radio")}</h2>
        {state === 'playing' ? (
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-success">
            <span className="h-2 w-2 animate-pulse rounded-full bg-success motion-reduce:animate-none" aria-hidden />{t("live")}
          </span>
        ) : null}
      </div>
      {/* Scene: clicking it starts/stops the radio */}
      <button
        type="button"
        onClick={() => (active ? stop() : play(station))}
        className={
          night
            ? // Evening (0.17.2): the scene brings its own room (wall, lamp light) – no padding, same colour behind it
              'mb-4 block w-full overflow-hidden rounded-2xl transition-opacity hover:opacity-90'
            : 'mb-4 block w-full overflow-hidden rounded-2xl bg-gradient-to-b from-sage-soft to-snow px-2 pt-2 transition-colors hover:from-sage dark:from-night-muted dark:to-night-line-strong dark:hover:from-night-text'
        }
        aria-label={active ? t('Radio stoppen') : t('{0} abspielen', { 0: info.name })}
        data-testid="radio-scene"
        data-night={night}
        style={night ? { background: '#2E3550' } : undefined}
      >
        <RadioScene playing={state === 'playing'} night={night} season={season} />
      </button>
      <div className="flex flex-wrap items-center gap-3">
        <Select value={station} onChange={(e: { target: { value: string } }) => choose(e.target.value as StationId)} aria-label={t("Sender")} className="w-auto">
          {STATIONS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
        {active ? (
          <Button variant="secondary" icon={LuSquare} loading={state === 'loading'} onClick={stop}>{t("Stopp")}</Button>
        ) : (
          <Button variant="secondary" icon={LuPlay} onClick={() => play(station)}>{t("Abspielen")}</Button>
        )}
      </div>
      <p className="mt-3 text-sm text-forest-soft dark:text-night-muted">{t(info.hint)}</p>
      {state === 'error' ? <p className="mt-2 text-sm text-danger" role="alert">{t("Der Sender ist gerade nicht erreichbar. Prüfe die Internetverbindung oder versuch einen anderen Sender.")}</p> : null}
      <p className="mt-3 text-xs text-forest-soft dark:text-night-muted">{t("Tipp: Erst nur zuhören und einzelne Wörter heraushören – nicht alles verstehen wollen. Beim Abspielen verbindet sich dein Gerät direkt mit NRK; die App speichert dabei nichts.")}</p>
      <audio
        ref={audio}
        preload="none"
        onPlaying={() => setState('playing')}
        onWaiting={() => setState((s) => (s === 'idle' ? s : 'loading'))}
        onError={() => setState((s) => (s === 'idle' ? s : 'error'))}
      />
    </Card>
  );
}
