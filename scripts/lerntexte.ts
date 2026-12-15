/**
 * All German explanation texts of the learning content with their location (for translation and the review list).
 * Purely Norwegian texts (e.g. „spise → spiste“) are not included – they are never translated.
 */
import { loadContent } from '../src/content/index.ts';
import { isNorwegianOnly, isNorwegianSegment } from './norwegian-text.ts';
import { SOLUTION_DE } from '../src/content/solution-translations.ts';
import { WRITING_MODELS } from '../src/content/writing.ts';
import { GUIDED_DIALOGUES } from '../src/content/dialogues.ts';
import { JULEKALENDER } from '../src/content/julekalender.ts';
import { NORSKPROVE } from '../src/content/norskprove.ts';
import { STORIES } from '../src/content/stories.ts';
import { CULTURE, FACTS, PEOPLE, REGIONS, TIMELINE, YEAR } from '../src/content/kultur.ts';

export interface LearningText {
  text: string;
  /** first location, e.g. „Lektion a0-05 Hvordan har du det? · Einführung“ */
  where: string;
  area: 'Lektion' | 'Grammatik' | 'Übung' | 'Wortschatz' | 'Hören' | 'Sprechen' | 'Norwegen' | 'Schreiben';
  /** how often the text occurs in total */
  count: number;
}

export function learningTexts(): LearningText[] {
  const c = loadContent();
  const out = new Map<string, LearningText>();
  const add = (s: string | undefined | null, area: LearningText['area'], where: string): void => {
    const v = s?.trim();
    if (!v || !/[a-zäöüß]{2}/i.test(v) || isNorwegianOnly(v)) return;
    const seen = out.get(v);
    if (seen) seen.count++;
    else out.set(v, { text: v, where, area, count: 1 });
  };
  const lessonOf = new Map<string, string>();
  for (const l of c.lessons) {
    const name = `Lektion ${l.id} ${l.title}`;
    l.intro.forEach((i) => (add(i.heading, 'Lektion', `${name} · Einführung (Überschrift)`), add(i.body, 'Lektion', `${name} · Einführung`)));
    l.examples.forEach((e) => (add(e.de, 'Lektion', `${name} · Beispiel „${e.no}“`), add(e.note, 'Lektion', `${name} · Beispiel-Hinweis`)));
    add(l.reading?.translation, 'Lektion', `${name} · Übersetzung des Lesetexts`);
    add((l as { summary?: string }).summary, 'Lektion', `${name} · Zusammenfassung`);
    for (const ex of l.exercises) lessonOf.set(ex.id, name);
  }
  for (const g of c.grammar) {
    const name = `Grammatik ${g.id}`;
    add(g.rule, 'Grammatik', `${name} · Regel`);
    g.explanation.forEach((e) => add(e, 'Grammatik', `${name} · Erklärung`));
    add(g.contrast, 'Grammatik', `${name} · Vergleich`);
    g.examples.forEach((e) => (add(e.de, 'Grammatik', `${name} · Beispiel „${e.no}“`), add(e.note, 'Grammatik', `${name} · Beispiel-Hinweis`)));
    g.commonErrors.forEach((e) => add(e.note, 'Grammatik', `${name} · typischer Fehler „${e.wrong}“`));
    for (const ex of g.exercises) lessonOf.set(ex.id, name);
  }
  for (const ex of c.exercises) {
    const e = ex as unknown as { id: string; instruction?: string; explanation?: string; objective?: string; hints?: string[]; payload: Record<string, unknown> };
    const name = `Übung ${e.id}${lessonOf.has(e.id) ? ` (${lessonOf.get(e.id)})` : ''}`;
    add(e.instruction, 'Übung', `${name} · Aufgabe`);
    // form training: the list of forms and the rule are separate lines (and translated line by line)
    for (const part of e.id.startsWith('form.') ? (e.explanation ?? '').split('\n') : [e.explanation]) add(part, 'Übung', `${name} · Erklärung`);
    add(e.objective, 'Übung', `${name} · Lernziel`);
    e.hints?.forEach((h) => add(h, 'Übung', `${name} · Hinweis`));
    const p = e.payload;
    for (const k of ['question', 'translation', 'meaning']) if (typeof p[k] === 'string') add(p[k] as string, 'Übung', `${name} · ${k === 'question' ? 'Frage' : k === 'translation' ? 'Übersetzung' : 'Bedeutung'}`);
    if (Array.isArray(p.labels)) (p.labels as string[]).forEach((x) => add(x, 'Übung', `${name} · Beschriftung`));
    if (p.direction === 'de_no' && typeof p.source === 'string') add(p.source, 'Übung', `${name} · zu übersetzender Satz`);
    // 0.16.1: German meanings in word pairs, flashcards and answer options (visible in the English version)
    if (Array.isArray(p.pairs)) for (const pr of p.pairs as { left: string; right: string }[]) add(pr.right, 'Übung', `${name} · Wortpaar „${pr.left}“`);
    if (typeof p.back === 'string') add(p.back as string, 'Übung', `${name} · Karteikarte (Rückseite)`);
    if (typeof p.front === 'string') add(p.front as string, 'Übung', `${name} · Karteikarte (Vorderseite)`);
    if (Array.isArray(p.options)) for (const o of p.options as string[]) if (!isNorwegianSegment(o)) add(o, 'Übung', `${name} · Antwortmöglichkeit`);
  }
  for (const v of c.vocabulary) {
    add(v.meaningDe, 'Wortschatz', `Wortschatz „${v.lemma}“ · Bedeutung`);
    v.examples.forEach((e) => add(e.de, 'Wortschatz', `Wortschatz „${v.lemma}“ · Beispiel „${e.no}“`));
    add(v.note, 'Wortschatz', `Wortschatz „${v.lemma}“ · Hinweis`);
  }
  for (const li of c.listening) li.lines.forEach((l) => add(l.de, 'Hören', `Hörtext ${li.id} · ${l.speaker}: „${l.no}“`));
  for (const s of c.speaking) s.sentences.forEach((x) => add(x.de, 'Sprechen', `Sprechübung ${s.id} · „${x.no}“`));
  for (const w of c.norway) {
    add(w.intro, 'Norwegen', `Norwegen ${w.id} · Einleitung`);
    w.phrases.forEach((p) => (add(p.situation, 'Norwegen', `Norwegen ${w.id} · Situation`), p.items.forEach((i) => add(i.de, 'Norwegen', `Norwegen ${w.id} · „${i.no}“`))));
    w.writingTasks.forEach((t) => (add(t.title, 'Norwegen', `Norwegen ${w.id} · Schreibaufgabe (Titel)`), add(t.task, 'Norwegen', `Norwegen ${w.id} · Schreibaufgabe`)));
  }
  // 0.18.0: writing tasks with model text and guided dialogues (also used without AI)
  for (const m of WRITING_MODELS) {
    m.tasks.forEach((t) => add(t, 'Schreiben', `Schreibaufgabe ${m.id}`));
    add(m.modelDe, 'Schreiben', `Schreibaufgabe ${m.id} · Übersetzung des Mustertexts`);
    m.checklist.forEach((c) => add(c, 'Schreiben', `Schreibaufgabe ${m.id} · Checkliste`));
    m.phrases.forEach(([no, de]) => add(de, 'Schreiben', `Schreibaufgabe ${m.id} · Wendung „${no}“`));
  }
  for (const d of GUIDED_DIALOGUES) {
    d.turns.forEach((tu, i) => {
      add(tu.partner[1], 'Sprechen', `Dialog ${d.scenarioId} · Zug ${i + 1} „${tu.partner[0]}“`);
      add(tu.task, 'Sprechen', `Dialog ${d.scenarioId} · Zug ${i + 1} · Aufgabe`);
      tu.answers.forEach(([no, de]) => add(de, 'Sprechen', `Dialog ${d.scenarioId} · Antwort „${no}“`));
    });
  }
  // 0.25.0: Norskprøve training (German hints and checklists) and stories (teaser)
  for (const set of NORSKPROVE) {
    for (const w of set.writing) {
      add(w.hint, 'Schreiben', `Norskprøve ${set.level} · Schreibaufgabe · Hinweis`);
      for (const c of w.checklist) add(c, 'Schreiben', `Norskprøve ${set.level} · Schreibaufgabe · Checkliste`);
    }
    for (const s of set.speaking) add(s.hint, 'Sprechen', `Norskprøve ${set.level} · Sprechaufgabe · Hinweis`);
  }
  for (const st of STORIES) add(st.teaser, 'Übung', `Geschichte ${st.level} „${st.title}“ · Kurzbeschreibung`);
  // 0.26.0: „Norge kort fortalt“ (history and culture)
  const ku = (x: string | undefined, where: string): void => {
    if (x) add(x, 'Norwegen', `Kultur & Geschichte · ${where}`);
  };
  for (const s of TIMELINE) for (const x of [s.year, s.era, s.title, s.text, s.word.de]) ku(x, `Zeitreise ${s.year}`);
  for (const c of CULTURE) for (const x of [c.de, c.text, c.example.de, c.tip]) ku(x, `Typisch norsk „${c.no}“`);
  for (const r of REGIONS) for (const x of [r.direction, r.text, r.sound, r.phrase.de]) ku(x, `Landesteil ${r.name}`);
  for (const m of YEAR) for (const x of [m.when, m.de, m.text]) ku(x, `Jahr „${m.no}“`);
  for (const p of PEOPLE) for (const x of [p.years, p.role, p.text, p.line.de]) ku(x, `Köpfe ${p.name}`);
  for (const f of FACTS) for (const x of [f.label, f.note]) ku(x, 'In Zahlen');
  // 0.19.0: Advent calendar (meaning, translation of the example, culture fact)
  for (const d of JULEKALENDER) {
    add(d.meaning, 'Wortschatz', `Julekalender ${d.day} „${d.word}“ · Bedeutung`);
    add(d.example[1], 'Wortschatz', `Julekalender ${d.day} · Beispiel „${d.example[0]}“`);
    add(d.fact, 'Wortschatz', `Julekalender ${d.day} · Kulturhinweis`);
  }
  // Translations of the solution sentences (0.15.4, machine-made) – shown under „Ganzer Satz“ (whole sentence)
  for (const [no, de] of Object.entries(SOLUTION_DE)) add(de, 'Übung', `Lösungssatz „${no}“ · Übersetzung`);
  return [...out.values()];
}
