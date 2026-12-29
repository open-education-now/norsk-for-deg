/**
 * Words of the lessons skipped by the placement test (1.11.0). The test asks only a few exercises per level, so gaps in the basic
 * vocabulary stay unnoticed. Here the person looks through the words lesson by lesson and taps the unknown ones; only these
 * become flashcards. The meaning appears after the tap, so that nobody just nods at what they read.
 */
import { useState } from 'react';
import { LuCheck, LuChevronDown, LuPlus } from 'react-icons/lu';
import { errorMessage, get, post } from '../lib/api.ts';
import { cx } from '../lib/format.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { navigate } from '../lib/router.tsx';
import { Alert, Badge, Button, Card, EmptyState, ErrorBlock, No, PageHeader, Spinner } from '../components/ui.tsx';
import { LuListChecks } from 'react-icons/lu';
import { t } from '../i18n/index.ts';

interface PathLesson { id: string; level: string; order: number; title: string; placed?: boolean }
interface Word { id: string; display: string; meaningDe: string }

export function PlacedWordsPage() {
  useDocumentTitle('Wörter prüfen');
  const { data, error, loading, reload } = useApi<{ lessons: PathLesson[] }>('/api/path');
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  const placed = (data?.lessons ?? []).filter((l) => l.placed);
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow={t('Einstufung')} title={t('Welche Wörter kennst du noch nicht?')} subtitle={t('Der Test hat nur wenige Aufgaben. Sieh dir die Wörter der übersprungenen Lektionen an und tippe auf jedes, das du nicht kennst. Nur diese werden zu Karteikarten.')} />
      {placed.length ? (
        <div className="space-y-3">{placed.map((l) => <LessonWords key={l.id} lesson={l} />)}</div>
      ) : (
        <EmptyState icon={LuListChecks} title={t('Keine übersprungenen Lektionen')} />
      )}
      <p className="mt-5 text-sm text-forest-soft dark:text-night-muted">{t('Du musst nicht alles auf einmal ansehen. Du findest diese Liste in den Einstellungen unter „Einstufung“.')}</p>
      <div className="mt-4 flex justify-end">
        <Button size="lg" onClick={() => navigate('/pfad')}>{t('Weiter zum Lernpfad')}</Button>
      </div>
    </div>
  );
}

function LessonWords({ lesson }: { lesson: PathLesson }) {
  const [open, setOpen] = useState(false);
  const [words, setWords] = useState<Word[] | null>(null);
  const [marked, setMarked] = useState<string[]>([]);
  const [added, setAdded] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const toggle = async (): Promise<void> => {
    setOpen(!open);
    if (open || words) return;
    try {
      setWords((await get<{ vocabulary: Word[] }>(`/api/lessons/${encodeURIComponent(lesson.id)}`)).vocabulary);
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  const mark = (id: string): void => setMarked((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  const add = async (): Promise<void> => {
    setBusy(true);
    setError('');
    try {
      for (const id of marked) {
        await post(`/api/vocabulary/${encodeURIComponent(id)}/add`);
        setAdded((a) => [...a, id]);
        setMarked((m) => m.filter((x) => x !== id));
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card className="p-0" data-testid="placed-lesson">
      <button type="button" aria-expanded={open} onClick={() => void toggle()} className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-4 py-3 text-left">
        <Badge tone="outline">{lesson.level}</Badge>
        <span className="min-w-0 flex-1 font-medium">{lesson.title}</span>
        {added.length ? <Badge tone="green">{t('{0} übernommen', { 0: added.length })}</Badge> : null}
        <LuChevronDown className={cx('h-4 w-4 shrink-0 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open ? (
        <div className="space-y-4 px-4 pb-4">
          {words ? (
            <ul className="flex flex-wrap gap-2">
              {words.map((w) => {
                const on = marked.includes(w.id);
                const done = added.includes(w.id);
                return (
                  <li key={w.id}>
                    <button type="button" aria-pressed={on || done} disabled={done || busy} onClick={() => mark(w.id)} className={cx('min-h-11 rounded-xl border px-3 py-1.5 text-left text-sm', on || done ? 'border-fjord-strong bg-sage text-forest dark:bg-fjord/40 dark:text-night-text' : 'border-line-strong hover:bg-sage-soft dark:border-night-line-strong dark:hover:bg-night-line')}>
                      <No className="font-medium">{w.display}</No>
                      {done ? <LuCheck className="ml-1 inline h-4 w-4" aria-hidden /> : null}
                      {on || done ? <span className="block">{w.meaningDe}</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : error ? null : <Spinner />}
          {marked.length ? (
            <Button icon={LuPlus} loading={busy} onClick={() => void add()}>{marked.length === 1 ? t('1 Wort in die Karteikarten') : t('{0} Wörter in die Karteikarten', { 0: marked.length })}</Button>
          ) : null}
          {error ? <Alert tone="danger">{error}</Alert> : null}
        </div>
      ) : null}
    </Card>
  );
}
