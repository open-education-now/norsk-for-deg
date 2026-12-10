/**
 * Model comparison (0.15.0): starts the real app with an in-memory database per model and sends the same
 * tasks through the normal HTTP interface (tutor, writing, explain word, recommendation, role play,
 * conversation review, English explanation). Measured: success (HTTP 200), duration, informal address, explanation language.
 * The answers are included in full in the report so that you can judge the quality yourself.
 *
 *   npx tsx scripts/modellvergleich.ts gemma3:12b gemma4:12b  [--runs 2] [--out docs/modellvergleich.md]
 *
 * Needs a running Ollama (http://127.0.0.1:11434). No user data is used.
 */
import { writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { loadConfig } from '../src/server/config.ts';
import { createApp, createProvider } from '../src/server/app.ts';
import { Db } from '../src/server/db/database.ts';
import { formalAddress } from '../src/server/ai/features.ts';
import { detectLanguage, mixedLanguageQuote } from '../src/domain/language.ts';

const args = process.argv.slice(2);
const flag = (name: string, def: string): string => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args.splice(i, 2)[1]! : def;
};
const runs = Number(flag('--runs', '2'));
const out = flag('--out', 'docs/modellvergleich.md');
const models = args.length ? args : ['gemma3:12b', 'gemma4:12b'];

class Client {
  cookie = '';
  constructor(readonly base: string, readonly lang: 'de' | 'en' = 'de') {}
  async req(method: string, path: string, body?: unknown, lang = this.lang): Promise<{ status: number; data: any; ms: number }> {
    const t0 = performance.now();
    const res = await fetch(this.base + path, {
      method,
      headers: { 'content-type': 'application/json', 'x-requested-with': 'norsk-app', 'x-ui-lang': lang, ...(this.cookie ? { cookie: this.cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const set = res.headers.get('set-cookie');
    if (set) this.cookie = set.split(';')[0] ?? '';
    const text = await res.text();
    let data: any = text;
    try {
      data = JSON.parse(text);
    } catch {
      /* text */
    }
    return { status: res.status, data, ms: performance.now() - t0 };
  }
}

interface TaskResult {
  task: string;
  model: string;
  run: number;
  ok: boolean;
  ms: number;
  checks: string[];
  answer: string;
}

/** collect all strings of an answer (for the informal-address/language check) */
function strings(v: unknown, acc: string[] = []): string[] {
  if (typeof v === 'string') acc.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, acc));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, acc));
  return acc;
}

async function runModel(model: string): Promise<TaskResult[]> {
  const config = loadConfig({
    DATABASE_PATH: ':memory:',
    ANTHROPIC_API_KEY: '',
    AI_PROVIDER: 'ollama',
    AI_MODEL: model,
    AI_MODEL_LIGHT: model,
    AI_TIMEOUT_MS: '240000',
    AI_RATE_LIMIT_PER_MINUTE: '100',
  });
  const db = new Db(':memory:');
  const app = createApp({ config, db, aiProvider: createProvider(config), staticDir: '/nonexistent' });
  await new Promise<void>((r) => app.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${(app.server.address() as AddressInfo).port}`;
  const c = new Client(base);
  await c.req('POST', '/api/auth/register', { username: 'vergleich', password: 'vergleich-123', displayName: 'Mia' });
  await c.req('POST', '/api/onboarding', { displayName: 'Mia', targetLevel: 'B1', goal: 'Arbeit in Norwegen', profession: 'Pflegekraft', interests: ['Natur'], dailyGoalMinutes: 15 });

  // Placement test counts as done – otherwise the tutor deliberately sets no exercises (0.15.4)
  const uid = db.get<{ id: string }>("SELECT id FROM users WHERE username = 'vergleich'")!.id;
  db.run("INSERT INTO placement_tests (id, user_id, status, state, result_level, created_at, updated_at) VALUES ('pt-v', ?, 'applied', '{}', 'A1', '2026-12-09', '2026-12-09')", uid);
  const results: TaskResult[] = [];
  const speaking = await c.req('GET', '/api/speaking');
  const firstScenario: string | undefined = speaking.data?.scenarios?.[0]?.id;
  const scenarioId = firstScenario ? `sp:${firstScenario}` : undefined;

  const tasks: { name: string; run: () => Promise<{ status: number; data: any; ms: number }>; check?: (d: any) => string[] }[] = [
    {
      name: 'Tutor: Fehler korrigieren (Deutsch)',
      run: async () => {
        const conv = await c.req('POST', '/api/tutor/conversations', { mode: 'free' });
        return c.req('POST', `/api/tutor/conversations/${conv.data.id}/messages`, { text: 'Hei! I går jeg gikk til butikken og kjøpte en melk. Jeg liker ikke å jobbe på søndag.' });
      },
      check: (d) => {
        const corr = strings(d?.corrections ?? d?.message?.corrections ?? d).join(' ');
        return [/gikk jeg/i.test(corr) ? 'V2-Fehler („I går gikk jeg“) erkannt' : 'V2-Fehler NICHT erkannt'];
      },
    },
    {
      // User case from 2026-12-09 (language mix in the exercise)
      name: 'Tutor: Fachwörter + Arbeitssituation',
      run: async () => {
        const conv = await c.req('POST', '/api/tutor/conversations', { mode: 'free' });
        return c.req('POST', `/api/tutor/conversations/${conv.data.id}/messages`, { text: 'Ich arbeite in der Elektrotechnik und möchte in Norwegen in meinem Beruf arbeiten. Mein Niveau ist etwa A0. Bitte gib mir 5 wichtige norwegische Fachwörter (mit Artikel, Bedeutung auf Deutsch und je einem Beispielsatz) und stelle mir danach eine kurze, typische Arbeitssituation als Übung.' });
      },
      check: (d) => {
        const reply = String(d?.reply ?? '');
        const mixed = mixedLanguageQuote(reply);
        return [mixed ? `Sprachmix: „${mixed.slice(0, 60)}“` : 'kein Sprachmix', /\b(en|ei|et) [a-zæøå]+/i.test(reply) ? 'Artikel vorhanden' : 'keine Artikel'];
      },
    },
    {
      name: 'Tutor: Erklärung auf Englisch',
      run: async () => {
        const conv = await c.req('POST', '/api/tutor/conversations', { mode: 'free' });
        return c.req('POST', `/api/tutor/conversations/${conv.data.id}/messages`, { text: 'Hva er forskjellen på "en" og "ei"? Jeg har en bok og ei jente.' }, 'en');
      },
      check: (d) => {
        const all = strings(d).filter((s) => s.length > 40);
        return [all.some((s) => detectLanguage(s) === 'en') ? 'Englische Erklärung vorhanden' : 'KEINE englische Erklärung'];
      },
    },
    {
      name: 'Schreiben: Feedback zu eigenem Text',
      run: () => c.req('POST', '/api/ai/writing', { task: 'Skriv om helgen din.', text: 'I helgen jeg var på hytta med familien min. Vi gikk tur i skogen og det var veldig kaldt. På søndag vi spiste vafler og spilte kort.' }),
      check: (d) => [Array.isArray(d?.changes) && d.changes.length >= 2 ? `${d.changes.length} Korrekturen` : 'zu wenige Korrekturen'],
    },
    {
      name: 'Wort erklären (Lesen)',
      run: () => c.req('POST', '/api/reading/explain', { word: 'koselig', sentence: 'Det var veldig koselig å sitte ved peisen.' }),
    },
    {
      name: 'Lernempfehlung',
      run: () => c.req('POST', '/api/ai/recommendation', {}),
    },
    ...(scenarioId
      ? [
          {
            name: 'Rollenspiel: Start + eine Antwort',
            run: async () => {
              const conv = await c.req('POST', '/api/tutor/conversations', { scenarioId });
              await c.req('POST', `/api/tutor/conversations/${conv.data.id}/start`, {});
              return c.req('POST', `/api/tutor/conversations/${conv.data.id}/messages`, { text: 'Hei, jeg vil ha en kaffe og en kanelbolle, takk.' });
            },
          },
        ]
      : []),
  ];

  for (let run = 1; run <= runs; run++) {
    for (const t of tasks) {
      let r: { status: number; data: any; ms: number };
      try {
        r = await t.run();
      } catch (e) {
        r = { status: 0, data: String(e), ms: 0 };
      }
      const ok = r.status === 200;
      const checks: string[] = [];
      if (ok) {
        const du = formalAddress(strings(r.data));
        checks.push(du ? `Sie-Form: ${du}` : 'Du-Form ok');
        if (t.check) checks.push(...t.check(r.data));
      } else checks.push(`Fehler ${r.status}: ${typeof r.data === 'object' ? r.data?.error : String(r.data).slice(0, 200)}`);
      results.push({ task: t.name, model, run, ok, ms: Math.round(r.ms), checks, answer: JSON.stringify(r.data, null, 1).slice(0, 2500) });
      console.log(`${model} #${run} ${t.name}: ${ok ? 'ok' : 'FEHLER'} ${(r.ms / 1000).toFixed(1)} s – ${checks.join('; ')}`);
    }
  }
  await new Promise<void>((r) => app.server.close(() => r()));
  return results;
}

const all: TaskResult[] = [];
for (const m of models) all.push(...(await runModel(m)));

const lines: string[] = [`# Model comparison (${new Date().toISOString().slice(0, 10)})`, '', `Models: ${models.join(', ')} · runs per task: ${runs}`, '', '| Task | ' + models.join(' | ') + ' |', '|---|' + models.map(() => '---|').join('')];
for (const task of [...new Set(all.map((r) => r.task))]) {
  const cells = models.map((m) => {
    const rs = all.filter((r) => r.task === task && r.model === m);
    const ok = rs.filter((r) => r.ok);
    const avg = ok.length ? (ok.reduce((a, r) => a + r.ms, 0) / ok.length / 1000).toFixed(1) : '–';
    return `${ok.length}/${rs.length} ok, Ø ${avg} s`;
  });
  lines.push(`| ${task} | ${cells.join(' | ')} |`);
}
lines.push('', '## Individual results', '');
for (const r of all) {
  lines.push(`### ${r.model} · ${r.task} · run ${r.run} (${(r.ms / 1000).toFixed(1)} s)`, '', `Checks: ${r.checks.join('; ')}`, '', '```json', r.answer, '```', '');
}
writeFileSync(out, lines.join('\n'), 'utf8');
console.log(`Bericht: ${out}`);
