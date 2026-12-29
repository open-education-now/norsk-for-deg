/**
 * Front door of the PC version (1.1.0, started by src/server/main.ts): starts one server per course, listens on PORT (and
 * in the local network additionally https on HTTPS_PORT for the microphone on phones) and passes every request on to the
 * course the browser has chosen. Which course: cookie `vennskap_course` (`no`/`de`), set by the app at its start; without
 * it Norwegian, so that accounts from before 1.1.0 keep working unchanged.
 */
import { fork } from 'node:child_process';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import { loadConfig } from './config.ts';
import { CA_NAME, caFingerprint, ensureCertificates, lanAddresses, watchCertificates, type Certificates } from './certs.ts';
import { keepRunning } from './course-process.ts';
import { parseCookies } from './http.ts';
import { plainHttpAllowed, refusePlainHttp } from './http-gate.ts';

export const COURSE_COOKIE = 'vennskap_course';
type CourseId = 'no' | 'de';
const COURSES: CourseId[] = ['no', 'de'];
const NAMES: Record<CourseId, string> = { no: 'Norsk for Deg', de: 'Deutsch für Dich' };

const config = loadConfig();

/** Course of a request: the cookie of the app, otherwise Norwegian. */
export function courseOf(req: http.IncomingMessage): CourseId {
  return parseCookies(req.headers.cookie)[COURSE_COOKIE] === 'de' ? 'de' : 'no';
}

// ───────────── course servers ─────────────

interface Ready {
  type: 'ready';
  course: CourseId;
  port: number;
  database: string;
  backup: string;
  tts: string;
  accounts: string;
}
const ports = new Map<CourseId, number>();
const running = new Map<CourseId, { stop: () => void }>();

async function startCourse(id: CourseId): Promise<Ready> {
  const course = keepRunning<Ready>({
    // same program (dist/server.mjs or src/server/main.ts with tsx), same Node options
    start: () => fork(process.argv[1]!, [`--kurs=${id}`], { execArgv: process.execArgv, env: { ...process.env, INTERNAL_PORT: '0' }, stdio: ['ignore', 'inherit', 'inherit', 'ipc'] }),
    ready: (m) => ((m as Ready | null)?.type === 'ready' ? (m as Ready) : null),
    onUp: (r, restarted) => {
      ports.set(id, r.port);
      if (restarted) process.stdout.write(`  ${NAMES[id]} läuft wieder.\n`);
    },
    onDown: (code, retry) => {
      ports.delete(id);
      process.stderr.write(`\n  ${NAMES[id]} wurde unerwartet beendet (Code ${code ?? '?'}). ${retry ? 'Der Kurs wird automatisch neu gestartet.' : 'Das ist mehrmals hintereinander passiert – bitte Vennskap neu starten.'}\n`);
    },
  });
  running.set(id, course);
  return course.first.catch((e: Error) => {
    throw new Error(`Kurs ${NAMES[id]} wurde beendet (${e.message}).`);
  });
}

// ───────────── passing requests on ─────────────

function proxy(req: http.IncomingMessage, res: http.ServerResponse, secure: boolean): void {
  const id = courseOf(req);
  const port = ports.get(id);
  if (!port) {
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '2' }).end(`${NAMES[id]} startet gerade – bitte gleich noch einmal laden.`);
    return;
  }
  const headers = { ...req.headers };
  // the course server only sees 127.0.0.1 – the real address is needed for the limit of sign-in attempts
  headers['x-vennskap-client'] = req.socket.remoteAddress ?? '';
  if (secure) headers['x-vennskap-https'] = '1';
  else delete headers['x-vennskap-https'];
  const upstream = http.request({ host: '127.0.0.1', port, method: req.method, path: req.url, headers }, (r) => {
    res.writeHead(r.statusCode ?? 502, r.rawHeaders);
    // the course server ended in the middle of an answer
    r.on('error', () => res.destroy());
    r.pipe(res);
  });
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`${NAMES[id]} antwortet nicht.`);
  });
  req.pipe(upstream);
}

/*
 * In the local network additionally https (microphone on phones) – with an own, local certificate – on a SEPARATE port
 * (HTTPS_PORT, default 3443). 0.14.4: previously http and https ran on the same port; phone browsers that try an address
 * encrypted first then failed on the not yet trusted certificate instead of falling back to http.
 */
const lanMode = config.HOST === '0.0.0.0';
let certs: Certificates | null = null;
let httpsInfo = '';
const certsDir = path.resolve(config.root, config.CERTS_DIR);
if ((lanMode && config.HTTPS === 'auto') || config.HTTPS === 'on') {
  const r = ensureCertificates(certsDir, lanAddresses());
  if ('error' in r) httpsInfo = r.error;
  else certs = r;
}
// 1.10.0: other devices only over https (src/server/http-gate.ts); port of the running https server, null = not available
const lanHttp = config.LAN_HTTP || config.HTTPS === 'off';
let httpsPort: number | null = null;
// Public certificate of the local certificate authority to install on the phone (no key)
const handle =
  (isSecure: boolean) =>
  (req: http.IncomingMessage, res: http.ServerResponse): void => {
    if (certs && req.method === 'GET' && req.url === '/zertifikat.crt') {
      res.writeHead(200, { 'Content-Type': 'application/x-x509-ca-cert', 'Content-Disposition': 'attachment; filename="vennskap-lokal.crt"', 'Cache-Control': 'no-store' });
      res.end(certs.caCert);
      return;
    }
    if (!isSecure && !plainHttpAllowed(req, lanHttp)) {
      refusePlainHttp(req, res, httpsPort);
      return;
    }
    proxy(req, res, isSecure);
  };
const server = http.createServer(handle(false));
let secure: https.Server | null = null;
if (certs) {
  secure = https.createServer({ key: certs.key, cert: certs.cert }, handle(true));
  // Errors of single connections (e.g. the phone does not know the certificate yet) must not stop the server
  secure.on('tlsClientError', () => undefined);
  secure.on('error', (err: NodeJS.ErrnoException) => {
    // if it fails, http keeps running for this PC; other devices see on their page that https is missing
    process.stderr.write(`  https auf Port ${config.HTTPS_PORT} nicht verfügbar: ${err.code === 'EADDRINUSE' ? 'Port belegt' : err.message} – am PC läuft Vennskap weiter${lanHttp ? '' : ', andere Geräte können sich nicht anmelden'}.\n`);
  });
  secure.listen(config.HTTPS_PORT, config.HOST, () => {
    httpsPort = config.HTTPS_PORT;
  });
  // 0.16.4: network change while running (Wi-Fi ↔ hotspot) → matching certificate without a restart
  const secureServer = secure;
  watchCertificates({
    dir: certsDir,
    onRenewed: (renewed) => {
      certs = renewed;
      secureServer.setSecureContext({ key: renewed.key, cert: renewed.cert });
      const lan = renewed.ips.filter((ip) => !ip.startsWith('127.'));
      const apps = lan.map((ip) => `https://${ip}:${config.HTTPS_PORT}/app/`).join('  ') || '(keine Netzwerkadresse)';
      process.stdout.write(`  Netzwerk gewechselt – Zertifikat erneuert. Handy-App: ${apps}\n`);
    },
    onError: (message) => process.stderr.write(`  Netzwerk gewechselt, Zertifikat nicht erneuert: ${message}\n`),
  });
}

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') process.stderr.write(`\n  Port ${config.PORT} ist belegt – läuft Vennskap (oder Norsk for Deg) schon in einem anderen Fenster? Sonst PORT in .env ändern.\n\n`);
  else process.stderr.write(`\n  Server konnte nicht starten: ${err.message}\n\n`);
  stop(1);
});

function stop(code = 0): void {
  for (const c of running.values()) c.stop();
  secure?.close();
  server.close(() => process.exit(code));
  setTimeout(() => process.exit(code), 2500).unref();
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());

try {
  // one after the other: the Norwegian course migrates the database with the shared accounts before the German one uses it
  const ready: Ready[] = [];
  for (const id of COURSES) ready.push(await startCourse(id));
  server.listen(config.PORT, config.HOST, () => {
    const url = `http://${config.HOST === '0.0.0.0' ? 'localhost' : config.HOST}:${config.PORT}`;
    process.stdout.write(`\n  Vennskap – Learn together läuft auf ${url}\n`);
    process.stdout.write('  Kurse: Norsk for Deg (Norwegisch lernen) und Deutsch für Dich (Deutsch lernen) – ein Konto für beide\n');
    if (lanMode) {
      // Sharing in the local network: show addresses for phones/other devices
      const lan = lanAddresses().filter((ip) => !ip.startsWith('127.'));
      if (lan.length && lanHttp) process.stdout.write(`  Im lokalen Netz (unverschlüsselt – Passwörter sind im WLAN mitlesbar): ${lan.map((ip) => `http://${ip}:${config.PORT}`).join('  ')}\n`);
      if (certs && lan.length) {
        process.stdout.write(`  Im lokalen Netz (verschlüsselt, mit Mikrofon): ${lan.map((ip) => `https://${ip}:${config.HTTPS_PORT}`).join('  ')}\n`);
        process.stdout.write(`  Handy-App (installierbar, offline): ${lan.map((ip) => `https://${ip}:${config.HTTPS_PORT}/app/`).join('  ')}\n`);
        process.stdout.write(`  Einmalig aufs Handy: http://${lan[0]}:${config.PORT}/zertifikat.crt installieren und „${CA_NAME}“ vertrauen (Anleitung: README)\n`);
        // the phone loads the certificate over plain http: comparing the fingerprint shows that nobody in the Wi-Fi swapped it
        const print = caFingerprint(certs.caCert);
        if (print) process.stdout.write(`    Fingerabdruck (SHA-256) – vor dem Vertrauen am Handy vergleichen: ${print}\n`);
        if (certs.created) process.stdout.write('  Zertifikat für die aktuellen Adressen neu erstellt (data/certs)\n');
      } else if (lan.length) {
        process.stdout.write(`  ${lanHttp ? 'Mikrofon nur direkt am PC' : 'Andere Geräte können sich nicht anmelden: Die verschlüsselte Verbindung fehlt'}${httpsInfo ? ` – ${httpsInfo}` : ''}\n`);
      }
    } else if (certs) {
      process.stdout.write(`  https: https://${config.HOST}:${config.HTTPS_PORT}\n`);
    }
    for (const r of ready) {
      process.stdout.write(`  ${NAMES[r.course]}: Datenbank ${r.database} · Sicherung ${r.backup}\n`);
      process.stdout.write(`    Sprachausgabe: ${r.tts}\n`);
      if (r.accounts) process.stdout.write(`    Konten: ${r.accounts}\n`);
    }
    const ai = config.ai;
    const label = ai.provider === 'ollama' ? 'Ollama (lokal, kostenlos)' : ai.provider === 'openai_compatible' ? `lokaler Modellserver ${ai.baseUrl}` : 'Claude API';
    process.stdout.write(`  KI: ${config.aiConfigured ? `${label} – ${ai.model} / ${ai.modelLight}` : 'nicht konfiguriert – Kernlernen funktioniert ohne KI'}\n\n`);
  });
} catch (e) {
  process.stderr.write(`\n  ${e instanceof Error ? e.message : String(e)}\n\n`);
  stop(1);
}
