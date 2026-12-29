/**
 * Sign-in in the network only encrypted (1.10.0). Port 3000 is plain http: name, password and sign-in cookie could be read
 * by others in the same Wi-Fi. The front door (front.ts) therefore answers other devices there only with a page that leads
 * to the https address, and with the certificate they need for it. On this PC itself http keeps working – nothing leaves it.
 *
 * Still reachable over http from other devices: the files of the phone app (/app/). It has no sign-in, and somebody who used
 * it under the http address has the learning progress in the browser under exactly this address.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { CA_NAME } from './certs.ts';
import { clearCookie } from './auth.ts';
import { requestUrl, securityHeaders, sendJson } from './http.ts';

const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

/** The request comes from this PC: over localhost, or over the PC's own network address. */
export function fromThisPc(socket: { remoteAddress?: string | undefined; localAddress?: string | undefined }): boolean {
  const remote = socket.remoteAddress ?? '';
  return LOOPBACK.has(remote) || (remote !== '' && remote === socket.localAddress);
}

/** May this request over plain http be passed on to a course? `lanHttp`: allowed on purpose (LAN_HTTP=true or HTTPS=off in .env). */
export function plainHttpAllowed(req: IncomingMessage, lanHttp: boolean): boolean {
  if (lanHttp || fromThisPc(req.socket)) return true;
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  // the resolved path, as the course server sees it: „/app/../api/me“ is not the phone app
  const path = requestUrl(req.url)?.url.pathname ?? '';
  return path === '/app' || path.startsWith('/app/');
}

type PageLang = 'de' | 'en' | 'no';
interface PageText {
  title: string;
  why: string;
  first: string;
  load: string;
  iphone: string;
  android: string;
  compare: string;
  then: string;
  open: string;
  again: string;
  missing: string;
}
const TEXT: Record<PageLang, PageText> = {
  de: {
    title: 'Bitte die verschlüsselte Adresse öffnen',
    why: 'Von anderen Geräten aus läuft die Anmeldung bei Vennskap nur verschlüsselt. So kann niemand im selben WLAN dein Passwort mitlesen.',
    first: 'Einmalig auf diesem Gerät: Zertifikat installieren',
    load: 'Zertifikat laden',
    iphone: 'iPhone/iPad (in Safari öffnen): Einstellungen → „Profil geladen“ → Installieren. Danach Einstellungen → Allgemein → Info → Zertifikatsvertrauenseinstellungen → „{ca}“ einschalten.',
    android: 'Android: in den Einstellungen nach „CA-Zertifikat“ suchen und die geladene Datei installieren.',
    compare: 'Vergleiche vor dem Installieren den Fingerabdruck (SHA-256) mit dem, den Vennskap beim Start am PC im Fenster zeigt.',
    then: 'Danach immer diese Adresse benutzen',
    open: 'Vennskap verschlüsselt öffnen',
    again: 'Du meldest dich dort einmal neu an. Dein Lernfortschritt bleibt erhalten.',
    missing: 'Die verschlüsselte Verbindung ist auf dem PC gerade nicht verfügbar. Der Grund steht dort im Fenster von Vennskap. Direkt am PC funktioniert Vennskap weiter.',
  },
  en: {
    title: 'Please open the encrypted address',
    why: 'From other devices you can only sign in to Vennskap over an encrypted connection. This way nobody in the same Wi-Fi can read your password.',
    first: 'Once on this device: install the certificate',
    load: 'Download certificate',
    iphone: 'iPhone/iPad (open in Safari): Settings → “Profile Downloaded” → Install. Then Settings → General → About → Certificate Trust Settings → switch on “{ca}”.',
    android: 'Android: search the settings for “CA certificate” and install the downloaded file.',
    compare: 'Before installing, compare the fingerprint (SHA-256) with the one Vennskap shows in its window on the PC when it starts.',
    then: 'After that, always use this address',
    open: 'Open Vennskap encrypted',
    again: 'You sign in there once more. Your learning progress is kept.',
    missing: 'The encrypted connection is not available on the PC right now. The reason is shown there in the Vennskap window. On the PC itself Vennskap keeps working.',
  },
  no: {
    title: 'Åpne den krypterte adressen',
    why: 'Fra andre enheter kan du bare logge inn på Vennskap over en kryptert forbindelse. Da kan ingen på samme wifi lese passordet ditt.',
    first: 'Én gang på denne enheten: installer sertifikatet',
    load: 'Last ned sertifikatet',
    iphone: 'iPhone/iPad (åpne i Safari): Innstillinger → «Profil lastet ned» → Installer. Deretter Innstillinger → Generelt → Om → Innstillinger for sertifikatgodkjenning → slå på «{ca}».',
    android: 'Android: søk etter «CA-sertifikat» i innstillingene og installer filen du lastet ned.',
    compare: 'Før du installerer: Sammenlign fingeravtrykket (SHA-256) med det Vennskap viser i vinduet på PC-en ved oppstart.',
    then: 'Bruk alltid denne adressen etterpå',
    open: 'Åpne Vennskap kryptert',
    again: 'Du logger inn der én gang til. Læringsfremgangen din beholdes.',
    missing: 'Den krypterte forbindelsen er ikke tilgjengelig på PC-en akkurat nå. Årsaken står i Vennskap-vinduet der. På selve PC-en virker Vennskap som før.',
  },
};

/** Language of the page from the browser's list; German if none of the three is in it. */
export function pageLang(header: string | undefined): PageLang {
  for (const part of (header ?? '').toLowerCase().split(',')) {
    const lang = part.trim().split(/[-;]/)[0];
    if (lang === 'de' || lang === 'en') return lang;
    if (lang === 'no' || lang === 'nb' || lang === 'nn') return 'no';
  }
  return 'de';
}

/**
 * https address for the device: the PC address it has just reached (from the connection, not from the Host header – nothing a
 * visitor sends gets into the page). null without a running https server.
 */
export function httpsAddress(localAddress: string | undefined, httpsPort: number | null): string | null {
  const ip = (localAddress ?? '').replace(/^::ffff:/, '');
  if (httpsPort === null || !/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return null;
  return `https://${ip}:${httpsPort}/`;
}

export function noticePage(lang: PageLang, address: string | null): string {
  const x = TEXT[lang];
  const steps = address
    ? `<h2>1. ${x.first}</h2><p><a class="b" href="/zertifikat.crt">${x.load}</a></p><p>${x.iphone.replace('{ca}', CA_NAME)}</p><p>${x.android}</p><p>${x.compare}</p>
<h2>2. ${x.then}</h2><p><a class="b" href="${address}">${x.open}</a></p><p><code>${address}</code></p><p>${x.again}</p>`
    : `<p>${x.missing}</p>`;
  return `<!doctype html>
<html lang="${lang === 'no' ? 'nb' : lang}" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${x.title} · Vennskap</title>
<style>:root{color-scheme:light dark}body{margin:0 auto;max-width:36rem;padding:1.5rem;font:1.0625rem/1.55 system-ui,sans-serif;color:#1f2f28;background:#f7f8f5}h1{font-size:1.6rem;line-height:1.25}h2{font-size:1.15rem;margin-top:2rem}.b{display:inline-block;min-height:44px;box-sizing:border-box;padding:.6rem 1.1rem;border-radius:.75rem;background:#24483a;color:#fff;text-decoration:none;font-weight:600}code{overflow-wrap:anywhere}@media(prefers-color-scheme:dark){body{color:#e8eee9;background:#16211c}.b{background:#b9d3c3;color:#16211c}}</style></head>
<body><main><p>Vennskap – Learn together</p><h1>${x.title}</h1><p>${x.why}</p>${steps}</main></body></html>`;
}

/** Answer for everything that is not passed on. */
export function refusePlainHttp(req: IncomingMessage, res: ServerResponse, httpsPort: number | null): void {
  // a body (perhaps with a password) is thrown away unread
  req.resume();
  securityHeaders(res);
  // A sign-in from before this version is not „Secure“: the browser forgets it, so it is not sent unencrypted again.
  // Browsers do not let http touch the Secure cookie of the https address.
  res.setHeader('Set-Cookie', clearCookie(false));
  if (requestUrl(req.url)?.url.pathname.startsWith('/api/')) {
    sendJson(res, 403, { error: 'Von anderen Geräten geht die Anmeldung nur verschlüsselt. Bitte lade die Seite neu – dort steht die richtige Adresse.', code: 'https_required' });
    return;
  }
  res.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(req.method === 'HEAD' ? undefined : noticePage(pageLang(req.headers['accept-language']), httpsAddress(req.socket.localAddress, httpsPort)));
}
