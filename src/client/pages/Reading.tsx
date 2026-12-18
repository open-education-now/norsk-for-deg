/**
 * Reading (L-01): reading texts from the lessons and own texts – with clickable words,
 * adding to the dictionary, read-aloud, translation and (with AI) sentence-by-sentence translation,
 * summary and comprehension questions. Imported texts count as data, not as instructions.
 */
import { course } from '../../course/current.ts';
import { localizeContent } from '../i18n/content.ts';
import { useState, type FormEvent } from 'react';
import { LuChevronDown, LuFileText, LuLock, LuPlus, LuSparkles, LuTrash2 } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { del, errorMessage, post } from '../lib/api.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Link, navigate } from '../lib/router.tsx';
import { Alert, Badge, Button, Card, EmptyState, ErrorBlock, Field, Input, No, PageHeader, SpeakButton, Spinner, Textarea } from '../components/ui.tsx';
import { ReadingBody, ReadingText } from '../components/ReadingText.tsx';
import { LevelSection } from '../components/LevelSection.tsx';
import { withoutSpeakers } from '../../domain/dialogue.ts';
import { t as tr } from '../i18n/index.ts';

interface Overview {
  lessonTexts: { lessonId: string; level: string; lessonTitle: string; available: boolean; reading: { title: string; text: string; translation: string } | null }[];
  ownTexts: { id: string; title: string; preview: string; analyzed: boolean; createdAt: string }[];
}
interface Analysis {
  summary_de: string;
  level_estimate: string;
  sentences: { no: string; de: string }[];
  questions: { question: string; answer: string }[];
  uncertainty: string | null;
  label: string;
}
interface OwnText {
  id: string;
  title: string;
  body: string;
  analysis: Analysis | null;
  createdAt: string;
}

const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

function ImportForm({ onDone }: { onDone: (id: string) => void }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const t = await post<{ id: string }>('/api/reading/texts', { title, body });
      onDone(t.id);
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="space-y-3" onSubmit={(e: FormEvent<HTMLFormElement>) => void submit(e)}>
      <Field label={tr("Titel (optional)")} htmlFor="rt-title">
        <Input id="rt-title" value={title} maxLength={120} onChange={(e: { target: { value: string } }) => setTitle(e.target.value)} />
      </Field>
      <Field label={tr("Norwegischer Text")} htmlFor="rt-body" hint={tr(`Zum Beispiel ein Artikel, eine Mail oder Liedzeilen, die du selbst verstehen willst. ${body.length}/6000 Zeichen.`)}>
        <Textarea id="rt-body" lang={course().tag} className="min-h-40" value={body} maxLength={6000} onChange={(e: { target: { value: string } }) => setBody(e.target.value)} />
      </Field>
      {err ? <Alert tone="danger">{err}</Alert> : null}
      <Button type="submit" icon={LuPlus} loading={busy} disabled={!body.trim()}>{tr("Text speichern und lesen")}</Button>
    </form>
  );
}

/** Stories from B1 upwards (0.25.0) – free reading, not tied to lessons. */
function StoriesCard() {
  const { data } = useApi<{ stories: { id: string; level: string; title: string; teaser: string; questions: number }[] }>('/api/stories');
  if (!data?.stories.length) return null;
  return (
    <Card data-testid="stories">
      <h2 className="mb-1 font-semibold">{tr('Geschichten ab B1')}</h2>
      <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">{tr('Längere Texte, die nach und nach schwerer werden – mit Aufnahmen und Verständnisfragen.')}</p>
      <ul className="space-y-2">
        {data.stories.map((s) => (
          <li key={s.id}>
            <Link to={`/lesen/geschichte/${s.id}`} className="flex items-start gap-3 rounded-xl border border-line p-3 hover:bg-sage-soft/50 dark:border-night-line dark:hover:bg-night-line">
              <Badge tone="outline">{s.level}</Badge>
              <span className="min-w-0 flex-1">
                <span lang={course().tag} className="block font-medium">{s.title}</span>
                <span className="block text-xs text-forest-soft dark:text-night-muted">{localizeContent({ teaser: s.teaser }).teaser}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function ReadingPage() {
  useDocumentTitle('Lesen');
  const { data, error, loading, reload } = useApi<Overview>('/api/reading');
  const [importing, setImporting] = useState(false);
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const available = data.lessonTexts.filter((t) => t.available && t.reading);
  const locked = data.lessonTexts.filter((t) => !t.available);
  // the last unlocked level is expanded
  const newestLevel = [...LEVELS].reverse().find((lv) => available.some((t) => t.level === lv)) ?? null;
  return (
    <>
      <PageHeader eyebrow={tr("Leseverstehen")} title={tr("Lesen")} subtitle={tr("Texte aus deinen Lektionen und eigene Texte. Klick auf ein Wort für Bedeutung und Formen – und übernimm es mit einem Klick in deinen Wortschatz.")} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-8">
          {available.length === 0 ? (
            <EmptyState icon={LuFileText} title={tr("Noch keine Lesetexte freigeschaltet")}>{tr("Lesetexte gehören zu den Lektionen. Starte im Lernpfad – oder lies unten einen eigenen Text.")}</EmptyState>
          ) : (
            <div className="space-y-4">
              {LEVELS.map((lv) => {
                const texts = available.filter((t) => t.level === lv);
                if (!texts.length) return null;
                return (
                  <LevelSection key={lv} id={`reading.${lv}`} level={lv} title={tr("Niveau ") + lv} defaultOpen={lv === newestLevel} meta={<Badge tone="outline">{tr('{0} Texte', { 0: texts.length })}</Badge>}>
                    <ul className="space-y-2">
                      {texts.map((t) => (
                        <li key={t.lessonId}>
                          <details className="group rounded-xl border border-line bg-white dark:border-night-line dark:bg-night">
                            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 hover:bg-sage-soft/50 dark:hover:bg-night-line/50 [&::-webkit-details-marker]:hidden">
                              <LuFileText className="h-5 w-5 shrink-0 text-fjord-strong dark:text-sage" aria-hidden />
                              <span className="min-w-0 flex-1">
                                <span lang={course().tag} className="block font-medium">{t.reading!.title}</span>
                                <span className="block text-xs text-forest-soft dark:text-night-muted">{tr("aus Lektion")} {t.lessonTitle}</span>
                              </span>
                              <LuChevronDown className="h-5 w-5 shrink-0 text-forest-soft transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
                            </summary>
                            <div className="space-y-2 px-4 pb-4">
                              <Link to={`/lektion/${t.lessonId}`} className="text-sm underline">{tr("Zur Lektion")}</Link>
                              <ReadingText reading={t.reading!} />
                            </div>
                          </details>
                        </li>
                      ))}
                    </ul>
                  </LevelSection>
                );
              })}
            </div>
          )}
          {locked.length ? (
            <Card className="border-dashed bg-transparent shadow-none">
              <p className="flex items-center gap-2 text-sm text-forest-soft dark:text-night-muted">
                <LuLock className="h-4 w-4" aria-hidden /> {locked.length}{tr(" weitere Lesetexte werden mit den Lektionen im Lernpfad freigeschaltet.")}</p>
            </Card>
          ) : null}
        </div>
        <div className="space-y-4">
          <StoriesCard />
          <Card>
            <h2 className="mb-3 font-semibold">{tr("Eigene Texte")}</h2>
            {data.ownTexts.length === 0 ? <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">{tr("Noch keine eigenen Texte.")}</p> : null}
            <ul className="mb-3 space-y-2">
              {data.ownTexts.map((t) => (
                <li key={t.id}>
                  <Link to={`/lesen/text/${t.id}`} className="block rounded-xl border border-line p-3 hover:bg-sage-soft/50 dark:border-night-line dark:hover:bg-night-line">
                    <p className="font-medium">{t.title}</p>
                    <p lang={course().tag} className="truncate text-xs text-forest-soft dark:text-night-muted">{t.preview}</p>
                  </Link>
                </li>
              ))}
            </ul>
            {importing ? <ImportForm onDone={(id) => navigate(`/lesen/text/${id}`)} /> : (
              <Button variant="secondary" icon={LuPlus} onClick={() => setImporting(true)}>{tr("Text einfügen")}</Button>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

export function OwnTextPage({ id }: { id: string }) {
  const { me } = useApp();
  const { data, error, loading, reload, setData } = useApi<OwnText>(`/api/reading/texts/${id}`);
  useDocumentTitle(data ? tr(`Lesen: ${data.title}`) : 'Lesen');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const aiReady = me.ai.configured;
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;

  const analyze = async (): Promise<void> => {
    setBusy('analyze');
    setErr('');
    try {
      const a = await post<Analysis>(`/api/reading/texts/${id}/analyze`, {}, { timeoutMs: 180_000 });
      setData({ ...data, analysis: a });
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy('');
    }
  };
  const remove = async (): Promise<void> => {
    setBusy('delete');
    try {
      await del(`/api/reading/texts/${id}`);
      navigate('/lesen');
    } catch (e) {
      setErr(errorMessage(e));
      setBusy('');
    }
  };
  const a = data.analysis;
  return (
    <>
      <PageHeader eyebrow={tr("Eigener Text")} title={data.title} subtitle={tr("Klick auf ein Wort, um es nachzuschlagen. Mit KI bekommst du eine satzweise Übersetzung, eine Zusammenfassung und Verständnisfragen.")} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <div className="mb-3 flex justify-end">
            <SpeakButton text={withoutSpeakers(data.body)} />
          </div>
          <ReadingBody text={data.body} />
        </Card>
        <div className="space-y-4">
          <Card>
            <h2 className="mb-2 font-semibold">{tr("KI-Hilfe")}</h2>
            {!aiReady ? <Alert tone="info">{me.mode === 'local' ? tr("Dafür brauchst du den KI-Tutor (Einstellungen → KI-Tutor).") : tr("Für Übersetzung und Fragen wird die KI benötigt.")}{tr(" Anklickbare Wörter funktionieren trotzdem.")}</Alert> : null}
            {aiReady && !a ? (
              <Button icon={LuSparkles} loading={busy === 'analyze'} onClick={() => void analyze()}>{tr("Übersetzen & Fragen erstellen")}</Button>
            ) : null}
            {busy === 'analyze' ? <p className="mt-2 text-xs text-forest-soft">{tr("Bei längeren Texten dauert das etwas …")}</p> : null}
            {a ? (
              <div className="space-y-2 text-sm">
                <p>
                  <Badge tone="outline">{tr("geschätzt ")}{a.level_estimate}</Badge>
                </p>
                <p>{a.summary_de}</p>
                <p className="text-xs text-forest-soft dark:text-night-muted">{tr(a.label)}</p>
              </div>
            ) : null}
            {err ? <Alert tone="danger" className="mt-2">{err}</Alert> : null}
          </Card>
          <Button variant="ghost" size="sm" icon={LuTrash2} loading={busy === 'delete'} onClick={() => void remove()}>{tr("Text löschen")}</Button>
          <p>
            <Link to="/lesen" className="text-sm underline">{tr("← Zurück zu „Lesen“")}</Link>
          </p>
        </div>
      </div>
      {a ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="mb-3 font-semibold">{tr("Satz für Satz")}</h2>
            <ol className="space-y-3">
              {a.sentences.map((s, i) => (
                <li key={i}>
                  <No className="block">{s.no}</No>
                  <p className="text-sm text-forest-soft dark:text-night-muted">{s.de}</p>
                </li>
              ))}
            </ol>
          </Card>
          {a.questions.length ? (
            <Card>
              <h2 className="mb-3 font-semibold">{tr("Verständnisfragen")}</h2>
              <ol className="space-y-3">
                {a.questions.map((q, i) => (
                  <li key={i}>
                    <p className="font-medium">{q.question}</p>
                    {answers[i] ? (
                      <p className="text-sm text-forest-soft dark:text-night-muted">{q.answer}</p>
                    ) : (
                      <Button variant="ghost" size="sm" className="-ml-2" onClick={() => setAnswers((x) => ({ ...x, [i]: true }))}>{tr("Antwort zeigen")}</Button>
                    )}
                  </li>
                ))}
              </ol>
            </Card>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
