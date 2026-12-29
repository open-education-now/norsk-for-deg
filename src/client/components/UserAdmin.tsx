/** User management for admins: create an account for somebody (1.10.0), see accounts, reset password, admin right, delete account. */
import { useState, type FormEvent } from 'react';
import { LuKeyRound, LuShield, LuShieldOff, LuTrash2, LuUserPlus } from 'react-icons/lu';
import { errorMessage, post } from '../lib/api.ts';
import { useApi } from '../lib/hooks.ts';
import { dateLabel } from '../lib/format.ts';
import { isDeleteWord } from '../local/delete-word.ts';
import { Alert, Badge, Button, Card, ErrorBlock, Field, Input, Spinner } from './ui.tsx';
import { getLang, t } from '../i18n/index.ts';

interface AdminUser {
  id: string;
  username: string;
  displayName: string;
  isAdmin: boolean;
  isSelf: boolean;
  createdAt: string;
  lastActive: string | null;
}

type Action = { id: string; kind: 'password' | 'delete' } | null;

export function UserAdmin() {
  const users = useApi<AdminUser[]>('/api/admin/users');
  const [action, setAction] = useState<Action>(null);
  const [value, setValue] = useState('');
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);

  const [adding, setAdding] = useState(false);
  const [person, setPerson] = useState({ username: '', displayName: '', password: '' });
  const [busy, setBusy] = useState(false);

  const add = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const username = person.username.trim();
    await run(async () => {
      await post('/api/admin/users', { username, displayName: person.displayName.trim() || username, password: person.password, uiLanguage: getLang() });
      setAdding(false);
      setPerson({ username: '', displayName: '', password: '' });
      return t(`Konto „${username}“ angelegt. Gib den Benutzernamen und das Startpasswort persönlich weiter.`);
    });
    setBusy(false);
  };
  const open = (id: string, kind: 'password' | 'delete'): void => {
    setAction(action?.id === id && action.kind === kind ? null : { id, kind });
    setValue('');
    setMsg(null);
  };
  const run = async (fn: () => Promise<string>): Promise<void> => {
    try {
      const text = await fn();
      setMsg({ tone: 'success', text });
      setAction(null);
      setValue('');
      users.reload();
    } catch (e) {
      setMsg({ tone: 'danger', text: errorMessage(e) });
    }
  };
  const submit = (u: AdminUser) => (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (action?.kind === 'password') {
      void run(async () => {
        await post(`/api/admin/users/${u.id}/password`, { password: value });
        return t(`Neues Passwort für „${u.username}“ gesetzt. Alle bisherigen Anmeldungen dieses Kontos wurden beendet.`);
      });
    } else {
      void run(async () => {
        await post(`/api/admin/users/${u.id}/delete`, { confirm: value });
        return t(`Konto „${u.username}“ und alle zugehörigen Daten wurden gelöscht.`);
      });
    }
  };

  return (
    <Card className="lg:col-span-2">
      <h2 className="mb-1 font-semibold">{t("Benutzerverwaltung")}</h2>
      <p className="mb-4 text-sm text-forest-soft dark:text-night-muted">{t("Nur für Admins sichtbar. Passwörter werden nur als Prüfwert (Hash) gespeichert und können nicht angezeigt, nur neu gesetzt werden.")}</p>
      {msg ? <Alert tone={msg.tone} className="mb-3">{msg.text}</Alert> : null}
      <Button size="sm" variant="secondary" icon={LuUserPlus} aria-expanded={adding} onClick={() => { setAdding(!adding); setMsg(null); }}>{t("Konto für jemanden anlegen")}</Button>
      {adding ? (
        <form className="mt-3 mb-4 max-w-md space-y-3" onSubmit={(e: FormEvent<HTMLFormElement>) => void add(e)}>
          <Field label={t("Benutzername")} htmlFor="new-username" hint={t("Buchstaben, Zahlen, Punkt, Unter- und Bindestrich.")}>
            <Input id="new-username" value={person.username} onChange={(e: { target: { value: string } }) => setPerson({ ...person, username: e.target.value })} autoComplete="off" autoCapitalize="none" required minLength={2} maxLength={40} />
          </Field>
          <Field label={t("Anzeigename")} htmlFor="new-displayname">
            <Input id="new-displayname" value={person.displayName} onChange={(e: { target: { value: string } }) => setPerson({ ...person, displayName: e.target.value })} autoComplete="off" maxLength={60} />
          </Field>
          <Field label={t("Startpasswort")} htmlFor="new-password" hint={t("Mindestens 8 Zeichen. Die Person kann es danach in ihren Einstellungen ändern.")}>
            <Input id="new-password" type="password" value={person.password} onChange={(e: { target: { value: string } }) => setPerson({ ...person, password: e.target.value })} autoComplete="new-password" required minLength={8} maxLength={200} />
          </Field>
          <Button type="submit" size="sm" loading={busy}>{t("Konto anlegen")}</Button>
        </form>
      ) : null}
      {users.error ? <ErrorBlock error={users.error} onRetry={users.reload} /> : null}
      {users.loading && !users.data ? <Spinner /> : null}
      <ul className="divide-y divide-line dark:divide-night-line">
        {users.data?.map((u) => (
          <li key={u.id} className="py-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-medium">
                  {u.username} <span className="font-normal text-forest-soft dark:text-night-muted">· {u.displayName}</span>
                </p>
                <p className="text-xs text-forest-soft dark:text-night-muted">{t("Angelegt ")}{dateLabel(u.createdAt)}{t(" · zuletzt geübt ")}{u.lastActive ? dateLabel(u.lastActive) : '–'}
                </p>
              </div>
              {u.isAdmin ? <Badge tone="green">{t("Admin")}</Badge> : null}
              {u.isSelf ? <Badge tone="outline">{t("Du")}</Badge> : null}
              <Button size="sm" variant="secondary" icon={LuKeyRound} onClick={() => open(u.id, 'password')} aria-expanded={action?.id === u.id && action.kind === 'password'}>{t("Passwort")}</Button>
              {u.isSelf ? null : (
                <Button
                  size="sm"
                  variant="secondary"
                  icon={u.isAdmin ? LuShieldOff : LuShield}
                  onClick={() =>
                    void run(async () => {
                      await post(`/api/admin/users/${u.id}/admin`, { isAdmin: !u.isAdmin });
                      return u.isAdmin ? t(`„${u.username}“ ist kein Admin mehr.`) : t(`„${u.username}“ ist jetzt Admin.`);
                    })
                  }
                >
                  {u.isAdmin ? t("Admin entziehen") : t("Zum Admin machen")}
                </Button>
              )}
              {u.isSelf ? null : (
                <Button size="sm" variant="danger" icon={LuTrash2} onClick={() => open(u.id, 'delete')} aria-expanded={action?.id === u.id && action.kind === 'delete'}>{t("Löschen")}</Button>
              )}
            </div>
            {action?.id === u.id ? (
              <form className="mt-3 flex flex-wrap items-center gap-2" onSubmit={submit(u)}>
                {action.kind === 'password' ? (
                  <>
                    <Input type="password" autoComplete="new-password" minLength={8} value={value} onChange={(e: { target: { value: string } }) => setValue(e.target.value)} placeholder={t("Neues Passwort (min. 8 Zeichen)")} aria-label={t(`Neues Passwort für ${u.username}`)} className="max-w-xs" />
                    <Button type="submit" size="sm" disabled={value.length < 8}>{t("Passwort setzen")}</Button>
                  </>
                ) : (
                  <>
                    <Input value={value} onChange={(e: { target: { value: string } }) => setValue(e.target.value)} placeholder={t("Zur Bestätigung LÖSCHEN eingeben")} aria-label={t(`Löschen von ${u.username} bestätigen`)} className="max-w-xs" />
                    <Button type="submit" size="sm" variant="danger" disabled={!isDeleteWord(value)}>{t("Endgültig löschen")}</Button>
                    <span className="w-full text-xs text-danger">{t("Löscht das Konto mit Lernfortschritt, Vokabeln und Gesprächen. Nicht rückgängig zu machen.")}</span>
                  </>
                )}
              </form>
            ) : null}
          </li>
        ))}
      </ul>
    </Card>
  );
}
