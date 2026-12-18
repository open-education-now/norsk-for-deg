/** Minimal history router without dependencies. */
import { useEffect, useState, type MouseEvent as RMouseEvent, type ReactNode } from 'react';

const listeners = new Set<() => void>();

/**
 * As a local file (file://) and in the phone app (under /app/, 0.16.0) hash routes are used (#/pfad) –
 * so the app always stays on its own start page and works offline. Otherwise real paths.
 */
const hashMode = (): boolean => window.location.protocol === 'file:' || document.documentElement.dataset.app === 'mobile';
export const currentPath = (): string => (hashMode() ? window.location.hash.replace(/^#/, '') || '/' : window.location.pathname);
export const hrefFor = (to: string): string => (hashMode() ? `#${to}` : to);

/** How many steps you can go back within the app (for the back button, 0.15.6). */
let depth = 0;
if (typeof window !== 'undefined') window.addEventListener('popstate', () => (depth = Math.max(0, depth - 1)));

/** One page back – within the app via browser history, otherwise to the parent page. */
export function goBack(fallback: string): void {
  if (depth > 0) window.history.back();
  else navigate(fallback, { replace: true });
}

export function navigate(to: string, opts: { replace?: boolean } = {}): void {
  if (to === currentPath()) return;
  const target = hrefFor(to);
  if (opts.replace) window.history.replaceState(null, '', target);
  else {
    window.history.pushState(null, '', target);
    depth++;
  }
  listeners.forEach((l) => l());
  window.scrollTo({ top: 0 });
}

/** Calls back on every change of the page (also outside React, client/main.tsx). */
export function onPathChange(update: () => void): void {
  listeners.add(update);
  window.addEventListener('popstate', update);
  window.addEventListener('hashchange', update);
}

export function usePath(): string {
  const [path, setPath] = useState(currentPath());
  useEffect(() => {
    const update = (): void => setPath(currentPath());
    listeners.add(update);
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    return () => {
      listeners.delete(update);
      window.removeEventListener('popstate', update);
      window.removeEventListener('hashchange', update);
    };
  }, []);
  return path;
}

export function matchPath(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/').filter(Boolean);
  const a = path.split('/').filter(Boolean);
  if (p.length !== a.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < p.length; i++) {
    const seg = p[i] as string;
    if (seg.startsWith(':')) params[seg.slice(1)] = decodeURIComponent(a[i] as string);
    else if (seg !== a[i]) return null;
  }
  return params;
}

export function Link({ to, children, className, ariaCurrent, onClick }: { to: string; children: ReactNode; className?: string; ariaCurrent?: boolean; onClick?: () => void }) {
  return (
    <a
      href={hrefFor(to)}
      className={className}
      aria-current={ariaCurrent ? 'page' : undefined}
      onClick={(e: RMouseEvent<HTMLAnchorElement>) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        onClick?.();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}
