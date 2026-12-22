/**
 * Settings → read-aloud voice (only for this device, 0.12.3).
 * „Automatic“ uses the recordings, then Piper from your own PC, then the device voice (1.7.3).
 * Alternatively a specific Norwegian device voice – e.g. „Nora“ (female) on the iPhone.
 */
import { course } from '../../course/current.ts';
import { useEffect, useState } from 'react';
import { LuVolume2 } from 'react-icons/lu';
import { AUDIO_CACHE, isPhoneApp, autoReadEnabled, dialogueVoiceSummary, norwegianVoices, onVoicesChanged, piperOnly, preferredDeviceVoice, preferredServerVoice, prerenderInfo, serverTts, serverVoiceNames, setAutoRead, setPiperOnly, setPreferredDeviceVoice, setPreferredServerVoice, speak, stopSpeaking } from '../lib/tts.ts';
import { Button, Card, Field, Select } from './ui.tsx';
import { t } from '../i18n/index.ts';

const SAMPLE = course().id === 'de' ? 'Hallo! Ich heiße Lena. Willkommen bei Deutsch für Dich – jetzt können wir zusammen üben.' : 'Hei! Jeg heter Kari. Velkommen til Norsk for Deg – nå kan vi øve sammen.';

/**
 * If a male or female voice is missing, dialogues are only spoken with a changed pitch (feedback 2026-12-07).
 * Then shows how to add the missing voice to the device for free.
 */
export function DialogueVoiceHint() {
  const [, setTick] = useState(0);
  useEffect(() => onVoicesChanged(() => setTick((n) => n + 1)), []);
  const v = dialogueVoiceSummary();
  if (v.female + v.male + v.unknown === 0) return null;
  const missing = v.male === 0 ? 'male' : v.female === 0 ? 'female' : null;
  if (!missing) return null;
  return (
    <p className="rounded-xl bg-sand-soft px-3 py-2 text-sm text-forest dark:bg-sand/15 dark:text-night-text" data-testid="dialogue-voice-hint">
      {course().id === 'de'
        ? missing === 'male'
          ? t('Auf diesem Gerät gibt es keine männliche deutsche Stimme – Männerrollen klingen deshalb nur tiefer.')
          : t('Auf diesem Gerät gibt es keine weibliche deutsche Stimme – Frauenrollen klingen deshalb nur höher.')
        : missing === 'male'
        ? t('Auf diesem Gerät gibt es keine männliche norwegische Stimme – Männerrollen klingen deshalb nur tiefer. iPhone/iPad: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Norwegisch → „Henrik“ laden. Windows: in Microsoft Edge gibt es „Finn“. Danach die Seite neu laden.')
        : t('Auf diesem Gerät gibt es keine weibliche norwegische Stimme – Frauenrollen klingen deshalb nur höher. iPhone/iPad: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Norwegisch → „Nora“ laden. Windows: in Microsoft Edge gibt es „Pernille“ und „Iselin“. Danach die Seite neu laden.')}
    </p>
  );
}

/**
 * Phone app (0.23.0): recordings with Piper voices – stored when first played; here all at once for offline use.
 */
function PrerenderOffline() {
  const info = prerenderInfo();
  const [stored, setStored] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const count = async (): Promise<void> => {
    if (!info || !('caches' in window)) return;
    const have = new Set((await (await caches.open(AUDIO_CACHE)).keys()).map((r) => r.url));
    setStored(info.files.filter((f) => have.has(new URL(`${info.base}${f}`, window.location.href).href)).length);
  };
  useEffect(() => {
    void count();
  }, []);
  if (!info) return null;
  const total = info.files.length;
  const mb = info.bytes ? Math.round(info.bytes / 1024 / 1024) : null;
  const loadAll = async (): Promise<void> => {
    setBusy(true);
    setError(false);
    const cache = await caches.open(AUDIO_CACHE);
    const have = new Set((await cache.keys()).map((r) => r.url));
    const todo = info.files.map((k) => new URL(`${info.base}${k}`, window.location.href).href).filter((u) => !have.has(u));
    let failed = false;
    // four at a time; the service worker stores every file
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        for (let url = todo.shift(); url; url = todo.shift()) {
          try {
            const r = await fetch(url);
            if (!r.ok) failed = true;
            else if (!navigator.serviceWorker?.controller) await cache.put(url, r);
          } catch {
            failed = true;
          }
          setStored((n) => (n ?? 0) + 1);
        }
      }),
    );
    await count();
    setError(failed);
    setBusy(false);
  };
  return (
    <div className="mt-5 rounded-xl bg-sage-soft px-4 py-3 text-sm dark:bg-night-line" data-testid="prerender-offline">
      <p className="font-medium">{t('Aufnahmen mit Frauen- und Männerstimmen')}</p>
      <p className="mt-1 text-forest-soft dark:text-night-muted">
        {t('Dialoge, Hörtexte, Wörter und Beispielsätze sind mit natürlichen norwegischen Stimmen aufgenommen. Jede Aufnahme wird beim ersten Abspielen gespeichert – oder hier alle auf einmal für unterwegs ohne Internet.')}
      </p>
      <p className="mt-2" data-testid="prerender-count">
        {t('Offline gespeichert: {0} von {1}', { 0: Math.min(stored ?? 0, total), 1: total })}
      </p>
      <Button variant="secondary" size="sm" className="mt-2" loading={busy} disabled={busy || (stored ?? 0) >= total} onClick={() => void loadAll()}>
        {mb ? t('Alle Aufnahmen speichern (ca. {0} MB)', { 0: mb }) : t('Alle Aufnahmen speichern')}
      </Button>
      {error ? <p className="mt-2 text-danger">{t('Nicht alle Aufnahmen konnten geladen werden. Bitte später mit Internet noch einmal versuchen.')}</p> : null}
      {info.credits ? <p className="mt-3 text-xs text-forest-soft dark:text-night-muted" data-testid="prerender-credits">{info.credits}</p> : null}
    </div>
  );
}

export function VoiceSettings({ id }: { id?: string }) {
  const [, setTick] = useState(0);
  // Browsers often report their voices only after loading – then redraw
  useEffect(() => onVoicesChanged(() => setTick((n) => n + 1)), []);
  const voices = norwegianVoices();
  const wanted = preferredDeviceVoice();
  // PC version with Piper (1.1.0 again): the voices of the PC sound the same on every device
  const server = serverTts();
  const piper = serverVoiceNames();
  const recordings = prerenderInfo();
  const value = wanted && voices.some((v) => v.voiceURI === wanted) ? wanted : server && (!recordings || piperOnly()) ? `piper:${preferredServerVoice()}` : 'auto';
  const [auto, setAuto] = useState(autoReadEnabled);
  const choose = (v: string): void => {
    stopSpeaking();
    if (v.startsWith('piper:')) {
      setPreferredDeviceVoice(null);
      setPreferredServerVoice(Number(v.slice(6)));
      setPiperOnly(true);
    } else {
      setPiperOnly(false);
      setPreferredDeviceVoice(v === 'auto' ? null : v);
    }
    setTick((n) => n + 1);
  };
  const autoRead = (
    <label className="mt-5 flex items-start gap-3 text-sm">
      <input
        type="checkbox"
        className="mt-0.5 h-4 w-4 accent-fjord-strong"
        checked={auto}
        onChange={(e) => {
          setAutoRead(e.target.checked);
          setAuto(e.target.checked);
        }}
        data-testid="auto-read"
      />
      <span>
        <span className="block font-medium">{t('Automatisch vorlesen')}</span>
        <span className="text-forest-soft dark:text-night-muted">{t('Norwegische Sätze in Übungen, Karteikarten und Diktaten werden beim Erscheinen einmal vorgelesen. Der KI-Tutor hat dafür einen eigenen Schalter.')}</span>
      </span>
    </label>
  );
  // 0.23.1: phone app – only the Piper recordings, no device voices (no voice selection)
  if (isPhoneApp())
    return (
      <Card id={id} className="scroll-mt-28" data-testid="voice-settings-app">
        <h2 className="mb-1 font-semibold">{t('Vorlesestimme')}</h2>
        <p className="text-sm text-forest-soft dark:text-night-muted">{t('Die Handy-App liest mit aufgenommenen norwegischen Stimmen vor – Frauenrollen mit Frauenstimmen, Männerrollen mit Männerstimmen. Die Stimmen des Handys werden nicht verwendet.')}</p>
        <PrerenderOffline />
        {autoRead}
      </Card>
    );
  return (
    <Card id={id} className="scroll-mt-28">
      <h2 className="mb-1 font-semibold">{t('Vorlesestimme')}</h2>
      <p className="mb-4 text-sm text-forest-soft dark:text-night-muted">{t('Gilt nur für dieses Gerät, weil jedes Gerät andere Stimmen hat.')}</p>
      <Field label={t('Stimme')} htmlFor="s-voice" hint={value === 'auto' && recordings ? t(server ? 'Texte ohne Aufnahme liest Piper vom PC.' : 'Texte ohne Aufnahme liest die Stimme des Geräts.') : server ? t('Piper läuft auf deinem PC und klingt auf jedem Gerät gleich. In Dialogen sprechen Frauen- und Männerrollen automatisch mit passender Stimme.') : undefined}>
        <Select id="s-voice" value={value} onChange={(e: { target: { value: string } }) => choose(e.target.value)} data-testid="voice-select">
          {recordings ? <option value="auto">{t('Aufnahmen mit Frauen- und Männerstimmen (empfohlen)')}</option> : server ? null : <option value="auto">{t('Automatisch – beste norwegische Stimme des Geräts')}</option>}
          {piper.map((name, n) => (
            <option key={name} value={`piper:${n}`}>
              {t('Piper vom PC: {0}', { 0: t(name) })}
            </option>
          ))}
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {t('Gerät: {0}', { 0: `${v.name}${v.localService ? '' : ` (${t('online')})`}` })}
            </option>
          ))}
        </Select>
      </Field>
      {voices.length === 0 ? (
        <p className="mt-2 text-sm text-forest-soft dark:text-night-muted">{t('Auf diesem Gerät ist keine norwegische Stimme installiert. Anleitung unter „Hören“.')}</p>
      ) : null}
      <Button variant="secondary" size="sm" icon={LuVolume2} className="mt-3" onClick={() => speak(SAMPLE)}>
        {t('Probehören')}
      </Button>

      {recordings?.credits ? <p className="mt-3 text-xs text-forest-soft dark:text-night-muted" data-testid="prerender-credits">{recordings.credits}</p> : null}

      <div className="mt-3">
        <DialogueVoiceHint />
      </div>
      {autoRead}
    </Card>
  );
}
