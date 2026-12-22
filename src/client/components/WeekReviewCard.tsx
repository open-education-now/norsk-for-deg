/**
 * „Deine Woche“ on the statistics page (1.8.0): the last seven days at a glance and as a picture to share.
 * Everything comes from `weekReview` of /api/stats (real data, see domain/week-review.ts).
 */
import { useState } from 'react';
import { LuShare2 } from 'react-icons/lu';
import type { WeekReview } from '../../domain/week-review.ts';
import { locale, t } from '../i18n/index.ts';
import { shareWeekImage } from '../lib/week-image.ts';
import { errorMessage } from '../lib/api.ts';
import { Button, Card, Stat } from './ui.tsx';

export function WeekReviewCard({ review }: { review: WeekReview }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const empty = review.answers === 0 && review.minutes === 0 && review.newWords === 0;
  const max = Math.max(10, ...review.days.map((d) => d.minutes));
  const share = async (): Promise<void> => {
    setBusy(true);
    setNote(null);
    try {
      const how = await shareWeekImage(review);
      if (how === 'downloaded') setNote({ tone: 'ok', text: t('Das Bild wurde heruntergeladen.') });
    } catch (e) {
      setNote({ tone: 'err', text: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card data-testid="week-review">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">{t('Deine letzten 7 Tage')}</h2>
          <p className="text-sm text-forest-soft dark:text-night-muted">
            {review.topLesson ? t('Lektion der Woche: „{0}“', { 0: review.topLesson.title }) : t('Noch keine Lektion in dieser Woche geübt.')}
          </p>
        </div>
        <Button variant="secondary" size="sm" icon={LuShare2} onClick={() => void share()} disabled={busy || empty}>
          {busy ? t('Bild wird erstellt …') : t('Als Bild teilen')}
        </Button>
      </div>
      {empty ? (
        <p className="text-sm text-forest-soft dark:text-night-muted">{t('In den letzten 7 Tagen hast du noch nichts geübt. Nach deiner nächsten Sitzung erscheint hier dein Wochenrückblick.')}</p>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          <Stat label={t('Lernminuten')} value={review.minutes} hint={t('an {0} von 7 Tagen', { 0: review.activeDays })} />
          <Stat label={t('Neue Wörter')} value={review.newWords} />
          <Stat label={t('Antworten')} value={review.answers} hint={review.answers ? t('{0} % richtig', { 0: Math.round((100 * review.correct) / review.answers) }) : undefined} />
          <Stat label={t('Lernserie')} value={review.streak} hint={review.longestStreak === 1 ? t('längste: 1 Tag') : t('längste: {0} Tage', { 0: review.longestStreak })} />
        </div>
      )}
      <ol className="mt-5 grid grid-cols-7 items-end gap-2" aria-label={t('Lernminuten an den letzten 7 Tagen')}>
        {review.days.map((d) => (
          <li key={d.date} className="flex flex-col items-center gap-1">
            <span className="week-bar-track">
              <span className={d.active || d.minutes > 0 ? 'week-bar is-active' : 'week-bar'} style={{ height: `${d.active || d.minutes > 0 ? Math.max(18, (d.minutes / max) * 100) : 0}%` }} />
            </span>
            <span className="text-xs text-forest-soft dark:text-night-muted">{new Date(`${d.date}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short' })}</span>
            <span className="sr-only">{t('{0} Minuten', { 0: d.minutes })}</span>
          </li>
        ))}
      </ol>
      {note ? <p role="status" className={note.tone === 'ok' ? 'mt-3 text-sm text-success dark:text-success-bright' : 'mt-3 text-sm text-danger dark:text-danger-bright'}>{note.text}</p> : null}
    </Card>
  );
}
