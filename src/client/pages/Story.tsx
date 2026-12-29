/** Story from B1 upwards (0.25.0): text with clickable words, read-aloud and comprehension questions. */
import { course } from '../../course/current.ts';
import { useState } from 'react';
import { LuArrowLeft } from 'react-icons/lu';
import { errorMessage } from '../lib/api.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Link } from '../lib/router.tsx';
import { localizeContent } from '../i18n/content.ts';
import { checkAnswers, ExamQuestions, type CheckResult, type PublicQuestion } from '../components/ExamQuestions.tsx';
import { ReadAloud, ReadingBody } from '../components/ReadingText.tsx';
import { Alert, Badge, Button, Card, ErrorBlock, PageHeader, Spinner } from '../components/ui.tsx';
import { t } from '../i18n/index.ts';

interface StoryData {
  id: string;
  level: string;
  title: string;
  teaser: string;
  text: string;
  questions: PublicQuestion[];
}

export function StoryPage({ id }: { id: string }) {
  const { data, error, loading, reload } = useApi<StoryData>(`/api/stories/${id}`);
  useDocumentTitle(data?.title ?? t('Geschichte'));
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [results, setResults] = useState<Record<string, CheckResult> | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const s = localizeContent(data);
  const right = results ? data.questions.filter((q) => results[q.id]?.correct).length : 0;
  return (
    <>
      <Link to="/lesen" className="tap-link mb-4 inline-flex items-center gap-1 text-sm text-forest-soft hover:underline dark:text-night-muted">
        <LuArrowLeft className="h-4 w-4" aria-hidden /> {t('Zurück zu „Lesen“')}
      </Link>
      <PageHeader eyebrow={t('Geschichte · {0}', { 0: data.level })} title={data.title} subtitle={s.teaser} />
      <div className="space-y-6">
        <Card className="space-y-4">
          <ReadAloud text={data.text} />
          <div lang={course().tag} className="leading-relaxed">
            <ReadingBody text={data.text} />
          </div>
          <p className="text-xs text-forest-soft dark:text-night-muted">{t('Tipp: Klick auf ein Wort, um es nachzuschlagen.')}</p>
        </Card>
        <Card className="space-y-4" data-testid="story-questions">
          <h2 className="font-semibold">{t('Hast du alles verstanden?')}</h2>
          <ExamQuestions questions={data.questions} answers={answers} results={results} onAnswer={(q, i) => setAnswers((a) => ({ ...a, [q]: i }))} />
          {err ? <Alert tone="danger">{err}</Alert> : null}
          {results ? (
            <p className="flex items-center gap-2">
              <Badge tone={right === data.questions.length ? 'success' : 'sand'}>{t('{0} von {1} richtig', { 0: right, 1: data.questions.length })}</Badge>
              <button type="button" className="text-sm underline" onClick={() => { setResults(null); setAnswers({}); }}>{t('Noch einmal')}</button>
            </p>
          ) : (
            <Button
              loading={busy}
              disabled={Object.keys(answers).length === 0}
              onClick={() => {
                setBusy(true);
                setErr('');
                void checkAnswers(data.questions, answers)
                  .then(setResults)
                  .catch((e) => setErr(errorMessage(e)))
                  .finally(() => setBusy(false));
              }}
            >
              {t('Antworten prüfen')}
            </Button>
          )}
        </Card>
      </div>
    </>
  );
}
