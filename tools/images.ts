// Turns photos of the app into the files the site serves: AVIF for almost everyone, WebP for the rest.
//   node tools/images.ts <folder of PNGs>
// The photos are taken from the app at 390 x 844, twice the size, signed in to the demo gym. Never a real gym.
import { mkdirSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import sharp from 'sharp';

const from = process.argv[2];
if (!from) throw new Error('Say which folder the photos are in.');
const to = 'assets/screens';
mkdirSync(to, { recursive: true });

await Promise.all(
  readdirSync(from)
    .filter((f) => f.endsWith('.png'))
    .map(async (file) => {
      const name = basename(file, '.png').replace(/^g-/, '');
      const photo = sharp(join(from, file)).removeAlpha();
      await photo.clone().resize(780).avif({ quality: 60, effort: 5, chromaSubsampling: '4:4:4' }).toFile(`${to}/${name}.avif`);
      await photo.clone().resize(480).avif({ quality: 58, effort: 5, chromaSubsampling: '4:4:4' }).toFile(`${to}/${name}-480.avif`);
      await photo.clone().resize(640).webp({ quality: 82 }).toFile(`${to}/${name}.webp`);
    }),
);
