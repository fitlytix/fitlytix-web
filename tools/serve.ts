// Serves the finished site the way GitHub Pages does: folders open their index.html, anything missing gets 404.html.
//   npm run serve           http://127.0.0.1:4180, talking to a practice Supabase (practice.ts), so nothing you try there is real
//   npm run phone           the same, for a phone on the same Wi-Fi. It prints the address to open there
//   node tools/serve.ts     the pages exactly as they are published. Their forms reach the real Supabase
import { createSocket } from 'node:dgram';
import { createReadStream, existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join, relative, resolve, sep } from 'node:path';
import { answer, practise, practiseEmail } from './practice.ts';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json',
};

export const serve = (root: string, port: number, practice = false, host = '127.0.0.1'): Promise<Server> => {
  const base = realpathSync.native(resolve(root)), config = join(base, '_config.yml');
  const off = existsSync(config) ? [...readFileSync(config, 'utf8').matchAll(/^ *- (.+?)\s*$/gm)].map((m) => m[1]) : [];
  /** Whether GitHub Pages would publish it. The emails can be looked at here as well. Windows knows some files by a second, shorter name, so this asks for the real one. */
  const published = (file: string): boolean => { const at = relative(base, realpathSync.native(file)).split(sep); return !at.some((name) => /^[._]/.test(name)) && (at[0] === 'emails' || !off.includes(at[0])); };
  const server = createServer((req, res) => {
    let path: string;
    try { path = decodeURIComponent((req.url ?? '/').split('?')[0]); } catch { res.writeHead(400).end(); return; }
    if (practice && path.startsWith('/practice/')) { void answer(req, res, path); return; }
    let file = resolve(join(base, path));
    if (file !== base && !file.startsWith(base + sep)) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!path.endsWith('/')) { res.writeHead(301, { location: `${path}/` }).end(); return; }
      file = join(file, 'index.html');
    }
    const found = existsSync(file) && published(file);
    if (!found) file = join(base, '404.html');
    res.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    if (practice && /\.(html|js)$/.test(file)) res.end((path.startsWith('/emails/') ? practiseEmail : practise)(readFileSync(file, 'utf8'), req.headers.host ?? ''));
    else createReadStream(file).pipe(res);
  });
  return new Promise((done) => { server.listen(port, host, () => done(server)); });
};
/** This computer's own address on the Wi-Fi. Nothing is sent: a socket like this one only looks up which way out it would take. */
const onTheWifi = (): Promise<string> => new Promise((done, fail) => {
  const socket = createSocket('udp4').once('error', fail);
  socket.connect(9, '192.0.2.1', () => { done(socket.address().address); socket.close(); });
});

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 4180), phone = process.argv.includes('--phone'), practice = phone || process.argv.includes('--practice');
  const host = phone ? await onTheWifi() : '127.0.0.1';
  await serve('.', port, practice, host);
  console.log(`http://${host}:${port}${practice ? '  Practice: nothing you send leaves this computer.' : ''}${phone ? ' Anyone on this Wi-Fi can open it.' : ''}`);
}
