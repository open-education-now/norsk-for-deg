/**
 * Norwegian radio (feedback 2026-12-06): NRK live streams directly in the browser.
 * - Only on click (design rule „audio never automatic“), `preload="none"` – no connection to NRK before that.
 * - The browser loads the stream directly from NRK; the app stores and forwards nothing.
 *   The broadcaster does not learn from which page it is being listened to: the PC version sends `Referrer-Policy: same-origin`,
 *   the phone app and the HTML file carry `<meta name="referrer" content="no-referrer">`.
 * - The allowed source is in the CSP (`media-src`, `server/http.ts` → `RADIO_SOURCES` in domain/radio.ts).
 * - AAC first, MP3 only if that fails: Microsoft Edge (159) receives endless MP3 streams but never starts to play them.
 * Addresses checked on 2026-12-22 (official streaming servers).
 */
import { course } from '../../course/current.ts';
import { useEffect, useRef, useState } from 'react';
import { LuRadio, LuSquare, LuPlay } from 'react-icons/lu';
import { Button, Card, Select } from './ui.tsx';
import { t } from '../i18n/index.ts';
import { RadioScene } from './RadioScene.tsx';
import { useNightTime } from '../lib/daytime.ts';
import { useSeason } from '../lib/season.ts';

const STATIONS = course().radio.stations;
const KEY = `${course().storage.prefix}.radio`;
/** A station that has not started after this time counts as not reachable (instead of loading forever). */
const START_TIMEOUT = 15_000;

function storedStation(): string {
  try {
    const v = localStorage.getItem(KEY);
    return STATIONS.some((s) => s.id === v) ? v! : STATIONS[0]!.id;
  } catch {
    return STATIONS[0]!.id;
  }
}

export function RadioCard() {
  // Evening scene by the device time (same trigger as the dark splash animation)
  const night = useNightTime();
  // Winter design (0.19.0): snow, paper star and Advent candles
  const season = useSeason();
  const [station, setStation] = useState<string>(storedStation);
  const [state, setState] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');
  /** counts the started streams, so that each one gets its own time limit */
  const [attempt, setAttempt] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const info = STATIONS.find((s) => s.id === station)!;

  // A stream that sends data but never starts reports no error
  useEffect(() => {
    if (state !== 'loading') return;
    const timer = setTimeout(failed, START_TIMEOUT);
    return () => clearTimeout(timer);
  }, [state, attempt]);

  // Close the connection when leaving the page
  useEffect(() => {
    return () => stop();
  }, []);

  function disconnect(a: HTMLAudioElement): void {
    a.pause();
    a.removeAttribute('src');
    a.load(); // aborts the running download
  }

  function stop(): void {
    if (audio.current) disconnect(audio.current);
    setState('idle');
  }

  function start(a: HTMLAudioElement, url: string): void {
    setState('loading');
    setAttempt((n) => n + 1);
    a.src = url;
    a.play().catch((e: unknown) => {
      // Stopped/switched (AbortError) is no failure; a stream that cannot be loaded also reports `onError`
      if (e instanceof DOMException && e.name === 'NotAllowedError') setState('error');
    });
  }

  /** The current stream does not work: try the MP3 one once, then say so. */
  function failed(): void {
    const a = audio.current;
    const src = a?.getAttribute('src');
    if (!a || !src) return;
    const other = STATIONS.find((s) => s.url === src);
    if (other) return start(a, other.fallback);
    disconnect(a);
    setState('error');
  }

  function play(id: string): void {
    if (audio.current) start(audio.current, STATIONS.find((s) => s.id === id)!.url);
  }

  const choose = (id: string): void => {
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
        <h2 className="font-semibold">{t(course().radio.title)}</h2>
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
        <Select value={station} onChange={(e: { target: { value: string } }) => choose(e.target.value as string)} aria-label={t("Sender")} className="w-auto">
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
      <p className="mt-3 text-xs text-forest-soft dark:text-night-muted">{t("Tipp: Erst nur zuhören und einzelne Wörter heraushören – nicht alles verstehen wollen. Beim Abspielen verbindet sich dein Gerät direkt mit dem Sender; die App speichert dabei nichts.")}</p>
      <audio
        ref={audio}
        preload="none"
        onPlaying={() => setState('playing')}
        onWaiting={() => setState((s) => (s === 'idle' ? s : 'loading'))}
        onError={failed}
      />
    </Card>
  );
}
