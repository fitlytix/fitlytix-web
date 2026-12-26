// Draws the still picture of the 3D body in every look, with the same code that draws it live.
//   node tools/figure.ts
// Each is drawn once on black and once on white. What differs between the two is how much shows through.
import { statSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { chromium } from '@playwright/test';
import * as esbuild from 'esbuild';
import sharp from 'sharp';
import { LOOKS } from '../src/looks.ts';
import { serve } from './serve.ts';

const W = 520, H = 720;
const script = await esbuild.build({
  stdin: { contents: `import { start } from './src/client/body.ts'; import { bodyColours } from './src/body/looks.ts'; import { LOOKS } from './src/looks.ts';
    window.shoot = async (id, back) => { const look = LOOKS.find((l) => l.id === id), body = await start({ box: document.getElementById('box'), points: '/assets/body/body.bin', relief: '/assets/body/relief.webp', lit: 'chest', look, onTouch() {}, onLost() {} }); body.colours({ ...bodyColours(look), back }); };`, resolveDir: '.', loader: 'ts' },
  bundle: true, write: false, define: { __DEV__: 'true' }, format: 'iife',
});
const server = await serve('.', 0), at = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
const browser = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : [] });
const shoot = async (look: string, back: number[]): Promise<Buffer> => {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await page.route('**/still', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><style>html,body{margin:0}#box{position:relative;width:${W}px;height:${H}px}</style><div id="box"></div>` }));
  await page.goto(`${at}still`);
  await page.addScriptTag({ content: script.outputFiles[0].text });
  await page.evaluate(([id, under]) => (window as unknown as { shoot: (l: string, b: number[]) => Promise<void> }).shoot(id, under), [look, back] as const);
  await page.waitForTimeout(700);
  const picture = await page.locator('#box').screenshot({ type: 'png' });
  await page.close();
  return picture;
};
for (const { id } of LOOKS) {
  const [dark, light] = await Promise.all((await Promise.all([[0, 0, 0], [1, 1, 1]].map((b) => shoot(id, b)))).map((s) => sharp(s).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
  const { width, height } = dark.info, clear = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    let through = 0;
    for (let c = 0; c < 3; c++) through += (light.data[i * 3 + c] - dark.data[i * 3 + c]) / 3;
    const solid = 255 - Math.max(0, Math.min(255, through));
    for (let c = 0; c < 3; c++) clear[i * 4 + c] = solid ? Math.min(255, Math.round((dark.data[i * 3 + c] * 255) / solid)) : 0;
    clear[i * 4 + 3] = Math.round(solid);
  }
  for (const w of [1040, 640]) await sharp(clear, { raw: { width, height, channels: 4 } }).resize(w).avif({ quality: 60, effort: 6 }).toFile(`assets/body/${id}-${w}.avif`);
  console.log(id, `${Math.round(statSync(`assets/body/${id}-1040.avif`).size / 1024)} KB`);
}
await browser.close();
server.close();
