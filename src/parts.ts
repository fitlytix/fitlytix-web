import { icon, type IconName } from './icons.ts';
import { STORES } from './facts.ts';
import { LOOKS } from './looks.ts';
import { SCREENS, type Screen } from './screens.ts';

export const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const each = <T>(list: readonly T[], draw: (item: T, i: number) => string): string => list.map(draw).join('');

// ── The logo ────────────────────────────────────────────────────────────────
// Same bars as the app's Logo.js. The tallest and the line under them take the bright colour.
const BARS: [number, number, number, number][] = [
  [0, 242, 120, 28], [100, 150, 304, 28], [196, 178, 184, 10], [292, 90, 272, 10], [392, 0, 362, 10], [488, 150, 304, 28], [588, 242, 120, 28],
];
export const logo = (height = 30): string =>
  `<svg class="logo" width="${Math.round((height * 644) / 530)}" height="${height}" viewBox="0 0 644 530" aria-hidden="true">${each(BARS, ([x, y, h, r], i) =>
    `<rect x="${x}" y="${y}" width="56" height="${h}" rx="${r}"${i === 4 ? ' class="hot"' : ''}/>`)}<rect x="100" y="518" width="444" height="12" rx="6" class="hot"/></svg>`;

// ── Buttons and links ───────────────────────────────────────────────────────
interface Go { kind?: 'go' | 'soft'; icon?: IconName; attrs?: string; small?: boolean }
const outside = (href: string): string => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '');
export const button = (href: string, label: string, { kind = 'go', icon: name, attrs = '', small }: Go = {}): string =>
  `<a class="btn ${kind}${small ? ' small' : ''}" href="${esc(href)}"${outside(href)}${attrs ? ` ${attrs}` : ''}>${name ? icon(name, 20) : ''}${label}</a>`;
export const more = (href: string, label: string): string => `<a class="more" href="${href}">${label}${icon('next', 16)}</a>`;

// ── Pictures ────────────────────────────────────────────────────────────────
// Each comes in every look. src/wear.ts shows the one the page is wearing, and a browser never fetches a picture that isn't shown.
const inLooks = (draw: (look: string, first: boolean) => string): string => each(LOOKS, ({ id }, i) => draw(id, !i));

interface Phone { eager?: boolean; sizes?: string; cls?: string }
/** The app on somebody's phone. The colour of the phone says whose: silver for the owner, orange for a trainer, blue for a member. */
export const phone = (name: Screen, { eager, sizes = '300px', cls }: Phone = {}): string => {
  const [whose, says] = SCREENS[name];
  return `<div class="phone ${whose}${cls ? ` ${cls}` : ''}">${inLooks((look, first) => `<img class="in-${look}" src="/assets/screens/${look}/${name}-540.avif" srcset="/assets/screens/${look}/${name}-540.avif 540w, /assets/screens/${look}/${name}.avif 804w" sizes="${sizes}" width="402" height="874" alt="${esc(says)}"${eager && first ? ' fetchpriority="high"' : ' loading="lazy"'}>`)}</div>`;
};
export interface Step { title: string; text: string; shot: Screen; when?: string; whose?: string }
/** Phones side by side, each with a few words over it. On a small screen they slide, and dots under them say where you are. */
export const reel = (steps: readonly Step[], label: string): string => `<ol class="reel" data-reel tabindex="0" aria-label="${label}">${each(steps, ({ when, title, text, shot, whose }) => `<li>${when ? `<p class="when"><b>${when}</b></p>` : ''}<h3>${title}</h3><p class="soft">${text}</p>${phone(shot, { sizes: '(min-width: 1000px) 300px, 70vw' })}${whose ? `<p class="whose">${whose}</p>` : ''}</li>`)}</ol>
<div class="reel-dots" aria-hidden="true">${each(steps, () => '<i></i>')}</div>`;
export type Scene = 'hello' | 'ready' | 'help' | 'away' | 'lost';
/** The little people from the front page. Only decoration: the words beside them say it all. */
export const scene = (name: Scene, cls = ''): string => `<div class="scene${cls && ` ${cls}`}" aria-hidden="true">${inLooks((look) => `<img class="in-${look}" src="/assets/gym/${look}/${name}-720.avif" width="360" height="320" alt="" loading="lazy">`)}</div>`;
export type Face = 'sanjay' | 'meera' | 'divya' | 'rohan' | 'gautam' | 'harish' | 'ishita' | 'megha' | 'sameer' | 'karthik' | 'arjun' | 'kavitha';
const portrait = (file: string, cls = ''): string => `<img${cls && ` class="${cls}"`} src="/assets/people/${file}-168.avif" width="84" height="84" alt="" loading="lazy">`;
/** Black and white tops go with every look. Kavitha, the owner, wears the bright colour, so that one comes in all five. */
export const face = (name: Face, cls = ''): string => `<span class="face${cls && ` ${cls}`}" aria-hidden="true">${name === 'kavitha' ? inLooks((look) => portrait(`${name}-${look}`, `in-${look}`)) : portrait(name)}</span>`;

/** Five dots that change the colour of the whole site. */
export const dots = (cls = ''): string => `<div class="dots${cls && ` ${cls}`}" role="group" aria-label="Colour of this site" hidden data-needs-script>${each(LOOKS, (l, i) => `<button type="button" data-wear="${l.id}" aria-pressed="${!i}" title="${l.name}" style="--t:${l.f.bg};--g:${l.p.surface};--h:${l.p.bright}"><span class="sr">${l.name}</span></button>`)}</div>`;

// ── Lists ───────────────────────────────────────────────────────────────────
export const ticks = (items: readonly string[]): string => `<ul class="ticks">${each(items, (t) => `<li>${icon('check', 18)}<span>${t}</span></li>`)}</ul>`;

export interface Question { q: string; a: string }
export const questions = (list: readonly Question[]): string =>
  `<div class="qs">${each(list, ({ q, a }) => `<details class="q"><summary><span>${q}</span>${icon('plus', 20)}</summary><div class="a">${a}</div></details>`)}</div>`;

// ── Forms ───────────────────────────────────────────────────────────────────
interface Field { type?: string; auto?: string; mode?: string; place?: string; hint?: string; optional?: boolean; attrs?: string }
export const field = (id: string, label: string, { type = 'text', auto, mode, place, hint, optional, attrs }: Field = {}): string =>
  `<div class="field"><label for="${id}">${label}${optional ? ' <span class="opt">if you like</span>' : ''}</label>` +
  `<input id="${id}" name="${id}" type="${type}"${auto ? ` autocomplete="${auto}"` : ''}${mode ? ` inputmode="${mode}"` : ''}${place ? ` placeholder="${place}"` : ''}` +
  `${optional ? '' : ' required'} aria-describedby="${hint ? `${id}-hint ` : ''}${id}-error"${attrs ? ` ${attrs}` : ''}>` +
  `${hint ? `<p class="hint" id="${id}-hint">${hint}</p>` : ''}<p class="wrong" id="${id}-error" hidden></p></div>`;
export const submit = (label: string, id = 'send'): string => `<button class="btn go wide" type="submit" id="${id}"><span class="spin" aria-hidden="true"></span><span class="label">${label}</span></button>`;
export const problem = (id = 'problem'): string => `<p class="note bad" id="${id}" role="alert" hidden></p>`;
export const noScript = (what: string): string => `<noscript><p class="note bad">${what}</p></noscript>`;

// ── Getting the app ─────────────────────────────────────────────────────────
export const stores = (): string => {
  const list: [string, string][] = [[STORES.iphone, 'App Store'], [STORES.android, 'Google Play']];
  const live = list.filter(([href]) => href);
  return live.length ? `<div class="row stores">${each(live, ([href, label]) => button(href, label, { kind: 'soft' }))}</div>` : '';
};
