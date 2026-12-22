/**
 * „Freies Üben“ (1.5.0, owner's wish): choose completed lessons, a kind of exercise and the time, then practise.
 * Rules: domain/free-practice.ts. Only completed lessons are offered; the numbers are real exercises of the choice.
 */
import { useState } from 'react';
import { LuChevronDown, LuDumbbell, LuEar, LuPencilLine, LuPlay, LuRotateCcw, LuRoute, LuShuffle, LuTextCursorInput } from 'react-icons/lu';
import type { IconType } from 'react-icons';
import { course } from '../../course/current.ts';
import type { FreeKind } from '../../domain/free-practice.ts';
import { Segmented } from '../components/settings/common.tsx';
import { useStarter } from '../components/StartSession.tsx';
import { Alert, Button, Card, EmptyState, ErrorBlock, PageHeader, Spinner } from '../components/ui.tsx';
import { t } from '../i18n/index.ts';
import { cx } from '../lib/format.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { navigate } from '../lib/router.tsx';

interface FreeLesson {
  id: string;
  level: string;
  title: string;
  counts: Record<FreeKind, number>;
}

const MINUTES = [5, 10, 15, 30] as const;
/** With more lessons the levels start closed – otherwise the list pushes everything else off a phone screen. */
const OPEN_UP_TO = 6;

export function FreePracticePage() {
  useDocumentTitle('Freies Üben');
  const { data, error, loading, reload } = useApi<{ lessons: FreeLesson[] }>('/api/free-practice');
  // null = nothing changed yet: all completed lessons
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const [unfolded, setUnfolded] = useState<string[]>([]);
  const [kind, setKind] = useState<FreeKind>('mixed');
  const [minutes, setMinutes] = useState<number>(10);
  const starter = useStarter();
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;

  const header = <PageHeader title={t('Freies Üben')} subtitle={t('Stell dir eine Übungsrunde aus Lektionen zusammen, die du schon abgeschlossen hast.')} />;
  if (!data.lessons.length)
    return (
      <>
        {header}
        <EmptyState icon={LuDumbbell} title={t('Noch keine Lektion abgeschlossen')} action={<Button icon={LuRoute} onClick={() => navigate('/pfad')}>{t('Zum Lernpfad')}</Button>}>
          {t('Sobald du deine erste Lektion geschafft hast, kannst du hier frei üben.')}
        </EmptyState>
      </>
    );

  const isPicked = (id: string): boolean => (picked ? picked.has(id) : true);
  const chosen = data.lessons.filter((l) => isPicked(l.id));
  const count = (k: FreeKind): number => chosen.reduce((n, l) => n + l.counts[k], 0);
  const set = (ids: string[], on: boolean): void => {
    const next = new Set(chosen.map((l) => l.id));
    for (const id of ids) if (on) next.add(id);
    else next.delete(id);
    setPicked(next);
  };
  const levels = [...new Set(data.lessons.map((l) => l.level))];
  const KINDS: { id: FreeKind; icon: IconType; title: string; text: string }[] = [
    { id: 'mixed', icon: LuShuffle, title: t('Alles gemischt'), text: t('Aufgaben aller Arten') },
    { id: 'listen', icon: LuEar, title: t('Nur Hören'), text: t('Texte anhören und Diktate') },
    { id: 'write', icon: LuPencilLine, title: t('Übersetzen'), text: t('Wörter und Sätze selbst schreiben') },
    { id: 'gaps', icon: LuTextCursorInput, title: t('Lücken und Formen'), text: t('Das passende Wort, die passende Form') },
    { id: 'mistakes', icon: LuRotateCcw, title: t('Frühere Fehler'), text: t('Was du falsch hattest und noch nicht sitzt') },
  ];
  const available = count(kind);

  return (
    <>
      {header}
      <div className="max-w-3xl space-y-5">
        <Card>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{t('Welche Lektionen?')}</h2>
            <p className="text-sm text-forest-soft dark:text-night-muted" aria-live="polite" data-testid="free-chosen">{t('{0} von {1} gewählt', { 0: chosen.length, 1: data.lessons.length })}</p>
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            <Button variant="secondary" className="min-h-11" disabled={chosen.length === data.lessons.length} onClick={() => setPicked(null)}>{t('Alle auswählen')}</Button>
            <Button variant="secondary" className="min-h-11" disabled={!chosen.length} onClick={() => setPicked(new Set())}>{t('Auswahl leeren')}</Button>
          </div>
          <div className="space-y-3">
            {levels.map((lv) => {
              const inLevel = data.lessons.filter((l) => l.level === lv);
              const on = inLevel.filter((l) => isPicked(l.id)).length;
              const foldable = data.lessons.length > OPEN_UP_TO;
              const open = !foldable || unfolded.includes(lv);
              return (
                <fieldset key={lv}>
                  <legend className="sr-only">{t('Niveau {0}', { 0: lv })}</legend>
                  <div className="flex items-center rounded-xl bg-sage-soft dark:bg-night-line">
                    <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3 px-3 font-semibold">
                      <input
                        type="checkbox"
                        className="h-5 w-5 shrink-0 accent-fjord-strong"
                        checked={on === inLevel.length}
                        ref={(el) => {
                          if (el) el.indeterminate = on > 0 && on < inLevel.length;
                        }}
                        onChange={(e) => set(inLevel.map((l) => l.id), e.target.checked)}
                      />
                      <span className="flex-1">{t('Alle aus {0}', { 0: lv })}</span>
                      <span className="text-sm font-medium">{on} / {inLevel.length}</span>
                    </label>
                    {foldable ? (
                      <button
                        type="button"
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
                        aria-expanded={open}
                        aria-label={t('Lektionen aus {0} anzeigen', { 0: lv })}
                        onClick={() => setUnfolded(open ? unfolded.filter((x) => x !== lv) : [...unfolded, lv])}
                        data-testid={`free-open-${lv}`}
                      >
                        <LuChevronDown className={cx('h-5 w-5 transition-transform motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
                      </button>
                    ) : null}
                  </div>
                  <ul hidden={!open}>
                    {inLevel.map((l) => (
                      <li key={l.id}>
                        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-1.5 hover:bg-sage-soft/50 dark:hover:bg-night-line/50">
                          <input type="checkbox" className="h-5 w-5 shrink-0 accent-fjord-strong" checked={isPicked(l.id)} onChange={(e) => set([l.id], e.target.checked)} data-testid={`free-${l.id}`} />
                          <span lang={course().tag} className="min-w-0 break-words">{l.title}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </fieldset>
              );
            })}
          </div>
        </Card>

        <Card>
          <h2 id="free-kind" className="mb-3 text-lg font-semibold">{t('Was möchtest du üben?')}</h2>
          <div role="radiogroup" aria-labelledby="free-kind" className="grid gap-2 sm:grid-cols-2">
            {KINDS.map(({ id, icon: Icon, title, text }) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={kind === id}
                onClick={() => setKind(id)}
                data-testid={`free-kind-${id}`}
                className={cx(
                  'flex min-h-11 items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors',
                  kind === id ? 'border-fjord-strong bg-fjord-strong text-white' : 'border-line-strong bg-white hover:bg-sage-soft dark:border-night-line-strong dark:bg-night dark:hover:bg-night-line',
                )}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{title}</span>
                  <span className={cx('block text-sm', kind !== id && 'text-forest-soft dark:text-night-muted')}>{text}</span>
                </span>
                <span className="text-sm font-semibold">{count(id)}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <Segmented label={t('Wie viel Zeit hast du?')} value={minutes} options={MINUTES.map((m) => [m, t('{0} Min.', { 0: m })] as const)} onChange={setMinutes} />
          <p className="mt-4 mb-3 text-sm text-forest-soft dark:text-night-muted" aria-live="polite" data-testid="free-available">
            {!chosen.length
              ? t('Wähle mindestens eine Lektion aus.')
              : available
                ? t('Passende Aufgaben: {0}. Was lange her ist oder schiefging, kommt zuerst.', { 0: available })
                : kind === 'mistakes'
                  ? t('In dieser Auswahl gibt es keine offenen Fehler.')
                  : t('In dieser Auswahl gibt es dafür keine Aufgaben.')}
          </p>
          <div className="space-y-3">
            {starter.error ? <Alert tone="danger">{starter.error}</Alert> : null}
            {starter.conflictUi}
            <Button size="lg" icon={LuPlay} className="w-full sm:w-auto" loading={starter.busy} disabled={!available} onClick={() => void starter.start(minutes, { mode: 'free', free: { lessonIds: chosen.map((l) => l.id), kind } })} data-testid="free-start">
              {t('Üben')} · {t('{0} Min.', { 0: minutes })}
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
