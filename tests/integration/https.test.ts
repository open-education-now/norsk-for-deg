/**
 * Encrypted connection in the local network (0.14.0): local certificate and http + https.
 * Needs OpenSSL (available on the PC via Git for Windows); without OpenSSL the tests are skipped.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { ensureCertificates, findOpenssl, isPrivateIPv4, leafIsCurrent } from '../../src/server/certs.ts';

const openssl = findOpenssl();

test('Only private addresses go into the certificate', () => {
  assert.ok(isPrivateIPv4('192.168.1.20'));
  assert.ok(isPrivateIPv4('172.20.10.3'), 'iPhone-Hotspot');
  assert.ok(isPrivateIPv4('10.0.0.5'));
  assert.ok(!isPrivateIPv4('8.8.8.8'));
  assert.ok(!isPrivateIPv4('172.32.0.1'));
});

test('Local certificate: certificate authority only for private networks, server certificate for the addresses, renewal on a new address', { skip: !openssl && 'OpenSSL nicht gefunden' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'norsk-certs-'));
  try {
    const r = ensureCertificates(dir, ['127.0.0.1', '192.168.1.20'], openssl);
    assert.ok(!('error' in r), 'error' in r ? r.error : '');
    const ca = new crypto.X509Certificate(r.caCert);
    const leaf = new crypto.X509Certificate(r.cert);
    assert.ok(ca.ca, 'ist Zertifizierungsstelle');
    assert.ok(leaf.verify(ca.publicKey), 'Server-Zertifikat von der lokalen Stelle signiert');
    assert.match(leaf.subjectAltName ?? '', /IP Address:192\.168\.1\.20/);
    assert.ok((new Date(leaf.validTo).getTime() - Date.now()) / 86_400_000 <= 398, 'höchstens 397 Tage (Apple)');
    // name constraints: only private networks and localhost
    const text = execFileSync(openssl!, ['x509', '-in', path.join(dir, 'ca.crt'), '-noout', '-text'], { encoding: 'utf8' });
    assert.match(text, /Name Constraints: critical/);
    assert.match(text, /IP:192\.168\.0\.0\/255\.255\.0\.0/);
    assert.match(text, /DNS:localhost/);
    assert.ok(leafIsCurrent(r.cert.toString(), ['127.0.0.1', '192.168.1.20']));
    assert.ok(!leafIsCurrent(r.cert.toString(), ['127.0.0.1', '172.20.10.3']), 'neue Adresse (Hotspot) → erneuern');
    // Second start without changes: nothing regenerated; new address: only the server certificate is new, the authority stays
    const again = ensureCertificates(dir, ['127.0.0.1', '192.168.1.20'], openssl);
    assert.ok(!('error' in again) && !again.created);
    const moved = ensureCertificates(dir, ['127.0.0.1', '172.20.10.3'], openssl);
    assert.ok(!('error' in moved) && moved.created);
    assert.ok(moved.caCert.equals(r.caCert), 'Handy muss die Stelle nicht neu installieren');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('https server with the local certificate: trusted → connected, not trusted → rejected (separate port since 0.14.4)', { skip: !openssl && 'OpenSSL nicht gefunden' }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'norsk-certs-'));
  const r = ensureCertificates(dir, ['127.0.0.1'], openssl);
  assert.ok(!('error' in r));
  const server = https.createServer({ key: r.key, cert: r.cert }, (_req, res) => res.end('ok https'));
  server.on('tlsClientError', () => undefined);
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const port = (server.address() as AddressInfo).port;
  const get = (opts: object): Promise<string> =>
    new Promise((resolve, reject) => {
      https.get({ host: '127.0.0.1', port, path: '/', ...opts }, (res) => {
        let b = '';
        res.on('data', (d: Buffer) => (b += d.toString()));
        res.on('end', () => resolve(b));
      }).on('error', reject);
    });
  try {
    assert.equal(await get({ ca: r.caCert }), 'ok https', 'vertraut der lokalen Stelle');
    await assert.rejects(get({}), 'ohne installierte Stelle wird die Verbindung abgelehnt');
    assert.equal(await get({ ca: r.caCert }), 'ok https', 'Server läuft nach abgelehntem Handshake weiter');
  } finally {
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
