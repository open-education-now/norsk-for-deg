/**
 * Learning path A0 → C1 (DID-01): fixed order, prerequisites visible.
 * 0.31.0: the lessons of a level are stations on a trail; the next one stands out and can be started directly.
 */
import { course } from '../../course/current.ts';
import { LuCheck, LuChevronRight, LuDumbbell, LuLock, LuMountainSnow } from 'react-icons/lu';
import { useState } from 'react';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Link, navigate } from '../lib/router.tsx';
import { cx, pct } from '../lib/format.ts';
import { Badge, Button, Card, ErrorBlock, PageHeader, ProgressBar, Spinner } from '../components/ui.tsx';
import { currentLevel, LevelSection } from '../components/LevelSection.tsx';
import { t } from '../i18n/index.ts';

interface PathData {
  lessons: { id: string; level: string; order: number; title: string; subtitle: string; topic: string; estimatedMinutes: number; exerciseCount: number; status: string; accuracy: number | null; placed?: boolean; solid?: boolean; checkDue?: boolean }[];
  levels: { level: string; title: string; description: string; available: boolean }[];
}
type PathLesson = PathData['lessons'][number];

type PathFilter = 'all' | 'open' | 'done' | 'check';
const FILTERS: [PathFilter, string][] = [
  ['all', 'Alle Lektionen'],
  ['open', 'Noch offen'],
  ['done', 'Abgeschlossen'],
  ['check', 'Check fällig'],
];

const finished = (l: PathLesson): boolean => l.status === 'completed' || Boolean(l.placed);

/** Short status next to the lesson – only where it says more than the symbol. */
function statusBadge(l: PathLesson) {
  // Competence check: „gefestigt“ (consolidated) after a passed check, „Check fällig“ (check due) when it is pending
  if (l.placed) return <Badge tone="outline">{t('übersprungen')}</Badge>;
  if (l.checkDue) return <Badge tone="sand">{t('Check fällig')}</Badge>;
  if (l.solid) return <Badge tone="success">{t('gefestigt')}</Badge>;
  if (l.status === 'in_progress') return <Badge tone="sand">{t('begonnen')}</Badge>;
  return null;
}

const STATUS_TEXT: Record<string, string> = { completed: 'abgeschlossen', in_progress: 'begonnen', available: 'verfügbar', locked: 'gesperrt' };

/** `reason`: the first locked lesson of the list shows why it is locked; the ones after it say it to screen readers only (one line instead of one per lesson). */
function Station({ l, next, reason }: { l: PathLesson; next: boolean; reason: boolean }) {
  const locked = l.status === 'locked';
  const done = finished(l);
  const details = l.placed ? t('per Einstufung') : l.accuracy !== null ? pct(l.accuracy) : t(`~${l.estimatedMinutes} Min.`);
  const body = (
    <>
      <span className={cx('path-node', done ? 'is-done' : !locked && 'is-open')} aria-hidden>
        {done ? <LuCheck className="h-5 w-5" /> : locked ? <LuLock className="h-4 w-4" /> : l.order}
      </span>
      <span className="min-w-0 flex-1">
        {next ? <span className="block text-xs font-bold tracking-wide text-barn uppercase dark:text-sand">{t('Hier geht es weiter')}</span> : null}
        <span lang={course().tag} className={cx('block font-display font-semibold break-words', locked && 'text-forest-soft dark:text-night-muted')}>{l.title}</span>
        <span className="block text-sm text-forest-soft dark:text-night-muted">{t(l.subtitle)}</span>
        <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-forest-soft dark:text-night-muted">
          <span className="sr-only">{t('Lektion {0}', { 0: l.order })}, {t(STATUS_TEXT[l.status] ?? '')}</span>
          <span>{details}</span>
          {statusBadge(l)}
        </span>
        {locked ? <span className={reason ? 'mt-0.5 block text-xs text-forest-soft dark:text-night-muted' : 'sr-only'} data-testid={reason ? 'path-locked-reason' : undefined}>{t('Erst vorherige Lektion abschließen')}</span> : null}
      </span>
      {locked ? null : <LuChevronRight className="h-5 w-5 shrink-0 text-forest-soft dark:text-night-muted" aria-hidden />}
    </>
  );
  if (locked)
    return (
      // the reason is written out: a label on a plain block is not read aloud, and nothing happens on a tap (review 2026-12-29);
      // visible on the first locked lesson only, for screen readers on all of them
      <div className="path-item is-locked" data-testid="path-locked">
        {body}
      </div>
    );
  return (
    <Link to={`/lektion/${l.id}`} className={cx('path-item', next && 'is-next')}>
      {body}
    </Link>
  );
}

export function PathPage() {
  useDocumentTitle('Lernpfad');
  const { data, error, loading, reload } = useApi<PathData>('/api/path');
  const [filter, setFilter] = useState<PathFilter>('all');
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const current = currentLevel(data.levels.map((lv) => lv.level), data.lessons, (l) => !finished(l));
  const matches = (l: PathLesson): boolean => (filter === 'all' ? true : filter === 'open' ? !finished(l) : filter === 'done' ? finished(l) : Boolean(l.checkDue));
  // the station after the furthest finished lesson – the same idea as „next lesson“ on the overview
  const furthest = data.lessons.reduce((n, l, i) => (finished(l) ? i : n), -1);
  const open = (l: PathLesson): boolean => !finished(l) && l.status !== 'locked';
  const nextId = (data.lessons.slice(furthest + 1).find(open) ?? data.lessons.find(open))?.id;
  const doneAll = data.lessons.filter(finished).length;
  // the first locked lesson that is shown carries the visible reason
  const firstLockedId = data.lessons.find((l) => l.status === 'locked' && matches(l))?.id;
  return (
    <>
      <PageHeader title={t('Lernpfad')} subtitle={t('Schritt für Schritt von den ersten Wörtern bis zum Beruf. Die nächste Lektion öffnet sich, sobald du die vorherige geschafft hast.')} actions={doneAll ? <Button variant="secondary" icon={LuDumbbell} className="min-h-11" onClick={() => navigate('/pfad/ueben')} data-testid="free-practice">{t('Freies Üben')}</Button> : undefined} />
      <div className="mb-5 space-y-1.5">
        <p className="flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-2 font-medium">
            <LuMountainSnow className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden /> {t('{0} von {1} Lektionen geschafft', { 0: doneAll, 1: data.lessons.length })}
          </span>
        </p>
        <ProgressBar value={doneAll / Math.max(1, data.lessons.length)} label={t('Fortschritt im Lernpfad')} />
      </div>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label={t('Anzeigen:')}>
        {FILTERS.map(([v, label]) => (
          <button
            key={v}
            type="button"
            aria-pressed={filter === v}
            onClick={() => setFilter(v)}
            className={cx('rounded-full border px-3.5 py-2 text-sm font-medium transition-colors', filter === v ? 'border-fjord-strong bg-fjord-strong text-white' : 'border-line-strong bg-paper hover:bg-sage-soft dark:border-night-line-strong dark:bg-night-card dark:hover:bg-night-line')}
          >
            {t(label)}
          </button>
        ))}
      </div>
      <ol className="space-y-4">
        {data.levels.map((lv) => {
          const all = data.lessons.filter((l) => l.level === lv.level);
          const lessons = all.filter(matches);
          const done = all.filter(finished).length;
          if (filter !== 'all' && !lessons.length) return null;
          return (
            <li key={lv.level}>
              <LevelSection
                id={`path.${lv.level}`}
                level={lv.level}
                title={t(lv.title)}
                defaultOpen={lv.level === current}
                forceOpen={filter !== 'all'}
                meta={all.length ? <Badge tone={done === all.length ? 'success' : 'outline'}>{done} / {all.length}</Badge> : null}
              >
                <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">{t(lv.description)}</p>
                {lessons.length === 0 ? (
                  <Card className="border-dashed bg-transparent shadow-none">
                    <p className="text-sm text-forest-soft dark:text-night-muted">{t('Für ')}{lv.level}{t(' sind keine Lektionen hinterlegt.')}</p>
                  </Card>
                ) : (
                  <ul className="path-list">
                    {lessons.map((l) => (
                      <li key={l.id}>
                        <Station l={l} next={l.id === nextId} reason={l.id === firstLockedId} />
                      </li>
                    ))}
                  </ul>
                )}
              </LevelSection>
            </li>
          );
        })}
      </ol>
      {filter !== 'all' && !data.lessons.some(matches) ? <p className="text-sm text-forest-soft dark:text-night-muted">{t('Hier ist gerade nichts.')}</p> : null}
    </>
  );
}
