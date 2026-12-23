/**
 * Start page (1.3.0): what this app is, „I speak“ (language of the device preselected) and the courses explained in that language as
 * picture cards. One tap on a card starts. Shown before a course is known (client/main.tsx) – nothing here may call `course()`.
 */
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LuArrowLeft, LuArrowRight, LuSmartphone } from 'react-icons/lu';
import type { CourseId, UiLang } from '../../course/types.ts';
import { FjordScene } from '../components/FjordScene.tsx';
import { RhineScene } from '../components/RhineScene.tsx';
import { InstallGuide } from '../components/InstallGuide.tsx';
import { cx } from '../lib/format.ts';
import { installPossible } from '../lib/install.ts';
import { sceneTime, type SceneSeason } from '../lib/scene.ts';
import { adventCandles, isWinter } from '../lib/season.ts';
import { COURSES_IN, deviceLang, LESSONS } from '../lib/start-choice.ts';

const SPEAK: [UiLang, string][] = [['en', 'English'], ['no', 'Norsk'], ['de', 'Deutsch']];
const NAMES: Record<CourseId, string> = { de: 'Deutsch für Dich', no: 'Norsk for Deg' };
const htmlLang = (l: UiLang): string => (l === 'no' ? 'nb' : l);

interface Texts {
  what: string;
  speak: string;
  want: string;
  course: Record<CourseId, string>;
  lessons: (n: number) => string;
  start: string;
  later: string;
  /** people who speak this language but want to learn it better: the other course exists in English */
  other?: [string, string];
  privacy: string;
  /** guide „add to the home screen“ (1.9.0) and the way back */
  install: string;
  back: string;
}
const TEXTS: Record<UiLang, Texts> = {
  en: {
    what: 'Learn German or Norwegian. Free, no ads.',
    speak: 'I speak',
    want: 'I want to learn',
    course: { de: 'German', no: 'Norwegian' },
    lessons: (n) => `${n} lessons, with texts and exercises up to C1`,
    start: 'Start',
    later: 'You can switch at any time. Each course keeps its own progress.',
    privacy: 'Privacy',
    install: 'Add to home screen',
    back: 'Back',
  },
  no: {
    what: 'Lær tysk. Gratis og uten reklame.',
    speak: 'Jeg snakker',
    want: 'Jeg vil lære',
    course: { de: 'Tysk', no: 'Norsk' },
    lessons: (n) => `${n} leksjoner, med tekster og øvelser opp til C1`,
    start: 'Start',
    later: 'Du kan bytte språk og kurs når som helst.',
    other: ['Vil du heller lære norsk? Norskkurset finnes på engelsk og tysk.', 'Vis kursene på engelsk'],
    privacy: 'Personvern',
    install: 'Legg på hjemskjermen',
    back: 'Tilbake',
  },
  de: {
    what: 'Lerne Norwegisch. Kostenlos und ohne Werbung.',
    speak: 'Ich spreche',
    want: 'Ich möchte lernen',
    course: { de: 'Deutsch', no: 'Norwegisch' },
    lessons: (n) => `${n} Lektionen, mit Texten und Übungen bis C1`,
    start: 'Starten',
    later: 'Du kannst Sprache und Kurs jederzeit wechseln.',
    other: ['Du möchtest lieber Deutsch lernen? Den Deutschkurs gibt es auf Englisch und Norwegisch.', 'Kurse auf Englisch zeigen'],
    privacy: 'Datenschutz',
    install: 'Zum Home-Bildschirm',
    back: 'Zurück',
  },
};

/** Season of the pictures without a course (lib/scene.ts needs one for the end of Christmas). */
export function startSeason(d: Date = new Date()): SceneSeason {
  const m = d.getMonth();
  if (adventCandles(d) > 0 || (m === 11 && d.getDate() > 26) || (m === 0 && d.getDate() <= 6)) return 'christmas';
  return isWinter(d) ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'autumn';
}

/** App icon of „Vennskap“ (public/app-icons/icon.svg): fjord and castle by the same water. */
function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className}>
      <rect width="64" height="64" rx="15" fill="#24365C" />
      <g transform="translate(5.12 5.12) scale(0.84)">
        <path d="M2 44 L15 22 L22 33 L26 27 L38 44 Z" fill="#9DB6A6" />
        <path d="M12.2 26.7 L15 22 L17.8 26.5 L16.3 25.8 L15 27.2 L13.6 25.8 Z" fill="#FFFFFF" />
        <path d="M30 44 Q44 29 62 40 V44 Z" fill="#8FA6CE" />
        <path d="M40 35 V21 H42.2 V23.4 H44.4 V21 H46.6 V23.4 H48.8 V21 H51 V25 H53 V22 L56 15.5 L59 22 V38 Q49 32 40 35 Z" fill="#F4F0E6" />
        <path d="M52.4 22.6 L56 14.5 L59.6 22.6 Z" fill="#C9502F" />
        <path d="M43.5 33.8 V30.4 Q45.5 27.6 47.5 30.4 V33 Z" fill="#24365C" />
        <circle cx="31" cy="15" r="5" fill="#E5B84B" />
        <path d="M4 49 Q12 45.5 20 49 T36 49 T52 49 T62 48.4 M10 55 Q18 51.5 26 55 T42 55 T56 55" stroke="#F4F0E6" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}

export function StartPage({ first, onChoose, onPrivacy }: { first: UiLang; onChoose: (id: CourseId, lang: UiLang) => void; onPrivacy: (lang: UiLang) => void }) {
  const [lang, setLang] = useState(first);
  const [guide, setGuide] = useState(false);
  const x = TEXTS[lang];
  const courses = COURSES_IN[lang];
  const scene = { time: sceneTime(), season: startSeason() };
  useEffect(() => {
    document.documentElement.lang = htmlLang(lang);
  }, [lang]);
  if (guide) {
    return (
      <main className="mx-auto w-full max-w-lg space-y-4 px-5 py-6" data-testid="start-install">
        <button type="button" className="inline-flex min-h-11 items-center gap-2 font-medium" onClick={() => setGuide(false)}>
          <LuArrowLeft className="h-4 w-4" aria-hidden /> {x.back}
        </button>
        <h1 className="font-display text-2xl font-semibold">{x.install}</h1>
        <InstallGuide lang={lang} />
      </main>
    );
  }
  return (
    <main className="start-page mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center gap-3.5 px-5 py-4 sm:gap-7 sm:py-6" data-testid="start-page">
      <header className="flex items-center gap-4 sm:flex-col sm:text-center">
        <Mark className="h-14 w-14 shrink-0 sm:h-20 sm:w-20" />
        <div>
          <h1 className="font-display text-2xl font-semibold sm:text-4xl">
            Vennskap <span lang="en" className="block text-base font-normal text-forest-soft sm:inline sm:text-4xl dark:text-night-muted"><span className="hidden sm:inline">– </span>Learn together</span>
          </h1>
        </div>
      </header>
      <p className="font-medium sm:text-center sm:text-lg" data-testid="start-what">{x.what}</p>

      <div role="group" aria-labelledby="start-speak" className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 id="start-speak" className="mb-2 text-sm font-semibold sm:text-center">{x.speak}</h2>
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-sage p-1 dark:bg-night-line">
          {SPEAK.map(([l, name]) => (
            <button
              key={l}
              type="button"
              lang={htmlLang(l)}
              aria-pressed={l === lang}
              onClick={() => setLang(l)}
              className={cx('min-h-11 rounded-xl px-2 font-medium transition-colors', l === lang ? 'bg-paper shadow-soft dark:bg-night dark:text-night-text' : 'text-forest-soft hover:bg-sage-soft dark:text-night-muted dark:hover:bg-night-card')}
              data-testid={`start-lang-${l}`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div role="group" aria-labelledby="start-want">
        <h2 id="start-want" className="mb-2 text-sm font-semibold sm:text-center">{x.want}</h2>
        <ul className={cx('grid gap-3 sm:gap-4', courses.length > 1 ? 'sm:grid-cols-2' : 'sm:mx-auto sm:max-w-md')}>
          {courses.map((id) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => onChoose(id, lang)}
                className="start-card group block w-full overflow-hidden rounded-2xl border border-line-strong bg-paper text-left shadow-soft dark:border-night-line-strong dark:bg-night-card"
                data-testid={`choose-course-${id}`}
              >
                {id === 'de' ? <RhineScene {...scene} feast={null} narrow className={cx('w-full sm:h-44', courses.length > 1 ? 'h-24' : 'h-40')} /> : <FjordScene {...scene} narrow className={cx('w-full sm:h-44', courses.length > 1 ? 'h-24' : 'h-40')} />}
                <span className="flex items-center gap-3 px-4 py-2 sm:py-3">
                  <span className="min-w-0 flex-1">
                    <strong className="block font-display text-xl font-semibold sm:text-2xl">{x.course[id]}</strong>
                    <span lang={id === 'de' ? 'de' : 'nb'} className="block text-sm text-forest-soft dark:text-night-muted">{NAMES[id]}</span>
                    <span className="block text-sm text-forest-soft dark:text-night-muted">{x.lessons(LESSONS[id])}</span>
                  </span>
                  <span className={cx('inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold text-white', id === 'de' ? 'bg-[#34508F]' : 'bg-[#4A6858]')}>
                    {x.start} <LuArrowRight className="h-4 w-4" aria-hidden />
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* before the first lesson: on the iPhone the app on the home screen has its own, empty storage */}
      {installPossible() ? (
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line-strong px-4 text-sm font-medium dark:border-night-line-strong"
          onClick={() => {
            setGuide(true);
            window.scrollTo(0, 0);
          }}
          data-testid="start-install-open"
        >
          <LuSmartphone className="h-4 w-4" aria-hidden /> {x.install}
        </button>
      ) : null}

      <footer className="space-y-2 text-sm text-forest-soft sm:text-center dark:text-night-muted">
        {x.other ? (
          <p>
            {x.other[0]}{' '}
            <button type="button" className="font-medium underline underline-offset-2" onClick={() => setLang('en')} data-testid="start-other">{x.other[1]}</button>
          </p>
        ) : null}
        <p>
          {x.later}{' '}
          <button type="button" className="underline underline-offset-2" onClick={() => onPrivacy(lang)}>{x.privacy}</button>
        </p>
      </footer>
    </main>
  );
}

/** Shows the page and waits for the choice. */
export function askStart(root: HTMLElement, last: UiLang | null, onPrivacy: (lang: UiLang) => void): Promise<{ id: CourseId; lang: UiLang }> {
  document.title = 'Vennskap – Learn together';
  if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) document.documentElement.classList.add('dark');
  const box = document.createElement('div');
  root.append(box);
  const page = createRoot(box);
  return new Promise((resolve) => {
    page.render(
      <StartPage
        first={last ?? deviceLang(navigator.languages?.length ? navigator.languages : [navigator.language])}
        onPrivacy={onPrivacy}
        onChoose={(id, lang) => {
          page.unmount();
          box.remove();
          resolve({ id, lang });
        }}
      />,
    );
  });
}
