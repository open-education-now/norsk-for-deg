/**
 * Start of the app: first the course (language to learn), then everything else. Nothing here may import modules that read
 * `course()` while loading – they come after `setCourse` by dynamic import.
 */
import { COURSE_KEY, isCourseId, setCourse } from '../course/current.ts';
import type { CourseId } from '../course/types.ts';
import { chooseCourse } from './course-choice.ts';
import { watchFromStart } from './lib/app-update.ts';

const read = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

/** Address (?kurs=de) → stored choice → people who already learn Norwegian with the earlier app. */
function known(): CourseId | null {
  const fromUrl = new URL(window.location.href).searchParams.get('kurs');
  if (isCourseId(fromUrl)) {
    try {
      window.localStorage.setItem(COURSE_KEY, fromUrl);
    } catch {
      /* the address is enough */
    }
    return fromUrl;
  }
  const stored = read(COURSE_KEY);
  if (isCourseId(stored)) return stored;
  return read('norsk.langChosen') === '1' || read('norsk.defaultLang') ? 'no' : null;
}

async function start(): Promise<void> {
  if (document.documentElement.dataset.app === 'mobile' && 'serviceWorker' in navigator) watchFromStart();
  const root = document.getElementById('root');
  if (!root) return;
  const id = known() ?? (await chooseCourse(root));
  document.documentElement.dataset.course = id;
  setCourse(id === 'de' ? (await import('../course/german.ts')).german : (await import('../course/norwegian.ts')).norwegian);
  // 1.1.0: the PC version passes requests on to the course this cookie names (src/server/front.ts) – set before the first request
  document.cookie = `vennskap_course=${id}; Path=/; Max-Age=31536000; SameSite=Lax`;
  if (document.documentElement.dataset.app === 'server') await import('./main-server.tsx');
  else await import('./main-local.tsx');
}

start().catch(() => {
  const root = document.getElementById('root');
  if (root) root.textContent = 'The app could not be loaded. Please check your connection and try again. · Appen kunne ikke lastes. Sjekk forbindelsen og prøv igjen. · Die App konnte nicht geladen werden. Prüfe deine Verbindung und versuche es noch einmal.';
});
