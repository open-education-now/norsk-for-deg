/**
 * Overview (UX-03): next lesson, due reviews, time choice, recommendation, real progress.
 * 0.20.0: the cards can be arranged and hidden („Übersicht anpassen“, lib/dashboard-layout.ts, per device).
 */
import { course } from '../../course/current.ts';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LuArrowDown, LuArrowRight, LuArrowUp, LuBookOpen, LuCheck, LuEye, LuEyeOff, LuGauge, LuGripVertical, LuLayers, LuLightbulb, LuNotebookPen, LuPlay, LuRotateCcw, LuSlidersHorizontal, LuSparkles } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { errorMessage, post } from '../lib/api.ts';
import { useApi, useDocumentTitle, useWideScreen } from '../lib/hooks.ts';
import { Link, navigate } from '../lib/router.tsx';
import { cx, AREA_LABELS, pct } from '../lib/format.ts';
import { Alert, Badge, Button, Card, ErrorBlock, ProgressBar, Spinner, Stat } from '../components/ui.tsx';
import { Hero } from '../components/Hero.tsx';
import { StartSession, useStarter } from '../components/StartSession.tsx';
import { DailyGoalCard, type DailyProgress } from '../components/DailyGoal.tsx';
import { RadioCard } from '../components/RadioCard.tsx';
import { Snowfall } from '../components/Snowfall.tsx';
import { AdventCalendar, calendarFolded } from '../components/AdventCalendar.tsx';
import { useDragOrder } from '../lib/use-drag-order.ts';
import { ALWAYS_VISIBLE, emptyCards, hasOwnLayout, loadLayout, moveCard, moveCardTo, normalizeLayout, saveLayout, setHidden, splitColumns, type DashboardCardId, type DashboardLayout } from '../lib/dashboard-layout.ts';
import { useSeason } from '../lib/season.ts';
import { useNightTime } from '../lib/daytime.ts';
import { ReviewNotice } from '../components/ReviewNotice.tsx';
import { DataSafetyNotice } from '../components/DataSafetyNotice.tsx';
import { locale, t, tText } from '../i18n/index.ts';
import { BLOCK_RATIOS } from '../../domain/planner.ts';

interface Dashboard {
  isFirstUse: boolean;
  dueCards: number;
  newCardsAvailable: number;
  /** All cards never seen yet – more than today's limit lets through. */
  newCardsWaiting: number;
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
  // the greeting is always in the language being learned
  if (course().id === 'de') return h < 10 ? 'Guten Morgen' : h < 17 ? 'Hallo' : 'Guten Abend';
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
  if (d.lessonsCompleted === 1) return t('Schon 1 Lektion geschafft. Jede kurze Einheit macht das Gelernte fester.');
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
      <p className="pb-1 text-xs text-forest-soft dark:text-night-muted">{t("Zeiten sind Schätzungen. Pausen sind jederzeit möglich – ohne Nachteile.")}</p>
    </details>
  );
}

/** Names of the overview cards (also shown in „Übersicht anpassen“). */
function cardLabel(id: DashboardCardId): string {
  switch (id) {
    case 'today':
      return t('Heute lernen');
    case 'nextLesson':
      return t('Nächste Lektion');
    case 'reviews':
      return t('Wiederholungen');
    case 'daily':
      return t('Tagesziel');
    case 'calendar':
      return course().id === 'de' ? 'Adventskalender' : 'Norsk julekalender';
    case 'radio':
      return t(course().radio.title);
    case 'recommendation':
      return t('Lernempfehlung');
    case 'progress':
      return t('Dein Fortschritt');
    case 'areas':
      return t('Teilkompetenzen');
  }
}

/** Estimated card heights for balancing the two columns on wide screens. */
function cardWeight(id: DashboardCardId): number {
  switch (id) {
    case 'today':
      return 330;
    case 'nextLesson':
      return 220;
    case 'reviews':
      return 170;
    case 'daily':
      return 300;
    case 'calendar':
      return calendarFolded() ? 90 : 520;
    case 'radio':
      return 520;
    case 'recommendation':
      return 170;
    case 'progress':
      return 330;
    case 'areas':
      return 330;
  }
}

/** Smooth scrolling unless the person reduced motion (system setting or app setting). */
function scrollBehavior(): ScrollBehavior {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion');
  return reduced ? 'auto' : 'smooth';
}

/**
 * „Übersicht anpassen“: compact list of all cards with up/down and show/hide – easy on the phone too.
 * 0.20.2: opens as a dialog over the page (bottom sheet on the phone), so it is visible wherever the page is scrolled –
 * scrolling to an inline panel did not work reliably on the iPhone.
 * 1.5.0: rows can also be dragged (mouse: the whole row, finger: the handle); the arrows stay for keyboard and screen reader.
 */
function ArrangePanel({ layout, available, onChange, onDone, onReset }: { layout: DashboardLayout; available: DashboardCardId[]; onChange: (l: DashboardLayout) => void; onDone: () => void; onReset: () => void }) {
  const list = layout.order.filter((id) => available.includes(id));
  const heading = useRef<HTMLHeadingElement>(null);
  const drag = useDragOrder((from, to) => onChange(moveCardTo(layout, list[from]!, to, available)));
  // the latest functions without re-running the effect (otherwise the focus would jump back to the heading on every click)
  const escape = useRef(onDone);
  escape.current = () => {
    if (!drag.cancel()) onDone();
  };
  // focus the heading once, keep the page behind still, Escape cancels dragging or closes
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    const body = document.body.style;
    const before = body.overflow;
    body.overflow = 'hidden';
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') escape.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      body.overflow = before;
      window.removeEventListener('keydown', onKey);
    };
  }, []);
  return (
    <div className="arrange-backdrop" onClick={(e) => { if (e.target === e.currentTarget && !drag.justDropped()) onDone(); }}>
    <Card as="div" className="arrange-sheet" data-drag-scroller data-testid="arrange-panel" role="dialog" aria-modal="true" aria-labelledby="arrange-title">
      <div className="mb-1 flex items-center gap-2">
        <LuSlidersHorizontal className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden />
        <h2 id="arrange-title" ref={heading} tabIndex={-1} className="font-semibold focus:outline-none">{t('Übersicht anpassen')}</h2>
      </div>
      <p className="mb-4 text-sm text-forest-soft dark:text-night-muted">{t('Ziehe die Bereiche am Griff oder nutze die Pfeile, um festzulegen, was oben steht. Blende aus, was du nicht brauchst. Gilt nur auf diesem Gerät.')}</p>
      <ol className={cx('arrange-list space-y-2', drag.dragged !== null && 'is-dragging')}>
        {list.map((id, i) => {
          const hidden = layout.hidden.includes(id);
          const label = cardLabel(id);
          const fixed = ALWAYS_VISIBLE.includes(id);
          return (
            <li key={id} {...drag.row(i)} style={drag.style(i)} data-testid={`arrange-${id}`} className={`arrange-row flex items-center rounded-xl border px-1 py-1.5 sm:gap-1 ${drag.dragged === i ? 'is-dragged' : ''} ${hidden ? 'border-dashed border-line text-forest-soft dark:border-night-line dark:text-night-muted' : 'border-line bg-snow dark:border-night-line dark:bg-night-line/40'}`}>
              <span className="arrange-handle text-forest-soft dark:text-night-muted" data-drag-handle title={t('Ziehen zum Verschieben')}>
                <LuGripVertical className="h-5 w-5 shrink-0" aria-hidden />
                <span className="text-sm tabular-nums">{drag.position(i) + 1}.</span>
              </span>
              <span className="min-w-0 flex-1 text-sm font-medium break-words">
                <span lang={id === 'calendar' ? course().tag : undefined}>{label}</span>
                {hidden ? <span className="block text-xs font-normal">{t('(ausgeblendet)')}</span> : null}
              </span>
              <button type="button" className="arrange-btn" disabled={i === 0} onClick={() => onChange(moveCard(layout, id, -1, available))} aria-label={t('„{0}“ nach oben', { 0: label })} title={t('Nach oben')}>
                <LuArrowUp className="h-4 w-4" aria-hidden />
              </button>
              <button type="button" className="arrange-btn" disabled={i === list.length - 1} onClick={() => onChange(moveCard(layout, id, 1, available))} aria-label={t('„{0}“ nach unten', { 0: label })} title={t('Nach unten')}>
                <LuArrowDown className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                className="arrange-btn"
                disabled={fixed}
                onClick={() => onChange(setHidden(layout, id, !hidden))}
                aria-pressed={!hidden}
                aria-label={fixed ? t('„{0}“ bleibt immer sichtbar', { 0: label }) : hidden ? t('„{0}“ einblenden', { 0: label }) : t('„{0}“ ausblenden', { 0: label })}
                title={fixed ? t('Bleibt immer sichtbar') : hidden ? t('Einblenden') : t('Ausblenden')}
              >
                {hidden ? <LuEyeOff className="h-4 w-4" aria-hidden /> : <LuEye className="h-4 w-4" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ol>
      <div data-drag-footer className="arrange-footer flex flex-wrap gap-2">
        <Button icon={LuCheck} onClick={onDone}>{t('Fertig')}</Button>
        <Button variant="ghost" icon={LuRotateCcw} onClick={onReset}>{t('Standard wiederherstellen')}</Button>
      </div>
    </Card>
    </div>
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
  // 0.20.0: arrangement of the cards (per device and account)
  const [layout, setLayout] = useState<DashboardLayout>(() => loadLayout(me.user.id));
  const [arranging, setArranging] = useState(false);
  const wide = useWideScreen();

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
  // null = back to the default arrangement
  // „Fertig“: close the dialog and show the overview in its new order from the top
  const closeArrange = (): void => {
    setArranging(false);
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };
  const changeLayout = (l: DashboardLayout | null): void => {
    saveLayout(me.user.id, l);
    setLayout(l ?? normalizeLayout(null));
  };

  const cards: Record<DashboardCardId, () => ReactNode> = {
    today: () => (
      <Card className="snowcap p-6" data-tour="today">
        <h2 className="mb-1 text-xl font-semibold">{t("Heute lernen")}</h2>
        <p className="mb-2 text-sm text-forest-soft dark:text-night-muted">{data.nextLesson ? t(beginner ? 'Deine erste Lektion: „{0}“ – {1}.' : 'Als Nächstes: „{0}“ – {1}.', { 0: data.nextLesson.title, 1: t(data.nextLesson.subtitle) }) : t("Der Plan priorisiert fällige Wiederholungen, Wissenslücken und neue Inhalte – passend zu deiner Zeit.")}</p>
        <StartSession defaultMinutes={data.defaultMinutes} />
        {beginner ? null : <PlanExplainer data={data} />}
      </Card>
    ),
    radio: () => <RadioCard />,
    calendar: () => (season.calendarDay ? <AdventCalendar day={season.calendarDay} /> : null),
    daily: () => <DailyGoalCard daily={data.daily} />,
    nextLesson: () => (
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
              <p lang={course().tag} className="mt-2 font-display text-lg font-semibold">
                {data.nextLesson.title}
              </p>
              <p className="text-sm text-forest-soft dark:text-night-muted">{t(data.nextLesson.subtitle)}</p>
            </div>
            <Link to={`/lektion/${data.nextLesson.id}`} className="tap-link inline-flex items-center gap-1 text-sm font-medium text-fjord-strong hover:underline dark:text-sage">{t("Lektion ansehen ")}<LuArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        ) : (
          <p className="text-sm text-forest-soft dark:text-night-muted">{t("Alle Lektionen von A0 bis C1 sind abgeschlossen – beeindruckend! Übe weiter mit Wiederholungen, Rollenspielen und Schreibaufgaben.")}</p>
        )}
      </Card>
    ),
    reviews: () => (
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
            {data.newCardsWaiting > data.newCardsAvailable ? (
              <p className="text-sm text-forest-soft dark:text-night-muted">{t('Insgesamt warten {0} neue Karten. Mit „Nur wiederholen“ kommst du schneller durch.', { 0: data.newCardsWaiting })}</p>
            ) : null}
            <Button variant="secondary" size="sm" loading={starter.busy} onClick={() => void starter.start(10, { mode: 'reviews' })}>{t("Nur wiederholen (10 Min.)")}</Button>
            {starter.error ? <Alert tone="danger">{starter.error}</Alert> : null}
            {starter.conflictUi}
          </div>
        )}
      </Card>
    ),
    recommendation: () => (
      <Card>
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
    ),
    progress: () => (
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
        <Link to="/fortschritt" className="tap-link mt-5 inline-flex items-center gap-1 text-sm font-medium text-fjord-strong hover:underline dark:text-sage">{t("Alle Statistiken ")}<LuArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </Card>
    ),
    areas: () => (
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
          <Link to="/fehlerjournal" className="tap-link mt-5 inline-flex items-center gap-1 text-sm font-medium text-fjord-strong hover:underline dark:text-sage">
            <LuNotebookPen className="h-4 w-4" aria-hidden />{t(" Fehlerjournal öffnen")}</Link>
        ) : null}
      </Card>
    ),
  };

  // cards that exist right now (the calendar only in December/early January)
  const available = layout.order.filter((id) => id !== 'calendar' || season.calendarDay !== null);
  // 0.29.0: beginners see a short page – cards without data follow later (unless arranged by the person)
  const noData = hasOwnLayout(me.user.id) ? [] : emptyCards({ lessonsCompleted: data.lessonsCompleted, attempts: data.attempts30d, cards: data.dueCards + data.newCardsAvailable });
  const waiting = noData.includes('progress');
  const beginner = data.lessonsCompleted === 0 && data.attempts30d === 0;
  const shown = available.filter((id) => !layout.hidden.includes(id) && !noData.includes(id));
  const hiddenCount = available.filter((id) => layout.hidden.includes(id)).length;
  // Wide screens: two balanced columns; phone/tablet: one column in exactly the chosen order
  const [left, right] = splitColumns(shown, cardWeight);
  // 0.25.0: HTML version / phone app – progress only in the browser: home screen and backup – below the cards, the learning card stays first (review 2026-12-29)
  const notice = (className: string): ReactNode => (me.mode === 'local' ? <DataSafetyNotice className={className} hasProgress={data.totalActiveMinutes > 0 || data.lessonsCompleted > 0 || data.attempts30d > 0} phoneApp={document.documentElement.dataset.app === 'mobile'} /> : null);
  const item = (id: DashboardCardId) => (
    <div key={id} data-card={id}>
      {cards[id]()}
    </div>
  );

  return (
    <>
      <Hero
        date={new Date().toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}
        title={name === 'Du' ? `${season.greeting ?? greeting()}!` : `${season.greeting ?? greeting()}, ${name}`}
        note={motivation(data)}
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

      {arranging ? (
        <ArrangePanel
          layout={layout}
          available={available}
          onChange={changeLayout}
          onDone={closeArrange}
          onReset={() => changeLayout(null)}
        />
      ) : null}

      {wide ? (
        <div className="grid grid-cols-2 items-start gap-6" data-testid="dashboard-cards">
          <div className="flex min-w-0 flex-col gap-6">{left.map(item)}</div>
          <div className="flex min-w-0 flex-col gap-6">{right.map(item)}</div>
        </div>
      ) : (
        <div className="flex flex-col gap-6" data-testid="dashboard-cards">
          {shown.map(item)}
        </div>
      )}

      {beginner ? (
        <Card className="mt-6">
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

      {notice('mt-6')}
      {waiting && !arranging ? (
        <p className="mt-6 text-center text-sm text-forest-soft dark:text-night-muted" data-testid="more-later">
          {t('Tagesziel, Wiederholungen und Fortschritt erscheinen hier, sobald du geübt hast.')}{' '}
          <button type="button" className="font-medium text-fjord-strong underline-offset-2 hover:underline dark:text-sage" onClick={() => setArranging(true)} data-testid="arrange-open">
            {t('Übersicht anpassen')}
          </button>
        </p>
      ) : null}
      {/* 0.31.0: at the bottom instead of next to the greeting – seldom needed, the top belongs to learning */}
      {!arranging && !waiting ? (
        <div className="mt-6 flex flex-col items-center gap-1 text-center text-sm text-forest-soft dark:text-night-muted">
          <Button variant="ghost" size="sm" icon={LuSlidersHorizontal} onClick={() => setArranging(true)} data-testid="arrange-open">
            {t('Übersicht anpassen')}
          </Button>
          {hiddenCount > 0 ? <span>{hiddenCount === 1 ? t('1 Bereich ist ausgeblendet.') : t('{0} Bereiche sind ausgeblendet.', { 0: hiddenCount })}</span> : null}
        </div>
      ) : null}
    </>
  );
}
