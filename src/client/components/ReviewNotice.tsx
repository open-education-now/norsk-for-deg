/**
 * Notice „Heute ist Wiederholung dran“ (time to review today, 0.16.1): appears the first time the app is opened on a day with due words –
 * with a direct start of the review. Once per day and account (localStorage), then only again the next day.
 */
import { course } from '../../course/current.ts';
import { useEffect, useState } from 'react';
import { LuLayers, LuPlay, LuX } from 'react-icons/lu';
import { t } from '../i18n/index.ts';
import { Button } from './ui.tsx';
import type { useStarter } from './StartSession.tsx';

const KEY = `${course().storage.prefix}.reviewNotice`;

/** Local date (not UTC) – the person's „day“. */
export function localDay(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function shownToday(userId: string): boolean {
  try {
    return localStorage.getItem(`${KEY}.${userId}`) === localDay();
  } catch {
    return false;
  }
}

export function ReviewNotice({ userId, due, starter }: { userId: string; due: number; starter: ReturnType<typeof useStarter> }) {
  // Fix the decision on first display – do not show again when returning to the overview on the same day
  const [open, setOpen] = useState(() => due > 0 && !shownToday(userId));
  useEffect(() => {
    if (!open) return;
    try {
      localStorage.setItem(`${KEY}.${userId}`, localDay());
    } catch {
      /* without storage: the notice simply appears more often */
    }
  }, [open, userId]);
  if (!open) return null;
  return (
    <div role="status" data-testid="review-notice" className="mb-6 flex flex-wrap items-start gap-4 rounded-2xl border border-fjord/40 bg-sage-soft p-5 dark:border-night-line dark:bg-night-line/50">
      <LuLayers className="mt-0.5 h-6 w-6 shrink-0 text-fjord-strong dark:text-sage" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t('Heute ist Wiederholung dran')}</p>
        <p className="mt-1 text-sm text-forest-soft dark:text-night-muted">
          {due === 1 ? t('1 Wort wartet auf dich. Ein paar Minuten reichen – genau jetzt bleibt es am besten im Gedächtnis.') : t('{0} Wörter warten auf dich. Ein paar Minuten reichen – genau jetzt bleiben sie am besten im Gedächtnis.', { 0: due })}
        </p>
        <Button size="sm" icon={LuPlay} className="mt-3" loading={starter.busy} onClick={() => void starter.start(10, { mode: 'reviews' })}>{t('Wortschatz wiederholen')}</Button>
      </div>
      <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1 text-forest-soft hover:bg-paper dark:text-night-muted dark:hover:bg-night-card" aria-label={t('Hinweis schließen')}>
        <LuX className="h-5 w-5" aria-hidden />
      </button>
    </div>
  );
}
