/**
 * Guide „first steps“ (1.9.0, owner's wish): the first time the app is opened it explains step by step what to do – home screen, course,
 * introducing yourself, practising, every day (1.11.0: by itself only the first page and the home screen). „Later“ closes it for now; it comes back at the next opening until the last step is
 * confirmed (lib/first-steps.ts). Shown before a course is known, so the texts are here and nothing may call `course()` or `t()`.
 * The names of buttons are checked against the interface in tests/unit/first-steps.test.ts.
 */
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { IconType } from 'react-icons';
import { LuArrowLeft, LuArrowRight, LuCalendarCheck, LuCheck, LuGraduationCap, LuHand, LuLanguages, LuSmartphone, LuUser } from 'react-icons/lu';
import type { UiLang } from '../../course/types.ts';
import { InstallGuide } from '../components/InstallGuide.tsx';
import { firstStepsDue, readFirstSteps, resumeAt, saveFirstSteps, stepsFor, type StepId } from '../lib/first-steps.ts';
import { useFocusTrap } from '../lib/focus-trap.ts';
import { cx } from '../lib/format.ts';
import { installPossible } from '../lib/install.ts';
import { deviceLang } from '../lib/start-choice.ts';

interface StepText {
  title: string;
  intro: string;
  /** what to do, one thing after the other */
  todo: string[];
  /** good to know, nothing to do */
  note?: string;
}
interface Texts {
  part: (n: number, of: number) => string;
  later: string;
  laterHint: string;
  back: string;
  next: string;
  finish: string;
  language: string;
  steps: Record<Exclude<StepId, 'install'>, StepText>;
  /** the page at the first opening (1.11.0) */
  opening: StepText;
  install: string;
  /** PC version: accounts */
  account: string;
  /** phone app and HTML version: progress only on this device */
  backup: string;
}

export const FIRST_STEPS_TEXTS: Record<UiLang, Texts> = {
  en: {
    part: (n, of) => `Part ${n} of ${of}`,
    later: 'Later',
    laterHint: '“Later” closes the guide. It comes back the next time you open the app, until you have finished it.',
    back: 'Back',
    next: 'Next',
    finish: 'Got it, let’s go',
    language: 'Language of this guide',
    install: 'Put the app on your home screen',
    account: 'Choose “Create account”, or sign in if you already have an account.',
    backup: 'Your progress is stored only on this device. Download a backup now and then under “Settings → Data & backup”.',
    opening: { title: 'Welcome to Vennskap', intro: 'Here you learn German or Norwegian, free and without ads. It is only a few steps to your first lesson.', todo: ['Choose your language and your course.', 'Tell the app your name.', 'Tap “I’m a complete beginner” or “I already know some”.'], note: 'There is a longer guide in the settings under “About the app”.' },
    steps: {
      welcome: { title: 'Welcome to Vennskap', intro: 'Here you learn German or Norwegian, free and without ads. This guide shows you what to do, step by step. It takes about two minutes.', todo: [] },
      course: { title: 'Choose language and course', intro: 'After this guide you see the start page.', todo: ['Under “I speak”, tap the language you want explanations in.', 'Under “I want to learn”, tap “Start” on your course.'], note: 'You can change both later. Each course keeps its own progress.' },
      'about-you': { title: 'Introduce yourself', intro: 'The app asks for your name and what you already know.', todo: ['Enter your name. Your goal and the time per day are voluntary.', 'New to the language? Tap “I’m a complete beginner”. Your first lesson starts at once.', 'Otherwise tap “I already know some”. A short test finds the lessons that suit you.'] },
      practise: { title: 'Do your first lesson', intro: 'Every lesson works the same way.', todo: ['Read the short introduction. Tap a loudspeaker to hear how something sounds.', 'Do the exercises: enter or choose your answer and tap “Check”.', 'Read the explanation, then tap “Next”. Mistakes are fine, the app repeats them later.'] },
      daily: { title: 'Come back every day', intro: 'A little every day helps more than a lot now and then.', todo: ['Open the overview and look for “Learn today”.', 'Choose how much time you have and tap “Start session”.'], note: 'The app puts together what is due: reviews, new exercises and grammar.' },
    },
  },
  no: {
    part: (n, of) => `Del ${n} av ${of}`,
    later: 'Senere',
    laterHint: '«Senere» lukker veiledningen. Den kommer tilbake neste gang du åpner appen, helt til du har fullført den.',
    back: 'Tilbake',
    next: 'Neste',
    finish: 'Skjønner, sett i gang',
    language: 'Språk i veiledningen',
    install: 'Legg appen på hjemskjermen',
    account: 'Velg «Opprett konto», eller logg inn hvis du allerede har en konto.',
    backup: 'Fremgangen din lagres bare på denne enheten. Last ned en sikkerhetskopi av og til under «Innstillinger → Data og sikkerhetskopi».',
    opening: { title: 'Velkommen til Vennskap', intro: 'Her lærer du tysk, gratis og uten reklame. Det er bare noen få steg til den første leksjonen.', todo: ['Velg språk og kurs.', 'Skriv inn navnet ditt.', 'Trykk på «Jeg er helt nybegynner» eller «Jeg kan litt fra før».'], note: 'Du finner en lengre veiledning i innstillingene under «Om appen».' },
    steps: {
      welcome: { title: 'Velkommen til Vennskap', intro: 'Her lærer du tysk, gratis og uten reklame. Denne veiledningen viser deg trinn for trinn hva du skal gjøre. Det tar omtrent to minutter.', todo: [] },
      course: { title: 'Velg språk og kurs', intro: 'Etter veiledningen ser du startsiden.', todo: ['Under «Jeg snakker» trykker du på språket du vil ha forklaringer på.', 'Under «Jeg vil lære» trykker du på «Start» ved kurset ditt.'], note: 'Du kan endre begge deler senere. Hvert kurs har sin egen fremgang.' },
      'about-you': { title: 'Presenter deg', intro: 'Appen spør hva du heter, og hva du kan fra før.', todo: ['Skriv inn navnet ditt. Mål og tid per dag er frivillig.', 'Er språket helt nytt for deg? Trykk på «Jeg er helt nybegynner». Da begynner den første leksjonen med en gang.', 'Ellers trykker du på «Jeg kan litt fra før». En kort test finner leksjonene som passer for deg.'] },
      practise: { title: 'Ta den første leksjonen', intro: 'Alle leksjoner fungerer på samme måte.', todo: ['Les den korte innføringen. Trykk på en høyttaler for å høre hvordan noe uttales.', 'Gjør oppgavene: Skriv eller velg svaret ditt, og trykk på «Sjekk».', 'Les forklaringen, og trykk på «Neste». Det er greit å gjøre feil, appen repeterer dem senere.'] },
      daily: { title: 'Kom tilbake hver dag', intro: 'Litt hver dag hjelper mer enn mye en sjelden gang.', todo: ['Åpne oversikten og finn «Lær i dag».', 'Velg hvor mye tid du har, og trykk på «Start økten».'], note: 'Appen setter sammen det som står for tur: repetisjon, nye oppgaver og grammatikk.' },
    },
  },
  de: {
    part: (n, of) => `Teil ${n} von ${of}`,
    later: 'Später',
    laterHint: '„Später“ schließt die Anleitung. Sie kommt beim nächsten Öffnen der App wieder, bis du sie abgeschlossen hast.',
    back: 'Zurück',
    next: 'Weiter',
    finish: 'Verstanden, los geht’s',
    language: 'Sprache der Anleitung',
    install: 'App auf den Home-Bildschirm legen',
    account: 'Wähle „Konto anlegen“ oder melde dich an, wenn du schon ein Konto hast.',
    backup: 'Dein Fortschritt liegt nur auf diesem Gerät. Lade ab und zu unter „Einstellungen → Daten & Sicherung“ eine Sicherung herunter.',
    opening: { title: 'Willkommen bei Vennskap', intro: 'Hier lernst du Norwegisch, kostenlos und ohne Werbung. Bis zur ersten Lektion ist es nicht weit.', todo: ['Wähle deine Sprache und deinen Kurs.', 'Sag der App deinen Namen.', 'Tippe auf „Ich fange ganz neu an“ oder „Ich kann schon etwas“.'], note: 'Eine längere Anleitung findest du in den Einstellungen unter „Über die App“.' },
    steps: {
      welcome: { title: 'Willkommen bei Vennskap', intro: 'Hier lernst du Norwegisch, kostenlos und ohne Werbung. Diese Anleitung zeigt dir Schritt für Schritt, was du tun musst. Sie dauert etwa zwei Minuten.', todo: [] },
      course: { title: 'Sprache und Kurs wählen', intro: 'Nach dieser Anleitung siehst du die Startseite.', todo: ['Tippe unter „Ich spreche“ auf die Sprache, in der du Erklärungen möchtest.', 'Tippe unter „Ich möchte lernen“ bei deinem Kurs auf „Starten“.'], note: 'Beides kannst du später ändern. Jeder Kurs hat seinen eigenen Fortschritt.' },
      'about-you': { title: 'Stell dich kurz vor', intro: 'Die App fragt nach deinem Namen und was du schon kannst.', todo: ['Gib deinen Namen an. Ziel und Zeit pro Tag sind freiwillig.', 'Die Sprache ist neu für dich? Tippe auf „Ich fange ganz neu an“. Deine erste Lektion beginnt sofort.', 'Sonst tippe auf „Ich kann schon etwas“. Ein kurzer Test findet die passenden Lektionen.'] },
      practise: { title: 'Mach deine erste Lektion', intro: 'Jede Lektion läuft gleich ab.', todo: ['Lies die kurze Einführung. Tippe auf einen Lautsprecher, um etwas anzuhören.', 'Löse die Übungen: Gib deine Antwort ein oder wähle sie aus und tippe auf „Prüfen“.', 'Lies die Erklärung und tippe auf „Weiter“. Fehler sind in Ordnung, die App wiederholt sie später.'] },
      daily: { title: 'Komm jeden Tag wieder', intro: 'Jeden Tag ein wenig hilft mehr als selten viel.', todo: ['Öffne die Übersicht und suche „Heute lernen“.', 'Wähle, wie viel Zeit du hast, und tippe auf „Sitzung starten“.'], note: 'Die App stellt zusammen, was dran ist: Wiederholungen, neue Übungen und Grammatik.' },
    },
  },
};

const ICONS: Record<StepId, IconType> = { welcome: LuHand, install: LuSmartphone, course: LuLanguages, 'about-you': LuUser, practise: LuGraduationCap, daily: LuCalendarCheck };
const LANGS: [UiLang, string][] = [['en', 'English'], ['no', 'Norsk'], ['de', 'Deutsch']];
const htmlLang = (l: UiLang): string => (l === 'no' ? 'nb' : l);
const BUTTON = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-medium';

/** `again`: opened from the settings – starts at the beginning and changes nothing about when it appears by itself. */
export function FirstSteps({ first, again = false, onClose }: { first: UiLang; again?: boolean; onClose: (lang: UiLang) => void }) {
  const [lang, setLang] = useState(first);
  // fixed while the guide is open, so that no step disappears in between
  const [steps] = useState(() => stepsFor(installPossible(), again));
  const [index, setIndex] = useState(() => (again ? 0 : resumeAt(steps, readFirstSteps()?.step)));
  const heading = useRef<HTMLHeadingElement | null>(null);
  const box = useRef<HTMLDivElement | null>(null);
  const x = FIRST_STEPS_TEXTS[lang];
  const id = steps[index]!;
  const last = index === steps.length - 1;
  const Icon = ICONS[id];
  const text = id === 'install' ? null : id === 'welcome' && !again ? x.opening : x.steps[id];
  const local = document.documentElement.dataset.app !== 'server';
  const notes = [...(text?.note ? [text.note] : []), ...(id === 'daily' && local ? [x.backup] : []), ...(id === 'install' && !again ? [x.laterHint] : [])];
  const todo = [...(id === 'about-you' && !local ? [x.account] : []), ...(text?.todo ?? [])];

  // before the effect that focuses the heading: remembers the control that opened the guide (settings) and keeps Tab inside
  useFocusTrap(box, true, false);
  useEffect(() => {
    if (!again) saveFirstSteps(id, lang);
  }, [again, id, lang]);
  useEffect(() => {
    box.current?.scrollTo(0, 0);
    heading.current?.focus();
  }, [index]);

  const finish = (): void => {
    if (!again) saveFirstSteps('done', lang);
    onClose(lang);
  };
  return (
    <div ref={box} lang={htmlLang(lang)} role="dialog" aria-modal="true" aria-labelledby="first-steps-title" className="first-steps bg-snow text-forest dark:bg-night dark:text-night-text" data-testid="first-steps" data-step={id}>
      <div className="mx-auto flex min-h-full w-full max-w-lg flex-col gap-5 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-forest-soft dark:text-night-muted" data-testid="first-steps-part">{steps.length > 1 ? x.part(index + 1, steps.length) : ''}</p>
          {steps.length > 1 ? <button type="button" className={cx(BUTTON, '-mr-4 underline underline-offset-2')} onClick={() => onClose(lang)} data-testid="first-steps-later">{x.later}</button> : null}
        </div>
        <div className={cx('flex gap-1.5', steps.length === 1 && 'hidden')} aria-hidden>
          {steps.map((s, i) => (
            <span key={s} className={cx('h-1.5 flex-1 rounded-full', i <= index ? 'bg-fjord-strong dark:bg-sage' : 'bg-sage dark:bg-night-line')} />
          ))}
        </div>
        <div className="flex-1 space-y-5">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-fjord-strong text-white" aria-hidden><Icon className="h-7 w-7" /></span>
            <h1 id="first-steps-title" ref={heading} tabIndex={-1} className="min-w-0 font-display text-2xl font-semibold outline-none">{text ? text.title : x.install}</h1>
          </div>
          {text ? <p>{text.intro}</p> : <InstallGuide lang={lang} />}
          {id === 'welcome' && !again ? (
            <>
              <div role="group" aria-label={x.language} className="grid grid-cols-3 gap-1 rounded-2xl bg-sage p-1 dark:bg-night-line">
                {LANGS.map(([l, name]) => (
                  <button key={l} type="button" lang={htmlLang(l)} aria-pressed={l === lang} onClick={() => setLang(l)} data-testid={`first-steps-lang-${l}`} className={cx('min-h-11 rounded-xl px-2 font-medium', l === lang ? 'bg-paper shadow-soft dark:bg-night dark:text-night-text' : 'text-forest-soft dark:text-night-muted')}>
                    {name}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {todo.length ? (
            <ol className="space-y-4">
              {todo.map((line, i) => (
                <li key={line} className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage font-semibold dark:bg-night-line" aria-hidden>{i + 1}</span>
                  <span className="min-w-0 flex-1 pt-1">{line}</span>
                </li>
              ))}
            </ol>
          ) : null}
          {notes.length ? <div className="space-y-3 pt-4 text-sm text-forest-soft dark:text-night-muted">{notes.map((line) => <p key={line}>{line}</p>)}</div> : null}
        </div>
        <div className="first-steps-nav flex items-center justify-between gap-3 bg-snow py-3 dark:bg-night">
          {index > 0 ? (
            <button type="button" className={cx(BUTTON, last && 'nav-tight')} onClick={() => setIndex(index - 1)} data-testid="first-steps-back"><LuArrowLeft className="h-4 w-4" aria-hidden /> {x.back}</button>
          ) : <span />}
          <button type="button" className={cx(BUTTON, 'bg-fjord-strong px-6 text-white', last && 'nav-finish')} onClick={() => (last ? finish() : setIndex(index + 1))} data-testid="first-steps-next">
            {last ? x.finish : x.next} {last ? <LuCheck className="h-4 w-4" aria-hidden /> : <LuArrowRight className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Opening of the app: shows the guide if it is due and waits until it is closed. Returns the language used in it. */
export async function showFirstSteps(root: HTMLElement, courseKnown: boolean): Promise<UiLang | null> {
  const state = readFirstSteps();
  if (!firstStepsDue(state, courseKnown)) return null;
  document.title = 'Vennskap – Learn together';
  if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) document.documentElement.classList.add('dark');
  const box = document.createElement('div');
  root.append(box);
  const page = createRoot(box);
  const lang = await new Promise<UiLang>((resolve) => {
    page.render(<FirstSteps first={state?.lang ?? deviceLang(navigator.languages?.length ? navigator.languages : [navigator.language])} onClose={resolve} />);
  });
  page.unmount();
  box.remove();
  return lang;
}
