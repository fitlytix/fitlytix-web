// Search on the features and questions pages. Everything is on the page already; this only hides what doesn't match.
import { $, $$, need } from './dom.ts';

function find(root: HTMLElement): void {
  const box = need<HTMLInputElement>('input[type=search]', root), nothing = need('[data-nothing]', root), found = need('[data-found]', root);
  const plain = (s: string): string => s.toLowerCase().replace(/'/g, '’').trim();
  const items = $$('[data-item]', root).map((el) => ({ el, text: plain(el.textContent ?? '') }));

  const draw = (): void => {
    const words = plain(box.value).split(/\s+/).filter(Boolean), who = $<HTMLInputElement>('[name=who]:checked', root)?.value ?? '';
    let n = 0;
    for (const { el, text } of items) {
      const fits = words.every((w) => text.includes(w)) && (!who || (el.dataset.who ?? '').includes(who));
      el.hidden = !fits;
      if (fits) n++;
    }
    for (const group of $$('[data-group]', root)) group.hidden = !$$('[data-item]', group).some((el) => !el.hidden);
    nothing.hidden = n > 0;
    found.textContent = words.length || who ? `${n} ${n === 1 ? 'result' : 'results'}` : '';
  };
  box.addEventListener('input', draw);
  for (const r of $$('[name=who]', root)) r.addEventListener('change', draw);
}
const root = $('[data-find]');
if (root) find(root);

// A link to one answer opens it.
const open = (): void => {
  const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (target instanceof HTMLDetailsElement) target.open = true;
};
addEventListener('hashchange', open);
open();
