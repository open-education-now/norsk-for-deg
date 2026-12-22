/**
 * Drag and drop for a vertical list (1.5.0, „Übersicht anpassen“). Pointer events, so mouse, finger and pen work the same;
 * the browser's own drag and drop does not exist on phones. With the mouse the whole row can be dragged, with the finger only
 * the handle (`data-drag-handle`, `touch-action: none`) – everywhere else the list still scrolls.
 * The order only changes on release; until then the rows are moved by CSS.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';

interface Row {
  top: number;
  height: number;
}

/** Where a row lands that was moved by `dy`: its front edge has to pass the middle of a neighbour (positions before dragging). */
export function dropIndex(rows: readonly Row[], from: number, dy: number): number {
  const top = rows[from]!.top + dy;
  const bottom = top + rows[from]!.height;
  let to = from;
  if (dy > 0) while (to + 1 < rows.length && bottom > rows[to + 1]!.top + rows[to + 1]!.height / 2) to++;
  else while (to > 0 && top < rows[to - 1]!.top + rows[to - 1]!.height / 2) to--;
  return to;
}

/** Movement in pixels before a press becomes a drag */
const THRESHOLD = 4;
/** Distance to the edge at which the list scrolls along */
const EDGE = 56;

interface Active {
  from: number;
  rows: Row[];
  startY: number;
  y: number;
  scroller: HTMLElement;
  startScroll: number;
  moving: boolean;
  frame: number;
}

export function useDragOrder(onDrop: (from: number, to: number) => void) {
  const active = useRef<Active | null>(null);
  const finished = useRef(0);
  const [drag, setDrag] = useState<{ from: number; to: number; dy: number; space: number } | null>(null);

  const place = (a: Active): { dy: number; to: number } => {
    const own = a.rows[a.from]!;
    const last = a.rows.at(-1)!;
    const wanted = a.y - a.startY + a.scroller.scrollTop - a.startScroll;
    const dy = Math.min(Math.max(wanted, a.rows[0]!.top - own.top), last.top + last.height - own.top - own.height);
    return { dy, to: dropIndex(a.rows, a.from, dy) };
  };

  const show = (a: Active): void => {
    const gap = a.rows.length > 1 ? a.rows[1]!.top - a.rows[0]!.top - a.rows[0]!.height : 0;
    setDrag({ from: a.from, ...place(a), space: a.rows[a.from]!.height + gap });
  };

  const stop = (): void => {
    if (active.current) cancelAnimationFrame(active.current.frame);
    active.current = null;
    setDrag(null);
  };

  /** Ends without changing anything. Returns whether something was being dragged. */
  const cancel = (): boolean => {
    const was = Boolean(active.current?.moving);
    stop();
    return was;
  };

  useEffect(() => {
    return () => {
      if (active.current) cancelAnimationFrame(active.current.frame);
    };
  }, []);

  const scrollAlong = (): void => {
    const a = active.current;
    if (!a) return;
    const box = a.scroller.getBoundingClientRect();
    const footer = a.scroller.querySelector('[data-drag-footer]')?.getBoundingClientRect().top ?? box.bottom;
    const up = box.top + EDGE - a.y;
    const down = a.y - (Math.min(footer, box.bottom) - EDGE);
    const step = up > 0 ? -Math.min(up, EDGE) / 5 : down > 0 ? Math.min(down, EDGE) / 5 : 0;
    if (step) {
      const before = a.scroller.scrollTop;
      a.scroller.scrollTop += step;
      if (a.scroller.scrollTop !== before) show(a);
    }
    a.frame = requestAnimationFrame(scrollAlong);
  };

  const row = (index: number) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLElement>): void => {
      const target = e.target as HTMLElement;
      if (active.current || !e.isPrimary || e.button !== 0 || target.closest('button')) return;
      if (e.pointerType !== 'mouse' && !target.closest('[data-drag-handle]')) return;
      const list = e.currentTarget.parentElement;
      const scroller = e.currentTarget.closest<HTMLElement>('[data-drag-scroller]');
      if (!list || !scroller) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const rows = [...list.children].map((c) => {
        const r = c.getBoundingClientRect();
        return { top: r.top, height: r.height };
      });
      active.current = { from: index, rows, startY: e.clientY, y: e.clientY, scroller, startScroll: scroller.scrollTop, moving: false, frame: 0 };
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>): void => {
      const a = active.current;
      if (!a) return;
      a.y = e.clientY;
      if (!a.moving) {
        if (Math.abs(a.y - a.startY) < THRESHOLD) return;
        a.moving = true;
        a.frame = requestAnimationFrame(scrollAlong);
      }
      show(a);
    },
    onPointerUp: (): void => {
      const a = active.current;
      if (!a) return;
      if (a.moving) {
        finished.current = Date.now();
        const { to } = place(a);
        if (to !== a.from) onDrop(a.from, to);
      }
      stop();
    },
    onPointerCancel: stop,
    onLostPointerCapture: stop,
  });

  const style = (index: number): CSSProperties | undefined => {
    if (!drag) return undefined;
    if (index === drag.from) return { transform: `translateY(${drag.dy}px)` };
    if (index > drag.from && index <= drag.to) return { transform: `translateY(${-drag.space}px)` };
    if (index < drag.from && index >= drag.to) return { transform: `translateY(${drag.space}px)` };
    return undefined;
  };

  return {
    row,
    style,
    cancel,
    dragged: drag?.from ?? null,
    /** position that a row has while dragging (for its number) */
    position: (index: number): number => {
      if (!drag) return index;
      if (index === drag.from) return drag.to;
      if (index > drag.from && index <= drag.to) return index - 1;
      if (index < drag.from && index >= drag.to) return index + 1;
      return index;
    },
    /** the click that some browsers send after releasing – must not close the dialog */
    justDropped: (): boolean => Date.now() - finished.current < 300,
  };
}
