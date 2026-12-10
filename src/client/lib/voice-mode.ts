/**
 * Voice mode in the AI tutor: answers are read aloud automatically. Only if the user
 * explicitly switches it on (UX-04: audio never unasked). Remembered in the browser.
 */
const KEY = 'norsk.voiceMode';

export function voiceMode(): boolean {
  try {
    return window.localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

export function setVoiceMode(on: boolean): void {
  try {
    if (on) window.localStorage.setItem(KEY, 'on');
    else window.localStorage.removeItem(KEY);
  } catch {
    // without storage the setting only lasts until reload
  }
}
