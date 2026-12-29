/**
 * Input components for all P0 exercise types (UE-01). All interactions work with the
 * keyboard; word order and word pairs use click/Enter instead of drag and drop.
 */
import { course } from '../../../course/current.ts';
import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { LuCheck, LuInfo, LuRotateCcw, LuX } from 'react-icons/lu';
import { cx } from '../../lib/format.ts';
import { Button, Input, insertAtCursor, No, SpecialChars, SpeakButton, Textarea } from '../ui.tsx';
import { DictationHint, ListenControl, MicButton, useDictation } from '../Speech.tsx';
import { howToSeen, instantCheck, markHowToSeen, touchOnly } from '../../lib/exercise-prefs.ts';
import { keyboardDictation, sttAvailability } from '../../lib/stt.ts';
import { getLang, t as tr } from '../../i18n/index.ts';

export interface PublicExercise {
  id: string;
  type: string;
  level: string;
  area: string;
  objective: string;
  instruction: string;
  hints: string[];
  difficulty: number;
  source: string;
  view: Record<string, unknown>;
}

/** Graded answer – to mark right/wrong after checking. */
export interface GradedAnswer {
  answer: unknown;
  result: string;
  correctAnswers: string[];
  /** word pairs: right or wrong per pair of the left column (review 2026-12-29) */
  details?: { ok: boolean }[] | undefined;
}

interface Props {
  ex: PublicExercise;
  disabled: boolean;
  onSubmit: (answer: unknown) => void;
  graded?: GradedAnswer | undefined;
  /** Label of the submit button (default „Prüfen“ (check); in the placement test „Weiter“ (next)). */
  submitLabel?: string;
  /** 0.27.0: flashcard exercise – turns the card over (loads the back side only on request, rule 6) */
  onFlip?: () => Promise<string>;
}

const SubmitLabel = createContext('Prüfen');
/** Placement test: choosing and confirming stay separate (no correction shown, no second try). */
const TwoSteps = createContext(false);

/** Key press in an input field? Then do not trigger global shortcuts. */
function isTypingTarget(t: EventTarget | null): boolean {
  return t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || (t instanceof HTMLElement && t.isContentEditable);
}

const chip = 'rounded-xl border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-3';
const chipIdle = 'border-line-strong bg-white hover:bg-sage-soft dark:border-night-line-strong dark:bg-night dark:hover:bg-night-line';
const chipActive = 'border-fjord-strong bg-sage text-forest dark:bg-fjord/40 dark:text-night-text';

/**
 * Option groups announce themselves as radio groups, so the arrow keys move between the options (review 2026-12-29).
 * Only the focus moves: choosing stays with Enter/Space/click, because a choice may be checked at once.
 */
export function arrowTarget(key: string, current: number, count: number): number | null {
  if (count < 1) return null;
  if (key === 'ArrowRight' || key === 'ArrowDown') return (current + 1 + count) % count;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return current < 0 ? count - 1 : (current - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}
function onGroupKey(e: KeyboardEvent<HTMLDivElement>): void {
  const options = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)')];
  const next = arrowTarget(e.key, options.indexOf(document.activeElement as HTMLButtonElement), options.length);
  if (next === null) return;
  e.preventDefault();
  options[next]?.focus();
}

function SubmitRow({ disabled, canSubmit, onReset }: { disabled: boolean; canSubmit: boolean; onReset?: () => void }) {
  const label = tr(useContext(SubmitLabel));
  return (
    // On the phone the button stays visible at the bottom, even for long exercises (0.12.0)
    <div className="sticky bottom-0 z-10 -mx-2 flex flex-wrap items-center gap-2 bg-paper/95 px-2 py-3 backdrop-blur sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:pt-2 sm:pb-0 sm:backdrop-blur-none dark:bg-night-card/95 sm:dark:bg-transparent">
      <Button type="submit" disabled={disabled || !canSubmit}>
        {label}
      </Button>
      {onReset ? (
        <Button variant="ghost" size="sm" icon={LuRotateCcw} onClick={onReset} disabled={disabled}>{tr("Zurücksetzen")}</Button>
      ) : null}
    </div>
  );
}

function MultipleChoice({ ex, disabled, onSubmit, graded }: Props) {
  const v = ex.view as { question: string; options: string[]; listen?: string; translation?: { question: string; options: string[] } };
  // 1.6.0: comprehension questions in the language being learned – translation at the touch of a button
  const [translated, setTranslated] = useState(false);
  const learned = v.translation ? course().tag : undefined;
  const help = translated ? v.translation : undefined;
  const [sel, setSel] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  // 0.29.0: a tap/click answers directly (switch in the settings); not in the placement test. The keyboard keeps two
  // steps (choose, Enter) – a click triggered by a key has detail 0.
  const instant = !useContext(TwoSteps) && instantCheck();
  // Keyboard: digits 1–n choose an answer, Enter checks (UX-04)
  useEffect(() => {
    if (disabled) return;
    const onKey = (e: globalThis.KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= v.options.length) {
        e.preventDefault();
        setSel(n - 1);
      } else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [disabled, v.options.length]);

  // After checking: mark the chosen answer (also after reloading from the attempt) and the correct answer
  const answered = graded ? ((graded.answer as { index?: unknown } | null)?.index ?? null) : null;
  const chosen = typeof answered === 'number' ? answered : sel;
  const correctIdx = graded ? v.options.findIndex((o, i) => graded.correctAnswers.includes(o) || graded.correctAnswers.includes(v.translation?.options[i] ?? o)) : -1;
  const stateOf = (i: number): 'correct' | 'wrong' | 'selected' | 'idle' => {
    if (graded && correctIdx >= 0) {
      if (i === correctIdx) return 'correct';
      // an answer from before the options were mixed (1.5.1) has another position – never mark a right answer as wrong
      if (i === chosen && graded.result !== 'correct') return 'wrong';
      return 'idle';
    }
    return sel === i ? 'selected' : 'idle';
  };

  return (
    <form
      ref={formRef}
      className="space-y-4"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (sel !== null && !disabled) onSubmit({ index: sel });
      }}
    >
      {v.listen ? <ListenControl text={v.listen} label={tr("Text anhören")} /> : null}
      <div>
        <p lang={learned} className="text-lg font-medium">{v.question}</p>
        {help ? <p className="mt-1 text-sm text-forest-soft dark:text-night-muted" data-testid="question-translation">{help.question}</p> : null}
        {v.translation ? (
          <button type="button" aria-pressed={translated} onClick={() => setTranslated((x) => !x)} className="mt-1 min-h-11 text-sm font-medium text-fjord-strong underline-offset-2 hover:underline dark:text-sage" data-testid="translate-question">
            {translated ? tr('Übersetzung ausblenden') : tr('Übersetzung anzeigen')}
          </button>
        ) : null}
      </div>
      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" onKeyDown={onGroupKey} aria-label={tr(`Antwortmöglichkeiten (Tasten 1 bis ${v.options.length})`)}>
        {v.options.map((o, i) => {
          const st = stateOf(i);
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={chosen === i}
              aria-keyshortcuts={String(i + 1)}
              disabled={disabled}
              onClick={(e) => {
                setSel(i);
                if (instant && e.detail > 0) onSubmit({ index: i });
              }}
              className={cx(
                chip,
                'flex items-center gap-3 text-left disabled:cursor-default',
                st === 'correct' ? 'border-success bg-success-soft text-forest dark:bg-success/25 dark:text-night-text' : st === 'wrong' ? 'border-danger bg-danger-soft text-forest dark:bg-danger/25 dark:text-night-text' : st === 'selected' ? chipActive : chipIdle,
              )}
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current text-xs">
                {st === 'correct' ? <LuCheck className="h-3.5 w-3.5" aria-hidden /> : st === 'wrong' ? <LuX className="h-3.5 w-3.5" aria-hidden /> : i + 1}
              </span>
              <span className="flex-1">
                <span lang={learned}>{o}</span>
                {help ? <span className="block text-sm opacity-80">{help.options[i]}</span> : null}
              </span>
              {st === 'correct' ? <span className="sr-only">{tr("(richtige Antwort)")}</span> : st === 'wrong' ? <span className="sr-only">{tr("(deine Antwort, falsch)")}</span> : null}
            </button>
          );
        })}
      </div>
      {!graded && (!instant || sel !== null) ? <SubmitRow disabled={disabled} canSubmit={sel !== null} /> : null}
    </form>
  );
}

function Translation({ ex, disabled, onSubmit }: Props) {
  const v = ex.view as { source: string; direction: 'de_no' | 'no_de' };
  const [text, setText] = useState('');
  const ref = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <form
      className="space-y-3"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (text.trim()) onSubmit({ text });
      }}
    >
      <div className="flex items-center gap-2 rounded-xl bg-sage-soft px-4 py-3 dark:bg-night-line">
        {v.direction === 'no_de' ? <SpeakButton text={v.source} auto={!disabled} /> : null}
        <p className="text-lg font-medium" lang={v.direction === 'no_de' ? course().tag : getLang()}>
          {v.source}
        </p>
      </div>
      <label htmlFor={`t-${ex.id}`} className="sr-only">{tr("Deine Übersetzung")}</label>
      <Textarea
        id={`t-${ex.id}`}
        ref={ref}
        lang={v.direction === 'de_no' ? course().tag : getLang()}
        value={text}
        disabled={disabled}
        onChange={(e: { target: { value: string } }) => setText(e.target.value)}
        onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (text.trim()) onSubmit({ text });
          }
        }}
        className="min-h-20"
        placeholder={v.direction === 'de_no' ? tr('Auf Norwegisch …') : tr('Auf Deutsch …')}
        spellCheck={false}
        autoComplete="off"
      />
      {v.direction === 'de_no' ? <SpecialChars onInsert={(ch) => insertAtCursor(ref.current, text, ch, setText)} /> : null}
      <SubmitRow disabled={disabled} canSubmit={text.trim().length > 0} />
    </form>
  );
}

function Cloze({ ex, disabled, onSubmit }: Props) {
  const v = ex.view as { parts: string[]; wordBank: string[] | null };
  const n = v.parts.length - 1;
  const [vals, setVals] = useState<string[]>(() => Array.from({ length: n }, () => ''));
  const [focus, setFocus] = useState(0);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const set = (i: number, val: string): void => setVals((prev: string[]) => prev.map((p, j) => (j === i ? val : p)));
  return (
    <form
      className="space-y-4"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit({ blanks: vals });
      }}
    >
      <p lang={course().tag} className="text-lg leading-[2.6]">
        {v.parts.map((part, i) => (
          <span key={i}>
            {part}
            {i < n ? (
              <Input
                ref={(el: HTMLInputElement | null) => {
                  refs.current[i] = el;
                }}
                aria-label={tr('Lücke {0}', { 0: i + 1 })}
                value={vals[i]}
                disabled={disabled}
                autoFocus={i === 0}
                onFocus={() => setFocus(i)}
                onChange={(e: { target: { value: string } }) => set(i, e.target.value)}
                className="mx-1 inline-block w-36 px-2 py-1 align-baseline"
                spellCheck={false}
                autoComplete="off"
              />
            ) : null}
          </span>
        ))}
      </p>
      {v.wordBank ? (
        <div className="flex flex-wrap gap-2" aria-label={tr("Wortbank")}>
          {v.wordBank.map((w) => (
            <button key={w} type="button" disabled={disabled} className={cx(chip, chipIdle)} onClick={() => set(focus, w)}>
              <No>{w}</No>
            </button>
          ))}
        </div>
      ) : null}
      <SpecialChars onInsert={(ch) => insertAtCursor(refs.current[focus] ?? null, vals[focus] ?? '', ch, (val) => set(focus, val))} />
      <SubmitRow disabled={disabled} canSubmit={vals.every((x) => x.trim())} />
    </form>
  );
}

function WordOrder({ ex, disabled, onSubmit }: Props) {
  const v = ex.view as { tokens: string[]; translation: string | null };
  const [order, setOrder] = useState<number[]>([]);
  return (
    <form
      className="space-y-4"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit({ order });
      }}
    >
      {v.translation ? <p className="text-forest-soft dark:text-night-muted">„{v.translation}“</p> : null}
      <div className="flex min-h-14 flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-line p-3 dark:border-night-line" aria-label={tr("Dein Satz")} aria-live="polite">
        {order.length === 0 ? <span className="text-sm text-forest-soft dark:text-night-muted">{tr("Wähle die Wörter in der richtigen Reihenfolge.")}</span> : null}
        {order.map((ti, pos) => (
          <button key={`${ti}-${pos}`} type="button" disabled={disabled} className={cx(chip, chipActive)} onClick={() => setOrder(order.filter((_, j) => j !== pos))} aria-label={tr('{0} entfernen', { 0: v.tokens[ti] ?? '' })}>
            <No>{v.tokens[ti]}</No>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" aria-label={tr("Verfügbare Wörter")}>
        {v.tokens.map((t, i) =>
          order.includes(i) ? null : (
            <button key={i} type="button" disabled={disabled} className={cx(chip, chipIdle)} onClick={() => setOrder([...order, i])}>
              <No>{t}</No>
            </button>
          ),
        )}
      </div>
      <SubmitRow disabled={disabled} canSubmit={order.length === v.tokens.length} onReset={() => setOrder([])} />
    </form>
  );
}

/** Sign and text for a checked pair – never the colour alone. */
function PairMark({ ok }: { ok: boolean }) {
  return (
    <span className="inline-flex shrink-0 items-center" data-testid={ok ? 'pair-right' : 'pair-wrong'}>
      {ok ? <LuCheck className="h-4 w-4" aria-hidden /> : <LuX className="h-4 w-4" aria-hidden />}
      <span className="sr-only">({ok ? tr('richtig') : tr('falsch')})</span>
    </span>
  );
}
const pairChecked = (ok: boolean): string => (ok ? 'border-success bg-success-soft text-forest dark:bg-success/25 dark:text-night-text' : 'border-danger bg-danger-soft text-forest dark:border-danger-bright dark:bg-danger/25 dark:text-night-text');

function MatchPairs({ ex, disabled, onSubmit, graded }: Props) {
  const v = ex.view as { left: string[]; right: string[] };
  // after checking (also after reloading from the attempt) the answered pairs are shown again
  const answered = (graded?.answer as { mapping?: unknown } | null)?.mapping;
  const [mapping, setMapping] = useState<number[]>(() => (Array.isArray(answered) && answered.length === v.left.length ? (answered as number[]) : v.left.map(() => -1)));
  /** Result of the pair of left word i, null before checking. */
  const pairOk = (li: number): boolean | null => (graded?.details && li >= 0 ? (graded.details[li]?.ok ?? null) : null);
  const [activeLeft, setActiveLeft] = useState<number | null>(0);
  const pairNo = (li: number): number => li + 1;
  const assign = (ri: number): void => {
    if (activeLeft === null) return;
    const next = mapping.map((m) => (m === ri ? -1 : m));
    next[activeLeft] = ri;
    setMapping(next);
    const free = next.findIndex((m) => m === -1);
    setActiveLeft(free >= 0 ? free : null);
  };
  return (
    <form
      className="space-y-4"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit({ mapping });
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <ul className="space-y-2" aria-label={tr("Norwegisch")}>
          {v.left.map((l, i) => (
            <li key={i}>
              <button type="button" disabled={disabled} aria-pressed={activeLeft === i} onClick={() => setActiveLeft(i)} className={cx(chip, 'flex w-full items-center justify-between gap-2 disabled:cursor-default', pairOk(i) !== null ? pairChecked(pairOk(i)!) : cx(activeLeft === i ? 'border-fjord-strong ring-2 ring-fjord/30' : '', mapping[i]! >= 0 ? chipActive : chipIdle))}>
                <No>{l}</No>
                <span className="inline-flex items-center gap-1.5">
                  {mapping[i]! >= 0 ? <span className="text-xs">{pairNo(i)}</span> : null}
                  {pairOk(i) !== null ? <PairMark ok={pairOk(i)!} /> : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <ul className="space-y-2" aria-label={tr("Bedeutungen")}>
          {v.right.map((r, ri) => {
            const li = mapping.indexOf(ri);
            return (
              <li key={ri}>
                <button type="button" disabled={disabled || activeLeft === null} onClick={() => assign(ri)} className={cx(chip, 'flex w-full items-center justify-between gap-2 disabled:cursor-default', pairOk(li) !== null ? pairChecked(pairOk(li)!) : li >= 0 ? chipActive : chipIdle)}>
                  <span>{r}</span>
                  <span className="inline-flex items-center gap-1.5">
                    {li >= 0 ? <span className="text-xs">{pairNo(li)}</span> : null}
                    {pairOk(li) !== null ? <PairMark ok={pairOk(li)!} /> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {graded ? null : (
        <SubmitRow
          disabled={disabled}
          canSubmit={mapping.every((m) => m >= 0)}
          onReset={() => {
            setMapping(v.left.map(() => -1));
            setActiveLeft(0);
          }}
        />
      )}
    </form>
  );
}

/**
 * Flashcard (0.27.0, owner's request): think of the answer, turn the card over, then say honestly whether you knew it.
 * Without `onFlip` (e.g. outside a session) the old way stays: rate first, the solution follows in the feedback.
 */
function Flashcard({ ex, disabled, onSubmit, onFlip }: Props) {
  const v = ex.view as { front: string };
  const [back, setBack] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const knewRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (back !== null) knewRef.current?.focus();
  }, [back]);
  if (!onFlip) {
    return (
      <div className="space-y-5">
        <div className="grid min-h-32 place-items-center rounded-2xl bg-sage-soft p-6 text-center text-xl font-medium dark:bg-night-line">{v.front}</div>
        <p className="text-sm text-forest-soft dark:text-night-muted">{tr("Überlege dir die Antwort. Danach siehst du die Lösung und kannst deine Einschätzung noch korrigieren.")}</p>
        <div className="flex flex-wrap gap-2">
          <Button disabled={disabled} onClick={() => onSubmit({ knew: true })}>{tr("Gewusst")}</Button>
          <Button variant="secondary" disabled={disabled} onClick={() => onSubmit({ knew: false })}>{tr("Nicht gewusst")}</Button>
        </div>
      </div>
    );
  }
  const flip = async (): Promise<void> => {
    setBusy(true);
    setErr('');
    try {
      setBack(await onFlip());
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const flipped = back !== null;
  return (
    <div className="space-y-5" data-testid="flashcard">
      <div className={cx('flip-card', flipped && 'is-flipped')}>
        <div className="flip-inner">
          <button
            type="button"
            className="flip-face grid min-h-40 place-items-center rounded-2xl bg-sage-soft p-6 text-center focus-visible:outline-3 dark:bg-night-line"
            onClick={() => void flip()}
            disabled={disabled || busy || flipped}
            inert={flipped}
            aria-label={tr('Karte umdrehen')}
          >
            <span>
              <span className="block text-xl font-medium">{v.front}</span>
              <span className="mt-3 block text-xs font-medium text-fjord-strong dark:text-sage">{tr('Tippen zum Umdrehen')} ↻</span>
            </span>
          </button>
          <div className="flip-face flip-back grid min-h-40 place-items-center rounded-2xl border-2 border-fjord bg-paper p-6 text-center dark:bg-night-card" inert={!flipped} aria-live="polite">
            <span>
              <span className="block text-xs uppercase tracking-wide text-forest-soft dark:text-night-muted">{tr('Rückseite')}</span>
              <span className="mt-1 block text-xl font-semibold">{back ?? ''}</span>
            </span>
          </div>
        </div>
      </div>
      {flipped ? (
        <div className="space-y-2">
          <p className="text-sm text-forest-soft dark:text-night-muted">{tr('Hast du es gewusst? Sei ehrlich – so kommt die Karte zur richtigen Zeit wieder.')}</p>
          <div className="flex flex-wrap gap-2">
            <Button ref={knewRef} disabled={disabled} onClick={() => onSubmit({ knew: true })} data-testid="flash-knew">{tr('Habe ich gewusst')}</Button>
            <Button variant="secondary" disabled={disabled} onClick={() => onSubmit({ knew: false })} data-testid="flash-not">{tr('Nicht gewusst')}</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-forest-soft dark:text-night-muted">{tr('Überlege dir die Antwort – dann dreh die Karte um.')}</p>
          <Button loading={busy} disabled={disabled} onClick={() => void flip()} data-testid="flash-flip">{tr('Karte umdrehen')}</Button>
        </div>
      )}
      {err ? <p className="text-sm text-danger">{err}</p> : null}
    </div>
  );
}

function ErrorDetection({ ex, disabled, onSubmit }: Props) {
  const v = ex.view as { tokens: string[] };
  const [sel, setSel] = useState<number | null>(null);
  return (
    <form
      className="space-y-4"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (sel !== null) onSubmit({ index: sel });
      }}
    >
      <div className="flex flex-wrap gap-2" role="radiogroup" onKeyDown={onGroupKey} aria-label={tr("Wörter des Satzes")}>
        {v.tokens.map((t, i) => (
          <button key={i} type="button" role="radio" aria-checked={sel === i} disabled={disabled} onClick={() => setSel(i)} className={cx(chip, sel === i ? 'border-danger bg-danger-soft text-danger dark:border-danger-bright dark:bg-danger/25' : chipIdle)}>
            <No>{t}</No>
          </button>
        ))}
      </div>
      <SubmitRow disabled={disabled} canSubmit={sel !== null} />
    </form>
  );
}

function Cells({ ex, disabled, onSubmit }: Props) {
  const v = ex.view as { verb?: string; lemma?: string; meaning: string; labels: string[] };
  const [vals, setVals] = useState<string[]>(() => v.labels.map(() => ''));
  const [focus, setFocus] = useState(0);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const set = (i: number, val: string): void => setVals((prev: string[]) => prev.map((p, j) => (j === i ? val : p)));
  return (
    <form
      className="space-y-4"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit({ cells: vals });
      }}
    >
      <p className="text-lg">
        <No className="font-semibold">{v.verb ?? v.lemma}</No> <span className="text-forest-soft dark:text-night-muted">– {v.meaning}</span>
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {v.labels.map((l, i) => (
          <label key={l} className="space-y-1">
            <span className="text-sm text-forest-soft dark:text-night-muted">{l}</span>
            <Input
              ref={(el: HTMLInputElement | null) => {
                refs.current[i] = el;
              }}
              lang={course().tag}
              value={vals[i]}
              disabled={disabled}
              autoFocus={i === 0}
              onFocus={() => setFocus(i)}
              onChange={(e: { target: { value: string } }) => set(i, e.target.value)}
              spellCheck={false}
              autoComplete="off"
            />
          </label>
        ))}
      </div>
      <SpecialChars onInsert={(ch) => insertAtCursor(refs.current[focus] ?? null, vals[focus] ?? '', ch, (val) => set(focus, val))} />
      <SubmitRow disabled={disabled} canSubmit={vals.every((x) => x.trim())} />
    </form>
  );
}

/** Dictation (H-01): listen to a sentence and write it down. The text is not shown. */
function Dictation({ ex, disabled, onSubmit }: Props) {
  const v = ex.view as { listen: string };
  const [text, setText] = useState('');
  const ref = useRef<HTMLInputElement | null>(null);
  return (
    <form
      className="space-y-3"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (text.trim()) onSubmit({ text });
      }}
    >
      <ListenControl text={v.listen} label={tr("Satz anhören")} auto={!disabled} />
      <label htmlFor={`d-${ex.id}`} className="block text-sm font-medium">{tr("Was hast du gehört?")}</label>
      <Input id={`d-${ex.id}`} ref={ref} lang={course().tag} autoComplete="off" spellCheck={false} value={text} disabled={disabled} onChange={(e: { target: { value: string } }) => setText(e.target.value)} placeholder={tr("Schreibe den Satz auf Norwegisch")} />
      {disabled ? null : <SpecialChars onInsert={(ch) => insertAtCursor(ref.current, text, ch, setText)} />}
      <SubmitRow disabled={disabled} canSubmit={text.trim().length > 0} />
    </form>
  );
}

/** Repeat aloud (S-01): say a sentence out loud; the browser speech recognition provides the text. */
function Speak({ ex, disabled, onSubmit }: Props) {
  const v = ex.view as { text: string; translation: string };
  const [heard, setHeard] = useState('');
  const [dictation, setDictation] = useDictation();
  const canMic = sttAvailability() === 'ok';
  // 1.11.0: whoever types writes the sentence from memory (it is hidden) – otherwise it would only be copying
  const [typed, setTyped] = useState(!canMic && !dictation);
  const [peek, setPeek] = useState(false);
  const hidden = typed && !peek && !disabled;
  const typeInstead = <Button variant="ghost" size="sm" className="-ml-2" disabled={disabled} onClick={() => { setTyped(true); setHeard(''); }}>{tr("Lieber tippen")}</Button>;
  // iPhone (0.16.6): keyboard dictation instead of the app's microphone (Safari bug); also works without https
  if (dictation && !typed) {
    return (
      <form
        className="space-y-3"
        onSubmit={(e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          if (heard.trim()) onSubmit({ text: heard });
        }}
      >
        <div className="flex items-center gap-2 rounded-xl bg-sage-soft px-4 py-3 dark:bg-night-line">
          <SpeakButton text={v.text} auto={!disabled} />
          <div>
            <No className="block text-lg font-medium">{v.text}</No>
            <p className="text-sm text-forest-soft dark:text-night-muted">{v.translation}</p>
          </div>
        </div>
        <label htmlFor={`s-${ex.id}`} className="block text-sm font-medium">{tr("Sprich den Satz mit der Diktierfunktion deiner Tastatur")}</label>
        <Input id={`s-${ex.id}`} lang={course().tag} autoComplete="off" value={heard} disabled={disabled} onChange={(e: { target: { value: string } }) => setHeard(e.target.value)} placeholder={tr("Hier erscheint, was du sagst")} />
        {disabled ? null : <DictationHint onUseApp={() => setDictation('app')} />}
        <SubmitRow disabled={disabled} canSubmit={heard.trim().length > 0} />
        {disabled ? null : typeInstead}
      </form>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-xl bg-sage-soft px-4 py-3 dark:bg-night-line">
        <SpeakButton text={v.text} auto={!disabled} />
        <div>
          {hidden ? (
            <button type="button" className="min-h-11 text-sm underline underline-offset-2" onClick={() => setPeek(true)} data-testid="speak-peek">{tr("Satz noch einmal zeigen")}</button>
          ) : (
            <No className="block text-lg font-medium">{v.text}</No>
          )}
          <p className="text-sm text-forest-soft dark:text-night-muted">{v.translation}</p>
        </div>
      </div>
      {!typed || !canMic ? (
        <MicButton
          disabled={disabled}
          label={tr("Jetzt sprechen")}
          onUseDictation={() => setDictation('dictation')}
          onInterim={(t) => setHeard(t)}
          onResult={(t) => {
            setHeard(t);
            onSubmit({ text: t });
          }}
        />
      ) : null}
      {heard && !typed ? (
        <p className="text-sm">{tr("Erkannt: ")}<No className="font-medium">„{heard}“</No>
        </p>
      ) : null}
      {typed ? (
        <form
          className="space-y-2"
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            if (heard.trim()) onSubmit({ text: heard, typed: true });
          }}
        >
          <label htmlFor={`s-${ex.id}`} className="block text-sm font-medium">{tr("Ohne Mikrofon: Sprich den Satz laut und tippe ihn dann aus dem Gedächtnis")}</label>
          <Input id={`s-${ex.id}`} lang={course().tag} autoComplete="off" spellCheck={false} value={heard} disabled={disabled} onChange={(e: { target: { value: string } }) => { setHeard(e.target.value); setPeek(false); }} />
          {disabled ? null : <SpecialChars onInsert={(ch) => setHeard(heard + ch)} />}
          <SubmitRow disabled={disabled} canSubmit={heard.trim().length > 0} />
        </form>
      ) : (
        typeInstead
      )}
    </div>
  );
}

/**
 * „How it works“ per exercise type (0.15.0): many learners did not know what exactly to do in some exercises.
 * Shown above every exercise as long as it has not been answered.
 */
export const HOW_TO: Record<string, string> = {
  multiple_choice: 'Tippe auf die richtige Antwort und dann auf „Prüfen“.',
  translation: 'Schreibe die Übersetzung ins Feld. Kleine Tippfehler werden erkannt, æ/ø/å findest du unter dem Feld.',
  cloze: 'Fülle jede Lücke aus – entweder durch Tippen oder, falls vorhanden, durch Antippen eines Wortes aus der Wortliste.',
  word_order: 'Tippe die Wörter nacheinander in der richtigen Reihenfolge an. Ein Wort im Satz antippen nimmt es wieder heraus.',
  match_pairs: 'Tippe links ein norwegisches Wort an und dann rechts die passende Bedeutung – so lange, bis alle Paare stehen.',
  flashcard: 'Überlege dir die Antwort, dreh die Karte um und sag ehrlich, ob du es gewusst hast.',
  error_detection: 'Ein Wort im Satz ist falsch, steht an der falschen Stelle oder fehlt. Tippe die Stelle an und dann auf „Prüfen“ – die Korrektur siehst du danach.',
  conjugation: 'Trage in jedes Feld die passende Verbform ein (z. B. Präsens, Präteritum, Perfekt).',
  noun_inflection: 'Trage die vier Formen ein: unbestimmt und bestimmt, jeweils Einzahl und Mehrzahl.',
  dictation: 'Spiel den Satz ab (gern mehrmals) und schreibe genau auf, was du hörst – auf Norwegisch.',
  speak: 'Tippe auf das Mikrofon und sprich den Satz laut nach. Ohne Mikrofon kannst du ihn auch eintippen.',
};

/** iPhone/Android (keyboard dictation, 0.16.6/0.25.0): the speaking hint without the app's microphone. */
const HOW_TO_DICTATION: Record<string, string> = {
  speak: 'Hör dir den Satz an, tippe ins Feld und sprich ihn mit dem Mikrofon deiner Tastatur nach (norwegische Tastatur wählen). Du kannst ihn auch eintippen.',
};

/** Multiple choice with „a tap answers directly“ (0.29.0). */
const HOW_TO_INSTANT = 'Tippe auf die richtige Antwort – sie wird sofort geprüft.';
const HOW_TO_KEYS = 'Tastatur: Ziffern 1–4, dann Enter.';

export function ExerciseInput(props: Props) {
  const type = props.ex.type;
  const twoSteps = Boolean(props.submitLabel);
  const how = (keyboardDictation() ? HOW_TO_DICTATION[type] : undefined) ?? (type === 'multiple_choice' && !twoSteps && instantCheck() ? HOW_TO_INSTANT : HOW_TO[type]);
  // 0.29.0: in full only until an exercise of this type has been answered once – then folded
  const [open, setOpen] = useState(() => !howToSeen(type));
  const submit = (answer: unknown): void => {
    markHowToSeen(type);
    props.onSubmit(answer);
  };
  const input = (
    <div className="space-y-4">
      {how && !props.graded ? (
        open ? (
          <p className="flex gap-2 rounded-lg bg-sage-soft/70 px-3 py-2 text-sm text-forest-soft dark:bg-night-line/60 dark:text-night-muted" data-testid="how-to">
            <LuInfo className="mt-0.5 h-4 w-4 shrink-0 text-fjord-strong dark:text-sage" aria-hidden />
            <span>
              <span className="font-medium text-forest dark:text-night-text">{tr("So geht's:")}</span> {tr(how)}
              {type === 'multiple_choice' && !touchOnly() ? ` ${tr(HOW_TO_KEYS)}` : ''}
            </span>
          </p>
        ) : (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 text-xs font-medium text-fjord-strong underline-offset-2 hover:underline dark:text-sage" data-testid="how-to-show">
            <LuInfo className="h-3.5 w-3.5" aria-hidden />
            {tr("So geht's")}
          </button>
        )
      ) : null}
      <ExerciseInputInner {...props} onSubmit={submit} />
    </div>
  );
  return props.submitLabel ? (
    <TwoSteps.Provider value>
      <SubmitLabel.Provider value={props.submitLabel}>{input}</SubmitLabel.Provider>
    </TwoSteps.Provider>
  ) : (
    input
  );
}

function ExerciseInputInner(props: Props) {
  switch (props.ex.type) {
    case 'multiple_choice':
      return <MultipleChoice {...props} />;
    case 'translation':
      return <Translation {...props} />;
    case 'cloze':
      return <Cloze {...props} />;
    case 'word_order':
      return <WordOrder {...props} />;
    case 'match_pairs':
      return <MatchPairs {...props} />;
    case 'flashcard':
      return <Flashcard {...props} />;
    case 'error_detection':
      return <ErrorDetection {...props} />;
    case 'conjugation':
    case 'noun_inflection':
      return <Cells {...props} />;
    case 'dictation':
      return <Dictation {...props} />;
    case 'speak':
      return <Speak {...props} />;
    default:
      return <p>{tr("Unbekannter Aufgabentyp.")}</p>;
  }
}
