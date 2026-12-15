import { useEffect, useState, type FormEvent } from 'react';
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
    document.title = t("Anmelden · Norsk for Deg");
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
          <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden>
            <rect width="64" height="64" rx="14" fill="#F7F6F2" fillOpacity="0.08" />
            <path d="M12 46 L26 24 L34 36 L40 28 L52 46 Z" fill="#DCE4DA" />
            <circle cx="45" cy="18" r="5" fill="#C9A789" />
          </svg>
          <span className="font-display text-2xl font-semibold">{t("Norsk ")}<span className="font-normal text-sage">{t("for Deg")}</span>
          </span>
        </div>
        <div className="space-y-4">
          <p lang="nb" className="font-display text-4xl leading-tight font-semibold">
            Velkommen.
            <br />
            Steg for steg mot norsk.
          </p>
          <p className="max-w-md text-sage">{t("Deine persönliche Sprachakademie – von den ersten Lauten bis zum Arbeitsalltag in Norwegen. Ruhig, adaptiv und mit gespeichertem Fortschritt.")}</p>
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
        </Card>
      </div>
    </div>
  );
}
