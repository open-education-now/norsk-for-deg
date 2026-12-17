/**
 * Speech recognition via the browser's Web Speech API (S-01). Chosen this way by the user.
 * Important for privacy: the recording is usually sent to the vendor for recognition –
 * on the iPhone (all browsers there use Apple's recognition) to Apple, in Chrome to Google, in Edge to Microsoft. Therefore only use it after explicit consent;
 * the consent applies per browser and can be withdrawn at any time.
 * Nothing is recorded or stored – only the recognised text is used.
 */
import { course } from '../../course/current.ts';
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
const langCode = (l: MicLanguage): string => (l === 'no' ? course().speechLang : getLang() === 'en' ? 'en-GB' : getLang() === 'no' ? 'nb-NO' : 'de-DE');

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

/** Callbacks of a recognition. */
export interface RecognizeCallbacks {
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onError?: (message: string) => void;
  onEnd?: () => void;
}

export const STT_TIMING = {
  /** other browsers: stop after this much silence once something was heard */
  silenceMs: 2000,
  /** other browsers: stop at the latest after this time */
  maxMs: 15000,
  /** other browsers: if „end“ does not come after a stop, end it ourselves */
  endWatchdogMs: 1500,
  /** iPhone: start the recognition this long after the spoken cue has ended */
  appleAfterCueMs: 300,
  /** iPhone: if the cue reports no end, start anyway after this time */
  appleCueFallbackMs: 3000,
  /** iPhone: free the button after this time even if Safari reports no end (the recognition itself is not cut) */
  appleMaxMs: 20000,
  /** iPhone: wait at most this long for a still running recognition before starting the next one */
  appleWaitMs: 4000,
};

/**
 * iPhone/iPad (all browsers there use Safari's engine). Since iOS 26.6 / 27 there is an open WebKit bug
 * (https://bugs.webkit.org/show_bug.cgi?id=321436): after the first recognition every further one starts, the
 * microphone indicator lights up, but nothing is recognised – until the app is closed. According to several reports
 * it helps to let the device speak a short phrase before each further recognition, to start right after its end,
 * and to never cut a recognition with stop()/abort() (once cut, all later ones stay deaf).
 */
export function isAppleMobile(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints ?? 0) > 1);
}

/** Android phone or tablet (0.25.0: uses the keyboard dictation like the iPhone – owner's decision). */
export function isAndroid(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent || '');
}

/** Phones/tablets that speak via the keyboard dictation by default: iPhone/iPad and (since 0.25.0) Android. */
export function dictationDevice(): boolean {
  return isAppleMobile() || isAndroid();
}

/** iPhone: number of recognitions started since the page was loaded (the first one needs no cue) */
let appleSessions = 0;
/** iPhone: a recognition is still running in the browser (even if the button was already released) */
let appleNativeRunning = false;
/** other browsers: the running recognition, so that a new start ends it cleanly first */
let active: { cancel: () => void } | null = null;

/** For tests: reset the state kept per page. */
export function resetRecognitionForTests(): void {
  active = null;
  appleSessions = 0;
  appleNativeRunning = false;
}

function configure(r: Recognition, language: MicLanguage): void {
  r.lang = langCode(language);
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
}

function errorMessage(code: string): string {
  const raw = code === 'aborted' ? 'Die Spracherkennung wurde unterbrochen. Tippe noch einmal auf das Mikrofon.' : ERRORS[code];
  return raw === undefined ? t(`Spracherkennung fehlgeschlagen (${code}).`) : raw && t(raw);
}

/** iPhone: the device speaks a short cue („Jetzt du.“) – afterwards the recognition hears again. */
function speakCue(done: () => void): void {
  const w = window as unknown as { speechSynthesis?: SpeechSynthesis; SpeechSynthesisUtterance?: typeof SpeechSynthesisUtterance };
  let called = false;
  const once = (): void => {
    if (called) return;
    called = true;
    done();
  };
  if (!w.speechSynthesis || !w.SpeechSynthesisUtterance) return once();
  try {
    const u = new w.SpeechSynthesisUtterance(t('Jetzt du.'));
    u.lang = getLang() === 'en' ? 'en-GB' : 'de-DE';
    u.rate = 1.1;
    u.onend = once;
    u.onerror = once;
    setTimeout(once, STT_TIMING.appleCueFallbackMs);
    w.speechSynthesis.cancel();
    w.speechSynthesis.speak(u);
  } catch {
    once();
  }
}

/** iPhone path: never cut the recognition, cue before every further one. */
function recognizeApple(C: RecognitionCtor, cb: RecognizeCallbacks, language: MicLanguage): (discard?: boolean) => void {
  let finalText = '';
  let interimText = '';
  let ended = false;
  let discarded = false;
  const timers: ReturnType<typeof setTimeout>[] = [];
  // ends only the display (button free again); the recognition in the browser ends by itself
  const finish = (deliver: boolean): void => {
    if (ended) return;
    ended = true;
    for (const id of timers) clearTimeout(id);
    const text = (finalText + interimText).trim();
    if (deliver && !discarded && text) cb.onFinal(text);
    cb.onEnd?.();
  };
  const rec = new C();
  configure(rec, language);
  rec.onresult = (e) => {
    if (ended) return;
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i]!;
      if (res.isFinal) finalText += res[0].transcript;
      else interim += res[0].transcript;
    }
    interimText = interim;
    const shown = (finalText + interim).trim();
    if (shown) cb.onInterim?.(shown);
  };
  rec.onerror = (e) => {
    if (ended) return;
    const msg = errorMessage(e.error);
    if (msg) cb.onError?.(msg);
  };
  rec.onend = () => {
    appleNativeRunning = false;
    finish(true);
  };
  const begin = (): void => {
    if (ended) return;
    try {
      rec.start();
    } catch {
      cb.onError?.(t("Die Spracherkennung konnte nicht gestartet werden."));
      finish(false);
      return;
    }
    appleNativeRunning = true;
    appleSessions++;
    timers.push(setTimeout(() => finish(true), STT_TIMING.appleMaxMs));
  };
  // a recognition still running in the browser must end first (it is never cut)
  const whenFree = (go: () => void): void => {
    const started = Date.now();
    const check = (): void => {
      if (ended) return;
      if (!appleNativeRunning || Date.now() - started >= STT_TIMING.appleWaitMs) go();
      else timers.push(setTimeout(check, 100));
    };
    check();
  };
  if (appleSessions === 0 && !appleNativeRunning) begin(); // the first one works directly (and starts in the tap)
  else whenFree(() => speakCue(() => timers.push(setTimeout(begin, STT_TIMING.appleAfterCueMs))));
  // tap on „stop“: take what was heard so far, but do not cut the recognition (that would make the next ones deaf)
  return (discard = false) => {
    if (discard) discarded = true;
    finish(!discard);
  };
}

/** Other browsers (Chrome, Edge, Android): stop after silence, own end if the browser reports none. */
function recognizeDefault(C: RecognitionCtor, cb: RecognizeCallbacks, language: MicLanguage): (discard?: boolean) => void {
  active?.cancel();
  const rec = new C();
  configure(rec, language);
  let finalText = '';
  let interimText = '';
  let ended = false;
  let stopRequested = false;
  const timers: ReturnType<typeof setTimeout>[] = [];
  let silenceTimer: ReturnType<typeof setTimeout> | null = null;
  const finish = (deliver: boolean): void => {
    if (ended) return;
    ended = true;
    for (const id of timers) clearTimeout(id);
    if (silenceTimer) clearTimeout(silenceTimer);
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
    if (active === handle) active = null;
    // some browsers never mark results as final – then the last interim text counts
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
        try {
          rec.abort();
        } catch {
          // already ended
        }
        finish(true);
      }, STT_TIMING.endWatchdogMs),
    );
  };
  const handle = {
    cancel: () => {
      // finish first (detaches the handlers), so that the „end“ of abort() delivers nothing
      finish(false);
      try {
        rec.abort();
      } catch {
        // already ended
      }
    },
  };
  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i]!;
      if (res.isFinal) finalText += res[0].transcript;
      else interim += res[0].transcript;
    }
    interimText = interim;
    const shown = (finalText + interim).trim();
    if (shown) cb.onInterim?.(shown);
    if (silenceTimer) clearTimeout(silenceTimer);
    silenceTimer = setTimeout(requestStop, STT_TIMING.silenceMs);
  };
  rec.onerror = (e) => {
    // „aborted“ after our own stop is normal; without a stop the user should know that it was interrupted
    if (e.error === 'aborted' && stopRequested) return;
    const msg = errorMessage(e.error);
    if (msg) cb.onError?.(msg);
  };
  rec.onend = () => finish(true);
  try {
    rec.start();
  } catch {
    ended = true;
    cb.onError?.(t("Die Spracherkennung konnte nicht gestartet werden."));
    cb.onEnd?.();
    return () => undefined;
  }
  active = handle;
  timers.push(setTimeout(requestStop, STT_TIMING.maxMs));
  return (discard = false) => (discard ? handle.cancel() : requestStop());
}

/**
 * Starts a recognition (default Norwegian). Returns a stop function: without an argument the recognised text is
 * still delivered, `stop(true)` discards it (e.g. when the page is left).
 */
export function recognize(cb: RecognizeCallbacks, language: MicLanguage = 'no'): (discard?: boolean) => void {
  const C = ctor();
  if (!C) {
    cb.onError?.(t("Dein Browser unterstützt keine Spracherkennung."));
    cb.onEnd?.();
    return () => undefined;
  }
  return isAppleMobile() ? recognizeApple(C, cb, language) : recognizeDefault(C, cb, language);
}

/**
 * iPhone/iPad (0.16.6): the app's own microphone stays unreliable because of WebKit bug 321436 – by default the
 * keyboard dictation (Apple's dictation, microphone key on the keyboard) is used instead. It is not affected by the
 * bug and also works without https. „app“ = try the app's microphone anyway (choice per device).
 */
export type AppleMicMode = 'dictation' | 'app';
const APPLE_MIC_KEY = 'norsk.iosMic';

export function appleMicMode(): AppleMicMode {
  try {
    return window.localStorage.getItem(APPLE_MIC_KEY) === 'app' ? 'app' : 'dictation';
  } catch {
    return 'dictation';
  }
}

export function setAppleMicMode(v: AppleMicMode): void {
  try {
    window.localStorage.setItem(APPLE_MIC_KEY, v);
  } catch {
    // without storage the choice only lasts until reload
  }
}

/** Use the keyboard dictation instead of the app's microphone? (iPhone/iPad and Android, by default yes) */
export function keyboardDictation(): boolean {
  return dictationDevice() && appleMicMode() === 'dictation';
}
