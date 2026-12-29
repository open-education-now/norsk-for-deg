/**
 * Winter design (0.19.0): dates by the device clock – works offline, like the evening scene (lib/daytime.ts).
 * - Winter: 1 December to the end of February (snowfall, snow in the radio scene, seasonal greeting).
 * - Advent: from the 1st Advent Sunday – Advent candlestick (one more candle per Advent Sunday) and paper star.
 * - Advent calendar: doors 1–24 in December, until 6 January all doors can still be opened.
 * The design can be switched off per device (settings); „reduce motion“ stops all movement (CSS).
 */
import { useEffect, useState } from 'react';
import { course } from '../../course/current.ts';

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
  if (d.getMonth() === 0) return d.getDate() <= (course().id === 'de' ? 6 : 13); // Epiphany in Germany, „tjuendedag“ in Norway
  return adventCandles(d) > 0 || (d.getMonth() === 11 && d.getDate() > 26);
}

/** Advent calendar: highest door that may be opened (1–24), null outside 1 December – 6 January. */
export function calendarDay(d: Date = new Date()): number | null {
  if (d.getMonth() === 11) return Math.min(24, d.getDate());
  if (d.getMonth() === 0 && d.getDate() <= 6) return 24;
  return null;
}

export type SeasonalGreeting = string;

/** Easter Sunday (Gregorian calendar). */
export function easter(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

/** Feasts of the German year besides Christmas (landscape and greeting). */
export type Feast = 'carnival' | 'easter' | 'harvest' | 'lanterns';
export function germanFeast(d: Date = new Date()): Feast | null {
  const days = Math.round((dateOnly(d) - easter(d.getFullYear()).getTime()) / DAY);
  if (days >= -55 && days <= -47) return 'carnival'; // up to Shrove Tuesday
  if (days >= -14 && days <= 1) return 'easter'; // until Easter Monday
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  if (md >= 918 && md <= 1007) return 'harvest';
  if (md >= 1105 && md <= 1112) return 'lanterns';
  return null;
}
const FEAST_GREETING: Record<Feast, string> = { carnival: 'Helau und Alaaf', easter: 'Frohe Ostern', harvest: 'Schöne Herbsttage', lanterns: 'Laterne, Laterne' };

/** Greeting on the overview: Christmas until 26 December, New Year until 6 January, then winter. */
export function seasonalGreeting(d: Date = new Date()): SeasonalGreeting | null {
  const m = d.getMonth();
  const day = d.getDate();
  if (course().id === 'de') {
    const feast = germanFeast(d);
    if (feast) return FEAST_GREETING[feast];
    if (m === 11) return day <= 23 ? 'Schöne Adventszeit' : day <= 26 ? 'Frohe Weihnachten' : 'Guten Rutsch';
    return m === 0 && day <= 6 ? 'Frohes neues Jahr' : null;
  }
  if (m === 11) return day <= 26 ? 'God jul' : 'Godt nytt år';
  if (m === 0 && day <= 6) return 'Godt nytt år';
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
