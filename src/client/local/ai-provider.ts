/**
 * Direct connection of the phone app to the AI provider with the person's own key (0.31.0).
 * All four providers allow requests from the browser (checked 2026-12-15 with preflight requests). Claude uses the same
 * adapter as the server; the others have the same chat format.
 */
import { AiUnavailableError, AnthropicProvider, type AiProvider, type AiRequest, type AiResponse } from '../../server/ai/provider.ts';
import { providerInfo, type AiKeySettings, type AiProviderId } from './ai-settings.ts';

const TIMEOUT_MS = 90_000;

function httpError(status: number): AiUnavailableError {
  if (status === 401 || status === 403) return new AiUnavailableError('Der API-Schlüssel wurde abgelehnt. Prüfe ihn unter Einstellungen → KI-Tutor.', 'http');
  if (status === 402) return new AiUnavailableError('Beim Anbieter ist kein Guthaben mehr vorhanden. Lade es dort auf.', 'http');
  if (status === 404) return new AiUnavailableError('Dieses Modell gibt es beim Anbieter nicht (mehr). Wähle unter Einstellungen → KI-Tutor ein anderes.', 'http');
  if (status === 429) return new AiUnavailableError('Das Limit beim Anbieter ist erreicht (zu viele Anfragen oder Guthaben aufgebraucht). Versuche es später noch einmal.', 'rate_limited');
  return new AiUnavailableError(`Die KI hat einen Fehler gemeldet (HTTP ${status}).`, 'http');
}

async function request(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
  } catch {
    if (controller.signal.aborted) throw new AiUnavailableError('Die KI hat nicht rechtzeitig geantwortet.', 'timeout');
    throw new AiUnavailableError('Die KI ist nicht erreichbar. Für den KI-Tutor brauchst du Internet.', 'network');
  } finally {
    clearTimeout(timer);
  }
}

/** Chat format of OpenAI, Google (compatible interface) and Mistral. */
class ChatProvider implements AiProvider {
  constructor(
    readonly name: AiProviderId,
    private readonly apiKey: string,
    private readonly url: string,
  ) {}

  async complete(req: AiRequest): Promise<AiResponse> {
    // thinking counts towards the limit for newer models – room on top, otherwise the answer is cut off
    const limit = req.maxTokens + 4000;
    const body = {
      model: req.model,
      messages: [{ role: 'system', content: req.system }, ...req.messages],
      response_format: { type: 'json_object' },
      ...(this.name === 'openai' ? { max_completion_tokens: limit } : { max_tokens: limit }),
    };
    const send = (b: object): Promise<Response> => request(this.url, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${this.apiKey}` }, body: JSON.stringify(b) });
    let res = await send(body);
    // some models do not know the JSON mode – the instructions ask for JSON anyway
    if (res.status === 400) res = await send({ model: body.model, messages: body.messages });
    if (!res.ok) throw httpError(res.status);
    const data = (await res.json()) as { choices?: { message?: { content?: string | { text?: string }[] } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number }; model?: string };
    const content = data.choices?.[0]?.message?.content ?? '';
    return {
      text: typeof content === 'string' ? content : content.map((c) => c.text ?? '').join(''),
      inputTokens: data.usage?.prompt_tokens ?? 0,
      outputTokens: data.usage?.completion_tokens ?? 0,
      model: data.model ?? req.model,
    };
  }
}

export function createProvider(s: Pick<AiKeySettings, 'provider' | 'key'>): AiProvider {
  const { baseUrl } = providerInfo(s.provider);
  if (s.provider === 'anthropic') return new AnthropicProvider(s.key, baseUrl, TIMEOUT_MS, true);
  return new ChatProvider(s.provider, s.key, `${baseUrl}${s.provider === 'google' ? '/openai' : ''}/chat/completions`);
}

/** Models that can chat – without image, sound and search models. */
const NOT_CHAT = /image|audio|realtime|transcribe|tts|whisper|embed|moderation|search|instruct|codex|dall|sora|live|ocr|aqa|robotics|computer-use|voxtral|deep-research/i;

/** Reads the available models – at the same time the check whether the key works. */
export async function listModels(provider: AiProviderId, key: string): Promise<string[]> {
  const { baseUrl } = providerInfo(provider);
  const headers: Record<string, string> =
    provider === 'anthropic'
      ? { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }
      : provider === 'google'
        ? { 'x-goog-api-key': key }
        : { authorization: `Bearer ${key}` };
  const path = provider === 'google' ? '/models?pageSize=200' : provider === 'anthropic' ? '/v1/models?limit=100' : '/models';
  const res = await request(`${baseUrl}${path}`, { headers });
  // Google answers a wrong key with 400
  if (!res.ok) throw httpError(provider === 'google' && res.status === 400 ? 401 : res.status);
  const data = (await res.json()) as { data?: { id: string; created?: number; capabilities?: { completion_chat?: boolean } }[]; models?: { name: string; supportedGenerationMethods?: string[] }[] };
  const list = data.data ?? [];
  let ids = list.map((m) => m.id);
  if (provider === 'google') ids = (data.models ?? []).filter((m) => m.supportedGenerationMethods?.includes('generateContent')).map((m) => m.name.replace(/^models\//, '')).filter((id) => id.startsWith('gemini'));
  if (provider === 'openai') ids = list.filter((m) => m.id.startsWith('gpt-')).sort((a, b) => (b.created ?? 0) - (a.created ?? 0)).map((m) => m.id);
  if (provider === 'mistral') ids = list.filter((m) => m.capabilities?.completion_chat !== false).map((m) => m.id);
  return [...new Set(ids)].filter((id) => !NOT_CHAT.test(id));
}

/** Suggested model: good Norwegian at a moderate price; the person can change it at any time. */
export function suggestModel(provider: AiProviderId, models: string[]): string {
  const wishes: Record<AiProviderId, RegExp[]> = {
    // same default as the PC version (.env.example)
    anthropic: [/^claude-sonnet-5-5$/, /^claude-sonnet/],
    openai: [/^gpt-[\d.]+$/, /^gpt-[\d.]+-mini$/],
    google: [/^gemini-flash-latest$/, /^gemini-[\d.]+-flash$/],
    mistral: [/^mistral-large-latest$/, /^mistral-medium-latest$/],
  };
  for (const w of wishes[provider]) {
    const hit = models.find((m) => w.test(m));
    if (hit) return hit;
  }
  return models[0] ?? '';
}
