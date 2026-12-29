/**
 * Exchangeable AI provider (TECH-03). The Claude adapter talks to the Messages API
 * via fetch – without an SDK dependency. On the PC the key stays on the server; in the phone app the person enters
 * their own key, which stays on the device (client/local/ai-settings.ts, 0.31.0).
 */
export interface AiMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiRequest {
  model: string;
  system: string;
  messages: AiMessage[];
  maxTokens: number;
  temperature?: number;
  signal?: AbortSignal;
  /** Intermediate states (raw text generated so far) – only providers with streaming call this (0.15.0) */
  onDelta?: (textSoFar: string) => void;
}

export interface AiResponse {
  text: string;
  inputTokens: number;
  outputTokens: number;
  model: string;
}

export interface AiProvider {
  readonly name: string;
  complete(req: AiRequest): Promise<AiResponse>;
}

export class AiUnavailableError extends Error {
  constructor(
    message: string,
    readonly reason: 'not_configured' | 'timeout' | 'http' | 'network' | 'budget' | 'invalid_output' | 'rate_limited',
  ) {
    super(message);
  }
}

/**
 * Claude models from 4.6 on think before they answer and take „effort“ instead of a temperature. The thinking counts
 * towards max_tokens – therefore low effort and room on top, otherwise the JSON answer would be cut off (0.31.0).
 */
const THINKING_HEADROOM = 4000;
const takesEffort = (model: string): boolean => !/haiku-4|sonnet-4-5|-3-/.test(model);

export class AnthropicProvider implements AiProvider {
  readonly name = 'anthropic';
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string,
    private readonly timeoutMs: number,
    /** phone app: the request comes directly from the browser with the person's own key */
    private readonly fromBrowser = false,
  ) {}

  async complete(req: AiRequest): Promise<AiResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    req.signal?.addEventListener('abort', () => controller.abort());
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl.replace(/\/$/, '')}/v1/messages`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': this.apiKey, 'anthropic-version': '2023-06-01', ...(this.fromBrowser ? { 'anthropic-dangerous-direct-browser-access': 'true' } : {}) },
        // no temperature: the Messages API rejects it since 2026-10-21 (0.31.0)
        body: JSON.stringify({
          model: req.model,
          max_tokens: req.maxTokens + (takesEffort(req.model) ? THINKING_HEADROOM : 0),
          // the long instructions stay the same within a conversation – cached they cost a fraction
          system: [{ type: 'text', text: req.system, cache_control: { type: 'ephemeral' } }],
          messages: req.messages,
          ...(takesEffort(req.model) ? { output_config: { effort: 'low' } } : {}),
        }),
        signal: controller.signal,
        // from the browser: no cookies and no address of the page, as for the other providers (client/local/ai-provider.ts)
        ...(this.fromBrowser ? ({ credentials: 'omit', referrerPolicy: 'no-referrer' } as const) : {}),
      });
    } catch (err) {
      clearTimeout(timer);
      if (controller.signal.aborted) throw new AiUnavailableError('Die KI hat nicht rechtzeitig geantwortet.', 'timeout');
      throw new AiUnavailableError('Die KI ist gerade nicht erreichbar.', 'network');
    }
    clearTimeout(timer);
    if (!res.ok) {
      // Do not pass the API's error text on unfiltered (could contain details)
      if (res.status === 429) throw new AiUnavailableError('Die KI ist ausgelastet (Rate Limit). Bitte später erneut versuchen.', 'rate_limited');
      if (res.status === 401 || res.status === 403) throw new AiUnavailableError('Der API-Schlüssel wurde abgelehnt. Bitte die Konfiguration prüfen.', 'http');
      throw new AiUnavailableError(`Die KI hat einen Fehler gemeldet (HTTP ${res.status}).`, 'http');
    }
    const data = (await res.json()) as { content?: { type: string; text?: string }[]; stop_reason?: string; usage?: { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number }; model?: string };
    if (data.stop_reason === 'refusal') throw new AiUnavailableError('Die KI möchte darauf nicht antworten. Formuliere es bitte anders.', 'invalid_output');
    const text = (data.content ?? [])
      .filter((c) => c.type === 'text')
      .map((c) => c.text ?? '')
      .join('');
    const u = data.usage;
    return { text, inputTokens: (u?.input_tokens ?? 0) + (u?.cache_creation_input_tokens ?? 0) + (u?.cache_read_input_tokens ?? 0), outputTokens: data.usage?.output_tokens ?? 0, model: data.model ?? req.model };
  }
}

/**
 * Open-source models via an OpenAI-compatible interface (/v1/chat/completions):
 * Ollama, LM Studio, llama.cpp server, vLLM. Typically runs locally – free of charge,
 * the data does not leave your own computer.
 */
export class OpenAICompatibleProvider implements AiProvider {
  constructor(
    readonly name: string,
    private readonly baseUrl: string,
    private readonly timeoutMs: number,
    private readonly apiKey: string | undefined,
    private readonly jsonMode: boolean,
  ) {}

  async complete(req: AiRequest): Promise<AiResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    req.signal?.addEventListener('abort', () => controller.abort());
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(this.apiKey ? { authorization: `Bearer ${this.apiKey}` } : {}) },
        body: JSON.stringify({
          model: req.model,
          messages: [{ role: 'system', content: req.system }, ...req.messages],
          max_tokens: req.maxTokens,
          stream: Boolean(req.onDelta),
          ...(req.onDelta ? { stream_options: { include_usage: true } } : {}),
          ...(req.temperature !== undefined ? { temperature: req.temperature } : {}),
          ...(this.jsonMode ? { response_format: { type: 'json_object' } } : {}),
          // Thinking models (e.g. gemma4, qwen3) otherwise use up the answer limit with thinking and
          // return truncated JSON. Ollama switches thinking off with this; older models ignore it.
          ...(this.name === 'ollama' ? { reasoning_effort: 'none' } : {}),
        }),
        signal: controller.signal,
      });
    } catch {
      clearTimeout(timer);
      if (controller.signal.aborted) throw new AiUnavailableError('Das lokale Sprachmodell hat nicht rechtzeitig geantwortet. Bei großen Modellen ohne passende Grafikkarte kann das dauern – ein kleineres Modell wählen oder AI_TIMEOUT_MS erhöhen.', 'timeout');
      throw new AiUnavailableError(`Das lokale Sprachmodell ist nicht erreichbar (${this.baseUrl}). Läuft ${this.name === 'ollama' ? 'Ollama' : 'der Modellserver'}?`, 'network');
    }
    clearTimeout(timer);
    if (!res.ok) {
      let detail = '';
      try {
        const err = (await res.json()) as { error?: { message?: string } | string };
        detail = typeof err.error === 'string' ? err.error : (err.error?.message ?? '');
      } catch {
        /* no JSON */
      }
      if (res.status === 404 || /not found/i.test(detail))
        throw new AiUnavailableError(`Modell „${req.model}“ nicht gefunden. ${this.name === 'ollama' ? `Einmalig laden mit: ollama pull ${req.model}` : 'Bitte den Modellnamen prüfen.'}`, 'http');
      throw new AiUnavailableError(`Das Sprachmodell hat einen Fehler gemeldet (HTTP ${res.status})${detail ? `: ${detail.slice(0, 160)}` : ''}.`, 'http');
    }
    // Some model servers ignore „stream“ and send the whole answer at once – then read normally
    const streamed = (res.headers.get('content-type') ?? '').includes('text/event-stream');
    if (req.onDelta && res.body && streamed) return readStream(res.body, req, (msg) => new AiUnavailableError(msg, 'timeout'), this.timeoutMs);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number }; model?: string };
    const full = data.choices?.[0]?.message?.content ?? '';
    if (req.onDelta && full) req.onDelta(full);
    return {
      text: full,
      inputTokens: data.usage?.prompt_tokens ?? 0,
      outputTokens: data.usage?.completion_tokens ?? 0,
      model: data.model ?? req.model,
    };
  }
}

/**
 * Reads a streamed answer in OpenAI format (server-sent events: `data: {...}` per line, end `data: [DONE]`).
 * Reports the text so far continuously via `req.onDelta`. Aborts if nothing arrives for too long.
 */
async function readStream(body: ReadableStream<Uint8Array>, req: AiRequest, timeoutError: (msg: string) => Error, timeoutMs: number): Promise<AiResponse> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let text = '';
  let model = req.model;
  let inputTokens = 0;
  let outputTokens = 0;
  for (;;) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const chunk = await Promise.race([
      reader.read(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(timeoutError('Das lokale Sprachmodell hat beim Schreiben der Antwort zu lange pausiert.')), timeoutMs);
      }),
    ]).finally(() => clearTimeout(timer));
    if (chunk.done) break;
    buffer += decoder.decode(chunk.value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    let changed = false;
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === '[DONE]') continue;
      try {
        const evt = JSON.parse(payload) as { choices?: { delta?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number }; model?: string };
        const piece = evt.choices?.[0]?.delta?.content;
        if (piece) {
          text += piece;
          changed = true;
        }
        if (evt.model) model = evt.model;
        if (evt.usage) {
          inputTokens = evt.usage.prompt_tokens ?? inputTokens;
          outputTokens = evt.usage.completion_tokens ?? outputTokens;
        }
      } catch {
        // incomplete or foreign line – skip
      }
    }
    if (changed) req.onDelta?.(text);
  }
  return { text, inputTokens, outputTokens, model };
}

/** Extracts the first JSON object from a model answer (also in ```json blocks, without <think> sections). */
export function extractJson(raw: string): unknown {
  const text = raw.replace(/<think>[\s\S]*?<\/think>/gi, '');
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? (fenced[1] ?? '') : text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('Kein JSON gefunden');
  return JSON.parse(candidate.slice(start, end + 1));
}
