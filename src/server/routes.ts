/**
 * Server routes (TECH-02). Every route validates input with Zod and checks
 * ownership via the user_id of the signed-in person.
 */
import { defaultUiLang } from '../course/current.ts';
import { course } from '../course/current.ts';
import * as z from 'zod';
import { ERROR_CATEGORIES, errorCategorySchema } from '../domain/exercise-schema.ts';
import { FREE_KINDS, freePracticeCounts, MAX_FREE_LESSONS } from '../domain/free-practice.ts';
import { MINUTE_OPTIONS } from '../domain/planner.ts';
import { POS } from '../content/schema.ts';
import { professionPrompt } from '../content/norway.ts';
import type { UiLang } from '../course/types.ts';
import type { Config } from './config.ts';
import { lanAddresses } from './certs.ts';
import { type Db, json } from './db/database.ts';
import { createSharedAccount, shareDisplayName, type Accounts } from './accounts.ts';
import { clearCookie, clientAddress, createAuthSession, destroyAllAuthSessions, destroyAuthSession, destroyOtherAuthSessions, hashPassword, RateLimiter, sessionCookie, verifyDummyPassword, verifyPassword, viaHttps } from './auth.ts';
import { HttpError, type Router } from './http.ts';
import { newId, nowIso } from './util.ts';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { AiService } from './ai/service.ts';
import { isExplainLang, type ExplainLang } from '../ai/prompts.ts';
import { startScenario, tutorLanguageFor } from './ai/features.ts';
import { learnerLevel, serverPlanPort } from './services/plan-input.ts';
import { findScenario, parseScenario } from '../ai/scenarios.ts';
import { aiRecommendation, aiReviewAttempt, generateExercises, professionVocabulary, reviewConversation, ruleRecommendation, tutorMessage, writingFeedback, analyzeReadingText, explainWord } from './ai/features.ts';
import { addVocabularyToUser, dueCardIds } from './services/cards.ts';
import { allGrammar, allLessons, completedLessonIds, displayLemma, getLesson, isLessonUnlocked, learnerName, personalize, rowToVocab, type VocabRow } from './services/content.ts';
import { latestAttempts, overrideAttempt } from './services/progress.ts';
import {
  advance,
  answerStep,
  cardBackForStep,
  createSession,
  extendSession,
  finishSession,
  getSessionView,
  reviewStep,
  revealStep,
  sessionSummary, getSessionStep, activeSession,
  setPaused,
  shortenSession,
  swapStep,
  syncStepWithAttempt,
  sessionTutorContext,
} from './services/sessions.ts';
import { dashboard, deleteData, exportData, statistics } from './services/stats.ts';
import { importPhoneBackup, PHONE_BACKUP_MAX_BYTES, phoneBackupSchema } from './services/phone-import.ts';
import { deleteUser, listUsers, MIN_PASSWORD, resetPassword, setAdmin } from './services/users.ts';
import { createUserText, deleteUserText, getUserText, listeningOverview, lookupVocabulary, readingOverview, speakingOverview } from './services/practice.ts';
import { masteryLabel } from '../domain/mastery.ts';
import { MAX_TTS_CHARS, sendAudio, TtsBusyError, type TtsService } from './tts.ts';
import { answerPlacementTest, applyPlacementTest, cancelPlacementTest, placementOverview, startPlacementTest, undoPlacement } from './services/placement.ts';
import { DAILY_GOAL_OPTIONS } from '../domain/streak.ts';
import { checkQuestion, examOverview, publicExam, publicStories, publicStory, writingModel } from '../domain/exam.ts';
import { IMPORT_MAX_CHARS, parseVocabularyCsv, sameWord } from '../domain/csv-import.ts';

const requestId = z.string().min(8).max(80);
/** Word typed before deleting: one per interface language (no Ö on an English or Norwegian keyboard), upper or lower case – the same list as client/local/delete-word.ts. */
const deleteWord = z.string().max(40).refine((v) => ['LÖSCHEN', 'DELETE', 'SLETT'].includes(v.trim().toUpperCase()), { error: 'Bitte zur Bestätigung LÖSCHEN eingeben.' });
const minutes = z.number().int().min(1).max(240);

/** Addresses under which phones find the app in the Wi-Fi (network mode), https preferred. */
export function phoneAppInfo(config: Config): { lan: boolean; https: boolean; urls: string[] } {
  const lan = config.HOST === '0.0.0.0';
  const https = config.HTTPS !== 'off';
  const ips = lan ? lanAddresses().filter((ip) => !ip.startsWith('127.')) : [];
  return { lan, https, urls: ips.map((ip) => (https ? `https://${ip}:${config.HTTPS_PORT}/app/` : `http://${ip}:${config.PORT}/app/`)) };
}

/** Interface language of the account: only languages the course offers (German is not offered in the German course). */
function uiLang(v: unknown): UiLang {
  return course().uiLangs.includes(v as UiLang) ? (v as UiLang) : defaultUiLang();
}

/**
 * Spreadsheet programs run a field that starts with = + - @ (or a tab/line break before it) as a formula. Such fields get
 * a leading apostrophe in the CSV export: Excel and LibreOffice then show them as text.
 */
export function csvSafe(field: string): string {
  return /^[=+\-@\t\r\n]/.test(field) ? `'${field}` : field;
}

export function registerRoutes(r: Router, db: Db, config: Config, ai: AiService, tts?: TtsService, accounts: Accounts = { db, shared: false }): void {
  // 1.2.0: accounts and sign-ins are shared by both courses (src/server/accounts.ts); learning data stays in `db`
  const adb = accounts.db;
  const loginLimiter = new RateLimiter(10, 10 * 60_000);
  // all sign-in attempts of one address, whatever the name: guessing with ever new names is slowed down as well
  const addressLimiter = new RateLimiter(50, 10 * 60_000);
  // new texts for Piper per account and minute (files from the cache do not count)
  const ttsLimiter = new RateLimiter(60, 60_000);
  // backups of the phone app: few per account, and only one is read and written at a time (up to 40 MB in memory)
  const importLimiter = new RateLimiter(10, 60 * 60_000);
  let importing = false;
  /** „Secure“ for the sign-in cookie: set in .env or the request came over https (front door of the PC version). */
  const secureCookie = (req: IncomingMessage): boolean => config.COOKIE_SECURE || viaHttps(req);
  const maxNew = (userId: string): number => db.get<{ max_new_cards: number }>('SELECT max_new_cards FROM user_settings WHERE user_id = ?', userId)?.max_new_cards ?? 15;
  /** Language in which the AI explains: current interface language (header), otherwise the account default. */
  const explainLang = (req: IncomingMessage, userId: string): ExplainLang => {
    const h = req.headers['x-ui-lang'];
    const v = Array.isArray(h) ? h[0] : h;
    if (isExplainLang(v)) return v;
    const stored = db.get<{ ui_language: string }>('SELECT ui_language FROM user_settings WHERE user_id = ?', userId)?.ui_language;
    return isExplainLang(stored) ? stored : defaultUiLang();
  };

  const newAccount = z.object({
    username: z.string().trim().min(2).max(40).regex(/^[\p{L}\p{N}._-]+$/u, 'Nur Buchstaben, Zahlen, Punkt, Unter- und Bindestrich'),
    password: z.string().min(MIN_PASSWORD, `Mindestens ${MIN_PASSWORD} Zeichen`).max(200),
    displayName: z.string().trim().min(1).max(60),
    // language chosen on the first start (0.17.0) becomes the account default
    uiLanguage: z.enum(['de', 'en', 'no']).optional(),
  });
  /** New account with profile and settings – by the person (sign-in page) or by an admin (user management). */
  const createAccount = (a: z.output<typeof newAccount>, isAdmin: boolean): string => {
    if (adb.get('SELECT id FROM users WHERE username = ?', a.username)) throw new HttpError(409, 'Dieser Benutzername ist bereits vergeben.', 'username_taken');
    const id = newId();
    const now = nowIso();
    const hash = hashPassword(a.password);
    // German course: the account goes into the shared accounts, this course gets its entry right away
    if (accounts.shared) createSharedAccount(adb, id, a.username, hash, isAdmin, a.displayName, a.uiLanguage);
    db.tx(() => {
      db.run('INSERT INTO users (id, username, password_hash, created_at, is_admin) VALUES (?, ?, ?, ?, ?)', id, a.username, accounts.shared ? '!shared' : hash, now, isAdmin ? 1 : 0);
      db.run("INSERT INTO profiles (user_id, display_name, goal, created_at, updated_at) VALUES (?, ?, ?, ?, ?)", id, a.displayName, course().defaultGoal, now, now);
      db.run('INSERT INTO user_settings (user_id, updated_at, ui_language, theme) VALUES (?, ?, ?, \'system\')', id, now, uiLang(a.uiLanguage));
    });
    return id;
  };

  // ───────────── Auth ─────────────
  r.public('GET', '/api/auth/status', () => ({
    hasUsers: (adb.get<{ n: number }>('SELECT COUNT(*) AS n FROM users')?.n ?? 0) > 0,
    registrationOpen: config.ALLOW_REGISTRATION,
  }));

  r.public('POST', '/api/auth/register', async (ctx) => {
    const hasUsers = (adb.get<{ n: number }>('SELECT COUNT(*) AS n FROM users')?.n ?? 0) > 0;
    if (!config.ALLOW_REGISTRATION && hasUsers) throw new HttpError(403, 'Die Registrierung ist deaktiviert.', 'registration_closed');
    loginLimiter.check(`reg:${clientAddress(ctx.req)}`);
    const body = await ctx.body(newAccount);
    // The first account becomes admin (user management)
    const id = createAccount(body, !hasUsers);
    const s = createAuthSession(adb, id, config.SESSION_TTL_DAYS);
    ctx.setCookie(sessionCookie(s.token, s.expires, secureCookie(ctx.req)));
    return { user: { id, username: body.username } };
  });

  r.public('POST', '/api/auth/login', async (ctx) => {
    const body = await ctx.body(z.object({ username: z.string().max(40), password: z.string().max(200) }));
    addressLimiter.check(clientAddress(ctx.req), 'Zu viele Anmeldeversuche. Bitte warte einige Minuten.');
    loginLimiter.check(`login:${clientAddress(ctx.req)}:${body.username.toLowerCase()}`, 'Zu viele Anmeldeversuche. Bitte warte einige Minuten.');
    const u = adb.get<{ id: string; username: string; password_hash: string }>('SELECT id, username, password_hash FROM users WHERE username = ?', body.username);
    // unknown name: compute a password check anyway, so that the time of the answer does not tell whether the account exists
    if (!u) verifyDummyPassword(body.password);
    if (!u || !verifyPassword(body.password, u.password_hash)) throw new HttpError(401, 'Benutzername oder Passwort ist falsch.', 'bad_credentials');
    const s = createAuthSession(adb, u.id, config.SESSION_TTL_DAYS);
    ctx.setCookie(sessionCookie(s.token, s.expires, secureCookie(ctx.req)));
    return { user: { id: u.id, username: u.username } };
  });

  r.public('POST', '/api/auth/logout', (ctx) => {
    destroyAuthSession(adb, ctx.req);
    ctx.setCookie(clearCookie(secureCookie(ctx.req)));
    return { ok: true };
  });

  r.get('/api/me', ({ user }) => {
    const p = db.get<Record<string, string>>('SELECT * FROM profiles WHERE user_id = ?', user.id);
    const s = db.get<Record<string, string | number>>('SELECT * FROM user_settings WHERE user_id = ?', user.id);
    return {
      user,
      profile: p ? { displayName: p.display_name, targetLevel: p.target_level, goal: p.goal, profession: p.profession, interests: json.parse(p.interests, []), onboarded: Boolean(p.onboarded_at), welcomeDone: Boolean(p.welcome_done_at), tourDone: Boolean(p.tour_done_at) } : null,
      settings: s
        ? {
            aiMode: s.ai_mode,
            correctionMode: s.correction_mode,
            tutorLanguage: s.tutor_language_auto === 1 ? 'auto' : (s.tutor_language ?? 'de'),
            // For „automatic“: level and the resulting language so that the interface can explain it
            tutorLanguageAuto: s.tutor_language_auto === 1 ? { level: learnerLevel(db, user.id), language: tutorLanguageFor(db, user.id) } : null,
            monthlyBudgetUsd: s.monthly_budget_usd,
            defaultMinutes: s.default_minutes,
            maxNewCards: s.max_new_cards,
            theme: s.theme,
            fontScale: s.font_scale,
            reducedMotion: s.reduced_motion === 1,
            ttsEnabled: s.tts_enabled === 1,
            dailyGoalMinutes: s.daily_goal_minutes ?? 10,
            uiLanguage: uiLang(s.ui_language),
          }
        : null,
      ai: { configured: ai.configured },
      tts: { server: Boolean(tts?.available), voices: tts?.voices.map((v) => v.label) ?? [] },
      content: { version: course().contentVersion, source: course().contentSource },
      course: course().id,
      // Phone app (0.16.0): addresses in the Wi-Fi (network mode only); https so that it works offline
      phoneApp: phoneAppInfo(config),
    };
  });

  // ───────────── Speech output (Piper, local) ─────────────
  // GET so that <audio> can load the file directly (important for the iPhone: playing within the click).
  // The text is in the URL – the server logs contain no URLs/query parameters.
  r.get('/api/tts', async ({ user, query, req, res }) => {
    if (!tts?.available) throw new HttpError(404, 'Die Sprachausgabe auf dem Server ist nicht eingerichtet.', 'tts_unavailable');
    const q = z
      .object({ text: z.string().trim().min(1).max(MAX_TTS_CHARS), voice: z.coerce.number().int().min(0).max(9).default(0), rate: z.coerce.number().min(0.5).max(1.3).default(0.9) })
      .parse({ text: query.get('text') ?? '', voice: query.get('voice') ?? undefined, rate: query.get('rate') ?? undefined });
    if (!tts.cached(q.text, q.voice, q.rate)) ttsLimiter.check(user.id, 'Zu viele neue Texte für die Sprachausgabe. Bitte warte einen Moment.');
    let file: string;
    try {
      file = await tts.synthesize(q.text, q.voice, q.rate);
    } catch (e) {
      if (e instanceof TtsBusyError) throw new HttpError(429, 'Die Sprachausgabe ist gerade ausgelastet. Bitte versuche es gleich noch einmal.', 'tts_busy');
      process.stderr.write(`[tts] ${e instanceof Error ? e.message : 'Fehler'}\n`);
      throw new HttpError(502, 'Die Sprachausgabe hat nicht funktioniert.', 'tts_failed');
    }
    sendAudio(req, res, file);
  });

  r.put('/api/profile', async ({ user, body }) => {
    const b = await body(
      z.object({
        displayName: z.string().trim().min(1).max(60),
        targetLevel: z.enum(['A2', 'B1', 'B2', 'C1']),
        goal: z.string().trim().max(300),
        profession: z.string().trim().max(120),
        interests: z.array(z.string().trim().min(1).max(40)).max(12),
      }),
    );
    db.run('UPDATE profiles SET display_name = ?, target_level = ?, goal = ?, profession = ?, interests = ?, updated_at = ? WHERE user_id = ?', b.displayName, b.targetLevel, b.goal, b.profession, json.str(b.interests), nowIso(), user.id);
    shareDisplayName(accounts, user.id, b.displayName);
    return { ok: true };
  });

  r.put('/api/settings', async ({ user, body }) => {
    const b = await body(
      z.object({
        aiMode: z.enum(['economy', 'balanced', 'intensive']),
        correctionMode: z.enum(['immediate', 'end', 'on_request']),
        tutorLanguage: z.enum(['de', 'mixed', 'no', 'auto']).default('de'),
        // the upper limit is the owner's (AI_BUDGET_MAX_USD, default 500) and is checked below
        monthlyBudgetUsd: z.number().min(0),
        defaultMinutes: minutes,
        maxNewCards: z.number().int().min(0).max(100),
        theme: z.enum(['light', 'dark', 'system']),
        fontScale: z.number().min(0.85).max(1.4),
        reducedMotion: z.boolean(),
        ttsEnabled: z.boolean(),
        dailyGoalMinutes: minutes.optional(),
        uiLanguage: z.enum(['de', 'en', 'no']).optional(),
      }),
    );
    if (b.monthlyBudgetUsd > config.AI_BUDGET_MAX_USD) {
      // a budget saved before the limit was lowered may stay as it is (the AI service only counts it up to the limit) –
      // otherwise no other setting could be saved any more; choosing a new one above the limit is refused
      const saved = db.get<{ monthly_budget_usd: number }>('SELECT monthly_budget_usd FROM user_settings WHERE user_id = ?', user.id)?.monthly_budget_usd;
      if (saved !== b.monthlyBudgetUsd) throw new HttpError(400, `Das monatliche KI-Budget darf hier höchstens ${config.AI_BUDGET_MAX_USD.toFixed(2)} USD betragen.`, 'ai_budget_max');
    }
    if (b.dailyGoalMinutes !== undefined) db.run('UPDATE user_settings SET daily_goal_minutes = ? WHERE user_id = ?', b.dailyGoalMinutes, user.id);
    if (b.uiLanguage !== undefined) db.run('UPDATE user_settings SET ui_language = ? WHERE user_id = ?', uiLang(b.uiLanguage), user.id);
    db.run(
      `UPDATE user_settings SET ai_mode = ?, correction_mode = ?, tutor_language = COALESCE(?, tutor_language), tutor_language_auto = ?, monthly_budget_usd = ?, default_minutes = ?, max_new_cards = ?, theme = ?, font_scale = ?, reduced_motion = ?, tts_enabled = ?, updated_at = ? WHERE user_id = ?`,
      b.aiMode, b.correctionMode, b.tutorLanguage === 'auto' ? null : b.tutorLanguage, b.tutorLanguage === 'auto' ? 1 : 0, b.monthlyBudgetUsd, b.defaultMinutes, b.maxNewCards, b.theme, b.fontScale, b.reducedMotion ? 1 : 0, b.ttsEnabled ? 1 : 0, nowIso(), user.id,
    );
    return { ok: true };
  });

  // ───────────── Welcome flow (first sign-in) ─────────────
  r.post('/api/onboarding', async ({ user, body }) => {
    const b = await body(
      z.union([
        z.object({ skip: z.literal(true) }),
        z.object({
          displayName: z.string().trim().min(1).max(60),
          targetLevel: z.enum(['A2', 'B1', 'B2', 'C1']),
          goal: z.string().trim().max(300),
          profession: z.string().trim().max(120),
          interests: z.array(z.string().trim().min(1).max(40)).max(12),
          dailyGoalMinutes: minutes,
        }),
      ]),
    );
    const now = nowIso();
    db.tx(() => {
      if (!('skip' in b)) {
        db.run('UPDATE profiles SET display_name = ?, target_level = ?, goal = ?, profession = ?, interests = ?, welcome_done_at = ?, updated_at = ? WHERE user_id = ?', b.displayName, b.targetLevel, b.goal, b.profession, json.str(b.interests), now, now, user.id);
        db.run('UPDATE user_settings SET daily_goal_minutes = ?, updated_at = ? WHERE user_id = ?', b.dailyGoalMinutes, now, user.id);
      }
      db.run('UPDATE profiles SET onboarded_at = COALESCE(onboarded_at, ?) WHERE user_id = ?', now, user.id);
    });
    return { ok: true };
  });

  // ───────────── App tour (0.17.0) ─────────────
  // done: true after the tour (finished or skipped), false = show it again (settings)
  r.post('/api/tour', async ({ user, body }) => {
    const b = await body(z.object({ done: z.boolean() }));
    db.run('UPDATE profiles SET tour_done_at = ?, updated_at = ? WHERE user_id = ?', b.done ? nowIso() : null, nowIso(), user.id);
    return { ok: true };
  });

  // ───────────── Placement test (DID-05) ─────────────
  r.get('/api/placement', ({ user }) => placementOverview(db, user.id));
  r.post('/api/placement', ({ user }) => startPlacementTest(db, user.id));
  r.post('/api/placement/undo', ({ user }) => undoPlacement(db, user.id));
  r.post('/api/placement/:id/answer', async ({ user, params, body }) => {
    const b = await body(z.object({ exerciseId: z.string().min(1).max(80), answer: z.unknown(), skipped: z.boolean().optional() }));
    return answerPlacementTest(db, user.id, params.id as string, b.exerciseId, b.answer, b.skipped ?? false);
  });
  r.post('/api/placement/:id/apply', ({ user, params }) => applyPlacementTest(db, user.id, params.id as string));
  r.post('/api/placement/:id/cancel', ({ user, params }) => cancelPlacementTest(db, user.id, params.id as string));

  r.post('/api/account/change-password', async ({ user, body, req }) => {
    const b = await body(z.object({ current: z.string().max(200), next: z.string().min(8).max(200) }));
    // the current password must not be guessable without limit (same limiter as the sign-in)
    loginLimiter.check(`password:${user.id}`);
    const u = adb.get<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = ?', user.id);
    if (!u || !verifyPassword(b.current, u.password_hash)) throw new HttpError(400, 'Das aktuelle Passwort stimmt nicht.');
    adb.run('UPDATE users SET password_hash = ? WHERE id = ?', hashPassword(b.next), user.id);
    // whoever else is signed in with the old password is signed out; this device stays signed in
    destroyOtherAuthSessions(adb, req, user.id);
    return { ok: true };
  });

  // „Überall abmelden“: ends every sign-in of the account, this one included (a lost or borrowed device is out at once)
  r.post('/api/account/sign-out-everywhere', (ctx) => {
    const ended = destroyAllAuthSessions(adb, ctx.user.id);
    ctx.setCookie(clearCookie(secureCookie(ctx.req)));
    return { ok: true, ended };
  });

  // ───────────── Overview & learning path ─────────────
  r.get('/api/dashboard', ({ user }) => ({ ...dashboard(db, user.id), recommendation: ruleRecommendation(db, user.id) }));

  r.get('/api/path', ({ user }) => {
    const completed = completedLessonIds(db, user.id);
    const progress = new Map(db.all<{ lesson_id: string; status: string; accuracy: number | null; placed: number; check_due_at: string | null; check_passed_at: string | null }>('SELECT lesson_id, status, accuracy, placed, check_due_at, check_passed_at FROM lesson_progress WHERE user_id = ?', user.id).map((p) => [p.lesson_id, p]));
    const nowIsoStr = new Date().toISOString();
    const lessons = allLessons(db).map((l) => ({
      id: l.id,
      level: l.level,
      order: l.order,
      title: l.title,
      subtitle: l.subtitle,
      topic: l.topic,
      estimatedMinutes: l.estimatedMinutes,
      exerciseCount: l.exerciseIds.length,
      status: progress.get(l.id)?.status ?? (isLessonUnlocked(l, completed) ? 'available' : 'locked'),
      accuracy: progress.get(l.id)?.accuracy ?? null,
      placed: progress.get(l.id)?.placed === 1,
      // Competence check: consolidated or due (DID-05)
      solid: Boolean(progress.get(l.id)?.check_passed_at),
      checkDue: !progress.get(l.id)?.check_passed_at && Boolean(progress.get(l.id)?.check_due_at && progress.get(l.id)!.check_due_at! <= nowIsoStr),
      prerequisiteIds: l.prerequisiteIds,
    }));
    // texts of the levels belong to the course (rule 1), as in the phone app
    const levels = course().levels.map((lv) => ({ ...lv, available: lessons.some((l) => l.level === lv.level) }));
    return { lessons, levels };
  });

  r.get('/api/lessons/:id', ({ user, params }) => {
    const l = personalize(getLesson(db, params.id as string), learnerName(db, user.id));
    const completed = completedLessonIds(db, user.id);
    const latest = latestAttempts(db, user.id, l.exerciseIds);
    const vocab = l.vocabularyIds.length
      ? db.all<VocabRow>(`SELECT * FROM vocabulary WHERE id IN (${l.vocabularyIds.map(() => '?').join(',')})`, ...l.vocabularyIds).map(rowToVocab)
      : [];
    const p = db.get<{ status: string; accuracy: number | null; placed: number }>('SELECT status, accuracy, placed FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', user.id, l.id);
    return {
      ...l,
      unlocked: isLessonUnlocked(l, completed),
      status: p?.status ?? null,
      accuracy: p?.accuracy ?? null,
      placed: p?.placed === 1,
      vocabulary: vocab.map((v) => ({ ...v, display: displayLemma(v) })),
      exerciseStatus: l.exerciseIds.map((id) => ({ id, last: latest.get(id)?.result ?? null })),
      grammar: allGrammar(db).filter((g) => l.grammarTopicIds.includes(g.id)).map((g) => ({ id: g.id, title: g.title })),
    };
  });

  // ───────────── Sessions ─────────────
  r.get('/api/free-practice', ({ user }) => {
    const counts = freePracticeCounts(serverPlanPort(db, user.id), new Date());
    return { lessons: allLessons(db).flatMap((l) => (counts[l.id] ? [{ id: l.id, level: l.level, title: l.title, counts: counts[l.id] }] : [])) };
  });
  r.post('/api/sessions', async ({ req, user, body }) => {
    const b = await body(
      z.object({
        minutes,
        mode: z.enum(['mixed', 'reviews', 'lesson', 'grammar', 'practice', 'mistakes', 'free']).default('mixed'),
        lessonId: z.string().max(40).optional(),
        grammarTopicId: z.string().max(60).optional(),
        practiceId: z.string().max(60).optional(),
        replace: z.boolean().optional(),
        focusCategories: z.array(errorCategorySchema).max(3).optional(),
        plannerSource: z.enum(['rules', 'ai']).optional(),
        lessonScope: z.enum(['open', 'all']).optional(),
        skipIntro: z.boolean().optional(),
        // 1.5.0 „Freies Üben“: chosen completed lessons and kind of exercise
        free: z.object({ lessonIds: z.array(z.string().max(40)).max(MAX_FREE_LESSONS), kind: z.enum(FREE_KINDS) }).optional(),
        // 0.16.1: AI creates 10 new exercises (grammar topic, lesson or topic from the tutor) and the session practises exactly these
        aiGenerate: z.boolean().optional(),
        aiTopic: z.string().trim().max(300).optional(),
      }),
    );
    if (b.aiGenerate) {
      ai.assertAvailable(user.id);
      // Resolve an open session first – not only after the (long) generation
      if (activeSession(db, user.id) && !b.replace) throw new HttpError(409, 'Es gibt bereits eine offene Sitzung. Setze sie fort oder beende sie.', 'session_exists');
      const gen = await generateExercises(ai, db, user.id, { grammarTopicId: b.grammarTopicId, lessonId: b.lessonId, topic: b.aiTopic, count: 10 }, explainLang(req, user.id));
      if (!gen.published.length) throw new HttpError(502, 'Die KI konnte gerade keine gültigen Aufgaben erstellen. Bitte versuche es noch einmal.', 'ai_invalid_output');
      const title = b.grammarTopicId ? (allGrammar(db).find((g) => g.id === b.grammarTopicId)?.title ?? '') : (b.aiTopic ?? '');
      return createSession(db, user.id, { minutes: b.minutes, mode: 'grammar', replace: b.replace, exerciseIds: gen.published, reasons: [`KI-Übung: ${gen.published.length} neue Aufgaben${title ? ` zu „${title}“` : ''}.`], plannerSource: 'ai' }, maxNew(user.id));
    }
    return createSession(db, user.id, b, maxNew(user.id));
  });
  r.get('/api/sessions/active', ({ user }) => {
    const row = db.get<{ id: string }>("SELECT id FROM learning_sessions WHERE user_id = ? AND status IN ('active','paused') ORDER BY updated_at DESC LIMIT 1", user.id);
    return { session: row ? getSessionView(db, user.id, row.id) : null };
  });
  r.get('/api/sessions/:id', ({ user, params }) => getSessionView(db, user.id, params.id as string));
  r.get('/api/sessions/:id/summary', ({ user, params }) => sessionSummary(db, user.id, params.id as string));
  r.get('/api/sessions/:id/steps/:index', ({ user, params }) => getSessionStep(db, user.id, params.id as string, Number(params.index)));

  const stepParams = (p: Record<string, string>) => ({ id: p.id as string, index: z.coerce.number().int().min(0).max(1000).parse(p.index) });
  r.post('/api/sessions/:id/steps/:index/answer', async ({ req, user, params, body }) => {
    const { id, index } = stepParams(params);
    const b = await body(z.object({ requestId, answer: z.unknown(), durationMs: z.number().int().min(0).max(86_400_000).default(0) }));
    return answerStep(db, user.id, id, index, { requestId: b.requestId, answer: b.answer, durationMs: b.durationMs }, explainLang(req, user.id));
  });
  r.post('/api/sessions/:id/steps/:index/reveal', async ({ req, user, params, body }) => {
    const { id, index } = stepParams(params);
    const b = await body(z.object({ requestId }));
    return revealStep(db, user.id, id, index, b.requestId, explainLang(req, user.id));
  });
  r.post('/api/sessions/:id/steps/:index/card-back', async ({ req, user, params, body }) => {
    const { id, index } = stepParams(params);
    const b = await body(z.object({ typed: z.string().max(200).nullable().default(null) }));
    return cardBackForStep(db, user.id, id, index, b.typed, explainLang(req, user.id));
  });
  r.post('/api/sessions/:id/steps/:index/review', async ({ user, params, body }) => {
    const { id, index } = stepParams(params);
    const b = await body(z.object({ requestId, rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]), typed: z.string().max(200).nullable().default(null), durationMs: z.number().int().min(0).default(0) }));
    return reviewStep(db, user.id, id, index, b);
  });
  r.post('/api/sessions/:id/steps/:index/swap', async ({ user, params, body }) => {
    const { id, index } = stepParams(params);
    // 0.27.0: { noAudio: true } = „Kann ich gerade nicht anhören“ → exercise without sound instead
    const b = await body(z.object({ noAudio: z.boolean().optional() }).default({}));
    return swapStep(db, user.id, id, index, maxNew(user.id), { noAudio: b.noAudio === true });
  });
  r.post('/api/sessions/:id/advance', async ({ user, params, body }) => {
    const b = await body(z.object({ from: z.number().int().min(0), durationMs: z.number().int().min(0).default(0) }));
    return advance(db, user.id, params.id as string, b.from, b.durationMs);
  });
  r.post('/api/sessions/:id/pause', ({ user, params }) => setPaused(db, user.id, params.id as string, true));
  r.post('/api/sessions/:id/resume', ({ user, params }) => setPaused(db, user.id, params.id as string, false));
  r.post('/api/sessions/:id/finish', ({ user, params }) => finishSession(db, user.id, params.id as string));
  // Tutor as a sidebar in the study session (UX-05): own conversation with context for the current exercise
  r.post('/api/sessions/:id/tutor', async ({ req, res, user, params, query, body }) => {
    const b = await body(z.object({ text: z.string().trim().min(1).max(2000), conversationId: z.string().trim().min(1).max(80).optional() }));
    const extra = sessionTutorContext(db, user.id, params.id as string);
    ai.assertAvailable(user.id);
    let convId = b.conversationId && db.get<{ id: string }>('SELECT id FROM conversations WHERE id = ? AND user_id = ? AND scenario IS NULL', b.conversationId, user.id)?.id;
    if (!convId) {
      convId = newId();
      db.run(
        "INSERT INTO conversations (id, user_id, title, mode, scenario, created_at, updated_at) VALUES (?, ?, ?, 'free', NULL, ?, ?)",
        convId, user.id, 'Frage zur Lernsitzung', nowIso(), nowIso(),
      );
    }
    const cid = convId;
    if (query.get('stream') === '1') return streamReply(res, async (onReply) => ({ conversationId: cid, ...(await tutorMessage(ai, db, user.id, cid, b.text, explainLang(req, user.id), extra, onReply)) }));
    const r = await tutorMessage(ai, db, user.id, convId, b.text, explainLang(req, user.id), extra);
    return { conversationId: convId, ...r };
  });
  r.post('/api/sessions/:id/shorten', async ({ user, params, body }) => {
    const b = await body(z.object({ minutes }));
    return shortenSession(db, user.id, params.id as string, b.minutes);
  });
  r.post('/api/sessions/:id/extend', async ({ user, params, body }) => {
    const b = await body(z.object({ minutes }));
    return extendSession(db, user.id, params.id as string, b.minutes, maxNew(user.id));
  });

  // Correction of a grading by the user (AC-04, KI-03)
  r.post('/api/attempts/:id/override', async ({ user, params, body }) => {
    const b = await body(z.object({ correct: z.boolean() }));
    const attempt = overrideAttempt(db, user.id, params.id as string, b.correct, 'user');
    syncStepWithAttempt(db, user.id, attempt.id);
    return { attempt };
  });
  r.post('/api/attempts/:id/ai-review', async ({ req, user, params }) => {
    const res = await aiReviewAttempt(ai, db, user.id, params.id as string, explainLang(req, user.id));
    syncStepWithAttempt(db, user.id, params.id as string);
    return res;
  });

  // ───────────── Vocabulary & dictionary ─────────────
  r.get('/api/vocabulary', ({ user, query }) => {
    const q = (query.get('q') ?? '').trim().toLowerCase().slice(0, 80);
    const scope = query.get('scope') === 'all' ? 'all' : 'mine';
    const topic = query.get('topic') ?? '';
    const where: string[] = ['(v.owner_user_id IS NULL OR v.owner_user_id = ?)'];
    const params: (string | number)[] = [user.id];
    if (scope === 'mine') where.push('uv.user_id IS NOT NULL');
    if (q) {
      where.push('(LOWER(v.lemma) LIKE ? OR LOWER(v.meaning_de) LIKE ? OR LOWER(v.forms) LIKE ?)');
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    if (topic) {
      where.push('v.topic = ?');
      params.push(topic);
    }
    const rows = db.all<VocabRow & { in_dict: number | null; user_note: string | null; added_from: string | null }>(
      `SELECT v.*, uv.user_id IS NOT NULL AS in_dict, uv.note AS user_note, uv.added_from FROM vocabulary v
       LEFT JOIN user_vocabulary uv ON uv.vocabulary_id = v.id AND uv.user_id = ?
       WHERE ${where.join(' AND ')} ORDER BY v.level, v.topic, v.lemma LIMIT 500`,
      user.id, ...params,
    );
    const cardRows = db.all<{ vocabulary_id: string; direction: string; state: string; due_at: string; reps: number }>('SELECT vocabulary_id, direction, state, due_at, reps FROM cards WHERE user_id = ?', user.id);
    const cards = new Map<string, { direction: string; state: string; dueAt: string; reps: number }[]>();
    for (const c of cardRows) cards.set(c.vocabulary_id, [...(cards.get(c.vocabulary_id) ?? []), { direction: c.direction, state: c.state, dueAt: c.due_at, reps: c.reps }]);
    const topics = db.all<{ topic: string }>('SELECT DISTINCT topic FROM vocabulary WHERE owner_user_id IS NULL OR owner_user_id = ? ORDER BY topic', user.id).map((t) => t.topic);
    return {
      items: personalize(rows.map((r) => ({ ...rowToVocab(r), display: displayLemma(rowToVocab(r)), inDictionary: r.in_dict === 1, userNote: r.user_note ?? '', addedFrom: r.added_from, cards: cards.get(r.id) ?? [] })), learnerName(db, user.id)),
      topics,
      // 0.27.1: form training only after the path has taught the forms
      formsReady: course().forms.ready(completedLessonIds(db, user.id)),
    };
  });

  const newVocab = z.object({
    lemma: z.string().trim().min(1).max(80),
    pos: z.enum(POS),
    gender: z.enum(['m', 'f', 'n', 'pl']).nullable(),
    meaningDe: z.string().trim().min(1).max(160),
    forms: z.array(z.string().trim().min(1).max(60)).max(6).default([]),
    example: z.object({ no: z.string().trim().min(1).max(200), de: z.string().trim().min(1).max(200) }).nullable().default(null),
    note: z.string().trim().max(300).default(''),
    source: z.enum(['user', 'tutor']).default('user'),
    force: z.boolean().default(false),
  });
  r.post('/api/vocabulary', async ({ user, body }) => {
    const b = await body(newVocab);
    // Duplicate detection by lemma/part of speech/meaning (V-03)
    const dupes = db.all<VocabRow>(
      'SELECT * FROM vocabulary WHERE LOWER(lemma) = LOWER(?) AND pos = ? AND (owner_user_id IS NULL OR owner_user_id = ?)',
      b.lemma, b.pos, user.id,
    );
    const sameMeaning = dupes.find((d) => d.meaning_de.toLowerCase().includes(b.meaningDe.toLowerCase()) || b.meaningDe.toLowerCase().includes(d.meaning_de.toLowerCase()));
    if (sameMeaning && !b.force) {
      addVocabularyToUser(db, user.id, [sameMeaning.id], b.source);
      return { status: 'existing', item: rowToVocab(sameMeaning) };
    }
    if (dupes.length > 0 && !b.force) return { status: 'possible_duplicate', candidates: dupes.map(rowToVocab) };
    const id = `v.u.${newId().slice(0, 13)}`;
    db.tx(() => {
      db.run(
        `INSERT INTO vocabulary (id, lemma, pos, gender, meaning_de, forms, examples, topic, level, lesson_id, note, source, owner_user_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Eigene Wörter', 'A1', NULL, NULL, ?, ?, ?)`,
        id, b.lemma, b.pos, b.gender, b.meaningDe, json.str(b.forms), json.str(b.example ? [b.example] : []), b.source, user.id, nowIso(),
      );
      addVocabularyToUser(db, user.id, [id], b.source);
      if (b.note) db.run('UPDATE user_vocabulary SET note = ? WHERE user_id = ? AND vocabulary_id = ?', b.note, user.id, id);
    });
    return { status: 'created', item: rowToVocab(db.get<VocabRow>('SELECT * FROM vocabulary WHERE id = ?', id) as VocabRow) };
  });
  // Specialist vocabulary for the job (NO-03): the AI suggests, the person chooses, only then is it saved
  const professionInput = z.string().trim().min(2).max(80).transform((v) => v.replace(/[\r\n<>]/g, ' '));
  r.post('/api/vocabulary/profession', async ({ req, user, body }) => {
    const b = await body(z.object({ profession: professionInput.optional() }));
    const profession = b.profession ?? db.get<{ profession: string }>('SELECT profession FROM profiles WHERE user_id = ?', user.id)?.profession?.trim();
    if (!profession) throw new HttpError(400, 'Bitte gib deinen Beruf an.', 'validation');
    return { profession, ...(await professionVocabulary(ai, db, user.id, profession, explainLang(req, user.id))) };
  });
  r.post('/api/vocabulary/profession/save', async ({ user, body }) => {
    const term = z.object({
      lemma: z.string().trim().min(1).max(80),
      pos: z.enum(POS),
      gender: z.enum(['m', 'f', 'n']).nullable(),
      meaning_de: z.string().trim().min(1).max(160),
      example_no: z.string().trim().max(200).nullable().default(null),
      example_de: z.string().trim().max(200).nullable().default(null),
    });
    const b = await body(z.object({ profession: professionInput, terms: z.array(term).min(1).max(20) }));
    const topic = `Fachwortschatz: ${b.profession}`.slice(0, 100);
    let created = 0;
    let existing = 0;
    db.tx(() => {
      for (const t of b.terms) {
        const candidates = db.all<VocabRow>('SELECT * FROM vocabulary WHERE LOWER(lemma) = LOWER(?) AND (owner_user_id IS NULL OR owner_user_id = ?)', t.lemma, user.id);
        const same = candidates.find((d) => sameWord({ lemma: d.lemma, pos: d.pos, meaningDe: d.meaning_de }, { lemma: t.lemma, pos: t.pos, meaningDe: t.meaning_de }));
        if (same) {
          addVocabularyToUser(db, user.id, [same.id], 'tutor');
          existing++;
          continue;
        }
        const id = `v.u.${newId().slice(0, 13)}`;
        const example = t.example_no && t.example_de ? [{ no: t.example_no, de: t.example_de }] : [];
        db.run(
          `INSERT INTO vocabulary (id, lemma, pos, gender, meaning_de, forms, examples, topic, level, lesson_id, note, source, owner_user_id, created_at)
           VALUES (?, ?, ?, ?, ?, '[]', ?, ?, 'B1', NULL, NULL, 'tutor', ?, ?)`,
          id, t.lemma, t.pos, t.gender, t.meaning_de, json.str(example), topic, user.id, nowIso(),
        );
        addVocabularyToUser(db, user.id, [id], 'tutor');
        created++;
      }
      // Remember the job in the profile if none is entered yet
      db.run("UPDATE profiles SET profession = ?, updated_at = ? WHERE user_id = ? AND profession = ''", b.profession, nowIso(), user.id);
    });
    return { created, existing, topic };
  });

  // CSV import of own words (V-03): identical words are only linked, not created twice
  r.post('/api/vocabulary/import', async ({ user, body }) => {
    const b = await body(z.object({ csv: z.string().min(1).max(IMPORT_MAX_CHARS) }));
    const parsed = parseVocabularyCsv(b.csv, course().id);
    let created = 0;
    let existing = 0;
    db.tx(() => {
      for (const it of parsed.items) {
        const candidates = db.all<VocabRow>('SELECT * FROM vocabulary WHERE LOWER(lemma) = LOWER(?) AND (owner_user_id IS NULL OR owner_user_id = ?)', it.lemma, user.id);
        const same = candidates.find((d) => sameWord({ lemma: d.lemma, pos: d.pos, meaningDe: d.meaning_de }, it));
        if (same) {
          addVocabularyToUser(db, user.id, [same.id], 'user');
          existing++;
          continue;
        }
        const id = `v.u.${newId().slice(0, 13)}`;
        db.run(
          `INSERT INTO vocabulary (id, lemma, pos, gender, meaning_de, forms, examples, topic, level, lesson_id, note, source, owner_user_id, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'Eigene Wörter', 'A1', NULL, NULL, 'user', ?, ?)`,
          id, it.lemma, it.pos, it.gender, it.meaningDe, json.str(it.forms), json.str(it.example ? [it.example] : []), user.id, nowIso(),
        );
        addVocabularyToUser(db, user.id, [id], 'user');
        if (it.note) db.run('UPDATE user_vocabulary SET note = ? WHERE user_id = ? AND vocabulary_id = ?', it.note, user.id, id);
        created++;
      }
    });
    return { created, existing, errors: parsed.errors.slice(0, 20) };
  });
  r.post('/api/vocabulary/:id/add', ({ user, params }) => {
    const v = db.get('SELECT id FROM vocabulary WHERE id = ? AND (owner_user_id IS NULL OR owner_user_id = ?)', params.id as string, user.id);
    if (!v) throw new HttpError(404, 'Wort nicht gefunden.', 'not_found');
    return { created: addVocabularyToUser(db, user.id, [params.id as string], 'manual') };
  });
  r.put('/api/vocabulary/:id/note', async ({ user, params, body }) => {
    const b = await body(z.object({ note: z.string().max(500) }));
    const res = db.run('UPDATE user_vocabulary SET note = ? WHERE user_id = ? AND vocabulary_id = ?', b.note, user.id, params.id as string);
    if (res.changes === 0) throw new HttpError(404, 'Wort ist nicht in deinem Wörterbuch.', 'not_found');
    return { ok: true };
  });
  r.delete('/api/vocabulary/:id', ({ user, params }) => {
    db.tx(() => {
      db.run('DELETE FROM cards WHERE user_id = ? AND vocabulary_id = ?', user.id, params.id as string);
      db.run('DELETE FROM user_vocabulary WHERE user_id = ? AND vocabulary_id = ?', user.id, params.id as string);
      db.run('DELETE FROM vocabulary WHERE id = ? AND owner_user_id = ?', params.id as string, user.id);
    });
    return { ok: true };
  });
  r.get('/api/vocabulary/export.csv', ({ user, res }) => {
    const rows = db.all<VocabRow & { user_note: string }>(
      'SELECT v.*, uv.note AS user_note FROM user_vocabulary uv JOIN vocabulary v ON v.id = uv.vocabulary_id WHERE uv.user_id = ? ORDER BY v.lemma',
      user.id,
    );
    const esc = (s: string): string => `"${csvSafe(s).replace(/"/g, '""')}"`;
    const csv = ['lemma;wortart;genus;bedeutung;formen;notiz', ...rows.map((r) => [r.lemma, r.pos, r.gender ?? '', r.meaning_de, json.parse<string[]>(r.forms, []).join(' | '), r.user_note ?? ''].map((x) => esc(String(x))).join(';'))].join('\n');
    res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${course().storage.prefix}-wortschatz.csv"` });
    res.end('﻿' + csv);
    return undefined;
  });

  // ───────────── Grammar ─────────────
  // ───────────── Listening, speaking, reading (H-01, S-01/S-02, L-01) ─────────────
  r.get('/api/listening', ({ user }) => ({ items: listeningOverview(db, user.id) }));
  r.get('/api/speaking', ({ user }) => speakingOverview(db, user.id));
  // ───────────── Norskprøve training and stories (0.25.0, domain/exam.ts) ─────────────
  r.get('/api/norskprove', () => ({ levels: examOverview() }));
  r.get('/api/norskprove/:level', ({ params }) => {
    const e = publicExam(params.level as string);
    if (!e) throw new HttpError(404, 'Diese Übungsprüfung gibt es nicht.', 'not_found');
    return e;
  });
  r.post('/api/norskprove/writing/:id/model', ({ params }) => {
    const model = writingModel(params.id as string);
    if (model === null) throw new HttpError(404, 'Diese Schreibaufgabe gibt es nicht.', 'not_found');
    return { model };
  });
  // 0.26.0: „Norge kort fortalt“ (history and culture; quiz solutions only via /api/questions/:id/check)
  r.get('/api/kultur', () => course().culture());
  r.get('/api/stories', () => ({ stories: publicStories() }));
  r.get('/api/stories/:id', ({ params }) => {
    const s = publicStory(params.id as string);
    if (!s) throw new HttpError(404, 'Diese Geschichte gibt es nicht.', 'not_found');
    return s;
  });
  r.post('/api/questions/:id/check', async ({ params, body }) => {
    const b = await body(z.object({ answer: z.number().int().min(0).max(9) }));
    const r2 = checkQuestion(params.id as string, b.answer);
    if (!r2) throw new HttpError(404, 'Diese Frage gibt es nicht.', 'not_found');
    return r2;
  });

  r.get('/api/reading', ({ user }) => readingOverview(db, user.id));
  r.get('/api/reading/lookup', ({ user, query }) => {
    const w = (query.get('w') ?? '').trim().slice(0, 60);
    if (!w) throw new HttpError(400, 'Kein Wort angegeben.', 'validation');
    return { word: w, matches: lookupVocabulary(db, user.id, w) };
  });
  r.post('/api/reading/texts', async ({ user, body }) => {
    const b = await body(z.object({ title: z.string().trim().max(120).default(''), body: z.string().max(6000) }));
    return createUserText(db, user.id, b);
  });
  r.get('/api/reading/texts/:id', ({ user, params }) => getUserText(db, user.id, params.id as string));
  r.delete('/api/reading/texts/:id', ({ user, params }) => deleteUserText(db, user.id, params.id as string));
  r.post('/api/reading/texts/:id/analyze', ({ req, user, params }) => analyzeReadingText(ai, db, user.id, params.id as string, explainLang(req, user.id)));
  r.post('/api/reading/explain', async ({ req, user, body }) => {
    const b = await body(z.object({ word: z.string().trim().min(1).max(60), sentence: z.string().trim().max(600).default('') }));
    return explainWord(ai, user.id, b, explainLang(req, user.id));
  });

  // ───────────── Living & working in Norway (NO-01 … NO-04) ─────────────
  r.get('/api/norway', ({ user }) => {
    const completed = completedLessonIds(db, user.id);
    const progress = new Map(db.all<{ lesson_id: string; status: string }>('SELECT lesson_id, status FROM lesson_progress WHERE user_id = ?', user.id).map((p) => [p.lesson_id, p.status]));
    const lessons = new Map(allLessons(db).map((l) => [l.id, l]));
    const profile = db.get<{ profession: string | null }>('SELECT profession FROM profiles WHERE user_id = ?', user.id);
    // Current level roughly from the last completed lesson (only as a hint for the tutor)
    const done = [...lessons.values()].filter((l) => completed.has(l.id)).sort((a, b) => b.order - a.order)[0];
    const profession = profile?.profession?.trim() ?? '';
    return {
      worlds: course().loadContent().norway.map((w) => ({
        ...w,
        lessons: w.lessonIds
          .map((id) => lessons.get(id))
          .filter((l): l is NonNullable<typeof l> => !!l)
          .map((l) => ({ id: l.id, level: l.level, title: l.title, subtitle: l.subtitle, status: progress.get(l.id) ?? (isLessonUnlocked(l, completed) ? 'available' : 'locked') })),
      })),
      profession: profession || null,
      // the German course has no prompt of its own for a profession yet (as in the phone app)
      professionPrompt: profession && course().id === 'no' ? professionPrompt(profession, done?.level ?? 'A1') : null,
    };
  });

  r.get('/api/grammar', ({ user }) => {
    const completed = completedLessonIds(db, user.id);
    const lessons = new Map(allLessons(db).map((l) => [l.id, l]));
    const next = allLessons(db).find((l) => !completed.has(l.id) && isLessonUnlocked(l, completed));
    const mastery = new Map(
      db.all<{ skill_id: string; wc: number; wt: number; n: number }>('SELECT skill_id, SUM(weighted_correct) AS wc, SUM(weighted_total) AS wt, SUM(attempts) AS n FROM mastery WHERE user_id = ? GROUP BY skill_id', user.id).map((m) => [m.skill_id, m]),
    );
    return allGrammar(db).map((g) => {
      const m = mastery.get(g.skillId);
      return {
        ...g,
        unlocked: completed.has(g.unlockLessonId) || next?.id === g.unlockLessonId,
        unlockLessonTitle: lessons.get(g.unlockLessonId)?.title ?? '',
        // Feedback 2026-12-06: link grammar ↔ lessons
        lessons: [...lessons.values()].filter((l) => l.id === g.unlockLessonId || l.grammarTopicIds.includes(g.id)).map((l) => ({ id: l.id, title: l.title, level: l.level })),
        mastery: masteryLabel(m ? { weightedCorrect: m.wc, weightedTotal: m.wt, attempts: m.n } : null),
        aiExerciseCount: db.get<{ n: number }>('SELECT COUNT(*) AS n FROM exercises WHERE grammar_topic_id = ? AND owner_user_id = ? AND active = 1', g.id, user.id)?.n ?? 0,
      };
    });
  });

  // ───────────── Error journal ─────────────
  // Menu counters: due cards, open mistakes (UX-02, 0.12.0)
  r.get('/api/nav-counts', ({ user }) => ({
    dueCards: dueCardIds(db, user.id, new Date()).length,
    openErrors: db.get<{ n: number }>("SELECT COUNT(*) AS n FROM error_events WHERE user_id = ? AND status = 'open'", user.id)?.n ?? 0,
    // 0.32.0: short menu for beginners
    lessonsDone: completedLessonIds(db, user.id).size,
  }));
  r.get('/api/errors', ({ user, query }) => {
    const status = query.get('status') ?? 'open';
    const rows = db.all<Record<string, string | null>>(
      `SELECT e.*, x.instruction, x.exercise_id_ref FROM error_events e
       LEFT JOIN (SELECT a.id AS attempt_id, ex.instruction, ex.id AS exercise_id_ref FROM attempts a JOIN exercises ex ON ex.id = a.exercise_id) x ON x.attempt_id = e.attempt_id
       WHERE e.user_id = ? ${status === 'all' ? '' : 'AND e.status = ?'} ORDER BY e.created_at DESC LIMIT 300`,
      ...(status === 'all' ? [user.id] : [user.id, status]),
    );
    const counts = new Map(
      db.all<{ category: string; n: number }>('SELECT e.error_category AS category, COUNT(*) AS n FROM attempts a JOIN exercises e ON e.id = a.exercise_id WHERE a.user_id = ? GROUP BY e.error_category', user.id).map((c) => [c.category, c.n]),
    );
    return rows.map((r) => ({
      id: r.id,
      source: r.source,
      category: r.category,
      skillId: r.skill_id,
      original: r.original,
      correction: r.correction,
      explanation: r.explanation,
      status: r.status,
      attemptId: r.attempt_id,
      exerciseId: r.exercise_id_ref,
      instruction: r.instruction,
      relevantAttempts: counts.get(r.category as string) ?? 0,
      createdAt: r.created_at,
    }));
  });
  r.patch('/api/errors/:id', async ({ user, params, body }) => {
    const b = await body(z.object({ status: z.enum(['open', 'resolved', 'dismissed']) }));
    const res = db.run('UPDATE error_events SET status = ?, updated_at = ? WHERE id = ? AND user_id = ?', b.status, nowIso(), params.id as string, user.id);
    if (res.changes === 0) throw new HttpError(404, 'Eintrag nicht gefunden.', 'not_found');
    return { ok: true };
  });

  // ───────────── Statistics, export, deletion ─────────────
  r.get('/api/stats', ({ user }) => statistics(db, user.id));
  r.get('/api/export', ({ user, res }) => {
    const data = exportData(db, user.id);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': `attachment; filename="${course().storage.prefix}-export-${new Date().toISOString().slice(0, 10)}.json"`, 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data, null, 2));
    return undefined;
  });
  // 0.29.0: take over the progress of the phone app (adds, never replaces)
  r.post('/api/import/phone', async ({ user, body }) => {
    importLimiter.check(user.id, 'Zu viele Importe in kurzer Zeit. Bitte versuche es später noch einmal.');
    if (importing) throw new HttpError(429, 'Gerade wird eine andere Sicherung eingelesen. Bitte versuche es gleich noch einmal.', 'import_busy');
    importing = true;
    try {
      return importPhoneBackup(db, user.id, await body(phoneBackupSchema, PHONE_BACKUP_MAX_BYTES));
    } finally {
      importing = false;
    }
  });
  r.post('/api/account/delete', async (ctx) => {
    const b = await ctx.body(z.object({ scope: z.enum(['learning', 'account']), confirm: deleteWord, password: z.string().max(200).optional() }));
    if (b.scope === 'account' && ctx.user.isAdmin) {
      const others = adb.get<{ n: number }>('SELECT COUNT(*) AS n FROM users WHERE id != ?', ctx.user.id)?.n ?? 0;
      const admins = adb.get<{ n: number }>('SELECT COUNT(*) AS n FROM users WHERE is_admin = 1')?.n ?? 0;
      if (others > 0 && admins <= 1) throw new HttpError(400, 'Du bist der einzige Admin. Gib zuerst einem anderen Konto Admin-Rechte (Einstellungen → Benutzerverwaltung).', 'last_admin');
    }
    if (b.scope === 'account') {
      // deleting the account needs the password: a borrowed or stolen sign-in alone is not enough (same limiter as the sign-in)
      if (!b.password) throw new HttpError(400, 'Bitte gib dein Passwort ein, um dein Konto zu löschen.', 'password_required');
      loginLimiter.check(`password:${ctx.user.id}`);
      const u = adb.get<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = ?', ctx.user.id);
      if (!u || !verifyPassword(b.password, u.password_hash)) throw new HttpError(400, 'Das aktuelle Passwort stimmt nicht.', 'bad_password');
    }
    deleteData(db, ctx.user.id, b.scope);
    // the account itself (and with it the learning data of the other course) – the German course removes its data at its next start
    if (b.scope === 'account' && accounts.shared) deleteData(adb, ctx.user.id, 'account');
    if (b.scope === 'account') ctx.setCookie(clearCookie(secureCookie(ctx.req)));
    return { ok: true };
  });

  // ───────────── User management (admin only) ─────────────
  const requireAdmin = (u: { isAdmin: boolean }): void => {
    if (!u.isAdmin) throw new HttpError(403, 'Nur für Admins.', 'forbidden');
  };
  r.get('/api/admin/users', ({ user }) => {
    requireAdmin(user);
    return listUsers(adb).map((u) => ({ ...u, isSelf: u.id === user.id }));
  });
  // 1.10.0: works with ALLOW_REGISTRATION=false too – the registration can stay closed
  r.post('/api/admin/users', async ({ user, body }) => {
    requireAdmin(user);
    const b = await body(newAccount);
    return { ok: true, id: createAccount(b, false), username: b.username };
  });
  r.post('/api/admin/users/:id/password', async ({ user, params, body }) => {
    requireAdmin(user);
    const b = await body(z.object({ password: z.string().min(MIN_PASSWORD, `Mindestens ${MIN_PASSWORD} Zeichen`).max(200) }));
    const u = resetPassword(adb, params.id as string, b.password);
    return { ok: true, username: u.username };
  });
  r.post('/api/admin/users/:id/admin', async ({ user, params, body }) => {
    requireAdmin(user);
    const b = await body(z.object({ isAdmin: z.boolean() }));
    const u = setAdmin(adb, params.id as string, b.isAdmin);
    return { ok: true, username: u.username, isAdmin: u.isAdmin };
  });
  r.post('/api/admin/users/:id/delete', async ({ user, params, body }) => {
    requireAdmin(user);
    await body(z.object({ confirm: deleteWord }));
    const u = deleteUser(adb, params.id as string, user.id);
    if (accounts.shared) deleteData(db, u.id, 'account');
    return { ok: true, username: u.username };
  });

  // ───────────── KI ─────────────
  r.get('/api/ai/status', ({ user }) => ai.status(user.id));
  r.get('/api/ai/usage', ({ user }) =>
    db.all('SELECT feature, model, input_tokens, output_tokens, est_cost_usd, status, created_at FROM usage_events WHERE user_id = ? ORDER BY created_at DESC LIMIT 100', user.id),
  );
  r.post('/api/ai/recommendation', ({ req, user }) => aiRecommendation(ai, db, user.id, explainLang(req, user.id)));
  r.post('/api/ai/exercises', async ({ user, body }) => {
    const b = await body(z.object({ grammarTopicId: z.string().max(60), count: z.number().int().min(1).max(6).default(4) }));
    return generateExercises(ai, db, user.id, b);
  });
  r.patch('/api/ai/exercises/:id', async ({ user, params, body }) => {
    const b = await body(z.object({ disabled: z.boolean(), reported: z.boolean().default(false), note: z.string().max(500).default('') }));
    const res = db.run("UPDATE exercises SET active = ? WHERE id = ? AND owner_user_id = ? AND source = 'ai'", b.disabled ? 0 : 1, params.id as string, user.id);
    if (res.changes === 0) throw new HttpError(404, 'KI-Übung nicht gefunden.', 'not_found');
    db.run('UPDATE generated_content SET disabled = ?, reported = ?, report_note = ? WHERE id = ? AND user_id = ?', b.disabled ? 1 : 0, b.reported ? 1 : 0, b.note, params.id as string, user.id);
    return { ok: true };
  });
  r.get('/api/ai/exercises', ({ user }) =>
    db.all<Record<string, string | number>>(
      "SELECT g.id, g.validation_status, g.validation_errors, g.created_at, g.reported, g.model, g.payload, e.active FROM generated_content g LEFT JOIN exercises e ON e.id = g.id WHERE g.user_id = ? AND g.kind = 'exercise' ORDER BY g.created_at DESC LIMIT 100",
      user.id,
    ).map((g) => ({ ...g, payload: json.parse(g.payload as string, {}) })),
  );
  r.post('/api/ai/writing', async ({ req, user, body }) => {
    const b = await body(z.object({ task: z.string().trim().max(300).default(''), text: z.string().trim().min(3).max(4000) }));
    return writingFeedback(ai, db, user.id, b, explainLang(req, user.id));
  });

  // Tutor
  r.get('/api/tutor/conversations', ({ user }) => db.all('SELECT id, title, mode, created_at, updated_at FROM conversations WHERE user_id = ? ORDER BY updated_at DESC LIMIT 50', user.id));
  r.post('/api/tutor/conversations', async ({ user, body }) => {
    const b = await body(z.object({ mode: z.enum(['free', 'guided']).default('free'), title: z.string().trim().min(1).max(80).optional(), scenarioId: z.string().trim().min(1).max(80).optional() }));
    // Conversation exercise: the scenario is resolved on the server from the content, not taken from the client
    const scenario = b.scenarioId ? findScenario(b.scenarioId) : null;
    if (b.scenarioId && !scenario) throw new HttpError(404, 'Übung nicht gefunden.', 'not_found');
    const title = b.title ?? (scenario ? `Rollenspiel: ${scenario.title}`.slice(0, 80) : 'Neues Gespräch');
    const id = newId();
    db.run(
      'INSERT INTO conversations (id, user_id, title, mode, scenario, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      id, user.id, title, scenario ? 'guided' : b.mode, scenario ? json.str(scenario) : null, nowIso(), nowIso(),
    );
    return { id };
  });
  r.get('/api/tutor/conversations/:id', ({ user, params }) => {
    const row = db.get<{ id: string; title: string; mode: string; scenario: string | null; created_at: string }>('SELECT id, title, mode, scenario, created_at FROM conversations WHERE id = ? AND user_id = ?', params.id as string, user.id);
    if (!row) throw new HttpError(404, 'Gespräch nicht gefunden.', 'not_found');
    const sc = parseScenario(row.scenario);
    const c = { ...row, scenario: sc ? { kind: sc.kind, title: sc.title, level: sc.level, prompt: sc.prompt } : null };
    const messages = db
      .all<{ id: string; role: string; content: string; structured: string | null; created_at: string }>('SELECT id, role, content, structured, created_at FROM messages WHERE conversation_id = ? AND user_id = ? ORDER BY created_at', params.id as string, user.id)
      .map((m) => ({ ...m, structured: json.parse(m.structured, null) }));
    return { conversation: c, messages };
  });
  r.delete('/api/tutor/conversations/:id', ({ user, params }) => {
    db.run('DELETE FROM conversations WHERE id = ? AND user_id = ?', params.id as string, user.id);
    return { ok: true };
  });
  r.post('/api/tutor/conversations/:id/messages', async ({ req, res, user, params, query, body }) => {
    const b = await body(z.object({ text: z.string().trim().min(1).max(2000) }));
    // ?stream=1: answer word by word (0.15.0)
    if (query.get('stream') === '1') return streamReply(res, (onReply) => tutorMessage(ai, db, user.id, params.id as string, b.text, explainLang(req, user.id), undefined, onReply));
    return tutorMessage(ai, db, user.id, params.id as string, b.text, explainLang(req, user.id));
  });
  r.post('/api/tutor/conversations/:id/start', ({ req, user, params }) => startScenario(ai, db, user.id, params.id as string, explainLang(req, user.id)));
  r.post('/api/tutor/conversations/:id/review', ({ req, user, params }) => reviewConversation(ai, db, user.id, params.id as string, explainLang(req, user.id)));

  r.get('/api/meta', () => ({ minuteOptions: MINUTE_OPTIONS, dailyGoalOptions: DAILY_GOAL_OPTIONS, errorCategories: ERROR_CATEGORIES, contentVersion: course().contentVersion }));
}

/**
 * Answer as a stream (0.15.0): one JSON event per line – `delta` (visible text so far), at the end `done` with the
 * checked result or `error`. Errors before the first intermediate state go through the normal error handling (JSON).
 */
async function streamReply<T>(res: ServerResponse, run: (onReply: (text: string, attempt: number) => void) => Promise<T>): Promise<undefined> {
  let started = false;
  const send = (event: unknown): void => {
    if (!started) {
      res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
      started = true;
    }
    res.write(`${JSON.stringify(event)}\n`);
  };
  let last = '';
  try {
    const result = await run((text, attempt) => {
      if (text === last) return;
      last = text;
      send({ t: 'delta', text, attempt });
    });
    send({ t: 'done', result });
  } catch (err) {
    if (!started) throw err;
    send(err instanceof HttpError ? { t: 'error', status: err.status, code: err.code, message: err.message } : { t: 'error', status: 500, code: 'internal', message: 'Interner Fehler. Bitte versuche es erneut.' });
  }
  res.end();
  return undefined;
}

