import { icon, type IconName } from './icons.ts';
import { STORES } from './facts.ts';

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

// ── Photos of the app ───────────────────────────────────────────────────────
// Every one is the real app, signed in to a made-up gym. `alt` says what the screen tells you, not that it is a screen.
interface Shot { eager?: boolean; sizes?: string; cls?: string }
export const shot = (name: string, alt: string, { eager, sizes = '300px', cls }: Shot = {}): string =>
  `<picture${cls ? ` class="${cls}"` : ''}><source type="image/avif" srcset="/assets/screens/${name}-480.avif 480w, /assets/screens/${name}.avif 780w" sizes="${sizes}">` +
  `<img src="/assets/screens/${name}.webp" width="390" height="844" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>`;
export const phone = (name: string, alt: string, opts: Shot = {}): string => `<div class="phone">${shot(name, alt, opts)}</div>`;
/** The part of a screen that matters, fading out below. */
export const peek = (name: string, alt: string, from = 0): string => `<div class="phone peek" style="--from:${from}">${shot(name, alt)}</div>`;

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
