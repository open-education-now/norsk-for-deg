/**
 * Winter design (0.19.0): dates by the device clock – works offline, like the evening scene (lib/daytime.ts).
 * - Winter: 1 December to the end of February (snowfall, snow in the radio scene, seasonal greeting).
 * - Advent: from the 1st Advent Sunday – Advent candlestick (one more candle per Advent Sunday) and paper star.
 * - Advent calendar: doors 1–24 in December, until 6 January all doors can still be opened.
 * The design can be switched off per device (settings); „reduce motion“ stops all movement (CSS).
 */
import { useEffect, useState } from 'react';

const DAY = 86_400_000;
const dateOnly = (d: Date): number => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** 1 December to the end of February. */
export const isWinter = (d: Date = new Date()): boolean => d.getMonth() === 11 || d.getMonth() <= 1;

/** 4th Advent Sunday: the Sunday between 18 and 24 December. */
export function fourthAdvent(year: number): Date {
  const dec24 = new Date(year, 11, 24);
  return new Date(year, 11, 24 - dec24.getDay());
}

/** Lit Advent candles: 1 from the 1st Advent Sunday, 4 from the 4th until 26 December; otherwise 0. */
export function adventCandles(d: Date = new Date()): number {
  if (d.getMonth() < 10) return 0;
  const fourth = fourthAdvent(d.getFullYear()).getTime();
  const first = fourth - 21 * DAY;
  const today = dateOnly(d);
  if (today < first || today > new Date(d.getFullYear(), 11, 26).getTime()) return 0;
  return Math.min(4, 1 + Math.floor((today - first) / (7 * DAY)));
}

/** Paper star in the window: from the 1st Advent Sunday until 13 January („tjuendedag“, the end of Christmas). */
export function starSeason(d: Date = new Date()): boolean {
  if (d.getMonth() === 0) return d.getDate() <= 13;
  return adventCandles(d) > 0 || (d.getMonth() === 11 && d.getDate() > 26);
}

/** Advent calendar: highest door that may be opened (1–24), null outside 1 December – 6 January. */
export function calendarDay(d: Date = new Date()): number | null {
  if (d.getMonth() === 11) return Math.min(24, d.getDate());
  if (d.getMonth() === 0 && d.getDate() <= 6) return 24;
  return null;
}

export type SeasonalGreeting = 'God jul' | 'Godt nyttår' | 'God vinter';

/** Greeting on the overview: Christmas until 26 December, New Year until 6 January, then winter. */
export function seasonalGreeting(d: Date = new Date()): SeasonalGreeting | null {
  const m = d.getMonth();
  const day = d.getDate();
  if (m === 11) return day <= 26 ? 'God jul' : 'Godt nyttår';
  if (m === 0 && day <= 6) return 'Godt nyttår';
  if (m <= 1) return 'God vinter';
  return null;
}

/** Switch in the settings (per device): the winter design is on by default. */
const KEY = 'norsk.winterDesign';
const CHANGED = 'norsk:winter-design';

export function winterDesignEnabled(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setWinterDesign(on: boolean): void {
  try {
    window.localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // without storage the choice only lasts until reload
  }
  window.dispatchEvent(new Event(CHANGED));
}

export interface SeasonState {
  /** winter design active (season and switch) */
  winter: boolean;
  candles: number;
  star: boolean;
  calendarDay: number | null;
  greeting: SeasonalGreeting | null;
}

export function seasonState(d: Date = new Date(), enabled = winterDesignEnabled()): SeasonState {
  const candles = enabled ? adventCandles(d) : 0;
  return {
    winter: enabled && (isWinter(d) || candles > 0),
    candles,
    star: enabled && starSeason(d),
    calendarDay: enabled ? calendarDay(d) : null,
    greeting: enabled ? seasonalGreeting(d) : null,
  };
}

/** Current season state; checks every minute (new day while the app stays open) and after the switch changes. */
export function useSeason(): SeasonState {
  const [state, setState] = useState(() => seasonState());
  useEffect(() => {
    const update = (): void => setState(seasonState());
    const id = window.setInterval(update, 60_000);
    window.addEventListener(CHANGED, update);
    return () => {
      window.clearInterval(id);
      window.removeEventListener(CHANGED, update);
    };
  }, []);
  return state;
}
