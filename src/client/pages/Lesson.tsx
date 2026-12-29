/** Lesson detail: goals, introduction, examples, reading text, vocabulary, start. */
import { RichText } from '../components/RichText.tsx';
import { LuCheck, LuLock, LuPlay, LuRotateCcw } from 'react-icons/lu';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Link } from '../lib/router.tsx';
import { pct, POS_LABELS } from '../lib/format.ts';
import { Alert, Badge, Button, Card, ErrorBlock, No, PageHeader, SpeakButton, Spinner } from '../components/ui.tsx';
import { useStarter } from '../components/StartSession.tsx';
import { ReadingText } from '../components/ReadingText.tsx';
import type { LessonReading } from '../../domain/reading.ts';
import { t } from '../i18n/index.ts';

interface LessonData {
  id: string;
  level: string;
  order: number;
  title: string;
  subtitle: string;
  objectives: string[];
  estimatedMinutes: number;
  intro: { heading: string; body: string }[];
  examples: { no: string; de: string; note?: string }[];
  reading: LessonReading | null;
  unlocked: boolean;
  status: string | null;
  accuracy: number | null;
  placed?: boolean;
  vocabulary: { id: string; display: string; meaningDe: string; pos: string; note: string | null }[];
  exerciseStatus: { id: string; last: string | null }[];
  grammar: { id: string; title: string }[];
}

export function LessonPage({ id }: { id: string }) {
  const { data, error, loading, reload } = useApi<LessonData>(`/api/lessons/${encodeURIComponent(id)}`);
  useDocumentTitle(data?.title ?? 'Lektion');
  const starter = useStarter();
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const solved = data.exerciseStatus.filter((e) => e.last === 'correct' || e.last === 'correct_with_typo').length;
  // Open = wrong, revealed, skipped or never answered
  const open = data.exerciseStatus.length - solved;
  const started = !data.placed && data.exerciseStatus.some((e) => e.last !== null);
  const completed = data.status === 'completed' && !data.placed;
  return (
    <>
      <PageHeader
        eyebrow={t(`${data.level} · Lektion ${data.order}`)}
        title={data.title}
        subtitle={t(data.subtitle)}
        actions={
          data.unlocked ? (
            <div className="flex flex-wrap items-center gap-2">
              {/* 0.15.0: the introduction is on this page – exercises start directly without repeating it */}
              {/* 0.16.1: „Wiederholen“ (repeat) only after completing the lesson; in the middle it continues with „Weiter üben“ (continue) */}
              {completed && open > 0 ? (
                <>
                  <Button size="lg" icon={LuRotateCcw} loading={starter.busy} onClick={() => void starter.start(Math.max(5, Math.ceil(open * 1.5)), { mode: 'lesson', lessonId: data.id, lessonScope: 'open', skipIntro: true })}>
                    {t('Wiederholen ({0})', { 0: open })}
                  </Button>
                  <Button size="lg" variant="secondary" icon={LuPlay} disabled={starter.busy} onClick={() => void starter.start(Math.max(15, data.estimatedMinutes), { mode: 'lesson', lessonId: data.id, lessonScope: 'all', skipIntro: true })}>
                    {t('Von vorne beginnen')}
                  </Button>
                </>
              ) : started && !completed ? (
                <>
                  <Button size="lg" icon={LuPlay} loading={starter.busy} onClick={() => void starter.start(Math.max(5, Math.ceil(open * 1.5)), { mode: 'lesson', lessonId: data.id, lessonScope: 'open', skipIntro: true })}>
                    {t('Weiter üben ({0} offen)', { 0: open })}
                  </Button>
                  <Button size="lg" variant="secondary" icon={LuRotateCcw} disabled={starter.busy} onClick={() => void starter.start(Math.max(15, data.estimatedMinutes), { mode: 'lesson', lessonId: data.id, lessonScope: 'all', skipIntro: true })}>
                    {t('Von vorne beginnen')}
                  </Button>
                </>
              ) : started ? (
                <Button size="lg" icon={LuPlay} loading={starter.busy} onClick={() => void starter.start(Math.max(15, data.estimatedMinutes), { mode: 'lesson', lessonId: data.id, lessonScope: 'all', skipIntro: true })}>
                  {t('Von vorne beginnen')}
                </Button>
              ) : (
                <Button size="lg" icon={LuPlay} loading={starter.busy} onClick={() => void starter.start(Math.max(15, data.estimatedMinutes), { mode: 'lesson', lessonId: data.id, lessonScope: 'all', skipIntro: true })}>
                  {t('Übungen')}
                </Button>
              )}
            </div>
          ) : (
            <Badge tone="outline">
              <LuLock className="h-3 w-3" aria-hidden />{t(" Erst vorherige Lektion abschließen")}</Badge>
          )
        }
      />
      {starter.error ? <Alert tone="danger" className="mb-4">{starter.error}</Alert> : null}
      {starter.conflictUi ? <div className="mb-4">{starter.conflictUi}</div> : null}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card>
            <h2 className="mb-3 font-semibold">{t("Lernziele")}</h2>
            <ul className="space-y-2">
              {data.objectives.map((o) => (
                <li key={o} className="flex gap-2 text-sm">
                  <LuCheck className="mt-0.5 h-4 w-4 shrink-0 text-fjord-strong dark:text-sage" aria-hidden />
                  {t(o)}
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="mb-4 font-semibold">{t("Einführung")}</h2>
            <div className="space-y-5">
              {data.intro.map((s) => (
                <div key={s.heading}>
                  <h3 className="mb-1 font-semibold">{s.heading}</h3>
                  <p className="leading-relaxed">
                    <RichText text={s.body} />
                  </p>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h2 className="mb-3 font-semibold">{t("Beispiele")}</h2>
            <ul className="divide-y divide-line dark:divide-night-line">
              {data.examples.map((e) => (
                <li key={e.no} className="flex items-start gap-3 py-3">
                  <SpeakButton text={e.no} />
                  <div>
                    <No className="font-medium">{e.no}</No>
                    <p className="text-sm text-forest-soft dark:text-night-muted">{e.de}</p>
                    {e.note ? (
                  <p className="text-xs text-sand-strong dark:text-sand">
                    <RichText text={e.note} />
                  </p>
                ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          {data.reading ? <ReadingText reading={data.reading} /> : null}
        </div>
        <div className="space-y-6">
          <Card>
            <h2 className="mb-2 font-semibold">{t("Stand")}</h2>
            <p className="text-sm text-forest-soft dark:text-night-muted">
              {data.placed ? t("Per Einstufung übersprungen – du kannst die Lektion trotzdem jederzeit üben.") : data.status === 'completed' ? t(`Abgeschlossen mit ${pct(data.accuracy)}.`) : data.status === 'in_progress' ? t(`${solved} von ${data.exerciseStatus.length} Übungen gelöst.`) : t(`${data.exerciseStatus.length} Übungen · ca. ${data.estimatedMinutes} Min.`)}
            </p>
            {data.grammar.length ? (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium">{t("Grammatik dazu")}</p>
                <div className="flex flex-wrap gap-2">
                  {data.grammar.map((g) => (
                    <Link key={g.id} to={`/grammatik/${g.id}`} className="tap-link rounded-full bg-sage-soft px-3 py-1 text-xs hover:bg-sage dark:bg-night-line">
                      {t(g.title)}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </Card>
          <Card>
            <h2 className="mb-3 font-semibold">{t("Wortschatz (")}{data.vocabulary.length})</h2>
            <p className="mb-3 text-xs text-forest-soft dark:text-night-muted">{t("Nach Abschluss der Lektion werden Karteikarten in beiden Richtungen angelegt.")}</p>
            <ul className="space-y-2">
              {data.vocabulary.map((v) => (
                <li key={v.id} className="flex items-center gap-2 text-sm">
                  <SpeakButton text={v.display} className="h-7 w-7" />
                  <No className="font-medium">{v.display}</No>
                  <span className="text-forest-soft dark:text-night-muted">– {v.meaningDe}</span>
                  <span className="ml-auto text-xs text-forest-soft dark:text-night-muted">{POS_LABELS[v.pos]}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
