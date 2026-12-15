/**
 * Review documents for a native-speaker check of the Norwegian content (0.13.0).
 * Generated from the seed content:
 *  - docs/inhalte-pruefung.md  – readable overview per lesson/topic with checklist
 *  - docs/inhalte-pruefung.csv – one row per item to check, with an empty column „Rückmeldung“ (feedback, for Excel)
 * Run: npm run content:review
 * The files are regenerated on every content change; please collect feedback in a copy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { CONTENT_VERSION, loadContent } from '../src/content/index.ts';
import type { Exercise } from '../src/domain/exercise-schema.ts';
import { WRITING_MODELS } from '../src/content/writing.ts';
import { GUIDED_DIALOGUES } from '../src/content/dialogues.ts';
import { JULEKALENDER } from '../src/content/julekalender.ts';
import { NORSKPROVE } from '../src/content/norskprove.ts';
import { STORIES } from '../src/content/stories.ts';
import { CULTURE, CULTURE_QUIZ, PEOPLE, REGIONS, TIMELINE, YEAR } from '../src/content/kultur.ts';

const root = path.resolve(import.meta.dirname, '..');
const c = loadContent();
const vocabById = new Map(c.vocabulary.map((v) => [v.id, v]));

type Obj = Record<string, unknown>;
const str = (x: unknown): string => (typeof x === 'string' ? x : x === undefined || x === null ? '' : JSON.stringify(x));
const arr = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const strs = (x: unknown): string[] => arr(x).map(str);

/** Task and solution of an exercise in one line – only what needs a language check. */
function describe(e: Exercise): { task: string; solution: string } {
  const p = e.payload as Obj;
  const s = e.solution as Obj;
  switch (e.type) {
    case 'multiple_choice': {
      const opts = strs(p.options);
      const ok = Number(s.correctIndex);
      return { task: `${p.listen ? `[Hörtext] ${str(p.listen)} – ` : ''}${str(p.question)} | ${opts.map((o, i) => (i === ok ? `✓ ${o}` : o)).join(' / ')}`, solution: opts[ok] ?? '' };
    }
    case 'translation':
      return { task: `${p.direction === 'de_no' ? 'DE→NO' : 'NO→DE'}: ${str(p.source)}`, solution: strs(s.accepted).join(' || ') };
    case 'cloze':
      return { task: `${str(p.text)}${p.wordBank ? ` [Wortliste: ${strs(p.wordBank).join(', ')}]` : ''}`, solution: arr(s.blanks).map((b) => strs(b).join(' / ')).join(' | ') };
    case 'word_order':
      return { task: `${strs(p.tokens).join(' ')}${p.translation ? ` („${str(p.translation)}“)` : ''}`, solution: strs(s.accepted).join(' || ') };
    case 'match_pairs':
      return { task: arr(p.pairs).map((x) => `${str((x as Obj).left)} = ${str((x as Obj).right)}`).join('; '), solution: '' };
    case 'flashcard':
      return { task: `${str(p.front)} → ${str(p.back)}`, solution: '' };
    case 'error_detection': {
      const tokens = strs(p.tokens);
      const i = Number(s.errorIndex);
      return { task: tokens.join(' '), solution: `falsch: „${tokens[i] ?? '?'}“ → ${str(s.correction)}` };
    }
    case 'conjugation':
    case 'noun_inflection':
      return { task: `${str(p.verb ?? p.lemma)} (${str(p.meaning)})`, solution: arr(s.cells).map((x) => `${str((x as Obj).label)}: ${strs((x as Obj).accepted).join(' / ')}`).join('; ') };
    case 'dictation':
      return { task: `[Diktat] ${str(p.listen)} („${str(p.translation)}“)`, solution: strs(s.accepted).join(' || ') };
    case 'speak':
      return { task: `[Nachsprechen] ${str(p.text)} („${str(p.translation)}“)`, solution: strs(s.accepted).join(' || ') };
    default:
      return { task: JSON.stringify(p), solution: JSON.stringify(s) };
  }
}

const md: string[] = [];
const csv: string[][] = [['Bereich', 'Kennung', 'Art', 'Norwegisch / Aufgabe', 'Deutsch / Lösung', 'Rückmeldung']];
const cell = (x: string): string => `"${x.replace(/"/g, '""').replace(/\r?\n/g, ' ⏎ ')}"`;
const esc = (x: string): string => x.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

md.push(
  '# Norwegische Inhalte – Unterlagen für die muttersprachliche Prüfung',
  '',
  '*English note: this generated document lists all Norwegian content with the German translations used in the app. It is meant for a native-speaker review by someone who reads German, so it is intentionally written in German.*',
  '',
  `Automatisch erzeugt mit \`npm run content:review\` (Inhaltsstand ${CONTENT_VERSION}). Nicht von Hand bearbeiten – Rückmeldungen bitte in der CSV-Datei (Spalte „Rückmeldung“) oder als Kommentar in einer Kopie.`,
  '',
  `Umfang: ${c.lessons.length} Lektionen, ${c.vocabulary.length} Wörter, ${c.grammar.length} Grammatikthemen, ${c.exercises.length} Übungen, ${c.listening.length} Hörtexte, ${c.speaking.length} Sprechsets, ${c.norway.length} Norwegen-Themen.`,
  '',
  '## Worauf bitte achten',
  '',
  '- [ ] **Bokmål-Norm**: Rechtschreibung nach Språkrådet; bei Doppelformen (z. B. *boka/boken*) sind beide erlaubt – fehlt eine übliche Variante in den akzeptierten Lösungen?',
  '- [ ] **Natürlichkeit**: Klingen Sätze und Dialoge wie gesprochenes, heutiges Norwegisch? Gibt es steife oder veraltete Formulierungen?',
  '- [ ] **Genus und Formen**: stimmen Artikel, bestimmte Form, Plural und Verbformen in der Wortliste?',
  '- [ ] **Lösungen**: Ist jede als richtig markierte Lösung wirklich richtig – und fehlen gleichwertige Antworten, die als falsch gewertet würden?',
  '- [ ] **Falsche Antwortoptionen**: Ist keine der „falschen“ Optionen in Multiple-Choice-Aufgaben ebenfalls korrekt?',
  '- [ ] **Übersetzungen**: Passen die deutschen Bedeutungen (Wortschatz, Beispiele, Lesetext-Übersetzungen)?',
  '- [ ] **Niveau**: Passt Wortschatz und Satzbau zum angegebenen Niveau (A0–C1)?',
  '- [ ] **Fakten über Norwegen** (Gesundheitswesen, Wahlen, Behörden, Bank): noch aktuell? Telefonnummern, Fristen, Regeln.',
  '- [ ] **Namen**: In den Inhalten steht „Maxim“ für die lernende Person – die App ersetzt ihn durch den eigenen Namen. Andere Personen tragen norwegische Namen.',
  '',
  'Legende Übungen: ✓ = als richtig hinterlegte Option, „||“ trennt gleichwertig akzeptierte Lösungen, „/“ trennt Alternativen innerhalb einer Lücke.',
  '',
);

let currentLevel = '';
for (const l of c.lessons) {
  if (l.level !== currentLevel) {
    currentLevel = l.level;
    md.push(`## Niveau ${l.level}`, '');
  }
  const area = `Lektion ${l.id}`;
  md.push(`### ${l.id} · ${l.title} (${l.topic})`, '', '- [ ] Lektion geprüft', '');
  md.push('**Beispielsätze**', '', '| Norwegisch | Deutsch |', '|---|---|');
  for (const ex of l.examples) {
    md.push(`| ${esc(ex.no)} | ${esc(ex.de)} |`);
    csv.push([area, l.id, 'Beispiel', ex.no, ex.de, '']);
  }
  md.push('');
  if (l.reading) {
    md.push(`**Lesetext: ${l.reading.title}**`, '', ...l.reading.text.split('\n').map((x) => `> ${x}`), '', '<details><summary>Übersetzung</summary>', '', l.reading.translation, '', '</details>', '');
    csv.push([area, l.id, 'Lesetext', `${l.reading.title}: ${l.reading.text}`, l.reading.translation, '']);
  }
  md.push('**Wortschatz**', '', '| Wort | Formen | Bedeutung | Beispiel |', '|---|---|---|---|');
  for (const id of l.vocabularyIds) {
    const v = vocabById.get(id);
    if (!v) continue;
    const rel = [v.synonyms?.length ? `ähnlich: ${v.synonyms.join(', ')}` : '', v.antonyms?.length ? `Gegenteil: ${v.antonyms.join(', ')}` : ''].filter(Boolean).join(' · ');
    const ex = [v.examples.map((x) => `${x.no} – ${x.de}`).join('; '), rel].filter(Boolean).join(' · ');
    md.push(`| ${esc(v.lemma)}${v.gender ? ` (${v.gender})` : ''} | ${esc(v.forms.join(', '))} | ${esc(v.meaningDe)} | ${esc(ex)} |`);
    csv.push([area, v.id, `Wort (${v.pos}${v.gender ? `, ${v.gender}` : ''})`, `${v.lemma}${v.forms.length ? ` [${v.forms.join(', ')}]` : ''}${ex ? ` – ${ex}` : ''}`, v.meaningDe, '']);
  }
  md.push('', '**Übungen**', '');
  for (const e of l.exercises) {
    const d = describe(e);
    md.push(`- \`${e.id}\` *${e.type}* – ${esc(d.task)}${d.solution ? ` → **${esc(d.solution)}**` : ''}`);
    csv.push([area, e.id, `Übung (${e.type})`, d.task, d.solution, '']);
  }
  md.push('');
}

md.push('## Grammatik', '');
for (const g of c.grammar) {
  const area = `Grammatik ${g.id}`;
  md.push(`### ${g.id} · ${g.title} (${g.level})`, '', '- [ ] Thema geprüft', '', '| Norwegisch | Deutsch |', '|---|---|');
  for (const ex of g.examples) {
    md.push(`| ${esc(ex.no)} | ${esc(ex.de)} |`);
    csv.push([area, g.id, 'Beispiel', ex.no, ex.de, '']);
  }
  md.push('', '**Typische Fehler**', '');
  for (const ce of g.commonErrors) {
    md.push(`- ~~${esc(ce.wrong)}~~ → ${esc(ce.right)} (${esc(ce.note)})`);
    csv.push([area, g.id, 'Typischer Fehler', `${ce.wrong} → ${ce.right}`, ce.note, '']);
  }
  md.push('', '**Übungen**', '');
  for (const e of g.exercises) {
    const d = describe(e);
    md.push(`- \`${e.id}\` *${e.type}* – ${esc(d.task)}${d.solution ? ` → **${esc(d.solution)}**` : ''}`);
    csv.push([area, e.id, `Übung (${e.type})`, d.task, d.solution, '']);
  }
  md.push('');
}

md.push('## Hörtexte', '');
const exById = new Map(c.exercises.map((e) => [e.id, e]));
for (const h of c.listening) {
  const area = `Hörtext ${h.id}`;
  md.push(`### ${h.id} · ${h.title} (${h.level})`, '', `*${h.situation}*`, '', '- [ ] Dialog geprüft', '', '| Person | Norwegisch | Deutsch |', '|---|---|---|');
  for (const line of h.lines) {
    md.push(`| ${esc(line.speaker)} | ${esc(line.no)} | ${esc(line.de)} |`);
    csv.push([area, h.id, `Dialog (${line.speaker})`, line.no, line.de, '']);
  }
  md.push('');
  for (const id of h.exerciseIds) {
    const e = exById.get(id);
    if (!e) continue;
    const d = describe(e);
    md.push(`- \`${e.id}\` *${e.type}* – ${esc(d.task)}${d.solution ? ` → **${esc(d.solution)}**` : ''}`);
    csv.push([area, e.id, `Übung (${e.type})`, d.task, d.solution, '']);
  }
  md.push('');
}

md.push('## Sprechen', '');
for (const s of c.speaking) {
  const area = `Sprechset ${s.id}`;
  md.push(`### ${s.id} · ${s.title} (${s.level})`, '', '- [ ] Sätze geprüft', '', '| Norwegisch | Deutsch |', '|---|---|');
  for (const x of s.sentences) {
    md.push(`| ${esc(x.no)} | ${esc(x.de)} |`);
    csv.push([area, s.id, 'Satz', x.no, x.de, '']);
  }
  md.push('');
}

md.push('## Norwegen-Themen (Redewendungen)', '');
for (const w of c.norway) {
  const area = `Norwegen ${w.id}`;
  md.push(`### ${w.title}`, '', '- [ ] Wendungen geprüft', '', '| Situation | Norwegisch | Deutsch |', '|---|---|---|');
  for (const ph of w.phrases)
    for (const x of ph.items) {
      md.push(`| ${esc(ph.situation)} | ${esc(x.no)} | ${esc(x.de)} |`);
      csv.push([area, w.id, `Wendung (${ph.situation})`, x.no, x.de, '']);
    }
  md.push('');
}

// 0.18.0: model texts of the writing tasks and guided dialogues (used without AI)
md.push('## Schreibaufgaben (Mustertexte)', '');
for (const m of WRITING_MODELS) {
  const area = `Schreiben ${m.id}`;
  md.push(`### ${m.id} (${m.level})`, '', `*${m.tasks[0]}*`, '', '- [ ] Mustertext geprüft', '', `> ${esc(m.model)}`, '', `Übersetzung: ${esc(m.modelDe)}`, '', '| Norwegisch | Deutsch |', '|---|---|');
  csv.push([area, m.id, 'Mustertext', m.model, m.modelDe, '']);
  for (const [no, de] of m.phrases) {
    md.push(`| ${esc(no)} | ${esc(de)} |`);
    csv.push([area, m.id, 'Wendung', no, de, '']);
  }
  md.push('');
}
md.push('## Geführte Dialoge (ohne KI)', '');
for (const d of GUIDED_DIALOGUES) {
  const area = `Dialog ${d.scenarioId}`;
  md.push(`### ${d.scenarioId} (${d.level})`, '', '- [ ] Dialog geprüft', '', '| Wer | Norwegisch | Deutsch |', '|---|---|---|');
  d.turns.forEach((tu, i) => {
    md.push(`| ${esc(d.partner)} | ${esc(tu.partner[0])} | ${esc(tu.partner[1])} |`);
    csv.push([area, `${d.scenarioId}.${i + 1}`, d.partner, tu.partner[0], tu.partner[1], '']);
    for (const [no, de] of tu.answers) {
      md.push(`| Antwort | ${esc(no)} | ${esc(de)} |`);
      csv.push([area, `${d.scenarioId}.${i + 1}`, 'Antwortvorschlag', no, de, '']);
    }
  });
  md.push('');
}

// 0.25.0: Norskprøve training and stories
md.push('## Norskprøve-Training', '', '- [ ] Texte, Fragen, Antwortoptionen und Mustertexte geprüft', '');
for (const set of NORSKPROVE) {
  md.push(`### ${set.level}`, '');
  for (const t of [...set.reading, ...set.listening]) {
    const body = 'text' in t ? t.text : t.lines.map((l) => (l.speaker ? `${l.speaker}: ${l.no}` : l.no)).join('\n');
    md.push(`**${esc(t.title)}**`, '', esc(body).replace(/\n/g, '  \n'), '');
    csv.push(['Norskprøve', set.level, t.id, body, '', '']);
    for (const qq of t.questions) {
      md.push(`- ${esc(qq.q)} → ${qq.options.map((o, i) => (i === qq.correct ? `**${esc(o)}**` : esc(o))).join(' / ')}`);
      csv.push(['Norskprøve', set.level, qq.id, qq.q, qq.options.join(' | '), qq.options[qq.correct] ?? '']);
    }
    md.push('');
  }
  for (const w of set.writing) {
    md.push(`**Schreiben:** ${esc(w.task)}`, '', `Mustertext: ${esc(w.model).replace(/\n/g, '  \n')}`, '');
    csv.push(['Norskprøve', set.level, w.id, w.task, w.model, '']);
  }
  for (const s of set.speaking) {
    md.push(`**Sprechen:** ${esc(s.task)} – ${s.phrases.map(esc).join(' / ')}`, '');
    csv.push(['Norskprøve', set.level, s.id, s.task, s.phrases.join(' | '), '']);
  }
}
md.push('## Geschichten ab B1', '', '- [ ] Texte und Fragen geprüft', '');
for (const st of STORIES) {
  md.push(`### ${st.level}: ${esc(st.title)}`, '', esc(st.text).replace(/\n/g, '  \n'), '');
  csv.push(['Geschichte', st.level, st.id, st.text, '', '']);
  for (const qq of st.questions) {
    md.push(`- ${esc(qq.q)} → ${qq.options.map((o, i) => (i === qq.correct ? `**${esc(o)}**` : esc(o))).join(' / ')}`);
    csv.push(['Geschichte', st.level, qq.id, qq.q, qq.options.join(' | '), qq.options[qq.correct] ?? '']);
  }
  md.push('');
}

// 0.27.0: basic dictionary (words without a lesson)
md.push('## Grundwortschatz (Wörter ohne Lektion)', '', '- [ ] Bedeutungen und Formen geprüft', '');
for (const v of c.vocabulary.filter((x) => x.id.startsWith('v.lex.') && !x.lessonId)) {
  md.push(`- ${esc(v.lemma)} (${v.pos}${v.gender ? `, ${v.gender}` : ''}) – ${esc(v.meaningDe)}${v.forms.length ? ` · ${esc(v.forms.join(', '))}` : ''}`);
  csv.push(['Grundwortschatz', v.level, v.id, v.lemma, v.meaningDe, v.forms.join(' | ')]);
}
md.push('');

// 0.26.0: „Norge kort fortalt“ – Norwegian words/sentences and the quiz
md.push('## Kultur & Geschichte', '', '- [ ] Norwegische Wörter, Sätze und Quizfragen geprüft', '');
const kuRows: [string, string, string][] = [
  ...TIMELINE.map((s): [string, string, string] => [s.id, s.word.no, s.word.de]),
  ...CULTURE.flatMap((c): [string, string, string][] => [[c.id, c.no, c.de], [`${c.id}.beispiel`, c.example.no, c.example.de]]),
  ...REGIONS.map((r): [string, string, string] => [r.id, r.phrase.no, r.phrase.de]),
  ...YEAR.map((m): [string, string, string] => [m.id, m.no, m.de]),
  ...PEOPLE.map((p): [string, string, string] => [p.id, p.line.no, p.line.de]),
];
for (const [id, no, de] of kuRows) {
  md.push(`- ${esc(no)} – ${esc(de)}`);
  csv.push(['Kultur', '', `kultur.${id}`, no, de, '']);
}
md.push('');
for (const qq of CULTURE_QUIZ) {
  md.push(`- ${esc(qq.q)} → ${qq.options.map((o, i) => (i === qq.correct ? `**${esc(o)}**` : esc(o))).join(' / ')}`);
  csv.push(['Kultur', 'Quiz', qq.id, qq.q, qq.options.join(' | '), qq.options[qq.correct] ?? '']);
}
md.push('');

// 0.19.0: Advent calendar
md.push('## Julekalender (Adventskalender)', '', '- [ ] Wörter, Sätze und Kulturhinweise geprüft', '', '| Tag | Norwegisch | Deutsch | Kulturhinweis |', '|---|---|---|---|');
for (const d of JULEKALENDER) {
  md.push(`| ${d.day} | ${esc(d.word)} – ${esc(d.example[0])} | ${esc(d.meaning)} – ${esc(d.example[1])} | ${esc(d.fact)} |`);
  csv.push(['Julekalender', String(d.day), 'Wort', d.word, d.meaning, '']);
  csv.push(['Julekalender', String(d.day), 'Beispiel', d.example[0], d.example[1], '']);
  csv.push(['Julekalender', String(d.day), 'Kulturhinweis', '', d.fact, '']);
}
md.push('');

fs.writeFileSync(path.join(root, 'docs/inhalte-pruefung.md'), `${md.join('\n')}\n`, 'utf8');
// With BOM and semicolon so that (German) Excel recognises umlauts and columns correctly
fs.writeFileSync(path.join(root, 'docs/inhalte-pruefung.csv'), `﻿${csv.map((r) => r.map(cell).join(';')).join('\r\n')}\r\n`, 'utf8');
process.stdout.write(`Prüfunterlagen erzeugt: docs/inhalte-pruefung.md und docs/inhalte-pruefung.csv (${csv.length - 1} Prüfstellen)\n`);
