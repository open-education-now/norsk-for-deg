/**
 * Language choice on the first start of a device (0.17.0): after the splash animation, before the sign-in
 * (HTML version/phone app: before the welcome flow). The choice becomes the default of this device and of a newly
 * created account; it can be changed at any time with the flag at the top right or in the settings.
 * Both labels are shown in their own language – the page has to be understandable before a language is chosen.
 */
import { PrivacyLink } from './Privacy.tsx';
import { useEffect } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { FlagIcon } from '../components/LanguageSwitch.tsx';
import type { Lang } from '../i18n/index.ts';

const OPTIONS: { lang: Lang; label: string; hint: string }[] = [
  { lang: 'de', label: 'Deutsch', hint: 'Norwegisch lernen auf Deutsch' },
  { lang: 'en', label: 'English', hint: 'Learn Norwegian in English' },
];

export function LanguageChoicePage({ onChoose }: { onChoose: (lang: Lang) => void }) {
  useEffect(() => {
    document.title = 'Norsk for Deg · Sprache / Language';
  }, []);
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md animate-fade-in">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden>
            <rect width="64" height="64" rx="14" fill="#283B34" />
            <path d="M12 46 L26 24 L34 36 L40 28 L52 46 Z" fill="#DCE4DA" />
            <circle cx="45" cy="18" r="5" fill="#C9A789" />
          </svg>
          <p className="font-display text-2xl font-semibold">
            Norsk <span className="font-normal text-forest-soft dark:text-night-muted">for Deg</span>
          </p>
          <h1 className="text-xl font-semibold">
            <span lang="de">Wähle deine Sprache</span>
            <span className="mx-2 text-forest-soft dark:text-night-muted" aria-hidden>
              ·
            </span>
            <span lang="en">Choose your language</span>
          </h1>
          <p className="text-sm text-forest-soft dark:text-night-muted">
            <span lang="de">Du kannst sie später jederzeit ändern.</span> <span lang="en">You can change it at any time.</span>
          </p>
        </div>
        <ul className="space-y-3">
          {OPTIONS.map((o) => (
            <li key={o.lang}>
              <button
                type="button"
                lang={o.lang}
                onClick={() => onChoose(o.lang)}
                className="flex min-h-16 w-full items-center gap-4 rounded-2xl border border-line bg-paper px-5 py-4 text-left transition-colors hover:border-fjord-strong hover:bg-sage-soft focus-visible:outline-3 dark:border-night-line dark:bg-night-card dark:hover:bg-night-line"
                data-testid={`choose-lang-${o.lang}`}
              >
                <FlagIcon lang={o.lang} className="h-6 w-9 shrink-0" />
                <span className="flex-1">
                  <span className="block text-lg font-semibold">{o.label}</span>
                  <span className="block text-sm text-forest-soft dark:text-night-muted">{o.hint}</span>
                </span>
                <LuArrowRight className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center">
          <PrivacyLink />
        </p>
      </div>
    </div>
  );
}
