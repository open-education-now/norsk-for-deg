/**
 * Building blocks for listening and speaking: playback with speed, voice hint,
 * microphone button with consent (S-01). Audio never starts automatically (UX-04).
 */
import { useEffect, useRef, useState } from 'react';
import { LuKeyboard, LuMic, LuMicOff, LuPause, LuPlay, LuShieldCheck } from 'react-icons/lu';
import { cx } from '../lib/format.ts';
import { type AppleMicMode, dictationDevice, isAndroid, keyboardDictation, recognize, setAppleMicMode, setSttConsent, sttAvailability, sttConsent } from '../lib/stt.ts';
import { canSpeak, canSpeakLines, DEFAULT_RATE, hasNorwegianVoice, isPhoneApp, onVoicesChanged, releaseAudio, speak, speakLines, stopSpeaking, ttsSupported } from '../lib/tts.ts';
import { dialogueSpeech } from '../../domain/dialogue.ts';
import { Alert, Button, useAutoRead } from './ui.tsx';
import { t as tr } from '../i18n/index.ts';

const RATES: [number, string][] = [
  [0.7, 'Langsam'],
  [0.9, 'Normal'],
  [1.1, 'Schnell'],
];

export function useVoice(): boolean {
  const [ok, setOk] = useState(hasNorwegianVoice);
  useEffect(() => onVoicesChanged(() => setOk(hasNorwegianVoice())), []);
  return ok;
}

/** Notice when no Norwegian voice is available – with instructions for Windows/Android/iOS. */
export function VoiceHint({ compact = false }: { compact?: boolean }) {
  const ok = useVoice();
  // 0.23.1: the phone app reads only from its recordings – no instructions for device voices
  if (isPhoneApp()) return ok ? null : <Alert tone="warning">{tr("Die Aufnahmen konnten nicht geladen werden. Öffne die App einmal mit Internetverbindung.")}</Alert>;
  if (!ttsSupported()) return <Alert tone="warning">{tr("Dein Browser unterstützt keine Sprachausgabe. Nutze Chrome, Edge oder Safari.")}</Alert>;
  if (ok) return null;
  return (
    <Alert tone="warning" title={tr("Keine norwegische Stimme gefunden")}>
      {compact ? (
        tr("Installiere eine norwegische Stimme, um Texte anzuhören (Anleitung unter „Hören“).")
      ) : (
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>{tr("Windows:")}</strong>{tr(" Einstellungen → Zeit und Sprache → Sprache und Region → Sprache hinzufügen → „Norsk bokmål“ → Haken bei „Sprachausgabe“. Danach den Browser neu starten. In Edge gibt es zusätzlich Online-Stimmen.")}</li>
          <li>
            <strong>{tr("Android:")}</strong>{tr(" Einstellungen → System → Sprachen → Sprachausgabe → Sprachdaten „Norwegisch“ installieren.")}</li>
          <li>
            <strong>{tr("iPhone/iPad:")}</strong>{tr(" Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Norwegisch.")}</li>
        </ul>
      )}
    </Alert>
  );
}

/** Speed selection – applies only to the listening text/exercise it belongs to. */
export function RatePicker({ value, onChange }: { value: number; onChange: (r: number) => void }) {
  const rate = value;
  return (
    <div className="inline-flex items-center gap-1" role="radiogroup" aria-label={tr("Sprechtempo")}>
      {RATES.map(([r, label]) => (
        <button
          key={r}
          type="button"
          role="radio"
          aria-checked={Math.abs(rate - r) < 0.01}
          onClick={() => onChange(r)}
          className={cx('rounded-lg border px-2 py-1 text-xs font-medium', Math.abs(rate - r) < 0.01 ? 'border-fjord-strong bg-sage text-forest dark:bg-fjord/40 dark:text-night-text' : 'border-line hover:bg-sage-soft dark:border-night-line dark:hover:bg-night-line')}
        >
          {tr(label)}
        </button>
      ))}
    </div>
  );
}

/** Large play button with speed – for listening comprehension and dictation. */
export function ListenControl({ text, label = tr("Anhören"), auto = false }: { text: string; label?: string; /** with „read aloud automatically“: play when it appears */ auto?: boolean }) {
  const ok = useVoice();
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(DEFAULT_RATE);
  useEffect(() => {
    return () => stopSpeaking();
  }, []);
  // 0.23.1: phone app – only with a recording of this text
  const spokenLines = dialogueSpeech(text);
  const recorded = !isPhoneApp() || (spokenLines ? canSpeakLines(spokenLines) : canSpeak(text));
  useAutoRead(text, auto && ok && recorded);
  if (!ttsSupported() || !ok) return <VoiceHint compact />;
  if (!recorded) return <p className="text-sm text-forest-soft dark:text-night-muted">{tr("Für diesen Text gibt es keine Aufnahme.")}</p>;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-sage-soft px-4 py-3 dark:bg-night-line">
      <Button
        icon={playing ? LuPause : LuPlay}
        onClick={() => {
          if (playing) {
            stopSpeaking();
            setPlaying(false);
            return;
          }
          setPlaying(true);
          // Dialogue („Kari: …“ / „Knut: …“ per line) with distributed voices, otherwise one voice
          const spoken = dialogueSpeech(text);
          if (spoken) speakLines(spoken, { rate, onEnd: () => setPlaying(false) });
          else speak(text, rate, { onEnd: () => setPlaying(false) });
        }}
      >
        {playing ? tr('Stopp') : label}
      </Button>
      <RatePicker value={rate} onChange={setRate} />
    </div>
  );
}

/** Consent to browser speech recognition (data goes to the browser vendor). */
export function SttConsent({ onDone }: { onDone: () => void }) {
  return (
    <Alert tone="info" title={tr("Mikrofon und Spracherkennung")}>
      <p>{tr("Für „Sprechen“ nutzt die App die Spracherkennung deines Browsers. ")}<strong>{tr("Dafür geht deine Aufnahme in der Regel an den Hersteller: auf dem iPhone (alle Browser) an Apple, in Chrome an Google, in Edge an Microsoft.")}</strong>{tr(" Die App selbst speichert keine Aufnahmen – nur den erkannten Text deiner Antwort.")}</p>
      <p className="mt-1">{tr("Tipp fürs iPhone: Unter Einstellungen → Datenschutz & Sicherheit → Analyse & Verbesserungen „Siri & Diktierfunktion verbessern“ ausschalten – dann bewahrt Apple deine Aufnahmen nicht zur Verbesserung auf.")}</p>
      <p className="mt-1">{tr("Die Einwilligung gilt nur für diesen Browser und lässt sich unter „Sprechen“ jederzeit widerrufen.")}</p>
      <Button
        size="sm"
        className="mt-3"
        icon={LuShieldCheck}
        onClick={() => {
          setSttConsent(true);
          onDone();
        }}
      >{tr("Einverstanden, Spracherkennung nutzen")}</Button>
    </Alert>
  );
}

/** Explains why the microphone is not available. */
export function SttUnavailable() {
  const a = sttAvailability();
  if (a === 'insecure')
    return (
      <Alert tone="warning" title={tr("Mikrofon hier nicht verfügbar")}>{tr("Browser erlauben das Mikrofon nur über eine sichere Verbindung. Am PC funktioniert es unter ")}<code>http://127.0.0.1:3000</code>{tr("; auf dem Handy über die https-Adresse, die Norsk beim Start anzeigt (einmalig das Zertifikat installieren, siehe README). Bis dahin kannst du tippen.")}</Alert>
    );
  return (
    <Alert tone="warning" title={tr("Spracherkennung nicht unterstützt")}>{tr("Dein Browser bietet keine Spracherkennung an (z. B. Firefox). Nutze Chrome oder Edge – oder tippe deine Antwort.")}</Alert>
  );
}

/** iPhone/iPad (0.16.6): keyboard dictation instead of the app's microphone? With a setter that remembers the choice. */
export function useDictation(): [boolean, (mode: AppleMicMode) => void] {
  const [on, setOn] = useState(keyboardDictation);
  return [
    on,
    (mode) => {
      setAppleMicMode(mode);
      setOn(mode === 'dictation' && dictationDevice());
    },
  ];
}

/** Instructions for the keyboard dictation on the iPhone (Apple's dictation is not affected by the Safari bug). */
export function DictationHint({ norwegian = true, confirm = true, onUseApp }: { norwegian?: boolean; /** mention the confirm button */ confirm?: boolean; onUseApp?: () => void }) {
  if (isAndroid()) return <AndroidDictationHint norwegian={norwegian} confirm={confirm} onUseApp={onUseApp} />;
  return (
    <div className="rounded-xl border border-line bg-sage-soft/60 px-3 py-2 text-sm dark:border-night-line dark:bg-night-line/60">
      <p className="flex items-start gap-2">
        <LuKeyboard className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span>{!confirm ? tr("So sprichst du auf dem iPhone: Tippe ins Feld, wähle mit der Weltkugel die norwegische Tastatur und tippe auf das Mikrofon der Tastatur.") : norwegian ? tr("So sprichst du auf dem iPhone: Tippe ins Feld, wähle mit der Weltkugel die norwegische Tastatur und tippe auf das Mikrofon der Tastatur. Sprich, dann bestätige mit dem Knopf darunter.") : tr("So sprichst du auf dem iPhone: Tippe ins Feld und dann auf das Mikrofon der Tastatur. Sprich, dann tippe auf „Senden“.")}</span>
      </p>
      <details className="mt-1">
        <summary className="cursor-pointer text-forest-soft dark:text-night-muted">{tr("Kein Mikrofon auf der Tastatur oder keine norwegische Tastatur?")}</summary>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>{tr("Diktierfunktion einschalten: Einstellungen → Allgemein → Tastatur → „Diktierfunktion aktivieren“.")}</li>
          <li>{tr("Norwegische Tastatur hinzufügen: Einstellungen → Allgemein → Tastatur → Tastaturen → Tastatur hinzufügen → „Norwegisch (Bokmål)“.")}</li>
          <li>{tr("Warum nicht das Mikrofon der App? Auf dem iPhone erkennt Safari wegen eines Apple-Fehlers oft nur die erste Aufnahme. Die Diktierfunktion der Tastatur ist davon nicht betroffen.")}</li>
        </ul>
        {onUseApp ? (
          <Button variant="ghost" size="sm" className="-ml-2 mt-1" icon={LuMic} onClick={onUseApp}>{tr("Trotzdem das Mikrofon der App versuchen")}</Button>
        ) : null}
      </details>
    </div>
  );
}

/** Instructions for the keyboard dictation on Android (0.25.0; Gboard and most other keyboards have a microphone key). */
function AndroidDictationHint({ norwegian, confirm, onUseApp }: { norwegian: boolean; confirm: boolean; onUseApp?: () => void }) {
  return (
    <div className="rounded-xl border border-line bg-sage-soft/60 px-3 py-2 text-sm dark:border-night-line dark:bg-night-line/60">
      <p className="flex items-start gap-2">
        <LuKeyboard className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span>{!confirm ? tr("So sprichst du auf dem Handy: Tippe ins Feld, wähle die norwegische Tastatur (Weltkugel oder Leertaste lange drücken) und tippe auf das Mikrofon der Tastatur.") : norwegian ? tr("So sprichst du auf dem Handy: Tippe ins Feld, wähle die norwegische Tastatur (Weltkugel oder Leertaste lange drücken) und tippe auf das Mikrofon der Tastatur. Sprich, dann bestätige mit dem Knopf darunter.") : tr("So sprichst du auf dem Handy: Tippe ins Feld und dann auf das Mikrofon der Tastatur. Sprich, dann tippe auf „Senden“.")}</span>
      </p>
      <details className="mt-1">
        <summary className="cursor-pointer text-forest-soft dark:text-night-muted">{tr("Kein Mikrofon auf der Tastatur oder keine norwegische Tastatur?")}</summary>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>{tr("Spracheingabe einschalten (Gboard): Tastatur-Einstellungen (Zahnrad) → „Spracheingabe“ → einschalten.")}</li>
          <li>{tr("Norwegisch hinzufügen (Gboard): Tastatur-Einstellungen → „Sprachen“ → „Tastatur hinzufügen“ → „Norwegisch (Bokmål)“. Bei anderen Tastaturen heißen die Menüs etwas anders.")}</li>
          <li>{tr("Warum die Tastatur? Die Diktierfunktion der Tastatur braucht keine Mikrofon-Freigabe für die App und funktioniert auch in der Handy-App ohne https.")}</li>
        </ul>
        {onUseApp ? (
          <Button variant="ghost" size="sm" className="-ml-2 mt-1" icon={LuMic} onClick={onUseApp}>{tr("Trotzdem das Mikrofon der App versuchen")}</Button>
        ) : null}
      </details>
    </div>
  );
}

/** Microphone button: records a sentence and returns the recognised text. */
export function MicButton({ onResult, onInterim, disabled, label = 'Sprechen', onUseDictation }: { onResult: (text: string) => void; onInterim?: (text: string) => void; disabled?: boolean; label?: string; /** iPhone: back to the keyboard dictation */ onUseDictation?: () => void }) {
  const [consent, setConsent] = useState(sttConsent);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const stopRef = useRef<((discard?: boolean) => void) | null>(null);
  useEffect(() => {
    return () => stopRef.current?.(true);
  }, []);
  if (sttAvailability() !== 'ok') return <SttUnavailable />;
  if (!consent) return <SttConsent onDone={() => setConsent(true)} />;
  return (
    <div className="space-y-2">
      <Button
        variant={listening ? 'danger' : 'primary'}
        icon={listening ? LuMicOff : LuMic}
        disabled={disabled}
        aria-pressed={listening}
        onClick={() => {
          if (listening) {
            stopRef.current?.();
            return;
          }
          setError('');
          releaseAudio();
          setListening(true);
          stopRef.current = recognize({
            onInterim: (t) => onInterim?.(t),
            onFinal: (t) => onResult(t),
            onError: (m) => setError(m),
            onEnd: () => {
              setListening(false);
              stopRef.current = null;
            },
          });
        }}
      >
        {listening ? tr("Zuhören … (klicken zum Beenden)") : label}
      </Button>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {onUseDictation && dictationDevice() ? (
        <Button variant="ghost" size="sm" className="-ml-2" icon={LuKeyboard} onClick={onUseDictation}>{tr("Lieber die Diktierfunktion der Tastatur nutzen")}</Button>
      ) : null}
    </div>
  );
}
