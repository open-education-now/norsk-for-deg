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

/** Starts a recognition (default Norwegian). Returns a stop function. */
export function recognize(
  cb: { onInterim?: (text: string) => void; onFinal: (text: string) => void; onError?: (message: string) => void; onEnd?: () => void },
  language: MicLanguage = 'no',
): () => void {
  const C = ctor();
  if (!C) {
    cb.onError?.(t("Dein Browser unterstützt keine Spracherkennung."));
    cb.onEnd?.();
    return () => undefined;
  }
  const rec = new C();
  rec.lang = langCode(language);
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  let finalText = '';
  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i]!;
      if (r.isFinal) finalText += r[0].transcript;
      else interim += r[0].transcript;
    }
    if (interim) cb.onInterim?.(finalText + interim);
  };
  rec.onerror = (e) => {
    const raw = ERRORS[e.error];
    const msg = raw === undefined ? t(`Spracherkennung fehlgeschlagen (${e.error}).`) : raw && t(raw);
    if (msg) cb.onError?.(msg);
  };
  rec.onend = () => {
    if (finalText.trim()) cb.onFinal(finalText.trim());
    cb.onEnd?.();
  };
  try {
    rec.start();
  } catch {
    cb.onError?.(t("Die Spracherkennung konnte nicht gestartet werden."));
    cb.onEnd?.();
  }
  return () => rec.stop();
}
