/**
 * Start of the app: first the course (language to learn), then everything else. Nothing here may import modules that read
 * `course()` while loading – they come after `setCourse` by dynamic import.
 */
import { course, COURSE_KEY, isCourseId, setCourse } from '../course/current.ts';
import type { CourseId, UiLang } from '../course/types.ts';
import { playOpening } from './opening.ts';
import { UPDATE_READY_EVENT, watchFromStart } from './lib/app-update.ts';
import { keepFirstStepsLang } from './lib/first-steps.ts';
import { watchInstall } from './lib/install.ts';
import { COURSES_IN, isRestart, passOn, readPassedOn, setStartLang, startLang } from './lib/start-choice.ts';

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

/** Language shown on the start page – kept while the privacy notice is open. */
const START_LANG = 'fordeg.startLang';
const PRIVACY = '/datenschutz';
/** Language of this browser session (SESSION_LANG_KEY in i18n/index.ts, which needs a course). */
const SESSION_LANG = 'norsk.lang';

/** First start: the start page asks for the language spoken and the course (1.3.0). */
async function ask(root: HTMLElement): Promise<CourseId> {
  let last: string | null = null;
  try {
    last = window.sessionStorage.getItem(START_LANG);
  } catch {
    /* then the language of the device */
  }
  const lang = last === 'en' || last === 'no' || last === 'de' ? last : null;
  const { currentPath, navigate, onPathChange } = await import('./lib/router.tsx');
  if (currentPath() === PRIVACY) {
    // the privacy notice can be read before choosing; nothing is stored, and the way back leads to the start page
    onPathChange(() => {
      if (currentPath() === PRIVACY) return;
      passOn('page');
      window.location.reload();
    });
    return COURSES_IN[lang ?? 'en'][0]!;
  }
  const { askStart } = await import('./pages/Start.tsx');
  const privacy = (now: UiLang): void => {
    try {
      window.sessionStorage.setItem(START_LANG, now);
      window.sessionStorage.setItem(SESSION_LANG, now);
    } catch {
      /* the notice then starts in English */
    }
    navigate(PRIVACY);
    passOn('page');
    window.location.reload();
  };
  // 1.3.1: a new version arrived while the page is open – nothing can be lost here, so show it at once
  const renew = (): void => {
    passOn('page');
    window.location.reload();
  };
  window.addEventListener(UPDATE_READY_EVENT, renew);
  const choice = await askStart(root, lang, privacy);
  window.removeEventListener(UPDATE_READY_EVENT, renew);
  try {
    window.localStorage.setItem(COURSE_KEY, choice.id);
  } catch {
    /* then the question comes again next time */
  }
  setStartLang(choice.lang);
  keepFirstStepsLang(choice.lang);
  return choice.id;
}

async function start(): Promise<void> {
  if (document.documentElement.dataset.app === 'mobile' && 'serviceWorker' in navigator) watchFromStart();
  if (document.documentElement.dataset.app === 'mobile') watchInstall();
  const root = document.getElementById('root');
  if (!root) return;
  readPassedOn();
  if (!isRestart()) playOpening();
  const already = known();
  // 1.9.0: guide „first steps“ – at every opening until it is finished; not after a restart of the app itself or on the privacy notice
  if (!isRestart() && !window.location.href.includes(PRIVACY)) {
    const { showFirstSteps } = await import('./pages/FirstSteps.tsx');
    const lang = await showFirstSteps(root, already !== null);
    if (lang) {
      try {
        window.sessionStorage.setItem(START_LANG, lang);
      } catch {
        /* then the language of the device */
      }
    }
  }
  const id = already ?? (await ask(root));
  document.documentElement.dataset.course = id;
  setCourse(id === 'de' ? (await import('../course/german.ts')).german : (await import('../course/norwegian.ts')).norwegian);
  const spoken = startLang();
  if (spoken) {
    // the same as a choice on the language page (i18n/index.ts, markLangChosen)
    try {
      window.sessionStorage.setItem(SESSION_LANG, spoken);
      window.localStorage.setItem(`${course().storage.prefix}.langChosen`, '1');
      window.localStorage.setItem(`${course().storage.prefix}.defaultLang`, spoken);
    } catch {
      /* then the language page comes */
    }
  }
  if (document.documentElement.dataset.app === 'server') {
    // 1.1.0: the PC version passes requests on to the course this cookie names (src/server/front.ts) – set before the first request.
    // Only there: the phone app and the HTML file set no cookie (privacy notice, pages/Privacy.tsx).
    document.cookie = `vennskap_course=${id}; Path=/; Max-Age=31536000; SameSite=Lax`;
    await import('./main-server.tsx');
  } else await import('./main-local.tsx');
}

start().catch(() => {
  const root = document.getElementById('root');
  if (root) root.textContent = 'The app could not be loaded. Please check your connection and try again. · Appen kunne ikke lastes. Sjekk forbindelsen og prøv igjen. · Die App konnte nicht geladen werden. Prüfe deine Verbindung und versuche es noch einmal.';
});
