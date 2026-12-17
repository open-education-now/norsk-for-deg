/**
 * Pure rules for AI answers (language, form of address, own text only) – without database, so that the server and the
 * phone app (client/local/ai.ts) check with exactly the same rules (0.31.0, moved out of features.ts).
 */
import { detectLanguage, hasLanguagePart, languageScores, mixedLanguageQuote } from '../domain/language.ts';
import { course } from '../course/current.ts';
import { LANG_WORDS, type ExplainLang, type TutorLanguage } from './prompts.ts';
import type { Correction, ScenarioReply } from './schemas.ts';

// ───────────── Language check of the explanations ─────────────

const DETECTED_NAME = { de: 'Deutsch', en: 'Englisch', no: 'Norwegisch', unclear: 'einer anderen Sprache' } as const;

/** Is the text recognisably in a language other than the desired explanation language? */
function wrongLanguage(text: string, lang: ExplainLang): boolean {
  const d = detectLanguage(text);
  // German course: German belongs into examples only, the explanations are English or Norwegian
  if (course().id === 'de') return d !== 'unclear' && d !== lang;
  if (d === 'no' || (lang === 'de' && d === 'en') || (lang === 'en' && d === 'de')) return true;
  // English interface: also fix mixed texts with clearly more German than English words
  const sc = languageScores(text);
  return lang === 'en' && sc.de >= 3 && sc.de > sc.en * 1.5;
}

/** Name of the language being learned, as it appears in messages to the model. */
const learned = (): string => (course().id === 'de' ? 'Deutsch' : 'Norwegisch');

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
  if (texts.some((t) => t && wrongLanguage(t, lang))) return `Deine Erklärungen waren nicht auf ${w.name}. Der Lernende liest ${w.name}: Schreibe alle Erklärungen auf ${w.upper}, ${learned()} nur in Beispielen und Korrekturen.`;
  if (lang === 'de') return formalAddress(texts);
  if (lang === 'no') return null;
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
  if (mixed) return `Der Satz „${mixed}“ mischt ${w.name} und ${learned()}. Schreibe jeden Satz ganz in einer Sprache: einen Satz zum Übersetzen vollständig auf ${w.name}, Beispiele vollständig auf ${learned()}.`;
  if (lang === 'de' && language !== 'no') {
    const formal = formalAddress([data.reply]);
    if (formal) return formal;
  }
  if (language === 'de') {
    if (wrongLanguage(data.reply, lang)) return `Deine Antwort im Feld "reply" war auf ${DETECTED_NAME[detectLanguage(data.reply)]}. Schreibe "reply" auf ${w.upper} (${learned()} nur in Beispielen mit Übersetzung).`;
    return explanationCheck(explanations, lang);
  }
  if (language === 'mixed' && !hasLanguagePart(data.reply, lang)) return `Im Feld "reply" fehlt der Teil auf ${w.name}. Ergänze nach dem Text auf ${learned()} eine Leerzeile und "${w.marker}" mit Übersetzung.`;
  return explanationCheck(explanations, lang);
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

export const ASKS_FOR_TASK = /(?<!\p{L})(aufgabe|aufgaben|übung|übungen|üben|abfragen|quiz|test(?:e)? mich|exercise|exercises|task|tasks|practi[cs]e|quiz me|test me|oppgave|oppgaver|øvelse)(?!\p{L})/iu;
export const POINTS_TO_START = /lektion|einstufung|lernpfad|lesson|placement|learning path|leksjon/i;

/** Before the placement test/first lesson the tutor sets no exercises but points to the learning path. */
export function noTasksYet(first: string): string {
  return `WICHTIG: Die Person hat noch keine Lektion abgeschlossen und keinen Einstufungstest gemacht. Stelle KEINE Übungsaufgaben, keine Quizfragen und keine Übersetzungsaufgaben. Fragt sie nach Aufgaben oder Übungen, verweise sie freundlich auf die erste Lektion „${first}“ im Lernpfad oder auf den Einstufungstest (Startseite) – danach kannst du ihr gern Aufgaben stellen. Möchte sie ein bestimmtes Thema üben, fülle "exercise_suggestion" mit der passenden Lektion ("lesson_id" aus der Lektionsliste) – nie null; die App zeigt dann den Weg dorthin. Fragen beantworten, erklären und sich unterhalten darfst du.`;
}

/** Language check for conversation exercises: role in Norwegian, help and explanations in the explanation language. */
export function scenarioLanguageCheck(language: TutorLanguage, d: ScenarioReply, lang: ExplainLang = 'de'): string | null {
  const w = LANG_WORDS[lang];
  const role = detectLanguage(d.role_reply);
  if (role !== 'unclear' && role !== course().id) return `Das Feld "role_reply" war auf ${DETECTED_NAME[role]}. Schreibe "role_reply" auf ${learned()} – das sind deine Worte in der Rolle. Hilfe auf ${w.name} gehört in "help_de".`;
  if (language !== 'no' && !d.translation_de?.trim()) return `Es fehlt "translation_de": die ${w.adj} Übersetzung von role_reply.`;
  return explanationCheck([d.translation_de, d.help_de, ...d.corrections.map((c) => c.explanation)], lang);
}

/** Assembles the displayed answer; only the role text is read aloud. */
export function composeScenarioReply(language: TutorLanguage, d: ScenarioReply, lang: ExplainLang = 'de'): string {
  const parts = [d.role_reply.trim()];
  if (language !== 'no' && d.translation_de?.trim()) parts.push(`(${LANG_WORDS[lang].marker} ${d.translation_de.trim()})`);
  if (d.help_de?.trim()) parts.push(`${lang === 'en' ? 'Tip' : lang === 'no' ? 'Tips' : 'Tipp'}: ${d.help_de.trim()}`);
  return parts.join('\n\n');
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
