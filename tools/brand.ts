// Draws what stands for Fitlytix outside its own pages: the tab icon, the phone icon, the picture beside a shared link, and the logos in emails.
//   npm run build && node tools/brand.ts
// Emails that are already out point at assets/logo.png and assets/logo-email.png, and logo.png has always been public, so those names have to stay.
// Each of those sits on its own dark tile, so it can be read on white and on black.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { logo, scene, type Scene } from '../src/parts.ts';
import { gym } from '../src/try.ts';
import { serve } from './serve.ts';

const DARK = '#2A241C', GOLD = '#F2BE4A', PAGE = '#F8F6F1', INK = '#1E1A15';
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
  const picture = sharp(await page.screenshot({ omitBackground: true }));
  // Photos as JPEG: every email program can show it, and it stays small. Drawings as PNG.
  await (file.endsWith('.jpg') ? picture.flatten({ background: '#fff' }).jpeg({ quality: 84, mozjpeg: true, chromaSubsampling: '4:4:4' }) : picture.png({ palette: true, quality: 96, compressionLevel: 9 })).toFile(file);
  await page.close();
};
const word = '<b style="font-stretch:125%;font-weight:850;letter-spacing:-.022em;line-height:1">Fitlytix</b>';
const people = (name: Scene): Promise<void> => draw(`assets/mail/${name}.jpg`, 520, 250, 2, `<div class="t">${scene(name)}</div>`, '.t{position:relative;width:520px;height:250px;background:linear-gradient(160deg,#FBEFD7,#F6D88F)}.scene{position:absolute;left:50%;bottom:-2px;width:284px;translate:-50% 0}.scene img{-webkit-mask:none;mask:none}');
mkdirSync('assets/mail', { recursive: true });
await Promise.all([
  draw('logo.png', 512, 512, 2, `<div class="t">${logo(210)}</div>`, `.t{width:512px;height:512px;border-radius:116px;background:${DARK};color:#fff;--bright:${GOLD};display:grid;place-content:center}`),
  draw('assets/logo.png', 240, 180, 2, `<div class="t">${logo(76)}${word}</div>`, `.t{width:240px;height:180px;border-radius:30px;background:${DARK};color:#fff;--bright:${GOLD};display:grid;place-content:center;justify-items:center;gap:18px;font-size:35px}`),
  draw('assets/logo-email.png', 150, 38, 3, `<div class="t">${logo(32)}${word}</div>`, `.t{width:150px;height:38px;background:${DARK};color:#fff;--bright:${GOLD};display:flex;align-items:center;gap:12px;font-size:21.5px}`),
  draw('assets/mail/logo.png', 156, 40, 3, `<div class="t">${logo(32)}${word}</div>`, `.t{width:156px;height:40px;background:${PAGE};color:${INK};--bright:#B47A0C;display:flex;align-items:center;justify-content:center;gap:12px;font-size:22px}`),
  people('hello'), people('help'), people('ready'),
  // What shows beside a link to us in WhatsApp. It is small there, so few words, and big.
  draw('assets/share.jpg', 1200, 630, 1, `<div class="o"><div class="w"><div class="b">${logo(46)}${word}</div><h1>Be the gym<br>nobody<br>quits.</h1><p>One app for<br>your whole gym</p></div>${gym().replace('class="tags" hidden', 'class="tags"')}</div>`,
    `.o{position:relative;width:1200px;height:630px;overflow:hidden;background:${PAGE}}.w{position:absolute;left:60px;top:50px;z-index:2}.b{display:flex;align-items:center;gap:16px;font-size:31px;--bright:#B47A0C}h1{font-size:98px;line-height:.93;margin-top:34px}p{font-size:34px;line-height:1.25;color:var(--text2);margin-top:26px}.gym-say{display:none}.gym-box{position:absolute;right:-22px;bottom:-40px;width:880px;margin:0}.gym-box picture{-webkit-mask:none;mask:none}.tag{scale:1.08}`),
]);
await browser.close();
server.close();
// The old address of that picture. Links people shared before it changed still ask for it.
await sharp('assets/share.jpg').png({ palette: true, quality: 90, compressionLevel: 9 }).toFile('assets/og-image.png');
for (const f of ['favicon.svg', 'favicon.png', 'apple-touch-icon.png', 'logo.png', 'assets/logo.png', 'assets/logo-email.png', 'assets/mail/logo.png', 'assets/mail/hello.jpg', 'assets/mail/help.jpg', 'assets/mail/ready.jpg', 'assets/share.jpg', 'assets/og-image.png']) console.log(f, `${(readFileSync(f).length / 1024).toFixed(0)} KB`);
