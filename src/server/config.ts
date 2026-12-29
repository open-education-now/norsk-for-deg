/**
 * Configuration exclusively on the server from environment variables or `.env`.
 * API keys never get into the client bundle (TECH-03).
 */
import fs from 'node:fs';
import path from 'node:path';
import * as z from 'zod';

function loadDotEnv(file: string): void {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || line.trim().startsWith('#')) continue;
    const key = m[1] as string;
    let value = (m[2] ?? '').trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

const num = (def: number) => z.coerce.number().default(def);
const bool = (def: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? def : ['1', 'true', 'yes', 'ja'].includes(v.toLowerCase())));

const schema = z.object({
  NODE_ENV: z.string().default('production'),
  HOST: z.string().default('127.0.0.1'),
  PORT: num(3000),
  DATABASE_PATH: z.string().default('./data/norsk.db'),
  // 1.1.0: learning data of the German course (own accounts, own progress)
  DATABASE_PATH_DE: z.string().default('./data/deutsch.db'),
  // 1.1.0: set by src/server/main.ts for a course server – it listens only on this port on 127.0.0.1
  INTERNAL_PORT: z.coerce.number().optional(),
  // Number of automatic daily backups at start (0 = off)
  BACKUP_KEEP: num(7),
  SESSION_TTL_DAYS: num(30),
  ALLOW_REGISTRATION: bool(true),
  COOKIE_SECURE: bool(false),
  // Further names under which the PC version may be opened (comma separated). Always allowed: localhost, IP addresses and
  // the name of this PC – everything else is refused (protection against foreign websites, see hostAllowed in http.ts).
  ALLOWED_HOSTS: z.string().default('').transform((v) => v.split(',').map((x) => x.trim()).filter(Boolean)),
  // Encrypted connection in the local network (for the microphone on phones): 'auto' = with HOST=0.0.0.0 create an own
  // local certificate and additionally offer https on HTTPS_PORT; 'on' = also only on the PC; 'off' = http only.
  HTTPS: z.enum(['auto', 'on', 'off']).default('auto'),
  // Own port for https (0.14.4) – PORT stays plain http so that phone browsers do not get stuck on the certificate
  HTTPS_PORT: num(3443),
  // 1.10.0: other devices may also sign in over plain http (their passwords can then be read in the Wi-Fi). HTTPS=off implies it.
  LAN_HTTP: bool(false),
  CERTS_DIR: z.string().default('./data/certs'),
  // AI provider: 'ollama' (local, open source, free), 'openai_compatible' (e.g. LM Studio,
  // llama.cpp server, vLLM), 'anthropic' (Claude, paid) or 'none'.
  // Not set: 'anthropic' if ANTHROPIC_API_KEY is set, otherwise 'none'.
  AI_PROVIDER: z.enum(['none', 'ollama', 'openai_compatible', 'anthropic']).optional(),
  AI_BASE_URL: z.string().optional(),
  AI_API_KEY: z.string().optional().transform((v) => (v && v.trim() ? v.trim() : undefined)),
  AI_MODEL: z.string().optional(),
  AI_MODEL_LIGHT: z.string().optional(),
  AI_JSON_MODE: bool(true),
  ANTHROPIC_API_KEY: z.string().optional().transform((v) => (v && v.trim() ? v.trim() : undefined)),
  ANTHROPIC_BASE_URL: z.string().default('https://api.anthropic.com'),
  ANTHROPIC_MODEL: z.string().default('claude-sonnet-5-5'),
  ANTHROPIC_MODEL_LIGHT: z.string().default('claude-haiku-5-5'),
  AI_TIMEOUT_MS: z.coerce.number().optional(),
  AI_PRICE_INPUT_PER_MTOK: z.coerce.number().optional(),
  AI_PRICE_OUTPUT_PER_MTOK: z.coerce.number().optional(),
  AI_PRICE_LIGHT_INPUT_PER_MTOK: z.coerce.number().optional(),
  AI_PRICE_LIGHT_OUTPUT_PER_MTOK: z.coerce.number().optional(),
  AI_RATE_LIMIT_PER_MINUTE: num(12),
  // Highest monthly AI budget (USD) an account may choose for itself in the settings (500 = as before this setting existed)
  AI_BUDGET_MAX_USD: z.coerce.number().min(0).default(500),
  // Monthly AI budget (USD) of all accounts and both courses together; 0 = no limit for the whole PC (only the one per account)
  AI_BUDGET_TOTAL_USD: z.coerce.number().min(0).default(0),
  // Speech output: 'auto' uses Piper (open source, local) if the program and voices
  // are available (scripts/setup-stimmen.ps1); otherwise the browser voices.
  TTS_PROVIDER: z.enum(['auto', 'piper', 'browser']).default('auto'),
  PIPER_PATH: z.string().optional(),
  PIPER_VOICES_DIR: z.string().default('./tools/piper/voices'),
  TTS_CACHE_DIR: z.string().default('./data/tts-cache'),
  TTS_CACHE_MAX_MB: num(500),
});

export type AiProviderKind = 'none' | 'ollama' | 'openai_compatible' | 'anthropic';

export interface AiConfig {
  provider: AiProviderKind;
  baseUrl: string;
  apiKey: string | undefined;
  model: string;
  modelLight: string;
  timeoutMs: number;
  jsonMode: boolean;
  /** USD per 1 million tokens; 0 for local models */
  prices: { main: { input: number; output: number }; light: { input: number; output: number } };
  /** true if no costs arise (local model) – then no budget lock */
  free: boolean;
}

export type Config = z.infer<typeof schema> & { root: string; aiConfigured: boolean; ai: AiConfig };

/** Defaults per provider. */
const DEFAULTS: Record<Exclude<AiProviderKind, 'none'>, { baseUrl: string; model: string; modelLight: string; timeoutMs: number; prices: AiConfig['prices'] }> = {
  ollama: {
    baseUrl: 'http://127.0.0.1:11434/v1',
    model: 'gemma3:12b',
    modelLight: 'gemma3:4b',
    timeoutMs: 180000,
    prices: { main: { input: 0, output: 0 }, light: { input: 0, output: 0 } },
  },
  openai_compatible: {
    baseUrl: 'http://127.0.0.1:8080/v1',
    model: 'local-model',
    modelLight: 'local-model',
    timeoutMs: 180000,
    prices: { main: { input: 0, output: 0 }, light: { input: 0, output: 0 } },
  },
  anthropic: {
    baseUrl: 'https://api.anthropic.com',
    model: 'claude-sonnet-5-5',
    modelLight: 'claude-haiku-5-5',
    timeoutMs: 30000,
    prices: { main: { input: 2, output: 10 }, light: { input: 0.1, output: 0.5 } },
  },
};

export function resolveAiConfig(p: z.infer<typeof schema>): AiConfig {
  const provider: AiProviderKind = p.AI_PROVIDER ?? (p.ANTHROPIC_API_KEY ? 'anthropic' : 'none');
  if (provider === 'none') {
    return { provider, baseUrl: '', apiKey: undefined, model: '–', modelLight: '–', timeoutMs: 30000, jsonMode: true, prices: { main: { input: 0, output: 0 }, light: { input: 0, output: 0 } }, free: true };
  }
  const d = DEFAULTS[provider];
  const prices = {
    main: { input: p.AI_PRICE_INPUT_PER_MTOK ?? d.prices.main.input, output: p.AI_PRICE_OUTPUT_PER_MTOK ?? d.prices.main.output },
    light: { input: p.AI_PRICE_LIGHT_INPUT_PER_MTOK ?? d.prices.light.input, output: p.AI_PRICE_LIGHT_OUTPUT_PER_MTOK ?? d.prices.light.output },
  };
  const isAnthropic = provider === 'anthropic';
  return {
    provider,
    baseUrl: (isAnthropic ? p.ANTHROPIC_BASE_URL : p.AI_BASE_URL) ?? d.baseUrl,
    apiKey: isAnthropic ? (p.ANTHROPIC_API_KEY ?? p.AI_API_KEY) : p.AI_API_KEY,
    model: p.AI_MODEL ?? (isAnthropic ? p.ANTHROPIC_MODEL : d.model),
    modelLight: p.AI_MODEL_LIGHT ?? (isAnthropic ? p.ANTHROPIC_MODEL_LIGHT : d.modelLight),
    timeoutMs: p.AI_TIMEOUT_MS ?? d.timeoutMs,
    jsonMode: p.AI_JSON_MODE,
    prices,
    free: [prices.main.input, prices.main.output, prices.light.input, prices.light.output].every((x) => x === 0),
  };
}

export function loadConfig(overrides: Record<string, string | undefined> = {}): Config {
  const root = process.cwd();
  loadDotEnv(path.join(root, '.env'));
  // Empty values (e.g. „AI_MODEL=“ in .env) count as not set → defaults apply
  const env = Object.fromEntries(Object.entries({ ...process.env, ...overrides }).filter(([, v]) => v !== undefined && v.trim() !== ''));
  const parsed = schema.parse(env);
  const ai = resolveAiConfig(parsed);
  const aiConfigured = ai.provider === 'anthropic' ? Boolean(ai.apiKey) : ai.provider !== 'none';
  return { ...parsed, root, aiConfigured, ai };
}
