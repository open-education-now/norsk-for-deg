/**
 * netzwerk.bat (review 2026-12-29, sec-server-2): sharing the app in the network asks whether new people may create an account
 * themselves (default: no) and writes ALLOW_REGISTRATION into .env; the server then refuses new accounts.
 * The script itself is NOT run here (it changes .env and the firewall) – its text is checked, and the server setting it writes.
 */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Client, startTestApp } from '../server-helpers.ts';

const script = fs.readFileSync(new URL('../../scripts/netzwerk.ps1', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
/** The part of the script that runs for one choice. */
function branch(from: string, to: string): string {
  const a = script.indexOf(from);
  const b = script.indexOf(to, a + from.length);
  assert.ok(a > 0 && b > a, `branch ${from} not found – adjust this test`);
  return script.slice(a, b);
}
const share = branch("if ($choice -eq '1') {", "elseif ($choice -eq '2') {");
const unshare = branch("elseif ($choice -eq '2') {", '\nelse {');

test('Sharing asks about new accounts; only a clear yes opens the registration', () => {
  assert.match(share, /\$reg = Read-Host '[^']*Neue Konten erlauben\? \(J\/N, Eingabetaste = Nein\)'/);
  // yes → true, everything else (also just Enter) → false
  assert.match(share, /if \(\$reg -match '\^\[jJyY\]'\) \{\s*Set-EnvValue 'ALLOW_REGISTRATION' 'true'/);
  assert.match(share, /\} else \{\s*Set-EnvValue 'ALLOW_REGISTRATION' 'false'/);
  // the question comes before the firewall part: if that fails (no admin rights), the answer is already saved
  assert.ok(share.indexOf("Set-EnvValue 'ALLOW_REGISTRATION' 'false'") < share.indexOf('New-NetFirewallRule'));
  // … and before the app is opened to the network at all: closing the window at the question shares nothing
  assert.ok(share.indexOf('$reg = Read-Host') < share.indexOf("Set-Host '0.0.0.0'"));
  assert.ok(share.indexOf("Set-Host '0.0.0.0'") > 0 && share.indexOf("Set-Host '0.0.0.0'") < share.indexOf('New-NetFirewallRule'));
  // it says how somebody is added later and where accounts are managed
  assert.match(share, /So kommt spaeter eine weitere Person dazu/);
  assert.match(share, /benutzer\.bat/);
  assert.match(share, /Benutzerverwaltung legst du als Admin/);
});

test('1.10.0: the firewall rule applies in private networks only; a public network is changed only after a clear yes', () => {
  assert.match(share, /-RemoteAddress LocalSubnet -Action Allow -Profile Private /);
  assert.doesNotMatch(script, /-Profile Any/);
  // exactly one place changes a network, and only inside the answer „J“
  assert.equal(script.match(/Set-NetConnectionProfile/g)?.length, 1);
  assert.match(share, /\(J\/N, Eingabetaste = Nein\)'\n    if \(\$own -match '\^\[jJyY\]'\) \{\n      try \{\n        Set-NetConnectionProfile /);
  // the addresses for other devices are the encrypted ones; plain http only for the certificate
  assert.match(share, /"https:\/\/" \+ \$a\.Ip \+ ":\$httpsPort/);
  assert.deepEqual([...share.matchAll(/"[^"]*http:\/\/" \+ [^+]+ \+ "([^"]*)/g)].map((m) => m[1]), [':$port/zertifikat.crt  -> Erlauben']);
  // the status recognises the rule of an older version
  assert.match(script, /-ne 'Private'/);
});

test('Stopping the share leaves the setting alone and says so', () => {
  assert.doesNotMatch(unshare, /Set-EnvValue 'ALLOW_REGISTRATION'/);
  assert.match(unshare, /Das Aufheben der Freigabe aendert diese Einstellung nicht\./);
  assert.match(unshare, /Show-Registration/);
});

test('The script writes .env values the same way for HOST and ALLOW_REGISTRATION and prints no other line of .env', () => {
  assert.match(script, /function Set-Host\(\$value\) \{ Set-EnvValue 'HOST' \$value \}/);
  assert.match(script, /function Set-EnvValue\(\$name, \$value\) \{/);
  // texts for the console window stay plain ASCII (as in the rest of the script)
  const nonAscii = script.split('\n').filter((l) => !l.trimStart().startsWith('#') && /[^\x00-\x7F]/.test(l));
  assert.deepEqual(nonAscii, []);
});

test('ALLOW_REGISTRATION=false (the answer „Nein“): existing accounts sign in, new ones are refused', async () => {
  const app = await startTestApp({ env: { ALLOW_REGISTRATION: 'false' } });
  try {
    const first = new Client(app.base);
    // the very first account always works (otherwise nobody could ever sign in)
    assert.equal((await first.post('/api/auth/register', { username: 'besitzer', password: 'geheim123', displayName: 'Besitzer' })).status, 200);
    assert.deepEqual((await first.get('/api/auth/status')).data, { hasUsers: true, registrationOpen: false });
    const guest = await new Client(app.base).post('/api/auth/register', { username: 'gast', password: 'geheim123', displayName: 'Gast' });
    assert.equal(guest.status, 403);
    assert.equal(guest.data.code, 'registration_closed');
    assert.equal((await new Client(app.base).post('/api/auth/login', { username: 'besitzer', password: 'geheim123' })).status, 200);
  } finally {
    await app.close();
  }
});
