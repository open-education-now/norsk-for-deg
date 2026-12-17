/**
 * Filters in the error journal (0.14.3): topic, error type, source, period and search text.
 * The status (open/resolved/dismissed/all) is already passed to the server when loading.
 * Pure functions – apply to the server and HTML versions alike.
 */
import { course } from '../../course/current.ts';
import { ERROR_GROUPS } from './format.ts';

export type ErrorStatusFilter = 'open' | 'resolved' | 'dismissed' | 'all';
export type ErrorSourceFilter = '' | 'exercise' | 'tutor' | 'writing';
export type ErrorPeriodFilter = 'all' | '7' | '30' | '90';

export interface ErrorFilter {
  group: string;
  category: string;
  source: ErrorSourceFilter;
  period: ErrorPeriodFilter;
  query: string;
}

export const EMPTY_ERROR_FILTER: ErrorFilter = { group: '', category: '', source: '', period: 'all', query: '' };

export function isFilterActive(f: ErrorFilter): boolean {
  return f.group !== '' || f.category !== '' || f.source !== '' || f.period !== 'all' || f.query.trim() !== '';
}

const groupOf = (category: string): string => ERROR_GROUPS.find((g) => g.categories.includes(category))?.label ?? 'Sonstiges';

/** Case-insensitive comparison; æ/ø/å stay letters of their own. */
const norm = (s: string | null | undefined): string => (s ?? '').toLocaleLowerCase(course().tag).normalize('NFC');

export function filterErrors<T extends { category: string; source: string; createdAt: string; original: string | null; correction: string | null; explanation: string | null; instruction?: string | null }>(
  items: T[],
  f: ErrorFilter,
  now: Date = new Date(),
): T[] {
  const q = norm(f.query.trim());
  const since = f.period === 'all' ? null : now.getTime() - Number(f.period) * 86_400_000;
  return items.filter((e) => {
    if (f.category && e.category !== f.category) return false;
    if (!f.category && f.group && groupOf(e.category) !== f.group) return false;
    if (f.source && e.source !== f.source) return false;
    if (since !== null && new Date(e.createdAt).getTime() < since) return false;
    if (q && ![e.original, e.correction, e.explanation, e.instruction].some((x) => norm(x).includes(q))) return false;
    return true;
  });
}

/** Error types of a topic group (for the second selection). */
export function categoriesOf(group: string): string[] {
  return ERROR_GROUPS.find((g) => g.label === group)?.categories ?? ERROR_GROUPS.flatMap((g) => g.categories);
}
