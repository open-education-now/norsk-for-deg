/**
 * Switch for the language of the explanations at the top right: „DE“, „EN“, „NO“. 1.6.0: letters instead of a flag – flags only stand for
 * the courses (CourseSwitch), before the German flag meant both.
 */
import { createContext, useContext, useId } from 'react';
import { LuGlobe } from 'react-icons/lu';
import { course } from '../../course/current.ts';
import { cx } from '../lib/format.ts';
import type { Lang } from '../i18n/index.ts';

export interface LangCtx {
  lang: Lang;
  setLang: (lang: Lang) => void;
}
export const LangContext = createContext<LangCtx>({ lang: 'de', setLang: () => undefined });
export const useLang = (): LangCtx => useContext(LangContext);

/** Flag of Germany (5 : 3). */
function FlagDe() {
  return (
    <svg viewBox="0 0 5 3" className="h-full w-full" aria-hidden>
      <rect width="5" height="1" y="0" fill="#000000" />
      <rect width="5" height="1" y="1" fill="#DD0000" />
      <rect width="5" height="1" y="2" fill="#FFCE00" />
    </svg>
  );
}

/** Flag of the United Kingdom (Union Jack, 2 : 1). */
function FlagGb() {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 60 30" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <clipPath id={`${id}s`}>
          <path d="M0,0 v30 h60 v-30 z" />
        </clipPath>
        <clipPath id={`${id}t`}>
          <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}s)`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}t)`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}

/** Flag of Norway (22 : 16). */
function FlagNo() {
  return (
    <svg viewBox="0 0 22 16" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="22" height="16" fill="#BA0C2F" />
      <path d="M6 0h4v16H6zM0 6h22v4H0z" fill="#FFFFFF" />
      <path d="M7 0h2v16H7zM0 7h22v2H0z" fill="#00205B" />
    </svg>
  );
}

export function FlagIcon({ lang, className }: { lang: Lang; className?: string }) {
  return <span className={cx('inline-block overflow-hidden rounded-[3px] ring-1 ring-black/15', className)}>{lang === 'en' ? <FlagGb /> : lang === 'no' ? <FlagNo /> : <FlagDe />}</span>;
}

const LABEL: Record<Lang, string> = { de: 'Sprache: Deutsch – zu {0} wechseln', en: 'Language: English – switch to {0}', no: 'Språk: norsk – bytt til {0}' };
const LABEL_OF: Record<Lang, Record<Lang, string>> = {
  de: { de: 'Deutsch', en: 'Englisch', no: 'Norwegisch' },
  en: { de: 'German', en: 'English', no: 'Norwegian' },
  no: { de: 'tysk', en: 'engelsk', no: 'norsk' },
};

export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, setLang } = useLang();
  const langs = course().uiLangs;
  const next: Lang = langs[(langs.indexOf(lang) + 1) % langs.length]!;
  const label = LABEL[lang].replace('{0}', LABEL_OF[lang][next]);
  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      className={cx('inline-flex items-center justify-center gap-1 rounded-lg p-1.5 text-sm font-semibold hover:bg-sage-soft focus-visible:outline-3 dark:hover:bg-night-line', className)}
      aria-label={label}
      title={label}
      data-testid="language-switch"
    >
      <LuGlobe className="h-[18px] w-[18px]" aria-hidden />
      <span aria-hidden>{lang.toUpperCase()}</span>
    </button>
  );
}
