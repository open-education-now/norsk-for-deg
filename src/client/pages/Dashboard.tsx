/** Overview (UX-03): next lesson, due reviews, time choice, recommendation, real progress. */
import { useState } from 'react';
import { LuArrowRight, LuBookOpen, LuGauge, LuLayers, LuLightbulb, LuNotebookPen, LuPlay, LuSparkles } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { errorMessage, post } from '../lib/api.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Link, navigate } from '../lib/router.tsx';
import { AREA_LABELS, pct } from '../lib/format.ts';
import { Alert, Badge, Button, Card, ErrorBlock, PageHeader, ProgressBar, Spinner, Stat } from '../components/ui.tsx';
import { StartSession, useStarter } from '../components/StartSession.tsx';
import { DailyGoalCard, type DailyProgress } from '../components/DailyGoal.tsx';
import { RadioCard } from '../components/RadioCard.tsx';
import { Snowfall } from '../components/Snowfall.tsx';
import { AdventCalendar } from '../components/AdventCalendar.tsx';
import { useSeason } from '../lib/season.ts';
import { useNightTime } from '../lib/daytime.ts';
import { ReviewNotice } from '../components/ReviewNotice.tsx';
import { locale, t, tText } from '../i18n/index.ts';
import { BLOCK_RATIOS } from '../../domain/planner.ts';

interface Dashboard {
  isFirstUse: boolean;
  dueCards: number;
  newCardsAvailable: number;
  nextLesson: { id: string; title: string; subtitle: string; level: string; estimatedMinutes: number; started: boolean } | null;
  lessonsCompleted: number;
  lessonsPlaced: number;
  daily: DailyProgress;
  lessonsTotal: number;
  totalActiveMinutes: number;
  todayActiveMinutes: number;
  accuracy30d: number | null;
  attempts30d: number;
  openErrors: number;
  activeSession: { id: string; status: string; cursor: number; total: number; mode: string; plannedMinutes: number } | null;
  defaultMinutes: number;
  areas: { area: string; score: number | null; attempts: number; label: string }[];
  recommendation: { text: string; focusCategories: string[] };
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 10) return t("God morgen");
  if (h < 17) return 'Hei';
  return t("God kveld");
}

/** Motivating sentence – only from real learning data (rule 1: no invented numbers). */
function motivation(d: Dashboard): string {
  if (d.isFirstUse) return t("Schön, dass du da bist. Starte mit deiner ersten Lektion – du brauchst keine Vorkenntnisse.");
  if (d.daily.goalReached) return t("Tagesziel geschafft – alles Weitere heute ist Bonus. Bra jobba!");
  if (d.daily.streak >= 2 && d.daily.activeToday) return t("Tag {0} deiner Lernserie – weiter so!", { 0: d.daily.streak });
  if (d.daily.streak >= 2) return t("Deine Lernserie steht bei {0} Tagen – ein paar Minuten heute halten sie am Leben.", { 0: d.daily.streak });
  if (d.lessonsCompleted > 0) return t("Schon {0} Lektionen geschafft. Jede kurze Einheit macht das Gelernte fester.", { 0: d.lessonsCompleted });
  return t("Jeder Tag mit ein paar Minuten Norwegisch zählt. La oss begynne!");
}

const pctOf = (r: number): number => Math.round(r * 100);

/** „Where does the plan come from?“ (feedback 2026-12-06) – explains the planner with the person's real numbers. */
function PlanExplainer({ data }: { data: Dashboard }) {
  return (
    <details className="group mt-5 rounded-xl border border-line px-4 py-2 text-sm dark:border-night-line">
      <summary className="cursor-pointer py-1 font-medium text-fjord-strong dark:text-sage">{t("So entsteht dein Plan")}</summary>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-forest-soft dark:text-night-muted">
        <li>
          {t("Wiederholungen (ca. {0} %): Karten, die heute fällig sind – damit du nichts vergisst.", { 0: pctOf(BLOCK_RATIOS.review) })}{' '}
          <span className="text-forest dark:text-night-text">{t("Gerade fällig: {0}.", { 0: data.dueCards })}</span>
        </li>
        <li>
          {t("Neues (ca. {0} %): die nächsten Übungen deiner aktuellen Lektion.", { 0: pctOf(BLOCK_RATIOS.new) })}{' '}
          {data.nextLesson ? <span className="text-forest dark:text-night-text">{t("Jetzt: „{0}“.", { 0: data.nextLesson.title })}</span> : null}
        </li>
        <li>
          {t("Grammatik (ca. {0} %): Themen, bei denen du zuletzt Fehler gemacht hast.", { 0: pctOf(BLOCK_RATIOS.grammar) })}{' '}
          <span className="text-forest dark:text-night-text">{t("Offene Fehler: {0}.", { 0: data.openErrors })}</span>
        </li>
        <li>{t("Anwendung (ca. {0} %): Aufgaben aus abgeschlossenen Lektionen, die länger her sind oder schiefgingen.", { 0: pctOf(BLOCK_RATIOS.application) })}</li>
      </ol>
      <p className="mt-2 pb-1 text-xs text-forest-soft dark:text-night-muted">{t("Was in einem Bereich nicht gebraucht wird, bekommt der nächste. Bei vielen fälligen Karten steigt der Anteil der Wiederholungen auf bis zu 40 %. Drei Tage nach einer Lektion kommt ein kurzer Kompetenz-Check dazu.")}</p>
    </details>
  );
}

export function DashboardPage() {
  const { me } = useApp();
  // Winter design (0.19.0): season by the device date, switchable in the settings
  const season = useSeason();
  const night = useNightTime();
  useDocumentTitle(t("Übersicht"));
  const { data, error, loading, reload } = useApi<Dashboard>('/api/dashboard');
  const [aiRec, setAiRec] = useState<{ text: string; focusCategories: string[]; suggestedMinutes: number } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const starter = useStarter();

  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const name = me.profile?.displayName ?? me.user.username;

  const askAi = async (): Promise<void> => {
    setAiBusy(true);
    setAiError('');
    try {
      setAiRec(await post('/api/ai/recommendation', {}, { timeoutMs: 45_000 }));
    } catch (e) {
      setAiError(errorMessage(e));
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow={new Date().toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}
        title={`${season.greeting ?? greeting()}, ${name}`}
        subtitle={motivation(data)}
      />

      {/* Winter design (0.19.0): gentle snowfall – not at night (evening scene) */}
      {season.winter && !night ? <Snowfall /> : null}
      <ReviewNotice userId={me.user.id} due={data.dueCards} starter={starter} />

      {data.activeSession ? (
        <Card className="mb-6 border-fjord/40 bg-sage-soft dark:bg-night-line/50">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-semibold">{data.activeSession.status === 'paused' ? t("Pausierte Sitzung") : t("Offene Sitzung")}</p>
              <p className="text-sm text-forest-soft dark:text-night-muted">{t("Schritt ")}{Math.min(data.activeSession.cursor + 1, data.activeSession.total)}{t(" von ")}{data.activeSession.total}{t(" · geplant ")}{data.activeSession.plannedMinutes}{t(" Min.")}</p>
            </div>
            <Button icon={LuPlay} onClick={() => navigate(`/sitzung/${data.activeSession!.id}`)}>{t("Fortsetzen")}</Button>
          </div>
          <ProgressBar className="mt-4" value={data.activeSession.cursor / Math.max(1, data.activeSession.total)} label={t("Fortschritt der offenen Sitzung")} />
        </Card>
      ) : null}

      {data.isFirstUse && data.lessonsPlaced === 0 ? (
        <Card className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-3">
              <LuGauge className="mt-0.5 h-5 w-5 shrink-0 text-fjord-strong dark:text-sage" aria-hidden />
              <div>
                <p className="font-semibold">{t("Kannst du schon etwas Norwegisch?")}</p>
                <p className="text-sm text-forest-soft dark:text-night-muted">{t("Der Einstufungstest (5–15 Minuten) schaltet passende Lektionen frei, damit du nicht bei „Hei!“ anfangen musst.")}</p>
              </div>
            </div>
            <Button variant="secondary" onClick={() => navigate('/einstufung')}>{t("Einstufungstest")}</Button>
          </div>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
        <Card className="p-6" data-tour="today">
          <h2 className="mb-1 text-xl font-semibold">{t("Heute lernen")}</h2>
          <p className="mb-5 text-sm text-forest-soft dark:text-night-muted">{t("Der Plan priorisiert fällige Wiederholungen, Wissenslücken und neue Inhalte – passend zu deiner Zeit.")}</p>
          <StartSession defaultMinutes={data.defaultMinutes} />
          <PlanExplainer data={data} />
        </Card>
        <RadioCard />
        </div>

        <div className="space-y-6">
          {season.calendarDay ? <AdventCalendar day={season.calendarDay} /> : null}
          <DailyGoalCard daily={data.daily} />
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <LuBookOpen className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden />
              <h2 className="font-semibold">{t("Nächste Lektion")}</h2>
            </div>
            {data.nextLesson ? (
              <div className="space-y-3">
                <div>
                  <Badge tone="green">{data.nextLesson.level}</Badge>{' '}
                  {data.nextLesson.started ? <Badge tone="sand">{t("begonnen")}</Badge> : null}
                  <p lang="nb" className="mt-2 font-display text-lg font-semibold">
                    {data.nextLesson.title}
                  </p>
                  <p className="text-sm text-forest-soft dark:text-night-muted">{t(data.nextLesson.subtitle)}</p>
                </div>
                <Link to={`/lektion/${data.nextLesson.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-fjord-strong hover:underline dark:text-sage">{t("Lektion ansehen ")}<LuArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            ) : (
              <p className="text-sm text-forest-soft dark:text-night-muted">{t("Alle Lektionen von A0 bis C1 sind abgeschlossen – beeindruckend! Übe weiter mit Wiederholungen, Rollenspielen und Schreibaufgaben.")}</p>
            )}
          </Card>
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <LuLayers className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden />
              <h2 className="font-semibold">{t("Wiederholungen")}</h2>
            </div>
            {data.dueCards + data.newCardsAvailable === 0 ? (
              <p className="text-sm text-forest-soft dark:text-night-muted">
                {data.isFirstUse ? t("Noch keine Karten – sie entstehen automatisch, wenn du eine Lektion abschließt.") : t("Gerade nichts fällig. Sehr gut!")}
              </p>
            ) : (
              <div className="space-y-3">
                <p className="text-sm">
                  <span className="font-display text-2xl font-semibold">{data.dueCards}</span>{t(" fällig")}{data.newCardsAvailable > 0 ? <span className="text-forest-soft dark:text-night-muted"> · {data.newCardsAvailable}{t(" neue verfügbar")}</span> : null}
                </p>
                <Button variant="secondary" size="sm" loading={starter.busy} onClick={() => void starter.start(10, { mode: 'reviews' })}>{t("Nur wiederholen (10 Min.)")}</Button>
                {starter.error ? <Alert tone="danger">{starter.error}</Alert> : null}
                {starter.conflictUi}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex gap-3">
            <LuLightbulb className="mt-0.5 h-5 w-5 shrink-0 text-sand-strong dark:text-sand" aria-hidden />
            <div className="space-y-1">
              <h2 className="font-semibold">{t("Lernempfehlung")}</h2>
              <p className="text-sm">{aiRec ? aiRec.text : tText(data.recommendation.text)}</p>
              <p className="text-xs text-forest-soft dark:text-night-muted">{aiRec ? t("KI-Empfehlung auf Basis deiner Lerndaten – kann sich irren.") : t("Regelbasiert aus deinen Lerndaten.")}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {aiRec && aiRec.focusCategories.length > 0 ? (
              <Button size="sm" icon={LuPlay} onClick={() => void starter.start(aiRec.suggestedMinutes, { mode: 'mixed', focusCategories: aiRec.focusCategories, plannerSource: 'ai' })}>{t("Empfehlung üben (")}{aiRec.suggestedMinutes}{t(" Min.)")}</Button>
            ) : null}
            {me.ai.configured ? (
              <Button size="sm" variant="secondary" icon={LuSparkles} loading={aiBusy} onClick={() => void askAi()}>{t("KI-Empfehlung")}</Button>
            ) : null}
          </div>
        </div>
        {aiError ? <Alert tone="warning" className="mt-3">{aiError}</Alert> : null}
      </Card>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]" aria-label={t("Fortschritt")}>
        <Card>
          <h2 className="mb-4 font-semibold">{t("Dein Fortschritt")}</h2>
          <div className="grid grid-cols-2 gap-5">
            <Stat label={t("Lektionen")} value={`${data.lessonsCompleted} / ${data.lessonsTotal}`} hint={data.lessonsPlaced ? t(`davon ${data.lessonsPlaced} per Einstufung übersprungen`) : undefined} />
            <Stat label={t("Lernzeit gesamt")} value={t('{0} Min.', { 0: data.totalActiveMinutes })} hint={t(`heute ${data.todayActiveMinutes} Min.`)} />
            <Stat label={t("Genauigkeit (30 Tage)")} value={pct(data.accuracy30d)} hint={data.attempts30d ? t(`${data.attempts30d} Antworten`) : t("noch keine Antworten")} />
            <Stat
              label={t("Offene Fehler")}
              value={data.openErrors}
              hint={data.openErrors ? t("fließen in die Planung ein") : undefined}
            />
          </div>
          <Link to="/fortschritt" className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-fjord-strong hover:underline dark:text-sage">{t("Alle Statistiken ")}<LuArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </Card>
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">{t("Teilkompetenzen")}</h2>
            <span className="text-xs text-forest-soft dark:text-night-muted">{t("Lernschätzung, kein Zertifikat")}</span>
          </div>
          <ul className="space-y-3">
            {data.areas.map((a) => (
              <li key={a.area} className="grid grid-cols-[110px_1fr_90px] items-center gap-3 text-sm">
                <span>{AREA_LABELS[a.area]}</span>
                {a.score === null ? <span className="h-2 rounded-full border border-dashed border-line dark:border-night-line" aria-hidden /> : <ProgressBar value={a.score} label={`${AREA_LABELS[a.area]}: ${pct(a.score)}`} />}
                <span className="text-right text-xs text-forest-soft dark:text-night-muted">{a.score === null ? t('unbekannt') : `${pct(a.score)} · ${a.attempts}×`}</span>
              </li>
            ))}
          </ul>
          {data.openErrors > 0 ? (
            <Link to="/fehlerjournal" className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-fjord-strong hover:underline dark:text-sage">
              <LuNotebookPen className="h-4 w-4" aria-hidden />{t(" Fehlerjournal öffnen")}</Link>
          ) : null}
        </Card>
      </section>
    </>
  );
}
