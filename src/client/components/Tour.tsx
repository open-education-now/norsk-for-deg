/**
 * Short app tour for new accounts (0.17.0): appears once on the overview after the welcome flow and explains the
 * main areas step by step. Where the element is visible (sidebar on the PC, bottom bar on phones), it is highlighted;
 * otherwise the step appears in the middle of the screen. Can be skipped at any time (Esc) and started again in the
 * settings. Finishing or skipping is stored in the account (`POST /api/tour`).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { LuArrowLeft, LuArrowRight, LuCheck, LuX } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { post } from '../lib/api.ts';
import { hrefFor } from '../lib/router.tsx';
import { t } from '../i18n/index.ts';
import { isBeginner, lastCounts } from '../lib/menu.ts';
import { Button } from './ui.tsx';

interface Step {
  title: string;
  text: string;
  /** candidates for the highlight, the first visible one is used */
  targets: string[];
  /** only with AI (the HTML version and the phone app have no AI tutor) */
  needsAi?: boolean;
  /** 0.32.0: not for beginners – shown when the tour is started again after the first lessons */
  later?: boolean;
}

/** The settings start the tour again with this event (App.tsx listens). */
export const TOUR_RESTART_EVENT = 'norsk:tour-restart';

const link = (to: string): string => `a[href="${hrefFor(to)}"]`;
const MORE = 'button[aria-label="Menü öffnen"], button[aria-label="Open menu"]';

export const TOUR_STEPS: Step[] = [
  {
    title: 'Willkommen bei Norsk for Deg!',
    text: 'Eine kurze Tour (etwa eine Minute) zeigt dir, wo du was findest. Du kannst sie jederzeit überspringen und später in den Einstellungen noch einmal ansehen.',
    targets: [],
  },
  {
    title: 'Heute lernen',
    text: 'Hier startest du jeden Tag. Wähle, wie viel Zeit du hast – die App stellt dir eine passende Sitzung zusammen: Wiederholungen, neue Übungen und Grammatik.',
    targets: ['[data-tour="today"]'],
  },
  {
    title: 'Lernpfad',
    text: 'Alle Lektionen von A0 bis C1 in der richtigen Reihenfolge. Die nächste Lektion wird frei, sobald du die vorherige geschafft hast.',
    targets: [link('/pfad')],
  },
  {
    title: 'Wortschatz',
    text: 'Dein Wörterbuch mit Karteikarten. Die App fragt ein Wort genau dann wieder ab, wenn du es sonst vergessen würdest.',
    targets: [link('/wortschatz')],
  },
  {
    title: 'Üben',
    text: 'Grammatik, Lesen, Hören, Sprechen und Schreiben: Hier trainierst du gezielt einzelne Fähigkeiten. Auf dem Handy findest du sie unter „Mehr“. Am Anfang zeigt das Menü nur das Wichtigste – „Alle Bereiche anzeigen“ öffnet den Rest.',
    targets: ['[data-tour="group-Üben"]', MORE],
  },
  {
    title: 'KI-Tutor',
    text: 'Stell Fragen, lass dir Texte korrigieren oder übe Gespräche – auf Deutsch oder Norwegisch.',
    targets: [link('/tutor')],
    needsAi: true,
  },
  {
    title: 'Kultur & Geschichte',
    text: 'Norwegens Geschichte und Kultur kurz erklärt – mit Zeitstrahl, Karten zum Umdrehen und einem kleinen Quiz.',
    targets: [link('/kultur'), MORE],
    later: true,
  },
  {
    title: 'Norskprøve',
    text: 'Übungsprüfungen für A2, B1 und B2 im Stil der offiziellen Norwegischprüfung – Lesen, Hören, Schreiben und Sprechen.',
    targets: [link('/norskprove'), MORE],
    later: true,
  },
  {
    title: 'Fortschritt',
    text: 'Hier siehst du, was du schon kannst – und im Fehlerjournal, woran du noch arbeiten solltest.',
    targets: [link('/fortschritt'), MORE],
    later: true,
  },
  {
    title: 'Sprache, Design und Einstellungen',
    text: 'Oben rechts wechselst du die Sprache und zwischen hellem und dunklem Design. In den Einstellungen passt du Tagesziel, Schriftgröße und mehr an.',
    targets: ['div:has(> [data-testid="language-switch"])', '[data-testid="language-switch"]'],
  },
  {
    title: 'Los geht’s!',
    text: 'Tipp: Starte mit „Heute lernen“. Schon zehn Minuten am Tag bringen dich spürbar weiter.',
    targets: [],
  },
];

/** Steps for this device: without AI no tutor step, for beginners only the essentials. */
export function tourSteps(aiConfigured: boolean, beginner: boolean): Step[] {
  return TOUR_STEPS.filter((s) => (!s.needsAi || aiConfigured) && (!s.later || !beginner));
}

function visibleTarget(selectors: string[]): HTMLElement | null {
  for (const sel of selectors) {
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden') return el;
    }
  }
  return null;
}

const PAD = 6;
const GAP = 12;

export function Tour({ onClose }: { onClose: () => void }) {
  const { me } = useApp();
  // fixed for the whole tour, so that no step disappears in between
  const [beginner] = useState(() => lastCounts() === null || isBeginner(lastCounts()));
  const steps = tourSteps(Boolean(me.ai?.configured), beginner);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [view, setView] = useState({ w: window.innerWidth, h: window.innerHeight });
  const cardRef = useRef<HTMLDivElement | null>(null);
  const primaryRef = useRef<HTMLButtonElement | null>(null);
  const [cardH, setCardH] = useState(220);
  const step = steps[index]!;
  const last = index === steps.length - 1;

  const finish = useCallback(() => {
    void post('/api/tour', { done: true }).catch(() => undefined);
    onClose();
  }, [onClose]);

  // Find the element of the step, scroll it into view, measure again on resize/scroll
  useEffect(() => {
    let frame = 0;
    const measure = (): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = visibleTarget(step.targets);
        setRect(el ? el.getBoundingClientRect() : null);
        setView({ w: window.innerWidth, h: window.innerHeight });
      });
    };
    const el = visibleTarget(step.targets);
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [step]);

  useLayoutEffect(() => {
    if (cardRef.current) setCardH(cardRef.current.offsetHeight);
  }, [index, rect]);

  useEffect(() => {
    primaryRef.current?.focus();
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') finish();
      else if (e.key === 'ArrowRight' && !last) setIndex((i) => i + 1);
      else if (e.key === 'ArrowLeft' && index > 0) setIndex((i) => i - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish, index, last]);

  // Place the card next to the highlighted element: below it in the upper half, above it in the lower half
  const width = Math.min(360, view.w - 24);
  let style: CSSProperties;
  if (rect) {
    const left = Math.min(Math.max(12, rect.left + rect.width / 2 - width / 2), view.w - width - 12);
    const sideBySide = rect.right + GAP + width < view.w && rect.width < view.w / 3 && rect.height < view.h / 2;
    if (sideBySide) style = { left: rect.right + PAD + GAP, top: Math.min(Math.max(12, rect.top + rect.height / 2 - cardH / 2), view.h - cardH - 12), width };
    else if (rect.top + rect.height / 2 > view.h / 2) style = { left, top: Math.max(12, rect.top - PAD - GAP - cardH), width };
    else style = { left, top: Math.min(view.h - cardH - 12, rect.bottom + PAD + GAP), width };
  } else {
    style = { left: (view.w - width) / 2, top: Math.max(12, (view.h - cardH) / 2), width };
  }

  return (
    <div className="fixed inset-0 z-50" data-testid="app-tour">
      {/* Clicks outside the card do nothing – the tour is ended with the buttons or Esc */}
      {rect ? (
        <div
          className="pointer-events-none fixed rounded-xl ring-3 ring-sand transition-all duration-200"
          style={{ left: rect.left - PAD, top: rect.top - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2, boxShadow: '0 0 0 9999px rgba(20, 32, 28, 0.55)' }}
          aria-hidden
        />
      ) : (
        <div className="fixed inset-0 bg-forest/55 dark:bg-black/65" aria-hidden />
      )}
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-text"
        className="fixed rounded-2xl border border-line bg-paper p-5 shadow-xl dark:border-night-line dark:bg-night-card"
        style={style}
      >
        <div className="mb-2 flex items-start justify-between gap-3">
          <p className="text-xs font-semibold tracking-[0.12em] text-fjord-strong uppercase dark:text-sage">{t('Tour · {0} von {1}', { 0: index + 1, 1: steps.length })}</p>
          <button type="button" onClick={finish} className="-mt-1 -mr-1 rounded-lg p-1 text-forest-soft hover:bg-sage-soft dark:text-night-muted dark:hover:bg-night-line" aria-label={t('Tour überspringen')}>
            <LuX className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <h2 id="tour-title" className="mb-1.5 text-lg font-semibold">
          {t(step.title)}
        </h2>
        <p id="tour-text" className="text-sm leading-relaxed text-forest-soft dark:text-night-muted">
          {t(step.text)}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2">
          {index > 0 ? (
            <Button variant="ghost" size="sm" icon={LuArrowLeft} onClick={() => setIndex((i) => i - 1)}>
              {t('Zurück')}
            </Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={finish}>
              {t('Überspringen')}
            </Button>
          )}
          <Button ref={primaryRef} size="sm" icon={last ? LuCheck : LuArrowRight} onClick={() => (last ? finish() : setIndex((i) => i + 1))}>
            {last ? t('Tour beenden') : index === 0 ? t('Tour starten') : t('Weiter')}
          </Button>
        </div>
      </div>
    </div>
  );
}
