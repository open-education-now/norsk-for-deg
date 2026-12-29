/**
 * Encrypted connection in the local network (0.14.0): browsers only allow the microphone over https.
 * When starting in network mode (HOST=0.0.0.0) an own, local certificate is created:
 *  - a small certificate authority „Norsk for Deg lokal“ (once, data/certs/ca.*) that via name constraints
 *    ONLY applies to private network addresses (10.x, 172.16–31.x, 192.168.x, 127.x) and „localhost“ – even if its
 *    key were lost, no real internet site could be forged with it;
 *  - a server certificate for the PC's current addresses (renewed at start if the address changes
 *    or it expires soon; valid for at most 397 days, as Apple requires). Since 0.16.4 the running server also notices
 *    a network change (Wi-Fi ↔ hotspot) and swaps the certificate without a restart (`watchCertificates`);
 *    earlier addresses stay in the certificate so that switching back needs no new one.
 * Created with OpenSSL (comes with Git for Windows). Without OpenSSL only this PC can use the app (http);
 * other devices are let in over http only with LAN_HTTP=true or HTTPS=off (http-gate.ts).
 * The phone has to install and trust the certificate authority once (instructions in the README).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { networkInterfaces } from 'node:os';
import path from 'node:path';

export const CA_NAME = 'Norsk for Deg lokal';
const LEAF_DAYS = 397;
const RENEW_BEFORE_DAYS = 30;
/** at most this many addresses in the server certificate (current ones first, then earlier ones) */
const MAX_CERT_IPS = 8;

/** Private IPv4 ranges for which the certificate may be valid. */
export function isPrivateIPv4(ip: string): boolean {
  const p = ip.split('.').map(Number);
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  return p[0] === 10 || p[0] === 127 || (p[0] === 172 && p[1]! >= 16 && p[1]! <= 31) || (p[0] === 192 && p[1] === 168);
}

/** Current private addresses of the PC (Wi-Fi, hotspot, LAN) plus 127.0.0.1. */
export function lanAddresses(): string[] {
  const ips = Object.values(networkInterfaces())
    .flat()
    .filter((a): a is NonNullable<typeof a> => !!a && a.family === 'IPv4' && !a.address.startsWith('169.254.'))
    .map((a) => a.address)
    .filter(isPrivateIPv4);
  return [...new Set(['127.0.0.1', ...ips])].sort();
}

/** Finds OpenSSL: environment variable, search path or Git for Windows. */
export function findOpenssl(env: NodeJS.ProcessEnv = process.env): string | null {
  const candidates = [
    env.OPENSSL_PATH,
    'openssl',
    'C:\\Program Files\\Git\\usr\\bin\\openssl.exe',
    'C:\\Program Files\\Git\\ucrt64\\bin\\openssl.exe',
    'C:\\Program Files\\Git\\mingw64\\bin\\openssl.exe',
  ].filter((x): x is string => !!x);
  for (const c of candidates) {
    if (c !== 'openssl' && !fs.existsSync(c)) continue;
    const r = spawnSync(c, ['version'], { windowsHide: true, encoding: 'utf8' });
    if (r.status === 0) return c;
  }
  return null;
}

const CA_CONFIG = `[req]
distinguished_name = dn
prompt = no
[dn]
CN = ${CA_NAME}
[v3_ca]
basicConstraints = critical,CA:TRUE,pathlen:0
keyUsage = critical,keyCertSign,cRLSign
subjectKeyIdentifier = hash
nameConstraints = critical,permitted;IP:10.0.0.0/255.0.0.0,permitted;IP:172.16.0.0/255.240.0.0,permitted;IP:192.168.0.0/255.255.0.0,permitted;IP:127.0.0.0/255.0.0.0,permitted;DNS:localhost
`;

const leafConfig = (ips: string[]): string => `[req]
distinguished_name = dn
prompt = no
[dn]
CN = Norsk for Deg
[v3_leaf]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature,keyEncipherment
extendedKeyUsage = serverAuth
subjectKeyIdentifier = hash
authorityKeyIdentifier = keyid
subjectAltName = DNS:localhost,${ips.map((ip) => `IP:${ip}`).join(',')}
`;

/** IPv4 addresses a certificate is valid for. */
export function certIps(certPem: string): string[] {
  try {
    const san = new crypto.X509Certificate(certPem).subjectAltName ?? '';
    return [...san.matchAll(/IP Address:(\d+\.\d+\.\d+\.\d+)/g)].map((m) => m[1]!);
  } catch {
    return [];
  }
}

/** SHA-256 fingerprint of a certificate as phones show it (AA:BB:…); empty if it cannot be read. */
export function caFingerprint(certPem: string | Buffer): string {
  try {
    return new crypto.X509Certificate(certPem).fingerprint256;
  } catch {
    return '';
  }
}

/** Addresses for a new server certificate: the current ones plus earlier ones from the existing certificate. */
export function wantedIps(current: string[], existingPem: string): string[] {
  const merged = [...new Set([...current, ...certIps(existingPem)])].filter(isPrivateIPv4);
  return merged.slice(0, Math.max(MAX_CERT_IPS, current.length)).sort();
}

/** Checks whether the existing server certificate covers all addresses and is valid long enough. */
export function leafIsCurrent(certPem: string, ips: string[], now = new Date()): boolean {
  try {
    const cert = new crypto.X509Certificate(certPem);
    if (new Date(cert.validTo).getTime() - now.getTime() < RENEW_BEFORE_DAYS * 86_400_000) return false;
    const san = cert.subjectAltName ?? '';
    return ips.every((ip) => san.includes(`IP Address:${ip}`));
  } catch {
    return false;
  }
}

export interface Certificates {
  key: Buffer;
  cert: Buffer;
  caCert: Buffer;
  ips: string[];
  created: boolean;
}

/**
 * Provides the certificate authority and server certificate (creates/renews them when needed).
 * Returns null if OpenSSL is missing or creation fails (then there is no https).
 */
export function ensureCertificates(dir: string, ips: string[], openssl: string | null = findOpenssl()): Certificates | { error: string } {
  if (!openssl) return { error: 'OpenSSL nicht gefunden (kommt mit Git für Windows mit)' };
  fs.mkdirSync(dir, { recursive: true });
  const f = (n: string): string => path.join(dir, n);
  const run = (args: string[]): void => {
    execFileSync(openssl, args, { cwd: dir, windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
  };
  let created = false;
  try {
    if (!fs.existsSync(f('ca.key')) || !fs.existsSync(f('ca.crt'))) {
      fs.writeFileSync(f('ca.cnf'), CA_CONFIG);
      run(['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-sha256', '-days', '3650', '-keyout', 'ca.key', '-out', 'ca.crt', '-config', 'ca.cnf', '-extensions', 'v3_ca']);
      fs.rmSync(f('server.crt'), { force: true });
      created = true;
    }
    const existing = fs.existsSync(f('server.crt')) && fs.existsSync(f('server.key')) ? fs.readFileSync(f('server.crt'), 'utf8') : '';
    if (!existing || !leafIsCurrent(existing, ips)) {
      fs.writeFileSync(f('server.cnf'), leafConfig(wantedIps(ips, existing)));
      run(['req', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'server.key', '-out', 'server.csr', '-config', 'server.cnf']);
      const serial = `0x${crypto.randomBytes(12).toString('hex')}`;
      run(['x509', '-req', '-sha256', '-in', 'server.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-set_serial', serial, '-days', String(LEAF_DAYS), '-out', 'server.crt', '-extfile', 'server.cnf', '-extensions', 'v3_leaf']);
      fs.rmSync(f('server.csr'), { force: true });
      created = true;
    }
    return { key: fs.readFileSync(f('server.key')), cert: fs.readFileSync(f('server.crt')), caCert: fs.readFileSync(f('ca.crt')), ips, created };
  } catch (e) {
    const msg = e instanceof Error && 'stderr' in e ? String((e as { stderr?: Buffer }).stderr ?? '').trim().split('\n').pop() : e instanceof Error ? e.message : String(e);
    return { error: `Zertifikat konnte nicht erzeugt werden: ${msg || 'unbekannter Fehler'}` };
  }
}

/**
 * Watches the PC's addresses while the server runs (0.16.4). If the PC changes the network after the start
 * (e.g. from the Wi-Fi to the iPhone hotspot), the old certificate no longer matches the new address and the phone
 * refuses the connection – the phone app then could not load updates. On a change the certificate is renewed if
 * needed and handed over via `onRenewed` (the https server swaps it without a restart). Returns a stop function.
 */
export function watchCertificates(opts: {
  dir: string;
  onRenewed: (certs: Certificates) => void;
  onError?: (message: string) => void;
  intervalMs?: number;
  addresses?: () => string[];
  openssl?: string | null;
}): () => void {
  const addresses = opts.addresses ?? lanAddresses;
  let last = addresses().join(',');
  const id = setInterval(() => {
    const ips = addresses();
    const key = ips.join(',');
    if (key === last) return;
    last = key;
    const r = opts.openssl === undefined ? ensureCertificates(opts.dir, ips) : ensureCertificates(opts.dir, ips, opts.openssl);
    if ('error' in r) opts.onError?.(r.error);
    else if (r.created) opts.onRenewed(r);
  }, opts.intervalMs ?? 30_000);
  id.unref?.();
  return () => clearInterval(id);
}
