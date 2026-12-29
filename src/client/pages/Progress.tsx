/** Progress (STAT-01) and error journal (KI-03) – only real data, definitions disclosed. */
import { useState } from 'react';
import { LuCheck, LuFilterX, LuNotebookPen, LuPlay, LuRotateCcw, LuSearch, LuX } from 'react-icons/lu';
import { errorMessage, patch } from '../lib/api.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Link } from '../lib/router.tsx';
import { AREA_LABELS, cx, dateLabel, ERROR_GROUPS, ERROR_LABELS, groupByErrorGroup, pct } from '../lib/format.ts';
import { categoriesOf, EMPTY_ERROR_FILTER, filterErrors, isFilterActive, type ErrorFilter, type ErrorStatusFilter } from '../lib/error-filter.ts';
import { Alert, Badge, Button, Card, EmptyState, ErrorBlock, Input, No, PageHeader, ProgressBar, Select, Spinner, Stat } from '../components/ui.tsx';
import { useStarter } from '../components/StartSession.tsx';
import { locale, t as tr, tText } from '../i18n/index.ts';
import { WeekReviewCard } from '../components/WeekReviewCard.tsx';
import type { WeekReview } from '../../domain/week-review.ts';

interface Stats {
  weeks: { weekStart: string; minutes: number; attempts: number; correct: number; reviews: number }[];
  weekReview: WeekReview;
  areas: { area: string; score: number | null; attempts: number; label: string }[];
  vocabulary: { inDictionary: number; cards: number; unseenCards: number; active: number; passive: number };
  errors: { category: string; open: number; total: number; attempts: number }[];
  skills: { skillId: string; title: string; level: string; score: number | null; attempts: number; label: string }[];
  definitions: Record<string, string>;
}

function WeekChart({ weeks }: { weeks: Stats['weeks'] }) {
  const max = Math.max(10, ...weeks.map((w) => w.minutes));
  const W = 560;
  const H = 180;
  const bw = W / weeks.length;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H + 28}`} className="w-full" role="img" aria-label={tr("Lernminuten pro Woche, letzte 8 Wochen")}>
        {[0.5, 1].map((f) => (
          <line key={f} x1="0" x2={W} y1={H - H * f} y2={H - H * f} stroke="currentColor" className="text-line dark:text-night-line" strokeDasharray="3 4" />
        ))}
        {weeks.map((w, i) => {
          const h = (w.minutes / max) * (H - 16);
          return (
            <g key={w.weekStart}>
              <rect x={i * bw + bw * 0.2} y={H - h} width={bw * 0.6} height={Math.max(h, w.minutes ? 2 : 0)} rx="6" className="fill-fjord" />
              {w.minutes ? (
                <text x={i * bw + bw / 2} y={H - h - 6} textAnchor="middle" className="fill-forest-soft text-xs dark:fill-night-muted">
                  {w.minutes}
                </text>
              ) : null}
              <text x={i * bw + bw / 2} y={H + 18} textAnchor="middle" className="fill-forest-soft text-xs dark:fill-night-muted">
                {new Date(`${w.weekStart}T00:00:00`).toLocaleDateString(locale(), { day: '2-digit', month: '2-digit' })}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        <table>
          <thead>
            <tr>
              <th>{tr("Woche ab")}</th>
              <th>{tr("Minuten")}</th>
              <th>{tr("Antworten")}</th>
              <th>{tr("Karten")}</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) => (
              <tr key={w.weekStart}>
                <td>{w.weekStart}</td>
                <td>{w.minutes}</td>
                <td>{w.attempts}</td>
                <td>{w.reviews}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figcaption>
    </figure>
  );
}

function StatsTab() {
  const { data, error, loading, reload } = useApi<Stats>('/api/stats');
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const total = data.weeks.reduce((a, w) => a + w.minutes + w.attempts + w.reviews, 0);
  return (
    <div className="space-y-6">
      <WeekReviewCard review={data.weekReview} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <h2 className="mb-4 font-semibold">{tr("Lernzeit pro Woche (Minuten)")}</h2>
          {total === 0 ? <p className="text-sm text-forest-soft dark:text-night-muted">{tr("Noch keine Lernaktivität. Nach deiner ersten Sitzung erscheint hier dein Verlauf.")}</p> : <WeekChart weeks={data.weeks} />}
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold">{tr("Wortschatz")}</h2>
          <div className="grid grid-cols-2 gap-5">
            <Stat label={tr("Im Wörterbuch")} value={data.vocabulary.inDictionary} />
            <Stat label={tr("Karten")} value={data.vocabulary.cards} hint={tr('{0} noch nicht gelernt', { 0: data.vocabulary.unseenCards })} />
            <Stat label={tr("Aktiv abrufbar")} value={data.vocabulary.active} hint={tr("Deutsch → Norwegisch")} />
            <Stat label={tr("Passiv erkannt")} value={data.vocabulary.passive} hint={tr("Norwegisch → Deutsch")} />
          </div>
        </Card>
      </div>
      <Card>
        <h2 className="mb-4 font-semibold">{tr("Kompetenzprofil")}</h2>
        <div className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2">
          {data.areas.map((a) => (
            <div key={a.area} className="grid grid-cols-[110px_1fr_110px] items-center gap-3 text-sm">
              <span>{AREA_LABELS[a.area]}</span>
              {a.score === null ? <span className="h-2 rounded-full border border-dashed border-line dark:border-night-line" aria-hidden /> : <ProgressBar value={a.score} label={`${AREA_LABELS[a.area]} ${pct(a.score)}`} />}
              <span className="text-right text-xs text-forest-soft dark:text-night-muted">{a.score === null ? tr('unbekannt') : `${pct(a.score)} · ${tr(a.label)}`}</span>
            </div>
          ))}
        </div>
        {data.skills.length ? (
          <details className="mt-5">
            <summary className="cursor-pointer text-sm font-medium">{tr("Einzelne Lernziele (")}{data.skills.length})</summary>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
              {data.skills.map((s) => (
                <li key={s.skillId} className="flex items-center justify-between gap-2 rounded-lg bg-snow px-3 py-2 dark:bg-night">
                  <span>
                    <Badge tone="outline">{s.level}</Badge> {tr(s.title)}
                  </span>
                  <span className="text-xs text-forest-soft dark:text-night-muted">
                    {pct(s.score)} · {s.attempts}×
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </Card>
      <Card>
        <h2 className="mb-4 font-semibold">{tr("Fehlerquoten nach Kategorie")}</h2>
        {data.errors.length === 0 ? (
          <p className="text-sm text-forest-soft dark:text-night-muted">{tr("Noch keine Fehler erfasst.")}</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {data.errors.map((e) => (
              <li key={e.category} className="grid grid-cols-[160px_1fr_140px] items-center gap-3">
                <span>{ERROR_LABELS[e.category] ?? e.category}</span>
                <ProgressBar value={e.attempts ? Math.min(1, e.total / e.attempts) : 0} label={tr(`Fehlerquote ${ERROR_LABELS[e.category]}`)} />
                <span className="text-right text-xs text-forest-soft dark:text-night-muted">
                  {e.total}{tr(" Fehler / ")}{e.attempts}{tr(" Versuche · ")}{e.open}{tr(" offen")}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card className="bg-transparent shadow-none">
        <h2 className="mb-2 text-sm font-semibold">{tr("So werden die Werte berechnet")}</h2>
        <dl className="grid grid-cols-1 gap-2 text-xs text-forest-soft md:grid-cols-2 dark:text-night-muted">
          {Object.entries(data.definitions).map(([k, v]) => (
            <div key={k}>
              <dd>{tText(v)}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}

interface ErrorItem {
  id: string;
  source: string;
  category: string;
  original: string;
  correction: string;
  explanation: string;
  status: string;
  instruction: string | null;
  relevantAttempts: number;
  createdAt: string;
}

const STATUS_OPTIONS: { value: ErrorStatusFilter; label: string }[] = [
  { value: 'open', label: 'Offen' },
  { value: 'resolved', label: 'Behoben' },
  { value: 'dismissed', label: 'Verworfen' },
  { value: 'all', label: 'Alle' },
];

/** Filter bar (0.14.3): status, topic/error type, source, period, search. */
function ErrorFilterBar({ status, setStatus, filter, setFilter, shown, total, empty }: { empty: boolean; status: ErrorStatusFilter; setStatus: (s: ErrorStatusFilter) => void; filter: ErrorFilter; setFilter: (f: ErrorFilter) => void; shown: number; total: number }) {
  const set = <K extends keyof ErrorFilter>(k: K, v: ErrorFilter[K]): void => setFilter({ ...filter, [k]: v });
  return (
    <Card className="space-y-3 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap rounded-xl border border-line-strong p-1 dark:border-night-line-strong" role="radiogroup" aria-label={tr("Status")}>
          {STATUS_OPTIONS.map((o) => (
            <button key={o.value} type="button" role="radio" aria-checked={status === o.value} onClick={() => setStatus(o.value)} className={cx('rounded-lg px-3 py-1.5 text-sm', status === o.value ? 'bg-sage font-medium dark:bg-fjord/30' : '')}>
              {tr(o.label)}
            </button>
          ))}
        </div>
        {empty ? null : <div className="relative min-w-48 flex-1">
          <LuSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-forest-soft" aria-hidden />
          <Input value={filter.query} onChange={(e: { target: { value: string } }) => set('query', e.target.value)} placeholder={tr("Suchen (Wort, Korrektur, Erklärung) …")} aria-label={tr("Fehler durchsuchen")} className="pl-9" />
        </div>}
      </div>
      {/* 0.32.0: nothing to filter without entries */}
      {empty ? null : <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Select value={filter.group} onChange={(e: { target: { value: string } }) => setFilter({ ...filter, group: e.target.value, category: '' })} aria-label={tr("Thema")}>
          <option value="">{tr("Alle Themen")}</option>
          {ERROR_GROUPS.map((g) => (
            <option key={g.label} value={g.label}>{tr(g.label)}</option>
          ))}
        </Select>
        <Select value={filter.category} onChange={(e: { target: { value: string } }) => set('category', e.target.value)} aria-label={tr("Fehlerart")}>
          <option value="">{tr("Alle Fehlerarten")}</option>
          {categoriesOf(filter.group).map((c) => (
            <option key={c} value={c}>{ERROR_LABELS[c] ?? c}</option>
          ))}
        </Select>
        <Select value={filter.source} onChange={(e: { target: { value: string } }) => set('source', e.target.value as ErrorFilter['source'])} aria-label={tr("Herkunft")}>
          <option value="">{tr("Alle Herkünfte")}</option>
          <option value="exercise">{tr("Übung")}</option>
          <option value="tutor">{tr("KI-Tutor")}</option>
          <option value="writing">{tr("Schreiben")}</option>
        </Select>
        <Select value={filter.period} onChange={(e: { target: { value: string } }) => set('period', e.target.value as ErrorFilter['period'])} aria-label={tr("Zeitraum")}>
          <option value="all">{tr("Gesamter Zeitraum")}</option>
          <option value="7">{tr("Letzte 7 Tage")}</option>
          <option value="30">{tr("Letzte 30 Tage")}</option>
          <option value="90">{tr("Letzte 90 Tage")}</option>
        </Select>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-forest-soft dark:text-night-muted" aria-live="polite">{tr('{0} von {1} Einträgen', { 0: shown, 1: total })}</p>
        {isFilterActive(filter) ? (
          <Button variant="ghost" size="sm" icon={LuFilterX} onClick={() => setFilter(EMPTY_ERROR_FILTER)}>{tr("Filter zurücksetzen")}</Button>
        ) : null}
      </div>
      </>}
    </Card>
  );
}

function ErrorsTab() {
  const [status, setStatus] = useState<ErrorStatusFilter>('open');
  const [filter, setFilter] = useState<ErrorFilter>(EMPTY_ERROR_FILTER);
  const { data, error, loading, reload } = useApi<ErrorItem[]>(`/api/errors?status=${status}`);
  const shown = filterErrors(data ?? [], filter);
  const [err, setErr] = useState('');
  const starter = useStarter();
  const setItem = async (id: string, s: string): Promise<void> => {
    try {
      await patch(`/api/errors/${id}`, { status: s });
      reload();
    } catch (e) {
      setErr(errorMessage(e));
    }
  };
  // Targeted practice: the most frequent open error types of the current selection
  const freq = new Map<string, number>();
  for (const e of shown) if (e.status === 'open') freq.set(e.category, (freq.get(e.category) ?? 0) + 1);
  const cats = [...freq.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c).slice(0, 3);
  return (
    <div className="space-y-4">
      <ErrorFilterBar status={status} setStatus={setStatus} filter={filter} setFilter={setFilter} shown={shown.length} total={data?.length ?? 0} empty={data?.length === 0} />
      {cats.length ? (
        <div className="flex justify-end">
          {/* 0.25.0: without a filter the exact exercises answered wrongly come back (mistake repetition); with a
              filter or only tutor/writing mistakes the planner weights the chosen error types as before */}
          <Button
            icon={LuPlay}
            loading={starter.busy}
            onClick={() => void (!isFilterActive(filter) && shown.some((e) => e.status === 'open' && e.source === 'exercise') ? starter.start(10, { mode: 'mistakes' }) : starter.start(10, { mode: 'mixed', focusCategories: cats }))}
          >
            {isFilterActive(filter) ? tr("Auswahl gezielt üben (10 Min.)") : tr("Fehler gezielt üben (10 Min.)")}
          </Button>
        </div>
      ) : null}
      {starter.conflictUi}
      {err ? <Alert tone="danger">{err}</Alert> : null}
      {loading && !data ? <Spinner /> : null}
      <ErrorBlock error={error} onRetry={reload} />
      {data && data.length > 0 && shown.length === 0 ? (
        <EmptyState icon={LuFilterX} title={tr("Keine Einträge für diese Auswahl")} action={<Button variant="secondary" onClick={() => setFilter(EMPTY_ERROR_FILTER)}>{tr("Filter zurücksetzen")}</Button>}>{tr("Ändere den Filter oder setze ihn zurück.")}</EmptyState>
      ) : null}
      {data && data.length === 0 ? (
        <EmptyState icon={LuNotebookPen} title={status === 'open' ? tr("Keine offenen Fehler") : status === 'all' ? tr("Noch keine Einträge") : tr("Keine Einträge mit diesem Status")}>{tr("Fehler aus Übungen, dem KI-Tutor und dem Schreibtraining erscheinen hier. Wenn du eine Aufgabe später richtig löst, wird der Eintrag automatisch als behoben markiert.")}</EmptyState>
      ) : null}
      {groupByErrorGroup(shown).map((g) => (
        <section key={g.label} className="space-y-3" aria-label={tr(g.label)}>
          <h2 className="flex items-baseline gap-2 pt-2 font-semibold">
            {tr(g.label)} <span className="text-sm font-normal text-forest-soft dark:text-night-muted">({g.items.length})</span>
          </h2>
      <ul className="space-y-3">
        {g.items.map((e) => (
          <li key={e.id}>
            <Card className={cx('p-4', e.status !== 'open' && 'bg-snow dark:bg-night')}>
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                <Badge tone="sand">{ERROR_LABELS[e.category] ?? e.category}</Badge>
                <Badge tone="outline">{e.source === 'exercise' ? tr("Übung") : e.source === 'tutor' ? tr('KI-Tutor') : tr('Schreiben')}</Badge>
                {e.status !== 'open' ? <Badge tone="success">{e.status === 'resolved' ? tr('behoben') : tr('verworfen')}</Badge> : null}
                <span className="text-forest-soft dark:text-night-muted">
                  {dateLabel(e.createdAt)} · {e.relevantAttempts}{tr(" Versuche in dieser Kategorie")}</span>
              </div>
              {e.instruction ? <p className="mb-1 text-xs text-forest-soft dark:text-night-muted">{tr(e.instruction)}</p> : null}
              <p className="text-sm">
                <No className="text-danger line-through">{e.original || '—'}</No> → <No className="font-medium text-success">{e.correction}</No>
              </p>
              <p className="mt-1 text-sm text-forest-soft dark:text-night-muted">{e.explanation}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {e.status === 'open' ? (
                  <>
                    <Button size="sm" variant="ghost" icon={LuCheck} onClick={() => void setItem(e.id, 'resolved')}>{tr("Verstanden")}</Button>
                    <Button size="sm" variant="ghost" icon={LuX} onClick={() => void setItem(e.id, 'dismissed')} title={tr("z. B. wenn die Bewertung falsch war")}>{tr("Bewertung war falsch")}</Button>
                  </>
                ) : (
                  <Button size="sm" variant="ghost" icon={LuRotateCcw} onClick={() => void setItem(e.id, 'open')}>{tr("Wieder öffnen")}</Button>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
        </section>
      ))}
    </div>
  );
}

export function ProgressPage({ tab }: { tab: 'stats' | 'errors' }) {
  useDocumentTitle(tab === 'stats' ? 'Fortschritt' : 'Fehlerjournal');
  return (
    <>
      <PageHeader eyebrow={tr("Fortschritt")} title={tab === 'stats' ? tr("Deine Statistik") : tr('Fehlerjournal')} subtitle={tab === 'stats' ? tr("Kompetenzen statt bloßer Aktivität – alle Werte stammen aus deinen echten Lerndaten.") : tr("Wiederkehrende Fehler fließen automatisch in deine Lernplanung ein.")} />
      <nav className="mb-6 flex gap-1 border-b border-line dark:border-night-line" aria-label={tr("Bereiche")}>
        {[
          { to: '/fortschritt', label: 'Statistik', active: tab === 'stats' },
          { to: '/fehlerjournal', label: 'Fehlerjournal', active: tab === 'errors' },
        ].map((t) => (
          <Link key={t.to} to={t.to} ariaCurrent={t.active} className={cx('-mb-px border-b-2 px-4 py-2 text-sm', t.active ? 'border-fjord-strong font-semibold' : 'border-transparent text-forest-soft hover:text-forest dark:text-night-muted')}>
            {tr(t.label)}
          </Link>
        ))}
      </nav>
      {tab === 'stats' ? <StatsTab /> : <ErrorsTab />}
    </>
  );
}
