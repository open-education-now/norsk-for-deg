/**
 * Speaking (S-01, S-02, KI-04): microphone after consent, repeat-aloud with speech recognition,
 * guided and free speaking dialogues as well as exam simulation with the AI tutor.
 * No pronunciation scoring – only what the speech recognition understood.
 */
import { course } from '../../course/current.ts';
import { useState } from 'react';
import { LuMessageSquarePlus, LuMic, LuPlay, LuShieldOff } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { errorMessage, post } from '../lib/api.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { navigate } from '../lib/router.tsx';
import { keyboardDictation, setSttConsent, sttAvailability, sttConsent } from '../lib/stt.ts';
import { setVoiceMode } from '../lib/voice-mode.ts';
import { Alert, Badge, Button, Card, ErrorBlock, Input, No, PageHeader, Spinner } from '../components/ui.tsx';
import { currentLevel, LevelSection } from '../components/LevelSection.tsx';
import { DictationHint, MicButton, SttConsent, SttUnavailable, useDictation, VoiceHint } from '../components/Speech.tsx';
import { useStarter } from '../components/StartSession.tsx';
import { GuidedDialogueView } from '../components/GuidedDialogue.tsx';
import { dialogueFor } from '../../course/find.ts';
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
        <Input id="mic-test" lang={course().tag} autoComplete="off" value={heard} onChange={(e: { target: { value: string } }) => setHeard(e.target.value)} placeholder={t("Hier erscheint, was du sagst")} />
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
  // 0.18.0: guided dialogue without AI (scenario id) – also in the HTML version and the phone app
  const [dialogueId, setDialogueId] = useState<string | null>(null);
  const aiReady = me.ai.configured;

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
  // 0.29.0: without AI only what works – scenarios with a guided dialogue
  const scenarios = data.scenarios.filter((s) => aiReady || dialogueFor(s.id));
  // 1.6.0: folded by level like „Hören“ (the page was over four phone screens long); this replaces the level filter
  const levelsOf = (items: { level: string }[]): string[] => [...new Set(items.map((x) => x.level))].sort();
  const current = currentLevel(levelsOf(data.sets), data.sets, (s) => s.stats.done === 0) ?? 'A0';
  const scenarioLevels = levelsOf(scenarios);
  const currentScenario = scenarioLevels.filter((l) => l <= current).at(-1) ?? scenarioLevels[0];
  return (
    <>
      <PageHeader eyebrow={t("Sprechtraining")} title={t("Sprechen")} subtitle={!aiReady ? t("Sätze nachsprechen und kurze Dialoge führen. Die App zeigt, welche Wörter erkannt wurden – sie bewertet nicht die Aussprache.") : t("Sätze nachsprechen, Dialoge mit dem KI-Tutor führen und eine mündliche Prüfung simulieren. Die Spracherkennung zeigt, was verstanden wurde – sie bewertet nicht die Aussprache.")} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          {dialogueId && dialogueFor(dialogueId) ? (
            <GuidedDialogueView
              key={dialogueId}
              dialogue={dialogueFor(dialogueId)!}
              title={t(data.scenarios.find((s) => s.id === dialogueId)?.title ?? '')}
              onClose={() => setDialogueId(null)}
            />
          ) : null}
          <Card>
            <h2 className="mb-1 font-semibold">{t("Nachsprechen")}</h2>
            <p className="mb-4 text-sm text-forest-soft dark:text-night-muted">{keyboardDictation() ? t("Hör dir den Satz an, sprich ihn mit der Diktierfunktion deiner Tastatur nach und sieh, welche Wörter erkannt wurden. Du kannst ihn auch eintippen.") : t("Hör dir den Satz an, sprich ihn nach und sieh, welche Wörter erkannt wurden. Ohne Mikrofon kannst du den Satz laut sprechen und anschließend tippen.")}</p>
            {starter.conflictUi}
            {starter.error ? <p className="mb-2 text-sm text-danger">{starter.error}</p> : null}
            <div className="space-y-3">
              {levelsOf(data.sets).map((lv) => {
                const inLevel = data.sets.filter((x) => x.level === lv);
                return (
                  <LevelSection key={lv} id={`speaking.repeat.${lv}`} level={lv} title={t('Niveau ') + lv} defaultOpen={lv === current} meta={<Badge tone="outline">{t('{0} von {1} geübt', { 0: inLevel.filter((x) => x.stats.done > 0).length, 1: inLevel.length })}</Badge>}>
                  <ul className="space-y-2">
                    {inLevel.map((s) => (
                      <li key={s.id} className="flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-line p-3 dark:border-night-line">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium">{t(s.title)}</p>
                          <p lang={course().tag} className="truncate text-xs text-forest-soft dark:text-night-muted">{s.sentences.map((x) => x.no).join(' · ')}</p>
                        </div>
                        {s.stats.done ? <Badge tone={s.stats.correct === s.stats.total ? 'success' : 'sand'}>{s.stats.correct}/{s.stats.total}</Badge> : null}
                        <Button size="sm" variant="secondary" icon={LuPlay} loading={starter.busy} onClick={() => void starter.start(10, { mode: 'practice', practiceId: s.id })}>{t("Üben")}</Button>
                      </li>
                    ))}
                  </ul>
                  </LevelSection>
                );
              })}
            </div>
          </Card>

          <Card>
            <h2 className="mb-1 font-semibold">{t("Sprechszenarien")}</h2>
            <p className="mb-4 text-sm text-forest-soft dark:text-night-muted">{!aiReady ? t("Café, Supermarkt, Wohnung, Arzt, Arbeitsplatz und Bewerbung: Du bekommst zu jeder Antwort Vorschläge und kannst sie anhören oder selbst sprechen.") : t("Café, Supermarkt, Wohnung, Arzt, Arbeitsplatz und Bewerbung: als geführter Dialog mit festen Antwortvorschlägen (auch ohne KI) oder frei mit dem KI-Tutor. Dazu ein freies Gespräch und eine Prüfungssimulation (nur mit KI).")}</p>
            {!aiReady && me.mode !== 'local' ? <Alert tone="info" className="mb-3">{t("Für freie Sprechdialoge wird die KI benötigt (AI_PROVIDER=ollama in .env). Die geführten Dialoge funktionieren auch ohne KI.")}</Alert> : null}
            {err ? <Alert tone="danger" className="mb-3">{err}</Alert> : null}
            <div className="space-y-3">
              {levelsOf(scenarios).map((lv) => {
                const inLevel = scenarios.filter((x) => x.level === lv);
                return (
                  <LevelSection key={lv} id={`speaking.scenes.${lv}`} level={lv} title={t('Niveau ') + lv} defaultOpen={lv === currentScenario} meta={<Badge tone="outline">{inLevel.length}</Badge>}>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {inLevel.map((s) => (
                      <li key={s.id} className="flex flex-col rounded-xl border border-line p-3 dark:border-night-line">
                        {aiReady ? <span className="text-xs text-forest-soft dark:text-night-muted">{KIND_LABEL[s.kind]}</span> : null}
                        <p className="font-medium">{t(s.title)}</p>
                        <p className="mb-3 flex-1 text-sm text-forest-soft dark:text-night-muted">{t(s.description)}</p>
                        <div className="flex flex-wrap gap-2">
                          {aiReady ? <Button size="sm" variant="secondary" icon={LuMessageSquarePlus} disabled={!!busy} loading={busy === s.id} onClick={() => void startScenario(s)}>{t("Mit KI-Tutor")}</Button> : null}
                          {dialogueFor(s.id) ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              icon={LuPlay}
                              onClick={() => {
                                setDialogueId(s.id);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                            >{t("Geführter Dialog")}</Button>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                  </LevelSection>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <LuMic className="h-4 w-4" aria-hidden />{keyboardDictation() ? t("Diktierfunktion testen") : t(" Mikrofon & Spracherkennung")}</h2>
            <MicSetup />
          </Card>
          <VoiceHint compact />
        </div>
      </div>
    </>
  );
}
