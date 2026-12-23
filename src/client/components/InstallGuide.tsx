/**
 * Guide „Add to the home screen“ (1.9.0) for iPhone/iPad and Android. The device is recognised and preselected, the other one is
 * one tap away. Shown on the start page before a course is known, so the texts are here (like pages/Start.tsx) and not in i18n/.
 */
import { useState, type ReactNode } from 'react';
import type { IconType } from 'react-icons';
import { LuCheck, LuCirclePlus, LuCopy, LuDownload, LuEllipsisVertical, LuMenu, LuShare, LuSmartphone } from 'react-icons/lu';
import type { UiLang } from '../../course/types.ts';
import { cx } from '../lib/format.ts';
import { installNow, isStandalone, thisBrowser, thisDevice, useInstallOffer } from '../lib/install.ts';

interface Texts {
  why: string;
  device: string;
  found: string;
  done: string;
  justInstalled: string;
  embedded: [title: string, text: string];
  copy: string;
  copied: string;
  computer: string;
  now: string;
  nowHint: string;
  byHand: string;
  safari: string;
  ios: [share: string, noShare: string, add: string, addHint: string, confirm: string, confirmHint: string];
  android: [menu: string, install: string, installHint: string, confirm: string, confirmHint: string];
  samsung: [menu: string, install: string, installHint: string];
  open: string;
  openHint: string;
  progressIos: string;
}

const TEXTS: Record<UiLang, Texts> = {
  en: {
    why: 'With its own icon, Vennskap opens like any other app, also without internet. No app store, no account.',
    device: 'Your device',
    found: 'recognised',
    done: 'You have already opened Vennskap from the home screen. Nothing left to do.',
    justInstalled: 'Vennskap is installed. From now on, open it with the new icon.',
    embedded: ['Open the page in your browser first', 'You are in the browser of another app (such as Instagram). Apps cannot be added from there. Open its menu (•••) and choose “Open in browser”, or copy the address and paste it into Safari (iPhone) or Chrome (Android).'],
    copy: 'Copy address',
    copied: 'Copied',
    computer: 'Open this address on your phone:',
    now: 'Install now',
    nowHint: 'Your browser can do it directly.',
    byHand: 'Or by hand:',
    safari: 'It is easiest in Safari. In other browsers the share icon is usually next to the address.',
    ios: ['Tap the share icon (square with an arrow)', 'You cannot see it? Tap the three dots ••• next to the address first, then “Share”.', 'Choose “Add to Home Screen”', 'You may have to scroll down in the list.', 'Tap “Add”', 'If there is a switch “Open as Web App”, leave it on.'],
    android: ['Tap the menu ⋮ at the top right', 'Choose “Install app” or “Add to Home screen”', 'The name depends on the browser.', 'Tap “Install”', 'The icon appears after a few seconds.'],
    samsung: ['Tap the menu ≡ at the bottom right', 'Choose “Add page to” and then “Home screen”', 'If there is an install icon next to the address, you can tap that instead.'],
    open: 'Open Vennskap with the new icon',
    openHint: 'Do this once with internet and wait a few seconds. After that it also works offline.',
    progressIos: 'Already practised in the browser? On the iPhone and iPad the new app starts empty. First download a backup under “Settings → Data & backup” and restore it in the app.',
  },
  no: {
    why: 'Med eget ikon åpnes Vennskap som en vanlig app, også uten internett. Ingen appbutikk, ingen konto.',
    device: 'Enheten din',
    found: 'gjenkjent',
    done: 'Du har allerede åpnet Vennskap fra hjemskjermen. Du trenger ikke gjøre noe mer.',
    justInstalled: 'Vennskap er installert. Åpne appen med det nye ikonet fra nå av.',
    embedded: ['Åpne siden i nettleseren først', 'Du er i nettleseren til en annen app (for eksempel Instagram). Derfra kan du ikke legge til apper. Åpne menyen (•••) og velg å åpne siden i nettleseren, eller kopier adressen og lim den inn i Safari (iPhone) eller Chrome (Android).'],
    copy: 'Kopier adressen',
    copied: 'Kopiert',
    computer: 'Åpne denne adressen på mobilen:',
    now: 'Installer nå',
    nowHint: 'Nettleseren din kan gjøre det direkte.',
    byHand: 'Eller for hånd:',
    safari: 'Det er enklest i Safari. I andre nettlesere er del-symbolet som regel ved siden av adressen.',
    ios: ['Trykk på del-symbolet (firkant med pil)', 'Ser du det ikke? Trykk først på de tre prikkene ••• ved siden av adressen, og så på «Del».', 'Velg «Legg til på Hjem-skjerm»', 'Du må kanskje bla nedover i listen.', 'Trykk på «Legg til»', 'Hvis det er en bryter for å åpne siden som app, lar du den stå på.'],
    android: ['Trykk på menyen ⋮ øverst til høyre', 'Velg «Installer app» eller «Legg til på startskjermen»', 'Navnet varierer med nettleseren.', 'Trykk på «Installer»', 'Ikonet dukker opp etter noen sekunder.'],
    samsung: ['Trykk på menyen ≡ nederst til høyre', 'Velg å legge til siden, og så startskjermen', 'Hvis det er et installer-symbol ved siden av adressen, kan du trykke på det i stedet.'],
    open: 'Åpne Vennskap med det nye ikonet',
    openHint: 'Gjør det én gang med internett og vent noen sekunder. Etterpå virker appen også uten nett.',
    progressIos: 'Har du allerede øvd i nettleseren? På iPhone og iPad starter den nye appen tom. Last først ned en sikkerhetskopi under «Innstillinger → Data og sikkerhetskopi», og gjenopprett den i appen.',
  },
  de: {
    why: 'Mit eigenem Symbol öffnet sich Vennskap wie jede andere App, auch ohne Internet. Kein App Store, kein Konto.',
    device: 'Dein Gerät',
    found: 'erkannt',
    done: 'Du hast Vennskap schon vom Home-Bildschirm geöffnet. Es ist nichts mehr zu tun.',
    justInstalled: 'Vennskap ist installiert. Öffne die App ab jetzt mit dem neuen Symbol.',
    embedded: ['Öffne die Seite zuerst im Browser', 'Du bist im Browser einer anderen App (zum Beispiel Instagram). Von dort lassen sich keine Apps hinzufügen. Öffne das Menü (•••) und wähle „Im Browser öffnen“, oder kopiere die Adresse und füge sie in Safari (iPhone) oder Chrome (Android) ein.'],
    copy: 'Adresse kopieren',
    copied: 'Kopiert',
    computer: 'Öffne diese Adresse auf deinem Handy:',
    now: 'Jetzt installieren',
    nowHint: 'Dein Browser kann das direkt erledigen.',
    byHand: 'Oder von Hand:',
    safari: 'Am einfachsten geht es in Safari. In anderen Browsern ist das Teilen-Symbol meist neben der Adresse.',
    ios: ['Tippe auf das Teilen-Symbol (Quadrat mit Pfeil)', 'Du siehst es nicht? Tippe zuerst auf die drei Punkte ••• neben der Adresse, dann auf „Teilen“.', 'Wähle „Zum Home-Bildschirm“', 'Vielleicht musst du in der Liste nach unten scrollen.', 'Tippe auf „Hinzufügen“', 'Gibt es einen Schalter „Als Web-App öffnen“, lass ihn eingeschaltet.'],
    android: ['Tippe oben rechts auf das Menü ⋮', 'Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“', 'Der Name hängt vom Browser ab.', 'Tippe auf „Installieren“', 'Das Symbol erscheint nach ein paar Sekunden.'],
    samsung: ['Tippe unten rechts auf das Menü ≡', 'Wähle „Seite hinzufügen zu“ und dann „Startbildschirm“', 'Gibt es neben der Adresse ein Installieren-Symbol, kannst du auch darauf tippen.'],
    open: 'Öffne Vennskap mit dem neuen Symbol',
    openHint: 'Mach das einmal mit Internet und warte ein paar Sekunden. Danach läuft die App auch offline.',
    progressIos: 'Schon im Browser geübt? Auf iPhone und iPad startet die neue App leer. Lade zuerst unter „Einstellungen → Daten & Sicherung“ eine Sicherung herunter und stelle sie in der App wieder her.',
  },
};

const BUTTON = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-medium';

function Step({ n, icon: Icon, title, hint }: { n: number; icon: IconType; title: string; hint?: string }) {
  return (
    <li className="flex items-start gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-fjord-strong dark:bg-night-line dark:text-sage" aria-hidden>
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{n}. {title}</span>
        {hint ? <span className="block text-sm text-forest-soft dark:text-night-muted">{hint}</span> : null}
      </span>
    </li>
  );
}

function CopyAddress({ x }: { x: Texts }) {
  const [copied, setCopied] = useState(false);
  // only the page itself: no course or language of this person in the address
  const address = window.location.origin + window.location.pathname;
  return (
    <div className="space-y-2">
      <code className="block rounded-lg bg-sage-soft px-3 py-2 text-sm break-all select-all dark:bg-night-line" data-testid="install-address">{address}</code>
      <button
        type="button"
        className={cx(BUTTON, 'border border-line-strong dark:border-night-line-strong')}
        onClick={() => {
          navigator.clipboard?.writeText(address).then(() => setCopied(true), () => undefined);
        }}
      >
        {copied ? <LuCheck className="h-4 w-4" aria-hidden /> : <LuCopy className="h-4 w-4" aria-hidden />}
        <span role="status">{copied ? x.copied : x.copy}</span>
      </button>
    </div>
  );
}

export function InstallGuide({ lang }: { lang: UiLang }) {
  const x = TEXTS[lang];
  const device = thisDevice();
  const browser = thisBrowser();
  const [shown, setShown] = useState<'ios' | 'android'>(device === 'android' ? 'android' : 'ios');
  const offer = useInstallOffer();
  const note = (text: ReactNode, id: string): ReactNode => (
    <p className="flex items-start gap-2 rounded-xl bg-success-soft p-3 font-medium text-forest dark:bg-success/25 dark:text-night-text" role="status" data-testid={id}>
      <LuCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden /> <span>{text}</span>
    </p>
  );
  if (isStandalone()) return note(x.done, 'install-done');
  if (offer === 'installed') return note(x.justInstalled, 'install-done');
  const own = shown === device;
  const samsung = own && browser === 'samsung';
  const [m, i, ih] = samsung ? x.samsung : x.android;
  return (
    <div className="space-y-4" data-testid="install-guide">
      <p>{x.why}</p>
      {device === 'other' ? (
        <div className="space-y-2">
          <p className="font-medium">{x.computer}</p>
          <CopyAddress x={x} />
        </div>
      ) : null}
      {browser === 'embedded' ? (
        <div className="space-y-3 rounded-xl border border-sand-strong/50 bg-sand-soft p-4 dark:border-sand/40 dark:bg-sand/10" data-testid="install-embedded">
          <p className="font-semibold">{x.embedded[0]}</p>
          <p className="text-sm">{x.embedded[1]}</p>
          <CopyAddress x={x} />
        </div>
      ) : null}
      <div role="group" aria-label={x.device} className="grid grid-cols-2 gap-1 rounded-2xl bg-sage p-1 dark:bg-night-line">
        {(['ios', 'android'] as const).map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={d === shown}
            onClick={() => setShown(d)}
            className={cx('min-h-11 rounded-xl px-2 py-1 font-medium transition-colors', d === shown ? 'bg-paper shadow-soft dark:bg-night dark:text-night-text' : 'text-forest-soft dark:text-night-muted')}
            data-testid={`install-${d}`}
          >
            {d === 'ios' ? 'iPhone / iPad' : 'Android'}
            {d === device ? <span className="block text-xs font-normal">{x.found}</span> : null}
          </button>
        ))}
      </div>
      {offer === 'offered' && (own || device === 'other') ? (
        <div className="space-y-2">
          <button type="button" className={cx(BUTTON, 'w-full bg-fjord-strong text-white')} onClick={() => void installNow()} data-testid="install-now">
            <LuDownload className="h-5 w-5" aria-hidden /> {x.now}
          </button>
          <p className="text-sm text-forest-soft dark:text-night-muted">{x.nowHint} {x.byHand}</p>
        </div>
      ) : null}
      <ol className="space-y-4" data-testid="install-steps" data-device={shown}>
        {shown === 'ios' ? (
          <>
            <Step n={1} icon={LuShare} title={x.ios[0]} hint={x.ios[1]} />
            <Step n={2} icon={LuCirclePlus} title={x.ios[2]} hint={x.ios[3]} />
            <Step n={3} icon={LuCheck} title={x.ios[4]} hint={x.ios[5]} />
          </>
        ) : (
          <>
            <Step n={1} icon={samsung ? LuMenu : LuEllipsisVertical} title={m} />
            <Step n={2} icon={LuCirclePlus} title={i} hint={ih} />
            <Step n={3} icon={LuCheck} title={x.android[3]} hint={x.android[4]} />
          </>
        )}
        <Step n={4} icon={LuSmartphone} title={x.open} hint={x.openHint} />
      </ol>
      {shown === 'ios' ? (
        <div className="space-y-2 text-sm text-forest-soft dark:text-night-muted">
          {own && browser === 'safari' ? null : <p>{x.safari}</p>}
          <p data-testid="install-progress">{x.progressIos}</p>
        </div>
      ) : null}
    </div>
  );
}
