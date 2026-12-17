/** API client: JSON, understandable errors, aborting long requests (NFR-02). */
import { getLang, t } from '../i18n/index.ts';
import { loc } from '../../course/text.ts';
import { localizeContent } from '../i18n/content.ts';
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code: string,
    readonly issues: string[] = [],
  ) {
    super(message);
  }
}

type Listener = () => void;
const unauthorizedListeners = new Set<Listener>();
export function onUnauthorized(l: Listener): () => void {
  unauthorizedListeners.add(l);
  return () => unauthorizedListeners.delete(l);
}

type LocalHandler = (method: string, path: string, body: unknown) => Promise<unknown>;
let localHandler: LocalHandler | null = null;
/** HTML version: requests are answered in the browser instead of by the server. */
export function setLocalHandler(h: LocalHandler): void {
  localHandler = h;
}
export function isLocalMode(): boolean {
  return localHandler !== null;
}

export async function api<T = unknown>(method: string, path: string, body?: unknown, opts: { signal?: AbortSignal; timeoutMs?: number } = {}): Promise<T> {
  if (localHandler) {
    try {
      return localizeContent(await localHandler(method, path, body)) as T;
    } catch (e) {
      if (e instanceof ApiError) throw e;
      throw new ApiError(500, 'Unerwarteter Fehler in der lokalen Datenhaltung.', 'local');
    }
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? 60_000);
  opts.signal?.addEventListener('abort', () => controller.abort());
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      // Interface language: the AI tutor explains in this language
      headers: { 'content-type': 'application/json', 'x-requested-with': 'norsk-app', 'x-ui-lang': getLang() },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
      signal: controller.signal,
    });
  } catch {
    clearTimeout(timeout);
    if (controller.signal.aborted) throw new ApiError(0, 'Die Anfrage wurde abgebrochen oder hat zu lange gedauert.', 'aborted');
    throw new ApiError(0, 'Keine Verbindung zum Server. Läuft die App noch?', 'network');
  }
  clearTimeout(timeout);
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const d = (data ?? {}) as { error?: string; code?: string; issues?: string[] };
    if (res.status === 401) unauthorizedListeners.forEach((l) => l());
    throw new ApiError(res.status, d.error ? t(d.error) : t('Fehler {0}', { 0: res.status }), d.code ?? 'error', d.issues ?? []);
  }
  return localizeContent(data) as T;
}

export const get = <T = unknown>(p: string, signal?: AbortSignal) => api<T>('GET', p, undefined, signal ? { signal } : {});
export const post = <T = unknown>(p: string, b: unknown = {}, opts: { signal?: AbortSignal; timeoutMs?: number } = {}) => api<T>('POST', p, b, opts);
export const put = <T = unknown>(p: string, b: unknown) => api<T>('PUT', p, b);
export const patch = <T = unknown>(p: string, b: unknown) => api<T>('PATCH', p, b);
export const del = <T = unknown>(p: string) => api<T>('DELETE', p);

/**
 * POST with a word-by-word answer (0.15.0): calls `onDelta` with the text visible so far and returns the
 * checked result at the end. If the server answers without a stream (e.g. error before the first word, other AI), the
 * function behaves like `post`. The HTML version has no AI – it uses the normal `post` there.
 */
export async function postStream<T = unknown>(path: string, body: unknown, onDelta: (text: string, attempt: number) => void, timeoutMs = 180_000): Promise<T> {
  if (localHandler) return post<T>(path, body);
  const controller = new AbortController();
  let timer = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${path}${path.includes('?') ? '&' : '?'}stream=1`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-requested-with': 'norsk-app', 'x-ui-lang': getLang() },
      body: JSON.stringify(body),
      credentials: 'same-origin',
      signal: controller.signal,
    });
  } catch {
    clearTimeout(timer);
    if (controller.signal.aborted) throw new ApiError(0, 'Die Anfrage wurde abgebrochen oder hat zu lange gedauert.', 'aborted');
    throw new ApiError(0, 'Keine Verbindung zum Server. Läuft die App noch?', 'network');
  }
  const isStream = (res.headers.get('content-type') ?? '').includes('ndjson');
  if (!isStream || !res.body) {
    clearTimeout(timer);
    const text = await res.text();
    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (!res.ok) {
      const d = (data ?? {}) as { error?: string; code?: string; issues?: string[] };
      if (res.status === 401) unauthorizedListeners.forEach((l) => l());
      throw new ApiError(res.status, d.error ? t(d.error) : t('Fehler {0}', { 0: res.status }), d.code ?? 'error', d.issues ?? []);
    }
    return data as T;
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      // As long as text keeps coming, the time limit restarts
      clearTimeout(timer);
      timer = setTimeout(() => controller.abort(), timeoutMs);
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.trim()) continue;
        const evt = JSON.parse(line) as { t: string; text?: string; attempt?: number; result?: T; status?: number; code?: string; message?: string };
        if (evt.t === 'delta' && typeof evt.text === 'string') onDelta(evt.text, evt.attempt ?? 0);
        else if (evt.t === 'done') return evt.result as T;
        else if (evt.t === 'error') throw new ApiError(evt.status ?? 500, t(evt.message ?? 'Fehler'), evt.code ?? 'error');
      }
    }
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (controller.signal.aborted) throw new ApiError(0, 'Die Anfrage wurde abgebrochen oder hat zu lange gedauert.', 'aborted');
    throw new ApiError(0, 'Die Verbindung wurde unterbrochen.', 'network');
  } finally {
    clearTimeout(timer);
  }
  throw new ApiError(0, 'Die Verbindung wurde unterbrochen.', 'network');
}

/** Unique ID for idempotent write requests. */
export function requestId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.issues.length ? `${t(e.message)} ${e.issues.join(' · ')}` : t(e.message);
  return t("Unerwarteter Fehler.");
}

/** Downloads a file – from the server or (HTML version) from the local data. */
export async function downloadFile(path: string, filename: string, mime: string): Promise<void> {
  if (!localHandler) {
    const a = document.createElement('a');
    a.href = path;
    a.download = filename;
    a.click();
    return;
  }
  const data = await localHandler('GET', path, undefined);
  saveTextFile(typeof data === 'string' ? loc(data, getLang()) : JSON.stringify(data, null, 2), filename, mime);
}

/** Offers a text as a file to save. */
export function saveTextFile(text: string, filename: string, mime: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
