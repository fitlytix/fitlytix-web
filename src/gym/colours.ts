// The little gym in the colours of a look: the same tokens the page itself wears.
import type { Look } from '../looks.ts';
import { rgb, type Colours, type RGB } from './player.ts';

const between = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => v + (b[i] - v) * t) as RGB;
export function gymColours({ kind, p, f }: Look): Colours {
  const dark = kind === 'Dark', bright = rgb(f.bright), ink = rgb(kind === 'White' ? '#3b332a' : f.bg), white = rgb('#f7f5f1'), black = rgb('#14130f');
  const frame = between(ink, black, 0.35), pale = between(white, bright, 0.24), deep = between(bright, ink, 0.45);
  return {
    //       steel              frame   bright  pad                      rubber                     pale  leaf            pot                       metal           black           lens            white  deep
    inks: [rgb('#c9ccd1'), frame, bright, between(ink, black, 0.6), between(ink, black, 0.75), pale, rgb('#4d7a3f'), dark ? rgb('#3a3d38') : white, rgb('#d9dade'), rgb('#08080a'), rgb('#25306b'), white, deep],
    cloth: { bright, white, ink: between(ink, white, dark ? 0.16 : 0.03), pale, deep, dark: between(ink, black, 0.7), grey: rgb('#8a8d92') },
    ghost: dark ? rgb('#4a4d48') : between(rgb(p.bg), rgb(p.text2), 0.16), shade: dark ? 0.5 : 0.4, light: 1,
  };
}
