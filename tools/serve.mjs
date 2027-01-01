// Development server only. It mounts the app under a subpath, as GitHub Pages does.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const port = Number(process.env.PORT ?? 8080);
const base = '/FiftyFifty/';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (!pathname.startsWith(base)) {
    response.writeHead(302, { location: base }).end();
    return;
  }
  const relative = decodeURIComponent(pathname.slice(base.length)) || 'index.html';
  const file = join(root, relative);
  try {
    if (!file.startsWith(root + sep)) throw new Error('outside root');
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    response.end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(port, () => {
  console.log(`http://localhost:${port}${base}`);
  for (const address of Object.values(networkInterfaces()).flat()) {
    if (address.family === 'IPv4' && !address.internal) console.log(`http://${address.address}:${port}${base}`);
  }
});
