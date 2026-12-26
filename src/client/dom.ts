import { LOOKS, type Look } from '../looks.ts';

export const $ = <T extends Element = HTMLElement>(selector: string, inside: ParentNode = document): T | null => inside.querySelector<T>(selector);
export const $$ = <T extends Element = HTMLElement>(selector: string, inside: ParentNode = document): T[] => [...inside.querySelectorAll<T>(selector)];
/** For what the page's own markup guarantees. */
export const need = <T extends Element = HTMLElement>(selector: string, inside: ParentNode = document): T => {
  const el = $<T>(selector, inside);
  if (!el) throw new Error(`This page has no ${selector}`);
  return el;
};
export const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The look the page is in. */
export const wearing = (): Look => LOOKS.find((l) => l.id === document.documentElement.dataset.look) ?? LOOKS[0];
/** What the `wear` event says before the page changes its colours. ready: takes what else has to be fetched first, and what to do then. */
export interface Wear { look: Look; ready: (what: Promise<() => void>) => void }
