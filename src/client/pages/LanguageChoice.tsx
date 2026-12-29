/**
 * Language choice on the first start of a device (0.17.0): after the splash animation, before the sign-in
 * (HTML version/phone app: before the welcome flow). The choice becomes the default of this device and of a newly
 * created account; it can be changed at any time with the flag at the top right or in the settings.
 * Both labels are shown in their own language – the page has to be understandable before a language is chosen.
 */
import { PrivacyLink } from './Privacy.tsx';
import { useEffect } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { course } from '../../course/current.ts';
import { CourseSwitch } from '../components/CourseSwitch.tsx';
import { BrandMark } from '../components/BrandMark.tsx';
import type { Lang } from '../i18n/index.ts';

/** Every language in its own words, with what is being learned. */
const LABELS: Record<Lang, { label: string; hint: Record<'no' | 'de', string> }> = {
  en: { label: 'English', hint: { no: 'Learn Norwegian in English', de: 'Learn German in English' } },
  de: { label: 'Deutsch', hint: { no: 'Norwegisch lernen auf Deutsch', de: '' } },
  no: { label: 'Norsk', hint: { no: '', de: 'Lær tysk på norsk' } },
};
const QUESTION: Record<Lang, [string, string]> = {
  en: ['Choose your language', 'You can change it at any time.'],
  de: ['Wähle deine Sprache', 'Du kannst sie später jederzeit ändern.'],
  no: ['Velg språk', 'Du kan når som helst endre det.'],
};

const htmlLang = (l: Lang): string => (l === 'no' ? 'nb' : l);

export function LanguageChoicePage({ onChoose }: { onChoose: (lang: Lang) => void }) {
  const langs = course().uiLangs;
  useEffect(() => {
    document.title = `${course().product} · Language`;
  }, []);
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md animate-fade-in">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <BrandMark className="h-14 w-14" />
          <p className="font-display text-2xl font-semibold">
            {course().brand[0]} <span className="font-normal text-forest-soft dark:text-night-muted">{course().brand[1]}</span>
          </p>
          <h1 className="text-xl font-semibold">
            {langs.map((l, i) => (
              <span key={l} lang={htmlLang(l)}>
                {i ? <span className="mx-2 text-forest-soft dark:text-night-muted" aria-hidden>·</span> : null}
                {QUESTION[l][0]}
              </span>
            ))}
          </h1>
          <p className="text-sm text-forest-soft dark:text-night-muted">
            {langs.map((l) => <span key={l} lang={htmlLang(l)}>{QUESTION[l][1]} </span>)}
          </p>
        </div>
        <ul className="space-y-3">
          {langs.map((l) => ({ lang: l, label: LABELS[l].label, hint: LABELS[l].hint[course().id] })).map((o) => (
            <li key={o.lang}>
              <button
                type="button"
                lang={htmlLang(o.lang)}
                onClick={() => onChoose(o.lang)}
                className="flex min-h-16 w-full items-center gap-4 rounded-2xl border border-line-strong bg-paper px-5 py-4 text-left transition-colors hover:border-fjord-strong hover:bg-sage-soft focus-visible:outline-3 dark:border-night-line-strong dark:bg-night-card dark:hover:bg-night-line"
                data-testid={`choose-lang-${o.lang}`}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sage-soft text-sm font-semibold dark:bg-night-line" aria-hidden>{o.lang.toUpperCase()}</span>
                <span className="flex-1">
                  <span className="block text-lg font-semibold">{o.label}</span>
                  <span className="block text-sm text-forest-soft dark:text-night-muted">{o.hint}</span>
                </span>
                <LuArrowRight className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-6"><CourseSwitch /></div>
        <p className="mt-4 text-center">
          <PrivacyLink />
        </p>
      </div>
    </div>
  );
}
