// Serves the finished site the way GitHub Pages does: folders open their index.html, anything missing gets 404.html.
//   npm run serve           http://127.0.0.1:4180, talking to a practice Supabase (practice.ts), so nothing you try there is real
//   node tools/serve.ts     the pages exactly as they are published. Their forms reach the real Supabase
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { answer, practise, practiseEmail } from './practice.ts';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json',
};

export const serve = (root: string, port: number, practice = false): Promise<Server> => {
  const base = resolve(root);
  const server = createServer((req, res) => {
    const path = decodeURIComponent((req.url ?? '/').split('?')[0]);
    if (practice && path.startsWith('/practice/')) { void answer(req, res, path); return; }
    let file = resolve(join(base, path));
    if (file !== base && !file.startsWith(base + sep)) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!path.endsWith('/')) { res.writeHead(301, { location: `${path}/` }).end(); return; }
      file = join(file, 'index.html');
    }
    const found = existsSync(file);
    if (!found) file = join(base, '404.html');
    res.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    if (practice && /\.(html|js)$/.test(file)) res.end((path.startsWith('/emails/') ? practiseEmail : practise)(readFileSync(file, 'utf8'), req.headers.host ?? ''));
    else createReadStream(file).pipe(res);
  });
  return new Promise((done) => { server.listen(port, '127.0.0.1', () => done(server)); });
};

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 4180), practice = process.argv.includes('--practice');
  await serve('.', port, practice);
  console.log(`http://127.0.0.1:${port}${practice ? '  Practice: nothing you send leaves this computer.' : ''}`);
}
