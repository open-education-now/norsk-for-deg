/**
 * AI in the phone app/HTML version (0.31.0): the person enters their own API key in the settings.
 * Request of the owner; the rule „no keys in the frontend or source code“ still applies to keys of the project –
 * the app contains none. The key entered here
 *  - stays on this device (localStorage, or only until closing with „remember“ switched off),
 *  - is sent to nobody but the chosen provider, in a request header (never in an address),
 *  - is never part of the learning data: backups and the PC import do not contain it.
 */
export type AiProviderId = 'anthropic' | 'openai' | 'google' | 'mistral';

export interface AiKeySettings {
  provider: AiProviderId;
  key: string;
  model: string;
  /** false = only until the app is closed (sessionStorage) */
  remember: boolean;
}

export interface ProviderInfo {
  id: AiProviderId;
  /** product name as people know it */
  label: string;
  company: string;
  /** page where the person creates the key */
  keyUrl: string;
  baseUrl: string;
}

export const AI_PROVIDERS: ProviderInfo[] = [
  { id: 'anthropic', label: 'Claude', company: 'Anthropic', keyUrl: 'https://platform.claude.com/settings/keys', baseUrl: 'https://api.anthropic.com' },
  { id: 'openai', label: 'ChatGPT', company: 'OpenAI', keyUrl: 'https://platform.openai.com/api-keys', baseUrl: 'https://api.openai.com/v1' },
  { id: 'google', label: 'Gemini', company: 'Google', keyUrl: 'https://aistudio.google.com/apikey', baseUrl: 'https://generativelanguage.googleapis.com/v1beta' },
  { id: 'mistral', label: 'Mistral', company: 'Mistral AI', keyUrl: 'https://console.mistral.ai/api-keys', baseUrl: 'https://api.mistral.ai/v1' },
];
export const providerInfo = (id: AiProviderId): ProviderInfo => AI_PROVIDERS.find((p) => p.id === id) ?? AI_PROVIDERS[0]!;

const KEY = 'norsk.ki';
const USAGE = 'norsk.ki.verbrauch';

function read(store: 'localStorage' | 'sessionStorage', key: string): unknown {
  try {
    const raw = window[store].getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

export function aiKeySettings(): AiKeySettings | null {
  const v = (read('localStorage', KEY) ?? read('sessionStorage', KEY)) as Partial<AiKeySettings> | null;
  if (!v || typeof v.key !== 'string' || !v.key || typeof v.model !== 'string' || !v.model || !AI_PROVIDERS.some((p) => p.id === v.provider)) return null;
  return { provider: v.provider as AiProviderId, key: v.key, model: v.model, remember: v.remember !== false };
}

export function saveAiKeySettings(s: AiKeySettings | null): void {
  for (const store of ['localStorage', 'sessionStorage'] as const) {
    try {
      window[store].removeItem(KEY);
    } catch {
      /* no storage */
    }
  }
  if (!s) return;
  window[s.remember ? 'localStorage' : 'sessionStorage'].setItem(KEY, JSON.stringify(s));
}

/** Removes everything that could get into a header by accident (spaces, line breaks from copying). */
export const cleanKey = (raw: string): string => raw.replace(/[^\x21-\x7e]/g, '');

/** Only the last characters, to recognise the key – never show it completely. */
export const maskKey = (key: string): string => `••••${key.slice(-4)}`;

export interface AiUsage {
  month: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
}
const thisMonth = (): string => new Date().toISOString().slice(0, 7);

export function aiUsage(): AiUsage {
  const v = read('localStorage', USAGE) as AiUsage | null;
  return v && v.month === thisMonth() ? v : { month: thisMonth(), requests: 0, inputTokens: 0, outputTokens: 0 };
}
/** „Delete everything“: the numbers of this month go too. */
export function clearAiUsage(): void {
  try {
    window.localStorage.removeItem(USAGE);
  } catch {
    /* only a display */
  }
}
export function countUsage(inputTokens: number, outputTokens: number): void {
  const u = aiUsage();
  try {
    window.localStorage.setItem(USAGE, JSON.stringify({ month: u.month, requests: u.requests + 1, inputTokens: u.inputTokens + inputTokens, outputTokens: u.outputTokens + outputTokens }));
  } catch {
    /* only a display */
  }
}
