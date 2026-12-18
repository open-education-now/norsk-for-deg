/**
 * AI integration tests with a TEST MOCK provider (no real Claude API!).
 * Checked is the processing: schema validation, repair attempt, error
 * and budget handling, error journal, publishing only valid content.
 * A real connection to the Claude API was NOT tested in these tests.
 */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client, reqId, startTestApp } from '../server-helpers.ts';
import { AiUnavailableError, type AiProvider, type AiRequest, type AiResponse } from '../../src/ai/provider.ts';

/** TEST MOCK: returns prepared answers one after another. */
class MockProvider implements AiProvider {
  readonly name = 'test-mock';
  queue: (string | Error)[] = [];
  calls: AiRequest[] = [];
  async complete(req: AiRequest): Promise<AiResponse> {
    this.calls.push(req);
    const next = this.queue.shift();
    if (next === undefined) throw new Error('Mock-Queue leer');
    if (next instanceof Error) throw next;
    return { text: next, inputTokens: 1000, outputTokens: 500, model: req.model };
  }
}

const mock = new MockProvider();
let app: Awaited<ReturnType<typeof startTestApp>>;
let c: Client;

before(async () => {
  // Paid provider simulated (for budget tests); the answers come from the mock
  app = await startTestApp({ aiProvider: mock, env: { AI_PROVIDER: 'anthropic', ANTHROPIC_API_KEY: 'test-key-not-used' } });
  c = new Client(app.base);
  await c.post('/api/auth/register', { username: 'ki', password: 'geheim123', displayName: 'KI-Test' });
});
after(async () => {
  await app.close();
});

const ac05Reply = {
  reply: 'Fast! Nach „har“ steht das Partizip: „Jeg har jobbet i dag.“ Das Partizip von „jobbe“ ist „jobbet“.',
  corrections: [{ original: 'Jeg har jobbe i dag', corrected: 'Jeg har jobbet i dag', explanation: 'Perfekt = har + Partizip (jobbet), nicht der Infinitiv.', category: 'verb_past', kind: 'error' }],
  vocabulary_suggestions: [{ lemma: 'i dag', pos: 'adv', gender: null, meaning_de: 'heute', example_no: 'Jeg har jobbet i dag.' }],
  exercise_suggestion: { category: 'verb_past', description: 'Übe das Perfekt mit „har“ + Partizip.' },
  uncertainty: null,
};

test('Tutor sets no exercises before placement test/first lesson but refers to them (0.15.4)', async () => {
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  // The 1st answer sets an exercise anyway → repaired once
  mock.queue.push(
    JSON.stringify({ ...ac05Reply, reply: 'Gern! Übersetze: „Ich wohne in Oslo.“', corrections: [] }),
    JSON.stringify({ ...ac05Reply, reply: 'Starte am besten mit der ersten Lektion „Hei!“ im Lernpfad oder mach den Einstufungstest – danach stelle ich dir gern Aufgaben.', corrections: [] }),
  );
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Gib mir bitte eine Übung.' });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.match(r.data.reply, /Lektion/);
  assert.equal(r.data.structured.exercise_suggestion, null);
  assert.match(mock.calls.at(-1)!.system, /noch keine Lektion abgeschlossen und keinen Einstufungstest/);
  // from now on: placement test counts as done – exercises allowed
  const user = app.db.get<{ id: string }>("SELECT id FROM users WHERE username = 'ki'")!;
  app.db.run("INSERT INTO placement_tests (id, user_id, status, state, result_level, created_at, updated_at) VALUES ('pt-ki', ?, 'applied', '{}', 'A1', '2026-12-09', '2026-12-09')", user.id);
});

test('AC-05: tutor corrects „Jeg har jobbe i dag“, logs the mistake and suggests an exercise', async () => {
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  mock.queue.push('```json\n' + JSON.stringify(ac05Reply) + '\n```');
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Jeg har jobbe i dag.' });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.match(r.data.reply, /jobbet/);
  assert.equal(r.data.structured.corrections[0].corrected, 'Jeg har jobbet i dag');
  assert.equal(r.data.structured.exercise_suggestion.category, 'verb_past');
  assert.equal(r.data.structured.loggedErrors, 1);
  // Context: level and system prompt with tutor rules, no unfiltered history
  const sys = mock.calls.at(-1)!.system;
  assert.match(sys, /geduldiger Norwegischlehrer/);
  assert.match(sys, /Geschätztes Niveau/);
  const errors = (await c.get('/api/errors')).data;
  assert.equal(errors[0].source, 'tutor');
  assert.equal(errors[0].category, 'verb_past');
  // Vocabulary is NOT saved automatically (confirmation needed)
  assert.equal((await c.get('/api/vocabulary')).data.items.length, 0);
  const conv2 = (await c.get(`/api/tutor/conversations/${conv.id}`)).data;
  assert.equal(conv2.messages.length, 2);
});

test('KI-05: invalid JSON is caught – one repair attempt, then an understandable error', async () => {
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  mock.queue.push('Das ist kein JSON.', '{"reply": 42}');
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Hei' });
  assert.equal(r.status, 502);
  assert.equal(r.data.code, 'ai_invalid_output');
  const usage = (await c.get('/api/ai/usage')).data;
  assert.equal(usage.filter((u: { status: string }) => u.status === 'invalid_output').length, 2);
  const msgs = (await c.get(`/api/tutor/conversations/${conv.id}`)).data.messages;
  assert.equal(msgs.filter((m: { role: string }) => m.role === 'assistant').length, 0);
});

test('KI-04: role play – scenario in the system prompt, tutor opens itself, role stays in Norwegian', async () => {
  assert.equal((await c.post('/api/tutor/conversations', { scenarioId: 'no:gibt-es-nicht' })).status, 404);
  const conv = (await c.post('/api/tutor/conversations', { scenarioId: 'no:visning' })).data;
  const loaded = (await c.get(`/api/tutor/conversations/${conv.id}`)).data;
  assert.equal(loaded.conversation.title, 'Rollenspiel: Wohnungsbesichtigung');
  assert.equal(loaded.conversation.scenario.kind, 'roleplay');
  assert.equal(loaded.conversation.scenario.level, 'A2');
  assert.equal(loaded.messages.length, 0);

  // Opening: the first attempt answers in German → the repair attempt demands Norwegian
  mock.queue.push(
    JSON.stringify({ role_reply: 'Lass uns zuerst die Lektion zum Wohnen wiederholen, bevor wir anfangen.', translation_de: null, help_de: null, corrections: [], vocabulary_suggestions: [], uncertainty: null }),
    JSON.stringify({ role_reply: 'Hei og velkommen! Jeg heter Kari. Vil du se stua først?', translation_de: 'Hallo und willkommen! Ich heiße Kari. Möchtest du zuerst das Wohnzimmer sehen?', help_de: null, corrections: [], vocabulary_suggestions: [], uncertainty: null }),
  );
  const start = await c.post(`/api/tutor/conversations/${conv.id}/start`, {});
  assert.equal(start.status, 200, JSON.stringify(start.data));
  const sys = mock.calls.at(-1)!.system;
  assert.match(sys, /GESPRÄCHSÜBUNG/);
  assert.match(sys, /die Vermieterin Kari/);
  assert.match(sys, /Verweise NICHT auf Lektionen/);
  assert.doesNotMatch(sys, /Aktuelle Lektion/);
  assert.match(mock.calls.at(-2)!.messages.at(-1)!.content, /Sprich mich in deiner Rolle/);
  assert.match(mock.calls.at(-1)!.messages.at(-1)!.content, /"role_reply" war auf Deutsch/, 'Reparaturhinweis nennt das Feld');
  assert.equal(start.data.structured.speak, 'Hei og velkommen! Jeg heter Kari. Vil du se stua først?');
  assert.match(start.data.reply, /\(Auf Deutsch: Hallo und willkommen!/);
  assert.equal(start.data.structured.exercise_suggestion, null);
  assert.equal((await c.post(`/api/tutor/conversations/${conv.id}/start`, {})).status, 409);

  // Learner's answer: history starts with a user message, tutor history only with role text
  mock.queue.push(
    JSON.stringify({
      role_reply: 'Ja, selvfølgelig. Stua er 20 kvadratmeter. Har du flere spørsmål?',
      translation_de: 'Ja, natürlich. Das Wohnzimmer hat 20 Quadratmeter. Hast du weitere Fragen?',
      help_de: null,
      corrections: [{ original: 'Jeg vil se stua gjerne', corrected: 'Jeg vil gjerne se stua', explanation: '„gjerne“ steht direkt nach dem Modalverb.', category: 'word_order', kind: 'error' }],
      vocabulary_suggestions: [],
      uncertainty: null,
    }),
  );
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Jeg vil se stua gjerne.' });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  const msgs = mock.calls.at(-1)!.messages;
  assert.equal(msgs[0]!.role, 'user');
  assert.equal(msgs[1]!.content, 'Hei og velkommen! Jeg heter Kari. Vil du se stua først?');
  assert.match(msgs.at(-1)!.content, /^Jeg vil se stua gjerne\./);
  assert.equal(r.data.structured.loggedErrors, 1);
  const after = (await c.get(`/api/tutor/conversations/${conv.id}`)).data;
  assert.equal(after.messages.length, 3);
  assert.equal(after.messages[0].role, 'assistant');
});

test('Tutor: old mistakes from the history are not shown again as corrections', async () => {
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  mock.queue.push(JSON.stringify(ac05Reply));
  assert.equal((await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Jeg har jobbe i dag.' })).data.structured.corrections.length, 1);
  const before = (await c.get('/api/errors')).data.length;
  // The model repeats the old correction for a new, error-free message
  mock.queue.push(JSON.stringify({ ...ac05Reply, reply: 'Gern geschehen! Hvordan var dagen din?' }));
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Takk for hjelpen!' });
  assert.equal(r.status, 200);
  assert.deepEqual(r.data.structured.corrections, []);
  assert.equal(r.data.structured.exercise_suggestion, null);
  assert.equal(r.data.structured.loggedErrors, 0);
  assert.equal((await c.get('/api/errors')).data.length, before, 'kein doppelter Eintrag im Fehlerjournal');
  assert.match(mock.calls.at(-1)!.system, /ausschließlich die NEUESTE Nachricht/);
  assert.match(mock.calls.at(-1)!.system, /NICHT erneut als Korrektur ausgeben/);
});

test('KI-05: repair attempt with a valid second answer succeeds', async () => {
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  mock.queue.push('kaputt {', JSON.stringify({ ...ac05Reply, corrections: [] }));
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Hei igjen' });
  assert.equal(r.status, 200);
});

test('Timeout/outage: understandable message, core learning not blocked (NFR-02, AC-07)', async () => {
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  mock.queue.push(new AiUnavailableError('Die KI hat nicht rechtzeitig geantwortet.', 'timeout'));
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Hei' });
  assert.equal(r.status, 503);
  assert.match(r.data.error, /ohne KI funktioniert weiterhin/);
  const s = await c.post('/api/sessions', { minutes: 15, mode: 'mixed' });
  assert.equal(s.status, 200);
  await c.post(`/api/sessions/${s.data.id}/finish`);
});

test('Generated exercises: only schema-valid ones are published, invalid ones stored but locked (UE-03)', async () => {
  // The topic must be unlocked: g-pronomen depends on a0-04 → still locked
  const locked = await c.post('/api/ai/exercises', { grammarTopicId: 'g-pronomen', count: 2 });
  assert.equal(locked.status, 403);
  // Unlock lesson a0-04 (test shortcut via the database)
  const uid = app.db.get<{ id: string }>("SELECT id FROM users WHERE username = 'ki'")!.id;
  for (const l of ['a0-01', 'a0-02', 'a0-03', 'a0-04'])
    app.db.run("INSERT OR REPLACE INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at) VALUES (?, ?, 'completed', 1, ?, ?)", uid, l, new Date().toISOString(), new Date().toISOString());
  mock.queue.push(
    JSON.stringify({
      exercises: [
        { type: 'cloze', instruction: 'Fülle die Lücke.', payload: { text: '___ bor i Oslo. (wir)' }, solution: { blanks: [['Vi']] }, hints: [], explanation: 'wir = vi', difficulty: 1, error_category: 'pronoun' },
        { type: 'multiple_choice', instruction: 'Wähle.', payload: { question: 'ihr?', options: ['dere', 'de'] }, solution: { correctIndex: 7 }, hints: [], explanation: 'x', difficulty: 1, error_category: 'pronoun' },
      ],
    }),
  );
  const r = await c.post('/api/ai/exercises', { grammarTopicId: 'g-pronomen', count: 2 });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.published.length, 1);
  assert.equal(r.data.rejected.length, 1);
  const inDb = app.db.all<{ id: string; source: string; owner_user_id: string }>("SELECT id, source, owner_user_id FROM exercises WHERE source = 'ai'");
  assert.equal(inDb.length, 1);
  assert.equal(inDb[0]!.owner_user_id, uid);
  const list = (await c.get('/api/ai/exercises')).data;
  assert.equal(list.filter((g: { validation_status: string }) => g.validation_status === 'invalid').length, 1);
  // disable/report AI content
  assert.equal((await c.req('PATCH', `/api/ai/exercises/${r.data.published[0]}`, { disabled: true, reported: true, note: 'falsch' })).status, 200);
  assert.equal(app.db.get<{ active: number }>('SELECT active FROM exercises WHERE id = ?', r.data.published[0])!.active, 0);
});

test('Generated exercises: format mistakes are fixed, invalid ones repaired once by the AI', async () => {
  mock.queue.push(
    JSON.stringify({
      exercises: [
        // Gap also in the translation in brackets → removed automatically (the translation moves to the hints)
        { type: 'cloze', instruction: 'Fülle die Lücke.', payload: { text: 'Hun snakker til _____. (Sie spricht zu _____.)' }, solution: { blanks: [['meg']] }, hints: [], explanation: 'Objektform: meg', difficulty: 1, error_category: 'pronoun' },
        // only one word → invalid, goes into the repair
        { type: 'error_detection', instruction: 'Finde den Fehler.', payload: { tokens: ['Jeg'] }, solution: { errorIndex: 0, correction: 'Den' }, hints: [], explanation: 'x', difficulty: 1, error_category: 'pronoun' },
      ],
    }),
    JSON.stringify({
      exercises: [
        { type: 'error_detection', instruction: 'Welches Wort ist falsch?', payload: { tokens: ['Hun', 'snakker', 'til', 'jeg'] }, solution: { errorIndex: 3, correction: 'meg' }, hints: [], explanation: 'Nach Präpositionen steht die Objektform: meg.', difficulty: 2, error_category: 'pronoun' },
      ],
    }),
  );
  const before = mock.calls.length;
  const r = await c.post('/api/ai/exercises', { grammarTopicId: 'g-pronomen', count: 2 });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(mock.calls.length - before, 2, 'eine Nachbesserungsrunde');
  assert.match(mock.calls.at(-1)!.messages.at(-1)!.content, /tokens Too small: expected array to have >=2 items/);
  assert.equal(r.data.published.length, 2);
  assert.equal(r.data.rejected.length, 0);
  const cloze = app.db.get<{ payload: string; hints: string }>('SELECT payload, hints FROM exercises WHERE id = ?', r.data.published[0]);
  assert.equal(JSON.parse(cloze!.payload).text, 'Hun snakker til ___.');
  assert.match(cloze!.hints, /Sie spricht zu …/);
});

test('0.16.1: tutor maps the topic to a lesson – locked → hint to the learning path, free → matching exercise', async () => {
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  mock.queue.push(JSON.stringify({ ...ac05Reply, corrections: [], exercise_suggestion: { category: 'other', description: 'Diskutiere über Politik.', lesson_id: 'c1-01' } }));
  const locked = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Ich möchte über Politik diskutieren.' });
  assert.equal(locked.status, 200, JSON.stringify(locked.data));
  assert.equal(locked.data.structured.exercise_suggestion.locked, true);
  assert.equal(locked.data.structured.exercise_suggestion.lesson.id, 'c1-01');
  assert.match(mock.calls.at(-1)!.system, /Lektionsliste/);
  assert.match(mock.calls.at(-1)!.system, /a0-01 – „[^“]+“ \([^)]+\): abgeschlossen/);
  mock.queue.push(JSON.stringify({ ...ac05Reply, corrections: [], exercise_suggestion: { category: 'other', description: 'Antworten auf „Hvordan går det?“', lesson_id: 'a0-02' } }));
  const free = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Ich möchte „Hvordan går det?“ üben.' });
  assert.equal(free.data.structured.exercise_suggestion.locked, false);
  assert.equal(free.data.structured.exercise_suggestion.startLesson, false);
});

test('0.16.1: AI exercise starts a session with exactly the newly created exercises; a locked lesson is rejected', async () => {
  const lockedStart = await c.post('/api/sessions', { minutes: 15, mode: 'grammar', aiGenerate: true, aiTopic: 'Politik', lessonId: 'c1-01', replace: true });
  assert.equal(lockedStart.status, 403);
  mock.queue.push(
    JSON.stringify({
      exercises: [
        { type: 'cloze', instruction: 'Fülle die Lücke.', payload: { text: 'Hvordan ___ det?' }, solution: { blanks: [['går']] }, hints: [], explanation: 'går = geht', difficulty: 1, error_category: 'other' },
        { type: 'multiple_choice', instruction: 'Wähle die passende Antwort.', payload: { question: 'Hvordan går det?', options: ['Bra, takk!', 'Jeg heter Kari.', 'Ha det!'] }, solution: { correctIndex: 0 }, hints: [], explanation: 'Bra, takk = gut, danke', difficulty: 1, error_category: 'other' },
      ],
    }),
  );
  const s = await c.post('/api/sessions', { minutes: 15, mode: 'grammar', aiGenerate: true, aiTopic: 'Antworten auf „Hvordan går det?“', lessonId: 'a0-02', replace: true });
  assert.equal(s.status, 200, JSON.stringify(s.data));
  assert.equal(s.data.steps.length, 2);
  assert.match(mock.calls.at(-1)!.messages.at(-1)!.content, /Erstelle genau 10/);
  assert.match(mock.calls.at(-1)!.messages.at(-1)!.content, /Hvordan går det/);
  // Review: the current step can be fetched, future ones cannot
  assert.equal((await c.get(`/api/sessions/${s.data.id}/steps/0`)).status, 200);
  assert.equal((await c.get(`/api/sessions/${s.data.id}/steps/1`)).status, 404);
  await c.post(`/api/sessions/${s.data.id}/finish`);
});

test('Writing feedback: grades only the own text – no invented model solution in the error journal', async () => {
  const errorsBefore = (await c.get('/api/errors?status=all')).data.length;
  mock.queue.push(
    JSON.stringify({
      corrected_text: 'Jeg heter Kari. Jeg bor i Oslo.',
      changes: [
        { original: 'Bla bla bla', corrected: 'Jeg heter Kari.', explanation: 'Stell dich vor.', category: 'other', kind: 'error' },
        { original: 'Bla bla bla', corrected: 'Jeg bor i Oslo.', explanation: 'Sag, wo du wohnst.', category: 'other', kind: 'error' },
      ],
      overall_feedback: 'Dein Text passt nicht zur Aufgabe. Versuch es mit „Jeg heter …“.',
      off_task: false,
      scores: null,
      uncertainty: null,
    }),
  );
  const r = await c.post('/api/ai/writing', { task: 'Stell dich vor.', text: 'Bla bla bla' });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.off_task, true, 'Umschreiben in neue Sätze = Aufgabe verfehlt');
  assert.equal(r.data.changes.length, 0);
  assert.equal(r.data.corrected_text, 'Bla bla bla');
  assert.equal(r.data.loggedErrors, 0);
  assert.equal((await c.get('/api/errors?status=all')).data.length, errorsBefore);
  assert.match(mock.calls.at(-1)!.system, /Bewerte AUSSCHLIESSLICH den Text des Lernenden/);
});

test('Open translation: AI re-grading accepts a valid variant and marks it as AI grading (UE-02)', async () => {
  const s = (await c.post('/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-01', replace: true })).data;
  let v = (await c.post(`/api/sessions/${s.id}/advance`, { from: 0 })).data;
  // go ahead to the translation exercise a0-01.4 (answers do not matter)
  while (v.current.exercise.id !== 'a0-01.4') {
    v = (await c.post(`/api/sessions/${s.id}/steps/${v.cursor}/reveal`, { requestId: reqId() })).data;
    v = (await c.post(`/api/sessions/${s.id}/advance`, { from: v.cursor })).data;
  }
  v = (await c.post(`/api/sessions/${s.id}/steps/${v.cursor}/answer`, { requestId: reqId(), answer: { text: 'Navnet mitt er Maxim.' } })).data;
  assert.equal(v.current.attempt.result, 'incorrect');
  assert.equal(v.current.attempt.feedback.reviewable, true);
  mock.queue.push(JSON.stringify({ verdict: 'acceptable_variant', confidence: 0.9, corrected: 'Navnet mitt er Maxim.', explanation: 'Korrekte Alternative.', category: null }));
  const r = (await c.post(`/api/attempts/${v.current.attempt.id}/ai-review`)).data;
  assert.equal(r.accepted, true);
  assert.equal(r.attempt.gradedBy, 'ai');
  assert.match(r.attempt.feedback.ai.label, /kann sich irren/);
  const view = (await c.get(`/api/sessions/${s.id}`)).data;
  assert.equal(view.steps[view.cursor].result, 'correct');
});

const norwegianReply = {
  reply: 'Du har jobbet i dag. Du har jobbet er presens perfektum, som brukes om en handling som er fullført.',
  corrections: [{ original: 'Jeg har jobbe i dag', corrected: 'Jeg har jobbet i dag', explanation: 'Feil: jobbe er infinitiv, men her trengs perfektum partisipp.', category: 'verb_past', kind: 'error' }],
  vocabulary_suggestions: [],
  exercise_suggestion: null,
  uncertainty: null,
};

test('Tutor language German: a Norwegian explanation is repaired once', async () => {
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  const before = mock.calls.length;
  mock.queue.push(JSON.stringify(norwegianReply), JSON.stringify(ac05Reply));
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Jeg har jobbe i dag.' });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(mock.calls.length - before, 2, 'genau ein Nachbesserungsversuch');
  assert.match(r.data.reply, /Nach „har“ steht das Partizip/);
  const first = mock.calls[before]!;
  assert.match(first.system, /WICHTIG – Sprache: Schreibe das Feld "reply" und alle "explanation"-Felder auf DEUTSCH/);
  assert.match(String(first.messages.at(-1)!.content), /Antworte auf Deutsch/);
  assert.match(String(mock.calls.at(-1)!.messages.at(-1)!.content), /auf Norwegisch/);
  // The language hint does not end up in the stored history
  const stored = (await c.get(`/api/tutor/conversations/${conv.id}`)).data.messages;
  assert.equal(stored[0].content, 'Jeg har jobbe i dag.');
});

test('Tutor language: a second Norwegian answer is accepted instead of an error (soft check)', async () => {
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  mock.queue.push(JSON.stringify(norwegianReply), JSON.stringify(norwegianReply));
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Jeg har jobbe i dag.' });
  assert.equal(r.status, 200);
  assert.match(r.data.reply, /presens perfektum/);
});

test('Tutor language „practise Norwegian“: Norwegian answer allowed, explanations stay German; setting is saved', async () => {
  const me = (await c.get('/api/me')).data;
  assert.equal(me.settings.tutorLanguage, 'de');
  const put = await c.req('PUT', '/api/settings', { ...me.settings, tutorLanguage: 'no' });
  assert.equal(put.status, 200, JSON.stringify(put.data));
  assert.equal((await c.get('/api/me')).data.settings.tutorLanguage, 'no');
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  const before = mock.calls.length;
  mock.queue.push(JSON.stringify({ ...ac05Reply, reply: 'Hei! Hvordan går det med deg i dag? Jeg er glad for at du øver.' }));
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Hei!' });
  assert.equal(r.status, 200);
  assert.equal(mock.calls.length - before, 1, 'keine Nachbesserung nötig');
  assert.match(mock.calls.at(-1)!.system, /Schreibe das Feld "reply" auf Norwegisch/);
  await c.req('PUT', '/api/settings', { ...me.settings, tutorLanguage: 'de' });
});

test('English interface: tutor explains in English; a German explanation is repaired once', async () => {
  const en = { 'x-ui-lang': 'en' };
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  const before = mock.calls.length;
  mock.queue.push(
    // first attempt in German → the repair demands English
    JSON.stringify(ac05Reply),
    JSON.stringify({
      ...ac05Reply,
      reply: 'Almost! After „har“ you need the past participle: „Jeg har jobbet i dag.“ The participle of „jobbe“ is „jobbet“.',
      corrections: [{ ...ac05Reply.corrections[0], explanation: 'The perfect tense is har + past participle (jobbet), not the infinitive.' }],
      exercise_suggestion: { category: 'verb_past', description: 'Practise the perfect tense with „har“ and the participle.' },
    }),
  );
  const r = await c.req('POST', `/api/tutor/conversations/${conv.id}/messages`, { text: 'Jeg har jobbe i dag.' }, en);
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(mock.calls.length - before, 2, 'eine Nachbesserung');
  const sys = mock.calls.at(-1)!.system;
  assert.match(sys, /Lernende, die Erklärungen auf Englisch lesen/);
  assert.match(sys, /auf ENGLISCH/);
  assert.match(sys, /The learner reads ENGLISH/);
  assert.match(mock.calls.at(-1)!.messages.at(-1)!.content, /"reply" war auf Deutsch. Schreibe "reply" auf ENGLISCH/);
  assert.match(r.data.reply, /past participle/);
  // Dictionary meanings stay German (learning content)
  assert.match(sys, /deutsche Bedeutung fürs Wörterbuch/);
});

test('English interface: role play translates with „In English:“; without the header the account default applies', async () => {
  const conv = (await c.post('/api/tutor/conversations', { scenarioId: 'no:visning' })).data;
  mock.queue.push(
    JSON.stringify({ role_reply: 'Hei og velkommen! Jeg heter Kari. Vil du se stua først?', translation_de: 'Hello and welcome! My name is Kari. Would you like to see the living room first?', help_de: null, corrections: [], vocabulary_suggestions: [], uncertainty: null }),
  );
  const start = await c.req('POST', `/api/tutor/conversations/${conv.id}/start`, {}, { 'x-ui-lang': 'en' });
  assert.equal(start.status, 200, JSON.stringify(start.data));
  assert.match(start.data.reply, /\(In English: Hello and welcome!/);
  assert.match(mock.calls.at(-1)!.system, /englische Übersetzung von role_reply/);

  // Without the header: default language of the account (set to English here)
  const me = (await c.get('/api/me')).data.settings;
  await c.req('PUT', '/api/settings', { ...me, uiLanguage: 'en' });
  mock.queue.push(JSON.stringify({ recommendation: 'Review your due cards first, then start the next lesson.', focus_categories: [], suggested_minutes: 15 }));
  const rec = await c.post('/api/ai/recommendation', {});
  assert.equal(rec.status, 200, JSON.stringify(rec.data));
  assert.match(mock.calls.at(-1)!.system, /Empfehlung auf Englisch/);
  await c.req('PUT', '/api/settings', { ...me, uiLanguage: 'de' });
});

test('AI always addresses the user with the current display name – also after a name change in the same conversation', async () => {
  const profile = { targetLevel: 'B2', goal: '', profession: '', interests: [] as string[] };
  assert.equal((await c.req('PUT', '/api/profile', { ...profile, displayName: 'Ingrid' })).status, 200);
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  mock.queue.push(JSON.stringify({ ...ac05Reply, reply: 'Hallo Ingrid! Schön, dass du da bist. Wie geht es dir heute?', corrections: [], exercise_suggestion: null }));
  await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Hei!' });
  assert.match(mock.calls.at(-1)!.system, /^Die lernende Person heißt „Ingrid“/);
  // Change name: the next request uses the new name right away
  assert.equal((await c.req('PUT', '/api/profile', { ...profile, displayName: 'Knut Olsen' })).status, 200);
  mock.queue.push(JSON.stringify({ ...ac05Reply, reply: 'Hallo Knut! Das ist schön, dass du dich vorstellst. Wie geht es dir?', corrections: [], exercise_suggestion: null }));
  await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Jeg heter Knut nå.' });
  const sys = mock.calls.at(-1)!.system;
  assert.match(sys, /^Die lernende Person heißt „Knut Olsen“/);
  assert.match(sys, /Name: Knut Olsen/);
  assert.doesNotMatch(sys, /heißt „Ingrid“|Name: Ingrid/);
  // also for „Gespräch auswerten“ (review conversation)
  mock.queue.push(JSON.stringify({ summary: 'Du hast freundlich begrüßt und dich vorgestellt.', corrections: [], uncertainty: null }));
  assert.equal((await c.post(`/api/tutor/conversations/${conv.id}/review`, {})).status, 200);
  assert.match(mock.calls.at(-1)!.system, /^Die lernende Person heißt „Knut Olsen“/);
  await c.req('PUT', '/api/profile', { ...profile, displayName: 'KI-Test' });
});

test('UX-05: tutor in the study session knows the exercise, does not reveal the solution before the answer, explains it afterwards', async () => {
  const { loadContent } = await import('../../src/content/index.ts');
  const { solutionDisplay } = await import('../../src/domain/grading.ts');
  const all = new Map([...loadContent().lessons.flatMap((l) => l.exercises), ...loadContent().exercises].map((e) => [e.id, e]));
  let v = (await c.post('/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-01', replace: true })).data;
  while (v.current.kind !== 'exercise') v = (await c.post(`/api/sessions/${v.id}/advance`, { from: v.cursor, durationMs: 1000 })).data;
  const ex = all.get(v.current.exercise.id)!;
  const solution = solutionDisplay(ex as never).find((x) => x.length >= 4) ?? 'unbekannt';
  const reply = (text: string) => JSON.stringify({ reply: text, corrections: [], vocabulary_suggestions: [], exercise_suggestion: null, uncertainty: null });
  // The 1st answer reveals the solution → one repair, then a nudge
  mock.queue.push(reply(`Die richtige Antwort ist „${solution}“.`), reply('Schau dir an, welches Wort zur Situation passt – denk an die Regel aus der Einführung.'));
  const before = mock.calls.length;
  const r = await c.post(`/api/sessions/${v.id}/tutor`, { text: 'Was ist hier richtig?' });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.match(r.data.reply, /Regel/);
  assert.equal(mock.calls.length - before, solution === 'unbekannt' ? 1 : 2, 'eine Nachbesserung wegen verratener Lösung');
  const sys = mock.calls.at(-1)!.system;
  assert.match(sys, /Aktuelle Aufgabe/);
  assert.match(sys, /NOCH NICHT gelöst/);
  assert.doesNotMatch(sys, /Lösung: /);
  const convId = r.data.conversationId;
  assert.equal((await c.get(`/api/tutor/conversations/${convId}`)).data.conversation.title, 'Frage zur Lernsitzung');
  // After revealing the tutor may name the solution – same conversation
  await c.post(`/api/sessions/${v.id}/steps/${v.cursor}/reveal`, { requestId: reqId() });
  mock.queue.push(reply(`Richtig ist „${solution}“, weil das zur Situation passt.`));
  const r2 = await c.post(`/api/sessions/${v.id}/tutor`, { text: 'Warum?', conversationId: convId });
  assert.equal(r2.status, 200, JSON.stringify(r2.data));
  assert.equal(r2.data.conversationId, convId);
  assert.match(mock.calls.at(-1)!.system, /Lösung: /);
  // someone else's session → 404
  assert.equal((await c.post('/api/sessions/gibt-es-nicht/tutor', { text: 'Hallo' })).status, 404);
  await c.post(`/api/sessions/${v.id}/finish`, {});
});

test('NO-03: specialist vocabulary for the job – check suggestions, save the selection under an own topic, job into the profile (0.14.0)', async () => {
  assert.equal((await c.post('/api/vocabulary/profession', {})).status, 400, 'ohne Beruf');
  const terms = [
    { lemma: 'sikringsskap', pos: 'subst', gender: 'n', meaning_de: 'Sicherungskasten', example_no: 'Sikringsskapet står i gangen.', example_de: 'Der Sicherungskasten steht im Flur.' },
    { lemma: 'kabel', pos: 'subst', gender: 'm', meaning_de: 'Kabel', example_no: 'Kabelen er for kort.', example_de: 'Das Kabel ist zu kurz.' },
    { lemma: 'hei', pos: 'interj', gender: null, meaning_de: 'hallo', example_no: null, example_de: null },
    { lemma: 'ugyldig' },
  ];
  mock.queue.push(JSON.stringify({ terms, uncertainty: null }));
  const r = await c.post('/api/vocabulary/profession', { profession: 'Elektriker' });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.terms.length, 3, 'ungültiger Eintrag wird verworfen');
  assert.equal(r.data.terms.find((t: { lemma: string }) => t.lemma === 'hei').known, true);
  assert.match(mock.calls.at(-1)!.system, /Fachwortschatz/);
  assert.match(mock.calls.at(-1)!.messages[0]!.content, /<beruf>Elektriker<\/beruf>/);
  // Nothing saved before the person chooses
  assert.equal((await c.get('/api/vocabulary?scope=mine&q=sikringsskap')).data.items.length, 0);
  const saved = (await c.post('/api/vocabulary/profession/save', { profession: 'Elektriker', terms: r.data.terms.map(({ known: _k, ...t }: { known: boolean }) => t) })).data;
  // „hei“ and „kabel“ (C1 lesson technical language) already exist – they are linked, not created twice
  assert.deepEqual([saved.created, saved.existing, saved.topic], [1, 2, 'Fachwortschatz: Elektriker']);
  const mine = (await c.get(`/api/vocabulary?scope=mine&topic=${encodeURIComponent('Fachwortschatz: Elektriker')}`)).data.items;
  assert.equal(mine.length, 1);
  assert.equal(mine.find((i: { lemma: string }) => i.lemma === 'sikringsskap').examples[0].no, 'Sikringsskapet står i gangen.');
  assert.equal((await c.get('/api/me')).data.profile.profession, 'Elektriker');
  // Afterwards without input: the job from the profile
  mock.queue.push(JSON.stringify({ terms: terms.slice(0, 3), uncertainty: null }));
  assert.equal((await c.post('/api/vocabulary/profession', {})).data.profession, 'Elektriker');
});

test('DID-02: tutor language „automatic by level“ – A0 German, B1 bilingual, from B2 Norwegian; the fixed choice is kept (0.14.0)', async () => {
  const uid = app.db.get<{ id: string }>("SELECT id FROM users WHERE username = 'ki'")!.id;
  const me = (await c.get('/api/me')).data;
  assert.equal((await c.req('PUT', '/api/settings', { ...me.settings, tutorLanguage: 'auto' })).status, 200);
  let s = (await c.get('/api/me')).data.settings;
  assert.equal(s.tutorLanguage, 'auto');
  assert.deepEqual(s.tutorLanguageAuto, { level: 'A0', language: 'de' });
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  const reply = JSON.stringify({ reply: ['Hei! Hvordan går det?', '', 'Auf Deutsch: Hallo! Wie geht es?'].join('\n'), corrections: [], vocabulary_suggestions: [], exercise_suggestion: null, uncertainty: null });
  // All lessons up to and including A2 completed → working level B1 → bilingual
  const now = new Date().toISOString();
  const { loadContent } = await import('../../src/content/index.ts');
  const done = loadContent().lessons.filter((l) => ['A0', 'A1', 'A2'].includes(l.level));
  for (const l of done) app.db.run("INSERT OR REPLACE INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at, placed) VALUES (?, ?, 'completed', 1, ?, ?, 1)", uid, l.id, now, now);
  s = (await c.get('/api/me')).data.settings;
  assert.deepEqual(s.tutorLanguageAuto, { level: 'B1', language: 'mixed' });
  mock.queue.push(reply);
  assert.equal((await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Hei' })).status, 200);
  assert.match(mock.calls.at(-1)!.system, /zuerst deine Antwort auf einfachem Norwegisch/);
  assert.match(mock.calls.at(-1)!.system, /Geschätztes Niveau \(Lernschätzung, kein Zertifikat\): B1/);
  // back to the fixed choice
  await c.req('PUT', '/api/settings', { ...me.settings, tutorLanguage: 'de' });
  s = (await c.get('/api/me')).data.settings;
  assert.equal(s.tutorLanguage, 'de');
  assert.equal(s.tutorLanguageAuto, null);
  app.db.run('DELETE FROM lesson_progress WHERE user_id = ? AND placed = 1', uid);
});

test('TECH-06: budget limit blocks further paid requests; costs as an estimate', async () => {
  const st = (await c.get('/api/ai/status')).data;
  assert.equal(st.costIsEstimate, true);
  assert.ok(st.monthSpentUsd > 0);
  const me = (await c.get('/api/me')).data.settings;
  await c.req('PUT', '/api/settings', { ...me, monthlyBudgetUsd: 0 });
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Hei' });
  assert.equal(r.status, 402);
  assert.equal(r.data.code, 'ai_budget');
});
