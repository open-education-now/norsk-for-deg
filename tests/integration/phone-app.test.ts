/** Phone app (0.16.0): served under /app/ and phone addresses in /api/me. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Client, startTestApp } from '../server-helpers.ts';
import { phoneAppInfo } from '../../src/server/routes.ts';
import { loadConfig } from '../../src/server/config.ts';

test('Server serves the phone app under /app/ – own start page, manifest, offline storage', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'norsk-app-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<html>PC-Version</html>');
  fs.mkdirSync(path.join(dir, 'app'));
  fs.writeFileSync(path.join(dir, 'app', 'index.html'), '<html data-app="mobile">Handy-App</html>');
  fs.writeFileSync(path.join(dir, 'app', 'manifest.webmanifest'), '{"name":"Norsk for Deg"}');
  fs.writeFileSync(path.join(dir, 'app', 'sw.js'), '/* sw */');
  const app = await startTestApp({ staticDir: dir });
  try {
    const redirect = await fetch(`${app.base}/app`, { redirect: 'manual' });
    assert.equal(redirect.status, 301);
    assert.equal(redirect.headers.get('location'), '/app/');
    const start = await fetch(`${app.base}/app/`);
    assert.match(await start.text(), /Handy-App/);
    const deep = await fetch(`${app.base}/app/irgendwas`);
    assert.match(await deep.text(), /Handy-App/, 'unbekannte Pfade unter /app/ → App-Startseite');
    const manifest = await fetch(`${app.base}/app/manifest.webmanifest`);
    assert.equal(manifest.headers.get('content-type'), 'application/manifest+json');
    const sw = await fetch(`${app.base}/app/sw.js`);
    assert.match(sw.headers.get('content-type') ?? '', /javascript/);
    // the PC version stays unchanged
    assert.match(await (await fetch(`${app.base}/pfad`)).text(), /PC-Version/);
  } finally {
    await app.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Addresses for the phone: only in network mode, https preferred', async () => {
  const local = phoneAppInfo(loadConfig({ HOST: '127.0.0.1', ANTHROPIC_API_KEY: '' }));
  assert.deepEqual(local.urls, []);
  assert.equal(local.lan, false);
  const lan = phoneAppInfo(loadConfig({ HOST: '0.0.0.0', ANTHROPIC_API_KEY: '' }));
  assert.equal(lan.lan, true);
  for (const u of lan.urls) assert.match(u, /^https:\/\/[\d.]+:3443\/app\/$/);
  const app = await startTestApp();
  try {
    const c = new Client(app.base);
    await c.post('/api/auth/register', { username: 'handy', password: 'geheim123', displayName: 'Handy' });
    const me = (await c.get('/api/me')).data;
    // depending on .env (network mode) with or without addresses – but always consistent with each other
    assert.equal(typeof me.phoneApp.lan, 'boolean');
    assert.equal(me.phoneApp.urls.length > 0, me.phoneApp.lan && me.phoneApp.urls.length > 0);
    for (const u of me.phoneApp.urls) assert.match(u, /\/app\/$/);
  } finally {
    await app.close();
  }
});
