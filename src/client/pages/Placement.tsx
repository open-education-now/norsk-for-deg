/**
 * Placement test (DID-05): level by level 5 exercises each, without solutions during the test.
 * At the end the person decides whether the result is applied (skipping lessons).
 */
import { useEffect, useState } from 'react';
import { ReadingPlain } from '../components/ReadingText.tsx';
import { LuArrowRight, LuCheck, LuGauge, LuHeadphones, LuNewspaper, LuX } from 'react-icons/lu';
import { ApiError, errorMessage, get, post } from '../lib/api.ts';
import { useDocumentTitle } from '../lib/hooks.ts';
import { navigate } from '../lib/router.tsx';
import { Alert, Badge, Button, Card, Emph, ErrorBlock, No, ProgressBar, Spinner } from '../components/ui.tsx';
import { ExerciseInput, type PublicExercise } from '../components/exercises/ExerciseInput.tsx';
import { t } from '../i18n/index.ts';

interface PlacementTest {
  id: string;
  status: 'active' | 'finished' | 'applied' | 'cancelled';
  done: boolean;
  resultLevel: string | null;
  level: string | null;
  position: number;
  total: number;
  answeredTotal: number;
  extended: boolean;
  current: PublicExercise | null;
  context: { kind: 'reading'; title: string; text: string } | { kind: 'listening'; title: string; situation: string; speakers: string[] } | null;
  canSkip: boolean;
  blocks: { level: string; correct: number | null; total: number; skipped: number; passed: boolean | null }[];
  unlockCount: number;
}

const LEVELS = 6;
/** Progress by level: a second round of 5 (1.11.0) takes up the second half of its level, so the bar never goes back. */
const progress = (test: PlacementTest): number => (test.blocks.length - 1 + (test.position - 1) / Math.max(10, test.total)) / LEVELS;

export function PlacementPage() {
  useDocumentTitle('Einstufungstest');
  const [test, setTest] = useState<PlacementTest | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const load = async (): Promise<void> => {
    try {
      const r = await get<{ test: PlacementTest | null }>('/api/placement');
      setTest(r.test);
      setLoaded(true);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e : null);
    }
  };
  useEffect(() => {
    void load();
  }, []);

  const run = async (fn: () => Promise<void>): Promise<void> => {
    setBusy(true);
    setActionError('');
    try {
      await fn();
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const start = (): Promise<void> => run(async () => setTest(await post<PlacementTest>('/api/placement')));
  const answer = (exerciseId: string, value: unknown, skipped = false): Promise<void> =>
    run(async () => setTest(await post<PlacementTest>(`/api/placement/${test!.id}/answer`, { exerciseId, answer: value, ...(skipped ? { skipped: true } : {}) })));
  const cancel = (): Promise<void> =>
    run(async () => {
      if (test) await post(`/api/placement/${test.id}/cancel`);
      navigate('/');
    });
  const apply = (): Promise<void> =>
    run(async () => {
      await post(`/api/placement/${test!.id}/apply`);
      navigate(test!.resultLevel ? '/einstufung/woerter' : '/');
    });

  if (error) return <ErrorBlock error={error} onRetry={() => void load()} />;
  if (!loaded) return <Spinner label={t("Einstufungstest wird geladen …")} />;

  const errorAlert = actionError ? (
    <Alert tone="danger" className="mt-4">
      {actionError}
    </Alert>
  ) : null;

  // ── Introduction ──
  if (!test) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <Card className="p-7">
          <p className="mb-1 text-xs font-semibold tracking-[0.14em] text-fjord-strong uppercase dark:text-sage">{t("Einstufung")}</p>
          <h1 className="mb-3 flex items-center gap-2 text-3xl font-semibold">
            <LuGauge className="h-7 w-7 text-fjord-strong dark:text-sage" aria-hidden />{t(" Was kannst du schon?")}</h1>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
            <li>{t("Der Test beginnt ganz leicht (A0) und wird Niveau für Niveau schwerer – je 5 Aufgaben.")}</li>
            <li>{t("Alle 5 richtig: Es geht zum nächsten Niveau. Bei 3 oder 4 folgen fünf weitere Aufgaben, und du brauchst 8 von 10. Sonst ist der Test zu Ende.")}</li>
            <li>{t("Während des Tests siehst du keine Lösungen. Wenn du etwas nicht weißt, wähle „Weiß ich nicht“ – raten verfälscht das Ergebnis.")}</li>
            <li>{t("Je Niveau ist eine Höraufgabe dabei, ab A1 auch eine Leseaufgabe (der Text steht direkt dabei). Kannst du gerade nichts anhören, bekommst du stattdessen eine Aufgabe ohne Hören.")}</li>
            <li>{t("Dauer: etwa 5–25 Minuten. Am Ende entscheidest du, ob Lektionen übersprungen werden. Das lässt sich in den Einstellungen zurücknehmen.")}</li>
          </ul>
        </Card>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => navigate('/')}>{t("Lieber bei A0 anfangen")}</Button>
          <Button size="lg" icon={LuArrowRight} onClick={() => void start()} loading={busy} autoFocus>{t("Test starten")}</Button>
        </div>
        {errorAlert}
      </div>
    );
  }

  // ── Result ──
  if (test.done) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <Card className="p-7">
          <p className="mb-1 text-xs font-semibold tracking-[0.14em] text-fjord-strong uppercase dark:text-sage">{t("Ergebnis")}</p>
          {test.resultLevel ? (
            <>
              <h1 className="mb-2 text-3xl font-semibold">{t("Niveau {0} sitzt", { 0: test.resultLevel })}</h1>
              <p className="text-sm leading-relaxed"><Emph text={test.unlockCount === 1 ? t("Wenn du das Ergebnis übernimmst, wird **1 Lektion** bis einschließlich {1} als „per Einstufung übersprungen“ markiert und die nächste Lektion wird freigeschaltet.", { 1: test.resultLevel }) : t("Wenn du das Ergebnis übernimmst, werden **{0} Lektionen** bis einschließlich {1} als „per Einstufung übersprungen“ markiert und die nächste Lektion wird freigeschaltet.", { 0: test.unlockCount, 1: test.resultLevel })} /></p>
              <p className="mt-2 text-sm text-forest-soft dark:text-night-muted">{t("Übersprungene Lektionen kannst du jederzeit öffnen und üben. Ihre Wörter kommen nicht automatisch in die Wiederholung. Nach dem Übernehmen kannst du sie durchsehen und die unbekannten zu Karteikarten machen.")}</p>
            </>
          ) : (
            <>
              <h1 className="mb-2 text-3xl font-semibold">{t("Am besten von vorn")}</h1>
              <p className="text-sm leading-relaxed">{t("Der Einstieg (A0) ist noch nicht ganz sicher. Kein Problem: Die ersten Lektionen sind kurz, und was du schon kannst, geht dort schnell.")}</p>
            </>
          )}
          <ul className="mt-5 divide-y divide-line text-sm dark:divide-night-line">
            {test.blocks.map((b) => (
              <li key={b.level} className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <Badge tone={b.passed ? 'green' : 'neutral'}>{b.level}</Badge>
                  {b.correct ?? 0}{t(" von ")}{b.total}{t(" richtig")}{b.skipped ? <span className="text-forest-soft dark:text-night-muted">{t("(Höraufgabe übersprungen)")}</span> : null}
                </span>
                {b.passed ? (
                  <span className="inline-flex items-center gap-1 text-success dark:text-sage">
                    <LuCheck className="h-4 w-4" aria-hidden />{t(" bestanden")}</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-forest-soft dark:text-night-muted">
                    <LuX className="h-4 w-4" aria-hidden />{t(" noch nicht")}</span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-forest-soft dark:text-night-muted">{t("Lernschätzung aus wenigen Aufgaben, kein Zertifikat.")}</p>
        </Card>
        <div className="flex flex-wrap justify-end gap-2">
          {test.resultLevel ? (
            <>
              <Button variant="ghost" onClick={() => void cancel()} disabled={busy}>{t("Nicht übernehmen")}</Button>
              <Button size="lg" icon={LuArrowRight} onClick={() => void apply()} loading={busy} autoFocus>{t("Übernehmen")}</Button>
            </>
          ) : (
            <Button size="lg" icon={LuArrowRight} onClick={() => void apply()} loading={busy} autoFocus>{t("Mit A0 starten")}</Button>
          )}
        </div>
        {errorAlert}
      </div>
    );
  }

  // ── Exercise ──
  const ex = test.current;
  const lastBlock = test.blocks[test.blocks.length - 2];
  const justPassed = test.position === 1 && lastBlock?.passed ? lastBlock : null;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-forest-soft dark:text-night-muted">
            <Badge tone="green">{t("Niveau ")}{test.level}</Badge>
            <span>{t("Aufgabe ")}{test.position}{t(" von ")}{test.total}
            </span>
          </div>
          <Button variant="ghost" size="sm" icon={LuX} onClick={() => void cancel()} disabled={busy}>{t("Test abbrechen")}</Button>
        </div>
        <ProgressBar value={progress(test)} label={t("Fortschritt des Einstufungstests")} />
      </div>
      {justPassed ? (
        <Alert tone="success" className="mb-4">
          {justPassed.level}{t(" bestanden (")}{justPassed.correct}{t(" von ")}{justPassed.total}{t("). Weiter mit ")}{test.level}.
        </Alert>
      ) : null}
      {test.extended && test.position === 6 ? <Alert tone="info" className="mb-4">{t('Knappes Ergebnis: Fünf weitere Aufgaben machen es sicherer.')}</Alert> : null}
      {ex ? (
        <Card key={ex.id} className="animate-fade-in p-6">
          <p className="mb-1 text-xs text-forest-soft dark:text-night-muted">{t(ex.objective)}</p>
          <h1 className="mb-4 text-lg font-semibold">{t(ex.instruction)}</h1>
          {test.context?.kind === 'reading' ? (
            <div className="mb-5 rounded-xl border border-line bg-snow p-4 dark:border-night-line dark:bg-night">
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <LuNewspaper className="h-4 w-4 text-fjord-strong dark:text-sage" aria-hidden />{t(" Lesetext: ")}<No>{test.context.title}</No>
              </p>
              <ReadingPlain text={test.context.text} />
            </div>
          ) : null}
          {test.context?.kind === 'listening' ? (
            <div className="mb-5 rounded-xl border border-line bg-snow p-4 text-sm dark:border-night-line dark:bg-night">
              <p className="mb-1 flex items-center gap-2 font-semibold">
                <LuHeadphones className="h-4 w-4 text-fjord-strong dark:text-sage" aria-hidden />{t(" Hörsituation: ")}<No>{test.context.title}</No>
              </p>
              <p>{test.context.situation}</p>
              <p className="mt-1 text-forest-soft dark:text-night-muted">{t("Es sprechen nacheinander: ")}{test.context.speakers.join(t(', dann '))}{t(". Du kannst den Text mehrmals anhören.")}</p>
            </div>
          ) : null}
          <ExerciseInput key={ex.id} ex={ex} disabled={busy} submitLabel="Weiter" onSubmit={(a) => void answer(ex.id, a)} />
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4 dark:border-night-line">
            <Button variant="ghost" size="sm" onClick={() => void answer(ex.id, null)} disabled={busy}>{t("Weiß ich nicht")}</Button>
            {test.canSkip ? (
              <Button variant="ghost" size="sm" onClick={() => void answer(ex.id, null, true)} disabled={busy}>{t("Kann ich gerade nicht anhören")}</Button>
            ) : null}
          </div>
        </Card>
      ) : null}
      {errorAlert}
    </div>
  );
}
