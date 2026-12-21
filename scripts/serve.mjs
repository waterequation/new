// Local preview of out/: `npm run build && npm start`. Pictures load as originals, because conversion to WebP happens on Vercel.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import path from 'node:path';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const root = path.resolve('out'), port = process.env.PORT ?? 3000;
createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname === '/_vercel/image') return r.writeHead(302, { Location: u.searchParams.get('url') }).end();
  let f = path.join(root, decodeURIComponent(u.pathname)); if (!f.startsWith(root)) return r.writeHead(400).end(); if (f.endsWith(path.sep)) f += 'index.html'; else if (!path.extname(f)) return r.writeHead(308, { Location: u.pathname + '/' + u.search }).end();
  try { const b = await readFile(f); r.writeHead(200, { 'Content-Type': T[path.extname(f)] ?? 'application/octet-stream' }).end(b); } catch { r.writeHead(404, { 'Content-Type': T['.html'] }).end(await readFile(path.join(root, '404.html'))); }
}).listen(port, () => console.log('http://localhost:' + port));
