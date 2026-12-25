export const $ = <T extends Element = HTMLElement>(selector: string, inside: ParentNode = document): T | null => inside.querySelector<T>(selector);
export const $$ = <T extends Element = HTMLElement>(selector: string, inside: ParentNode = document): T[] => [...inside.querySelectorAll<T>(selector)];
/** For what the page's own markup guarantees. */
export const need = <T extends Element = HTMLElement>(selector: string, inside: ParentNode = document): T => {
  const el = $<T>(selector, inside);
  if (!el) throw new Error(`This page has no ${selector}`);
  return el;
};
export const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
