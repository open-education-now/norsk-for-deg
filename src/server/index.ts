/** Entry point: load configuration, migrate + seed the database, start the server. */
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import { loadConfig } from './config.ts';
import { createApp } from './app.ts';
import { CA_NAME, ensureCertificates, lanAddresses, watchCertificates, type Certificates } from './certs.ts';
import { autoBackup } from './db/backup.ts';
import { Db } from './db/database.ts';

const config = loadConfig();
const dbFile = path.resolve(config.root, config.DATABASE_PATH);
const database = new Db(dbFile);

// Backup before the migrations: this keeps the state from before an update
let backupInfo = '';
try {
  const r = autoBackup(database, dbFile, config.BACKUP_KEEP);
  backupInfo = r ? `${r.created ? 'heute angelegt' : 'heute schon vorhanden'} – ${r.dir} (behalte ${config.BACKUP_KEEP})` : 'aus (BACKUP_KEEP=0)';
} catch (e) {
  // A failed backup must not prevent the start
  backupInfo = `fehlgeschlagen: ${e instanceof Error ? e.message : String(e)}`;
}

const { handler, db, tts } = createApp({ config, db: database });

/*
 * In the local network additionally https (microphone on phones) – with an own, local certificate – on a SEPARATE port
 * (HTTPS_PORT, default 3443). 0.14.4: previously http and https ran on the same port; phone browsers that try an address
 * encrypted first then failed on the not yet trusted certificate instead of falling back to http –
 * the page was no longer reachable on the phone at all. Port 3000 is therefore plain http again as before 0.14.0.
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
// Public certificate of the local certificate authority to install on the phone (no key)
const withCertDownload = (req: http.IncomingMessage, res: http.ServerResponse): void => {
  if (certs && req.method === 'GET' && req.url === '/zertifikat.crt') {
    res.writeHead(200, { 'Content-Type': 'application/x-x509-ca-cert', 'Content-Disposition': 'attachment; filename="norsk-for-deg-lokal.crt"', 'Cache-Control': 'no-store' });
    res.end(certs.caCert);
    return;
  }
  handler(req, res);
};
const server = http.createServer(withCertDownload);
let secure: https.Server | null = null;
let httpsRunning = false;
if (certs) {
  secure = https.createServer({ key: certs.key, cert: certs.cert }, withCertDownload);
  // Errors of single connections (e.g. the phone does not know the certificate yet) must not stop the server
  secure.on('tlsClientError', () => undefined);
  secure.on('error', (err: NodeJS.ErrnoException) => {
    // https is an extra: if it fails, http keeps running
    process.stderr.write(`  https auf Port ${config.HTTPS_PORT} nicht verfügbar: ${err.code === 'EADDRINUSE' ? 'Port belegt' : err.message} – http läuft weiter.\n`);
  });
  secure.listen(config.HTTPS_PORT, config.HOST, () => {
    httpsRunning = true;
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

server.listen(config.PORT, config.HOST, () => {
  const url = `http://${config.HOST === '0.0.0.0' ? 'localhost' : config.HOST}:${config.PORT}`;
  process.stdout.write(`\n  Norsk for Deg läuft auf ${url}\n`);
  if (config.HOST === '0.0.0.0') {
    // Sharing in the local network: show addresses for phones/other devices
    const lan = lanAddresses().filter((ip) => !ip.startsWith('127.'));
    if (lan.length) process.stdout.write(`  Im lokalen Netz: ${lan.map((ip) => `http://${ip}:${config.PORT}`).join('  ')}\n`);
    if (certs && lan.length) {
      process.stdout.write(`  Mit Mikrofon (https): ${lan.map((ip) => `https://${ip}:${config.HTTPS_PORT}`).join('  ')}\n`);
      process.stdout.write(`  Handy-App (installierbar, offline): ${lan.map((ip) => `https://${ip}:${config.HTTPS_PORT}/app/`).join('  ')}\n`);
      process.stdout.write(`  Einmalig aufs Handy: http://${lan[0]}:${config.PORT}/zertifikat.crt installieren und „${CA_NAME}“ vertrauen (Anleitung: README)\n`);
      if (certs.created) process.stdout.write('  Zertifikat für die aktuellen Adressen neu erstellt (data/certs)\n');
    } else if (lan.length) {
      process.stdout.write(`  Mikrofon nur direkt am PC${httpsInfo ? ` – ${httpsInfo}` : ''}\n`);
    }
  } else if (certs) {
    process.stdout.write(`  https: https://${config.HOST}:${config.HTTPS_PORT}${httpsRunning ? '' : ' (startet …)'}\n`);
  }
  process.stdout.write(`  Datenbank: ${config.DATABASE_PATH}\n`);
  process.stdout.write(`  Sicherung: ${backupInfo}\n`);
  const ai = config.ai;
  const label = ai.provider === 'ollama' ? 'Ollama (lokal, kostenlos)' : ai.provider === 'openai_compatible' ? `lokaler Modellserver ${ai.baseUrl}` : 'Claude API';
  process.stdout.write(`  Sprachausgabe: ${tts.available ? `Piper (lokal) – ${tts.voices.map((v) => v.label).join(', ')}` : 'Stimmen des Browsers'}\n`);
  process.stdout.write(`  KI: ${config.aiConfigured ? `${label} – ${ai.model} / ${ai.modelLight}` : 'nicht konfiguriert – Kernlernen funktioniert ohne KI'}\n\n`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') process.stderr.write(`\n  Port ${config.PORT} ist belegt – läuft Norsk for Deg schon in einem anderen Fenster? Sonst PORT in .env ändern.\n\n`);
  else process.stderr.write(`\n  Server konnte nicht starten: ${err.message}\n\n`);
  process.exit(1);
});

const shutdown = (): void => {
  secure?.close();
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 2000).unref();
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
