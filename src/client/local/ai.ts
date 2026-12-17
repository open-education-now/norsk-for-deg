/**
 * AI functions of the phone app/HTML version (0.31.0): tutor, role plays, conversation review, writing feedback, word and
 * text explanations, learning recommendation. Same instructions, schemas and checks as the server
 * (server/ai/prompts.ts, schemas.ts, checks.ts) – only the data comes from the learning progress on the device.
 * Loaded as its own file, only once a key is set up.
 *
 * Requests to the provider run outside the queue of the local data (they take seconds); only saving goes through it.
 */
import { loc } from '../../course/text.ts';
import { course } from '../../course/current.ts';
import type { ZodTypeAny, output } from 'zod';
import { correctionsForMessage } from '../../domain/correction-filter.ts';
import { extractJson, AiUnavailableError, type AiMessage, type AiProvider } from '../../ai/provider.ts';
import { ASKS_FOR_TASK, composeScenarioReply, explanationCheck, falseCompletionClaim, noTasksYet, ownTextOnly, POINTS_TO_START, scenarioLanguageCheck, tutorLanguageCheck } from '../../ai/checks.ts';
import {
  conversationReviewSystem,
  languageForLevel,
  nameLine,
  readingAnalysisSystem,
  recommendationSystem,
  SCENARIO_REMINDER,
  SCENARIO_START,
  scenarioSystem,
  tutorLanguageReminder,
  tutorSystem,
  wordExplainSystem,
  writingSystem,
  type ExplainLang,
  type TutorLanguage,
} from '../../ai/prompts.ts';
import { conversationReviewSchema, readingAnalysisSchema, recommendationSchema, scenarioReplySchema, tutorReplySchema, wordExplainSchema, writingFeedbackSchema, type Correction } from '../../ai/schemas.ts';
import { findScenario, type Scenario } from '../../ai/scenarios.ts';
import { ApiError } from '../lib/api.ts';
import { createProvider } from './ai-provider.ts';
import { aiKeySettings, countUsage } from './ai-settings.ts';
import type { Conversation, LocalBackend } from './backend.ts';

/** Runs a change on the learning data in the queue and saves it. */
export type Save = <T>(change: (b: LocalBackend) => T) => Promise<T>;
export interface Connection {
  provider: AiProvider;
  model: string;
}

const now = (): string => new Date().toISOString();
const newId = (): string => crypto.randomUUID();
const fail = (status: number, message: string, code = 'error'): never => {
  throw new ApiError(status, message, code);
};

// protects against an accidental loop of paid requests
const PER_MINUTE = 20;
let recent: number[] = [];
function rateLimit(): void {
  const t = Date.now();
  recent = recent.filter((x) => t - x < 60_000);
  if (recent.length >= PER_MINUTE) fail(429, 'Zu viele KI-Anfragen in kurzer Zeit. Bitte warte einen Moment.', 'rate_limited');
  recent.push(t);
}

interface Ask<S extends ZodTypeAny> {
  system: string;
  messages: AiMessage[];
  schema: S;
  maxTokens: number;
  check?: (d: output<S>) => string | null;
}

function ownKey(): Connection | null {
  const s = aiKeySettings();
  return s ? { provider: createProvider(s), model: s.model } : null;
}

export class LocalAi {
  private starting = new Set<string>();

  constructor(
    private readonly backend: LocalBackend,
    private readonly save: Save,
    private readonly lang: () => ExplainLang,
    /** replaceable for tests */
    private readonly connect: () => Connection | null = ownKey,
  ) {}

  /** Answers the request, or null if it is not an AI route. */
  handle(method: string, url: string, body: unknown): Promise<unknown> | null {
    const p = new URL(url, 'http://local').pathname.split('/').filter(Boolean).slice(1);
    const b = (body ?? {}) as Record<string, unknown>;
    const is = (m: string, ...parts: string[]): boolean => method === m && parts.length === p.length && parts.every((x, i) => x === '*' || x === p[i]);
    const str = (v: unknown, max: number): string => String(v ?? '').trim().slice(0, max);
    const id = p[2] as string;
    if (is('GET', 'tutor', 'conversations')) return Promise.resolve(this.list());
    if (is('POST', 'tutor', 'conversations')) return this.create(b.scenarioId ? str(b.scenarioId, 80) : null, b.title ? str(b.title, 80) : null, b.mode === 'guided' ? 'guided' : 'free');
    if (is('GET', 'tutor', 'conversations', '*')) return Promise.resolve().then(() => this.show(id));
    if (is('DELETE', 'tutor', 'conversations', '*')) return this.remove(id);
    if (is('POST', 'tutor', 'conversations', '*', 'messages')) return this.message(id, str(b.text, 2000));
    if (is('POST', 'tutor', 'conversations', '*', 'start')) return this.start(id);
    if (is('POST', 'tutor', 'conversations', '*', 'review')) return this.review(id);
    if (is('POST', 'ai', 'writing')) return this.writing(str(b.task, 300), str(b.text, 4000));
    if (is('POST', 'ai', 'recommendation')) return this.recommendation();
    if (is('POST', 'reading', 'explain')) return this.explainWord(str(b.word, 60), str(b.sentence, 600));
    if (is('POST', 'reading', 'texts', '*', 'analyze')) return this.analyzeText(id);
    return null;
  }

  /** Request with schema check and at most one repair attempt – as on the server (AiService.structured). */
  private async ask<S extends ZodTypeAny>(o: Ask<S>): Promise<{ data: output<S>; model: string }> {
    const c = this.connect() ?? fail(503, 'Der KI-Tutor ist noch nicht eingerichtet. Trage unter Einstellungen → KI-Tutor deinen API-Schlüssel ein.', 'ai_not_configured');
    rateLimit();
    let messages = o.messages;
    for (let attempt = 0; attempt < 2; attempt++) {
      let res;
      try {
        res = await c.provider.complete({ model: c.model, system: o.system, messages, maxTokens: o.maxTokens });
      } catch (e) {
        if (e instanceof AiUnavailableError) throw new ApiError(503, e.message, `ai_${e.reason}`);
        throw new ApiError(503, 'Die KI ist gerade nicht verfügbar. Das Lernen ohne KI funktioniert weiterhin.', 'ai_error');
      }
      countUsage(res.inputTokens, res.outputTokens);
      let problem: string;
      try {
        const parsed = o.schema.safeParse(extractJson(res.text));
        if (parsed.success) {
          const data = parsed.data as output<S>;
          const soft = attempt === 0 && o.check ? o.check(data) : null;
          if (!soft) return { data, model: res.model };
          problem = soft;
        } else {
          problem = `Deine Antwort entsprach nicht dem Schema (${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}).`;
        }
      } catch {
        problem = 'Deine Antwort war kein gültiges JSON.';
      }
      messages = [...o.messages, { role: 'assistant', content: res.text.slice(0, 4000) || '…' }, { role: 'user', content: `${problem} Antworte erneut, ausschließlich mit gültigem JSON nach dem Schema.` }];
    }
    throw new ApiError(502, 'Die KI-Antwort war ungültig und wurde verworfen. Bitte versuche es erneut.', 'ai_invalid_output');
  }

  // ───────────── Context from the learning progress ─────────────

  private withName(system: string): string {
    return `${nameLine(this.backend.learner().name)}\n\n${system}`;
  }
  private tutorLanguage(): TutorLanguage {
    const l = this.backend.data.settings.tutorLanguage ?? 'de';
    return l === 'auto' ? languageForLevel(this.backend.learner().level) : l;
  }
  private goalLine(): string {
    const p = this.backend.data.profile;
    return `Ziel: ${p.goal || loc(course().defaultGoal, 'en')}; Zielniveau: ${p.targetLevel}${p.profession ? `; Beruf: ${p.profession}` : ''}`;
  }
  private context(): string {
    const x = this.backend.learner();
    const done = x.lessons.filter((l) => x.completed.has(l.id)).map((l) => `„${l.title}“`);
    const doneText = done.length ? (done.length > 10 ? ['…', ...done.slice(-10)] : done).join(', ') : 'keine';
    const errors = x.errors.map((e) => `[${e.category}] „${e.original}“ → „${e.correction}“`).join(' | ');
    return [
      `Name: ${x.name}`,
      `Geschätztes Niveau (Lernschätzung, kein Zertifikat): ${x.level}; abgeschlossene Lektionen: ${done.length}`,
      `Abgeschlossene Lektionen (nur diese gelten als fertig): ${doneText}`,
      this.goalLine(),
      x.next ? `Nächste Lektion (noch NICHT abgeschlossen – nicht als erledigt bezeichnen): ${x.next.title} – ${x.next.subtitle}. Lernziele: ${x.next.objectives.join('; ')}` : 'Nächste Lektion: keine',
      errors ? `Frühere Fehler (bereits besprochen – nur zur Orientierung für Erklärungen und Übungsvorschläge, NICHT erneut als Korrektur ausgeben): ${errors}` : 'Frühere Fehler: keine',
      x.words.length ? `Bekannter Wortschatz (Auszug): ${x.words.join(', ')}` : 'Bekannter Wortschatz: noch keiner',
    ].join('\n');
  }
  private catalog(): string {
    const x = this.backend.learner();
    const status = (l: (typeof x.lessons)[number]): string => (x.completed.has(l.id) ? 'abgeschlossen' : x.isUnlocked(l) ? 'freigeschaltet' : 'gesperrt');
    return `Lektionsliste (ID – Titel (Thema): Status):\n${x.lessons.map((l) => `${l.id} – „${l.title}“ (${l.topic}): ${status(l)}`).join('\n')}`;
  }

  // ───────────── Conversations ─────────────

  private conversation(id: string): Conversation {
    return (this.backend.data.conversations ?? []).find((c) => c.id === id) ?? fail(404, 'Gespräch nicht gefunden.', 'not_found');
  }
  private list() {
    return [...(this.backend.data.conversations ?? [])]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((c) => ({ id: c.id, title: c.title, mode: c.mode, created_at: c.createdAt, updated_at: c.updatedAt }));
  }
  private show(id: string) {
    const c = this.conversation(id);
    const s = c.scenario;
    return {
      conversation: { id: c.id, title: c.title, mode: c.mode, created_at: c.createdAt, scenario: s ? { kind: s.kind, title: s.title, level: s.level, prompt: s.prompt } : null },
      messages: c.messages.map((m) => ({ id: m.id, role: m.role, content: m.content, structured: m.structured, created_at: m.createdAt })),
    };
  }
  private create(scenarioId: string | null, title: string | null, mode: 'free' | 'guided'): Promise<{ id: string }> {
    const scenario = scenarioId ? (findScenario(scenarioId) ?? fail(404, 'Übung nicht gefunden.', 'not_found')) : null;
    const fallback = scenario ? `Rollenspiel: ${scenario.title}`.slice(0, 80) : 'Neues Gespräch';
    const c: Conversation = { id: newId(), title: title ?? fallback, mode: scenario ? 'guided' : mode, scenario, createdAt: now(), updatedAt: now(), messages: [] };
    return this.save((b) => {
      // the newest 50 conversations stay (storage on the phone)
      b.data.conversations = [c, ...(b.data.conversations ?? [])].sort((x, y) => y.updatedAt.localeCompare(x.updatedAt)).slice(0, 50);
      return { id: c.id };
    });
  }
  private remove(id: string): Promise<{ ok: true }> {
    return this.save((b) => {
      b.data.conversations = (b.data.conversations ?? []).filter((c) => c.id !== id);
      return { ok: true as const };
    });
  }
  private append(id: string, role: 'user' | 'assistant' | 'system_note', content: string, structured: Record<string, unknown> | null = null): Promise<string> {
    const messageId = newId();
    return this.save(() => {
      const c = this.conversation(id);
      c.messages.push({ id: messageId, role, content, structured, createdAt: now() });
      c.updatedAt = now();
      if (role === 'user' && c.title === 'Neues Gespräch') c.title = content.slice(0, 60);
      return messageId;
    });
  }
  /** Takes back the person's message if no answer came – otherwise it would be there twice after „Senden“ again. */
  private takeBack(id: string, messageId: string): Promise<void> {
    return this.save(() => {
      const c = this.conversation(id);
      c.messages = c.messages.filter((m) => m.id !== messageId);
    });
  }

  private async message(id: string, text: string) {
    const c = this.conversation(id);
    if (!text) fail(400, 'Ungültige Eingabe.', 'validation');
    const mine = await this.append(id, 'user', text);
    try {
      return c.scenario ? await this.roleReply(id, c.scenario, text) : await this.tutorReply(id, text);
    } catch (e) {
      await this.takeBack(id, mine);
      throw e;
    }
  }

  private async tutorReply(id: string, text: string) {
    const lang = this.lang();
    const language = this.tutorLanguage();
    const x = this.backend.learner();
    const mode = this.backend.data.settings.correctionMode ?? 'immediate';
    const history = this.conversation(id)
      .messages.filter((m) => m.role !== 'system_note')
      .slice(0, -1)
      .slice(-12)
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));
    if (history[0]?.role === 'assistant') history.shift();
    const { data, model } = await this.ask({
      system: this.withName(tutorSystem(`${this.context()}\n${this.catalog()}`, mode, language, lang) + (x.tasksAllowed ? '' : `\n\n${noTasksYet(x.lessons[0]?.title ?? 'Hei!')}`)),
      messages: [...history, { role: 'user', content: `${text}\n\n${tutorLanguageReminder(language, lang)}` }],
      schema: tutorReplySchema,
      maxTokens: 1400,
      check: (d) =>
        tutorLanguageCheck(language, d, lang) ??
        (!x.tasksAllowed && ASKS_FOR_TASK.test(text) && !POINTS_TO_START.test(d.reply)
          ? 'Die Person hat nach Aufgaben gefragt, aber noch keine Lektion und keinen Einstufungstest gemacht. Stelle keine Aufgabe, sondern verweise auf die erste Lektion im Lernpfad oder den Einstufungstest.'
          : null),
    });
    const before = mode === 'on_request' ? [...history].reverse().find((m) => m.role === 'user')?.content : undefined;
    const corrections = correctionsForMessage(data.corrections, before ? `${before}\n${text}` : text);
    const onlyOld = data.corrections.length > 0 && corrections.length === 0;
    const structured = { ...data, corrections, exercise_suggestion: onlyOld ? null : this.suggestion(data.exercise_suggestion), model };
    await this.logErrors(corrections);
    return { messageId: await this.append(id, 'assistant', data.reply, structured), reply: data.reply, structured };
  }

  /** Suggestion with the way through the learning path; new AI exercises are only made by the PC version. */
  private suggestion(s: { category: string; description: string; lesson_id: string | null } | null) {
    const x = this.backend.learner();
    const l = s?.lesson_id ? x.lessons.find((y) => y.id === s.lesson_id) : undefined;
    if (!s || !l) return null;
    const unlocked = x.isUnlocked(l);
    return { ...s, lesson: { id: l.id, title: l.title, level: l.level }, locked: !unlocked, startLesson: unlocked };
  }

  private async roleReply(id: string, scenario: Scenario, text: string | null) {
    const lang = this.lang();
    const language = this.tutorLanguage();
    const x = this.backend.learner();
    const said = this.conversation(id).messages.filter((m) => m.role !== 'system_note');
    const history = (text === null ? said : said.slice(0, -1))
      .slice(-14)
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.role === 'assistant' ? String(m.structured?.speak ?? m.content) : m.content }));
    if (history[0]?.role === 'assistant') history.unshift({ role: 'user', content: SCENARIO_START });
    const { data, model } = await this.ask({
      system: this.withName(scenarioSystem(`Name: ${x.name}\n${this.goalLine()}`, scenario, this.backend.data.settings.correctionMode ?? 'immediate', language, lang)),
      messages: [...history, { role: 'user', content: text === null ? SCENARIO_START : `${text}\n\n${SCENARIO_REMINDER}` }],
      schema: scenarioReplySchema,
      maxTokens: 1400,
      check: (d) => scenarioLanguageCheck(language, d, lang),
    });
    const corrections = text === null ? [] : correctionsForMessage(data.corrections, text);
    await this.logErrors(corrections);
    const reply = composeScenarioReply(language, data, lang);
    const structured = { reply, speak: data.role_reply.trim(), corrections, vocabulary_suggestions: data.vocabulary_suggestions, exercise_suggestion: null, uncertainty: data.uncertainty, model, scenario: true };
    return { messageId: await this.append(id, 'assistant', reply, structured), reply, structured };
  }

  private async start(id: string) {
    const c = this.conversation(id);
    const scenario = c.scenario ?? fail(400, 'Dieses Gespräch ist keine Gesprächsübung.');
    if (c.messages.length || this.starting.has(id)) fail(409, 'Die Übung hat bereits begonnen.', 'already_started');
    this.starting.add(id);
    try {
      return await this.roleReply(id, scenario, null);
    } finally {
      this.starting.delete(id);
    }
  }

  private async review(id: string) {
    const lang = this.lang();
    const msgs = this.conversation(id).messages.filter((m) => m.role !== 'system_note').slice(-60);
    if (!msgs.some((m) => m.role === 'user')) fail(400, 'Das Gespräch enthält noch keine eigenen Nachrichten.');
    const transcript = msgs.map((m) => `${m.role === 'user' ? 'LERNENDE/R' : 'TUTOR'}: ${m.content}`).join('\n').slice(0, 12_000);
    const { data, model } = await this.ask({
      system: this.withName(conversationReviewSystem(lang)),
      messages: [{ role: 'user', content: `<gespraech>\n${transcript}\n</gespraech>` }],
      schema: conversationReviewSchema,
      maxTokens: 1800,
      check: (d) => explanationCheck([d.summary, ...d.corrections.map((x) => x.explanation)], lang),
    });
    await this.logErrors(data.corrections);
    await this.append(id, 'system_note', data.summary, { ...data, model, kind: 'review' });
    return data;
  }

  /** Real mistakes go into the mistake journal – as on the server. */
  private async logErrors(corrections: Correction[]): Promise<number> {
    const errors = corrections.filter((c) => c.kind === 'error');
    if (!errors.length) return 0;
    return this.save((b) => {
      for (const c of errors)
        b.data.errors.push({ id: newId(), attemptId: null, source: 'tutor', category: c.category, skillId: null, original: c.original, correction: c.corrected, explanation: c.explanation, status: 'open', createdAt: now(), updatedAt: now() });
      return errors.length;
    });
  }

  // ───────────── Writing, reading, recommendation ─────────────

  private async writing(task: string, text: string) {
    if (text.length < 3) fail(400, 'Ungültige Eingabe.', 'validation');
    const lang = this.lang();
    const { data, model } = await this.ask({
      system: this.withName(writingSystem(lang)),
      messages: [{ role: 'user', content: `Lernkontext:\n${this.context()}\n\nAufgabe: ${task || 'freies Schreiben'}\n<text>\n${text}\n</text>` }],
      schema: writingFeedbackSchema,
      maxTokens: 2200,
      check: (d) => explanationCheck([d.overall_feedback, ...d.changes.map((c) => c.explanation)], lang),
    });
    const result = ownTextOnly(text, data);
    return { ...result, model, loggedErrors: await this.logErrors(result.changes), label: 'KI-Bewertung – kann sich irren.' };
  }

  private async explainWord(word: string, sentence: string) {
    if (!word) fail(400, 'Ungültige Eingabe.', 'validation');
    const lang = this.lang();
    const { data, model } = await this.ask({
      system: wordExplainSystem(lang),
      messages: [{ role: 'user', content: `Wort: ${word}\nSatz: <satz>${sentence}</satz>` }],
      schema: wordExplainSchema,
      maxTokens: 500,
      check: (d) => explanationCheck([d.meaning_in_context], lang),
    });
    return { ...data, model, label: 'KI-Erklärung – kann sich irren.' };
  }

  private async analyzeText(id: string) {
    const lang = this.lang();
    const find = (b: LocalBackend) => (b.data.userTexts ?? []).find((t) => t.id === id) ?? fail(404, 'Text nicht gefunden.', 'not_found');
    const { data, model } = await this.ask({
      system: this.withName(readingAnalysisSystem(lang)),
      messages: [{ role: 'user', content: `<text>\n${find(this.backend).body}\n</text>` }],
      schema: readingAnalysisSchema,
      maxTokens: 3500,
      check: (d) => explanationCheck([d.summary_de, ...d.sentences.map((s) => s.de)], lang),
    });
    const analysis = { ...data, model, label: 'KI-Übersetzung – kann sich irren.' };
    return this.save((b) => {
      find(b).analysis = analysis;
      return analysis;
    });
  }

  private async recommendation() {
    const lang = this.lang();
    const x = this.backend.learner();
    const open = x.lessons.filter((l) => !x.completed.has(l.id)).map((l) => l.title);
    const { data } = await this.ask({
      system: this.withName(recommendationSystem(lang)),
      messages: [{ role: 'user', content: `${this.context()}\nKompetenzen: ${x.areas || 'noch keine Daten'}\nFällige Karten: ${x.due}\nRegelbasierte Empfehlung: ${x.rule}` }],
      schema: recommendationSchema,
      maxTokens: 500,
      check: (d) => explanationCheck([d.recommendation], lang) ?? falseCompletionClaim(d.recommendation, open),
    });
    return { text: data.recommendation, focusCategories: data.focus_categories, suggestedMinutes: data.suggested_minutes, source: 'ai' as const };
  }
}
