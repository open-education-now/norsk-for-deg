/**
 * Low findings of the review of 2026-12-29, lane „client data, privacy, release“: browser rules of the phone app, licence
 * notices in the delivered files, no page address to AI providers, CSV export without formulas, rights of the Pages workflow.
 */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { ServerResponse } from 'node:http';
import { licenceBanner, phoneAppCsp, thirdPartyNotices } from '../../scripts/build-lib.ts';
import { securityHeaders } from '../../src/server/http.ts';
import { AnthropicProvider } from '../../src/ai/provider.ts';
import { emptyData, LocalBackend } from '../../src/client/local/backend.ts';

const root = path.resolve(import.meta.dirname, '../..');
const read = (file: string): string => fs.readFileSync(path.join(root, file), 'utf8');

test('phone app: the meta tag carries the same rules as the PC version sends for /app/', () => {
  const sent = new Map<string, string>();
  securityHeaders({ setHeader: (k: string, v: string) => sent.set(k, v) } as unknown as ServerResponse, true);
  const header = sent.get('Content-Security-Policy')!;
  // browsers ignore frame-ancestors in a meta tag
  assert.equal(phoneAppCsp(), header.replace(" frame-ancestors 'none';", ''));
  assert.match(phoneAppCsp(), /script-src 'self';/);
  assert.match(phoneAppCsp(), /connect-src 'self' https:\/\/api\.anthropic\.com https:\/\/api\.openai\.com https:\/\/generativelanguage\.googleapis\.com https:\/\/api\.mistral\.ai;/);
  assert.doesNotMatch(phoneAppCsp(), /["<>]/, 'fits into an HTML attribute');
  const build = read('scripts/build-lib.ts');
  assert.match(build, /<meta http-equiv="Content-Security-Policy" content="\$\{phoneAppCsp\(\)\}" \/>/);
  assert.equal(build.split('<meta name="referrer" content="no-referrer" />').length - 1, 2, 'phone app and HTML file');
});

test('delivered files name the licence, its notice line and the third-party licences', () => {
  const notice = read('LICENSE.md').split('\n')[0]!.trim();
  assert.match(notice, /^Required Notice: Copyright/);
  assert.ok(licenceBanner().includes(notice));
  assert.match(licenceBanner(), /^\/\*! .*PolyForm Noncommercial 1\.0\.0.* \*\/$/);
  const about = read('src/client/components/settings/BasicSections.tsx');
  const shown = /LICENCE_NOTICE = '([^']+)'/.exec(about)?.[1] ?? '';
  const url = /LICENCE_URL = '([^']+)'/.exec(about)?.[1] ?? '';
  assert.ok(shown && notice.includes(shown), 'the settings show the notice line of LICENSE.md');
  assert.ok(url && notice.includes(url), 'the settings link the address named in LICENSE.md');
  const third = thirdPartyNotices();
  for (const name of ['react', 'react-dom', 'react-icons', 'zod', 'tailwindcss']) assert.match(third, new RegExp(`^${name} \\d`, 'm'));
  assert.match(third, /MIT License/);
});

test('Claude from the browser: no cookies, no page address – the server request stays as it was', async () => {
  const seen: RequestInit[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    seen.push(init ?? {});
    return new Response(JSON.stringify({ content: [{ type: 'text', text: '{}' }], usage: { input_tokens: 1, output_tokens: 1 } }), { status: 200 });
  }) as typeof fetch;
  try {
    const req = { model: 'claude-test', system: 's', messages: [{ role: 'user' as const, content: 'hei' }], maxTokens: 10 };
    await new AnthropicProvider('test-key', 'https://api.anthropic.com', 1000, true).complete(req);
    await new AnthropicProvider('test-key', 'https://api.anthropic.com', 1000).complete(req);
  } finally {
    globalThis.fetch = original;
  }
  assert.deepEqual([seen[0]!.credentials, seen[0]!.referrerPolicy], ['omit', 'no-referrer']);
  assert.deepEqual([seen[1]!.credentials, seen[1]!.referrerPolicy], [undefined, undefined]);
});

test('HTML version: the dictionary export does not hand formulas to a spreadsheet', () => {
  const be = new LocalBackend(emptyData());
  be.handle('POST', '/api/vocabulary', { lemma: 'isbre', pos: 'subst', gender: 'm', meaningDe: '=HYPERLINK("http://example.invalid";"Gletscher")' });
  be.handle('POST', '/api/vocabulary', { lemma: 'brevandring', pos: 'subst', gender: 'm', meaningDe: 'Gletscherwanderung' });
  const csv = String(be.handle('GET', '/api/vocabulary/export.csv', undefined).data);
  assert.ok(csv.includes(`"'=HYPERLINK(""http://example.invalid"";""Gletscher"")"`), csv);
  assert.ok(csv.includes('"brevandring";"subst";"m";"Gletscherwanderung"'), 'ordinary fields stay unchanged');
});

test('Pages workflow: only the deploy job may publish', () => {
  const yml = read('.github/workflows/phone-app-pages.yml').replace(/\r\n/g, '\n');
  const [head, jobs] = yml.split('\njobs:\n') as [string, string];
  assert.match(head, /\npermissions:\n {2}contents: read\n\n/);
  assert.doesNotMatch(head, /pages: write|id-token: write/);
  const [build, deploy] = jobs.split('\n  deploy:\n') as [string, string];
  assert.doesNotMatch(build, /pages: write|id-token: write/);
  assert.match(deploy, /permissions:\n {6}pages: write\n {6}id-token: write\n/);
});
