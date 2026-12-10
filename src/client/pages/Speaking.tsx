/**
 * Speaking (S-01, S-02, KI-04): microphone after consent, repeat-aloud with speech recognition,
 * guided and free speaking dialogues as well as exam simulation with the AI tutor.
 * No pronunciation scoring – only what the speech recognition understood.
 */
import { useState } from 'react';
import { LuMessageSquarePlus, LuMic, LuPlay, LuShieldOff } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { errorMessage, post } from '../lib/api.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { navigate } from '../lib/router.tsx';
import { setSttConsent, sttAvailability, sttConsent } from '../lib/stt.ts';
import { setVoiceMode } from '../lib/voice-mode.ts';
import { Alert, Badge, Button, Card, ErrorBlock, Input, No, PageHeader, Select, Spinner } from '../components/ui.tsx';
import { DictationHint, MicButton, SttConsent, SttUnavailable, useDictation, VoiceHint } from '../components/Speech.tsx';
import { useStarter } from '../components/StartSession.tsx';
import { t, translated } from '../i18n/index.ts';

interface SpeakingSet {
  id: string;
  level: string;
  title: string;
  topic: string;
  sentences: { no: string; de: string }[];
  stats: { done: number; total: number; correct: number };
}
interface Scenario {
  id: string;
  title: string;
  level: string;
  kind: 'guided' | 'free' | 'exam';
  description: string;
  prompt: string;
}

const KIND_LABEL: Record<Scenario['kind'], string> = translated({ guided: 'Geführter Dialog', free: 'Freies Gespräch', exam: 'Prüfungssimulation' });

function MicSetup() {
  const [consent, setConsent] = useState(sttConsent);
  const [heard, setHeard] = useState('');
  const [dictation, setDictation] = useDictation();
  const avail = sttAvailability();
  // iPhone (0.16.6): keyboard dictation – needs neither https nor the consent for the app's microphone
  if (dictation)
    return (
      <div className="space-y-3">
        <label htmlFor="mic-test" className="block text-sm">{t("Teste die Diktierfunktion: Tippe ins Feld und sag zum Beispiel ")}<No className="font-medium">„Hei, jeg heter …“</No>.</label>
        <Input id="mic-test" lang="nb" autoComplete="off" value={heard} onChange={(e: { target: { value: string } }) => setHeard(e.target.value)} placeholder={t("Hier erscheint, was du sagst")} />
        <DictationHint confirm={false} onUseApp={() => setDictation('app')} />
      </div>
    );
  if (avail !== 'ok') return <SttUnavailable />;
  if (!consent) return <SttConsent onDone={() => setConsent(true)} />;
  return (
    <div className="space-y-3">
      <p className="text-sm">{t("Teste dein Mikrofon: Klick auf den Knopf und sag zum Beispiel ")}<No className="font-medium">„Hei, jeg heter …“</No>.</p>
      <MicButton label={t("Mikrofon testen")} onInterim={setHeard} onResult={setHeard} onUseDictation={() => setDictation('dictation')} />
      {heard ? (
        <p className="text-sm">{t("Erkannt: ")}<No className="font-medium">„{heard}“</No>
        </p>
      ) : null}
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2"
        icon={LuShieldOff}
        onClick={() => {
          setSttConsent(false);
          setConsent(false);
          setHeard('');
        }}
      >{t("Einwilligung widerrufen")}</Button>
    </div>
  );
}

export function SpeakingPage() {
  useDocumentTitle('Sprechen');
  const { me } = useApp();
  const { data, error, loading, reload } = useApi<{ sets: SpeakingSet[]; scenarios: Scenario[] }>('/api/speaking');
  const starter = useStarter();
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const aiReady = me.ai.configured && me.mode !== 'local';

  const startScenario = async (s: Scenario): Promise<void> => {
    setBusy(s.id);
    setErr('');
    try {
      // The tutor opens the exercise itself; the scenario is in the system prompt on the server
      const c = await post<{ id: string }>('/api/tutor/conversations', { scenarioId: `sp:${s.id}`, title: t('Sprechen: {0}', { 0: t(s.title) }).slice(0, 80) });
      setVoiceMode(true);
      navigate(`/tutor/${c.id}`);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy('');
    }
  };

  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const levels = [...new Set([...data.sets, ...data.scenarios].map((x) => x.level))].sort();
  const sets = data.sets.filter((s) => !levelFilter || s.level === levelFilter);
  const scenarios = data.scenarios.filter((s) => !levelFilter || s.level === levelFilter);
  return (
    <>
      <PageHeader eyebrow={t("Sprechtraining")} title={t("Sprechen")} subtitle={t("Sätze nachsprechen, Dialoge mit dem KI-Tutor führen und eine mündliche Prüfung simulieren. Die Spracherkennung zeigt, was verstanden wurde – sie bewertet nicht die Aussprache.")} />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label htmlFor="speak-level" className="text-sm font-medium">{t("Niveau:")}</label>
        <Select id="speak-level" value={levelFilter} onChange={(e: { target: { value: string } }) => setLevelFilter(e.target.value)} className="w-auto">
          <option value="">{t("Alle Niveaus")}</option>
          {levels.map((lv) => <option key={lv} value={lv}>{lv}</option>)}
        </Select>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <Card>
            <h2 className="mb-1 font-semibold">{t("Nachsprechen")}</h2>
            <p className="mb-4 text-sm text-forest-soft dark:text-night-muted">{t("Hör dir den Satz an, sprich ihn nach und sieh, welche Wörter erkannt wurden. Ohne Mikrofon kannst du den Satz laut sprechen und anschließend tippen.")}</p>
            {starter.conflictUi}
            {starter.error ? <p className="mb-2 text-sm text-danger">{starter.error}</p> : null}
            <ul className="space-y-2">
              {sets.map((s) => (
                <li key={s.id} className="flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-line p-3 dark:border-night-line">
                  <Badge tone="outline">{s.level}</Badge>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{t(s.title)}</p>
                    <p lang="nb" className="truncate text-xs text-forest-soft dark:text-night-muted">{s.sentences.map((x) => x.no).join(' · ')}</p>
                  </div>
                  {s.stats.done ? <Badge tone={s.stats.correct === s.stats.total ? 'success' : 'sand'}>{s.stats.correct}/{s.stats.total}</Badge> : null}
                  <Button size="sm" variant="secondary" icon={LuPlay} loading={starter.busy} onClick={() => void starter.start(10, { mode: 'practice', practiceId: s.id })}>{t("Üben")}</Button>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <h2 className="mb-1 font-semibold">{t("Sprechen mit dem KI-Tutor")}</h2>
            <p className="mb-4 text-sm text-forest-soft dark:text-night-muted">{t("Szenarien für Café, Supermarkt, Wohnung, Arzt, Bewerbung und Arbeitsplatz, ein freies Gespräch und eine Prüfungssimulation. Im Tutor sprichst du per Mikrofon; die Antworten werden vorgelesen (abschaltbar). Am Ende kannst du das Gespräch auswerten lassen.")}</p>
            {!aiReady ? <Alert tone="info" className="mb-3">{me.mode === 'local' ? t("In der HTML-Version gibt es keine KI. Nutze dafür die Vollversion (start.bat).") : t("Für Sprechdialoge wird die KI benötigt (AI_PROVIDER=ollama in .env).")}</Alert> : null}
            {err ? <Alert tone="danger" className="mb-3">{err}</Alert> : null}
            <ul className="grid gap-2 sm:grid-cols-2">
              {scenarios.map((s) => (
                <li key={s.id} className="flex flex-col rounded-xl border border-line p-3 dark:border-night-line">
                  <div className="mb-1 flex items-center gap-2">
                    <Badge tone="outline">{s.level}</Badge>
                    <span className="text-xs text-forest-soft dark:text-night-muted">{KIND_LABEL[s.kind]}</span>
                  </div>
                  <p className="font-medium">{t(s.title)}</p>
                  <p className="mb-3 flex-1 text-sm text-forest-soft dark:text-night-muted">{t(s.description)}</p>
                  <Button size="sm" variant="secondary" icon={LuMessageSquarePlus} disabled={!aiReady || !!busy} loading={busy === s.id} onClick={() => void startScenario(s)}>{t("Starten")}</Button>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <LuMic className="h-4 w-4" aria-hidden />{t(" Mikrofon & Spracherkennung")}</h2>
            <MicSetup />
          </Card>
          <VoiceHint compact />
        </div>
      </div>
    </>
  );
}
