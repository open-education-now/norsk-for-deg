/** Settings: profile, learning, AI mode & budget, appearance, export, deletion (TECH-06, DATA-03, UX-05). */
import { PrivacyLink } from './Privacy.tsx';
import { useState, type FormEvent } from 'react';
import { LuCompass, LuDownload, LuSave, LuTrash2, LuUpload } from 'react-icons/lu';
import { useApp, type Settings } from '../app-context.ts';
import { downloadFile, errorMessage, post, put } from '../lib/api.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Alert, Badge, Button, Card, Field, Input, PageHeader, Select } from '../components/ui.tsx';
import { UserAdmin } from '../components/UserAdmin.tsx';
import { PlacementSettings } from '../components/PlacementSettings.tsx';
import { VoiceSettings } from '../components/VoiceSettings.tsx';
import { PhoneAppCard } from '../components/PhoneAppCard.tsx';
import { LANG_LABELS, LANGS, locale, t, translated, type Lang } from '../i18n/index.ts';
import { useLang } from '../components/LanguageSwitch.tsx';
import { TOUR_RESTART_EVENT } from '../components/Tour.tsx';
import { APP_VERSION } from '../lib/app-update.ts';
import { setWinterDesign, winterDesignEnabled } from '../lib/season.ts';
import { instantCheck, setInstantCheck } from '../lib/exercise-prefs.ts';
import { markBackup } from '../lib/data-safety.ts';
import { navigate } from '../lib/router.tsx';

const PROVIDER_LABELS: Record<string, string> = translated({ ollama: 'Ollama', openai_compatible: 'Lokaler Modellserver', anthropic: 'Claude API' });

interface AiStatus {
  configured: boolean;
  provider: string;
  free: boolean;
  monthSpentUsd: number;
  monthlyBudgetUsd: number;
  budgetReached: boolean;
  monthRequests: number;
  monthInputTokens: number;
  monthOutputTokens: number;
  models: { main: string; light: string };
  pricesPerMTok: { main: { input: number; output: number }; light: { input: number; output: number } };
}

function Saved({ msg }: { msg: { tone: 'success' | 'danger'; text: string } | null }) {
  return msg ? <Alert tone={msg.tone}>{msg.text}</Alert> : null;
}

export function SettingsPage() {
  useDocumentTitle('Einstellungen');
  const { me, refreshMe } = useApp();
  const { setLang } = useLang();
  const ai = useApi<AiStatus>('/api/ai/status');
  const [s, setS] = useState<Settings>(me.settings as Settings);
  const [p, setP] = useState({ displayName: me.profile?.displayName ?? '', targetLevel: me.profile?.targetLevel ?? 'B2', goal: me.profile?.goal ?? '', profession: me.profile?.profession ?? '', interests: (me.profile?.interests ?? []).join(', ') });
  const [msgS, setMsgS] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const [msgP, setMsgP] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const [pw, setPw] = useState({ current: '', next: '' });
  const [msgPw, setMsgPw] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const [del, setDel] = useState({ scope: 'learning', confirm: '' });
  const [msgDel, setMsgDel] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const [msgImport, setMsgImport] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const [importing, setImporting] = useState(false);
  const local = me.mode === 'local';
  const [winter, setWinter] = useState(winterDesignEnabled);
  const [instant, setInstant] = useState(instantCheck);

  const saveSettings = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    try {
      await put('/api/settings', s);
      // The new default language applies immediately (even if it was switched at the top right before)
      if (s.uiLanguage && s.uiLanguage !== (me.settings?.uiLanguage ?? 'de')) setLang(s.uiLanguage);
      await refreshMe();
      ai.reload();
      setMsgS({ tone: 'success', text: t('Einstellungen gespeichert.') });
    } catch (err) {
      setMsgS({ tone: 'danger', text: errorMessage(err) });
    }
  };
  const saveProfile = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    try {
      await put('/api/profile', { ...p, interests: p.interests.split(',').map((x) => x.trim()).filter(Boolean) });
      await refreshMe();
      setMsgP({ tone: 'success', text: t('Profil gespeichert.') });
    } catch (err) {
      setMsgP({ tone: 'danger', text: errorMessage(err) });
    }
  };
  const num = (k: keyof Settings) => (e: { target: { value: string } }) => setS({ ...s, [k]: Number(e.target.value) });
  const str = (k: keyof Settings) => (e: { target: { value: string } }) => setS({ ...s, [k]: e.target.value });

  return (
    <>
      <PageHeader eyebrow={t("Einstellungen")} title={t("Einstellungen")} subtitle={t("Alles, was deine Lernumgebung betrifft – inklusive Datenexport und Kostenkontrolle.")} />
      {/* Jump links: the page is long (0.12.0) */}
      <nav aria-label={t('Abschnitte')} className="sticky top-14 z-20 -mx-1 mb-6 flex gap-1 overflow-x-auto bg-snow/90 px-1 py-2 backdrop-blur lg:top-0 lg:mr-24 dark:bg-night/90">
        {[
          ['s-profil', 'Profil & Ziel'],
          ['s-lernen', 'Lernen, KI & Darstellung'],
          ['s-stimme', 'Vorlesestimme'],
          ['s-einstufung', 'Einstufung'],
          ...(local ? [] : [['s-ki', 'KI-Nutzung']]),
          ['s-daten', 'Daten & Konto'],
          ...(me.user.isAdmin && !local ? [['s-benutzer', 'Benutzerverwaltung']] : []),
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => document.getElementById(id as string)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="shrink-0 rounded-full border border-line-strong px-3 py-1.5 text-sm hover:bg-sage-soft dark:border-night-line-strong dark:hover:bg-night-line">
            {t(label as string)}
          </button>
        ))}
      </nav>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card id="s-profil" className="scroll-mt-28">
          <h2 className="mb-4 font-semibold">{t("Profil & Ziel")}</h2>
          <form className="space-y-4" onSubmit={(e: FormEvent<HTMLFormElement>) => void saveProfile(e)}>
            <Field label={t("Anzeigename")} htmlFor="p-name">
              <Input id="p-name" value={p.displayName} onChange={(e: { target: { value: string } }) => setP({ ...p, displayName: e.target.value })} required maxLength={60} />
            </Field>
            <Field label={t("Zielniveau")} htmlFor="p-level" hint={t("A0 ist der Einstieg vor A1. Einstufungen sind Lernschätzungen, keine Zertifikate.")}>
              <Select id="p-level" value={p.targetLevel} onChange={(e: { target: { value: string } }) => setP({ ...p, targetLevel: e.target.value })}>
                {['A2', 'B1', 'B2', 'C1'].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </Select>
            </Field>
            <Field label={t("Ziel")} htmlFor="p-goal">
              <Input id="p-goal" value={p.goal} onChange={(e: { target: { value: string } }) => setP({ ...p, goal: e.target.value })} maxLength={300} />
            </Field>
            <Field label={t("Beruf / Branche")} htmlFor="p-prof" hint={t("Daraus erzeugt der KI-Tutor unter „Norwegen“ Fachwortschatz und Übungssituationen. Keine Arbeitgeberdaten nötig.")}>
              <Input id="p-prof" value={p.profession} onChange={(e: { target: { value: string } }) => setP({ ...p, profession: e.target.value })} maxLength={120} />
            </Field>
            <Field label={t("Interessen (kommagetrennt)")} htmlFor="p-int">
              <Input id="p-int" value={p.interests} onChange={(e: { target: { value: string } }) => setP({ ...p, interests: e.target.value })} />
            </Field>
            <Saved msg={msgP} />
            <Button type="submit" icon={LuSave}>{t("Profil speichern")}</Button>
          </form>
          {/* App tour (0.17.0) again */}
          <div className="mt-6 border-t border-line pt-4 dark:border-night-line">
            <p className="mb-2 text-sm text-forest-soft dark:text-night-muted">{t("Die kurze Tour zeigt dir noch einmal, wo du was findest.")}</p>
            <Button
              variant="secondary"
              icon={LuCompass}
              onClick={() => {
                void post('/api/tour', { done: false })
                  .then(() => refreshMe())
                  .then(() => {
                    window.dispatchEvent(new Event(TOUR_RESTART_EVENT));
                    navigate('/');
                  })
                  .catch((err: unknown) => setMsgP({ tone: 'danger', text: errorMessage(err) }));
              }}
            >{t("App-Tour noch einmal ansehen")}</Button>
          </div>
        </Card>

        <Card id="s-lernen" className="scroll-mt-28">
          <h2 className="mb-4 font-semibold">{t("Lernen, KI & Darstellung")}</h2>
          <form className="space-y-4" onSubmit={(e: FormEvent<HTMLFormElement>) => void saveSettings(e)}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Standard-Lernzeit (Min.)")} htmlFor="s-min">
                <Input id="s-min" type="number" min={1} max={240} value={s.defaultMinutes} onChange={num('defaultMinutes')} />
              </Field>
              <Field label={t("Neue Karten pro Tag")} htmlFor="s-new">
                <Input id="s-new" type="number" min={0} max={100} value={s.maxNewCards} onChange={num('maxNewCards')} />
              </Field>
              <Field label={t("Tagesziel (Min. pro Tag)")} htmlFor="s-goal" hint={t("Für die Anzeige auf der Übersicht. Die Lernserie zählt jeden Tag, an dem du übst.")}>
                <Input id="s-goal" type="number" min={1} max={240} value={s.dailyGoalMinutes ?? 10} onChange={num('dailyGoalMinutes')} />
              </Field>
            </div>
            {local ? null : (
              <>
            <Field label={t("KI-Modus")} htmlFor="s-ai" hint={t("Sparsam: kleines Modell, kürzere Antworten. Ausgewogen: kleines Modell für Bewertung/Generierung, großes für Tutor/Schreiben. Intensiv: großes Modell überall.")}>
              <Select id="s-ai" value={s.aiMode} onChange={str('aiMode')}>
                <option value="economy">{t("Sparsam")}</option>
                <option value="balanced">{t("Ausgewogen (Standard)")}</option>
                <option value="intensive">{t("Intensiv")}</option>
              </Select>
            </Field>
            <Field label={t("Korrekturmodus des Tutors")} htmlFor="s-corr">
              <Select id="s-corr" value={s.correctionMode} onChange={str('correctionMode')}>
                <option value="immediate">{t("Sofort korrigieren")}</option>
                <option value="end">{t("Am Gesprächsende („Gespräch auswerten“)")}</option>
                <option value="on_request">{t("Nur auf Wunsch")}</option>
              </Select>
            </Field>
            <Field label={t("Sprache des Tutors")} htmlFor="s-lang" hint={t("Erklärungen zu Korrekturen sind immer auf Deutsch. Auch direkt im KI-Tutor umschaltbar.")}>
              <Select id="s-lang" value={s.tutorLanguage ?? 'de'} onChange={str('tutorLanguage')}>
                <option value="de">{t("Deutsch – Erklärungen auf Deutsch, Norwegisch in Beispielen (Standard)")}</option>
                <option value="mixed">{t("Zweisprachig – erst Norwegisch, dann „Auf Deutsch:“")}</option>
                <option value="no">{t("Norwegisch üben – Antworten auf Norwegisch")}</option>
                <option value="auto">{t("Automatisch nach Niveau – bis A2 Deutsch, B1 zweisprachig, ab B2 Norwegisch")}</option>
              </Select>
            </Field>
            <Field label={t("Monatliches KI-Budget (USD, geschätzt)")} htmlFor="s-budget" hint={t("Bei Erreichen werden weitere kostenpflichtige KI-Anfragen gesperrt. Für lokale Modelle (Ollama) ohne Bedeutung.")}>
              <Input id="s-budget" type="number" min={0} max={500} step={0.5} value={s.monthlyBudgetUsd} onChange={num('monthlyBudgetUsd')} />
            </Field>
              </>
            )}
            <Field label={t("Standardsprache der Oberfläche")} htmlFor="s-ui-lang" hint={t("Gilt beim Start und nach jeder Anmeldung. Über die Flagge oben rechts kannst du jederzeit umschalten. Lerninhalte (Erklärungen, Grammatik, Übungen) bleiben Deutsch.")}>
              <Select id="s-ui-lang" value={s.uiLanguage ?? 'de'} onChange={(e: { target: { value: string } }) => setS({ ...s, uiLanguage: e.target.value as Lang })} data-testid="ui-language">
                {LANGS.map((l) => (
                  <option key={l} value={l}>
                    {LANG_LABELS[l]}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Farbschema")} htmlFor="s-theme">
                <Select id="s-theme" value={s.theme} onChange={str('theme')}>
                  <option value="light">{t("Hell")}</option>
                  <option value="dark">{t("Dunkel")}</option>
                  <option value="system">{t("System")}</option>
                </Select>
              </Field>
              <Field label={t("Schriftgröße")} htmlFor="s-font">
                <Select id="s-font" value={String(s.fontScale)} onChange={num('fontScale')}>
                  <option value="0.9">{t("Klein")}</option>
                  <option value="1">{t("Normal")}</option>
                  <option value="1.125">{t("Groß")}</option>
                  <option value="1.25">{t("Sehr groß")}</option>
                </Select>
              </Field>
            </div>
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" checked={s.reducedMotion} onChange={(e: { target: { checked: boolean } }) => setS({ ...s, reducedMotion: e.target.checked })} className="h-4 w-4 accent-[var(--color-fjord-strong)]" />{t("Animationen reduzieren")}</label>
            {/* 0.19.0: winter design – per device, applies at once */}
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={winter}
                onChange={(e: { target: { checked: boolean } }) => {
                  setWinter(e.target.checked);
                  setWinterDesign(e.target.checked);
                }}
                className="mt-0.5 h-4 w-4 accent-[var(--color-fjord-strong)]"
                data-testid="winter-design"
              />
              <span>
                {t("Winterliche Gestaltung")}
                <span className="block text-xs text-forest-soft dark:text-night-muted">{t("1. Dezember bis Ende Februar: Schneefall, Winterszene beim Radio, Adventskalender und Wintergrüße. Gilt sofort, nur auf diesem Gerät.")}</span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={instant}
                onChange={(e: { target: { checked: boolean } }) => {
                  setInstant(e.target.checked);
                  setInstantCheck(e.target.checked);
                }}
                className="mt-0.5 h-4 w-4 accent-[var(--color-fjord-strong)]"
                data-testid="instant-check"
              />
              <span>
                {t("Auswahlaufgaben sofort prüfen")}
                <span className="block text-xs text-forest-soft dark:text-night-muted">{t("Antippen genügt, ohne „Prüfen“. Schalte es aus, wenn du dich öfter vertippst. Gilt sofort, nur auf diesem Gerät.")}</span>
              </span>
            </label>
            <Saved msg={msgS} />
            <Button type="submit" icon={LuSave}>{t("Einstellungen speichern")}</Button>
          </form>
        </Card>

        <VoiceSettings id="s-stimme" />
        <PhoneAppCard id="s-handy" />
        <div id="s-einstufung" className="scroll-mt-28">
          <PlacementSettings />
        </div>

        <Card id="s-ki" className="scroll-mt-28">
          <h2 className="mb-4 font-semibold">{t("KI-Nutzung diesen Monat")}</h2>
          {local ? (
            <Alert tone="info">{t("Die HTML-Version enthält keine KI-Funktionen. Für KI-Tutor, Schreibfeedback und KI-Übungen nutze die Vollversion (npm start bzw. start.bat) – auf Wunsch mit einem kostenlosen lokalen Sprachmodell (Ollama).")}</Alert>
          ) : ai.data ? (
            <div className="space-y-3 text-sm">
              <p>{t("Status: ")}{ai.data.configured ? <Badge tone="success">{PROVIDER_LABELS[ai.data.provider] ?? ai.data.provider}</Badge> : <Badge tone="sand">{t("nicht konfiguriert")}</Badge>}
                {ai.data.configured && ai.data.free ? <Badge tone="green" className="ml-2">{t("kostenlos · lokal")}</Badge> : null}
                {ai.data.budgetReached ? <Badge tone="danger" className="ml-2">{t("Budget erreicht")}</Badge> : null}
              </p>
              <p>
                {ai.data.free ? null : (
                  <>{t("Geschätzte Kosten: ")}<strong>{ai.data.monthSpentUsd.toFixed(4)}{t(" USD")}</strong>{t(" von ")}{ai.data.monthlyBudgetUsd.toFixed(2)}{t(" USD ·")}{' '}
                  </>
                )}
                {ai.data.monthRequests}{t(" Anfragen · ")}{ai.data.monthInputTokens.toLocaleString(locale())}{t(" Eingabe- / ")}{ai.data.monthOutputTokens.toLocaleString(locale())}{t(" Ausgabe-Tokens")}</p>
              {ai.data.configured ? (
                <p className="text-xs text-forest-soft dark:text-night-muted">{t("Modelle: ")}{ai.data.models.main}{t(" (groß) und ")}{ai.data.models.light}{t(" (klein).")}{' '}
                  {ai.data.free ? t("Läuft auf deinem eigenen Rechner – keine Kosten, keine Datenübertragung an Dritte. Open-Source-Modelle machen im Norwegischen mehr Fehler als große kommerzielle Modelle; KI-Bewertungen sind gekennzeichnet und korrigierbar.") : t("Alle Kosten sind Schätzungen; maßgeblich ist die Abrechnung des Anbieters. Preise sind in .env konfigurierbar.")}
                </p>
              ) : (
                <Alert tone="info">{t("Zum Aktivieren in ")}<code>.env</code>{t(" eintragen: ")}<code>AI_PROVIDER=ollama</code>{t(" (kostenloses lokales Modell, siehe README) oder einen Claude-Schlüssel. Danach die App neu starten.")}</Alert>
              )}
            </div>
          ) : null}
        </Card>

        <Card id="s-daten" className="scroll-mt-28">
          <h2 className="mb-1 font-semibold">{t("Deine Daten")}</h2>
          <p className="mb-4 text-sm">
            <PrivacyLink className="text-sm text-fjord-strong underline underline-offset-2 dark:text-sage" /> {t('– was mit deinen Daten passiert')}
          </p>
          <div className="space-y-5">
            {local ? (
              <Alert tone="warning" title={t("Deine Daten liegen nur in diesem Browser")}>{t("Wenn du Browserdaten (Verlauf, Websitedaten) löschst oder einen anderen Browser nutzt, ist dein Fortschritt dort nicht vorhanden. Exportiere regelmäßig ein Backup – z. B. einmal pro Woche – und speichere es z. B. in OneDrive.")}</Alert>
            ) : null}
            <div>
              <p className="mb-2 text-sm">{local ? t("Backup mit deinem kompletten Lernstand (zum Wiederherstellen oder Umziehen in einen anderen Browser).") : t("Vollständiger Export aller Lerndaten als JSON (Versuche, Karten, Reviews, Sitzungen, Fehler, Gespräche, KI-Nutzung).")}</p>
              <Button variant="secondary" icon={LuDownload} onClick={() => void downloadFile('/api/export', `norsk-${local ? 'backup' : 'export'}-${new Date().toISOString().slice(0, 10)}.json`, 'application/json').then(() => (local ? markBackup() : undefined))}>
                {local ? t("Backup herunterladen") : t("JSON-Export herunterladen")}
              </Button>
            </div>
            {local ? (
              <div className="space-y-2">
                <p className="text-sm font-medium">{t("Backup wiederherstellen")}</p>
                <p className="text-xs text-forest-soft dark:text-night-muted">{t("Ersetzt den aktuellen Lernstand in diesem Browser vollständig durch die Sicherung.")}</p>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-medium hover:bg-sage-soft dark:border-night-line dark:bg-night-card">
                  <LuUpload className="h-4 w-4" aria-hidden />{t(" Backup-Datei wählen")}<input
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    onChange={async (e: { target: { files: FileList | null; value: string } }) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      try {
                        const data: unknown = JSON.parse(await file.text());
                        await post('/api/local/import', data);
                        await refreshMe();
                        setMsgImport({ tone: 'success', text: t('Backup wiederhergestellt.') });
                      } catch (err) {
                        setMsgImport({ tone: 'danger', text: err instanceof SyntaxError ? t('Die Datei ist kein gültiges JSON.') : errorMessage(err) });
                      }
                    }}
                  />
                </label>
                <Saved msg={msgImport} />
              </div>
            ) : (
              // 0.29.0: progress from the phone app – added to this account, nothing is replaced
              <div className="space-y-2 border-t border-line pt-4 dark:border-night-line" data-testid="phone-import">
                <p className="text-sm font-medium">{t("Lernstand vom Handy übernehmen")}</p>
                <p className="text-xs text-forest-soft dark:text-night-muted">{t("Lade in der Handy-App unter „Einstellungen“ das Backup herunter und bring die Datei auf diesen PC. Sie ergänzt dein Konto: Was du hier schon gelernt hast, bleibt erhalten. Du kannst das jederzeit mit einem neueren Backup wiederholen. In der Gegenrichtung (PC → Handy) geht es noch nicht.")}</p>
                <label className={`inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-medium dark:border-night-line dark:bg-night-card ${importing ? 'opacity-60' : 'cursor-pointer hover:bg-sage-soft'}`}>
                  <LuUpload className="h-4 w-4" aria-hidden />{importing ? t("Wird übernommen …") : t("Backup-Datei wählen")}<input
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    disabled={importing}
                    onChange={async (e: { target: { files: FileList | null; value: string } }) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      setImporting(true);
                      setMsgImport(null);
                      try {
                        const data: unknown = JSON.parse(await file.text());
                        if ((data as { format?: unknown } | null)?.format !== 'norsk-local-backup') throw new Error(t('Das ist keine Sicherung der Handy-App.'));
                        const r = await post<{ lessons: number; answers: number; words: number; cards: number }>('/api/import/phone', data, { timeoutMs: 180_000 });
                        await refreshMe();
                        setMsgImport({ tone: 'success', text: r.lessons + r.answers + r.words + r.cards === 0 ? t('Alles war schon übernommen – nichts Neues in dieser Datei.') : t('Übernommen: {0} abgeschlossene Lektionen, {1} Antworten, {2} Wörter.', { 0: r.lessons, 1: r.answers, 2: r.words }) });
                      } catch (err) {
                        setMsgImport({ tone: 'danger', text: err instanceof SyntaxError ? t('Die Datei ist kein gültiges JSON.') : errorMessage(err) });
                      } finally {
                        setImporting(false);
                      }
                    }}
                  />
                </label>
                <Saved msg={msgImport} />
              </div>
            )}
            {local ? null : (
            <form
              className="space-y-3 border-t border-line pt-4 dark:border-night-line"
              onSubmit={async (e: FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                try {
                  await post('/api/account/change-password', pw);
                  setPw({ current: '', next: '' });
                  setMsgPw({ tone: 'success', text: t('Passwort geändert.') });
                } catch (err) {
                  setMsgPw({ tone: 'danger', text: errorMessage(err) });
                }
              }}
            >
              <p className="text-sm font-medium">{t("Passwort ändern")}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input type="password" placeholder={t("Aktuelles Passwort")} aria-label={t("Aktuelles Passwort")} value={pw.current} onChange={(e: { target: { value: string } }) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" />
                <Input type="password" placeholder={t("Neues Passwort (min. 8)")} aria-label={t("Neues Passwort")} value={pw.next} onChange={(e: { target: { value: string } }) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" minLength={8} />
              </div>
              <Saved msg={msgPw} />
              <Button type="submit" variant="secondary" size="sm" disabled={!pw.current || pw.next.length < 8}>{t("Passwort ändern")}</Button>
            </form>
            )}
            <form
              className="space-y-3 border-t border-line pt-4 dark:border-night-line"
              onSubmit={async (e: FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                try {
                  await post('/api/account/delete', del);
                  if (del.scope === 'account') window.location.href = '/';
                  else {
                    setMsgDel({ tone: 'success', text: t('Alle Lerndaten wurden gelöscht. Dein Konto und deine Einstellungen bleiben erhalten.') });
                    setDel({ ...del, confirm: '' });
                  }
                } catch (err) {
                  setMsgDel({ tone: 'danger', text: errorMessage(err) });
                }
              }}
            >
              <p className="text-sm font-medium text-danger">{t("Daten löschen")}</p>
              <Select value={del.scope} onChange={(e: { target: { value: string } }) => setDel({ ...del, scope: e.target.value })} aria-label={t("Umfang der Löschung")}>
                <option value="learning">{t("Nur Lerndaten löschen (Konto bleibt)")}</option>
                <option value="account">{t("Konto vollständig löschen")}</option>
              </Select>
              <Input value={del.confirm} onChange={(e: { target: { value: string } }) => setDel({ ...del, confirm: e.target.value })} placeholder={t("Zur Bestätigung LÖSCHEN eingeben")} aria-label={t("Bestätigung")} />
              <Saved msg={msgDel} />
              <Button type="submit" variant="danger" size="sm" icon={LuTrash2} disabled={del.confirm !== 'LÖSCHEN'}>{t("Endgültig löschen")}</Button>
              <p className="text-xs text-forest-soft dark:text-night-muted">{local ? t("Tipp: Vorher ein Backup herunterladen.") : <>{t("Tipp: Vorher exportieren. Sicherung der gesamten Datenbank: ")}<code>npm run db:backup</code>.</>}</p>
            </form>
          </div>
        </Card>
        {me.user.isAdmin && !local ? (
          <div id="s-benutzer" className="scroll-mt-28 lg:col-span-2">
            <UserAdmin />
          </div>
        ) : null}
        <Card className="bg-transparent shadow-none lg:col-span-2">
          <p className="text-xs text-forest-soft dark:text-night-muted">{t('App-Version {0}', { 0: APP_VERSION })} · {t("Lerninhalte Version ")}{me.content.version}. {t(me.content.source)}
          </p>
        </Card>
      </div>
    </>
  );
}
