// The 3D body in the colours of a look: the light on it, the muscle that is lit, and the flat colour behind it. The same rules as
// sceneColours in the app's src/anatomy/colours.js, but with one flat colour behind it, so that nobody sees where the picture ends.
import type { Look } from '../looks.ts';
import type { Colours } from './player.js';

const part = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const mix = (a: number[], b: number[], t: number): number[] => a.map((x, i) => x + (b[i] - x) * t);
const light = (c: number[]): number[] => c.map((x) => x ** 2.2);

/** What goes behind the body, as a colour for the page. */
export const behind = ({ kind, f }: Look): string => (kind === 'White' ? f.to : f.bg);
/** Sand is too quiet to stand out from bone, so the app makes it stronger here. The others are strong enough. */
const lit = ({ id, f }: Look): string => (id === 'sand' ? STRONG_SAND : f.bright);
const STRONG_SAND = '#966c00';

export function bodyColours(look: Look): Colours {
  const pale = look.kind === 'White', back = part(behind(look)), accent = light(part(lit(look)));
  if (pale) return { back, accent, rim: [0.5, 0.54, 0.6], shade: [...part(look.f.ink), 0.34], pale: 1 };
  return { back, accent, rim: mix([0.52, 0.58, 0.68], light(mix(part(look.f.to), [1, 1, 1], 0.45)), 0.4), shade: [0, 0, 0, 0.75], pale: 0 };
}
