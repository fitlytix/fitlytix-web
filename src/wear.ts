// Turns the looks into the site's colours. The page wears Gold until somebody picks another, and remembers it for the next page.
import { behind } from './body/looks.ts';
import { LOOKS, type Look } from './looks.ts';

export const KEPT = 'fitlytix.look';

const tokens = (l: Look): string => [
  ...Object.entries(l.p).map(([k, v]) => `--p-${k}:${v}`), ...Object.entries(l.f).map(([k, v]) => `--f-${k}:${v}`),
  // A card that shows on the page: white on a tinted page, tinted on a white one.
  `--p-panel:${/^#fff(fff)?$/i.test(l.p.bg) ? l.p.sunk : l.p.surface}`, `--stage:${behind(l)}`, `color-scheme:${l.kind === 'Dark' ? 'dark' : 'light'}`,
].join(';');

/** Pictures come five at a time, one in each look, and only the right one is shown. The others are never fetched. */
export const lookStyles = (): string => LOOKS.map((l, i) => `${i ? `:root[data-look=${l.id}]` : ':root'}{${tokens(l)}}`).join('\n') +
  `\n${LOOKS.map((l) => `.in-${l.id}`).join(',')}{display:none}\n${LOOKS.map((l, i) => `${i ? `:root[data-look=${l.id}]` : ':root:not([data-look])'} .in-${l.id}`).join(',')}{display:block}\n`;

/** Runs before the page is drawn, so that nobody sees it change colour. */
export const wearKept = `(function(){try{var l=localStorage.getItem('${KEPT}'),c=${JSON.stringify(Object.fromEntries(LOOKS.slice(1).map((l) => [l.id, l.p.bg]))).replace(/"/g, "'")}[l];if(c){document.documentElement.dataset.look=l;document.querySelector('meta[name=theme-color]').content=c}}catch(e){}})()`;
