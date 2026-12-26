// Draws the phone the app's screens sit in: an iPhone 17 Pro from the front, measured in the points its screen has.
//   node tools/phone.ts
// The screen is 402 x 874 points with corners of 62. Round it 8.5 points of black glass and 7.5 of aluminium, which makes
// the phone 71.9 x 150 mm, as it is. The picture has a hole where the screen goes; src/parts.ts puts a photo under it.
import { mkdirSync, writeFileSync } from 'node:fs';

export const SCREEN = { w: 402, h: 874 }, EDGE = 16, ROOM = 4; // ROOM: for the buttons, which stick out
export const WIDTH = SCREEN.w + 2 * (EDGE + ROOM), HEIGHT = SCREEN.h + 2 * (EDGE + ROOM);
const n = (v: number): string => String(+v.toFixed(2));

/** A rectangle with the corners Apple draws: they start turning early and gently, so there is no kink where they begin. */
export function smooth(inset: number, r: number): string {
  const x = inset, y = inset, w = WIDTH - 2 * inset, h = HEIGHT - 2 * inset, a = 1.528665 * r, b = 1.088493 * r, c = 0.868407 * r, d = 0.631494 * r, e = 0.074911 * r, f = 0.372824 * r, g = 0.16906 * r;
  const p = (px: number, py: number): string => `${n(x + px)} ${n(y + py)}`;
  return `M${p(a, 0)}H${n(x + w - a)}C${p(w - b, 0)} ${p(w - c, 0)} ${p(w - d, e)}C${p(w - f, g)} ${p(w - g, f)} ${p(w - e, d)}C${p(w, c)} ${p(w, b)} ${p(w, a)}`
    + `V${n(y + h - a)}C${p(w, h - b)} ${p(w, h - c)} ${p(w - e, h - d)}C${p(w - g, h - f)} ${p(w - f, h - g)} ${p(w - d, h - e)}C${p(w - c, h)} ${p(w - b, h)} ${p(w - a, h)}`
    + `H${n(x + a)}C${p(b, h)} ${p(c, h)} ${p(d, h - e)}C${p(f, h - g)} ${p(g, h - f)} ${p(e, h - d)}C${p(0, h - c)} ${p(0, h - b)} ${p(0, h - a)}`
    + `V${n(y + a)}C${p(0, b)} ${p(0, c)} ${p(e, d)}C${p(g, f)} ${p(f, g)} ${p(d, e)}C${p(c, 0)} ${p(b, 0)} ${p(a, 0)}Z`;
}
const at = (from: number): string => smooth(ROOM + from, 78 - from); // so many points in from the outside of the phone

// The three colours it is sold in. rim: outside in, as light falls over a rounded edge.
interface Metal { dark: string; light: string; base: string; low: string; line: string }
const METALS: Record<string, Metal> = {
  silver: { dark: '#8b8d92', light: '#fbfbfc', base: '#d5d7da', low: '#a4a6ab', line: '#b9bbc0' },
  orange: { dark: '#8a3f14', light: '#ffc79b', base: '#ee7f38', low: '#b65420', line: '#cf6929' },
  blue: { dark: '#12151f', light: '#8b95b4', base: '#3b435b', low: '#232839', line: '#2c3347' },
};

function draw(m: Metal): string {
  const left = ROOM + EDGE, islandW = 126, islandH = 37, ix = WIDTH / 2 - islandW / 2, iy = left + 14, lens = ix + islandW - 18.5, mid = iy + islandH / 2;
  const button = (side: 'l' | 'r', from: number, tall: number): string => {
    const x = side === 'l' ? 1.2 : WIDTH - ROOM - 1.6;
    return `<rect x="${n(x)}" y="${from}" width="4.4" height="${tall}" rx="1.5" fill="url(#b)"/><rect x="${n(side === 'l' ? x + 0.5 : x + 3.1)}" y="${from + 1.4}" width=".8" height="${n(tall - 2.8)}" rx=".4" fill="${m.light}" opacity=".7"/>`;
  };
  const band = (y: number): string => `<path d="M${ROOM} ${y}h${7.5}M${n(WIDTH - ROOM - 7.5)} ${y}h7.5" stroke="${m.dark}" stroke-opacity=".5" stroke-width="2.6"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}">`
    + `<defs><linearGradient id="b" x2="0" y2="1"><stop stop-color="${m.dark}"/><stop offset=".12" stop-color="${m.base}"/><stop offset=".88" stop-color="${m.base}"/><stop offset="1" stop-color="${m.dark}"/></linearGradient>`
    + `<linearGradient id="r" x2=".35" y2="1"><stop stop-color="${m.light}"/><stop offset=".18" stop-color="${m.base}"/><stop offset=".5" stop-color="${m.light}"/><stop offset=".72" stop-color="${m.base}"/><stop offset="1" stop-color="${m.low}"/></linearGradient>`
    + `<radialGradient id="g" cx=".42" cy=".38" r=".62"><stop stop-color="#33407a"/><stop offset=".34" stop-color="#1b2140"/><stop offset=".7" stop-color="#0b0d18"/><stop offset="1" stop-color="#040508"/></radialGradient></defs>`
    + button('l', 172, 33) + button('l', 238, 64) + button('l', 317, 64) + button('r', 262, 102)
    + `<g fill-rule="evenodd"><path fill="${m.dark}" d="${at(0)}${at(EDGE)}"/><path fill="url(#r)" d="${at(0.7)}${at(EDGE)}"/>`
    + `<path fill="${m.light}" fill-opacity=".75" d="${at(1.5)}${at(2.7)}"/><path fill="${m.low}" fill-opacity=".55" d="${at(5.2)}${at(EDGE)}"/></g>`
    + band(98) + band(HEIGHT - 98)
    // The camera control lies level with the side, so only its outline shows.
    + `<rect x="${n(WIDTH - ROOM - 4.6)}" y="566" width="3.2" height="74" rx="1.6" fill="${m.line}" stroke="${m.dark}" stroke-opacity=".55" stroke-width=".6"/>`
    + `<path fill="#000" fill-rule="evenodd" d="${at(7.2)}${at(EDGE)}"/><path fill="none" stroke="#3a3b40" stroke-width=".7" d="${at(7.7)}"/>`
    + `<rect x="${WIDTH / 2 - 35}" y="${n(ROOM + 8.6)}" width="70" height="2.3" rx="1.15" fill="#1d1e21"/>` // what you hear a call from
    + `<rect x="${ix}" y="${iy}" width="${islandW}" height="${islandH}" rx="${islandH / 2}"/>`
    + `<rect x="${ix + 15}" y="${n(mid - 6)}" width="50" height="12" rx="6" fill="#0c0d11" stroke="#15171d" stroke-width=".5"/>` // the sensors that know your face
    + `<circle cx="${n(lens)}" cy="${n(mid)}" r="8.1" fill="#08090d" stroke="#1a1d26" stroke-width=".7"/><circle cx="${n(lens)}" cy="${n(mid)}" r="5.3" fill="url(#g)"/>`
    + `<ellipse cx="${n(lens - 1.7)}" cy="${n(mid - 2)}" rx="1.35" ry="1" fill="#9db0ff" opacity=".55" transform="rotate(-35 ${n(lens - 1.7)} ${n(mid - 2)})"/><circle cx="${n(lens + 1.9)}" cy="${n(mid + 2)}" r=".7" fill="#8a7bd8" opacity=".4"/>`
    + '</svg>\n';
}
mkdirSync('assets/phone', { recursive: true });
for (const [name, metal] of Object.entries(METALS)) writeFileSync(`assets/phone/${name}.svg`, draw(metal));
