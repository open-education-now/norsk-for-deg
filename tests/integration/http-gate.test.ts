/** 1.10.0: other devices sign in only over https – what plain http still answers them (src/server/http-gate.ts). */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { fromThisPc, httpsAddress, noticePage, pageLang, plainHttpAllowed, refusePlainHttp } from '../../src/server/http-gate.ts';

const request = (method: string, url: string, remoteAddress: string, localAddress = '192.168.1.20'): http.IncomingMessage =>
  ({ method, url, headers: {}, socket: { remoteAddress, localAddress } }) as unknown as http.IncomingMessage;
const PHONE = '192.168.1.44';

test('This PC is recognised over localhost and over its own network address, other devices are not', () => {
  for (const ip of ['127.0.0.1', '::1', '::ffff:127.0.0.1']) assert.equal(fromThisPc({ remoteAddress: ip, localAddress: ip }), true, ip);
  assert.equal(fromThisPc({ remoteAddress: '192.168.1.20', localAddress: '192.168.1.20' }), true);
  assert.equal(fromThisPc({ remoteAddress: PHONE, localAddress: '192.168.1.20' }), false);
  assert.equal(fromThisPc({}), false, 'closed connection: no address');
});

test('Other devices get nothing over http except the files of the phone app', () => {
  for (const url of ['/', '/lernen', '/api/me', '/api/auth/status', '/app.js', '/application', '//', '/app/../api/me', '/app/%2e%2e/api/me', '/app\\..\\..\\api/me'])
    assert.equal(plainHttpAllowed(request('GET', url, PHONE), false), false, url);
  for (const url of ['/api/auth/login', '/api/auth/register', '/app/']) assert.equal(plainHttpAllowed(request('POST', url, PHONE), false), false, url);
  for (const url of ['/app', '/app/', '/app/app.js', '/app/audio/x.mp3']) assert.equal(plainHttpAllowed(request('GET', url, PHONE), false), true, url);
  // on the PC, or allowed on purpose, everything as before
  assert.equal(plainHttpAllowed(request('POST', '/api/auth/login', '127.0.0.1'), false), true);
  assert.equal(plainHttpAllowed(request('POST', '/api/auth/login', PHONE), true), true);
});

test('The page names the address the device has reached and offers the certificate, in three languages', () => {
  assert.equal(httpsAddress('::ffff:192.168.1.20', 3443), 'https://192.168.1.20:3443/');
  assert.equal(httpsAddress('192.168.1.20', null), null);
  assert.equal(httpsAddress('fe80::1', 3443), null);
  assert.deepEqual(['de-DE,de;q=0.9', 'en-US,en', 'nb-NO,nb', 'nn', 'fr-FR,en;q=0.5', 'fr', undefined].map(pageLang), ['de', 'en', 'no', 'no', 'en', 'de', 'de']);
  for (const lang of ['de', 'en', 'no'] as const) {
    const page = noticePage(lang, 'https://192.168.1.20:3443/');
    assert.match(page, /href="\/zertifikat\.crt"/);
    assert.match(page, /href="https:\/\/192\.168\.1\.20:3443\/"/);
    assert.match(page, /Norsk for Deg lokal/);
    assert.match(page, /SHA-256/);
    // without https: no link that leads nowhere
    assert.doesNotMatch(noticePage(lang, null), /<a /);
  }
});

test('Refused requests: page for the browser, JSON for the app, old unencrypted cookie removed, nothing of the request repeated', async () => {
  const server = http.createServer((req, res) => refusePlainHttp(req, res, 3443));
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try {
    const page = await fetch(`${base}/x"><script>`, { headers: { 'accept-language': 'en' } });
    const html = await page.text();
    assert.equal(page.status, 403);
    assert.match(html, /https:\/\/127\.0\.0\.1:3443\//);
    assert.doesNotMatch(html, /<script/);
    assert.match(page.headers.get('set-cookie') ?? '', /^nsc_session=; .*Max-Age=0$/);
    assert.match(page.headers.get('content-security-policy') ?? '', /script-src 'self'/);
    const api = await fetch(`${base}/api/auth/login`, { method: 'POST', body: JSON.stringify({ username: 'kari', password: 'geheim123' }) });
    assert.equal(api.status, 403);
    const text = await api.text();
    assert.equal((JSON.parse(text) as { code: string }).code, 'https_required');
    assert.doesNotMatch(text, /geheim123|kari/);
  } finally {
    await new Promise<void>((r) => server.close(() => r()));
  }
});
