/**
 * Recordings of the phone app outside Git (0.25.0): public/app-audio and public/app-audio-de are not committed (every new voicing would add
 * ~35 MB to the history for good). Instead the folder is packed and attached to a GitHub release; audio-release.json
 * (committed) says which package belongs to the code. The Pages workflow fetches it before the build.
 *
 *   npx tsx scripts/audio-release.ts pack     # public/app-audio → app-audio.tar.gz + audio-release.json
 *   npx tsx scripts/audio-release.ts upload   # create the release with the package (owner; GitHub sign-in of Git)
 *   npx tsx scripts/audio-release.ts fetch    # download the package of audio-release.json into public/app-audio
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** Recordings of both courses. */
const FOLDERS = ['app-audio', 'app-audio-de'];
const audioDirs = FOLDERS.map((f) => path.join(root, 'public', f));
const pkgFile = path.join(root, 'app-audio.tar.gz');
const infoFile = path.join(root, 'audio-release.json');
const REPO = process.env.AUDIO_REPO ?? 'open-education-now/norsk-for-deg';
const ASSET = 'app-audio.tar.gz';
/** download address of release files (overridable for tests) */
const DOWNLOAD_BASE = process.env.AUDIO_BASE ?? `https://github.com/${REPO}/releases/download`;

interface AudioRelease {
  tag: string;
  asset: string;
  sha256: string;
  files: number;
  bytes: number;
}

const sha256 = (file: string): string => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const tar = (args: string[]): void => {
  execFileSync('tar', args, { cwd: root, stdio: 'inherit' });
};

function pack(): void {
  for (const d of audioDirs) if (!fs.existsSync(path.join(d, 'index.json'))) throw new Error(`${path.relative(root, d)}/index.json fehlt – zuerst npm run vertonen -- de|no.`);
  const files = audioDirs.flatMap((d) => fs.readdirSync(d).filter((f) => f.endsWith('.mp3')));
  // the release tag follows the content: same recordings → same tag
  const manifest = Buffer.concat(audioDirs.map((d) => fs.readFileSync(path.join(d, 'index.json'))));
  const tag = `audio-${crypto.createHash('sha256').update(manifest).digest('hex').slice(0, 12)}`;
  fs.rmSync(pkgFile, { force: true });
  tar(['-czf', ASSET, '--exclude=.release', '-C', 'public', ...FOLDERS]);
  const info: AudioRelease = { tag, asset: ASSET, sha256: sha256(pkgFile), files: files.length, bytes: fs.statSync(pkgFile).size };
  fs.writeFileSync(infoFile, `${JSON.stringify(info, null, 2)}\n`);
  console.log(`Paket ${ASSET} (${(info.bytes / 1048576).toFixed(1)} MB, ${info.files} Aufnahmen), Release ${tag}. Jetzt: npm run audio:hochladen`);
}

/** GitHub token from the Git credential helper (the same sign-in as for git push) – never printed. */
function githubToken(): string {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  const r = spawnSync('git', ['credential', 'fill'], { input: 'protocol=https\nhost=github.com\n\n', encoding: 'utf8' });
  const token = /^password=(.+)$/m.exec(r.stdout ?? '')?.[1]?.trim();
  if (!token) throw new Error('Keine GitHub-Anmeldung gefunden (git credential).');
  return token;
}

async function api(url: string, init: RequestInit & { token: string }): Promise<Response> {
  const { token, ...rest } = init;
  return fetch(url, { ...rest, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(rest.headers ?? {}) } });
}

async function upload(): Promise<void> {
  const info = JSON.parse(fs.readFileSync(infoFile, 'utf8')) as AudioRelease;
  if (!fs.existsSync(pkgFile) || sha256(pkgFile) !== info.sha256) throw new Error('Paket passt nicht zu audio-release.json – zuerst npm run audio:paket.');
  const token = githubToken();
  const existing = await api(`https://api.github.com/repos/${REPO}/releases/tags/${info.tag}`, { token });
  if (existing.ok) {
    console.log(`Release ${info.tag} gibt es schon – nichts zu tun.`);
    return;
  }
  const created = await api(`https://api.github.com/repos/${REPO}/releases`, {
    token,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tag_name: info.tag,
      target_commitish: 'main',
      name: `Aufnahmen ${info.tag}`,
      body: `Aufnahmen der Handy-App (${info.files} MP3-Dateien). Wird beim Bauen automatisch geladen (audio-release.json). Stimmen: siehe docs/VERTONUNG.md.`,
      prerelease: true,
    }),
  });
  if (!created.ok) throw new Error(`Release anlegen fehlgeschlagen: ${created.status} ${await created.text()}`);
  const release = (await created.json()) as { id: number; html_url: string };
  const up = await api(`https://uploads.github.com/repos/${REPO}/releases/${release.id}/assets?name=${ASSET}`, {
    token,
    method: 'POST',
    headers: { 'Content-Type': 'application/gzip' },
    body: fs.readFileSync(pkgFile),
  });
  if (!up.ok) throw new Error(`Hochladen fehlgeschlagen: ${up.status} ${await up.text()}`);
  console.log(`Release angelegt: ${release.html_url}`);
}

async function fetchAudio(): Promise<void> {
  const info = JSON.parse(fs.readFileSync(infoFile, 'utf8')) as AudioRelease;
  const current = path.join(audioDirs[0]!, '.release');
  if (fs.existsSync(current) && fs.readFileSync(current, 'utf8').trim() === info.sha256) {
    console.log(`Aufnahmen ${info.tag} sind schon da.`);
    return;
  }
  const res = await fetch(`${DOWNLOAD_BASE}/${info.tag}/${info.asset}`);
  if (!res.ok) throw new Error(`Aufnahmen nicht gefunden (${res.status}) – Release ${info.tag}.`);
  fs.writeFileSync(pkgFile, Buffer.from(await res.arrayBuffer()));
  if (sha256(pkgFile) !== info.sha256) throw new Error('Prüfsumme der Aufnahmen stimmt nicht – Download abgebrochen.');
  for (const d of audioDirs) fs.rmSync(d, { recursive: true, force: true });
  tar(['-xzf', ASSET, '-C', 'public']);
  fs.writeFileSync(current, info.sha256);
  fs.rmSync(pkgFile, { force: true });
  console.log(`Aufnahmen ${info.tag} geladen (${info.files} Dateien).`);
}

const cmd = process.argv[2];
if (cmd === 'pack') pack();
else if (cmd === 'upload') await upload();
else if (cmd === 'fetch') await fetchAudio();
else console.log('Aufruf: npx tsx scripts/audio-release.ts pack | upload | fetch');
