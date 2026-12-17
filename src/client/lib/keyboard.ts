/**
 * Is the on-screen keyboard open? (0.32.1) Browsers do not say so directly: the visible part of the page becomes clearly
 * smaller while a text field has the focus. Zooming in with two fingers also shrinks it, therefore the scale is included.
 */
import { useEffect, useState } from 'react';

const MIN_KEYBOARD = 150;

export function keyboardOpen(view: { height: number; scale: number }, windowHeight: number, inTextField: boolean): boolean {
  return inTextField && windowHeight - view.height * view.scale > MIN_KEYBOARD;
}

export function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const update = (): void => setOpen(keyboardOpen(view, window.innerHeight, Boolean(document.activeElement?.matches('input, textarea, [contenteditable]'))));
    view.addEventListener('resize', update);
    return () => view.removeEventListener('resize', update);
  }, []);
  return open;
}
