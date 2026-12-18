/**
 * Listening (H-01): level-appropriate dialogues with speech output, speed, sentence repetition,
 * optional transcript/translation, comprehension questions and dictations.
 */
import { course } from '../../course/current.ts';
import { useEffect, useRef, useState } from 'react';
import { LuCheck, LuEye, LuEyeOff, LuHeadphones, LuPlay, LuSquare, LuVolume2 } from 'react-icons/lu';
import { cx } from '../lib/format.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Link } from '../lib/router.tsx';
import { DEFAULT_RATE, speakLines, stopSpeaking } from '../lib/tts.ts';
import { Badge, Button, Card, EmptyState, ErrorBlock, No, PageHeader, Spinner } from '../components/ui.tsx';
import { RatePicker, useVoice, VoiceHint } from '../components/Speech.tsx';
import { currentLevel, LevelSection } from '../components/LevelSection.tsx';
import { DialogueVoiceHint } from '../components/VoiceSettings.tsx';
import { useStarter } from '../components/StartSession.tsx';
import { t } from '../i18n/index.ts';

interface Item {
  id: string;
  level: string;
  title: string;
  topic: string;
  situation: string;
  lines: { speaker: string; no: string; de: string }[];
  exerciseIds: string[];
  stats: { done: number; total: number; correct: number; lastAt: string | null };
}

const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

function Progress({ s }: { s: Item['stats'] }) {
  if (!s.done) return <Badge tone="outline">{t("neu")}</Badge>;
  if (s.done === s.total && s.correct === s.total) return <Badge tone="success">{t("alles richtig")}</Badge>;
  return <Badge tone="sand">{s.correct}/{s.total}{t(" richtig")}</Badge>;
}

export function ListeningPage() {
  useDocumentTitle(t("Hören"));
  const { data, error, loading, reload } = useApi<{ items: Item[] }>('/api/listening');
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const current = currentLevel(LEVELS, data.items, (i) => i.stats.done === 0);
  return (
    <>
      <PageHeader eyebrow={t("Hörverstehen")} title={t("Hören")} subtitle={t("Dialoge aus Alltag und Beruf – erst hören, dann Fragen beantworten und Sätze als Diktat aufschreiben. Tempo und Wiederholung bestimmst du selbst.")} />
      <div className="mb-6 space-y-3">
        <VoiceHint />
        <DialogueVoiceHint />
      </div>
      <div className="space-y-4">
        {LEVELS.map((lv) => {
          const items = data.items.filter((i) => i.level === lv);
          if (!items.length) return null;
          const finished = items.filter((i) => i.stats.done > 0).length;
          return (
            <LevelSection key={lv} id={`listening.${lv}`} level={lv} title={t("Niveau ") + lv} defaultOpen={lv === current} meta={<Badge tone={finished === items.length ? 'success' : 'outline'}>{t('{0} von {1} gehört', { 0: finished, 1: items.length })}</Badge>}>
              <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {items.map((i) => (
                  <li key={i.id} className="min-w-0">
                    <Link to={`/hoeren/${i.id}`} className="block rounded-2xl border border-line bg-white p-4 hover:bg-sage-soft/50 dark:border-night-line dark:bg-night dark:hover:bg-night-line">
                      <div className="flex items-start gap-3">
                        <LuHeadphones className="mt-1 h-5 w-5 shrink-0 text-fjord-strong dark:text-sage" aria-hidden />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-forest-soft dark:text-night-muted">{t(i.topic)}</p>
                          <p lang={course().tag} className="font-medium">{i.title}</p>
                          <p className="truncate text-sm text-forest-soft dark:text-night-muted">{t(i.situation)}</p>
                        </div>
                        <Progress s={i.stats} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </LevelSection>
          );
        })}
      </div>
    </>
  );
}

export function ListeningItemPage({ id }: { id: string }) {
  const { data, error, loading, reload } = useApi<{ items: Item[] }>('/api/listening');
  const item = data?.items.find((i) => i.id === id);
  useDocumentTitle(item ? t(`Hören: ${item.title}`) : t("Hören"));
  const voice = useVoice();
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  // Speed applies only to this dialogue (normal again for the next dialogue)
  const [rate, setRate] = useState(DEFAULT_RATE);
  const [showText, setShowText] = useState(false);
  const [showDe, setShowDe] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const starter = useStarter();
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!item)
    return (
      <EmptyState icon={LuHeadphones} title={t("Diesen Hörtext gibt es nicht")} action={<Link to="/hoeren" className="underline">{t("Zu allen Hörtexten")}</Link>} />
    );

  const playAll = (): void => {
    if (playing) {
      stopRef.current?.();
      return;
    }
    setPlaying(true);
    stopRef.current = speakLines(
      item.lines.map((l) => ({ text: l.no, speaker: l.speaker })),
      {
        rate,
        onLine: (i) => setCurrent(i),
        onEnd: () => {
          setPlaying(false);
          setCurrent(null);
        },
      },
    );
  };

  return (
    <>
      <PageHeader eyebrow={t(`Hören · ${item.level} · ${item.topic}`)} title={item.title} subtitle={t(item.situation)} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Button icon={playing ? LuSquare : LuPlay} onClick={playAll} disabled={!voice}>
              {playing ? t('Stopp') : t("Dialog abspielen")}
            </Button>
            <RatePicker value={rate} onChange={setRate} />
          </div>
          {!voice ? <VoiceHint /> : null}
          <div className="mb-3 flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" icon={showText ? LuEyeOff : LuEye} onClick={() => setShowText(!showText)} aria-expanded={showText}>
              {showText ? t("Transkript ausblenden") : t("Transkript anzeigen")}
            </Button>
            <Button variant="ghost" size="sm" icon={showDe ? LuEyeOff : LuEye} onClick={() => setShowDe(!showDe)} aria-expanded={showDe}>
              {showDe ? t("Übersetzung ausblenden") : t("Übersetzung anzeigen")}
            </Button>
          </div>
          <p className="mb-2 text-xs text-forest-soft dark:text-night-muted">{t("Tipp: Hör den Dialog zuerst ohne Text. Einzelne Sätze kannst du über das Lautsprecher-Symbol wiederholen.")}</p>
          <ol className="space-y-2">
            {item.lines.map((l, i) => (
              <li key={i} className={cx('flex items-start gap-2 rounded-xl p-2 transition-colors', current === i ? 'bg-sage-soft dark:bg-night-line' : '')}>
                <button
                  type="button"
                  disabled={!voice}
                  onClick={() => {
                    stopRef.current?.();
                    setCurrent(i);
                    // 1.2.1: the voice of this person, not always the same one
                    stopRef.current = speakLines([{ text: l.no, speaker: l.speaker }], { rate, cast: item.lines.map((x) => x.speaker), onEnd: () => setCurrent(null) });
                  }}
                  className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-full text-fjord-strong hover:bg-sage-soft disabled:opacity-40 dark:text-sage dark:hover:bg-night-line"
                  aria-label={t(`Satz ${i + 1} von ${l.speaker} wiederholen`)}
                >
                  <LuVolume2 className="h-4 w-4" aria-hidden />
                </button>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-forest-soft dark:text-night-muted">{l.speaker}</p>
                  {showText ? <No className="block">{l.no}</No> : <p className="text-sm italic text-forest-soft dark:text-night-muted">{t("Satz ")}{i + 1}</p>}
                  {showDe ? <p className="text-sm text-forest-soft dark:text-night-muted">{l.de}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </Card>
        <div className="space-y-4">
          <Card>
            <h2 className="mb-1 font-semibold">{t("Fragen & Diktat")}</h2>
            <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">
              {item.exerciseIds.length}{t(" Aufgaben: Verständnisfragen zum Dialog und Sätze zum Aufschreiben. Deine Antworten fließen in deinen Hör-Fortschritt ein.")}</p>
            {item.stats.done ? (
              <p className="mb-3 flex items-center gap-1 text-sm">
                <LuCheck className="h-4 w-4 text-success" aria-hidden />{t(" Zuletzt ")}{item.stats.correct}{t(" von ")}{item.stats.total}{t(" richtig")}</p>
            ) : null}
            {starter.conflictUi}
            {starter.error ? <p className="mb-2 text-sm text-danger">{starter.error}</p> : null}
            <Button icon={LuPlay} loading={starter.busy} onClick={() => void starter.start(10, { mode: 'practice', practiceId: item.id })}>{t("Aufgaben starten")}</Button>
          </Card>
          <Link to="/hoeren" className="text-sm underline">{t("← Alle Hörtexte")}</Link>
        </div>
      </div>
    </>
  );
}
