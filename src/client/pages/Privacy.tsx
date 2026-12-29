/**
 * Privacy notice (0.28.0). Reachable without sign-in (`/datenschutz`, linked from the language page, the sign-in page,
 * the menu and the settings). The text adapts to the variant: phone app (GitHub Pages), HTML version (file) or
 * PC/server version. Deliberately plain language; no legal advice – the owner checks the contact details.
 */
import { LuArrowLeft, LuShieldCheck } from 'react-icons/lu';
import { goBack, Link } from '../lib/router.tsx';
import { useApp } from '../app-context.ts';
import { Card, PageHeader } from '../components/ui.tsx';
import { useDocumentTitle } from '../lib/hooks.ts';
import { t } from '../i18n/index.ts';
import { IMPRINT } from '../lib/imprint.ts';
import { REPO_URL } from '../lib/links.ts';

export { REPO_URL };
const GITHUB_PRIVACY = 'https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement';

type Variant = 'phone' | 'html' | 'server';

function variant(mode: 'local' | 'server' | undefined): Variant {
  if (typeof document !== 'undefined' && document.documentElement.dataset.app === 'mobile') return 'phone';
  return mode === 'local' ? 'html' : 'server';
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="space-y-2">
      <h2 className="font-semibold">{title}</h2>
      <div className="space-y-2 text-sm leading-relaxed">{children}</div>
    </Card>
  );
}

const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-fjord-strong underline underline-offset-2 dark:text-sage">
    {children}
  </a>
);

export function PrivacyPage({ mode, standalone = false }: { mode?: 'local' | 'server'; standalone?: boolean }) {
  useDocumentTitle('Datenschutz');
  const v = variant(mode);
  const body = (
    <>
      {standalone ? (
        <button type="button" onClick={() => goBack('/')} className="mb-4 inline-flex items-center gap-1 text-sm text-forest-soft hover:underline dark:text-night-muted">
          <LuArrowLeft className="h-4 w-4" aria-hidden /> {t('Zurück')}
        </button>
      ) : null}
      <PageHeader eyebrow={t('Datenschutz')} title={t('Datenschutzhinweis')} subtitle={t('Was mit deinen Daten passiert – kurz und verständlich.')} />
      <div className="space-y-4" data-testid="privacy">
        <Section title={t('Kurz gesagt')}>
          <ul className="list-disc space-y-1 pl-5">
            <li>{v === 'server' ? t('Dein Lernstand liegt auf dem PC, auf dem die App läuft – nicht bei uns und nicht in einer Cloud.') : t('Dein Lernstand liegt nur auf diesem Gerät – nicht bei uns und nicht in einer Cloud.')}</li>
            <li>{t('Keine Werbung, keine Analyse- oder Tracking-Werkzeuge, kein Weitergeben oder Verkaufen von Daten.')}</li>
            <li>{t('Daten verlassen dein Gerät nur, wenn du eine Funktion nutzt, die das braucht, zum Beispiel die Spracherkennung oder das Radio. Welche das sind, steht unten.')}</li>
          </ul>
        </Section>
        {IMPRINT ? (
          <Section title={t('Impressum')}>
            <address className="not-italic" data-testid="imprint">
              {IMPRINT.name}
              {IMPRINT.address.map((line) => <span key={line} className="block">{line}</span>)}
              <a href={`mailto:${IMPRINT.email}`} className="tap-link block text-fjord-strong underline underline-offset-2 dark:text-sage">{IMPRINT.email}</a>
            </address>
            <p>{t('Verantwortlich für diese Ausgabe der App und Ansprechperson für Fragen zum Datenschutz.')}</p>
          </Section>
        ) : null}
        <Section title={t('Wer ist verantwortlich?')}>
          <p>
            {t('„Norsk for Deg“ ist ein nicht-kommerzielles Projekt mit öffentlich einsehbarem Quellcode.')}{' '}
            {v === 'server'
              ? t('Für die PC-Version ist verantwortlich, wer sie auf seinem Rechner betreibt und dir Zugang gegeben hat.')
              : t('Fragen und Anliegen zum Datenschutz kannst du über die Projektseite auf GitHub stellen:')}{' '}
            <A href={`${REPO_URL}/issues`}>{REPO_URL.replace('https://', '')}</A>
          </p>
        </Section>
        <Section title={t('Wo deine Daten liegen')}>
          {v === 'server' ? (
            <p>{t('Konto, Lernstand, Wörterbuch, Fehlerjournal und Tutor-Gespräche speichert die App in einer Datenbank auf dem PC, auf dem sie läuft. Dein Passwort wird nie im Klartext gespeichert, nur ein daraus berechneter Prüfwert (Hash). Zum Angemeldetbleiben setzt die App ein technisch notwendiges Cookie.')}</p>
          ) : (
            <p>{t('Lernstand, Wörterbuch, Fehlerjournal und Einstellungen speichert die App im Speicher deines Browsers auf diesem Gerät (IndexedDB und localStorage). Es gibt kein Konto und keine Anmeldung. Cookies setzt die App nicht.')}</p>
          )}
          <p>
            {t('Sicherung und Löschen: Unter „Einstellungen“ kannst du deine Lerndaten als Datei herunterladen und löschen.')}
            {v === 'server' ? null : <> {t('Wenn du die Daten deines Browsers löschst, ist der Lernstand ebenfalls weg.')}</>}
          </p>
        </Section>
        {v === 'phone' ? (
          <Section title={t('Aufruf der Handy-App über GitHub')}>
            <p>{t('Die Handy-App wird über GitHub Pages ausgeliefert (GitHub, Inc., USA), ebenso die Aufnahmen zum Anhören. Beim Laden verarbeitet GitHub technisch notwendige Daten wie deine IP-Adresse, Zeitpunkt und Browsertyp in Server-Protokollen, um die Seite auszuliefern und vor Angriffen zu schützen (Art. 6 Abs. 1 lit. f DSGVO). Dabei können Daten in die USA übermittelt werden. Wir selbst erhalten diese Protokolle nicht.')}</p>
            <p>
              {t('Mehr dazu:')} <A href={GITHUB_PRIVACY}>{t('Datenschutzerklärung von GitHub')}</A>
            </p>
          </Section>
        ) : null}
        <Section title={t('Fehler melden')}>
          <p>{t('Meldest du einen Fehler in einer Aufgabe, bereitet die App nur einen Text vor (Kurs, Nummer der Aufgabe, Version, Sprache und deine Notiz) und zeigt ihn dir. Verschickt wird er erst, wenn du ihn selbst auf GitHub oder per E-Mail abschickst. Auf GitHub ist er öffentlich und mit deinem Konto dort verbunden.')}</p>
        </Section>
        <Section title={t('Spracherkennung und Diktieren')}>
          <p>{t('Die Spracherkennung beim Sprechen ist freiwillig und startet erst nach deiner Zustimmung. Sie läuft über deinen Browser: Die Aufnahme geht dabei in der Regel an den Hersteller (Apple, Google oder Microsoft) und wird nach dessen Datenschutzbedingungen verarbeitet. Die App speichert keine Aufnahmen – nur den erkannten Text deiner Antwort.')}</p>
          <p>{t('Diktierst du mit der Tastatur deines Handys, verarbeitet der Anbieter der Tastatur die Aufnahme (zum Beispiel Apple oder Google).')}</p>
        </Section>
        {v === 'phone' ? null : (
          <Section title={t('Vorlesen')}>
            <p>{t('Liest eine Stimme deines Browsers oder Geräts vor, kann der Text dafür an den Hersteller gehen: Einige Stimmen in Chrome und Edge arbeiten online. Die mitgelieferten Stimmen der PC-Version (Piper) laufen nur auf dem PC.')}</p>
          </Section>
        )}
        <Section title={t('Radio')}>
          <p>{t('Das Radio wird erst geladen, wenn du auf „Abspielen“ tippst. Dann ruft dein Gerät den Sender direkt bei NRK (Norwegen) oder Deutschlandradio (Deutschland) und deren technischen Dienstleistern (Auslieferungsnetzen) ab; diese erhalten dabei deine IP-Adresse.')}</p>
        </Section>
        {v === 'server' ? (
          <Section title={t('KI-Tutor')}>
            <p>{t('Mit einem lokalen KI-Modell (Ollama) bleibt alles auf dem PC. Hat der Betreiber stattdessen einen KI-Dienst im Internet eingerichtet, gehen deine Tutor-Nachrichten und dafür nötige Angaben (zum Beispiel dein Niveau) an diesen Dienst.')}</p>
          </Section>
        ) : (
          <Section title={t('KI-Tutor')}>
            <p>{t('Der KI-Tutor ist freiwillig. Er arbeitet erst, wenn du einen eigenen API-Schlüssel von Claude (Anthropic), ChatGPT (OpenAI), Gemini (Google) oder Mistral einträgst. Dann schickt die App deine Nachrichten und Texte direkt an diesen Anbieter, dazu Anzeigename, Niveau, Ziel, Beruf, letzte Fehler und einige gelernte Wörter. Der Anbieter verarbeitet sie nach seinen eigenen Bedingungen, meist auch außerhalb der EU. Wir erhalten davon nichts.')}</p>
            <p>{t('Den Schlüssel speichert die App nur auf diesem Gerät, unverschlüsselt im Speicher des Browsers. Er steht nicht in Backups. Entfernen kannst du ihn unter Einstellungen → KI-Tutor.')}</p>
          </Section>
        )}
        {v === 'phone' ? (
          <Section title={t('Erinnerungen')}>
            <p>{t('Die Erinnerung im Kalender ist eine Datei, die du selbst in deinen Kalender einträgst. Schaltest du die Benachrichtigung der App ein, prüft dein Gerät selbst, ob du heute geübt hast. In beiden Fällen gehen keine Daten an uns oder einen anderen Server.')}</p>
          </Section>
        ) : null}
        <Section title={t('Deine Rechte')}>
          <p>
            {t('Du hast nach der DSGVO das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch sowie das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren.')} {t('Die meisten Rechte kannst du direkt in der App ausüben: Daten herunterladen (Auskunft, Übertragbarkeit) und Daten löschen.')}
          </p>
        </Section>
        <p className="flex items-center gap-2 text-xs text-forest-soft dark:text-night-muted">
          <LuShieldCheck className="h-4 w-4" aria-hidden /> {t('Stand: Dezember 2026')}
        </p>
      </div>
    </>
  );
  return standalone ? <main className="mx-auto max-w-3xl p-4 sm:p-8">{body}</main> : body;
}

/** Route inside the app (signed in / HTML version / phone app). */
export function PrivacyRoutePage() {
  const { me } = useApp();
  return <PrivacyPage mode={me.mode} />;
}

/** Small link „Datenschutz“ for footers. */
export function PrivacyLink({ className }: { className?: string }) {
  return (
    <Link to="/datenschutz" className={className ?? 'text-xs text-forest-soft underline underline-offset-2 hover:text-forest dark:text-night-muted'}>
      {IMPRINT ? t('Datenschutz und Impressum') : t('Datenschutz')}
    </Link>
  );
}
