// Draws the still pictures made with the little people: the gym on the front page in every look, small scenes for the
// quieter pages, and faces for the names in our examples.
//   node tools/people.ts && node tools/gym.ts [only,these]
import { mkdirSync, statSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { chromium } from '@playwright/test';
import * as esbuild from 'esbuild';
import sharp from 'sharp';
import { LOOKS } from '../src/looks.ts';
import { serve } from './serve.ts';

const only = process.argv[2]?.split(','), wanted = (name: string): boolean => !only || only.includes(name);
const SCENES = ['hello', 'ready', 'help', 'away', 'lost'], FACES = ['sanjay', 'meera', 'divya', 'rohan', 'gautam', 'harish', 'ishita', 'megha', 'sameer', 'karthik', 'arjun'];
const script = await esbuild.build({ entryPoints: ['tools/pictures/studio.ts'], bundle: true, write: false, format: 'iife' });
const server = await serve('.', 0), at = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
// The real graphics card where there is one: the software one takes many times as long.
const browser = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : [] });
async function shoot(look: string, what: string, width: number, height: number, scale: number): Promise<Buffer> {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.route('**/studio', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><style>body{margin:0;background:none}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas>' }));
  await page.goto(`${at}studio`);
  await page.addScriptTag({ content: script.outputFiles[0].text });
  await page.evaluate(([l, w]) => window.shoot(l, w), [look, what] as const);
  const picture = await page.screenshot({ omitBackground: true });
  await page.close();
  return picture;
}
const write = async (picture: Buffer, file: string, widths: number[], quality: number): Promise<void> => {
  for (const w of widths) await sharp(picture).resize(w).avif({ quality, effort: 7, chromaSubsampling: '4:4:4' }).toFile(`${file}-${w}.avif`);
  console.log(file, widths.map((w) => `${w}: ${Math.round(statSync(`${file}-${w}.avif`).size / 1024)} KB`).join(', '));
};
mkdirSync('assets/people', { recursive: true });
for (const { id } of LOOKS) {
  mkdirSync(`assets/gym/${id}`, { recursive: true });
  if (wanted('wide')) await write(await shoot(id, 'wide', 1000, 700, 2), `assets/gym/${id}/wide`, [1000, 2000], 58);
  if (wanted('tall')) await write(await shoot(id, 'tall', 400, 440, 3), `assets/gym/${id}/tall`, [800, 1200], 56);
  if (wanted('faces')) await write(await shoot(id, 'kavitha', 112, 112, 2), `assets/people/kavitha-${id}`, [168], 66);
  for (const s of SCENES) if (wanted(s)) await write(await shoot(id, s, 360, 320, 2), `assets/gym/${id}/${s}`, [720], 60);
}
for (const f of FACES) if (wanted('faces')) await write(await shoot('gold', f, 112, 112, 2), `assets/people/${f}`, [168], 66);
await browser.close();
server.close();
