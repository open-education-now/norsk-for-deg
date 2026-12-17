/** Serves the built app locally (dist/public/app) – for looking at it on this PC: `npm run build`, then `npm start`. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg' };

/** Static files of `root`, reachable from this PC only. Port 0 = any free port. */
export function serveApp(root: string, port = 0): Promise<{ url: string; close: () => Promise<void> }> {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
    const file = path.normalize(path.join(root, rel.endsWith('/') ? `${rel}index.html` : rel));
    if (!file.startsWith(path.normalize(root + path.sep)) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const a = server.address();
      resolve({ url: `http://localhost:${typeof a === 'object' && a ? a.port : port}/`, close: () => new Promise((r) => { server.closeAllConnections(); server.close(() => r()); }) });
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const root = path.resolve(import.meta.dirname, '../dist/public/app');
  const { url } = await serveApp(root, Number(process.env.PORT ?? 4600));
  process.stdout.write(`Vennskap – Learn together: ${url}\nBeenden mit Strg+C\n`);
}
