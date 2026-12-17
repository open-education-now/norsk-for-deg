/**
 * Norwegian Advent calendar on the overview (0.19.0): 24 doors, one opens per day (device date, also offline).
 * Each door: word with read-aloud, meaning, example sentence and culture fact; the word can be added to the own
 * vocabulary (POST /api/vocabulary, works in all versions). Opened doors are remembered on the device.
 * 0.19.1: the calendar can be folded to a slim bar and an open door can be closed (remembered per device).
 */
import { course } from '../../course/current.ts';
import { useState } from 'react';
import { LuBookmarkPlus, LuCheck, LuChevronDown, LuGift, LuLock, LuX } from 'react-icons/lu';
import type { CalendarDoor } from '../../content/julekalender.ts';
import { errorMessage, post } from '../lib/api.ts';
import { cx } from '../lib/format.ts';
import { localizeContent } from '../i18n/content.ts';
import { t } from '../i18n/index.ts';
import { RichText } from './RichText.tsx';
import { Button, Card, No, SpeakButton } from './ui.tsx';

const storeKey = (year: number): string => `${course().storage.prefix}.julekalender.${year}`;
const hiddenKey = (year: number): string => `${course().storage.prefix}.julekalender.${year}.zu`;

/** Calendar folded on this device (0.20.0: used to balance the overview columns). */
export function calendarFolded(now = new Date()): boolean {
  const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  try {
    return window.localStorage.getItem(hiddenKey(year)) === '1';
  } catch {
    return false;
  }
}

function store(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* without storage the choice only lasts until reload */
  }
}

function loadOpened(year: number): number[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(storeKey(year)) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x): x is number => typeof x === 'number') : [];
  } catch {
    return [];
  }
}

export function AdventCalendar({ day, now = new Date() }: { /** highest door that may be opened */ day: number; now?: Date }) {
  // the calendar of the current Advent season: in January still the one of the previous year
  const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  const [opened, setOpened] = useState<number[]>(() => loadOpened(year));
  const [selected, setSelected] = useState<number | null>(null);
  const [folded, setFolded] = useState(() => {
    try {
      return window.localStorage.getItem(hiddenKey(year)) === '1';
    } catch {
      return false;
    }
  });
  const fold = (on: boolean): void => {
    setFolded(on);
    setSelected(null);
    store(hiddenKey(year), on ? '1' : null);
  };
  const open = (d: number): void => {
    setSelected(d);
    if (!opened.includes(d)) {
      const next = [...opened, d];
      setOpened(next);
      store(storeKey(year), JSON.stringify(next));
    }
  };
  const door = selected ? course().calendar.find((x) => x.day === selected) : null;
  if (folded) {
    const waiting = !opened.includes(day);
    return (
      <Card data-testid="advent-calendar" data-folded="true">
        <div className="flex items-center gap-2">
          <LuGift className="h-5 w-5 shrink-0 text-fjord-strong dark:text-sage" aria-hidden />
          <h2 className="min-w-0 flex-1 font-semibold">
            <span lang={course().tag}>{course().id === 'de' ? 'Adventskalender' : 'Norsk julekalender'}</span>
            {waiting ? <span className="block text-sm font-normal text-forest-soft dark:text-night-muted">{t('Türchen {0} wartet auf dich.', { 0: day })}</span> : null}
          </h2>
          <Button size="sm" variant="ghost" icon={LuChevronDown} onClick={() => fold(false)}>
            {t('Anzeigen')}
          </Button>
        </div>
      </Card>
    );
  }
  return (
    <Card data-testid="advent-calendar" className="snowcap">
      <div className="mb-1 flex items-center gap-2">
        <LuGift className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden />
        <h2 className="flex-1 font-semibold">
          <span lang={course().tag}>{course().id === 'de' ? 'Adventskalender' : 'Norsk julekalender'}</span>
        </h2>
        <button
          type="button"
          onClick={() => fold(true)}
          aria-label={t('Adventskalender einklappen')}
          title={t('Adventskalender einklappen')}
          className="-mr-1 rounded-lg p-1.5 text-forest-soft hover:bg-sage-soft hover:text-forest focus-visible:outline-3 dark:text-night-muted dark:hover:bg-night-line dark:hover:text-night-text"
        >
          <LuX className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <p className="mb-4 text-sm text-forest-soft dark:text-night-muted">{t('Jeden Tag im Dezember ein Wort rund um Weihnachten und Winter in Norwegen.')}</p>
      <ol className="grid grid-cols-6 gap-1.5 sm:gap-2" aria-label={t('Türchen des Adventskalenders')}>
        {course().calendar.map((d) => {
          const locked = d.day > day;
          const isOpen = opened.includes(d.day);
          const today = d.day === day && !isOpen;
          return (
            <li key={d.day}>
              <button
                type="button"
                disabled={locked}
                onClick={() => open(d.day)}
                aria-pressed={selected === d.day}
                aria-label={locked ? t('Türchen {0} – noch geschlossen', { 0: d.day }) : isOpen ? t('Türchen {0}: {1}', { 0: d.day, 1: d.word }) : t('Türchen {0} öffnen', { 0: d.day })}
                className={cx(
                  'flex aspect-square w-full flex-col items-center justify-center rounded-lg border text-sm font-semibold transition-colors focus-visible:outline-3',
                  locked && 'cursor-not-allowed border-line text-forest-soft/60 dark:border-night-line dark:text-night-muted/60',
                  !locked && isOpen && 'border-sage bg-sage-soft text-forest dark:border-night-line-strong dark:bg-night-line dark:text-night-text',
                  !locked && !isOpen && 'door-new border-sand-strong bg-sand-soft text-sand-strong hover:bg-sand/30 dark:border-sand dark:bg-sand/15 dark:text-sand',
                  today && 'ring-2 ring-fjord-strong ring-offset-1 dark:ring-sage dark:ring-offset-night-card',
                  selected === d.day && 'ring-2 ring-forest dark:ring-night-text',
                )}
              >
                <span>{d.day}</span>
                {locked ? <LuLock className="h-3 w-3" aria-hidden /> : isOpen ? <LuCheck className="h-3 w-3" aria-hidden /> : null}
              </button>
            </li>
          );
        })}
      </ol>
      {door ? <DoorContent key={door.day} door={door} onClose={() => setSelected(null)} /> : <p className="mt-3 text-xs text-forest-soft dark:text-night-muted">{t('Tippe auf ein Türchen, um es zu öffnen.')}</p>}
    </Card>
  );
}

function DoorContent({ door, onClose }: { door: CalendarDoor; onClose: () => void }) {
  const d = localizeContent(door);
  const [state, setState] = useState<'' | 'saving' | 'saved' | 'error'>('');
  const [error, setError] = useState('');
  const save = async (): Promise<void> => {
    setState('saving');
    try {
      const body = { lemma: door.word, pos: door.pos, gender: door.gender, meaningDe: door.meaning, example: { no: door.example[0], de: door.example[1] }, note: course().id === 'de' ? 'Adventskalender' : 'Norsk julekalender' };
      const r = await post<{ status: string }>('/api/vocabulary', body);
      // a word with the same spelling but another meaning: save it anyway (the calendar meaning is the intended one)
      if (r.status === 'possible_duplicate') await post('/api/vocabulary', { ...body, force: true });
      setState('saved');
    } catch (e) {
      setError(errorMessage(e));
      setState('error');
    }
  };
  return (
    <div className="mt-4 space-y-3 rounded-xl bg-sage-soft p-4 dark:bg-night-line" data-testid="advent-door">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-fjord-strong uppercase dark:text-sage">{t('{0}. Dezember', { 0: door.day })}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('Türchen schließen')}
          title={t('Türchen schließen')}
          className="-mt-1 -mr-1 rounded-lg p-1 text-forest-soft hover:bg-white/60 hover:text-forest focus-visible:outline-3 dark:text-night-muted dark:hover:bg-night-card dark:hover:text-night-text"
        >
          <LuX className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="flex items-center gap-2">
        <SpeakButton text={door.word} />
        <No className="text-xl font-semibold">{door.word}</No>
        <span className="text-sm text-forest-soft dark:text-night-muted">– {d.meaning}</span>
      </div>
      <div className="flex items-start gap-2 text-sm">
        <SpeakButton text={door.example[0]} />
        <p>
          <No className="font-medium">{door.example[0]}</No>
          <span className="block text-forest-soft dark:text-night-muted">{d.example[1]}</span>
        </p>
      </div>
      <p className="text-sm">
        <RichText text={d.fact} />
      </p>
      {state === 'saved' ? (
        <p className="flex items-center gap-1 text-sm text-success">
          <LuCheck className="h-4 w-4" aria-hidden /> {t('Im Wortschatz gespeichert.')}
        </p>
      ) : (
        <Button size="sm" variant="secondary" icon={LuBookmarkPlus} loading={state === 'saving'} onClick={() => void save()}>
          {t('In meinen Wortschatz')}
        </Button>
      )}
      {state === 'error' ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
