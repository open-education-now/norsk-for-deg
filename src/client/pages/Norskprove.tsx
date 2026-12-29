/**
 * Norskprøve training (0.25.0): practice tests for A2, B1 and B2 in the style of the official Norwegian test –
 * reading and listening (checked automatically), writing (word counter, checklist, model text) and speaking
 * (stopwatch, phrases). Results stay on this device (localStorage) – a practice test, no official result.
 */
import { course } from '../../course/current.ts';
import { useEffect, useRef, useState } from 'react';
import { LuArrowRight, LuClock, LuGraduationCap, LuHeadphones, LuMic, LuPenLine, LuPlay, LuRotateCcw, LuSquare } from 'react-icons/lu';
import { errorMessage, post } from '../lib/api.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Link, navigate } from '../lib/router.tsx';
import { cx } from '../lib/format.ts';
import { canSpeakLines, DEFAULT_RATE, speakLines, stopSpeaking } from '../lib/tts.ts';
import { checkAnswers, ExamQuestions, type CheckResult, type PublicQuestion } from '../components/ExamQuestions.tsx';
import { DictationHint, MicButton, RatePicker, useDictation } from '../components/Speech.tsx';
import { dictationDevice } from '../lib/stt.ts';
import { Alert, Badge, Button, Card, ErrorBlock, No, PageHeader, Spinner, Textarea } from '../components/ui.tsx';
import { t } from '../i18n/index.ts';
import { localizeContent } from '../i18n/content.ts';

type Part = 'reading' | 'listening' | 'writing' | 'speaking';
const PARTS: Part[] = ['reading', 'listening', 'writing', 'speaking'];
const PART_LABEL: Record<Part, string> = { reading: 'Lesen', listening: 'Hören', writing: 'Schreiben', speaking: 'Sprechen' };
const PART_ICON = { reading: LuGraduationCap, listening: LuHeadphones, writing: LuPenLine, speaking: LuMic };

interface Overview {
  levels: { level: string; minutes: Record<Part, number>; counts: Record<Part, number> }[];
}
interface Exam {
  level: string;
  minutes: Record<Part, number>;
  reading: { id: string; title: string; text: string; questions: PublicQuestion[] }[];
  listening: { id: string; title: string; situation: string; lines: { speaker: string; no: string }[]; questions: PublicQuestion[] }[];
  writing: { id: string; task: string; hint: string; minWords: number; maxWords: number; checklist: string[] }[];
  speaking: { id: string; task: string; hint: string; phrases: string[]; seconds: number }[];
}

interface StoredResult {
  date: string;
  level: string;
  reading: [number, number];
  listening: [number, number];
  /** 0.27.0: „Kann ich gerade nicht anhören“ – the listening texts were read instead */
  listeningAsText?: boolean;
}
const RESULTS_KEY = `${course().storage.prefix}.norskprove`;
function loadResults(): StoredResult[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(RESULTS_KEY) ?? '[]') as unknown;
    return Array.isArray(v) ? (v as StoredResult[]) : [];
  } catch {
    return [];
  }
}
function saveResult(r: StoredResult): void {
  try {
    window.localStorage.setItem(RESULTS_KEY, JSON.stringify([r, ...loadResults()].slice(0, 12)));
  } catch {
    /* without storage the result is only shown now */
  }
}

/** „sicher“ from 70 %, „knapp“ from 50 % (same rule as domain/exam.ts partResult). */
function verdict(right: number, total: number): { label: string; tone: 'success' | 'sand' | 'danger' } {
  const s = total ? right / total : 0;
  return s >= 0.7 ? { label: t('sicher'), tone: 'success' } : s >= 0.5 ? { label: t('knapp'), tone: 'sand' } : { label: t('noch nicht'), tone: 'danger' };
}

const words = (text: string): number => text.trim().split(/\s+/u).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

export function NorskproveOverviewPage() {
  useDocumentTitle(t('Norskprøve'));
  const { data, error, loading, reload } = useApi<Overview>('/api/norskprove');
  const results = loadResults();
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  return (
    <>
      <PageHeader
        eyebrow={t('Prüfungsvorbereitung')}
        title={t('Norskprøve-Training')}
        subtitle={t('Übungsprüfungen im Stil der offiziellen Norwegischprüfung – Lesen, Hören, Schreiben und Sprechen. Ideal, wenn du die Norskprøve für Arbeit, Aufenthalt oder Staatsbürgerschaft brauchst.')}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {data.levels.map((l) => (
          <Card key={l.level} className="flex flex-col" data-testid={`exam-level-${l.level}`}>
            <div className="mb-2 flex items-center gap-2">
              <Badge tone="green">{l.level}</Badge>
              <h2 className="font-semibold">{t('Übungsprüfung {0}', { 0: l.level })}</h2>
            </div>
            <ul className="mb-4 flex-1 space-y-1 text-sm text-forest-soft dark:text-night-muted">
              <li>{t('Lesen: {0} Fragen · ca. {1} Min.', { 0: l.counts.reading, 1: l.minutes.reading })}</li>
              <li>{t('Hören: {0} Fragen · ca. {1} Min.', { 0: l.counts.listening, 1: l.minutes.listening })}</li>
              <li>{t('Schreiben: {0} Aufgaben · ca. {1} Min.', { 0: l.counts.writing, 1: l.minutes.writing })}</li>
              <li>{t('Sprechen: {0} Aufgaben · ca. {1} Min.', { 0: l.counts.speaking, 1: l.minutes.speaking })}</li>
            </ul>
            <Button icon={LuPlay} onClick={() => navigate(`/norskprove/${l.level}`)}>{t('Übungsprüfung starten')}</Button>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <h2 className="mb-2 font-semibold">{t('Deine letzten Ergebnisse')}</h2>
        {results.length === 0 ? (
          <p className="text-sm text-forest-soft dark:text-night-muted">{t('Noch keine Übungsprüfung abgeschlossen.')}</p>
        ) : (
          <ul className="space-y-1 text-sm" data-testid="exam-results">
            {results.map((r, i) => (
              <li key={i}>
                {new Date(r.date).toLocaleDateString()} · <Badge tone="outline">{r.level}</Badge> {t('Lesen {0}/{1}', { 0: r.reading[0], 1: r.reading[1] })} · {r.listeningAsText ? t('Hören als Lesetext {0}/{1}', { 0: r.listening[0], 1: r.listening[1] }) : t('Hören {0}/{1}', { 0: r.listening[0], 1: r.listening[1] })}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-forest-soft dark:text-night-muted">{t('Übungsprüfung dieser App – kein offizielles Ergebnis. Die Aufgaben sind selbst erstellt und orientieren sich am Aufbau der Norskprøve. Ergebnisse bleiben nur auf diesem Gerät.')}</p>
      </Card>
    </>
  );
}

/** Stopwatch for a part: shows the time used against the suggested time (not enforced). */
function PartClock({ minutes }: { minutes: number }) {
  const [start] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const used = Math.floor((now - start) / 1000);
  const over = used > minutes * 60;
  return (
    <span className={cx('inline-flex items-center gap-1 text-sm tabular-nums', over ? 'text-sand-strong dark:text-sand' : 'text-forest-soft dark:text-night-muted')}>
      <LuClock className="h-4 w-4" aria-hidden />
      {Math.floor(used / 60)}:{String(used % 60).padStart(2, '0')} / {minutes}:00
    </span>
  );
}

function ListeningItem({ item }: { item: Exam['listening'][number] }) {
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(DEFAULT_RATE);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => {
    return () => stop.current?.();
  }, []);
  const lines = item.lines.map((l) => ({ text: l.no, speaker: l.speaker }));
  const ok = canSpeakLines(lines);
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-sage-soft px-4 py-3 dark:bg-night-line">
      <Button
        icon={playing ? LuSquare : LuPlay}
        disabled={!ok}
        onClick={() => {
          if (playing) {
            stop.current?.();
            return;
          }
          setPlaying(true);
          stop.current = speakLines(lines, { rate, onEnd: () => setPlaying(false) });
        }}
      >
        {playing ? t('Stopp') : t('Anhören')}
      </Button>
      <RatePicker value={rate} onChange={setRate} />
      {!ok ? <span className="text-sm text-forest-soft dark:text-night-muted">{t('Für diesen Text gibt es keine Aufnahme.')}</span> : null}
    </div>
  );
}

function WritingTask({ task }: { task: Exam['writing'][number] }) {
  // German hint and checklist → English via the learning-content translation (i18n/content.ts)
  const loc = localizeContent(task);
  const [text, setText] = useState('');
  const [model, setModel] = useState<string | null>(null);
  const [checked, setChecked] = useState<boolean[]>(() => task.checklist.map(() => false));
  const [err, setErr] = useState('');
  const n = words(text);
  const inRange = n >= task.minWords && n <= task.maxWords;
  return (
    <Card className="space-y-3" data-testid={`writing-${task.id}`}>
      <No className="block font-medium">{task.task}</No>
      <p className="text-sm text-forest-soft dark:text-night-muted">{loc.hint}</p>
      <Textarea lang={course().tag} rows={8} value={text} onChange={(e: { target: { value: string } }) => setText(e.target.value)} aria-label={t('Dein Text')} spellCheck={false} />
      <p className={cx('text-sm', inRange ? 'text-success' : 'text-forest-soft dark:text-night-muted')}>{t('{0} Wörter (Ziel: {1}–{2})', { 0: n, 1: task.minWords, 2: task.maxWords })}</p>
      <div>
        <p className="mb-1 text-sm font-medium">{t('Prüfe deinen Text:')}</p>
        <ul className="space-y-1">
          {task.checklist.map((c, i) => (
            <li key={i}>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-0.5 h-4 w-4 accent-fjord-strong" checked={checked[i]} onChange={(e) => setChecked((xs) => xs.map((x, j) => (j === i ? e.target.checked : x)))} />
                <span>{loc.checklist[i] ?? c}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
      {model ? (
        <div className="rounded-xl bg-sage-soft p-4 text-sm dark:bg-night-line">
          <p className="mb-1 font-medium">{t('Mustertext')}</p>
          <No className="block whitespace-pre-line">{model}</No>
        </div>
      ) : (
        <Button
          variant="secondary"
          size="sm"
          disabled={n < Math.min(20, task.minWords)}
          onClick={() => void post<{ model: string }>(`/api/norskprove/writing/${task.id}/model`, {}).then((r) => setModel(r.model)).catch((e) => setErr(errorMessage(e)))}
        >
          {t('Mustertext zeigen')}
        </Button>
      )}
      {n < Math.min(20, task.minWords) && !model ? <p className="text-xs text-forest-soft dark:text-night-muted">{t('Der Mustertext erscheint, sobald du selbst etwas geschrieben hast.')}</p> : null}
      {err ? <Alert tone="danger">{err}</Alert> : null}
    </Card>
  );
}

function SpeakingTask({ task }: { task: Exam['speaking'][number] }) {
  const loc = localizeContent(task);
  const [left, setLeft] = useState<number | null>(null);
  // What was said, as text: in the phone app always via the keyboard dictation (owner's decision), on the iPhone too
  // (Safari bug, 0.16.6); elsewhere the app microphone with the dictation as an alternative.
  const [said, setSaid] = useState('');
  const [dictationChoice, setDictation] = useDictation();
  const phoneApp = document.documentElement.dataset.app === 'mobile';
  const dictation = phoneApp || dictationChoice;
  const n = words(said);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const id = window.setTimeout(() => setLeft((x) => (x === null ? null : x - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [left]);
  return (
    <Card className="space-y-3" data-testid={`speaking-${task.id}`}>
      <No className="block font-medium">{task.task}</No>
      <p className="text-sm text-forest-soft dark:text-night-muted">{loc.hint}</p>
      <div>
        <p className="mb-1 text-sm font-medium">{t('Hilfreiche Wendungen')}</p>
        <ul className="list-disc space-y-0.5 pl-5 text-sm">
          {task.phrases.map((p) => (
            <li key={p}>
              <No>{p}</No>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" icon={left !== null && left > 0 ? LuRotateCcw : LuPlay} onClick={() => setLeft(task.seconds)}>
          {left !== null && left > 0 ? t('Neu starten') : t('Sprechzeit starten ({0} s)', { 0: task.seconds })}
        </Button>
        {left !== null ? <span className="text-lg font-semibold tabular-nums">{left > 0 ? `${left} s` : t('Zeit um!')}</span> : null}
      </div>
      <div className="space-y-2">
        <Textarea
          lang={course().tag}
          rows={5}
          value={said}
          onChange={(e: { target: { value: string } }) => setSaid(e.target.value)}
          placeholder={dictation ? t('Hier erscheint, was du sagst') : t('Sprich oder tippe deine Antwort')}
          aria-label={t('Was du gesagt hast')}
          spellCheck={false}
          autoComplete="off"
        />
        {dictation ? (
          dictationDevice() ? (
            <DictationHint confirm={false} onUseApp={phoneApp ? undefined : () => setDictation('app')} />
          ) : (
            <p className="text-sm text-forest-soft dark:text-night-muted">{t('So sprichst du: Tippe ins Feld und dann auf das Mikrofon deiner Tastatur (norwegische Tastatur wählen).')}</p>
          )
        ) : (
          <MicButton label={t('Antwort sprechen')} onResult={(x) => setSaid((v) => (v.trim() ? `${v.trim()} ${x}` : x))} onUseDictation={() => setDictation('dictation')} />
        )}
        {n > 0 ? <p className="text-sm text-forest-soft dark:text-night-muted">{t('{0} Wörter erkannt – lies nach, ob die Erkennung verstanden hat, was du sagen wolltest.', { 0: n })}</p> : null}
      </div>
    </Card>
  );
}

export function NorskproveExamPage({ level }: { level: string }) {
  useDocumentTitle(`${t('Norskprøve')} ${level}`);
  const { data, error, loading, reload } = useApi<Exam>(`/api/norskprove/${level}`);
  const [part, setPart] = useState<Part>('reading');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [results, setResults] = useState<Partial<Record<Part, Record<string, CheckResult>>>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const [asText, setAsText] = useState(false);
  useEffect(() => {
    return () => stopSpeaking();
  }, []);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [part, done]);
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const questionsOf = (p: 'reading' | 'listening'): PublicQuestion[] => data[p].flatMap((x) => x.questions);
  const score = (p: 'reading' | 'listening'): [number, number] => {
    const r = results[p];
    const qs = questionsOf(p);
    return [qs.filter((q) => r?.[q.id]?.correct).length, qs.length];
  };
  const handIn = async (p: 'reading' | 'listening'): Promise<void> => {
    setBusy(true);
    setErr('');
    try {
      stopSpeaking();
      const r = await checkAnswers(questionsOf(p), answers);
      setResults((x) => ({ ...x, [p]: r }));
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const next = (): void => {
    const i = PARTS.indexOf(part);
    if (i < PARTS.length - 1) setPart(PARTS[i + 1]!);
    else {
      saveResult({ date: new Date().toISOString(), level: data.level, reading: score('reading'), listening: score('listening'), ...(asText ? { listeningAsText: true } : {}) });
      setDone(true);
    }
  };
  const answer = (id: string, i: number): void => setAnswers((a) => ({ ...a, [id]: i }));

  if (done) {
    const rows: ['reading' | 'listening', [number, number]][] = [['reading', score('reading')], ['listening', score('listening')]];
    return (
      <>
        <PageHeader eyebrow={t('Norskprøve-Training')} title={t('Ergebnis {0}', { 0: data.level })} />
        <Card className="space-y-4" data-testid="exam-summary">
          {rows.map(([p, [r, n]]) => {
            const v = verdict(r, n);
            return (
              <div key={p} className="flex flex-wrap items-center gap-3">
                <span className="w-24 font-medium">{p === 'listening' && asText ? t('Hören (gelesen)') : t(PART_LABEL[p])}</span>
                <span className="tabular-nums">{r} / {n}</span>
                <Badge tone={v.tone}>{t('{0}: {1}', { 0: data.level, 1: v.label })}</Badge>
              </div>
            );
          })}
          <p className="text-sm text-forest-soft dark:text-night-muted">{t('Schreiben und Sprechen bewertest du selbst mit der Checkliste und dem Mustertext. In der echten Prüfung bewerten Prüferinnen und Prüfer diese Teile.')}</p>
          <p className="text-xs text-forest-soft dark:text-night-muted">{t('„sicher“ ab 70 % richtig, „knapp“ ab 50 %. Übungsprüfung dieser App – kein offizielles Ergebnis.')}</p>
          <div className="flex flex-wrap gap-2">
            <Button icon={LuRotateCcw} variant="secondary" onClick={() => window.location.reload()}>{t('Noch einmal')}</Button>
            <Link to="/norskprove" className="tap-link inline-flex items-center gap-1 px-2 text-sm font-medium text-fjord-strong underline-offset-2 hover:underline dark:text-sage">{t('Zur Übersicht')}</Link>
          </div>
        </Card>
      </>
    );
  }

  const Icon = PART_ICON[part];
  const graded = part === 'reading' || part === 'listening' ? results[part] : undefined;
  return (
    <>
      <PageHeader eyebrow={t('Norskprøve-Training {0}', { 0: data.level })} title={t(PART_LABEL[part])} actions={<PartClock key={part} minutes={data.minutes[part]} />} />
      <nav className="mb-6 flex flex-wrap gap-2" aria-label={t('Prüfungsteile')}>
        {PARTS.map((p, i) => (
          <span key={p} className={cx('rounded-full px-3 py-1 text-sm', p === part ? 'bg-fjord-strong text-white' : i < PARTS.indexOf(part) ? 'bg-sage text-forest dark:bg-night-line dark:text-night-text' : 'border border-line text-forest-soft dark:border-night-line dark:text-night-muted')}>
            {i + 1}. {t(PART_LABEL[p])}
          </span>
        ))}
      </nav>
      <div className="space-y-6">
        {part === 'reading'
          ? data.reading.map((r) => (
              <Card key={r.id} className="space-y-4">
                <h2 lang={course().tag} className="flex items-center gap-2 font-semibold">
                  <Icon className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden /> {r.title}
                </h2>
                <No className="block whitespace-pre-line leading-relaxed">{r.text}</No>
                <ExamQuestions questions={r.questions} answers={answers} results={graded ?? null} onAnswer={answer} />
              </Card>
            ))
          : null}
        {part === 'listening' && !graded ? (
          asText ? (
            <Alert tone="info">{t('Du liest die Hörtexte, statt sie anzuhören. Die Fragen bleiben gleich; im Ergebnis steht „Hören (gelesen)“.')}</Alert>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line px-4 py-3 text-sm dark:border-night-line">
              <span className="flex-1">{t('Gerade keine Möglichkeit, etwas anzuhören? Dann lies die Texte stattdessen.')}</span>
              <Button variant="secondary" size="sm" onClick={() => { stopSpeaking(); setAsText(true); }} data-testid="exam-no-audio">
                {t('Kann ich gerade nicht anhören')}
              </Button>
            </div>
          )
        ) : null}
        {part === 'listening'
          ? data.listening.map((l) => (
              <Card key={l.id} className="space-y-4">
                <h2 lang={course().tag} className="flex items-center gap-2 font-semibold">
                  <Icon className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden /> {l.title}
                </h2>
                <No className="block text-sm italic">{l.situation}</No>
                {asText ? (
                  <div className="space-y-1 rounded-xl bg-sage-soft px-4 py-3 text-sm dark:bg-night-line">
                    {l.lines.map((x, i) => (
                      <p key={i}>
                        {x.speaker ? <span className="font-semibold">{x.speaker}: </span> : null}
                        <No>{x.no}</No>
                      </p>
                    ))}
                  </div>
                ) : (
                  <ListeningItem item={l} />
                )}
                <ExamQuestions questions={l.questions} answers={answers} results={graded ?? null} onAnswer={answer} />
                {graded && !asText ? (
                  <details className="text-sm">
                    <summary className="cursor-pointer font-medium text-fjord-strong dark:text-sage">{t('Text zum Mitlesen')}</summary>
                    <div className="mt-2 space-y-1">
                      {l.lines.map((x, i) => (
                        <p key={i}>
                          {x.speaker ? <span className="font-semibold">{x.speaker}: </span> : null}
                          <No>{x.no}</No>
                        </p>
                      ))}
                    </div>
                  </details>
                ) : null}
              </Card>
            ))
          : null}
        {part === 'writing' ? data.writing.map((w) => <WritingTask key={w.id} task={w} />) : null}
        {part === 'speaking' ? data.speaking.map((s) => <SpeakingTask key={s.id} task={s} />) : null}
        {err ? <Alert tone="danger">{err}</Alert> : null}
        <div className="flex flex-wrap items-center justify-end gap-3">
          {(part === 'reading' || part === 'listening') && !graded ? (
            <Button size="lg" loading={busy} onClick={() => void handIn(part)} data-testid="exam-hand-in">
              {t('Teil abgeben und auswerten')}
            </Button>
          ) : (
            <>
              {graded ? (
                <span className="text-sm">
                  {t('{0} von {1} richtig', { 0: score(part as 'reading' | 'listening')[0], 1: score(part as 'reading' | 'listening')[1] })}
                </span>
              ) : null}
              <Button size="lg" icon={LuArrowRight} onClick={next} data-testid="exam-next">
                {part === 'speaking' ? t('Prüfung beenden') : t('Weiter zu „{0}“', { 0: t(PART_LABEL[PARTS[PARTS.indexOf(part) + 1]!]) })}
              </Button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
