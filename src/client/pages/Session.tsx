/**
 * Study session (LP-03): introduction → exercises → reviews → completion.
 * Every answer and the position are saved immediately; a reload continues at the same place.
 */
import { course } from '../../course/current.ts';
import { RichText } from '../components/RichText.tsx';
import type { LessonReading } from '../../domain/reading.ts';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { LuArrowLeft, LuArrowRight, LuClock, LuEllipsis, LuEye, LuFlag, LuHeadphoneOff, LuHouse, LuLightbulb, LuMessageCircleQuestion, LuMinus, LuPause, LuPlay, LuPlus, LuRotateCcw, LuShuffle } from 'react-icons/lu';
import { SessionTutor } from '../components/SessionTutor.tsx';
import { useStarter } from '../components/StartSession.tsx';
import { fullAi, useApp } from '../app-context.ts';
import { Arrival, LearningTrail } from '../components/LearningTrail.tsx';
import { countCombo } from '../lib/combo.ts';
import { ApiError, errorMessage, get, post, requestId } from '../lib/api.ts';
import { useDocumentTitle, useStepTimer } from '../lib/hooks.ts';
import { navigate } from '../lib/router.tsx';
import { BLOCK_LABELS, cx, daysLabel, ERROR_LABELS, GENDER_LABELS, pct, POS_LABELS, TYPE_LABELS } from '../lib/format.ts';
import { Alert, Badge, Button, Card, ErrorBlock, Input, insertAtCursor, Kbd, No, SpecialChars, SpeakButton, Spinner } from '../components/ui.tsx';
import { IntroStep, type IntroLesson } from '../components/IntroStep.tsx';
import { ExerciseInput, type PublicExercise } from '../components/exercises/ExerciseInput.tsx';
import { Feedback, type Attempt } from '../components/exercises/Feedback.tsx';
import { ReportMistake } from '../components/exercises/ReportMistake.tsx';
import { isShaky } from '../../domain/lesson-pass.ts';
import { ReadingText } from '../components/ReadingText.tsx';
import { getLang, t, tText } from '../i18n/index.ts';
import { needsListening } from '../../domain/no-audio.ts';

interface StepSummary {
  index: number;
  kind: string;
  block: string;
  status: string;
  result: string | null;
}
interface Evaluation {
  lessonId: string;
  status: string;
  accuracy: number | null;
  missingExerciseIds: string[];
  weakExerciseIds: string[];
  newCards: number;
  summary: string;
  /** Grammar for this lesson (0.15.0) */
  nextGrammar?: { id: string; title: string }[];
}
type Current =
  | { kind: 'intro'; index: number; block: string; lesson: IntroLesson }
  | { kind: 'exercise'; index: number; block: string; exercise: PublicExercise; attempt: Attempt | null; result: { status: string } | null; /** Reading comprehension: reading text of the lesson (0.15.0) */ reading?: LessonReading | null }
  | { kind: 'review'; index: number; block: string; card: { cardId: string; direction: string; isNew: boolean; prompt: string; promptLang: string; pos: string; hint: string | null; gap?: { before: string; after: string; de: string } | null }; back: CardBack | null; result: { status: string; rating?: number; scheduledDays?: number } | null }
  | { kind: 'lesson_complete'; index: number; block: string; lessonId: string; evaluation: Evaluation | null };

interface SessionView {
  id: string;
  status: 'active' | 'paused' | 'completed' | 'abandoned';
  mode: string;
  plannedMinutes: number;
  cursor: number;
  activeSeconds: number;
  remainingSecondsEstimate: number;
  reasons: string[];
  plannerSource: string;
  steps: StepSummary[];
  current: Current | null;
}

interface CardBack {
  answer: string;
  vocabulary: { lemma: string; pos: string; gender: string | null; meaningDe: string; forms: string[]; examples: { no: string; de: string }[]; note: string | null; synonyms?: string[]; antonyms?: string[] };
  check: { kind: string; suggestion: number } | null;
  intervals: { rating: number; label: string; days: number }[];
}

export function SessionPage({ id }: { id: string }) {
  useDocumentTitle('Lernsitzung');
  const [s, setS] = useState<SessionView | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Once opened, the conversation is kept when closing (only hidden)
  const [tutorUsed, setTutorUsed] = useState(false);
  const { me } = useApp();
  const elapsed = useStepTimer(s ? `${s.id}-${s.cursor}` : '');
  // 0.16.1: „Vorherige Aufgabe“ (previous exercise) – only view earlier steps (own answer, solution), change nothing
  const [past, setPast] = useState<{ index: number; step: Current } | null>(null);
  const [pastBusy, setPastBusy] = useState(false);
  const showPast = async (index: number): Promise<void> => {
    if (!s) return;
    if (index >= s.cursor) {
      setPast(null);
      return;
    }
    setPastBusy(true);
    try {
      setPast({ index, step: await get<Current>(`/api/sessions/${id}/steps/${index}`) });
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setPastBusy(false);
    }
  };

  const load = async (): Promise<void> => {
    try {
      setS(await get<SessionView>(`/api/sessions/${id}`));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e : null);
    }
  };
  useEffect(() => {
    void load();
  }, [id]);

  // 0.29.0: every new step starts at the top
  const cursor = s?.cursor;
  const shownCursor = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (shownCursor.current !== undefined && cursor !== shownCursor.current) window.scrollTo({ top: 0 });
    shownCursor.current = cursor;
  }, [cursor]);

  const act = async (path: string, body: unknown = {}): Promise<void> => {
    setBusy(true);
    setActionError('');
    try {
      setS(await post<SessionView>(`/api/sessions/${id}/${path}`, body));
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (error) return <ErrorBlock error={error} onRetry={() => void load()} />;
  if (!s) return <Spinner label={t("Sitzung wird geladen …")} />;
  if (s.status === 'completed' || s.status === 'abandoned') return <SessionSummary id={id} view={s} onExtended={(v) => setS(v)} />;

  const done = s.steps.filter((x) => x.status !== 'open').length;
  const cur = s.current;
  const answered = cur?.kind === 'exercise' ? Boolean(cur.attempt || cur.result) : cur?.kind === 'review' ? Boolean(cur.result) : true;
  const next = (): void => void act('advance', { from: s.cursor, durationMs: cur?.kind === 'intro' || cur?.kind === 'lesson_complete' ? elapsed() : 0 });

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 space-y-1.5 sm:mb-6 sm:space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-forest-soft dark:text-night-muted">
            {cur ? <Badge tone={cur.block === 'retry' ? 'sand' : 'green'}>{BLOCK_LABELS[cur.block] ?? cur.block}</Badge> : null}
            <span>{t("Schritt ")}{Math.min(s.cursor + 1, s.steps.length)} / {s.steps.length}
            </span>
            <span className="inline-flex items-center gap-1">
              <LuClock className="h-3.5 w-3.5" aria-hidden /> {Math.round(s.activeSeconds / 60)} / {s.plannedMinutes}{t(" Min.")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {fullAi(me) && s.status === 'active' ? (
              <Button variant="secondary" size="sm" icon={LuMessageCircleQuestion} onClick={() => {
                setTutorUsed(true);
                setTutorOpen(!tutorOpen);
              }} aria-expanded={tutorOpen}>{t('Tutor fragen')}</Button>
            ) : null}
            <Button variant="ghost" size="sm" icon={LuEllipsis} className="sm:hidden" aria-expanded={menuOpen} aria-controls="session-controls" onClick={() => setMenuOpen(!menuOpen)} data-testid="session-menu">
              {t('Mehr')}
            </Button>
          </div>
        </div>
        {/* 0.29.0: on the phone folded behind „Mehr“, so that the exercise starts further up */}
        <div id="session-controls" className={cx('flex-wrap items-center gap-1 sm:flex', menuOpen ? 'flex' : 'hidden')}>
          {s.cursor > 0 && !past && s.status !== 'paused' ? (
            <Button variant="ghost" size="sm" icon={LuArrowLeft} loading={pastBusy} onClick={() => { setMenuOpen(false); void showPast(s.cursor - 1); }} data-testid="previous-step">{t('Vorherige Aufgabe')}</Button>
          ) : null}
          <SessionControls view={s} busy={busy} act={act} />
        </div>
        <LearningTrail value={done / Math.max(1, s.steps.length)} label={t("Fortschritt der Sitzung")} />
        {s.cursor === 0 && s.reasons.length > 0 && !answered ? (
          <p className="text-xs text-forest-soft dark:text-night-muted">{t("Plan")}{s.plannerSource === 'ai' ? t(" (KI-Schwerpunkt, vom Planer geprüft)") : ''}: {s.reasons.map((r) => tText(r)).join(' ')}
          </p>
        ) : null}
      </div>

      {s.status === 'paused' ? (
        <Card className="text-center">
          <p className="mb-4 font-semibold">{t("Sitzung pausiert")}</p>
          <p className="mb-5 text-sm text-forest-soft dark:text-night-muted">{t("Dein Stand ist gespeichert. Mach weiter, wann immer du möchtest.")}</p>
          <Button icon={LuPlay} onClick={() => void act('resume')} loading={busy}>{t("Fortsetzen")}</Button>
        </Card>
      ) : past ? (
        <div key={`past-${past.index}`} className="animate-fade-in space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sand-soft px-4 py-2 text-sm dark:bg-sand/15" role="status">
            <span>{t('Rückblick: Schritt {0} von {1} – nur ansehen', { 0: past.index + 1, 1: s.steps.length })}</span>
            <span className="flex flex-wrap gap-2">
              {past.index > 0 ? <Button variant="ghost" size="sm" icon={LuArrowLeft} loading={pastBusy} onClick={() => void showPast(past.index - 1)}>{t('Vorherige')}</Button> : null}
              <Button variant="secondary" size="sm" icon={LuArrowRight} onClick={() => setPast(null)}>{t('Zur aktuellen Aufgabe')}</Button>
            </span>
          </div>
          <PastStep sessionId={id} step={past.step} onNext={() => void showPast(past.index + 1)} />
        </div>
      ) : cur ? (
        <div key={`${s.cursor}-${cur.kind}`} className="animate-fade-in">
          {cur.kind === 'intro' ? <IntroStep lesson={cur.lesson} sessionId={id} onNext={next} busy={busy} /> : null}
          {cur.kind === 'exercise' ? <ExerciseStep sessionId={id} cur={cur} busy={busy} act={act} onNext={next} elapsed={elapsed} reload={load} /> : null}
          {cur.kind === 'review' ? <ReviewStep sessionId={id} cur={cur} busy={busy} act={act} elapsed={elapsed} /> : null}
          {cur.kind === 'lesson_complete' ? <LessonCompleteStep cur={cur} onNext={next} busy={busy} /> : null}
        </div>
      ) : null}
      {actionError ? (
        <Alert tone="danger" className="mt-4">
          {actionError}
        </Alert>
      ) : null}
      {tutorUsed && fullAi(me) ? <SessionTutor sessionId={id} open={tutorOpen} onClose={() => setTutorOpen(false)} /> : null}
    </div>
  );
}

function SessionControls({ view, busy, act }: { view: SessionView; busy: boolean; act: (p: string, b?: unknown) => Promise<void> }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [shortenOpen, setShortenOpen] = useState(false);
  const [restMinutes, setRestMinutes] = useState('5');
  return (
    <div className="flex flex-wrap items-center gap-1">
      {view.status === 'active' ? (
        <Button variant="ghost" size="sm" icon={LuPause} onClick={() => void act('pause')} disabled={busy}>{t("Pause")}</Button>
      ) : null}
      {shortenOpen ? (
        <form
          className="inline-flex items-center gap-1"
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const rest = Math.min(240, Math.max(1, Math.round(Number(restMinutes) || 0)));
            setShortenOpen(false);
            void act('shorten', { minutes: Math.max(1, Math.round(view.activeSeconds / 60) + rest) });
          }}
        >
          <label htmlFor="shorten-minutes" className="text-sm">{t('Noch')}</label>
          <Input id="shorten-minutes" type="number" min={1} max={240} value={restMinutes} autoFocus className="w-20 py-1" onChange={(e: { target: { value: string } }) => setRestMinutes(e.target.value)} />
          <span className="text-sm">{t('Min.')}</span>
          <Button type="submit" size="sm" disabled={busy || !(Number(restMinutes) >= 1)}>{t('Übernehmen')}</Button>
          <Button variant="ghost" size="sm" onClick={() => setShortenOpen(false)}>{t('Abbrechen')}</Button>
        </form>
      ) : (
        <Button variant="ghost" size="sm" icon={LuMinus} onClick={() => setShortenOpen(true)} disabled={busy} title={t('Restzeit der Sitzung festlegen')}>{t("Verkürzen")}</Button>
      )}
      <Button variant="ghost" size="sm" icon={LuPlus} onClick={() => void act('extend', { minutes: 10 })} disabled={busy} title={t("Um 10 Minuten verlängern")}>{t("+10 Min.")}</Button>
      {confirmEnd ? (
        <span className="inline-flex items-center gap-1">
          <Button variant="danger" size="sm" onClick={() => void act('finish')} disabled={busy}>{t("Jetzt beenden")}</Button>
          <Button variant="ghost" size="sm" onClick={() => setConfirmEnd(false)}>{t("Abbrechen")}</Button>
        </span>
      ) : (
        <Button variant="ghost" size="sm" icon={LuFlag} onClick={() => setConfirmEnd(true)} disabled={busy}>{t("Beenden")}</Button>
      )}
    </div>
  );
}

/** Earlier step in review mode (0.16.1): same display, but without actions. */
function PastStep({ sessionId, step, onNext }: { sessionId: string; step: Current; onNext: () => void }) {
  const noop = async (): Promise<void> => undefined;
  if (step.kind === 'exercise') return <ExerciseStep sessionId={sessionId} cur={step} busy={false} act={noop} onNext={onNext} elapsed={() => 0} reload={noop} readOnly />;
  if (step.kind === 'intro') return <IntroStep lesson={step.lesson} sessionId={sessionId} onNext={onNext} busy={false} whole />;
  if (step.kind === 'review') {
    return (
      <Card className="p-6">
        <p className="mb-2 text-xs text-forest-soft dark:text-night-muted">{t('Karteikarte')}</p>
        <p lang={step.card.promptLang} className="font-display text-xl font-semibold">{step.card.prompt}</p>
        {step.back ? <p className="mt-2"><No className="font-medium">{step.back.answer}</No></p> : null}
        <div className="mt-4 flex justify-end">
          <Button size="sm" icon={LuArrowRight} onClick={onNext}>{t('Weiter')}</Button>
        </div>
      </Card>
    );
  }
  return (
    <div className="flex justify-end">
      <Button size="sm" icon={LuArrowRight} onClick={onNext}>{t('Weiter')}</Button>
    </div>
  );
}

function ExerciseStep({ sessionId, cur, busy, act, onNext, elapsed, reload, readOnly = false }: { sessionId: string; cur: Extract<Current, { kind: 'exercise' }>; busy: boolean; act: (p: string, b?: unknown) => Promise<void>; onNext: () => void; elapsed: () => number; reload: () => Promise<void>; /** Review: view only */ readOnly?: boolean }) {
  const { me } = useApp();
  const [hints, setHints] = useState(0);
  const [confirmReveal, setConfirmReveal] = useState(false);
  const ex = cur.exercise;
  const done = readOnly || Boolean(cur.attempt || cur.result);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (done) nextRef.current?.focus();
  }, [done]);
  return (
    <div className="space-y-4">
      {cur.reading ? <ReadingText reading={cur.reading} /> : null}
      <Card className="p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge tone="outline">{TYPE_LABELS[ex.type] ?? ex.type}</Badge>
          <Badge tone="outline">{ex.level}</Badge>
          {ex.source === 'ai' ? <Badge tone="sand">{t("KI-generiert")}</Badge> : null}
          <span className="text-xs text-forest-soft dark:text-night-muted">{t(ex.objective)}</span>
        </div>
        <h2 className="mb-5 text-lg font-semibold">
          <RichText text={t(ex.instruction)} />
        </h2>
        <ExerciseInput key={ex.id + String(cur.index)} ex={ex} disabled={done || busy} graded={cur.attempt ? { answer: cur.attempt.answer, result: cur.attempt.result, correctAnswers: cur.attempt.feedback.correctAnswers, details: cur.attempt.feedback.details } : undefined} onSubmit={(answer) => void act(`steps/${cur.index}/answer`, { requestId: requestId(), answer, durationMs: elapsed() })} onFlip={ex.type === 'flashcard' ? () => post<{ back: string }>(`/api/sessions/${sessionId}/steps/${cur.index}/card-back`, {}).then((r) => r.back) : undefined} />
        {!done ? (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4 dark:border-night-line">
            {ex.hints.length > 0 && hints < ex.hints.length ? (
              <Button variant="ghost" size="sm" icon={LuLightbulb} onClick={() => setHints(hints + 1)}>{t("Hinweis ")}{ex.hints.length > 1 ? `(${hints + 1}/${ex.hints.length})` : ''}
              </Button>
            ) : null}
            {confirmReveal ? (
              <span className="inline-flex items-center gap-1 text-sm">{t("Sicher?")}<Button variant="secondary" size="sm" onClick={() => void act(`steps/${cur.index}/reveal`, { requestId: requestId() })} disabled={busy}>{t("Ja, Lösung zeigen")}</Button>
              </span>
            ) : (
              <Button variant="ghost" size="sm" icon={LuEye} onClick={() => setConfirmReveal(true)}>{t("Lösung zeigen")}</Button>
            )}
            {needsListening({ type: ex.type, payload: ex.view }) ? (
              // 0.27.0: not counted – another exercise without sound takes its place
              <Button variant="ghost" size="sm" icon={LuHeadphoneOff} onClick={() => void act(`steps/${cur.index}/swap`, { noAudio: true })} disabled={busy} data-testid="no-audio">
                {t('Kann ich gerade nicht anhören')}
              </Button>
            ) : null}
            <Button variant="ghost" size="sm" icon={LuShuffle} onClick={() => void act(`steps/${cur.index}/swap`)} disabled={busy} title={t("Andere Aufgabe oder überspringen")}>
              {cur.block === 'grammar' || cur.block === 'application' ? t('Austauschen') : t("Überspringen")}
            </Button>
          </div>
        ) : null}
        {hints > 0 && !done ? (
          <ul className="mt-3 space-y-1 text-sm">
            {ex.hints.slice(0, hints).map((h) => (
              <li key={h} className="flex gap-2">
                <LuLightbulb className="mt-0.5 h-4 w-4 shrink-0 text-sand-strong" aria-hidden /> <RichText text={h} />
              </li>
            ))}
          </ul>
        ) : null}
      </Card>
      {cur.attempt ? <Feedback attempt={cur.attempt} combo={readOnly ? 0 : countCombo(sessionId, cur.attempt.id, cur.attempt.result === 'correct' || cur.attempt.result === 'correct_with_typo')} exerciseType={ex.type} aiConfigured={fullAi(me) && !readOnly} onChanged={() => void reload()} /> : null}
      {readOnly && !cur.attempt && !cur.result ? <Alert tone="info">{t('Diese Aufgabe wurde nicht beantwortet.')}</Alert> : null}
      {!cur.attempt && cur.result?.status === 'skipped' ? <Alert tone="info">{t("Übersprungen – die Aufgabe bleibt für später offen.")}</Alert> : null}
      {done ? (
        <div className="flex items-center justify-end gap-3">
          <span className="hidden text-xs text-forest-soft sm:inline dark:text-night-muted">
            <Kbd>Enter</Kbd>{t(" weiter")}</span>
          <Button ref={nextRef} size="lg" icon={LuArrowRight} onClick={onNext} loading={busy} data-session={sessionId}>{t("Weiter")}</Button>
        </div>
      ) : null}
      {/* 1.11.0: not for exercises made by the AI – nobody else has them */}
      {done && ex.source !== 'ai' ? <ReportMistake key={ex.id} exerciseId={ex.id} type={ex.type} /> : null}
    </div>
  );
}

function ReviewStep({ sessionId, cur, busy, act, elapsed }: { sessionId: string; cur: Extract<Current, { kind: 'review' }>; busy: boolean; act: (p: string, b?: unknown) => Promise<void>; elapsed: () => number }) {
  const [typed, setTyped] = useState('');
  const [back, setBack] = useState<CardBack | null>(cur.back);
  const [err, setErr] = useState('');
  // 0.23.3: a wrong (or empty) answer → no self-assessment; „Wiederholen“ shows the same card again (same step,
  // the counter does not change). After a mistake the card is rated „Nochmal“ – it comes back soon.
  const [missed, setMissed] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const retryRef = useRef<HTMLButtonElement | null>(null);
  const card = cur.card;
  const correct = !!back?.check && back.check.kind !== 'none';
  const canRate = !!back && correct && !missed;
  const reveal = async (): Promise<void> => {
    try {
      setBack(await post<CardBack>(`/api/sessions/${sessionId}/steps/${cur.index}/card-back`, { typed: typed.trim() || null }));
    } catch (e) {
      setErr(errorMessage(e));
    }
  };
  const rate = async (rating: number): Promise<void> => {
    await act(`steps/${cur.index}/review`, { requestId: requestId(), rating, typed: typed.trim() || null, durationMs: elapsed() });
    await act('advance', { from: cur.index });
  };
  const retry = (): void => {
    setMissed(true);
    setBack(null);
    setTyped('');
    setErr('');
  };
  // focus on „Wiederholen“ after a wrong answer (Enter = repeat)
  useEffect(() => {
    if (back && !correct) retryRef.current?.focus();
  }, [back, correct]);
  useEffect(() => {
    if (!back || !canRate) return;
    const onKey = (e: globalThis.KeyboardEvent): void => {
      if (['1', '2', '3', '4'].includes(e.key) && !(e.target instanceof HTMLInputElement)) void rate(Number(e.key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [back]);
  const v = back?.vocabulary;
  return (
    <Card className="p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone="outline">{t("Karteikarte")}</Badge>
        <Badge tone="outline">{card.direction === 'no_de' ? t("Norwegisch → Deutsch") : t("Deutsch → Norwegisch")}</Badge>
        {card.isNew ? <Badge tone="sand">{t("neu")}</Badge> : null}
      </div>
      <div className="mb-5 flex min-h-28 items-center justify-center gap-2 rounded-2xl bg-sage-soft p-6 text-center dark:bg-night-line">
        {card.promptLang === course().tag ? <SpeakButton text={card.prompt} auto /> : null}
        <div>
          <p lang={card.promptLang} className="font-display text-2xl font-semibold">
            {card.prompt}
          </p>
          {card.gap ? (
            <div className="mt-3" data-testid="card-gap">
              <p lang={course().tag} className="text-lg">
                {card.gap.before}
                {back ? <strong className="text-fjord-strong dark:text-sage">{back.answer}</strong> : <span className="card-gap" role="img" aria-label={t('Lücke')} />}
                {card.gap.after}
              </p>
              <p className="mt-1 text-sm text-forest-soft dark:text-night-muted">{card.gap.de}</p>
            </div>
          ) : null}
        </div>
      </div>
      {!back ? (
        <form
          className="space-y-3"
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            void reveal();
          }}
        >
          <label htmlFor="typed" className="text-sm text-forest-soft dark:text-night-muted">{missed ? t("Zweiter Versuch – tippe die Antwort ein.") : card.gap ? t('Tippe das Wort so ein, wie es in den Satz passt.') : t("Antwort eintippen – ohne Eingabe zählt die Karte als nicht gewusst.")}{card.hint ? ` · ${t(card.hint)}` : ''}
          </label>
          <Input
            id="typed"
            ref={inputRef}
            value={typed}
            autoFocus
            lang={card.direction === 'de_no' ? course().tag : getLang()}
            onChange={(e: { target: { value: string } }) => setTyped(e.target.value)}
            onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void reveal();
              }
            }}
            autoComplete="off"
            spellCheck={false}
          />
          {card.direction === 'de_no' ? <SpecialChars onInsert={(ch) => insertAtCursor(inputRef.current, typed, ch, setTyped)} /> : null}
          <Button type="submit">{typed.trim() ? t("Prüfen") : t("Aufdecken")}</Button>
        </form>
      ) : (
        <div className="space-y-5 animate-fade-in">
          <div className="text-center">
            <p className="text-sm text-forest-soft dark:text-night-muted">{t("Antwort")}</p>
            <p lang={card.direction === 'de_no' ? course().tag : getLang()} className="font-display text-2xl font-semibold">
              {back.answer}
            </p>
            {back.check ? (
              <p className={cx('mt-1 text-sm', back.check.kind === 'exact' ? 'text-success' : back.check.kind === 'none' ? 'text-danger' : 'text-sand-strong dark:text-sand')}>{t('Deine Eingabe „{0}“:', { 0: typed })} {back.check.kind === 'exact' ? t('richtig') : back.check.kind === 'typo' ? t("fast – Tippfehler") : back.check.kind === 'special' ? t('fast – achte auf æ, ø, å') : back.check.kind === 'written' ? t('fast – hier ist das Wort gefragt') : back.check.kind === 'form' ? t('fast – richtiges Wort, der Satz braucht eine andere Form') : t("falsch")}
              </p>
            ) : (
              <p className="mt-1 text-sm text-danger">{t("Keine Antwort eingegeben – zählt als nicht gewusst.")}</p>
            )}
          </div>
          {v ? (
            <div className="rounded-xl border border-line p-4 text-sm dark:border-night-line">
              <div className="flex flex-wrap items-center gap-2">
                <SpeakButton text={v.forms[0] ?? v.lemma} />
                <No className="font-semibold">{v.lemma}</No>
                <span className="text-forest-soft dark:text-night-muted">
                  {POS_LABELS[v.pos]}
                  {v.gender ? ` · ${GENDER_LABELS[v.gender]}` : ''}
                </span>
              </div>
              {v.forms.length ? <No className="mt-1 block text-forest-soft dark:text-night-muted">{v.forms.join(' · ')}</No> : null}
              {v.examples.map((e) => (
                <p key={e.no} className="mt-1">
                  <No>{e.no}</No> <span className="text-forest-soft dark:text-night-muted">– {e.de}</span>
                </p>
              ))}
              {v.synonyms?.length ? (
                <p className="mt-1">{t('Ähnlich: ')}<No>{v.synonyms.join(', ')}</No>
                </p>
              ) : null}
              {v.antonyms?.length ? (
                <p className="mt-1">{t('Gegenteil: ')}<No>{v.antonyms.join(', ')}</No>
                </p>
              ) : null}
              {v.note ? (
                <p className="mt-1 text-sand-strong dark:text-sand">
                  <RichText text={v.note} />
                </p>
              ) : null}
            </div>
          ) : null}
          {!correct ? (
            <div className="flex flex-wrap items-center gap-3" data-testid="card-wrong">
              <Button ref={retryRef} icon={LuRotateCcw} onClick={retry} disabled={busy} data-testid="card-retry">
                {/* not „Wiederholen“: that is „Review“ elsewhere – here it means trying the same card again */}
                {t("Noch einmal versuchen")}
              </Button>
              <Button variant="secondary" icon={LuArrowRight} onClick={() => void rate(1)} loading={busy}>
                {t("Weiter")}
              </Button>
              <p className="w-full text-xs text-forest-soft dark:text-night-muted">{t("„Noch einmal versuchen“ zeigt dieselbe Karte noch einmal. Die Karte kommt bald wieder dran.")}</p>
            </div>
          ) : missed ? (
            <div className="space-y-2" data-testid="card-second-try">
              <p className="text-sm text-success">{t("Richtig im zweiten Versuch! Weil der erste Versuch falsch war, kommt die Karte bald noch einmal.")}</p>
              <Button icon={LuArrowRight} onClick={() => void rate(1)} loading={busy} autoFocus>
                {t("Weiter")}
              </Button>
            </div>
          ) : null}
          {canRate ? (
          <div>
            <p className="mb-2 text-sm font-medium">{t("Wie gut wusstest du es?")}</p>
            {cur.block === 'retry' ? <p className="mb-2 text-xs text-forest-soft dark:text-night-muted">{t('Übungsrunde: Die Karte kam vorhin mit „Nochmal“. Diese Bewertung ändert den Wiederholungsplan nicht mehr.')}</p> : null}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {back.intervals.map((iv) => (
                <button
                  key={iv.rating}
                  type="button"
                  disabled={busy}
                  onClick={() => void rate(iv.rating)}
                  className={cx(
                    'rounded-xl border px-3 py-2.5 text-sm transition-colors',
                    back.check?.suggestion === iv.rating ? 'border-fjord-strong ring-2 ring-fjord/30' : 'border-line-strong dark:border-night-line-strong',
                    iv.rating === 1 ? 'hover:bg-danger-soft dark:hover:bg-danger/25' : 'hover:bg-sage-soft dark:hover:bg-night-line',
                  )}
                >
                  <span className="block font-semibold">
                    <Kbd>{iv.rating}</Kbd> {t(iv.label)}
                  </span>
                  {cur.block === 'retry' ? null : <span className="text-xs text-forest-soft dark:text-night-muted">{daysLabel(iv.days)}</span>}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-forest-soft dark:text-night-muted">{t("Intervalle berechnet mit FSRS-5. Ehrliche Bewertung hilft dem Algorithmus.")}</p>
          </div>
          ) : null}
        </div>
      )}
      {err ? <Alert tone="danger" className="mt-3">{err}</Alert> : null}
    </Card>
  );
}

function LessonCompleteStep({ cur, onNext, busy }: { cur: Extract<Current, { kind: 'lesson_complete' }>; onNext: () => void; busy: boolean }) {
  const e = cur.evaluation;
  if (!e) return <Spinner label={t("Lektion wird ausgewertet …")} />;
  const passed = e.status === 'completed';
  return (
    <Card className={cx('space-y-4 p-7', passed ? 'border-success/40' : 'border-sand')}>
      <p className="text-xs font-semibold tracking-[0.14em] text-fjord-strong uppercase dark:text-sage">{t("Lektionsabschluss")}</p>
      <h2 className="text-2xl font-semibold">{passed ? (e.status === 'completed' ? t("Lektion geschafft") : '') : t("Fast geschafft")}</h2>
      <p className="font-display text-4xl font-semibold">{pct(e.accuracy)}</p>
      <p className="leading-relaxed">{tText(e.summary)}</p>
      {passed && e.nextGrammar?.length ? <GrammarHint topics={e.nextGrammar} /> : null}
      <div className="flex justify-end">
        <Button size="lg" icon={LuArrowRight} onClick={onNext} loading={busy} autoFocus>{t("Weiter")}</Button>
      </div>
    </Card>
  );
}

/** Hint after a lesson: first the related grammar, then the next lesson (0.15.0). */
function GrammarHint({ topics, action }: { topics: { id: string; title: string }[]; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-fjord/30 bg-sage-soft/60 p-4 text-sm dark:border-night-line dark:bg-night-line/50">
      <p className="mb-1 flex items-center gap-2 font-semibold">
        <LuLightbulb className="h-4 w-4 text-sand-strong dark:text-sand" aria-hidden />
        {t('Jetzt sinnvoll: die Grammatik zu dieser Lektion')}
      </p>
      <p className="text-forest-soft dark:text-night-muted">
        {t('Bevor du mit der nächsten Lektion weitermachst, festige die Grammatik, die in dieser Lektion vorkam:')}{' '}
        {topics.map((g, i) => (
          <span key={g.id}>
            {i > 0 ? ', ' : ''}„{t(g.title)}“
          </span>
        ))}
      </p>
      {action ? <div className="mt-3 flex flex-wrap gap-2">{action}</div> : null}
    </div>
  );
}

/** At the end of a session: repeat open exercises or start over – or grammar as the next step (0.15.0). */
function LessonNextActions({ evaluation: e }: { evaluation: Evaluation }) {
  const starter = useStarter();
  const open = new Set([...e.missingExerciseIds, ...e.weakExerciseIds]).size;
  const grammar = e.status === 'completed' && e.nextGrammar?.length ? <GrammarNext topics={e.nextGrammar} /> : null;
  if (open > 0 && (e.status !== 'completed' || isShaky(e.accuracy, open))) {
    return (
      <>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" icon={LuRotateCcw} loading={starter.busy} onClick={() => void starter.start(Math.max(5, Math.ceil(open * 1.5)), { mode: 'lesson', lessonId: e.lessonId, lessonScope: 'open', skipIntro: true })}>
          {t('Wiederholen ({0})', { 0: open })}
        </Button>
        <Button size="sm" variant="secondary" icon={LuPlay} disabled={starter.busy} onClick={() => void starter.start(20, { mode: 'lesson', lessonId: e.lessonId, lessonScope: 'all', skipIntro: true })}>
          {t('Von vorne beginnen')}
        </Button>
        {starter.error ? <Alert tone="danger">{starter.error}</Alert> : null}
        {starter.conflictUi}
      </div>
      {grammar}
      </>
    );
  }
  return grammar;
}

function GrammarNext({ topics }: { topics: { id: string; title: string }[] }) {
  const starter = useStarter();
  const first = topics[0]!;
    return (
      <GrammarHint
        topics={topics}
        action={
          <>
            <Button size="sm" icon={LuPlay} loading={starter.busy} onClick={() => void starter.start(10, { mode: 'grammar', grammarTopicId: first.id })}>
              {t('Grammatik üben')}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => navigate(`/grammatik/${first.id}`)}>
              {t('Erklärung lesen')}
            </Button>
            {starter.error ? <Alert tone="danger">{starter.error}</Alert> : null}
            {starter.conflictUi}
          </>
        }
      />
    );
}

interface Summary {
  activeSeconds: number;
  exercises: { answered: number; correct: number; revealed: number; accuracy: number | null };
  reviews: { total: number; byRating: number[] };
  lessons: Evaluation[];
  errorCategories: { category: string; count: number }[];
  skipped: number;
  nextSteps: string[];
}

function SessionSummary({ id, view, onExtended }: { id: string; view: SessionView; onExtended: (v: SessionView) => void }) {
  const [sum, setSum] = useState<Summary | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    get<Summary>(`/api/sessions/${id}/summary`).then(setSum).catch((e: unknown) => setErr(errorMessage(e)));
  }, [id]);
  const extend = async (): Promise<void> => {
    setBusy(true);
    try {
      onExtended(await post<SessionView>(`/api/sessions/${id}/extend`, { minutes: 15 }));
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  if (!sum) return err ? <Alert tone="danger">{err}</Alert> : <Spinner />;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Arrival />
      <Card className="-mt-6 rounded-t-none border-t-0 p-7">
        <p className="text-xs font-semibold tracking-[0.14em] text-fjord-strong uppercase dark:text-sage">{t("Sitzung beendet")}</p>
        <h1 lang={course().tag} className="mt-1 text-3xl font-semibold">
          {course().praise.done}
        </h1>
        <p className="text-forest-soft dark:text-night-muted">{t("Gut gemacht – hier ist dein Ergebnis.")}</p>
        <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-4">
          <div>
            <p className="text-sm text-forest-soft dark:text-night-muted">{t("Aktive Zeit")}</p>
            <p className="font-display text-2xl font-semibold">{Math.max(1, Math.round(view.activeSeconds / 60))}{t(" Min.")}</p>
          </div>
          <div>
            <p className="text-sm text-forest-soft dark:text-night-muted">{t("Übungen")}</p>
            <p className="font-display text-2xl font-semibold">
              {sum.exercises.correct}/{sum.exercises.answered}
            </p>
          </div>
          <div>
            <p className="text-sm text-forest-soft dark:text-night-muted">{t("Genauigkeit")}</p>
            <p className="font-display text-2xl font-semibold">{pct(sum.exercises.accuracy)}</p>
          </div>
          <div>
            <p className="text-sm text-forest-soft dark:text-night-muted">{t("Karten")}</p>
            <p className="font-display text-2xl font-semibold">{sum.reviews.total}</p>
          </div>
        </div>
      </Card>
      {sum.lessons.length ? (
        <Card>
          <h2 className="mb-2 font-semibold">{t("Lektionen")}</h2>
          {sum.lessons.map((l) => (
            <div key={l.lessonId} className="space-y-3 text-sm">
              <p>
                <Badge tone={l.status === 'completed' ? 'success' : 'sand'}>{l.status === 'completed' ? t('abgeschlossen') : t("in Arbeit")}</Badge> {tText(l.summary)}
              </p>
              <LessonNextActions evaluation={l} />
            </div>
          ))}
        </Card>
      ) : null}
      {sum.errorCategories.length ? (
        <Card>
          <h2 className="mb-2 font-semibold">{t("Daran arbeiten wir weiter")}</h2>
          <div className="flex flex-wrap gap-2">
            {sum.errorCategories.map((c) => (
              <Badge key={c.category} tone="sand">
                {ERROR_LABELS[c.category] ?? c.category} · {c.count}
              </Badge>
            ))}
          </div>
        </Card>
      ) : null}
      <Card>
        <h2 className="mb-2 font-semibold">{t("Nächste Schritte")}</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {sum.nextSteps.map((n) => (
            <li key={n}>{tText(n)}</li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button icon={LuHouse} onClick={() => navigate('/')}>{t("Zur Übersicht")}</Button>
          <Button variant="secondary" icon={LuPlus} onClick={() => void extend()} loading={busy}>{t("Weiterlernen (+15 Min.)")}</Button>
        </div>
        {err ? <Alert tone="warning" className="mt-3">{err}</Alert> : null}
      </Card>
    </div>
  );
}
