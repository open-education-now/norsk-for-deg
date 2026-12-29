/**
 * AI service: budget, rate limit, mode (economical/balanced/intensive), call,
 * schema validation with limited retry, usage log (TECH-06, KI-05).
 * The model has no database access – it only provides suggestions.
 */
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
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

/**
 * Estimated costs of all accounts since a point in time in a place this service does not write to: the learning data of the
 * other course (each course logs its AI usage in its own database). Used for the budget of the whole PC (AI_BUDGET_TOTAL_USD).
 */
export type UsageSource = (sinceIso: string) => number;

/** Every request that cost something counts – also answers that were discarded afterwards. */
const TOTAL_COST_SQL = 'SELECT SUM(est_cost_usd) AS cost FROM usage_events WHERE created_at >= ?';

export function usageOf(db: Db): UsageSource {
  return (since) => db.get<{ cost: number | null }>(TOTAL_COST_SQL, since)?.cost ?? 0;
}

/**
 * Usage in the database file of the other course, opened read-only for the moment of the question (the other course server
 * owns the file). No file yet (course never started) = no costs. If the file cannot be read, the costs of this course
 * still count; the problem is reported once in the server window.
 */
export function usageOfFile(file: string): UsageSource {
  let warned = false;
  return (since) => {
    if (!fs.existsSync(file)) return 0;
    let raw: DatabaseSync | null = null;
    try {
      raw = new DatabaseSync(file, { readOnly: true });
      raw.exec('PRAGMA busy_timeout = 3000;');
      const row = raw.prepare(TOTAL_COST_SQL).get(since) as { cost: number | null } | undefined;
      return row?.cost ?? 0;
    } catch (e) {
      if (!warned) process.stderr.write(`[ki] KI-Nutzung des anderen Kurses nicht lesbar – das Gesamtbudget zählt nur diesen Kurs: ${e instanceof Error ? e.message : String(e)}\n`);
      warned = true;
      return 0;
    } finally {
      raw?.close();
    }
  };
}

export interface AiStatus {
  configured: boolean;
  mode: AiMode;
  monthSpentUsd: number;
  /** budget of this account – never more than AI_BUDGET_MAX_USD allows */
  monthlyBudgetUsd: number;
  /** true if the account's own budget or the one of the whole PC is used up */
  budgetReached: boolean;
  /** highest budget an account may choose (AI_BUDGET_MAX_USD) */
  budgetMaxUsd: number;
  /** budget of all accounts together (AI_BUDGET_TOTAL_USD), 0 = none */
  totalBudgetUsd: number;
  totalBudgetReached: boolean;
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
    /** AI usage logged elsewhere (other course) that counts for the budget of the whole PC */
    private readonly otherUsage: UsageSource[] = [],
  ) {
    this.limiter = new RateLimiter(config.AI_RATE_LIMIT_PER_MINUTE, 60_000);
  }

  get configured(): boolean {
    return this.provider !== null;
  }

  private settings(userId: string): { mode: AiMode; budget: number } {
    const r = this.db.get<{ ai_mode: AiMode; monthly_budget_usd: number }>('SELECT ai_mode, monthly_budget_usd FROM user_settings WHERE user_id = ?', userId);
    // a budget saved before the owner lowered AI_BUDGET_MAX_USD counts only up to that limit
    return { mode: r?.ai_mode ?? 'balanced', budget: Math.min(r?.monthly_budget_usd ?? 5, this.config.AI_BUDGET_MAX_USD) };
  }

  /** Budget of the whole PC (all accounts, both courses) used up? Without a limit or with a free model: never. */
  private totalReached(): boolean {
    const limit = this.config.AI_BUDGET_TOTAL_USD;
    if (this.config.ai.free || limit <= 0) return false;
    const since = this.monthStart();
    const spent = [usageOf(this.db), ...this.otherUsage].reduce((sum, source) => sum + source(since), 0);
    return spent >= limit;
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
    const totalBudgetReached = this.totalReached();
    return {
      configured: this.configured,
      mode,
      monthSpentUsd: spent,
      monthlyBudgetUsd: budget,
      budgetReached: (!this.config.ai.free && spent >= budget) || totalBudgetReached,
      budgetMaxUsd: this.config.AI_BUDGET_MAX_USD,
      totalBudgetUsd: this.config.AI_BUDGET_TOTAL_USD,
      totalBudgetReached,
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

  /**
   * Checks configuration, budget and rate limit. Throws understandable errors (core learning does not crash).
   * Does not count: routes and features call this ahead of their work; the limit counts once per request to the
   * model in `structured` (before, one tutor question used up two or three of the 12 per minute).
   */
  assertAvailable(userId: string): void {
    this.assertReady(userId, false);
  }

  private assertReady(userId: string, count: boolean): void {
    if (!this.provider) throw new HttpError(503, 'KI ist nicht konfiguriert. Richte ein lokales Sprachmodell (Ollama) oder die Claude API in der Datei .env ein (siehe README). Alle anderen Funktionen bleiben nutzbar.', 'ai_not_configured');
    const st = this.status(userId);
    if (st.totalBudgetReached) throw new HttpError(402, `Das gemeinsame KI-Budget aller Konten für diesen Monat (${st.totalBudgetUsd.toFixed(2)} USD, geschätzt) ist aufgebraucht. Ab dem nächsten Monat geht es weiter. Wer Vennskap eingerichtet hat, kann es in der Datei .env erhöhen (AI_BUDGET_TOTAL_USD). Das Lernen ohne KI funktioniert weiterhin.`, 'ai_budget_total');
    if (st.budgetReached) throw new HttpError(402, `Das monatliche KI-Budget (${st.monthlyBudgetUsd.toFixed(2)} USD, geschätzt) ist erreicht. Du kannst es in den Einstellungen anpassen.`, 'ai_budget');
    const message = 'Zu viele KI-Anfragen in kurzer Zeit. Bitte warte einen Moment.';
    if (count) this.limiter.check(userId, message);
    else this.limiter.peek(userId, message);
  }

  /**
   * Calls the model and validates the JSON output. For invalid JSON exactly
   * one repair attempt; then an understandable error – invalid content is never used.
   */
  async structured<S extends ZodTypeAny>(userId: string, opts: { feature: string; tier: Tier; system: string; messages: AiMessage[]; schema: S; maxTokens: number; temperature?: number; check?: (data: output<S>) => string | null; /** Intermediate states (raw text per attempt) for the word-by-word display (0.15.0) */ onDelta?: (raw: string, attempt: number) => void }): Promise<{ data: output<S>; model: string }> {
    this.assertReady(userId, true);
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
