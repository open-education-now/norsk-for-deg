/**
 * Delivery of the interface files (0.17.1): compression (Brotli/gzip) and ETag/304 – app.js is about 1 MB,
 * over Wi-Fi to the phone every reload used to transfer it completely.
 */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { startTestApp } from '../server-helpers.ts';
import { acceptedEncoding } from '../../src/server/app.ts';
import { parseCookies } from '../../src/server/http.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
let dir = '';
const js = `console.log(${JSON.stringify('Norsk for Deg '.repeat(400))});\n`;

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'norsk-static-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>Norsk</title>');
  fs.writeFileSync(path.join(dir, 'app.js'), js);
  fs.writeFileSync(path.join(dir, 'icon.png'), Buffer.alloc(4000, 7));
  app = await startTestApp({ staticDir: dir });
});
after(async () => {
  await app.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

/** Raw request without automatic decompression (fetch would unpack by itself). */
function get(p: string, headers: Record<string, string> = {}, method = 'GET'): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: Buffer }> {
  return new Promise((resolve, reject) => {
    const req = http.request(`${app.base}${p}`, { method, headers }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('Brotli and gzip: smaller, unpacked identical; without the wish uncompressed', async () => {
  const br = await get('/app.js', { 'accept-encoding': 'gzip, deflate, br' });
  assert.equal(br.status, 200);
  assert.equal(br.headers['content-encoding'], 'br');
  assert.equal(br.headers.vary, 'Accept-Encoding');
  assert.ok(br.body.length < js.length / 4, `${br.body.length} < ${js.length / 4}`);
  assert.equal(zlib.brotliDecompressSync(br.body).toString(), js);

  const gz = await get('/app.js', { 'accept-encoding': 'gzip' });
  assert.equal(gz.headers['content-encoding'], 'gzip');
  assert.equal(zlib.gunzipSync(gz.body).toString(), js);

  const plain = await get('/app.js');
  assert.equal(plain.headers['content-encoding'], undefined);
  assert.equal(plain.body.toString(), js);
  assert.equal(plain.headers['content-length'], String(Buffer.byteLength(js)));
});

test('Images and small files stay uncompressed; HEAD without body', async () => {
  const png = await get('/icon.png', { 'accept-encoding': 'br' });
  assert.equal(png.headers['content-encoding'], undefined);
  assert.equal(png.body.length, 4000);
  const small = await get('/', { 'accept-encoding': 'br' });
  assert.equal(small.headers['content-encoding'], undefined, 'index.html is smaller than 1 KB');
  const head = await get('/app.js', { 'accept-encoding': 'br' }, 'HEAD');
  assert.equal(head.status, 200);
  assert.equal(head.body.length, 0);
});

test('ETag: unchanged → 304 without content, changed → new ETag and content', async () => {
  const first = await get('/app.js', { 'accept-encoding': 'br' });
  const etag = first.headers.etag as string;
  assert.ok(etag);
  const again = await get('/app.js', { 'accept-encoding': 'br', 'if-none-match': etag });
  assert.equal(again.status, 304);
  assert.equal(again.body.length, 0);
  // after an update (new build) the file is different
  fs.writeFileSync(path.join(dir, 'app.js'), `${js}// neu\n`);
  fs.utimesSync(path.join(dir, 'app.js'), new Date(), new Date(Date.now() + 5000));
  const changed = await get('/app.js', { 'accept-encoding': 'br', 'if-none-match': etag });
  assert.equal(changed.status, 200);
  assert.notEqual(changed.headers.etag, etag);
  assert.match(zlib.brotliDecompressSync(changed.body).toString(), /\/\/ neu/);
});

test('Accept-Encoding is read correctly (q=0 means „not wanted“)', () => {
  assert.equal(acceptedEncoding('gzip, deflate, br, zstd'), 'br');
  assert.equal(acceptedEncoding('br;q=0, gzip'), 'gzip');
  assert.equal(acceptedEncoding('gzip;q=0.0'), null);
  assert.equal(acceptedEncoding('identity'), null);
  assert.equal(acceptedEncoding(undefined), null);
});

test('broken addresses and cookies get an answer and do not stop the server (1.5.1)', async () => {
  for (const p of ['/%E0%A4%A', '/api/%E0%A4%A', '/api/lessons/%', '//', '/%00']) {
    const r = await get(p);
    assert.ok(p === '//' ? r.status === 200 : r.status === 400, `${p}: ${r.status}`);
  }
  assert.equal((await get('/', { cookie: 'fremd=100%; x=%zz' })).status, 200);
  assert.equal((await get('/api/me', { cookie: 'nsc_session=%' })).status, 401);
  assert.deepEqual(parseCookies('a=100%; b=%C3%B8; c'), { a: '100%', b: 'ø' });
});
