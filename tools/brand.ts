// Draws what stands for Fitlytix outside its own pages: the tab icon, the phone icon, the picture beside a shared link, and the logos in emails.
//   npm run build && node tools/brand.ts
// Emails point at assets/logo.png (older ones) and assets/logo-email.png, and logo.png has always been public, so those names have to stay.
// Each sits on its own dark tile, so it can be read on white and on black.
import { readFileSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { logo, phone } from '../src/parts.ts';
import { month } from '../src/towers.ts';
import { serve } from './serve.ts';

const DARK = '#2A241C', GOLD = '#F2BE4A';
/** The mark on its tile, as a drawing. The line under it is left out: at 16 pixels it is only a smudge. */
const tile = (size: number, round: number, share: number): string => {
  const width = size * share, height = (width * 446) / 644;
  const bars = logo().replace(/<rect x="100" y="518".*?\/>/, '').replace(/^<svg[^>]*>/, '').replace('</svg>', '').replace(/ class="hot"/g, ` fill="${GOLD}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><title>Fitlytix</title><rect width="${size}" height="${size}" rx="${round}" fill="${DARK}"/><svg x="${(size - width) / 2}" y="${(size - height) / 2}" width="${width}" height="${height}" viewBox="0 0 644 454" fill="#FFF">${bars}</svg></svg>\n`;
};
writeFileSync('favicon.svg', tile(512, 116, 0.74));
await sharp(Buffer.from(tile(512, 116, 0.74))).png({ palette: true }).toFile('favicon.png');
// iPhones round the corners themselves and paint see-through ones black.
await sharp(Buffer.from(tile(180, 0, 0.66))).flatten({ background: DARK }).png({ palette: true }).toFile('apple-touch-icon.png');

const server = await serve('.', 0), browser = await chromium.launch();
const draw = async (file: string, width: number, height: number, scale: number, inside: string, css: string): Promise<void> => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: 'reduce' });
  const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
  await page.route('**/draw', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><link rel="stylesheet" href="/assets/site.css"><style>html{background:none}*{animation:none!important}body{min-height:0;background:none;overflow:hidden}${css}</style>${inside}` }));
  await page.goto(`${at}draw`);
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode(); })); });
  await sharp(await page.screenshot({ omitBackground: true })).png({ palette: true, quality: 96, compressionLevel: 9 }).toFile(file);
  await page.close();
};
const word = '<b style="font-stretch:125%;font-weight:850;letter-spacing:-.022em;line-height:1;color:#fff">Fitlytix</b>';
await Promise.all([
  draw('logo.png', 512, 512, 2, `<div class="t">${logo(210)}</div>`, `.t{width:512px;height:512px;border-radius:116px;background:${DARK};color:#fff;--bright:${GOLD};display:grid;place-content:center}`),
  draw('assets/logo.png', 240, 180, 2, `<div class="t">${logo(76)}${word}</div>`, `.t{width:240px;height:180px;border-radius:30px;background:${DARK};color:#fff;--bright:${GOLD};display:grid;place-content:center;justify-items:center;gap:18px;font-size:35px}`),
  draw('assets/logo-email.png', 150, 38, 3, `<div class="t">${logo(32)}${word}</div>`, `.t{width:150px;height:38px;background:${DARK};color:#fff;--bright:${GOLD};display:flex;align-items:center;gap:12px;font-size:21.5px}`),
  draw('assets/og-image.png', 1200, 630, 1, `<div class="floor hero o"><div class="w"><div class="b">${logo(50)}${word}</div><h1>Every rep<br>on the record.</h1><p>The app your gym runs on.</p></div><div class="ph">${phone('gym', '')}</div>${month()}</div>`,
    `.o{position:relative;width:1200px;height:630px;overflow:hidden}.w{position:absolute;left:72px;top:64px;z-index:2}.b{display:flex;align-items:center;gap:18px;font-size:33px}h1{font-size:88px;margin-top:62px}p{font-size:32px;color:var(--text2);margin-top:20px}.ph{position:absolute;right:84px;top:58px;z-index:2}.ph .phone{width:330px}.month{position:absolute;inset:auto 0 0}.month svg{width:1454px;max-width:none}`),
]);
await browser.close();
server.close();
for (const f of ['favicon.svg', 'favicon.png', 'apple-touch-icon.png', 'logo.png', 'assets/logo.png', 'assets/logo-email.png', 'assets/og-image.png']) console.log(f, `${(readFileSync(f).length / 1024).toFixed(0)} KB`);
