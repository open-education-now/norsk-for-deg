/**
 * Writing (W-01 basic function): free text with AI feedback – original, correction and reasons separated.
 * 0.18.0: every task has a model text, a checklist and useful phrases (content/writing.ts). Without AI (HTML version,
 * phone app) the learner writes and then compares with the model text; 1.6.0: length, position of the verb and the points of the
 * checklist are checked by simple rules (domain/writing-check.ts).
 */
import { RichText } from '../components/RichText.tsx';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LuBookOpenCheck, LuSparkles } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { errorMessage, post } from '../lib/api.ts';
import { clearHandoff, peekHandoff } from '../lib/handoff.ts';
import { useDocumentTitle } from '../lib/hooks.ts';
import { ERROR_LABELS } from '../lib/format.ts';
import { Alert, Badge, Button, Card, Field, Input, insertAtCursor, No, PageHeader, Paragraphs, Select, SpeakButton, SpecialChars, Textarea } from '../components/ui.tsx';
import { t as tr } from '../i18n/index.ts';
import { localizeContent } from '../i18n/content.ts';
import { course } from '../../course/current.ts';
import { writingModelFor } from '../../course/find.ts';
import { WritingCheckPanel } from '../components/WritingCheckPanel.tsx';
import type { WritingModel } from '../../content/writing.ts';

const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

interface Result {
  corrected_text: string;
  changes: { original: string; corrected: string; explanation: string; category: string; kind: string }[];
  overall_feedback: string;
  /** The text misses the task – no individual corrections. */
  off_task?: boolean;
  scores: Record<string, number> | null;
  uncertainty: string | null;
  loggedErrors: number;
  label: string;
}

/** Tasks sorted by level; the first task text of every model is shown in the list. */
const TASKS = [...course().writing].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level)).map((m) => m.tasks[0] as string);
const SCORE_LABELS: Record<string, string> = { spelling: 'Rechtschreibung', grammar: 'Grammatik', vocabulary: 'Wortwahl', style: 'Stil', clarity: 'Verständlichkeit', naturalness: 'Natürlichkeit' };

export function WritingPage() {
  useDocumentTitle('Schreiben');
  const { me } = useApp();
  // Take over a task from „Norwegen“, otherwise the first default task
  const [task, setTask] = useState(() => peekHandoff('writing') ?? (TASKS[0] as string));
  useEffect(() => {
    clearHandoff('writing');
  }, []);
  const model = writingModelFor(task);
  const [compared, setCompared] = useState(false);
  const [text, setText] = useState('');
  const [res, setRes] = useState<{ original: string; result: Result } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const ref = useRef<HTMLTextAreaElement | null>(null);

  // Without AI: write, then compare with the model text and the checklist (0.18.0)
  if (!me.ai.configured)
    return (
      <>
        <PageHeader eyebrow={tr("Schreiben")} title={tr("Schreibtraining")} subtitle={tr("Schreibe auf Norwegisch und vergleiche danach mit dem Mustertext. Die Checkliste hilft dir, deinen Text selbst zu prüfen.")} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <form
              className="space-y-4"
              onSubmit={(e: FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                setCompared(true);
              }}
            >
              <Field label={tr("Aufgabe")} htmlFor="task">
                <Select
                  id="task"
                  value={model?.tasks[0] ?? task}
                  onChange={(e: { target: { value: string } }) => {
                    setTask(e.target.value);
                    setCompared(false);
                  }}
                >
                  {TASKS.map((x) => (
                    <option key={x} value={x}>
                      {`${writingModelFor(x)?.level ?? ''} · ${tr(localizeContent(x))}`}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={tr("Dein Text (Norwegisch)")} htmlFor="text" hint={tr('{0} Wörter', { 0: wordCount(text) })}>
                <Textarea id="text" ref={ref} lang={course().tag} value={text} onChange={(e: { target: { value: string } }) => setText(e.target.value)} className="min-h-48" maxLength={4000} spellCheck={false} />
              </Field>
              <SpecialChars onInsert={(ch) => insertAtCursor(ref.current, text, ch, setText)} />
              <Button type="submit" icon={LuBookOpenCheck} disabled={text.trim().length < 3}>{tr("Prüfen und vergleichen")}</Button>
              <p className="text-xs text-forest-soft dark:text-night-muted">{tr("Ohne KI prüft die App Länge, Satzanfänge, Verbstellung und die geforderten Punkte. Der Mustertext zeigt eine mögliche Lösung, nicht die einzige richtige.")}</p>
            </form>
          </Card>
          <div className="space-y-4">
            {compared ? (
              <Card>
                <h2 className="mb-2 font-semibold">{tr("Dein Text")}</h2>
                <No className="block whitespace-pre-wrap text-forest-soft dark:text-night-muted">{text}</No>
              </Card>
            ) : null}
            {compared ? <WritingCheckPanel key={model?.id} text={text} model={model} /> : null}
            {compared && model ? <ModelPanel model={model} checklist={false} /> : null}
            {!compared && model ? (
              <Card className="bg-sage-soft dark:bg-night-line/60">
                <h2 className="mb-2 font-semibold">{tr("Darauf kommt es an")}</h2>
                <Checklist model={model} />
              </Card>
            ) : null}
          </div>
        </div>
      </>
    );

  const submit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const r = await post<Result>('/api/ai/writing', { task, text }, { timeoutMs: 60_000 });
      setRes({ original: text, result: r });
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PageHeader eyebrow={tr("Schreiben")} title={tr("Schreibtraining")} subtitle={tr("Schreibe auf Norwegisch. Die KI zeigt Original, korrigierte Fassung und begründete Änderungen getrennt; echte Fehler landen im Fehlerjournal.")} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <form className="space-y-4" onSubmit={(e: FormEvent<HTMLFormElement>) => void submit(e)}>
            <Field label={tr("Aufgabe")} htmlFor="task">
              <Input id="task" value={task} onChange={(e: { target: { value: string } }) => setTask(e.target.value)} maxLength={300} list="task-list" />
              <datalist id="task-list">
                {TASKS.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </Field>
            <Field label={tr("Dein Text (Norwegisch)")} htmlFor="text">
              <Textarea id="text" ref={ref} lang={course().tag} value={text} onChange={(e: { target: { value: string } }) => setText(e.target.value)} className="min-h-48" maxLength={4000} spellCheck={false} />
            </Field>
            <SpecialChars onInsert={(ch) => insertAtCursor(ref.current, text, ch, setText)} />
            {err ? <Alert tone="danger">{err}</Alert> : null}
            <Button type="submit" icon={LuSparkles} loading={busy} disabled={text.trim().length < 3}>{tr("Feedback erhalten")}</Button>
          </form>
        </Card>
        {model && !res ? (
          <details className="rounded-2xl border border-line bg-paper p-5 dark:border-night-line dark:bg-night-card">
            <summary className="cursor-pointer font-semibold">{tr("Mustertext und Checkliste")}</summary>
            <div className="mt-3">
              <ModelPanel model={model} bare />
            </div>
          </details>
        ) : null}
        {res ? (
          <div className="space-y-4">
            <Card>
              <h2 className="mb-2 font-semibold">{tr("Original")}</h2>
              <No className="block whitespace-pre-wrap text-forest-soft dark:text-night-muted">{res.original}</No>
            </Card>
            {res.result.off_task ? (
              <Alert tone="warning" title={tr("Keine Einzelkorrekturen")}>{tr("Dein Text passt nicht zur Aufgabe oder ist kein norwegischer Text. Die KI bewertet nur, was du selbst geschrieben hast – sieh dir das Feedback unten an und versuch es noch einmal.")}</Alert>
            ) : null}
            {res.result.off_task ? null : (<>
            <Card className="border-success/40">
              <h2 className="mb-2 font-semibold">{tr("Korrigierte Fassung")}</h2>
              <No className="block whitespace-pre-wrap">{res.result.corrected_text}</No>
            </Card>
            <Card>
              <h2 className="mb-2 font-semibold">{tr("Änderungen")}</h2>
              {res.result.changes.length === 0 ? <p className="text-sm">{tr("Keine Änderungen nötig.")}</p> : null}
              <ul className="space-y-3 text-sm">
                {res.result.changes.map((c, i) => (
                  <li key={i}>
                    <div className="mb-0.5 flex flex-wrap gap-2">
                      <Badge tone={c.kind === 'error' ? 'danger' : c.kind === 'variant' ? 'green' : 'sand'}>{c.kind === 'error' ? tr('Fehler') : c.kind === 'variant' ? tr('Variante') : tr('Stil')}</Badge>
                      <span className="text-xs text-forest-soft dark:text-night-muted">{ERROR_LABELS[c.category] ?? c.category}</span>
                    </div>
                    <p>
                      <No className="text-danger line-through">{c.original}</No> → <No className="font-medium text-success">{c.corrected}</No>
                    </p>
                    <p className="text-forest-soft dark:text-night-muted">
                      <RichText text={c.explanation} />
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
            </>)}
            <Card>
              <h2 className="mb-2 font-semibold">{tr("Gesamtfeedback")}</h2>
              <Paragraphs text={res.result.overall_feedback} className="text-sm" />
              {res.result.scores ? (
                <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
                  {Object.entries(res.result.scores).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs text-forest-soft dark:text-night-muted">{tr(SCORE_LABELS[k] ?? k)}</dt>
                      <dd className="font-semibold">{v} / 5</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {res.result.uncertainty ? <p className="mt-2 text-xs text-sand-strong dark:text-sand">{tr("Unsicherheit: ")}{res.result.uncertainty}</p> : null}
              <p className="mt-2 text-xs text-forest-soft dark:text-night-muted">
                {tr(res.result.label)} {res.result.loggedErrors ? tr(`${res.result.loggedErrors} Fehler wurden ins Fehlerjournal übernommen.`) : ''}
              </p>
            </Card>
          </div>
        ) : null}
      </div>
    </>
  );
}

const wordCount = (s: string): number => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;

/** Checklist for checking the own text (state only on this page). */
function Checklist({ model }: { model: WritingModel }) {
  const m = localizeContent(model);
  const [done, setDone] = useState<Set<number>>(new Set());
  return (
    <ul className="space-y-2 text-sm">
      {m.checklist.map((c, i) => (
        <li key={i}>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={done.has(i)}
              onChange={() =>
                setDone((d) => {
                  const n = new Set(d);
                  if (n.has(i)) n.delete(i);
                  else n.add(i);
                  return n;
                })
              }
            />
            <span>
              <RichText text={c} />
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}

/** Model text with translation, checklist and useful phrases. */
function ModelPanel({ model, bare = false, checklist = true }: { model: WritingModel; bare?: boolean; checklist?: boolean }) {
  const m = localizeContent(model);
  const body = (
    <div className="space-y-4">
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <h3 className="font-semibold">{tr("Mustertext")}</h3>
          <SpeakButton text={model.model} />
        </div>
        <No className="block whitespace-pre-wrap">{model.model}</No>
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer text-forest-soft dark:text-night-muted">{tr("Übersetzung anzeigen")}</summary>
          <p className="mt-1 text-forest-soft dark:text-night-muted">{m.modelDe}</p>
        </details>
      </div>
      {checklist ? (
        <div>
          <h3 className="mb-2 font-semibold">{tr("Prüfe deinen Text")}</h3>
          <Checklist model={model} />
        </div>
      ) : null}
      <div>
        <h3 className="mb-2 font-semibold">{tr("Nützliche Wendungen")}</h3>
        <ul className="space-y-1 text-sm">
          {model.phrases.map(([no], i) => (
            <li key={no}>
              <No className="font-medium">{no}</No> <span className="text-forest-soft dark:text-night-muted">– {m.phrases[i]?.[1]}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
  if (bare) return body;
  return <Card className="border-success/40">{body}</Card>;
}
