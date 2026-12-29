/**
 * Introduction of a new lesson. 0.29.0: in small parts (domain/intro-parts.ts) – one section, listen to the matching
 * sentences, a quick question, next section. „Alles auf einmal“ shows the whole introduction as before; looking back at
 * the step („Vorherige Aufgabe“) always shows everything.
 */
import { course } from '../../course/current.ts';
import { useEffect, useRef, useState } from 'react';
import { LuArrowLeft, LuArrowRight, LuCheck, LuX } from 'react-icons/lu';
import { introParts, type IntroSource, type QuickCheck } from '../../domain/intro-parts.ts';
import type { LessonReading } from '../../domain/reading.ts';
import { cx } from '../lib/format.ts';
import { t } from '../i18n/index.ts';
import { ReadingText } from './ReadingText.tsx';
import { RichText } from './RichText.tsx';
import { Badge, Button, Card, No, ProgressBar, SpeakButton } from './ui.tsx';

export interface IntroLesson extends IntroSource {
  id: string;
  level: string;
  title: string;
  subtitle: string;
  objectives: string[];
  reading: LessonReading | null;
}

function Examples({ items }: { items: IntroLesson['examples'] }) {
  return (
    <ul className="divide-y divide-line dark:divide-night-line">
      {items.map((e) => (
        <li key={e.no} className="flex items-start gap-3 py-3">
          <SpeakButton text={e.no} />
          <div>
            <No className="font-medium">{e.no}</No>
            <p className="text-sm text-forest-soft dark:text-night-muted">{e.de}</p>
            {e.note ? (
              <p className="text-xs text-sand-strong dark:text-sand">
                <RichText text={e.note} />
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Quick question: a tap answers; only for trying out, nothing is stored. */
function Check({ check }: { check: QuickCheck }) {
  const [sel, setSel] = useState<number | null>(null);
  const done = sel !== null;
  return (
    <div className="rounded-2xl bg-sage-soft p-4 dark:bg-night-line" data-testid="quick-check">
      <p className="mb-2 text-sm font-medium">{t('Kurz probiert: Was bedeutet das?')}</p>
      <p className="mb-3 flex items-center gap-2">
        <SpeakButton text={check.no} />
        <No className="font-display text-xl font-semibold">{check.no}</No>
      </p>
      <div className="grid gap-2">
        {check.options.map((o, i) => {
          const right = done && i === check.correct;
          const wrong = done && i === sel && i !== check.correct;
          return (
            <button
              key={o}
              type="button"
              disabled={done}
              onClick={() => setSel(i)}
              className={cx(
                'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors disabled:cursor-default',
                right ? 'border-success bg-success-soft text-forest dark:bg-success/25 dark:text-night-text' : wrong ? 'border-danger bg-danger-soft text-forest dark:bg-danger/25 dark:text-night-text' : 'border-line-strong bg-white hover:bg-paper dark:border-night-line-strong dark:bg-night dark:hover:bg-night-card',
              )}
            >
              <span className="flex-1">{o}</span>
              {right ? <LuCheck className="h-4 w-4 shrink-0" aria-hidden /> : wrong ? <LuX className="h-4 w-4 shrink-0" aria-hidden /> : null}
            </button>
          );
        })}
      </div>
      <p className="mt-2 min-h-5 text-sm" role="status">
        {sel === null ? null : sel === check.correct ? <span className="text-success">{t('Richtig!')}</span> : <span>{t('Nicht ganz – die richtige Bedeutung ist markiert.')}</span>}
      </p>
    </div>
  );
}

function Head({ l, compact }: { l: IntroLesson; compact: boolean }) {
  return (
    <Card className={compact ? 'p-5' : 'p-7'}>
      <p className="mb-1 text-xs font-semibold tracking-[0.14em] text-fjord-strong uppercase dark:text-sage">
        {t('Neue Lektion · ')}
        {l.level}
      </p>
      <h1 lang={course().tag} className="text-3xl font-semibold">
        {l.title}
      </h1>
      <p className="mt-1 text-forest-soft dark:text-night-muted">{t(l.subtitle)}</p>
      {compact ? null : (
        <ul className="mt-4 flex flex-wrap gap-2">
          {l.objectives.map((o) => (
            <li key={o}>
              <Badge tone="neutral">{t(o)}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

const key = (sessionId: string): string => `norsk.intro.${sessionId}`;
function storedPart(sessionId: string): number {
  try {
    return Math.max(0, Number(window.sessionStorage.getItem(key(sessionId))) || 0);
  } catch {
    return 0;
  }
}

export function IntroStep({ lesson: l, sessionId, onNext, busy, whole = false }: { lesson: IntroLesson; sessionId: string; onNext: () => void; busy: boolean; /** show everything at once (looking back) */ whole?: boolean }) {
  const parts = introParts(l);
  const total = parts.length + (l.reading ? 1 : 0);
  const [part, setPart] = useState(() => Math.min(storedPart(sessionId), Math.max(0, total - 1)));
  const [all, setAll] = useState(whole);
  const heading = useRef<HTMLHeadingElement | null>(null);
  const moved = useRef(false);
  useEffect(() => {
    try {
      window.sessionStorage.setItem(key(sessionId), String(part));
    } catch {
      /* without storage the introduction starts at the beginning after a reload */
    }
    if (!moved.current) return;
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [part, sessionId]);
  const go = (n: number): void => {
    moved.current = true;
    setPart(n);
  };

  if (all || total === 0) {
    return (
      <div className="space-y-5">
        <Head l={l} compact={false} />
        {l.intro.map((s) => (
          <Card key={s.heading}>
            <h2 className="mb-2 font-semibold">{s.heading}</h2>
            <p className="leading-relaxed">
              <RichText text={s.body} />
            </p>
          </Card>
        ))}
        <Card>
          <h2 className="mb-3 font-semibold">{t('Beispiele')}</h2>
          <Examples items={l.examples} />
        </Card>
        {l.reading ? <ReadingText reading={l.reading} /> : null}
        <div className="flex justify-end">
          <Button size="lg" icon={LuArrowRight} onClick={onNext} loading={busy}>
            {whole ? t('Weiter') : t('Zu den Übungen')}
          </Button>
        </div>
      </div>
    );
  }

  const p = parts[part];
  const last = part === total - 1;
  return (
    <div className="space-y-4" data-testid="intro-part">
      {part === 0 ? <Head l={l} compact /> : null}
      <div className="flex items-center gap-3 text-sm text-forest-soft dark:text-night-muted">
        <span className="shrink-0">{t('Teil {0} von {1}', { 0: part + 1, 1: total })}</span>
        <ProgressBar className="flex-1" value={(part + 1) / total} label={t('Fortschritt der Einführung')} />
        <button type="button" className="shrink-0 underline underline-offset-2 hover:text-forest dark:hover:text-night-text" onClick={() => setAll(true)}>
          {t('Alles auf einmal')}
        </button>
      </div>
      {p ? (
        <Card key={part} className="animate-fade-in space-y-4">
          <div>
            <h2 ref={heading} tabIndex={-1} className="mb-2 text-lg font-semibold focus:outline-none">
              {p.heading}
            </h2>
            <p className="leading-relaxed">
              <RichText text={p.body} />
            </p>
          </div>
          {p.examples.length ? <Examples items={p.examples} /> : null}
          {p.check ? <Check check={p.check} /> : null}
        </Card>
      ) : l.reading ? (
        <div className="animate-fade-in space-y-3">
          <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold focus:outline-none">
            {t('Jetzt im Zusammenhang')}
          </h2>
          <ReadingText reading={l.reading} />
        </div>
      ) : null}
      <div className="action-bar flex justify-between gap-2" data-testid="intro-actions">
        {part > 0 ? (
          <Button variant="ghost" icon={LuArrowLeft} onClick={() => go(part - 1)}>
            {t('Zurück')}
          </Button>
        ) : (
          <span />
        )}
        {last ? (
          <Button size="lg" icon={LuArrowRight} onClick={onNext} loading={busy}>
            {t('Zu den Übungen')}
          </Button>
        ) : (
          <Button size="lg" icon={LuArrowRight} onClick={() => go(part + 1)} data-testid="intro-next">
            {t('Weiter')}
          </Button>
        )}
      </div>
    </div>
  );
}
