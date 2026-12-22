/**
 * Arrangeable overview (0.20.0): order and visibility of the overview cards, stored per device and account
 * (localStorage, like other display choices). Pure functions – tested in tests/unit/dashboard-layout.test.ts.
 */
import { course } from '../../course/current.ts';

export const DASHBOARD_CARDS = ['today', 'nextLesson', 'reviews', 'daily', 'calendar', 'radio', 'recommendation', 'progress', 'areas'] as const;
export type DashboardCardId = (typeof DASHBOARD_CARDS)[number];

export interface DashboardLayout {
  order: DashboardCardId[];
  hidden: DashboardCardId[];
}

/**
 * Default: what you act on first (learn today, next lesson, reviews, daily goal), then the extras. The skill bars are
 * also on the progress page and start hidden here – they can be shown again under „Übersicht anpassen“.
 */
export const DEFAULT_LAYOUT: DashboardLayout = { order: [...DASHBOARD_CARDS], hidden: ['areas'] };

/** „Heute lernen“ is the entry to learning and cannot be hidden (it can be moved). */
export const ALWAYS_VISIBLE: readonly DashboardCardId[] = ['today'];

const isCard = (x: unknown): x is DashboardCardId => typeof x === 'string' && (DASHBOARD_CARDS as readonly string[]).includes(x);

/**
 * Reads a stored layout and repairs it: unknown cards are dropped, duplicates removed, cards added in later versions
 * are inserted at their default position (after the card that precedes them by default).
 */
export function normalizeLayout(raw: unknown): DashboardLayout {
  const obj = raw && typeof raw === 'object' ? (raw as { order?: unknown; hidden?: unknown }) : {};
  const order: DashboardCardId[] = [];
  for (const x of Array.isArray(obj.order) ? obj.order : []) if (isCard(x) && !order.includes(x)) order.push(x);
  if (order.length === 0) return { order: [...DEFAULT_LAYOUT.order], hidden: [...DEFAULT_LAYOUT.hidden] };
  const known = new Set(order);
  for (const id of DASHBOARD_CARDS) {
    if (known.has(id)) continue;
    const i = DASHBOARD_CARDS.indexOf(id);
    const prev = DASHBOARD_CARDS.slice(0, i).reverse().find((p) => order.includes(p));
    order.splice(prev ? order.indexOf(prev) + 1 : 0, 0, id);
  }
  const hidden = (Array.isArray(obj.hidden) ? obj.hidden : DEFAULT_LAYOUT.hidden).filter((x: unknown): x is DashboardCardId => isCard(x) && !ALWAYS_VISIBLE.includes(x));
  return { order, hidden: [...new Set(hidden)] };
}

/** Moves a card one step up (-1) or down (+1) among the cards in `available` (cards that are shown at all now). */
export function moveCard(layout: DashboardLayout, id: DashboardCardId, dir: -1 | 1, available: readonly DashboardCardId[] = DASHBOARD_CARDS): DashboardLayout {
  const visible = layout.order.filter((x) => available.includes(x));
  const i = visible.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= visible.length) return layout;
  const other = visible[j]!;
  const order = [...layout.order];
  const a = order.indexOf(id);
  const b = order.indexOf(other);
  order[a] = other;
  order[b] = id;
  return { ...layout, order };
}

/** Moves a card to a position among the cards in `available` (drag and drop, 1.5.0); cards that are not shown now keep their place. */
export function moveCardTo(layout: DashboardLayout, id: DashboardCardId, to: number, available: readonly DashboardCardId[] = DASHBOARD_CARDS): DashboardLayout {
  const visible = layout.order.filter((x) => available.includes(x));
  if (!visible.includes(id) || visible[to] === undefined || visible[to] === id) return layout;
  const next = visible.filter((x) => x !== id);
  next.splice(to, 0, id);
  return { ...layout, order: layout.order.map((x) => (available.includes(x) ? next.shift()! : x)) };
}

export function setHidden(layout: DashboardLayout, id: DashboardCardId, hide: boolean): DashboardLayout {
  if (hide && ALWAYS_VISIBLE.includes(id)) return layout;
  const hidden = layout.hidden.filter((x) => x !== id);
  return { ...layout, hidden: hide ? [...hidden, id] : hidden };
}

/**
 * Two columns on wide screens: the cards keep their order and each goes into the column that is currently shorter
 * (estimated heights), so the page stays balanced and the first cards are at the top.
 */
export function splitColumns<T>(items: readonly T[], weight: (item: T) => number): [T[], T[]] {
  const cols: [T[], T[]] = [[], []];
  const h = [0, 0];
  for (const it of items) {
    const c = h[1]! < h[0]! ? 1 : 0;
    cols[c].push(it);
    h[c]! += weight(it);
  }
  return cols;
}

const key = (userId: string): string => `${course().storage.prefix}.uebersicht.${userId}`;

export function loadLayout(userId: string): DashboardLayout {
  try {
    const raw = window.localStorage.getItem(key(userId));
    return normalizeLayout(raw ? (JSON.parse(raw) as unknown) : null);
  } catch {
    return normalizeLayout(null);
  }
}

/** Has the person arranged the overview themselves? Then every chosen card is shown, even without data (0.29.0). */
export function hasOwnLayout(userId: string): boolean {
  try {
    return window.localStorage.getItem(key(userId)) !== null;
  } catch {
    return false;
  }
}

/**
 * 0.29.0: cards that have nothing to show yet. Before the first answer only „Heute lernen“ and the extras (calendar,
 * radio) are left; the review card waits for the first flashcards.
 */
export function emptyCards(d: { lessonsCompleted: number; attempts: number; cards: number }): DashboardCardId[] {
  if (d.lessonsCompleted === 0 && d.attempts === 0) return d.cards ? ['nextLesson', 'daily', 'recommendation', 'progress', 'areas'] : ['nextLesson', 'reviews', 'daily', 'recommendation', 'progress', 'areas'];
  return d.lessonsCompleted === 0 && d.cards === 0 ? ['reviews'] : [];
}

export function saveLayout(userId: string, layout: DashboardLayout | null): void {
  try {
    if (layout) window.localStorage.setItem(key(userId), JSON.stringify(layout));
    else window.localStorage.removeItem(key(userId));
  } catch {
    /* without storage the arrangement only lasts until reload */
  }
}
