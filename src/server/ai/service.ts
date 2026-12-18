/**
 * AI service: budget, rate limit, mode (economical/balanced/intensive), call,
 * schema validation with limited retry, usage log (TECH-06, KI-05).
 * The model has no database access – it only provides suggestions.
 */
import type { ZodTypeAny, output } from 'zod';
import type { Config } from '../config.ts';
import type { Db } from '../db/database.ts';
import { HttpError } from '../http.ts';
import { RateLimiter } from '../auth.ts';
import { newId, nowIso } from '../util.ts';
import { AiUnavailableError, extractJson, type AiMessage, type AiProvider } from '../../ai/provider.ts';

export type AiMode = 'economy' | 'balanced' | 'intensive';
export type Tier = 'light' | 'main';

export const AI_MODE_LABELS: Record<AiMode, string> = { economy: 'Sparsam', balanced: 'Ausgewogen', intensive: 'Intensiv' };

/** Model choice per mode and task: economical always uses the small model. */
function pickTier(mode: AiMode, preferred: Tier): Tier {
  if (mode === 'economy') return 'light';
  if (mode === 'intensive') return 'main';
  return preferred;
}

function maxTokensFor(mode: AiMode, base: number): number {
  return mode === 'economy' ? Math.round(base * 0.6) : mode === 'intensive' ? Math.round(base * 1.5) : base;
}

export interface AiStatus {
  configured: boolean;
  mode: AiMode;
  monthSpentUsd: number;
  monthlyBudgetUsd: number;
  budgetReached: boolean;
  provider: string;
  free: boolean;
  monthRequests: number;
  monthInputTokens: number;
  monthOutputTokens: number;
  models: { main: string; light: string };
  pricesPerMTok: { main: { input: number; output: number }; light: { input: number; output: number } };
  costIsEstimate: true;
}

export class AiService {
  private limiter: RateLimiter;

  constructor(
    private readonly db: Db,
    private readonly config: Config,
    private readonly provider: AiProvider | null,
  ) {
    this.limiter = new RateLimiter(config.AI_RATE_LIMIT_PER_MINUTE, 60_000);
  }

  get configured(): boolean {
    return this.provider !== null;
  }

  private settings(userId: string): { mode: AiMode; budget: number } {
    const r = this.db.get<{ ai_mode: AiMode; monthly_budget_usd: number }>('SELECT ai_mode, monthly_budget_usd FROM user_settings WHERE user_id = ?', userId);
    return { mode: r?.ai_mode ?? 'balanced', budget: r?.monthly_budget_usd ?? 5 };
  }

  private monthStart(): string {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
  }

  status(userId: string): AiStatus {
    const { mode, budget } = this.settings(userId);
    const u = this.db.get<{ cost: number | null; n: number; inp: number | null; out: number | null }>(
      "SELECT SUM(est_cost_usd) AS cost, COUNT(*) AS n, SUM(input_tokens) AS inp, SUM(output_tokens) AS out FROM usage_events WHERE user_id = ? AND created_at >= ? AND status = 'ok'",
      userId, this.monthStart(),
    );
    const spent = Math.round((u?.cost ?? 0) * 10000) / 10000;
    return {
      configured: this.configured,
      mode,
      monthSpentUsd: spent,
      monthlyBudgetUsd: budget,
      budgetReached: !this.config.ai.free && spent >= budget,
      provider: this.config.ai.provider,
      free: this.config.ai.free,
      monthRequests: u?.n ?? 0,
      monthInputTokens: u?.inp ?? 0,
      monthOutputTokens: u?.out ?? 0,
      models: { main: this.config.ai.model, light: this.config.ai.modelLight },
      pricesPerMTok: this.config.ai.prices,
      costIsEstimate: true,
    };
  }

  mode(userId: string): AiMode {
    return this.settings(userId).mode;
  }

  private cost(tier: Tier, inp: number, out: number): number {
    const p = this.config.ai.prices[tier];
    return (inp * p.input + out * p.output) / 1_000_000;
  }

  private log(userId: string, feature: string, model: string, inp: number, out: number, cost: number, status: string): void {
    this.db.run(
      'INSERT INTO usage_events (id, user_id, feature, model, input_tokens, output_tokens, est_cost_usd, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      newId(), userId, feature, model, inp, out, cost, status, nowIso(),
    );
  }

  /** Checks configuration, budget and rate limit. Throws understandable errors (core learning does not crash). */
  assertAvailable(userId: string): void {
    if (!this.provider) throw new HttpError(503, 'KI ist nicht konfiguriert. Richte ein lokales Sprachmodell (Ollama) oder die Claude API in der Datei .env ein (siehe README). Alle anderen Funktionen bleiben nutzbar.', 'ai_not_configured');
    const st = this.status(userId);
    if (st.budgetReached) throw new HttpError(402, `Das monatliche KI-Budget (${st.monthlyBudgetUsd.toFixed(2)} USD, geschätzt) ist erreicht. Du kannst es in den Einstellungen anpassen.`, 'ai_budget');
    this.limiter.check(userId, 'Zu viele KI-Anfragen in kurzer Zeit. Bitte warte einen Moment.');
  }

  /**
   * Calls the model and validates the JSON output. For invalid JSON exactly
   * one repair attempt; then an understandable error – invalid content is never used.
   */
  async structured<S extends ZodTypeAny>(userId: string, opts: { feature: string; tier: Tier; system: string; messages: AiMessage[]; schema: S; maxTokens: number; temperature?: number; check?: (data: output<S>) => string | null; /** Intermediate states (raw text per attempt) for the word-by-word display (0.15.0) */ onDelta?: (raw: string, attempt: number) => void }): Promise<{ data: output<S>; model: string }> {
    this.assertAvailable(userId);
    const provider = this.provider as AiProvider;
    const mode = this.mode(userId);
    const tier = pickTier(mode, opts.tier);
    const model = tier === 'main' ? this.config.ai.model : this.config.ai.modelLight;
    const maxTokens = maxTokensFor(mode, opts.maxTokens);
    let messages = opts.messages;
    let lastError = '';
    for (let attempt = 0; attempt < 2; attempt++) {
      let res;
      try {
        const onDelta = opts.onDelta;
        const n = attempt;
        res = await provider.complete({ model, system: opts.system, messages, maxTokens, temperature: opts.temperature ?? 0.3, ...(onDelta ? { onDelta: (t: string) => onDelta(t, n) } : {}) });
      } catch (err) {
        this.log(userId, opts.feature, model, 0, 0, 0, 'error');
        if (err instanceof AiUnavailableError) throw new HttpError(503, `${err.message} Das Lernen ohne KI funktioniert weiterhin.`, `ai_${err.reason}`);
        throw new HttpError(503, 'Die KI ist gerade nicht verfügbar. Das Lernen ohne KI funktioniert weiterhin.', 'ai_error');
      }
      const cost = this.cost(tier, res.inputTokens, res.outputTokens);
      try {
        const parsed = opts.schema.safeParse(extractJson(res.text));
        if (parsed.success) {
          const data = parsed.data as output<S>;
          // Soft content check (e.g. explanation language): have it fixed once, then accept
          const problem = attempt === 0 && opts.check ? opts.check(data) : null;
          this.log(userId, opts.feature, res.model, res.inputTokens, res.outputTokens, cost, problem ? 'retry_check' : 'ok');
          if (!problem) return { data, model: res.model };
          messages = [...opts.messages, { role: 'assistant', content: res.text.slice(0, 4000) }, { role: 'user', content: `${problem} Antworte erneut, ausschließlich mit gültigem JSON nach dem Schema.` }];
          continue;
        }
        lastError = parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
        // Only log the field path and error type – no content (rule 10)
        console.warn(`KI-Antwort passt nicht zum Schema (${opts.feature}): ${parsed.error.issues.slice(0, 5).map((i) => `${i.path.join('.')} [${i.code}]`).join(', ')}`);
      } catch (e) {
        lastError = e instanceof Error ? e.message : 'JSON ungültig';
      }
      // costs are incurred anyway
      this.log(userId, opts.feature, res.model, res.inputTokens, res.outputTokens, cost, 'invalid_output');
      messages = [...opts.messages, { role: 'assistant', content: res.text.slice(0, 4000) }, { role: 'user', content: `Deine Antwort entsprach nicht dem Schema (${lastError}). Antworte erneut, ausschließlich mit gültigem JSON nach dem Schema.` }];
    }
    throw new HttpError(502, 'Die KI-Antwort war ungültig und wurde verworfen. Bitte versuche es erneut.', 'ai_invalid_output');
  }
}
