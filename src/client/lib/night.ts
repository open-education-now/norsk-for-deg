/** Evening by the device clock – without React, so that the opening (opening.ts) can start before the app is loaded. */

/** Evening/night from 19:00 to 7:00 (device time). */
export const NIGHT_FROM = 19;
export const NIGHT_UNTIL = 7;

export const isNightTime = (d: Date = new Date()): boolean => d.getHours() >= NIGHT_FROM || d.getHours() < NIGHT_UNTIL;
