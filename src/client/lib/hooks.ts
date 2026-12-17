import { course } from '../../course/current.ts';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ApiError, get } from './api.ts';
import { getLang, t } from '../i18n/index.ts';

export interface Resource<T> {
  data: T | null;
  error: ApiError | null;
  loading: boolean;
  reload: () => void;
  setData: (d: T) => void;
}

/** Loads an API resource with loading/error state and cancellation when leaving. */
export function useApi<T>(path: string | null): Resource<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(path !== null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (path === null) return;
    const ctrl = new AbortController();
    setLoading(true);
    setError(null);
    get<T>(path, ctrl.signal)
      .then((d) => {
        if (!ctrl.signal.aborted) setData(d);
      })
      .catch((e: unknown) => {
        if (!ctrl.signal.aborted) setError(e instanceof ApiError ? e : new ApiError(0, t('Unerwarteter Fehler'), 'unknown'));
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    return () => ctrl.abort();
  }, [path, tick]);
  const reload = useCallback(() => setTick((t: number) => t + 1), []);
  return { data, error, loading, reload, setData };
}

/** Measures the time spent on a step (for the study time). */
export function useStepTimer(key: string | number): () => number {
  const start = useRef(Date.now());
  useEffect(() => {
    start.current = Date.now();
  }, [key]);
  return () => Date.now() - start.current;
}

/** Wide screen (Tailwind „lg“). */
const WIDE = '(min-width: 1024px)';
export function useWideScreen(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(WIDE);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(WIDE).matches,
    () => true,
  );
}

export function useDocumentTitle(title: string): void {
  const lang = getLang();
  useEffect(() => {
    document.title = title ? `${t(title)} · ${course().product}` : course().product;
  }, [title, lang]);
}
