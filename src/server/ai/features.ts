/**
 * AI functions: tutor chat, conversation review, re-grading of open answers,
 * exercise generation, writing feedback, learning recommendation.
 * Context is assembled specifically and sparingly (KI-01) – no complete history.
 */
import { z } from 'zod';
import { partialJsonString } from '../../domain/partial-json.ts';
import { exerciseSchema, ERROR_CATEGORY_LABELS, type ErrorCategory } from '../../domain/exercise-schema.ts';
import { solutionDisplay } from '../../domain/grading.ts';
import { masteryScore } from '../../domain/mastery.ts';
import { type Db, json } from '../db/database.ts';
import { HttpError } from '../http.ts';
import { newId, nowIso, sha256 } from '../util.ts';
import { dueCardIds } from '../services/cards.ts';
import { allGrammar, allLessons, completedLessonIds, displayName, getExercise, getLesson, isLessonUnlocked } from '../services/content.ts';
import { learnerLevel, nextLessonFor } from '../services/plan-input.ts';
import { answerText, overrideAttempt } from '../services/progress.ts';
import { getUserText, saveTextAnalysis } from '../services/practice.ts';
import { detectLanguage, hasLanguagePart, languageScores, mixedLanguageQuote } from '../../domain/language.ts';
import { correctionsForMessage } from '../../domain/correction-filter.ts';
import { SCENARIO_REMINDER, SCENARIO_START, scenarioSystem } from './prompts.ts';
import { conversationReviewSystem, generateSystem, LANG_WORDS, languageForLevel, nameLine, openGradeSystem, professionVocabSystem, recommendationSystem, tutorLanguageReminder, tutorSystem, writingSystem, type ExplainLang, type TutorLanguage, readingAnalysisSystem, wordExplainSystem } from './prompts.ts';
import { scenarioReplySchema, type ScenarioReply } from './schemas.ts';
import { parseScenario, type Scenario } from '../services/scenarios.ts';
import { conversationReviewSchema, generatedExercisesSchema, openGradeSchema, professionVocabSchema, recommendationSchema, tutorReplySchema, writingFeedbackSchema, type Correction , readingAnalysisSchema, wordExplainSchema } from './schemas.ts';
import type { AiService } from './service.ts';

// ───────────── Language check of the explanations ─────────────

const DETECTED_NAME = { de: 'Deutsch', en: 'Englisch', no: 'Norwegisch', unclear: 'einer anderen Sprache' } as const;

/** Is the text recognisably in a language other than the desired explanation language? */
function wrongLanguage(text: string, lang: ExplainLang): boolean {
  const d = detectLanguage(text);
  if (d === 'no' || (lang === 'de' && d === 'en') || (lang === 'en' && d === 'de')) return true;
  // English interface: also fix mixed texts with clearly more German than English words
  const sc = languageScores(text);
  return lang === 'en' && sc.de >= 3 && sc.de > sc.en * 1.5;
}

/** Formal address („Sie“, „Ihnen“) in the middle of a sentence – the AI should always use the informal „du“. */
const FORMAL = /(?<!(?:^|[.!?:„"(])\s*)\b(?:Sie|Ihnen|Ihre[mnrs]?)\b/;
/** Writing about the person in the third person („Die Lernende hat …“, „the learner“) instead of addressing them directly (0.15.4). */
const THIRD_PERSON = /\b(?:die|der|den|dem|des|eine[mnr]?|ein)\s+(?:Lernende[nrs]?|lernende[nrs]?\s+Person|Lerner(?:in)?|Schüler(?:in)?|Nutzer(?:in)?)\b|\bthe\s+(?:learner|student|user)\b/i;
export function formalAddress(texts: (string | null | undefined)[]): string | null {
  if (texts.some((t) => t && FORMAL.test(t))) return 'Du hast die lernende Person gesiezt („Sie“). Sprich sie immer mit „du“ an – auch in deutschen Übersetzungen (du/dich/dir/dein).';
  if (texts.some((t) => t && THIRD_PERSON.test(t))) return 'Du hast über die Person in der dritten Person geschrieben („die Lernende“, „der Lernende“, „the learner“). Sprich sie direkt mit „du“ an („Du hast …“, „You …“) oder mit ihrem Namen.';
  return null;
}

/** Reports a problem if one of the texts is recognisably not in the explanation language (interface language). */
export function explanationCheck(texts: (string | null | undefined)[], lang: ExplainLang = 'de'): string | null {
  const w = LANG_WORDS[lang];
  if (texts.some((t) => t && wrongLanguage(t, lang))) return `Deine Erklärungen waren nicht auf ${w.name}. Der Lernende liest ${w.name}: Schreibe alle Erklärungen auf ${w.upper}, Norwegisch nur in Beispielen und Korrekturen.`;
  if (lang === 'de') return formalAddress(texts);
  return texts.some((t) => t && THIRD_PERSON.test(t)) ? 'You wrote about the person in the third person („the learner“). Address them directly as „you“ or by their name.' : null;
}

/** Reports a problem if one of the texts is recognisably Norwegian instead of German. */
export function germanCheck(texts: (string | null | undefined)[]): string | null {
  return explanationCheck(texts, 'de');
}

/** Checks a tutor answer against the chosen tutor language and the explanation language. */
export function tutorLanguageCheck(language: TutorLanguage, data: { reply: string; corrections: { explanation: string }[]; exercise_suggestion: { description: string } | null }, lang: ExplainLang = 'de'): string | null {
  const w = LANG_WORDS[lang];
  const explanations = [...data.corrections.map((c) => c.explanation), data.exercise_suggestion?.description];
  // 0.15.6: no sentence half German, half Norwegian (e.g. „Ja, ich kann hjelpe deg.“)
  const mixed = mixedLanguageQuote(`${data.reply}
${data.exercise_suggestion?.description ?? ''}`);
  if (mixed) return `Der Satz „${mixed}“ mischt ${w.name} und Norwegisch. Schreibe jeden Satz ganz in einer Sprache: einen Satz zum Übersetzen vollständig auf ${w.name}, Norwegisches vollständig auf Norwegisch.`;
  if (lang === 'de' && language !== 'no') {
    const formal = formalAddress([data.reply]);
    if (formal) return formal;
  }
  if (language === 'de') {
    if (wrongLanguage(data.reply, lang)) return `Deine Antwort im Feld "reply" war auf ${DETECTED_NAME[detectLanguage(data.reply)]}. Schreibe "reply" auf ${w.upper} (Norwegisch nur in Beispielen mit Übersetzung).`;
    return explanationCheck(explanations, lang);
  }
  if (language === 'mixed' && !hasLanguagePart(data.reply, lang)) return `Im Feld "reply" fehlt der Teil auf ${w.name}. Ergänze nach dem norwegischen Text eine Leerzeile und "${w.marker}" mit Übersetzung.`;
  return explanationCheck(explanations, lang);
}

/** Tutor language: fixed choice or „automatic by level“ (DID-02). */
export function tutorLanguageFor(db: Db, userId: string): TutorLanguage {
  const s = db.get<{ tutor_language: TutorLanguage | null; tutor_language_auto: number }>('SELECT tutor_language, tutor_language_auto FROM user_settings WHERE user_id = ?', userId);
  if (s?.tutor_language_auto === 1) return languageForLevel(learnerLevel(db, userId));
  return s?.tutor_language ?? 'de';
}

/** Titles of the completed lessons (the last ten, in learning path order). */
function completedTitles(db: Db, completed: Set<string>): string {
  if (completed.size === 0) return 'keine';
  const titles = allLessons(db).filter((l) => completed.has(l.id)).map((l) => `„${l.title}“`);
  return (titles.length > 10 ? ['…', ...titles.slice(-10)] : titles).join(', ');
}

/**
 * Does an AI text claim that a still open lesson is completed? (0.15.0)
 * Looks for the lesson title and words like „abgeschlossen“, „fertig“, „geschafft“ (completed/done) nearby.
 */
export function falseCompletionClaim(text: string, openTitles: string[]): string | null {
  const claim = /(abgeschlossen|fertig|geschafft|beendet|absolviert|erledigt|completed|finished|done with)/;
  // Check sentence by sentence so that „You completed A. Now start B.“ does not count as a claim about B
  const sentences = text.toLowerCase().split(/(?<=[.!?])\s+/);
  for (const title of openTitles) {
    const needle = title.toLowerCase();
    if (sentences.some((s) => s.includes(needle) && claim.test(s))) {
      return `Die Lektion „${title}“ ist noch NICHT abgeschlossen. Schreibe nicht, dass sie abgeschlossen oder fertig ist – empfiehl, sie zu beginnen bzw. fortzusetzen.`;
    }
  }
  return null;
}

/** Titles of all lessons not yet completed (for checking completion claims). */
function openLessonTitles(db: Db, userId: string): string[] {
  const completed = completedLessonIds(db, userId);
  return allLessons(db).filter((l) => !completed.has(l.id)).map((l) => l.title);
}

/** Targeted learning context for the tutor. */
export function learnerContext(db: Db, userId: string, lessonId?: string): string {
  const p = db.get<{ display_name: string; target_level: string; goal: string; profession: string }>('SELECT display_name, target_level, goal, profession FROM profiles WHERE user_id = ?', userId);
  const completed = completedLessonIds(db, userId);
  const next = nextLessonFor(db, userId);
  const current = lessonId ? getLesson(db, lessonId) : next;
  const level = learnerLevel(db, userId);
  const errors = db.all<{ category: string; original: string; correction: string }>(
    "SELECT category, original, correction FROM error_events WHERE user_id = ? AND status = 'open' ORDER BY created_at DESC LIMIT 6",
    userId,
  );
  const vocab = db.all<{ lemma: string; meaning_de: string }>(
    'SELECT v.lemma, v.meaning_de FROM user_vocabulary uv JOIN vocabulary v ON v.id = uv.vocabulary_id WHERE uv.user_id = ? ORDER BY uv.created_at DESC LIMIT 25',
    userId,
  );
  const lines = [
    `Name: ${displayName(db, userId)}`,
    `Geschätztes Niveau (Lernschätzung, kein Zertifikat): ${level}; abgeschlossene Lektionen: ${completed.size}`,
    // 0.15.0: explicitly what is done and what is not – otherwise local models considered the „current“ lesson completed
    `Abgeschlossene Lektionen (nur diese gelten als fertig): ${completedTitles(db, completed)}`,
    `Ziel: ${p?.goal || 'Leben und Arbeiten in Norwegen'}; Zielniveau: ${p?.target_level ?? 'B2'}${p?.profession ? `; Beruf: ${p.profession}` : ''}`,
    current
      ? `${completed.has(current.id) ? 'Gewählte Lektion (bereits abgeschlossen)' : 'Nächste Lektion (noch NICHT abgeschlossen – nicht als erledigt bezeichnen)'}: ${current.title} – ${current.subtitle}. Lernziele: ${current.objectives.join('; ')}`
      : 'Nächste Lektion: keine',
    errors.length
      ? `Frühere Fehler (bereits besprochen – nur zur Orientierung für Erklärungen und Übungsvorschläge, NICHT erneut als Korrektur ausgeben): ${errors.map((e) => `[${e.category}] „${e.original}“ → „${e.correction}“`).join(' | ')}`
      : 'Frühere Fehler: keine',
    vocab.length ? `Bekannter Wortschatz (Auszug): ${vocab.map((v) => v.lemma).join(', ')}` : 'Bekannter Wortschatz: noch keiner',
  ];
  return lines.join('\n');
}

function logCorrections(db: Db, userId: string, corrections: Correction[], source: 'tutor' | 'writing'): number {
  let n = 0;
  const now = nowIso();
  for (const c of corrections) {
    if (c.kind !== 'error') continue;
    db.run(
      `INSERT INTO error_events (id, user_id, attempt_id, source, category, skill_id, original, correction, explanation, status, created_at, updated_at)
       VALUES (?, ?, NULL, ?, ?, NULL, ?, ?, ?, 'open', ?, ?)`,
      newId(), userId, source, c.category, c.original, c.corrected, c.explanation, now, now,
    );
    n++;
  }
  return n;
}

/** Puts the current display name at the beginning of the system prompt. */
function withName(db: Db, userId: string, system: string): string {
  return `${nameLine(displayName(db, userId))}

${system}`;
}

// ───────────── Tutor ─────────────

/**
 * Tutor in the study session (UX-05): does the answer reveal a solution of the still open exercise?
 * Short solutions (under 4 characters, e.g. „en“) are not checked – they occur in every explanation.
 */
export function revealsSolution(reply: string, forbidden: string[]): string | null {
  const norm = (x: string): string => ` ${x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
  const r = norm(reply);
  const hit = forbidden.map(norm).find((f) => f.trim().length >= 4 && r.includes(f));
  return hit ? 'Deine Antwort verrät die Lösung der Aufgabe, die die Person gerade bearbeitet. Nenne die Lösung NICHT – gib nur Denkanstöße, die Regel und ein anderes Beispiel.' : null;
}

export interface TutorExtra {
  /** Additional context for the system prompt (e.g. current exercise of the study session) */
  context: string;
  /** Solutions that must not occur in the answer */
  forbidden: string[];
}

/**
 * Exercises from the tutor only after the placement test or the first completed lesson (request 2026-12-09) –
 * before that the tutor does not know what the person can do and should refer to the lesson or placement test.
 */
export function tutorExercisesAllowed(db: Db, userId: string): boolean {
  if (completedLessonIds(db, userId).size > 0) return true;
  return Boolean(db.get("SELECT 1 FROM placement_tests WHERE user_id = ? AND status IN ('finished','applied') LIMIT 1", userId));
}

const ASKS_FOR_TASK = /(?<!\p{L})(aufgabe|aufgaben|übung|übungen|üben|abfragen|quiz|test(?:e)? mich|exercise|exercises|task|tasks|practi[cs]e|quiz me|test me|oppgave|oppgaver|øvelse)(?!\p{L})/iu;
const POINTS_TO_START = /lektion|einstufung|lernpfad|lesson|placement|learning path|leksjon/i;

function noTasksYet(db: Db): string {
  const first = allLessons(db)[0]?.title ?? 'Hei!';
  return `WICHTIG: Die Person hat noch keine Lektion abgeschlossen und keinen Einstufungstest gemacht. Stelle KEINE Übungsaufgaben, keine Quizfragen und keine Übersetzungsaufgaben. Fragt sie nach Aufgaben oder Übungen, verweise sie freundlich auf die erste Lektion „${first}“ im Lernpfad oder auf den Einstufungstest (Startseite) – danach kannst du ihr gern Aufgaben stellen. Möchte sie ein bestimmtes Thema üben, fülle "exercise_suggestion" mit der passenden Lektion ("lesson_id" aus der Lektionsliste) – nie null; die App zeigt dann den Weg dorthin. Fragen beantworten, erklären und sich unterhalten darfst du.`;
}

/** Lesson list with status for the tutor (0.16.1) – so that it recognises matching, free or locked lessons. */
export function lessonCatalog(db: Db, userId: string): string {
  const completed = completedLessonIds(db, userId);
  const lines = allLessons(db).map((l) => `${l.id} – „${l.title}“ (${l.topic}): ${completed.has(l.id) ? 'abgeschlossen' : isLessonUnlocked(l, completed) ? 'freigeschaltet' : 'gesperrt'}`);
  return `Lektionsliste (ID – Titel (Thema): Status):\n${lines.join('\n')}`;
}

export type ResolvedSuggestion = { category: ErrorCategory; description: string; lesson_id: string | null; lesson?: { id: string; title: string; level: string }; locked?: boolean; startLesson?: boolean };

/** Checks the exercise suggestion against the learning path: locked lesson → hint instead of exercise. */
export function resolveSuggestion(db: Db, userId: string, sug: { category: ErrorCategory; description: string; lesson_id: string | null } | null, tasksAllowed: boolean): ResolvedSuggestion | null {
  if (!sug) return null;
  const lesson = sug.lesson_id ? allLessons(db).find((l) => l.id === sug.lesson_id) : undefined;
  if (lesson) {
    const completed = completedLessonIds(db, userId);
    const unlocked = isLessonUnlocked(lesson, completed);
    // Free but not yet worked on lesson before placement/first lesson: first the lesson itself, no AI exercises
    const startLesson = unlocked && !tasksAllowed && !completed.has(lesson.id);
    return { ...sug, lesson: { id: lesson.id, title: lesson.title, level: lesson.level }, locked: !unlocked, startLesson };
  }
  // Without a matching lesson: free exercise only after the placement test or first lesson
  return tasksAllowed ? { ...sug, lesson_id: null } : null;
}

/** Intermediate state of the visible answer (tutor text or role text) for the word-by-word display (0.15.0). */
export type OnReply = (partialReply: string, attempt: number) => void;

export async function tutorMessage(ai: AiService, db: Db, userId: string, conversationId: string, text: string, lang: ExplainLang = 'de', extra?: TutorExtra, onReply?: OnReply) {
  const conv = db.get<{ id: string; mode: string; scenario: string | null }>('SELECT id, mode, scenario FROM conversations WHERE id = ? AND user_id = ?', conversationId, userId);
  if (!conv) throw new HttpError(404, 'Gespräch nicht gefunden.', 'not_found');
  ai.assertAvailable(userId);
  const scenario = parseScenario(conv.scenario);
  if (scenario) return scenarioTurn(ai, db, userId, conversationId, scenario, text, lang, onReply);
  const settings = db.get<{ correction_mode: 'immediate' | 'end' | 'on_request'; tutor_language: TutorLanguage | null }>('SELECT correction_mode, tutor_language FROM user_settings WHERE user_id = ?', userId);
  const language = tutorLanguageFor(db, userId);
  // In the study session (extra) the exercise already exists – otherwise only after placement/first lesson
  const tasksAllowed = Boolean(extra) || tutorExercisesAllowed(db, userId);
  const history = db
    .all<{ role: 'user' | 'assistant'; content: string }>(
      "SELECT role, content FROM messages WHERE conversation_id = ? AND user_id = ? AND role IN ('user','assistant') ORDER BY created_at DESC LIMIT 12",
      conversationId, userId,
    )
    .reverse();
  const userMsgId = newId();
  db.run("INSERT INTO messages (id, conversation_id, user_id, role, content, structured, created_at) VALUES (?, ?, ?, 'user', ?, NULL, ?)", userMsgId, conversationId, userId, text, nowIso());
  const { data, model } = await ai.structured(userId, {
    feature: 'tutor',
    tier: 'main',
    system: withName(db, userId, tutorSystem(`${learnerContext(db, userId)}
${lessonCatalog(db, userId)}`, settings?.correction_mode ?? 'immediate', language, lang) + (extra ? `

${extra.context}` : '') + (tasksAllowed ? '' : `

${noTasksYet(db)}`)),
    // Language hint only in the model request, not in the stored history
    messages: [...history, { role: 'user', content: `${text}\n\n${tutorLanguageReminder(language, lang)}` }],
    schema: tutorReplySchema,
    check: (d) =>
      tutorLanguageCheck(language, d, lang) ??
      (extra ? revealsSolution(d.reply, extra.forbidden) : null) ??
      (!tasksAllowed && ASKS_FOR_TASK.test(text) && !POINTS_TO_START.test(d.reply)
        ? 'Die Person hat nach Aufgaben gefragt, aber noch keine Lektion und keinen Einstufungstest gemacht. Stelle keine Aufgabe, sondern verweise auf die erste Lektion im Lernpfad oder den Einstufungstest.'
        : null),
    ...(onReply ? { onDelta: (raw: string, attempt: number) => { const r = partialJsonString(raw, 'reply'); if (r !== null) onReply(r, attempt); } } : {}),
    maxTokens: 1400,
    temperature: 0.5,
  });
  // Only corrections for the newest message – no repetition of old mistakes from history or context
  // „Correction on request“: the request may refer to the message before
  const previousUser = settings?.correction_mode === 'on_request' ? [...history].reverse().find((m) => m.role === 'user')?.content : undefined;
  const corrections = correctionsForMessage(data.corrections, previousUser ? `${previousUser}\n${text}` : text);
  const onlyOld = data.corrections.length > 0 && corrections.length === 0;
  // 0.16.1: exercise suggestion only with an unlocked lesson or after placement/first lesson – otherwise a hint to the learning path
  const suggestion = onlyOld ? null : extra ? data.exercise_suggestion : resolveSuggestion(db, userId, data.exercise_suggestion, tasksAllowed);
  const reply = { ...data, corrections, exercise_suggestion: suggestion };
  const logged = logCorrections(db, userId, corrections, 'tutor');
  const assistantId = newId();
  db.run(
    "INSERT INTO messages (id, conversation_id, user_id, role, content, structured, created_at) VALUES (?, ?, ?, 'assistant', ?, ?, ?)",
    assistantId, conversationId, userId, data.reply, json.str({ ...reply, model, loggedErrors: logged }), nowIso(),
  );
  const title = db.get<{ title: string }>('SELECT title FROM conversations WHERE id = ?', conversationId);
  db.run('UPDATE conversations SET updated_at = ?, title = ? WHERE id = ?', nowIso(), title?.title === 'Neues Gespräch' ? text.slice(0, 60) : (title?.title ?? 'Gespräch'), conversationId);
  return { messageId: assistantId, reply: data.reply, structured: { ...reply, model, loggedErrors: logged } };
}

// ───────────── Conversation exercises (role play, speaking scenario) ─────────────

/** Short context for conversation exercises – without the current lesson so that the model does not switch to lessons. */
function scenarioContext(db: Db, userId: string): string {
  const p = db.get<{ display_name: string; goal: string; profession: string }>('SELECT display_name, goal, profession FROM profiles WHERE user_id = ?', userId);
  // Deliberately without the error journal: old mistakes would otherwise be „corrected“ again in the conversation
  return [`Name: ${displayName(db, userId)}`, `Ziel: ${p?.goal || 'Leben und Arbeiten in Norwegen'}${p?.profession ? `; Beruf: ${p.profession}` : ''}`].join('\n');
}

/** Language check for conversation exercises: role in Norwegian, help and explanations in the explanation language. */
export function scenarioLanguageCheck(language: TutorLanguage, d: ScenarioReply, lang: ExplainLang = 'de'): string | null {
  const w = LANG_WORDS[lang];
  const role = detectLanguage(d.role_reply);
  if (role === 'de' || role === 'en') return `Das Feld "role_reply" war auf ${DETECTED_NAME[role]}. Schreibe "role_reply" auf Norwegisch – das sind deine Worte in der Rolle. Hilfe auf ${w.name} gehört in "help_de".`;
  if (language !== 'no' && !d.translation_de?.trim()) return `Es fehlt "translation_de": die ${w.adj} Übersetzung von role_reply.`;
  return explanationCheck([d.translation_de, d.help_de, ...d.corrections.map((c) => c.explanation)], lang);
}

/** Assembles the displayed answer; only the role text is read aloud. */
export function composeScenarioReply(language: TutorLanguage, d: ScenarioReply, lang: ExplainLang = 'de'): string {
  const parts = [d.role_reply.trim()];
  if (language !== 'no' && d.translation_de?.trim()) parts.push(`(${LANG_WORDS[lang].marker} ${d.translation_de.trim()})`);
  if (d.help_de?.trim()) parts.push(`${lang === 'en' ? 'Tip' : 'Tipp'}: ${d.help_de.trim()}`);
  return parts.join('\n\n');
}

async function scenarioModelReply(ai: AiService, db: Db, userId: string, conversationId: string, scenario: Scenario, userText: string | null, lang: ExplainLang = 'de', onReply?: OnReply) {
  const settings = db.get<{ correction_mode: 'immediate' | 'end' | 'on_request'; tutor_language: TutorLanguage | null }>('SELECT correction_mode, tutor_language FROM user_settings WHERE user_id = ?', userId);
  const language = tutorLanguageFor(db, userId);
  // Previous tutor answers go into the history only with their role text – keeps the role in Norwegian
  const history = db
    .all<{ role: 'user' | 'assistant'; content: string; structured: string | null }>(
      "SELECT role, content, structured FROM messages WHERE conversation_id = ? AND user_id = ? AND role IN ('user','assistant') ORDER BY created_at DESC LIMIT 14",
      conversationId, userId,
    )
    .reverse()
    .map((m) => ({ role: m.role, content: m.role === 'assistant' ? (json.parse<{ speak?: string }>(m.structured, {}).speak ?? m.content) : m.content }));
  // Some providers require the history to start with a user message
  if (history[0]?.role === 'assistant') history.unshift({ role: 'user', content: SCENARIO_START });
  const last = userText === null ? SCENARIO_START : `${userText}\n\n${SCENARIO_REMINDER}`;
  const { data, model } = await ai.structured(userId, {
    feature: 'tutor',
    tier: 'main',
    system: withName(db, userId, scenarioSystem(scenarioContext(db, userId), scenario, settings?.correction_mode ?? 'immediate', language, lang)),
    messages: [...history, { role: 'user', content: last }],
    schema: scenarioReplySchema,
    check: (d) => scenarioLanguageCheck(language, d, lang),
    ...(onReply ? { onDelta: (raw: string, attempt: number) => { const r = partialJsonString(raw, 'role_reply'); if (r !== null) onReply(r, attempt); } } : {}),
    maxTokens: 1400,
    temperature: 0.6,
  });
  const corrections = userText === null ? [] : correctionsForMessage(data.corrections, userText);
  const logged = logCorrections(db, userId, corrections, 'tutor');
  const reply = composeScenarioReply(language, data, lang);
  const structured = {
    reply,
    speak: data.role_reply.trim(),
    corrections,
    vocabulary_suggestions: data.vocabulary_suggestions,
    exercise_suggestion: null,
    uncertainty: data.uncertainty,
    model,
    loggedErrors: logged,
    scenario: true,
  };
  const assistantId = newId();
  db.run(
    "INSERT INTO messages (id, conversation_id, user_id, role, content, structured, created_at) VALUES (?, ?, ?, 'assistant', ?, ?, ?)",
    assistantId, conversationId, userId, reply, json.str(structured), nowIso(),
  );
  db.run('UPDATE conversations SET updated_at = ? WHERE id = ?', nowIso(), conversationId);
  return { messageId: assistantId, reply, structured };
}

async function scenarioTurn(ai: AiService, db: Db, userId: string, conversationId: string, scenario: Scenario, text: string, lang: ExplainLang = 'de', onReply?: OnReply) {
  db.run("INSERT INTO messages (id, conversation_id, user_id, role, content, structured, created_at) VALUES (?, ?, ?, 'user', ?, NULL, ?)", newId(), conversationId, userId, text, nowIso());
  return scenarioModelReply(ai, db, userId, conversationId, scenario, text, lang, onReply);
}

const starting = new Set<string>();

/** The tutor opens the conversation exercise with the first sentence in its role (only once). */
export async function startScenario(ai: AiService, db: Db, userId: string, conversationId: string, lang: ExplainLang = 'de') {
  const conv = db.get<{ scenario: string | null }>('SELECT scenario FROM conversations WHERE id = ? AND user_id = ?', conversationId, userId);
  if (!conv) throw new HttpError(404, 'Gespräch nicht gefunden.', 'not_found');
  const scenario = parseScenario(conv.scenario);
  if (!scenario) throw new HttpError(400, 'Dieses Gespräch ist keine Gesprächsübung.');
  ai.assertAvailable(userId);
  const count = db.get<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE conversation_id = ? AND role IN ('user','assistant')", conversationId)?.n ?? 0;
  if (count > 0 || starting.has(conversationId)) throw new HttpError(409, 'Die Übung hat bereits begonnen.', 'already_started');
  starting.add(conversationId);
  try {
    return await scenarioModelReply(ai, db, userId, conversationId, scenario, null, lang);
  } finally {
    starting.delete(conversationId);
  }
}

export async function reviewConversation(ai: AiService, db: Db, userId: string, conversationId: string, lang: ExplainLang = 'de') {
  const conv = db.get<{ id: string }>('SELECT id FROM conversations WHERE id = ? AND user_id = ?', conversationId, userId);
  if (!conv) throw new HttpError(404, 'Gespräch nicht gefunden.', 'not_found');
  const msgs = db.all<{ role: string; content: string }>("SELECT role, content FROM messages WHERE conversation_id = ? AND role IN ('user','assistant') ORDER BY created_at LIMIT 60", conversationId);
  if (!msgs.some((m) => m.role === 'user')) throw new HttpError(400, 'Das Gespräch enthält noch keine eigenen Nachrichten.');
  const transcript = msgs.map((m) => `${m.role === 'user' ? 'LERNENDE/R' : 'TUTOR'}: ${m.content}`).join('\n').slice(0, 12000);
  const { data, model } = await ai.structured(userId, {
    feature: 'tutor_review',
    tier: 'main',
    system: withName(db, userId, conversationReviewSystem(lang)),
    messages: [{ role: 'user', content: `<gespraech>\n${transcript}\n</gespraech>` }],
    schema: conversationReviewSchema,
    maxTokens: 1800,
    check: (d) =>
      /^\s*(?:der|die|der\/die)\s+lernende|^\s*the learner/i.test(d.summary)
        ? (lang === 'en' ? 'Schreibe "summary" direkt an die lernende Person: „You …“, nicht „The learner …“.' : 'Schreibe "summary" direkt an die lernende Person: „Du hast …“, nicht „Der Lernende …“.')
        : explanationCheck([d.summary, ...d.corrections.map((c) => c.explanation)], lang),
  });
  const logged = logCorrections(db, userId, data.corrections, 'tutor');
  db.run("INSERT INTO messages (id, conversation_id, user_id, role, content, structured, created_at) VALUES (?, ?, ?, 'system_note', ?, ?, ?)", newId(), conversationId, userId, data.summary, json.str({ ...data, model, loggedErrors: logged, kind: 'review' }), nowIso());
  return { ...data, loggedErrors: logged };
}

// ───────────── Re-grading of open answers (UE-02, AC-04) ─────────────

export async function aiReviewAttempt(ai: AiService, db: Db, userId: string, attemptId: string, lang: ExplainLang = 'de') {
  const row = db.get<{ exercise_id: string; answer: string; result: string; feedback: string }>('SELECT exercise_id, answer, result, feedback FROM attempts WHERE id = ? AND user_id = ?', attemptId, userId);
  if (!row) throw new HttpError(404, 'Versuch nicht gefunden.', 'not_found');
  const ex = getExercise(db, userId, row.exercise_id);
  if (ex.type !== 'translation') throw new HttpError(400, 'Nur offene Übersetzungen können von der KI nachbewertet werden.');
  const given = answerText(ex, json.parse(row.answer, {}));
  // The explanation language is part of the key (German cache entries stay valid)
  const cacheKey = sha256(`grade|${lang === 'de' ? '' : `${lang}|`}${ex.id}|${given.trim().toLowerCase()}`);
  const cached = db.get<{ payload: string }>("SELECT payload FROM generated_content WHERE user_id = ? AND kind = 'grade' AND cache_key = ? AND validation_status = 'valid'", userId, cacheKey);
  let grade = cached ? openGradeSchema.parse(json.parse(cached.payload, {})) : null;
  if (!grade) {
    const p = ex.payload as { source: string; direction: string };
    const { data, model } = await ai.structured(userId, {
      feature: 'grade_open',
      tier: 'light',
      system: withName(db, userId, openGradeSystem(lang)),
      messages: [
        {
          role: 'user',
          content: `Aufgabe: Übersetze ${p.direction === 'de_no' ? 'ins Norwegische (Bokmål)' : 'ins Deutsche'}.\nAusgangstext: ${p.source}\nHinterlegte Musterlösungen: ${solutionDisplay(ex).join(' | ')}\nNiveau: ${ex.level}\n<antwort>${given}</antwort>`,
        },
      ],
      schema: openGradeSchema,
      maxTokens: 500,
      temperature: 0,
      check: (d) => explanationCheck([d.explanation], lang),
    });
    grade = data;
    db.run(
      "INSERT INTO generated_content (id, user_id, kind, cache_key, payload, version, validation_status, model, created_at) VALUES (?, ?, 'grade', ?, ?, 1, 'valid', ?, ?)",
      newId(), userId, cacheKey, json.str(data), model, nowIso(),
    );
  }
  const accept = (grade.verdict === 'correct' || grade.verdict === 'acceptable_variant') && grade.confidence >= 0.6;
  const extra = { ai: { verdict: grade.verdict, confidence: grade.confidence, corrected: grade.corrected, explanation: grade.explanation, label: 'KI-Bewertung – kann sich irren; du kannst sie korrigieren.' } };
  if (accept) return { attempt: overrideAttempt(db, userId, attemptId, true, 'ai', extra), grade, accepted: true };
  const fb = json.parse<Record<string, unknown>>(row.feedback, {});
  db.run('UPDATE attempts SET feedback = ? WHERE id = ? AND user_id = ?', json.str({ ...fb, ...extra }), attemptId, userId);
  return { attempt: null, grade, accepted: false };
}

// ───────────── Exercise generation (UE-03, DID-01) ─────────────

/**
 * AI exercises (0.16.1): for a grammar topic, a lesson or a free topic from the tutor conversation.
 * Prerequisites are never skipped: the topic/lesson must be unlocked, free topics only after the
 * placement test or the first lesson.
 */
export async function generateExercises(ai: AiService, db: Db, userId: string, input: { grammarTopicId?: string | undefined; lessonId?: string | undefined; topic?: string | undefined; count: number }, lang: ExplainLang = 'de') {
  const completed = completedLessonIds(db, userId);
  const next = nextLessonFor(db, userId);
  const grammar = input.grammarTopicId ? allGrammar(db).find((g) => g.id === input.grammarTopicId) : undefined;
  if (input.grammarTopicId && !grammar) throw new HttpError(404, 'Grammatikthema nicht gefunden.', 'not_found');
  if (grammar && !completed.has(grammar.unlockLessonId) && next?.id !== grammar.unlockLessonId) throw new HttpError(403, 'Dieses Thema ist noch nicht freigeschaltet – die KI überspringt keine Voraussetzungen.', 'locked');
  const lesson = input.lessonId ? allLessons(db).find((l) => l.id === input.lessonId) : undefined;
  if (input.lessonId && !lesson) throw new HttpError(404, 'Lektion nicht gefunden.', 'not_found');
  if (lesson && !isLessonUnlocked(lesson, completed)) throw new HttpError(403, `Die Lektion „${lesson.title}“ ist noch nicht freigeschaltet – arbeite zuerst im Lernpfad weiter.`, 'locked');
  if (!grammar && !lesson && !tutorExercisesAllowed(db, userId)) throw new HttpError(403, 'Übungen gibt es nach dem Einstufungstest oder der ersten Lektion.', 'locked');
  const topic = {
    id: grammar?.id ?? null,
    title: grammar ? grammar.title : (input.topic?.trim() || lesson?.title || 'Freies Thema'),
    level: grammar?.level ?? lesson?.level ?? learnerLevel(db, userId),
    skillId: grammar?.skillId ?? lesson?.skillIds[0] ?? 'free.practice',
  };
  const vocab = db.all<{ lemma: string }>('SELECT v.lemma FROM user_vocabulary uv JOIN vocabulary v ON v.id = uv.vocabulary_id WHERE uv.user_id = ? ORDER BY RANDOM() LIMIT 60', userId).map((v) => v.lemma);
  const lessonVocab = lesson ? db.all<{ lemma: string }>('SELECT lemma FROM vocabulary WHERE lesson_id = ? LIMIT 40', lesson.id).map((v) => v.lemma) : [];
  const cacheKey = sha256(`gen|${topic.id ?? topic.title}|${input.count}|${new Date().toISOString()}`);
  const request = (content: string) =>
    ai.structured(userId, {
      feature: 'generate_exercises',
      // 0.16.1: 10 exercises per start – with the main model (more reliable format and Norwegian)
      tier: 'main',
      system: generateSystem(lang),
      messages: [{ role: 'user', content }],
      schema: generatedExercisesSchema,
      maxTokens: 6000,
      check: (d) => explanationCheck(d.exercises.map((e) => e.explanation), lang),
      temperature: 0.7,
    });
  const toCandidate = (g: GeneratedExercise) => {
    const fixed = tidyGenerated(g);
    return {
      id: `ai-${newId().slice(0, 13)}`,
      type: fixed.type,
      level: topic.level,
      skillId: topic.skillId,
      area: fixed.type === 'translation' && (fixed.payload as { direction?: string }).direction === 'de_no' ? 'writing' : 'grammar',
      objective: topic.title,
      instruction: fixed.instruction,
      payload: fixed.payload,
      solution: fixed.solution,
      hints: fixed.hints,
      explanation: fixed.explanation,
      difficulty: fixed.difficulty,
      source: 'ai',
      errorCategory: fixed.error_category,
      lessonId: null,
      grammarTopicId: topic.id,
    };
  };
  const check = (list: GeneratedExercise[]) =>
    list.map((g) => {
      const candidate = toCandidate(g);
      const parsed = exerciseSchema.safeParse(candidate);
      return { g, candidate, parsed, errors: parsed.success ? null : parsed.error.issues.map((x) => x.message).join('; ').slice(0, 1000) };
    });

  const context = grammar
    ? `Thema: ${grammar.title} (${grammar.category}), Niveau ${grammar.level}.
Regel: ${grammar.rule}
Typische Fehler: ${grammar.commonErrors.map((e) => `${e.wrong} → ${e.right}`).join('; ')}`
    : `Thema aus dem Gespräch mit dem Tutor: ${topic.title}
Niveau ${topic.level}.${lesson ? `
Passende Lektion: „${lesson.title}“ (${lesson.topic}) – Lernziele: ${lesson.objectives.join('; ')}
Wortschatz der Lektion: ${lessonVocab.join(', ')}` : ''}`;
  const first = await request(
    `Erstelle genau ${input.count} abwechslungsreiche Übungen (verschiedene Typen) zu diesem Thema – jedes Mal neue Sätze.
${context}
Erlaubter Wortschatz (bevorzugt): ${vocab.join(', ') || 'Grundwortschatz A0/A1'}`,
  );
  let model = first.model;
  let results = check(first.data.exercises);
  // One repair round for invalid exercises: the model gets the validation errors back
  const broken = results.filter((r) => !r.parsed.success);
  if (broken.length > 0) {
    try {
      const repair = await request(
        `Diese Übungen haben das Format verletzt. Korrigiere sie und gib genau ${broken.length} gültige Übung(en) zum selben Thema zurück (gleiches Schema).\n` +
          broken.map((r, i) => `${i + 1}) Fehler: ${r.errors}\n${JSON.stringify(r.g)}`).join('\n'),
      );
      model = repair.model;
      const repaired = check(repair.data.exercises).filter((r) => r.parsed.success).slice(0, broken.length);
      // Invalid first drafts stay stored (locked), valid repairs are published
      results = [...results, ...repaired];
    } catch {
      /* repair failed – the valid exercises of the first round still count */
    }
  }
  const published: string[] = [];
  const rejected: { index: number; errors: string }[] = [];
  const now = nowIso();
  const repairedCount = results.length - first.data.exercises.length;
  results.forEach(({ candidate, parsed, errors }, i) => {
    const status = parsed.success ? 'valid' : 'invalid';
    db.run(
      'INSERT INTO generated_content (id, user_id, kind, cache_key, payload, version, validation_status, validation_errors, model, created_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?)',
      candidate.id, userId, 'exercise', cacheKey, json.str(candidate), status, errors, model, now,
    );
    if (!parsed.success) {
      rejected.push({ index: i, errors: errors ?? '' });
      return;
    }
    const e = parsed.data;
    db.run(
      `INSERT INTO exercises (id, type, level, skill_id, area, objective, instruction, payload, solution, hints, explanation, difficulty, source, error_category, lesson_id, grammar_topic_id, owner_user_id, active, content_version, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ai', ?, NULL, ?, ?, 1, 1, ?)`,
      e.id, e.type, e.level, e.skillId, e.area, e.objective, e.instruction, json.str(e.payload), json.str(e.solution), json.str(e.hints), e.explanation, e.difficulty, e.errorCategory, e.grammarTopicId, userId, now,
    );
    published.push(e.id);
  });
  // Successfully repaired exercises no longer count as rejected
  return { published, rejected: rejected.slice(0, Math.max(0, rejected.length - repairedCount)), model };
}

type GeneratedExercise = z.infer<typeof generatedExercisesSchema>['exercises'][number];

/**
 * Fixes common format mistakes of small models before checking:
 * gaps as „_____“ instead of „___“, extra gaps in translations in brackets,
 * sentences as a single string instead of a word list.
 */
export function tidyGenerated(g: GeneratedExercise): GeneratedExercise {
  const payload: Record<string, unknown> = { ...g.payload };
  const solution: Record<string, unknown> = { ...g.solution };
  const hints = [...g.hints];
  if (g.type === 'cloze' && typeof payload.text === 'string') {
    let text = payload.text.replace(/_{3,}/g, '___');
    const blanks = Array.isArray(solution.blanks) ? solution.blanks.length : 0;
    const gaps = (t: string): number => t.split('___').length - 1;
    if (gaps(text) > blanks) {
      // Translation in brackets with a gap: take it out of the text, keep it without the gap as a hint
      text = text.replace(/\s*\(([^()]*___[^()]*)\)/g, (_m, inner: string) => {
        if (hints.length < 3) hints.push(inner.replace(/___/g, '…').trim());
        return '';
      });
    }
    payload.text = text.trim();
  }
  if ((g.type === 'error_detection' || g.type === 'word_order') && Array.isArray(payload.tokens) && payload.tokens.length === 1 && typeof payload.tokens[0] === 'string' && /\s/.test(payload.tokens[0])) {
    payload.tokens = payload.tokens[0].replace(/[.!?]$/, '').split(/\s+/);
  }
  return { ...g, payload, solution, hints };
}

// ───────────── Writing (W-01, P1 basic function) ─────────────

export async function writingFeedback(ai: AiService, db: Db, userId: string, input: { task: string; text: string }, lang: ExplainLang = 'de') {
  const { data, model } = await ai.structured(userId, {
    feature: 'writing',
    tier: 'main',
    system: withName(db, userId, writingSystem(lang)),
    messages: [{ role: 'user', content: `Lernkontext:\n${learnerContext(db, userId)}\n\nAufgabe: ${input.task || 'freies Schreiben'}\n<text>\n${input.text}\n</text>` }],
    schema: writingFeedbackSchema,
    maxTokens: 2200,
    check: (d) => explanationCheck([d.overall_feedback, ...d.changes.map((c) => c.explanation)], lang),
  });
  const result = ownTextOnly(input.text, data);
  const logged = logCorrections(db, userId, result.changes, 'writing');
  return { ...result, model, loggedErrors: logged, label: 'KI-Bewertung – kann sich irren.' };
}

const norm = (s: string): string => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/**
 * Keeps the writing feedback on the learner's text: changes whose „original“ is not in the text
 * or that rewrite one sentence into several new sentences (= invented model solution) are dropped.
 * If the text misses the task, there are no individual corrections and no error journal entries.
 */
export function ownTextOnly<T extends { corrected_text: string; changes: Correction[]; off_task?: boolean }>(text: string, data: T): T {
  if (data.off_task) return { ...data, changes: [], corrected_text: text };
  const own = norm(text);
  const counts = new Map<string, number>();
  for (const c of data.changes) counts.set(norm(c.original), (counts.get(norm(c.original)) ?? 0) + 1);
  const changes = data.changes.filter((c) => {
    const o = norm(c.original);
    return o.length > 0 && own.includes(o) && (counts.get(o) ?? 0) === 1;
  });
  // Almost everything rejected and the „correction“ has hardly anything in common with the text → treat as „task missed“
  const rewritten = data.changes.length >= 2 && changes.length === 0;
  return rewritten ? { ...data, off_task: true, changes: [], corrected_text: text } : { ...data, changes };
}

// ───────────── Learning recommendation (LP-02) ─────────────

export function ruleRecommendation(db: Db, userId: string): { text: string; focusCategories: ErrorCategory[] } {
  const due = dueCardIds(db, userId, new Date()).length;
  const next = nextLessonFor(db, userId);
  const top = db.all<{ category: ErrorCategory; n: number }>(
    "SELECT category, COUNT(*) AS n FROM error_events WHERE user_id = ? AND status = 'open' GROUP BY category ORDER BY n DESC LIMIT 2",
    userId,
  );
  const parts: string[] = [];
  if (due > 0) parts.push(`${due} Karte(n) sind fällig – wiederhole sie zuerst, solange du sie noch abrufen kannst.`);
  if (top.length > 0) parts.push(`Übe gezielt: ${top.map((t) => ERROR_CATEGORY_LABELS[t.category] ?? t.category).join(' und ')} (aus deinem Fehlerjournal).`);
  if (next) parts.push(`Als neue Inhalte steht „${next.title}“ an.`);
  if (parts.length === 0) parts.push('Starte mit deiner ersten Lektion – 15 Minuten reichen für den Einstieg.');
  return { text: parts.join(' '), focusCategories: top.map((t) => t.category) };
}

export async function aiRecommendation(ai: AiService, db: Db, userId: string, lang: ExplainLang = 'de') {
  const areas = db.all<{ area: string; wc: number; wt: number; n: number }>('SELECT area, SUM(weighted_correct) AS wc, SUM(weighted_total) AS wt, SUM(attempts) AS n FROM mastery WHERE user_id = ? GROUP BY area', userId);
  const stats = areas.map((a) => `${a.area}: ${Math.round((masteryScore({ weightedCorrect: a.wc, weightedTotal: a.wt, attempts: a.n }) ?? 0) * 100)} % (${a.n} Versuche)`).join(', ');
  const rule = ruleRecommendation(db, userId);
  const { data } = await ai.structured(userId, {
    feature: 'recommendation',
    tier: 'light',
    system: withName(db, userId, recommendationSystem(lang)),
    messages: [{ role: 'user', content: `${learnerContext(db, userId)}\nKompetenzen: ${stats || 'noch keine Daten'}\nFällige Karten: ${dueCardIds(db, userId, new Date()).length}\nRegelbasierte Empfehlung: ${rule.text}` }],
    schema: recommendationSchema,
    maxTokens: 500,
    check: (d) => explanationCheck([d.recommendation], lang) ?? falseCompletionClaim(d.recommendation, openLessonTitles(db, userId)),
  });
  return { text: data.recommendation, focusCategories: data.focus_categories, suggestedMinutes: data.suggested_minutes, source: 'ai' as const };
}

// ───────────── Reading: text analysis and word explanation (L-01) ─────────────

export async function analyzeReadingText(ai: AiService, db: Db, userId: string, textId: string, lang: ExplainLang = 'de') {
  const text = getUserText(db, userId, textId);
  const { data, model } = await ai.structured(userId, {
    feature: 'reading',
    tier: 'main',
    system: withName(db, userId, readingAnalysisSystem(lang)),
    messages: [{ role: 'user', content: `<text>\n${text.body}\n</text>` }],
    schema: readingAnalysisSchema,
    maxTokens: 3500,
    check: (d) => explanationCheck([d.summary_de, ...d.sentences.map((s) => s.de)], lang),
  });
  const result = { ...data, model, label: 'KI-Übersetzung – kann sich irren.' };
  saveTextAnalysis(db, userId, textId, result);
  return result;
}

export async function explainWord(ai: AiService, userId: string, input: { word: string; sentence: string }, lang: ExplainLang = 'de') {
  const { data, model } = await ai.structured(userId, {
    feature: 'reading_word',
    tier: 'light',
    system: wordExplainSystem(lang),
    messages: [{ role: 'user', content: `Wort: ${input.word}\nSatz: <satz>${input.sentence}</satz>` }],
    schema: wordExplainSchema,
    maxTokens: 500,
    temperature: 0,
    check: (d) => explanationCheck([d.meaning_in_context], lang),
  });
  return { ...data, model, label: 'KI-Erklärung – kann sich irren.' };
}

// ───────────── Specialist vocabulary for the job (NO-03, 0.14.0) ─────────────

/** Suggests specialist terms for the job (nothing is stored – the person chooses). */
export async function professionVocabulary(ai: AiService, db: Db, userId: string, profession: string, lang: ExplainLang = 'de') {
  ai.assertAvailable(userId);
  const level = learnerLevel(db, userId);
  const { data, model } = await ai.structured(userId, {
    feature: 'profession_vocab',
    tier: 'main',
    system: withName(db, userId, professionVocabSystem(level, lang)),
    messages: [{ role: 'user', content: `Beruf: <beruf>${profession}</beruf>` }],
    schema: professionVocabSchema,
    maxTokens: 2200,
    temperature: 0.3,
    check: (d) => explanationCheck(d.terms.flatMap((t) => [t.meaning_de, t.example_de ?? undefined]), 'de'),
  });
  // mark words that already exist (content or own)
  const known = new Set(
    db.all<{ lemma: string }>('SELECT LOWER(lemma) AS lemma FROM vocabulary WHERE owner_user_id IS NULL OR owner_user_id = ?', userId).map((r) => r.lemma),
  );
  return { terms: data.terms.map((t) => ({ ...t, known: known.has(t.lemma.toLowerCase()) })), uncertainty: data.uncertainty, model, label: 'KI-Vorschläge – bitte prüfen, bevor du sie übernimmst.' };
}
