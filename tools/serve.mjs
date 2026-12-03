// Lille lokal server til udvikling og tests: node tools/serve.mjs kirken 8080
// Serverer repoet på /spil/, ligesom containeren gør på https://stjaerspillet.dk/spil/:
// spillet på /spil/<spil>/ og det fælles på /spil/shared/.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };

export function serve(game, port = 0) {
  const server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!path.startsWith('/spil/')) { res.writeHead(404).end('404'); return; } // resten (fx /sdk/stjaer.js) er portalens
    path = path.slice('/spil'.length);
    const file = normalize(join(ROOT, path));
    if (!file.startsWith(ROOT + sep)) { res.writeHead(403).end(); return; }
    try {
      if (!path.endsWith('/') && (await stat(file)).isDirectory()) { res.writeHead(302, { Location: `/spil${path}/` }).end(); return; }
      const body = await readFile(path.endsWith('/') ? join(file, 'index.html') : file);
      res.writeHead(200, { 'Content-Type': TYPES[path.endsWith('/') ? '.html' : extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
    } catch { res.writeHead(404).end('404'); }
  });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok({ server, url: `http://127.0.0.1:${server.address().port}/spil/${game}/` })));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await serve(process.argv[2] ?? 'kirken', Number(process.argv[3] ?? 8080));
  console.log(url);
}
