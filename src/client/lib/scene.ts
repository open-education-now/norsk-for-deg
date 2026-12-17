/**
 * Time of day and season for the landscape (components/FjordScene.tsx), by the device clock (0.31.0).
 * „Christmas“ is the star season of lib/season.ts: from the 1st Advent Sunday until 13 January („tjuendedag“).
 */
import { useEffect, useState } from 'react';
import { course } from '../../course/current.ts';
import { germanFeast, isWinter, starSeason, useSeason, winterDesignEnabled, type Feast } from './season.ts';

export type SceneTime = 'morning' | 'day' | 'evening' | 'night';
export type SceneSeason = 'spring' | 'summer' | 'autumn' | 'winter' | 'christmas';

export function sceneTime(d: Date = new Date()): SceneTime {
  const h = d.getHours();
  // in winter it gets dark early – as in Norway
  const winter = isWinter(d);
  if (h < (winter ? 8 : 6) || h >= (winter ? 18 : 22)) return 'night';
  if (h < (winter ? 10 : 9)) return 'morning';
  return h >= (winter ? 15 : 18) ? 'evening' : 'day';
}

export function sceneSeason(d: Date = new Date(), winterDesign = winterDesignEnabled()): SceneSeason {
  if (winterDesign && starSeason(d)) return 'christmas';
  const m = d.getMonth();
  // without the winter design: a quiet autumn/spring landscape instead of snow
  if (isWinter(d)) return winterDesign ? 'winter' : m === 11 ? 'autumn' : 'spring';
  return m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'autumn';
}

export interface Scene {
  time: SceneTime;
  season: SceneSeason;
  /** feast of the year in the German landscape */
  feast: Feast | null;
}

/** Current scene; looks again every minute and after the winter switch. */
export function useScene(): Scene {
  useSeason(); // re-renders when the winter design is switched
  const [time, setTime] = useState(sceneTime);
  useEffect(() => {
    const id = window.setInterval(() => setTime(sceneTime()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return { time, season: sceneSeason(), feast: course().id === 'de' && winterDesignEnabled() ? germanFeast() : null };
}
