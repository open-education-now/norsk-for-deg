/**
 * Time of day by the device clock – the common trigger for the evening look: the splash animation runs on a dark
 * background and the radio scene shows the evening kitchen with northern lights (0.17.2).
 * Independent of the light/dark colour scheme of the app.
 */
import { useEffect, useState } from 'react';

/** Evening/night from 19:00 to 7:00 (device time). */
export const NIGHT_FROM = 19;
export const NIGHT_UNTIL = 7;

export const isNightTime = (d: Date = new Date()): boolean => d.getHours() >= NIGHT_FROM || d.getHours() < NIGHT_UNTIL;

/** Like isNightTime, but switches by itself at 19:00/7:00 while the page stays open (checked every minute). */
export function useNightTime(): boolean {
  const [night, setNight] = useState(() => isNightTime());
  useEffect(() => {
    const id = window.setInterval(() => setNight(isNightTime()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return night;
}
