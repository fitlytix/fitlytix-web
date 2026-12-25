// Brings the app's 3D body to the site: packs it for the web, draws the still picture, and works out the muscle facts.
//   node tools/body.ts "<the app's folder>"
// See src/body/README.md.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';
import * as esbuild from 'esbuild';
import sharp from 'sharp';
import { serve } from './serve.ts';

const app = process.argv[2];
if (!app) throw new Error('Say where the app is.');
const anatomy = join(app, 'src/anatomy');
const text = (file: string, name: string): string => {
  const found = readFileSync(join(anatomy, file), 'utf8').match(new RegExp(`${name} = '([^']+)'`));
  if (!found) throw new Error(`${file} has no ${name}`);
  return found[1];
};
mkdirSync('assets/body', { recursive: true });

// ── Packing ─────────────────────────────────────────────────────────────────
// Each number is kept as the step from the one before it, and the same kind of number together. That halves the file.
// src/client/body.ts turns it back.
const STRIDE = 20, bytes = Buffer.from(text('bodyData.js', 'POINTS'), 'base64');
const meta = JSON.parse(readFileSync(join(anatomy, 'bodyMeta.js'), 'utf8').match(/META = (\{.*\});/)?.[1] ?? '') as { points: number; faces: number };
const steps16 = (count: number, at: (i: number) => number): Buffer => {
  const high = Buffer.alloc(count), low = Buffer.alloc(count);
  for (let i = 0, before = 0; i < count; i++) {
    const now = bytes.readUInt16LE(at(i)), by = ((now - before) << 16) >> 16, code = ((by << 1) ^ (by >> 15)) & 65535;
    high[i] = code >> 8; low[i] = code & 255; before = now;
  }
  return Buffer.concat([high, low]);
};
const steps8 = (offset: number): Buffer => {
  const out = Buffer.alloc(meta.points);
  for (let i = 0, before = 0; i < meta.points; i++) { const now = bytes[i * STRIDE + offset]; out[i] = (now - before) & 255; before = now; }
  return out;
};
const faces = meta.points * STRIDE;
const packed = Buffer.concat([
  ...[0, 2, 4, 8, 10].map((o) => steps16(meta.points, (i) => i * STRIDE + o)),
  ...[6, 7, 12, 13, 14, 15, 16, 17, 18, 19].map(steps8),
  steps16(meta.faces * 3, (i) => faces + i * 2),
  bytes.subarray(faces + meta.faces * 6),
]);
writeFileSync('assets/body/body.bin', gzipSync(packed, { level: 9 }));
await sharp(Buffer.from(text('bodyRelief.js', 'RELIEF').split(',')[1], 'base64')).resize(1024).webp({ quality: 80 }).toFile('assets/body/relief.webp');

// ── What each muscle does and what trains it ────────────────────────────────
interface Region { label: string; about: string }
interface Exercise { name: string }
interface Regions { REGIONS: Record<string, Region>; exercisesFor: (all: object[], key: string) => { main: Exercise[]; helps: Exercise[]; closest: Exercise[] }; mainMuscle: (key: string) => string }
const made = await esbuild.build({
  entryPoints: [join(anatomy, 'regions.js')], bundle: true, write: false, format: 'esm',
  plugins: [{ name: 'only-the-list', setup(b) {
    b.onResolve({ filter: /lib\/exercises$/ }, () => ({ path: 'exercises', namespace: 'list' }));
    b.onLoad({ filter: /.*/, namespace: 'list' }, () => ({ contents: readFileSync(join(app, 'src/lib/exercises.js'), 'utf8').match(/export const CATEGORIES = .*?;/s)?.[0] ?? '' }));
  } }],
});
const { REGIONS, exercisesFor, mainMuscle } = (await import(`data:text/javascript;base64,${Buffer.from(made.outputFiles[0].contents).toString('base64')}`)) as Regions;
const library = readFileSync(join(anatomy, '__tests__/library.txt'), 'utf8').trim().split(/\r?\n/).map((line) => {
  const [name, category, main, also] = line.split('|');
  return { name, category, muscles_primary: main.split(',').filter(Boolean), muscles_secondary: also.split(',').filter(Boolean) };
});
const facts = Object.entries(REGIONS).map(([key, { label, about }]) => {
  const { main, helps, closest } = exercisesFor(library, key);
  const list = main.length ? main : [...helps, ...closest];
  return { key, label, latin: mainMuscle(key), about, main: main.length, names: list.slice(0, 4).map((e) => e.name) };
});
writeFileSync('src/muscles.ts', `// Made by tools/body.ts from the app's regions.js and its list of ${library.length} exercises. Not written by hand.
export interface Muscle { key: string; label: string; latin: string; about: string; /** How many exercises train it most. */ main: number; /** The best known of them, or the closest there are. */ names: string[] }
export const LIBRARY = ${library.length};
export const MUSCLES: Muscle[] = [
${facts.map((f) => `  ${JSON.stringify(f).replace(/"(\w+)":/g, ' $1: ').replace(/^\{ /, '{ ').replace(/,\s{1,}(\w+: )/g, ', $1').replace(/'/g, '’').replace(/"/g, "'").replace(/\}$/, ' }')},`).join('\n')}
];
`);

// ── The still picture ───────────────────────────────────────────────────────
// Drawn once on black and once on white. What differs between the two is how much shows through.
const page = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0}#box{position:relative;width:520px;height:720px}</style><div id="box"></div>`;
const script = await esbuild.build({
  stdin: { contents: "import { openBody } from './src/body/player.js'; import { META } from './src/body/meta.js'; window.start = (points, relief, back) => new Promise((ok, no) => { const box = document.getElementById('box'); openBody({ meta: META, points, relief }, { box, colours: { back, accent: [0.891, 0.523, 0.0657], rim: window.rim, shade: [0, 0, 0, 0.75], pale: 0 }, covered: { top: 0, bottom: 0 }, label: '', inPage: true, say: (n, d) => n === 'ready' ? ok() : n === 'fail' ? no(new Error(d)) : 0 }).then((p) => { window.p = p; }); });", resolveDir: '.', loader: 'js' },
  bundle: true, write: false, define: { __DEV__: 'true' }, format: 'iife',
});
const server = await serve('.', 0), port = (server.address() as { port: number }).port, browser = await chromium.launch();
const shots: Buffer[] = [];
for (const back of [[0, 0, 0], [1, 1, 1]]) {
  const tab = await browser.newPage({ viewport: { width: 520, height: 720 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await tab.route('**/still', (r) => r.fulfill({ contentType: 'text/html', body: page }));
  await tab.goto(`http://127.0.0.1:${port}/still`);
  await tab.addScriptTag({ content: `window.rim = [0.52, 0.58, 0.68].map((x, i) => x + ([0.36, 0.33, 0.29][i] - x) * 0.4);${script.outputFiles[0].text}` });
  await tab.evaluate(async ([points, under]) => {
    const w = window as unknown as { start: (p: string, r: string, b: number[]) => Promise<void>; p: { pick: (k: string, s: null, stay: boolean) => void } };
    await w.start(points, '/assets/body/relief.webp', under);
    w.p.pick('chest', null, true);
  }, [text('bodyData.js', 'POINTS'), back] as const);
  await tab.waitForTimeout(1500);
  shots.push(await tab.locator('#box').screenshot({ type: 'png' }));
  await tab.close();
}
await browser.close();
server.close();
const [dark, light] = await Promise.all(shots.map((s) => sharp(s).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
const { width, height } = dark.info, clear = Buffer.alloc(width * height * 4);
for (let i = 0; i < width * height; i++) {
  const through = Math.max(0, Math.min(255, ((light.data[i * 3] - dark.data[i * 3]) + (light.data[i * 3 + 1] - dark.data[i * 3 + 1]) + (light.data[i * 3 + 2] - dark.data[i * 3 + 2])) / 3)), solid = 255 - through;
  for (let c = 0; c < 3; c++) clear[i * 4 + c] = solid ? Math.min(255, Math.round((dark.data[i * 3 + c] * 255) / solid)) : 0;
  clear[i * 4 + 3] = Math.round(solid);
}
const still = sharp(clear, { raw: { width, height, channels: 4 } });
await Promise.all([
  still.clone().avif({ quality: 62, effort: 6 }).toFile('assets/screens/figure.avif'),
  still.clone().resize(640).avif({ quality: 60, effort: 6 }).toFile('assets/screens/figure-480.avif'),
  still.clone().resize(640).webp({ quality: 84 }).toFile('assets/screens/figure.webp'),
]);
console.log(`${meta.points} points, ${facts.length} muscles, ${library.length} exercises.`);
