/**
 * Speech recognition via the browser's Web Speech API (S-01). Chosen this way by the user.
 * Important for privacy: the recording is usually sent to the vendor for recognition –
 * on the iPhone (all browsers there use Apple's recognition) to Apple, in Chrome to Google, in Edge to Microsoft. Therefore only use it after explicit consent;
 * the consent applies per browser and can be withdrawn at any time.
 * Nothing is recorded or stored – only the recognised text is used.
 */
import { getLang, t } from '../i18n/index.ts';

interface RecognitionResultList {
  length: number;
  [i: number]: { isFinal: boolean; 0: { transcript: string } };
}
interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: { resultIndex: number; results: RecognitionResultList }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

function ctor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type SttAvailability = 'ok' | 'unsupported' | 'insecure';

/** ok, not supported (e.g. Firefox) or insecure connection (http via Wi-Fi IP). */
export function sttAvailability(): SttAvailability {
  if (typeof window === 'undefined') return 'unsupported';
  if (!window.isSecureContext) return 'insecure';
  return ctor() ? 'ok' : 'unsupported';
}

// v2 (0.14.1): the consent text now also names Apple – anyone who consented before is asked once again
const CONSENT_KEY = 'norsk.sttConsent.v2';

export function sttConsent(): boolean {
  try {
    return window.localStorage.getItem(CONSENT_KEY) === 'yes';
  } catch {
    return false;
  }
}

export function setSttConsent(v: boolean): void {
  try {
    if (v) window.localStorage.setItem(CONSENT_KEY, 'yes');
    else window.localStorage.removeItem(CONSENT_KEY);
  } catch {
    // without storage the consent only lasts until reload
  }
}

const ERRORS: Record<string, string> = {
  'not-allowed': 'Der Mikrofonzugriff wurde blockiert. Erlaube ihn über das Schloss-Symbol in der Adressleiste.',
  'service-not-allowed': 'Der Browser erlaubt die Spracherkennung hier nicht.',
  'no-speech': 'Ich habe nichts gehört. Sprich etwas lauter oder näher am Mikrofon.',
  'audio-capture': 'Kein Mikrofon gefunden.',
  network: 'Der Spracherkennungsdienst des Browsers ist nicht erreichbar (Internetverbindung?).',
  aborted: '',
  'language-not-supported': 'Dein Browser erkennt diese Sprache nicht.',
};

/** „de“ stands for one's own language (= interface language: German or English), „no“ for Norwegian. */
export type MicLanguage = 'de' | 'no';
const MIC_LANG_KEY = 'norsk.micLang';
const langCode = (l: MicLanguage): string => (l === 'no' ? 'nb-NO' : getLang() === 'en' ? 'en-GB' : 'de-DE');

/** Language you speak in the tutor (default German). Exercises always recognise Norwegian. */
export function micLanguage(): MicLanguage {
  try {
    return window.localStorage.getItem(MIC_LANG_KEY) === 'no' ? 'no' : 'de';
  } catch {
    return 'de';
  }
}

export function setMicLanguage(v: MicLanguage): void {
  try {
    window.localStorage.setItem(MIC_LANG_KEY, v);
  } catch {
    // without storage the choice only lasts until reload
  }
}

/**
 * Timings against the iPhone problems (0.16.3): Safari often does not end a recognition by itself, sometimes never
 * reports „end“ and never marks results as final. Without these safeguards the microphone button stayed in
 * „listening“ after the first use and further taps did nothing.
 */
export const STT_TIMING = {
  /** stop after this much silence once something was heard */
  silenceMs: 2000,
  /** stop at the latest after this time */
  maxMs: 15000,
  /** if „end“ does not come after a stop, end it ourselves */
  endWatchdogMs: 1500,
};

/**
 * One recognition object for the whole page. Safari on the iPhone often only recognises with the first object it
 * created; every further `new webkitSpeechRecognition()` then hears nothing. A fresh object is only created when the
 * old one is stuck.
 */
let shared: Recognition | null = null;
/** the running recognition, so that a new start ends it cleanly first */
let active: { cancel: () => void } | null = null;

/** For tests: forget the shared object. */
export function resetRecognitionForTests(): void {
  active = null;
  shared = null;
}

/**
 * Starts a recognition (default Norwegian). Returns a stop function: without an argument the recognised text is
 * still delivered, `stop(true)` discards it (e.g. when the page is left).
 */
export function recognize(
  cb: { onInterim?: (text: string) => void; onFinal: (text: string) => void; onError?: (message: string) => void; onEnd?: () => void },
  language: MicLanguage = 'no',
): (discard?: boolean) => void {
  const C = ctor();
  if (!C) {
    cb.onError?.(t("Dein Browser unterstützt keine Spracherkennung."));
    cb.onEnd?.();
    return () => undefined;
  }
  // a recognition that is still running is ended first; its object is not reused (late events)
  if (active) {
    active.cancel();
    shared = null;
  }
  let rec = shared ?? new C();
  shared = rec;

  let finalText = '';
  let interimText = '';
  let ended = false;
  let stopRequested = false;
  const timers: ReturnType<typeof setTimeout>[] = [];
  let silenceTimer: ReturnType<typeof setTimeout> | null = null;
  const clearTimers = (): void => {
    for (const id of timers) clearTimeout(id);
    timers.length = 0;
    if (silenceTimer) clearTimeout(silenceTimer);
    silenceTimer = null;
  };
  const detach = (r: Recognition): void => {
    r.onresult = null;
    r.onerror = null;
    r.onend = null;
  };
  const finish = (deliver: boolean): void => {
    if (ended) return;
    ended = true;
    clearTimers();
    detach(rec);
    if (active === handle) active = null;
    // Safari sometimes never marks results as final – then the last interim text counts
    const text = (finalText + interimText).trim();
    if (deliver && text) cb.onFinal(text);
    cb.onEnd?.();
  };
  const requestStop = (): void => {
    if (ended || stopRequested) return;
    stopRequested = true;
    try {
      rec.stop();
    } catch {
      // already stopped
    }
    timers.push(
      setTimeout(() => {
        // „end“ did not come: free the object and finish ourselves
        try {
          rec.abort();
        } catch {
          // already ended
        }
        if (shared === rec) shared = null;
        finish(true);
      }, STT_TIMING.endWatchdogMs),
    );
  };
  const handle = {
    cancel: () => {
      // finish first (detaches the handlers), so that the „end“ of abort() delivers nothing
      const r = rec;
      finish(false);
      try {
        r.abort();
      } catch {
        // already ended
      }
    },
  };

  const attach = (r: Recognition): void => {
    r.lang = langCode(language);
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]!;
        if (res.isFinal) finalText += res[0].transcript;
        else interim += res[0].transcript;
      }
      interimText = interim;
      const shown = (finalText + interim).trim();
      if (shown) cb.onInterim?.(shown);
      // after a pause in speaking end it ourselves (Safari often keeps listening)
      if (silenceTimer) clearTimeout(silenceTimer);
      silenceTimer = setTimeout(requestStop, STT_TIMING.silenceMs);
    };
    r.onerror = (e) => {
      // „aborted“ after our own stop is normal; without a stop the user should know that it was interrupted
      if (e.error === 'aborted' && stopRequested) return;
      const raw = e.error === 'aborted' ? 'Die Spracherkennung wurde unterbrochen. Tippe noch einmal auf das Mikrofon.' : ERRORS[e.error];
      const msg = raw === undefined ? t(`Spracherkennung fehlgeschlagen (${e.error}).`) : raw && t(raw);
      if (msg) cb.onError?.(msg);
      // after an error the object may be unusable (iPhone) – create a new one next time
      if (e.error !== 'no-speech' && shared === r) shared = null;
    };
    r.onend = () => finish(true);
  };

  attach(rec);
  try {
    rec.start();
  } catch {
    // the shared object is still busy or broken: try once with a new one
    detach(rec);
    rec = new C();
    shared = rec;
    attach(rec);
    try {
      rec.start();
    } catch {
      shared = null;
      ended = true;
      cb.onError?.(t("Die Spracherkennung konnte nicht gestartet werden."));
      cb.onEnd?.();
      return () => undefined;
    }
  }
  active = handle;
  timers.push(setTimeout(requestStop, STT_TIMING.maxMs));
  return (discard = false) => (discard ? handle.cancel() : requestStop());
}
