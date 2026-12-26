// Turns photos of the app into the files the site serves.
//   node tools/images.ts <folder> [only,these]
// The folder has one folder for each look, and in it PNGs of 402 x 874 points, two or three dots a point: the size of an
// iPhone 17 Pro, with the room it keeps for its camera and home bar. They come from the demo gym. Never a real one.
// A browser leaves that room empty, so the clock, the signal and the home bar are put in here, as they are in a real
// screenshot: white on a dark screen, black on a light one.
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import sharp from 'sharp';
import { LOOKS } from '../src/looks.ts';

const from = process.argv[2], only = process.argv[3]?.split(',');
if (!from) throw new Error('Say which folder the photos are in.');
const W = 402, H = 874;
// 6:20, in Inter (SIL Open Font License), which sits closest to what an iPhone writes its clock in.
const CLOCK = 'M5.64 0.17Q4.75 0.17 3.89 -0.14Q3.04 -0.45 2.36 -1.15Q1.67 -1.85 1.27 -3.01Q0.87 -4.17 0.87 -5.9Q0.87 -7.51 1.21 -8.76Q1.55 -10.02 2.19 -10.89Q2.83 -11.77 3.74 -12.22Q4.64 -12.68 5.77 -12.68Q6.94 -12.68 7.85 -12.22Q8.76 -11.76 9.32 -10.96Q9.88 -10.16 10.02 -9.15H7.82Q7.64 -9.87 7.11 -10.3Q6.58 -10.74 5.77 -10.74Q4.9 -10.74 4.29 -10.23Q3.68 -9.72 3.36 -8.76Q3.05 -7.81 3.05 -6.48H3.14Q3.44 -7.03 3.92 -7.42Q4.39 -7.8 4.99 -8.01Q5.59 -8.21 6.26 -8.21Q7.36 -8.21 8.23 -7.69Q9.11 -7.16 9.62 -6.24Q10.14 -5.32 10.14 -4.13Q10.14 -2.91 9.57 -1.93Q9.01 -0.96 8 -0.39Q6.99 0.17 5.64 0.17ZM5.63 -1.65Q6.29 -1.65 6.82 -1.98Q7.35 -2.3 7.66 -2.86Q7.96 -3.41 7.96 -4.09Q7.96 -4.76 7.66 -5.31Q7.37 -5.85 6.84 -6.17Q6.32 -6.49 5.65 -6.49Q5.16 -6.49 4.73 -6.3Q4.3 -6.11 3.98 -5.78Q3.65 -5.44 3.48 -5.01Q3.3 -4.57 3.3 -4.08Q3.3 -3.43 3.6 -2.87Q3.91 -2.32 4.43 -1.99Q4.96 -1.65 5.63 -1.65ZM13.64 0.14Q13.08 0.14 12.69 -0.24Q12.3 -0.63 12.3 -1.2Q12.3 -1.76 12.69 -2.15Q13.08 -2.54 13.64 -2.54Q14.21 -2.54 14.6 -2.15Q14.99 -1.76 14.99 -1.2Q14.99 -0.63 14.6 -0.24Q14.21 0.14 13.64 0.14ZM13.64 -6.27Q13.08 -6.27 12.69 -6.66Q12.3 -7.05 12.3 -7.62Q12.3 -8.18 12.69 -8.57Q13.08 -8.95 13.64 -8.95Q14.21 -8.95 14.6 -8.57Q14.99 -8.18 14.99 -7.62Q14.99 -7.05 14.6 -6.66Q14.21 -6.27 13.64 -6.27ZM17.41 0V-1.61L21.75 -5.89Q22.37 -6.52 22.78 -7Q23.2 -7.49 23.41 -7.95Q23.63 -8.41 23.63 -8.94Q23.63 -9.53 23.35 -9.96Q23.08 -10.39 22.61 -10.62Q22.15 -10.85 21.55 -10.85Q20.92 -10.85 20.46 -10.6Q19.99 -10.35 19.74 -9.88Q19.49 -9.41 19.49 -8.77H17.34Q17.34 -9.95 17.89 -10.83Q18.43 -11.72 19.38 -12.2Q20.33 -12.68 21.58 -12.68Q22.83 -12.68 23.78 -12.21Q24.73 -11.74 25.26 -10.92Q25.78 -10.1 25.78 -9.05Q25.78 -8.36 25.52 -7.69Q25.26 -7.03 24.59 -6.19Q23.92 -5.36 22.69 -4.18L20.52 -1.97V-1.87H25.97V0ZM32.57 0.17Q31.06 0.17 29.98 -0.59Q28.91 -1.35 28.34 -2.78Q27.77 -4.22 27.77 -6.25Q27.77 -8.28 28.34 -9.72Q28.92 -11.15 29.99 -11.92Q31.06 -12.68 32.57 -12.68Q34.09 -12.68 35.17 -11.92Q36.24 -11.15 36.81 -9.72Q37.38 -8.28 37.38 -6.25Q37.38 -4.22 36.82 -2.78Q36.25 -1.35 35.17 -0.59Q34.1 0.17 32.57 0.17ZM32.58 -1.71Q33.39 -1.71 33.96 -2.25Q34.53 -2.78 34.83 -3.79Q35.12 -4.8 35.12 -6.25Q35.12 -7.7 34.83 -8.72Q34.53 -9.73 33.96 -10.27Q33.39 -10.81 32.58 -10.81Q31.76 -10.81 31.19 -10.27Q30.62 -9.73 30.32 -8.72Q30.03 -7.7 30.03 -6.25Q30.03 -4.8 30.32 -3.79Q30.61 -2.78 31.19 -2.25Q31.76 -1.71 32.58 -1.71Z';
const bars = [4.2, 6.6, 9.2, 12].map((tall, i) => `<rect x="${i * 5}" y="${12 - tall}" width="3.4" height="${tall}" rx="1"/>`).join('');
const wave = 'M8.6 2.5c2.4 0 4.6.9 6.3 2.5.1.1.3.1.4 0l1.2-1.2c.2-.2.2-.4 0-.5C12.1-.9 5-.9.7 3.3c-.2.1-.2.3 0 .5l1.2 1.2c.1.1.3.1.4 0C4 3.4 6.2 2.5 8.6 2.5zM8.6 6.6c1.3 0 2.6.5 3.5 1.4.1.1.3.1.4 0l1.2-1.2c.2-.2.2-.4 0-.5C10.9 3.6 6.3 3.6 3.5 6.3c-.2.1-.2.3 0 .5l1.2 1.2c.1.1.3.1.4 0 .9-.9 2.2-1.4 3.5-1.4zM11 9.3c.2-.2.2-.4 0-.5-1.4-1.2-3.4-1.2-4.8 0-.2.1-.2.3 0 .5l2.2 2.1c.1.1.3.1.4 0L11 9.3z';
const status = (ink: string, bar: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 3}" height="${H * 3}">`
  + `<g fill="${ink}"><path transform="translate(50.2 38.8)" d="${CLOCK}"/><g transform="translate(294.5 26.4)">${bars}</g><path transform="translate(319.5 26.7)" d="${wave}"/>`
  + `<rect x="343.2" y="26.2" width="24.6" height="12.5" rx="4" fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width="1"/><rect x="345" y="28" width="18" height="8.9" rx="2.4"/><path fill-opacity=".45" d="M369.2 30.3v4.3c.9-.4 1.4-1.2 1.4-2.150s-.5-1.750-1.4-2.150z"/></g>`
  + `<rect x="129" y="861" width="144" height="5" rx="2.5" fill="${bar}"/></svg>`;

/** Is this strip of the screen dark? */
async function dark(photo: Buffer, k: number, top: number, tall: number): Promise<boolean> {
  const strip = await sharp(photo).extract({ left: Math.round(130 * k), top: Math.round(top * k), width: Math.round(140 * k), height: Math.round(tall * k) }).png().toBuffer();
  const { channels } = await sharp(strip).stats(); // of the strip alone: stats looks at what it is given, not at what is cut from it
  return 0.3 * channels[0].mean + 0.59 * channels[1].mean + 0.11 * channels[2].mean < 135;
}
const jobs = LOOKS.flatMap((l) => (existsSync(join(from, l.id)) ? readdirSync(join(from, l.id)).filter((f) => f.endsWith('.png') && !f.startsWith('fail') && (!only || only.includes(basename(f, '.png')))).map((f) => ({ look: l.id, file: join(from, l.id, f), name: basename(f, '.png') })) : []));
const one = async ({ look, file, name }: (typeof jobs)[number]): Promise<void> => {
  const plain = await sharp(file).removeAlpha().resize(W * 3, H * 3).png().toBuffer(), to = `assets/screens/${look}`;
  const over = status((await dark(plain, 3, 4, 40)) ? '#fff' : '#000', (await dark(plain, 3, 852, 20)) ? '#fff' : '#000');
  const photo = await sharp(plain).composite([{ input: Buffer.from(over) }]).png().toBuffer();
  mkdirSync(to, { recursive: true });
  await Promise.all([
    sharp(photo).resize(804).avif({ quality: 58, effort: 5, chromaSubsampling: '4:4:4' }).toFile(`${to}/${name}.avif`),
    sharp(photo).resize(540).avif({ quality: 56, effort: 5, chromaSubsampling: '4:4:4' }).toFile(`${to}/${name}-540.avif`),
  ]);
};
await Promise.all(Array.from({ length: 4 }, async () => { for (let job; (job = jobs.shift());) await one(job); }));
