/**
 * Keyboard focus of a layer that lies over the page (side menu on the phone, guide „Erste Schritte“): the focus moves into it,
 * Tab stays inside, and closing gives the focus back to the control that opened it.
 */
import { useEffect } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Tab at the edge of the layer: „first“/„last“ = the focus is moved there, null = the browser moves it (it stays inside anyway).
 * `before`/`after`: controls of the layer before/after the focused element; `inside`: the focus is in the layer.
 */
export function tabEdge(inside: boolean, before: number, after: number, backwards: boolean): 'first' | 'last' | null {
  if (!inside) return backwards ? 'last' : 'first';
  if (backwards) return before === 0 ? 'last' : null;
  return after === 0 ? 'first' : null;
}

const controls = (box: HTMLElement): HTMLElement[] => [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);

/**
 * `initial`: move the focus into the layer when it opens (to `[data-autofocus]`, otherwise to the first control) – false when the
 * layer places the focus itself.
 */
export function useFocusTrap(ref: { current: HTMLElement | null }, active: boolean, initial = true): void {
  useEffect(() => {
    const box = ref.current;
    if (!active || !box) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (initial && !box.contains(document.activeElement)) (box.querySelector<HTMLElement>('[data-autofocus]') ?? controls(box)[0])?.focus();
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'Tab') return;
      const items = controls(box);
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const now = document.activeElement;
      const inside = now !== null && box.contains(now);
      const before = inside ? items.filter((el) => el !== now && Boolean(el.compareDocumentPosition(now) & Node.DOCUMENT_POSITION_FOLLOWING)).length : 0;
      const after = inside ? items.filter((el) => el !== now && Boolean(el.compareDocumentPosition(now) & Node.DOCUMENT_POSITION_PRECEDING)).length : 0;
      const to = tabEdge(inside, before, after, e.shiftKey);
      if (!to) return;
      e.preventDefault();
      (to === 'first' ? items[0] : items[items.length - 1])?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      // the layer is gone: back to the control that opened it, unless the focus has already been put somewhere else
      const now = document.activeElement;
      if (opener?.isConnected && (!now || now === document.body || box.contains(now))) opener.focus({ preventScroll: true });
    };
  }, [ref, active, initial]);
}
