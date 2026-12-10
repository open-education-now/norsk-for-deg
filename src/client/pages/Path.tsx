/** Learning path A0 → C1 (DID-01): fixed order, prerequisites visible. */
import { LuCheck, LuChevronRight, LuCircleDashed, LuLock } from 'react-icons/lu';
import { useState } from 'react';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Link } from '../lib/router.tsx';
import { cx, pct } from '../lib/format.ts';
import { Badge, Card, ErrorBlock, PageHeader, Select, Spinner } from '../components/ui.tsx';
import { currentLevel, LevelSection } from '../components/LevelSection.tsx';
import { t } from '../i18n/index.ts';

interface PathData {
  lessons: { id: string; level: string; order: number; title: string; subtitle: string; topic: string; estimatedMinutes: number; exerciseCount: number; status: string; accuracy: number | null; placed?: boolean; solid?: boolean; checkDue?: boolean }[];
  levels: { level: string; title: string; description: string; available: boolean }[];
}

type PathFilter = 'all' | 'open' | 'done' | 'check';
const FILTERS: [PathFilter, string][] = [
  ['all', 'Alle Lektionen'],
  ['open', 'Noch offen'],
  ['done', 'Abgeschlossen'],
  ['check', 'Check fällig'],
];

const STATUS: Record<string, { label: string; tone: 'success' | 'sand' | 'green' | 'outline' }> = {
  completed: { label: 'abgeschlossen', tone: 'success' },
  in_progress: { label: 'begonnen', tone: 'sand' },
  available: { label: 'verfügbar', tone: 'green' },
  locked: { label: 'gesperrt', tone: 'outline' },
};

export function PathPage() {
  useDocumentTitle('Lernpfad');
  const { data, error, loading, reload } = useApi<PathData>('/api/path');
  const [filter, setFilter] = useState<PathFilter>('all');
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const finished = (l: PathData['lessons'][number]): boolean => l.status === 'completed' || Boolean(l.placed);
  const current = currentLevel(data.levels.map((lv) => lv.level), data.lessons, (l) => !finished(l));
  const matches = (l: PathData['lessons'][number]): boolean =>
    filter === 'all' ? true : filter === 'open' ? !finished(l) : filter === 'done' ? finished(l) : Boolean(l.checkDue);
  return (
    <>
      <PageHeader eyebrow={t("Kompetenzgraph")} title={t("Lernpfad")} subtitle={t("Von den ersten Lauten bis zur beruflichen Kommunikation. Lektionen werden der Reihe nach freigeschaltet. Was du schon kannst, überspringst du mit dem Einstufungstest (Einstellungen).")} />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label htmlFor="path-filter" className="text-sm font-medium">{t("Anzeigen:")}</label>
        <Select id="path-filter" value={filter} onChange={(e: { target: { value: string } }) => setFilter(e.target.value as PathFilter)} className="w-auto">
          {FILTERS.map(([v, label]) => <option key={v} value={v}>{t(label)}</option>)}
        </Select>
        <span className="text-sm text-forest-soft dark:text-night-muted">{t("Dein aktuelles Niveau ist aufgeklappt – die anderen öffnest du mit einem Klick.")}</span>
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
                meta={all.length ? <Badge tone={done === all.length ? 'success' : 'outline'}>{done} / {all.length}{t(" Lektionen")}</Badge> : null}
              >
              <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">{t(lv.description)}</p>
              {lessons.length === 0 ? (
                <Card className="border-dashed bg-transparent shadow-none">
                  <p className="text-sm text-forest-soft dark:text-night-muted">{t("Für ")}{lv.level}{t(" sind keine Lektionen hinterlegt.")}</p>
                </Card>
              ) : (
                <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {lessons.map((l) => {
                    // Competence check: „gefestigt“ (consolidated) after a passed check, „Check fällig“ (check due) when it is pending
                    const st = l.placed ? { label: t("übersprungen"), tone: 'outline' as const } : l.solid ? { label: t('gefestigt'), tone: 'success' as const } : l.checkDue ? { label: t('Check fällig'), tone: 'sand' as const } : (STATUS[l.status] ?? STATUS.available!);
                    const locked = l.status === 'locked';
                    const body = (
                      <div className="flex items-center gap-4">
                        <span
                          className={cx(
                            'grid h-10 w-10 shrink-0 place-items-center rounded-full',
                            l.status === 'completed' ? 'bg-success-soft text-success' : locked ? 'bg-sage-soft/60 text-forest-soft dark:bg-night-line' : 'bg-sage text-forest',
                          )}
                        >
                          {l.status === 'completed' ? <LuCheck className="h-5 w-5" aria-hidden /> : locked ? <LuLock className="h-4 w-4" aria-hidden /> : <LuCircleDashed className="h-5 w-5" aria-hidden />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-forest-soft dark:text-night-muted">{t("Lektion ")}{l.order} · {t(l.topic)}</p>
                          <p lang="nb" className="truncate font-display font-semibold">{l.title}</p>
                          <p className="truncate text-sm text-forest-soft dark:text-night-muted">{t(l.subtitle)}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge tone={st.tone}>{t(st.label)}</Badge>
                          <span className="text-xs text-forest-soft dark:text-night-muted">{l.placed ? t("per Einstufung") : l.accuracy !== null ? pct(l.accuracy) : t(`~${l.estimatedMinutes} Min.`)}</span>
                        </div>
                        {!locked ? <LuChevronRight className="h-5 w-5 text-forest-soft" aria-hidden /> : null}
                      </div>
                    );
                    return (
                      <li key={l.id} className="min-w-0">
                        {locked ? (
                          <div className="rounded-2xl border border-line bg-paper/50 p-4 opacity-70 dark:border-night-line dark:bg-night-card/50" aria-label={t(`${l.title} – gesperrt, erst vorherige Lektion abschließen`)}>
                            {body}
                          </div>
                        ) : (
                          <Link to={`/lektion/${l.id}`} className="block rounded-2xl border border-line bg-paper p-4 transition-colors hover:border-fjord/50 hover:bg-white dark:border-night-line dark:bg-night-card dark:hover:bg-night-line/60">
                            {body}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              </LevelSection>
            </li>
          );
        })}
      </ol>
    </>
  );
}
