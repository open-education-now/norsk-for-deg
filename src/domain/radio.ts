/**
 * Official NRK streaming server (Icecast via DNA CDN). Used by the radio on the start page
 * and allowed in the CSP (`media-src`). Checked on 2026-12-07.
 */
export const RADIO_HOST = 'cdn0-47115-liveicecast0.dna.contentdelivery.net';

/**
 * German course (1.4.1): servers of Deutschlandfunk, Kultur and Nova. They pass every listener on to a changing server of their
 * distributor (d141.rndfnk.com, f121.rndfnk.com, …) – the CSP checks that address too. Checked on 2026-12-18.
 */
export const DLF_HOSTS = ['st01.sslstream.dlf.de', 'st02.sslstream.dlf.de', 'st03.sslstream.dlf.de'];
export const DLF_DISTRIBUTOR = '*.rndfnk.com';

/** Everything the radio may load from – the only external media sources in the CSP (server/http.ts). */
export const RADIO_SOURCES = [RADIO_HOST, ...DLF_HOSTS, DLF_DISTRIBUTOR].map((h) => `https://${h}`);
