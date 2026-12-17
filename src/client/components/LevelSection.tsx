/**
 * Collapsible level section (feedback 2026-12-06: „all topics at once feel overwhelming“).
 * By default only the current level is open; what the person opens or closes is remembered by the device
 * per page (localStorage). With a search/filter all sections with matches are opened (`forceOpen`).
 */
import { course } from '../../course/current.ts';
import { useState, type ReactNode } from 'react';
import { LuChevronDown } from 'react-icons/lu';
import { cx } from '../lib/format.ts';

const KEY = `${course().storage.prefix}.sections`;

function readStored(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? (JSON.parse(raw) as unknown) : null;
    return v && typeof v === 'object' ? (v as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function store(id: string, open: boolean): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readStored(), [id]: open }));
  } catch {
    /* private mode: only for this view */
  }
}

export function LevelSection({
  id,
  level,
  title,
  meta,
  defaultOpen,
  forceOpen,
  children,
}: {
  /** unique per page and level, e.g. „path.A1“ */
  id: string;
  level: string;
  title: ReactNode;
  /** to the right of the title, e.g. progress „3 / 8“ */
  meta?: ReactNode;
  defaultOpen: boolean;
  forceOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState<boolean>(() => readStored()[id] ?? defaultOpen);
  const shown = forceOpen || open;
  const toggle = (): void => {
    const next = !shown;
    setOpen(next);
    store(id, next);
  };
  const panelId = `sec-${id.replace(/[^a-z0-9]/gi, '-')}`;
  return (
    <section className="rounded-2xl border border-line bg-paper/60 dark:border-night-line dark:bg-night-card/40">
      <h2>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={shown}
          aria-controls={panelId}
          className="flex w-full flex-wrap items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-sage-soft/50 dark:hover:bg-night-line/50"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest font-display text-xs font-semibold text-snow dark:bg-sage dark:text-forest">{level}</span>
          <span className="min-w-0 flex-1 text-lg font-semibold">{title}</span>
          {meta ? <span className="flex flex-wrap items-center gap-2 text-sm text-forest-soft dark:text-night-muted">{meta}</span> : null}
          <LuChevronDown className={cx('h-5 w-5 shrink-0 text-forest-soft transition-transform motion-reduce:transition-none', shown && 'rotate-180')} aria-hidden />
        </button>
      </h2>
      {shown ? (
        <div id={panelId} className="px-4 pt-1 pb-4">
          {children}
        </div>
      ) : null}
    </section>
  );
}

/** Current level: the first level with something still open – otherwise the last one with content. */
export function currentLevel<T extends { level: string }>(levels: readonly string[], items: T[], isOpen: (item: T) => boolean): string | null {
  for (const lv of levels) if (items.some((i) => i.level === lv && isOpen(i))) return lv;
  const withItems = levels.filter((lv) => items.some((i) => i.level === lv));
  return withItems[withItems.length - 1] ?? null;
}
