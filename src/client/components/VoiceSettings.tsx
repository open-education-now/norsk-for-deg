/**
 * Settings → read-aloud voice (only for this device, 0.12.3).
 * „Automatic“ uses Piper from your own PC, otherwise the device voice.
 * Alternatively a specific Norwegian device voice – e.g. „Nora“ (female) on the iPhone.
 */
import { useEffect, useState } from 'react';
import { LuRefreshCw, LuVolume2 } from 'react-icons/lu';
import { autoReadEnabled, dialogueVoiceSummary, norwegianVoices, onVoicesChanged, preferredDeviceVoice, preferredServerVoice, refreshVoices, roleVoice, serverTts, serverVoiceNames, setAutoRead, setPreferredDeviceVoice, setPreferredServerVoice, setRoleVoice, speak, speakRoleSample, stopSpeaking, voiceQuality } from '../lib/tts.ts';
import { voiceGender, type Gender } from '../../domain/voice-gender.ts';
import { Button, Card, Field, Select } from './ui.tsx';
import { t } from '../i18n/index.ts';

const SAMPLE = 'Hei! Jeg heter Kari. Velkommen til Norsk for Deg – nå kan vi øve sammen.';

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
      {missing === 'male'
        ? t('Auf diesem Gerät gibt es keine männliche norwegische Stimme – Männerrollen klingen deshalb nur tiefer. iPhone/iPad: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Norwegisch → „Henrik“ laden. Windows: in Microsoft Edge gibt es „Finn“. Danach die Seite neu laden.')
        : t('Auf diesem Gerät gibt es keine weibliche norwegische Stimme – Frauenrollen klingen deshalb nur höher. iPhone/iPad: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Norwegisch → „Nora“ laden. Windows: in Microsoft Edge gibt es „Pernille“ und „Iselin“. Danach die Seite neu laden.')}
    </p>
  );
}

/** Name of a device voice for lists: with „weiblich/männlich“ if known and „online“ for network voices. */
function voiceLabel(v: SpeechSynthesisVoice): string {
  const g = voiceGender(v.name);
  const extra = [g === 'f' ? t('weiblich') : g === 'm' ? t('männlich') : '', v.localService ? '' : t('online')].filter(Boolean).join(', ');
  return extra ? `${v.name} (${extra})` : v.name;
}

/** Voice for female or male roles in dialogues (0.22.0). */
function RoleVoice({ g, voices, piper, onChange }: { g: Gender; voices: SpeechSynthesisVoice[]; piper: string[]; onChange: () => void }) {
  const stored = roleVoice(g);
  const known = stored && (voices.some((v) => v.voiceURI === stored) || (stored.startsWith('piper:') && Number(stored.slice(6)) < piper.length));
  const value = known ? stored : 'auto';
  // matching voices first: female voices for women, male voices for men, then by quality
  const sorted = [...voices].sort((a, b) => Number(voiceGender(b.name) === g) - Number(voiceGender(a.name) === g) || voiceQuality(b) - voiceQuality(a));
  const id = `s-role-${g}`;
  return (
    <div>
      <Field label={g === 'f' ? t('Stimme für Frauenrollen') : t('Stimme für Männerrollen')} htmlFor={id}>
        <Select
          id={id}
          value={value}
          data-testid={`role-voice-${g}`}
          onChange={(e: { target: { value: string } }) => {
            stopSpeaking();
            setRoleVoice(g, e.target.value === 'auto' ? null : e.target.value);
            onChange();
          }}
        >
          <option value="auto">{t('Automatisch')}</option>
          {piper.map((name, i) => (
            <option key={name} value={`piper:${i}`}>
              {t('Piper vom PC: {0}', { 0: t(name) })}
            </option>
          ))}
          {sorted.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {t('Gerät: {0}', { 0: voiceLabel(v) })}
            </option>
          ))}
        </Select>
      </Field>
      <Button variant="ghost" size="sm" icon={LuVolume2} className="mt-1" onClick={() => speakRoleSample(g)}>
        {g === 'f' ? t('Frauenstimme probehören') : t('Männerstimme probehören')}
      </Button>
    </div>
  );
}

export function VoiceSettings({ id }: { id?: string }) {
  const [, setTick] = useState(0);
  // Browsers often report their voices only after loading – then redraw
  useEffect(() => onVoicesChanged(() => setTick((n) => n + 1)), []);
  const voices = norwegianVoices();
  const wanted = preferredDeviceVoice();
  const server = serverTts();
  const piper = serverVoiceNames();
  const value = wanted && voices.some((v) => v.voiceURI === wanted) ? wanted : server ? `piper:${preferredServerVoice()}` : 'auto';
  const [auto, setAuto] = useState(autoReadEnabled);
  const choose = (v: string): void => {
    stopSpeaking();
    if (v.startsWith('piper:')) {
      setPreferredDeviceVoice(null);
      setPreferredServerVoice(Number(v.slice(6)));
    } else setPreferredDeviceVoice(v === 'auto' ? null : v);
    setTick((n) => n + 1);
  };
  return (
    <Card id={id} className="scroll-mt-28">
      <h2 className="mb-1 font-semibold">{t('Vorlesestimme')}</h2>
      <p className="mb-4 text-sm text-forest-soft dark:text-night-muted">{t('Gilt nur für dieses Gerät, weil jedes Gerät andere Stimmen hat.')}</p>
      <Field label={t('Stimme')} htmlFor="s-voice" hint={server ? t('Piper läuft auf deinem PC und klingt auf jedem Gerät gleich. In Dialogen sprechen Frauen- und Männerrollen automatisch mit passender Stimme.') : t('Ohne Piper liest immer die Stimme des Geräts vor.')}>
        <Select id="s-voice" value={value} onChange={(e: { target: { value: string } }) => choose(e.target.value)} data-testid="voice-select">
          {server ? (
            piper.map((name, i) => (
              <option key={name} value={`piper:${i}`}>
                {t('Piper vom PC: {0}', { 0: t(name) })}
              </option>
            ))
          ) : (
            <option value="auto">{t('Automatisch – beste norwegische Stimme des Geräts')}</option>
          )}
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

      {/* 0.22.0: voices found on this device and the voices for female/male roles in dialogues */}
      <div className="mt-6 border-t border-line pt-5 dark:border-night-line" data-testid="dialogue-voices">
        <h3 className="mb-1 font-semibold">{t('Stimmen in Dialogen')}</h3>
        <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">{t('Zwei Personen im Dialog sprechen immer mit verschiedenen Stimmen. Gibt es nur eine Stimme, klingt die zweite Person deutlich höher oder tiefer.')}</p>
        <div className="mb-3 rounded-xl bg-sage-soft px-3 py-2 text-sm dark:bg-night-line" data-testid="found-voices">
          <span className="font-medium">{t('Gefundene norwegische Stimmen auf diesem Gerät:')}</span>{' '}
          {voices.length ? voices.map((v) => voiceLabel(v)).join(' · ') : t('keine')}
          <button type="button" className="ml-2 inline-flex items-center gap-1 font-medium text-fjord-strong underline-offset-2 hover:underline dark:text-sage" onClick={() => { refreshVoices(); setTick((n) => n + 1); }}>
            <LuRefreshCw className="h-3.5 w-3.5" aria-hidden />
            {t('Neu suchen')}
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {(['f', 'm'] as const).map((g) => (
            <RoleVoice key={g} g={g} voices={voices} piper={server ? piper : []} onChange={() => setTick((n) => n + 1)} />
          ))}
        </div>
        <div className="mt-3">
          <DialogueVoiceHint />
        </div>
      </div>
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
    </Card>
  );
}
