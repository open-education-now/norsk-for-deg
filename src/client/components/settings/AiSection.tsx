/**
 * Settings area „KI-Tutor“ (0.31.0). Phone app/HTML version: connect the own API key (local/ai-settings.ts).
 * PC version: mode, budget and usage of the AI configured in `.env`. Both: language and corrections of the tutor.
 */
import { course } from '../../../course/current.ts';
import { useState, type FormEvent } from 'react';
import { LuExternalLink, LuKeyRound, LuPlugZap, LuShieldCheck, LuSparkles, LuTrash2 } from 'react-icons/lu';
import { useApp } from '../../app-context.ts';
import { useApi } from '../../lib/hooks.ts';
import { navigate } from '../../lib/router.tsx';
import { AI_PROVIDERS, aiKeySettings, aiUsage, cleanKey, maskKey, providerInfo, saveAiKeySettings, type AiProviderId } from '../../local/ai-settings.ts';
import { AiUnavailableError } from '../../../ai/provider.ts';
import { locale, t, translated } from '../../i18n/index.ts';
import { Alert, Badge, Button, Card, Field, Input } from '../ui.tsx';
import { Choice, Group, onRadioGroupKey, Toggle, useSettings } from './common.tsx';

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
}

// ───────────── Own key (phone app, HTML version) ─────────────

function Safety() {
  return (
    <details className="rounded-xl border border-line px-4 py-2 text-sm dark:border-night-line">
      <summary className="flex min-h-9 cursor-pointer items-center gap-2 font-medium">
        <LuShieldCheck className="h-4 w-4 text-fjord-strong dark:text-sage" aria-hidden /> {t('Was passiert mit meinem Schlüssel?')}
      </summary>
      <ul className="mt-1 list-disc space-y-1.5 pb-2 pl-5 text-forest-soft dark:text-night-muted">
        <li>{t('Er bleibt auf diesem Gerät und geht nur an den Anbieter, den du auswählst – nicht an uns. In deinen Backups steht er nicht.')}</li>
        <li>{t('Er liegt unverschlüsselt im Speicher des Browsers. Wer dein entsperrtes Gerät benutzt, könnte ihn auslesen. Trage ihn deshalb nur auf deinem eigenen Gerät ein.')}</li>
        <li>{t('Lege beim Anbieter einen eigenen Schlüssel nur für diese App an und setze dort ein monatliches Ausgabenlimit. Geht das Gerät verloren, sperrst du den Schlüssel beim Anbieter.')}</li>
        <li>{t('An den Anbieter gehen: deine Nachrichten und Texte, dein Anzeigename, Niveau, Ziel, Beruf, letzte Fehler und einige gelernte Wörter. Es gelten seine Bedingungen.')}</li>
      </ul>
    </details>
  );
}

function ConnectKey({ onDone, onCancel }: { onDone: () => void; onCancel?: () => void }) {
  const [provider, setProvider] = useState<AiProviderId>('anthropic');
  const [key, setKey] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const info = providerInfo(provider);
  const connect = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const clean = cleanKey(key);
      // reading the models is free and at the same time the check of the key
      const { listModels, suggestModel } = await import('../../local/ai-provider.ts');
      const models = await listModels(provider, clean);
      if (!models.length) throw new AiUnavailableError('Mit diesem Schlüssel ist kein passendes Modell verfügbar.', 'http');
      saveAiKeySettings({ provider, key: clean, model: suggestModel(provider, models), remember });
      setKey('');
      onDone();
    } catch (err) {
      setError(err instanceof AiUnavailableError ? t(err.message) : t('Das hat nicht geklappt. Prüfe deine Verbindung und versuche es noch einmal.'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="space-y-5" onSubmit={(e: FormEvent<HTMLFormElement>) => void connect(e)} data-testid="ai-connect">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t('1. Anbieter wählen')}</legend>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t('Anbieter')} onKeyDown={onRadioGroupKey}>
          {AI_PROVIDERS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={provider === p.id}
              onClick={() => {
                setProvider(p.id);
                setError('');
              }}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${provider === p.id ? 'border-fjord-strong bg-sage ring-1 ring-fjord-strong dark:bg-fjord/30' : 'border-line-strong bg-white hover:bg-sage-soft dark:border-night-line-strong dark:bg-night dark:hover:bg-night-line'}`}
            >
              <span className="block text-sm font-semibold">{p.label}</span>
              <span className="block text-xs text-forest-soft dark:text-night-muted">{p.company}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <div className="text-sm">
        <p className="mb-1.5 font-medium">{t('2. Schlüssel beim Anbieter erstellen')}</p>
        <p className="mb-2 text-forest-soft dark:text-night-muted">{t('Du brauchst ein Konto mit Guthaben oder hinterlegter Zahlung. Ein Abo der jeweiligen Chat-App gilt hier nicht. Der Anbieter rechnet nach Nutzung direkt mit dir ab.')}</p>
        <a href={info.keyUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-medium text-fjord-strong hover:underline dark:text-sage">
          <LuExternalLink className="h-4 w-4" aria-hidden /> {t('Schlüssel bei {0} erstellen', { 0: info.company })}
        </a>
      </div>
      <Field label={t('3. Schlüssel hier einfügen')} htmlFor="ai-key">
        <Input id="ai-key" type="password" value={key} onChange={(e: { target: { value: string } }) => setKey(e.target.value)} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} required placeholder={t('API-Schlüssel')} />
      </Field>
      <Toggle label={t('Auf diesem Gerät merken')} hint={t('Aus: Der Schlüssel wird vergessen, sobald du die App schließt.')} checked={remember} onChange={setRemember} />
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" icon={LuPlugZap} loading={busy} disabled={cleanKey(key).length < 8} className="w-full sm:w-auto">{t('Prüfen und verbinden')}</Button>
        {onCancel ? <Button variant="ghost" onClick={onCancel}>{t('Abbrechen')}</Button> : null}
      </div>
    </form>
  );
}

function Connected({ onChange }: { onChange: () => void }) {
  const s = aiKeySettings();
  const [models, setModels] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!s) return null;
  const usage = aiUsage();
  const load = async (): Promise<void> => {
    setBusy(true);
    setError('');
    try {
      const { listModels } = await import('../../local/ai-provider.ts');
      setModels(await listModels(s.provider, s.key));
    } catch (err) {
      setError(err instanceof AiUnavailableError ? t(err.message) : t('Das hat nicht geklappt. Prüfe deine Verbindung und versuche es noch einmal.'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-4" data-testid="ai-connected">
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <Badge tone="success">{t('verbunden')}</Badge>
        <span className="font-medium">{providerInfo(s.provider).label}</span>
        <span className="text-forest-soft dark:text-night-muted">{t('Schlüssel {0}', { 0: maskKey(s.key) })}</span>
      </p>
      {models ? (
        <Choice
          id="ai-model"
          label={t('Modell')}
          hint={t('Größere Modelle können besser Norwegisch, kosten aber mehr pro Nachricht.')}
          value={s.model}
          options={models.map((m) => [m, m] as const)}
          onChange={(m) => {
            saveAiKeySettings({ ...s, model: m });
            onChange();
          }}
        />
      ) : (
        <p className="text-sm">
          {t('Modell: {0}', { 0: s.model })}{' '}
          <button type="button" onClick={() => void load()} disabled={busy} className="font-medium text-fjord-strong underline-offset-2 hover:underline dark:text-sage">{busy ? t('Lädt …') : t('ändern')}</button>
        </p>
      )}
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <p className="text-sm text-forest-soft dark:text-night-muted">
        {t('Diesen Monat auf diesem Gerät: {0} Anfragen, etwa {1} Tokens. Die Kosten siehst du beim Anbieter.', { 0: usage.requests, 1: (usage.inputTokens + usage.outputTokens).toLocaleString(locale()) })}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button icon={LuSparkles} onClick={() => navigate('/tutor')}>{t('Zum KI-Tutor')}</Button>
        <Button
          variant="ghost"
          icon={LuTrash2}
          onClick={() => {
            saveAiKeySettings(null);
            onChange();
          }}
        >{t('Schlüssel entfernen')}</Button>
      </div>
    </div>
  );
}

function OwnKey() {
  const { me, refreshMe } = useApp();
  const changed = (): void => void refreshMe();
  return (
    <Card data-testid="ai-own-key">
      <h2 className="mb-1 flex items-center gap-2 font-semibold">
        <LuKeyRound className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden /> {me.ai.configured ? t('Deine KI-Verbindung') : t('KI-Tutor einrichten')}
      </h2>
      <p className="mb-5 text-sm text-forest-soft dark:text-night-muted">{t('Der KI-Tutor erklärt, korrigiert deine Texte und übt Gespräche mit dir. Er ist freiwillig und braucht Internet – alles andere funktioniert ohne.')}</p>
      {me.ai.configured ? <Connected onChange={changed} /> : <ConnectKey onDone={changed} />}
      <div className="mt-5">
        <Safety />
      </div>
    </Card>
  );
}

// ───────────── AI on the PC ─────────────

function ServerAi({ onMode, mode, budget, onBudget }: { mode: 'economy' | 'balanced' | 'intensive'; onMode: (m: 'economy' | 'balanced' | 'intensive') => void; budget: number; onBudget: (n: number) => void }) {
  const ai = useApi<AiStatus>('/api/ai/status').data;
  if (!ai) return null;
  return (
    <>
      <Group title={t('KI-Nutzung diesen Monat')}>
        <div className="space-y-3 text-sm">
          <p>
            {t('Status: ')}{ai.configured ? <Badge tone="success">{PROVIDER_LABELS[ai.provider] ?? ai.provider}</Badge> : <Badge tone="sand">{t('nicht konfiguriert')}</Badge>}
            {ai.configured && ai.free ? <Badge tone="green" className="ml-2">{t('kostenlos · lokal')}</Badge> : null}
            {ai.budgetReached ? <Badge tone="danger" className="ml-2">{t('Budget erreicht')}</Badge> : null}
          </p>
          <p>
            {ai.free ? null : (
              <>{t('Geschätzte Kosten: ')}<strong>{ai.monthSpentUsd.toFixed(4)}{t(' USD')}</strong>{t(' von ')}{ai.monthlyBudgetUsd.toFixed(2)}{t(' USD ·')}{' '}</>
            )}
            {ai.monthRequests}{t(' Anfragen · ')}{ai.monthInputTokens.toLocaleString(locale())}{t(' Eingabe- / ')}{ai.monthOutputTokens.toLocaleString(locale())}{t(' Ausgabe-Tokens')}
          </p>
          {ai.configured ? (
            <p className="text-xs text-forest-soft dark:text-night-muted">{t('Modelle: ')}{ai.models.main}{t(' (groß) und ')}{ai.models.light}{t(' (klein).')}{' '}
              {ai.free ? (course().id === 'de' ? t('Läuft auf deinem eigenen Rechner – keine Kosten, keine Datenübertragung an Dritte. Open-Source-Modelle machen im Deutschen mehr Fehler als große kommerzielle Modelle; KI-Bewertungen sind gekennzeichnet und korrigierbar.') : t('Läuft auf deinem eigenen Rechner – keine Kosten, keine Datenübertragung an Dritte. Open-Source-Modelle machen im Norwegischen mehr Fehler als große kommerzielle Modelle; KI-Bewertungen sind gekennzeichnet und korrigierbar.')) : t('Alle Kosten sind Schätzungen; maßgeblich ist die Abrechnung des Anbieters. Preise sind in .env konfigurierbar.')}
            </p>
          ) : (
            <Alert tone="info">{t('Zum Aktivieren in ')}<code>.env</code>{t(' eintragen: ')}<code>AI_PROVIDER=ollama</code>{t(' (kostenloses lokales Modell, siehe README) oder einen Claude-Schlüssel. Danach die App neu starten.')}</Alert>
          )}
        </div>
      </Group>
      <Group title={t('Leistung und Kosten')}>
        <Choice
          id="s-ai"
          label={t('KI-Modus')}
          hint={t('Sparsam: kleines Modell, kürzere Antworten. Ausgewogen: kleines Modell für Bewertung/Generierung, großes für Tutor/Schreiben. Intensiv: großes Modell überall.')}
          value={mode}
          options={[['economy', t('Sparsam')], ['balanced', t('Ausgewogen (Standard)')], ['intensive', t('Intensiv')]] as const}
          onChange={onMode}
        />
        {ai.free ? null : (
          <Choice id="s-budget" label={t('Monatliches KI-Budget (USD, geschätzt)')} hint={t('Bei Erreichen werden weitere kostenpflichtige KI-Anfragen gesperrt. Für lokale Modelle (Ollama) ohne Bedeutung.')} value={budget} options={[0, 1, 2, 5, 10, 20, 50].map((n) => [n, `${n} USD`] as const)} onChange={onBudget} />
        )}
      </Group>
    </>
  );
}

export function AiSection() {
  const { me } = useApp();
  const { s, change, status } = useSettings();
  const local = me.mode === 'local';
  return (
    <>
      {local ? <OwnKey /> : <ServerAi mode={s.aiMode} onMode={(aiMode) => void change({ aiMode })} budget={s.monthlyBudgetUsd} onBudget={(monthlyBudgetUsd) => void change({ monthlyBudgetUsd })} />}
      {local && !me.ai.configured ? null : (
        <Group title={t('So spricht der Tutor mit dir')}>
          <Choice
            id="s-lang"
            label={t('Sprache des Tutors')}
            hint={t('Erklärungen zu Korrekturen sind immer auf Deutsch. Auch direkt im KI-Tutor umschaltbar.')}
            value={s.tutorLanguage ?? 'de'}
            options={[
              ['de', t('Deutsch – Erklärungen auf Deutsch, Norwegisch in Beispielen (Standard)')],
              ['mixed', t('Zweisprachig – erst Norwegisch, dann „Auf Deutsch:“')],
              ['no', t('Norwegisch üben – Antworten auf Norwegisch')],
              ['auto', t('Automatisch nach Niveau – bis A2 Deutsch, B1 zweisprachig, ab B2 Norwegisch')],
            ] as const}
            onChange={(tutorLanguage) => void change({ tutorLanguage })}
          />
          <Choice
            id="s-corr"
            label={t('Korrekturmodus des Tutors')}
            value={s.correctionMode}
            options={[['immediate', t('Sofort korrigieren')], ['end', t('Am Gesprächsende („Gespräch auswerten“)')], ['on_request', t('Nur auf Wunsch')]] as const}
            onChange={(correctionMode) => void change({ correctionMode })}
          />
        </Group>
      )}
      {status}
    </>
  );
}
