// Turns src/ into the finished site, in the same folders GitHub Pages already serves.
//   npm run build     writes the pages
//   npm run check     says whether the pages match the source, and writes nothing
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import * as esbuild from 'esbuild';
import { EMAILS, email } from '../src/emails.ts';
import { ORIGIN } from '../src/facts.ts';
import { render, type Files, type Page } from '../src/layout.ts';
import { PAGES } from '../src/pages/all.ts';
import { lookStyles } from '../src/wear.ts';

const checking = process.argv.includes('--check');
const out = new Map<string, Buffer>();
const put = (path: string, what: string | Uint8Array): void => { out.set(path, Buffer.from(what)); };
const short = (what: string | Uint8Array): string => createHash('sha256').update(what).digest('hex').slice(0, 10);

// Scripts and styles. Their contents are in the address, so a visitor never gets a new page with an old script.
const scripts = readdirSync('src/client').filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)).filter((f) => PAGES.some((p) => p.scripts?.includes(f) || p.body.includes(`{{${f}.js}}`)) || f === 'site');
const built = await esbuild.build({
  entryPoints: scripts.map((s) => `src/client/${s}.ts`), bundle: true, minify: true, format: 'esm', define: { __DEV__: 'false' }, target: ['es2022', 'safari16.4'], legalComments: 'none', outdir: 'assets', write: false, charset: 'utf8',
});
const css = await esbuild.build({ entryPoints: ['src/styles/site.css'], bundle: true, minify: true, target: ['chrome111', 'safari16.4', 'firefox121'], external: ['/assets/*'], outfile: 'assets/site.css', write: false, charset: 'utf8' });
// The colours come from src/looks.ts, so the styles, the 3D and the pictures can't drift apart.
const colours = await esbuild.transform(lookStyles(), { loader: 'css', minify: true });
const versions = new Map<string, string>();
for (const [name, body] of [...built.outputFiles.map((f) => [f.path.replace(/\\/g, '/').split('/').pop() as string, f.text]), ['site.css', colours.code + css.outputFiles[0].text]]) {
  put(`assets/${name}`, body);
  versions.set(name, `/assets/${name}?v=${short(body)}`);
}
for (const f of readdirSync('src/fonts')) put(`assets/fonts/${f}`, readFileSync(`src/fonts/${f}`));

const files: Files = {
  css: versions.get('site.css') as string,
  script: (name) => versions.get(`${name}.js`) ?? (() => { throw new Error(`No script called ${name}`); })(),
  font: '/assets/fonts/encode-sans.woff2',
  hash: (text) => createHash('sha256').update(text).digest('base64'),
};
const place = (p: Page): string => (p.path.endsWith('.html') ? p.path.slice(1) : `${p.path.slice(1)}index.html`);
/** {{body.js}} and {{assets/some/file}} in a page become the address of that file, with its contents in it. */
const address = (name: string): string => versions.get(name) ?? `/${name}?v=${short(readFileSync(name))}`;
for (const page of PAGES) put(place(page), render(page, files).replace(/\{\{([\w./-]+)\}\}/g, (_, name: string) => address(name)));
for (const e of EMAILS) put(`emails/${e.file}.html`, email(e));

put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.filter((p) => p.weight).sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0)).map((p) => `  <url><loc>${ORIGIN}${p.path}</loc><priority>${p.weight?.toFixed(1)}</priority></url>`).join('\n')}\n</urlset>\n`);

// Every link and photo a page points at has to be there.
const lost: string[] = [];
for (const [path, body] of out) {
  if (!path.endsWith('.html') || path.startsWith('emails/')) continue;
  const html = body.toString(), ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const [, raw] of html.matchAll(/(?:href|src|srcset|imagesrcset)="([^"]+)"/g)) {
    for (const one of raw.split(/,\s+/)) {
      const [address, hash] = one.split(' ')[0].split('#'), url = address.split('?')[0];
      if (/^(https?|mailto|data):/.test(url)) continue;
      if (!url) { if (hash && !ids.has(hash)) lost.push(`${path}: nothing called #${hash}`); continue; }
      const file = url.endsWith('/') ? `${url.slice(1)}index.html` : url.slice(1);
      if (!out.has(file) && !existsSync(file)) lost.push(`${path}: ${url}`);
      else if (hash && !out.get(file)?.toString().includes(` id="${hash}"`)) lost.push(`${path}: ${url} has no #${hash}`);
    }
  }
}
if (lost.length) { console.error(`Broken links:\n  ${[...new Set(lost)].join('\n  ')}`); process.exit(1); }

if (checking) {
  const stale = [...out].filter(([path, body]) => !existsSync(path) || !readFileSync(path).equals(body)).map(([path]) => path);
  if (stale.length) { console.error(`These don’t match the source. Run npm run build.\n  ${stale.join('\n  ')}`); process.exit(1); }
  console.log(`${out.size} files match the source.`);
} else {
  for (const [path, body] of out) { mkdirSync(dirname(join('.', path)), { recursive: true }); writeFileSync(path, body); }
  // Files an earlier build made that nothing asks for any more.
  for (const f of readdirSync('assets')) if (/\.(js|css)$/.test(f) && !out.has(`assets/${f}`)) rmSync(`assets/${f}`);
  console.log(`${PAGES.length} pages, ${out.size} files.`);
}
