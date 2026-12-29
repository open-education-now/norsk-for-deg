/** Sign-in of the PC version: the page names the course and offers the other; since 1.2.0 one account for both courses. */
import { useEffect, useState, type FormEvent } from 'react';
import { course } from '../../course/current.ts';
import { BrandMark } from '../components/BrandMark.tsx';
import { CourseSwitch } from '../components/CourseSwitch.tsx';
import { PrivacyLink } from './Privacy.tsx';
import { LuLogIn, LuUserPlus } from 'react-icons/lu';
import { errorMessage, get, post } from '../lib/api.ts';
import { Alert, Button, Card, Field, Input } from '../components/ui.tsx';
import { LanguageSwitch } from '../components/LanguageSwitch.tsx';
import { getLang, t } from '../i18n/index.ts';

export function LoginPage({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [status, setStatus] = useState<{ hasUsers: boolean; registrationOpen: boolean } | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const lang = getLang();
  useEffect(() => {
    document.title = `${t('Anmelden')} · ${course().product}`;
  }, [lang]);
  useEffect(() => {
    get<{ hasUsers: boolean; registrationOpen: boolean }>('/api/auth/status')
      .then((s) => {
        setStatus(s);
        if (!s.hasUsers) setMode('register');
      })
      .catch(() => setStatus({ hasUsers: true, registrationOpen: true }));
  }, []);

  const submit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'register') await post('/api/auth/register', { username, password, displayName: displayName || username, uiLanguage: getLang() });
      else await post('/api/auth/login', { username, password });
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative grid min-h-screen lg:grid-cols-2">
      <LanguageSwitch className="absolute top-3 right-4 z-10" />
      <div className="hidden flex-col justify-between bg-forest p-12 text-snow lg:flex">
        <div className="flex items-center gap-3">
          <BrandMark className="h-12 w-12" />
          <span className="font-display text-2xl font-semibold">{course().brand[0]} <span className="font-normal text-sage">{course().brand[1]}</span>
          </span>
        </div>
        <div className="space-y-4">
          <p lang={course().tag} className="font-display text-4xl leading-tight font-semibold">
            {course().id === 'de' ? 'Willkommen.' : 'Velkommen.'}
            <br />
            {course().id === 'de' ? 'Schritt für Schritt zum Deutschen.' : 'Steg for steg mot norsk.'}
          </p>
          <p className="max-w-md text-sage">
            {course().id === 'de'
              ? t('Deine persönliche Sprachakademie – von den ersten Lauten bis zum Arbeitsalltag in Deutschland. Ruhig, adaptiv und mit gespeichertem Fortschritt.')
              : t('Deine persönliche Sprachakademie – von den ersten Lauten bis zum Arbeitsalltag in Norwegen. Ruhig, adaptiv und mit gespeichertem Fortschritt.')}
          </p>
        </div>
        <p className="text-sm text-sage/80">{t("Deine Lerndaten bleiben lokal auf deinem Rechner.")}</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md p-8">
          <h1 className="mb-1 text-2xl font-semibold">{mode === 'login' ? t('Anmelden') : t("Konto anlegen")}</h1>
          <p className="mb-6 text-sm text-forest-soft dark:text-night-muted">
            {mode === 'login' ? t("Willkommen zurück. Dein Fortschritt wartet auf dich.") : status?.hasUsers ? t("Lege ein weiteres lokales Konto an.") : t("Erster Start: Lege dein lokales Konto an.")}
          </p>
          <form className="space-y-4" onSubmit={(e: FormEvent<HTMLFormElement>) => void submit(e)}>
            {mode === 'register' ? (
              <Field label={t("Anzeigename")} htmlFor="displayName">
                <Input id="displayName" value={displayName} onChange={(e: { target: { value: string } }) => setDisplayName(e.target.value)} autoComplete="name" maxLength={60} />
              </Field>
            ) : null}
            <Field label={t("Benutzername")} htmlFor="username">
              <Input id="username" value={username} onChange={(e: { target: { value: string } }) => setUsername(e.target.value)} autoComplete="username" required minLength={2} maxLength={40} />
            </Field>
            <Field label={t("Passwort")} htmlFor="password" hint={mode === 'register' ? t("Mindestens 8 Zeichen.") : undefined}>
              <Input id="password" type="password" value={password} onChange={(e: { target: { value: string } }) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'register' ? 8 : 1} />
            </Field>
            {error ? <Alert tone="danger">{error}</Alert> : null}
            <Button type="submit" className="w-full" size="lg" loading={busy} icon={mode === 'login' ? LuLogIn : LuUserPlus}>
              {mode === 'login' ? t('Anmelden') : t("Konto anlegen und starten")}
            </Button>
          </form>
          <div className="mt-6 space-y-2 border-t border-line pt-4 text-sm dark:border-night-line">
            <p className="text-forest-soft dark:text-night-muted">{t('Ein Konto für beide Kurse.')}</p>
            <CourseSwitch />
          </div>
          <p className="mt-4 text-center">
            <PrivacyLink />
          </p>
          {status?.registrationOpen || mode === 'register' ? (
            <p className="mt-6 text-center text-sm">
              {mode === 'login' ? (
                <button type="button" className="text-fjord-strong underline-offset-4 hover:underline dark:text-sage" onClick={() => setMode('register')}>{t("Neues Konto anlegen")}</button>
              ) : status?.hasUsers ? (
                <button type="button" className="text-fjord-strong underline-offset-4 hover:underline dark:text-sage" onClick={() => setMode('login')}>{t("Ich habe bereits ein Konto")}</button>
              ) : null}
            </p>
          ) : null}
          {status?.hasUsers && !status.registrationOpen && mode === 'login' ? (
            <p className="mt-6 text-center text-sm text-forest-soft dark:text-night-muted">{t("Noch kein Konto? Ein Admin kann dir eins anlegen (Einstellungen → Benutzerverwaltung).")}</p>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
