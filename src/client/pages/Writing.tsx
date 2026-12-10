/** Writing (W-01 basic function): free text with AI feedback – original, correction and reasons separated. */
import { RichText } from '../components/RichText.tsx';
import { useRef, useState, type FormEvent } from 'react';
import { LuPenLine, LuSparkles } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { errorMessage, post } from '../lib/api.ts';
import { takeHandoff } from '../lib/handoff.ts';
import { useDocumentTitle } from '../lib/hooks.ts';
import { ERROR_LABELS } from '../lib/format.ts';
import { Alert, Badge, Button, Card, EmptyState, Field, Input, insertAtCursor, No, PageHeader, Paragraphs, SpecialChars, Textarea } from '../components/ui.tsx';
import { t as tr } from '../i18n/index.ts';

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

const TASKS = [
  'Stell dich in 3–5 Sätzen vor.',
  'Beschreibe deinen Tagesablauf.',
  'Schreibe über deine Familie.',
  'Schreibe eine kurze Nachricht: Du kommst 10 Minuten später.',
  'Erzähle im Präteritum, was du am letzten Wochenende gemacht hast.',
  'Schreibe eine Anfrage auf eine Wohnungsanzeige und bitte um einen Besichtigungstermin.',
  'Schreibe deinem Vermieter: Das Warmwasser funktioniert nicht. Bitte um einen Reparaturtermin.',
  'Sag einen Arzttermin per Nachricht ab und bitte um einen neuen Termin.',
  'Beschreibe Vor- und Nachteile von Homeoffice und begründe deine Meinung.',
  'Schreibe ein kurzes Anschreiben auf eine Stelle in deinem Beruf.',
  'Fasse eine Teambesprechung in einer E-Mail an deine Kollegen zusammen.',
];
const SCORE_LABELS: Record<string, string> = { spelling: 'Rechtschreibung', grammar: 'Grammatik', vocabulary: 'Wortwahl', style: 'Stil', clarity: 'Verständlichkeit', naturalness: 'Natürlichkeit' };

export function WritingPage() {
  useDocumentTitle('Schreiben');
  const { me } = useApp();
  // Take over a task from „Norwegen“, otherwise the first default task
  const [task, setTask] = useState(() => takeHandoff('writing') ?? (TASKS[0] as string));
  const [text, setText] = useState('');
  const [res, setRes] = useState<{ original: string; result: Result } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const ref = useRef<HTMLTextAreaElement | null>(null);

  if (!me.ai.configured)
    return (
      <>
        <PageHeader eyebrow={tr("Schreiben")} title={tr("Schreibtraining")} subtitle={tr("Schreibe eigene Texte und erhalte begründete Korrekturen.")} />
        <EmptyState icon={LuPenLine} title={tr("Für das Schreibfeedback wird die KI benötigt")}>
          {me.mode === 'local' ? tr("In der HTML-Version gibt es keine KI. Nutze dafür die Vollversion (start.bat).") : <>{tr("Richte in ")}<code>.env</code>{tr(" ein lokales Sprachmodell (")}<code>AI_PROVIDER=ollama</code>{tr(") oder die Claude API ein.")}</>}{tr(" Schriftliche Übersetzungsaufgaben findest du bereits in allen Lektionen.")}</EmptyState>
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
              <Textarea id="text" ref={ref} lang="nb" value={text} onChange={(e: { target: { value: string } }) => setText(e.target.value)} className="min-h-48" maxLength={4000} spellCheck={false} />
            </Field>
            <SpecialChars onInsert={(ch) => insertAtCursor(ref.current, text, ch, setText)} />
            {err ? <Alert tone="danger">{err}</Alert> : null}
            <Button type="submit" icon={LuSparkles} loading={busy} disabled={text.trim().length < 3}>{tr("Feedback erhalten")}</Button>
          </form>
        </Card>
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
              {res.result.uncertainty ? <p className="mt-2 text-xs text-sand-strong">{tr("Unsicherheit: ")}{res.result.uncertainty}</p> : null}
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
