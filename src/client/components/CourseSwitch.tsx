/**
 * The language being learned: Norwegian („Norsk for Deg“) or German („Deutsch für Dich“). Both courses live in one app; each
 * keeps its own progress. Switching stores the choice and starts the app again (course/current.ts).
 */
import { LuArrowLeftRight, LuCheck } from 'react-icons/lu';
import { course, COURSE_KEY } from '../../course/current.ts';
import type { CourseId, UiLang } from '../../course/types.ts';
import { t } from '../i18n/index.ts';
import { cx } from '../lib/format.ts';
import { passOn } from '../lib/start-choice.ts';
import { FlagIcon } from './LanguageSwitch.tsx';
import { Group } from './settings/common.tsx';

export const COURSES: { id: CourseId; name: string; hint: string }[] = [
  { id: 'de', name: 'Deutsch für Dich', hint: 'Deutsch lernen' },
  { id: 'no', name: 'Norsk for Deg', hint: 'Norwegisch lernen' },
];

/** lang: also chosen already (start page); otherwise only the language is asked after the restart. */
export function switchCourse(id: CourseId, lang?: UiLang): void {
  passOn(lang ?? 'course');
  try {
    window.localStorage.setItem(COURSE_KEY, id);
  } catch {
    /* without storage the address decides */
  }
  const url = new URL(window.location.href);
  url.searchParams.delete('kurs');
  // without storage (private mode) the address carries the choice
  let stored = false;
  try {
    stored = window.localStorage.getItem(COURSE_KEY) === id;
  } catch {
    /* see above */
  }
  if (!stored) url.searchParams.set('kurs', id);
  url.hash = '';
  if (url.href === window.location.href) window.location.reload();
  else {
    window.history.replaceState(null, '', url);
    window.location.reload();
  }
}

/** Small button in the menu: to the other course. */
export function CourseSwitch({ className }: { className?: string }) {
  const other = COURSES.find((c) => c.id !== course().id)!;
  return (
    <button type="button" onClick={() => switchCourse(other.id)} className={cx('flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-forest-soft hover:bg-sage-soft hover:text-forest dark:text-night-muted dark:hover:bg-night-line dark:hover:text-night-text', className)} data-testid="course-switch">
      <FlagIcon lang={other.id} className="h-[14px] w-[21px] shrink-0" />
      <span className="min-w-0 flex-1">{t('Zu „{0}“', { 0: other.name })}</span>
      <LuArrowLeftRight className="h-4 w-4 shrink-0" aria-hidden />
    </button>
  );
}

/** Settings: choose the course. */
export function CourseGroup() {
  const now = course().id;
  return (
    <Group title={t('Lernsprache')} hint={t('Jeder Kurs hat seinen eigenen Lernstand. Beim Wechseln geht nichts verloren.')}>
      <div className="grid gap-3 sm:grid-cols-2">
        {COURSES.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={c.id === now}
            onClick={() => (c.id === now ? undefined : switchCourse(c.id))}
            className={cx('flex min-h-16 items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors', c.id === now ? 'border-fjord-strong bg-sage dark:border-sage dark:bg-fjord/30' : 'border-line-strong hover:bg-sage-soft dark:border-night-line-strong dark:hover:bg-night-line')}
            data-testid={`course-${c.id}`}
          >
            <FlagIcon lang={c.id} className="h-6 w-9 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{c.name}</span>
              <span className="block text-xs text-forest-soft dark:text-night-muted">{t(c.hint)}</span>
            </span>
            {c.id === now ? <LuCheck className="h-5 w-5 shrink-0" aria-hidden /> : null}
          </button>
        ))}
      </div>
    </Group>
  );
}
