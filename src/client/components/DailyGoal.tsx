/** Daily goal and streak on the overview – exclusively from real learning data. */
import { LuCheck, LuFlame, LuTarget } from 'react-icons/lu';
import { cx } from '../lib/format.ts';
import { Link } from '../lib/router.tsx';
import { Card, ProgressBar } from './ui.tsx';
import { t } from '../i18n/index.ts';

export interface DailyProgress {
  goalMinutes: number;
  todayMinutes: number;
  goalReached: boolean;
  activeToday: boolean;
  streak: number;
  longestStreak: number;
  week: { date: string; minutes: number; active: boolean; goalReached: boolean }[];
}

const WEEKDAY = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

function dayLabel(date: string): string {
  return t(WEEKDAY[new Date(`${date}T12:00:00`).getDay()] ?? '');
}

export function DailyGoalCard({ daily }: { daily: DailyProgress }) {
  const { goalMinutes: goal, todayMinutes: today, streak } = daily;
  const rest = Math.max(0, goal - today);
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LuTarget className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden />
          <h2 className="font-semibold">{t("Tagesziel")}</h2>
        </div>
        <Link to="/einstellungen/lernen" className="tap-link px-2 text-xs text-forest-soft hover:underline dark:text-night-muted">{t("ändern")}</Link>
      </div>
      <p className="text-sm">
        <span className="font-display text-2xl font-semibold">{today}</span> / {goal}{t(" Min. heute")}{daily.goalReached ? (
          <span className="ml-2 inline-flex items-center gap-1 text-success dark:text-sage">
            <LuCheck className="h-4 w-4" aria-hidden />{t(" geschafft")}</span>
        ) : null}
      </p>
      <ProgressBar className="mt-2" value={Math.min(1, today / goal)} label={t(`Tagesziel: ${today} von ${goal} Minuten`)} />
      {!daily.goalReached ? (
        <p className="mt-2 text-xs text-forest-soft dark:text-night-muted">{!daily.activeToday && today === 0 ? t("Heute noch nicht geübt.") : t(`Noch ${rest} Min. bis zum Ziel.`)}</p>
      ) : null}

      <div className="mt-4 flex items-center gap-2 border-t border-line pt-4 dark:border-night-line">
        <LuFlame className={cx('h-5 w-5', streak > 0 ? 'text-sand-strong dark:text-sand' : 'text-forest-soft/50 dark:text-night-muted/50')} aria-hidden />
        <p className="text-sm">
          {streak === 0 ? (
            t("Noch keine Lernserie – jeder Tag mit Üben zählt.")
          ) : (
            <>
              <span className="font-semibold">
                {streak} {streak === 1 ? t('Tag') : t('Tage')}{t(" in Folge")}</span>
              {!daily.activeToday ? <span className="text-forest-soft dark:text-night-muted">{t(" · heute noch offen")}</span> : null}
            </>
          )}
        </p>
      </div>
      <ol className="mt-3 grid grid-cols-7 gap-1 text-center" aria-label={t("Die letzten 7 Tage")}>
        {daily.week.map((d, i) => (
          <li key={d.date} className="space-y-1">
            <span
              className={cx(
                'mx-auto block h-3 w-3 rounded-full',
                d.goalReached ? 'bg-fjord-strong dark:bg-sage' : d.active ? 'bg-sage ring-1 ring-fjord-strong dark:bg-fjord/40 dark:ring-sage' : 'border border-line dark:border-night-line',
              )}
              aria-hidden
            />
            <span className={cx('block text-xs', i === 6 ? 'font-semibold' : 'text-forest-soft dark:text-night-muted')}>{i === 6 ? t('heute') : dayLabel(d.date)}</span>
            <span className="sr-only">{d.goalReached ? t(`Ziel erreicht, ${d.minutes} Minuten`) : d.active ? t(`geübt, ${d.minutes} Minuten`) : t("nicht geübt")}</span>
          </li>
        ))}
      </ol>
      {daily.longestStreak > streak ? <p className="mt-3 text-xs text-forest-soft dark:text-night-muted">{t("Längste Serie bisher: ")}{daily.longestStreak}{t(" Tage")}</p> : null}
    </Card>
  );
}
