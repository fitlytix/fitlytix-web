// Search on the features and questions pages. Everything is on the page already; this only hides what doesn't match.
import { icon } from '../icons.ts';
import { $, $$, need } from './dom.ts';

function find(root: HTMLElement): void {
  const box = need<HTMLInputElement>('input[type=search]', root), nothing = need('[data-nothing]', root), found = need('[data-found]', root);
  const plain = (s: string): string => s.toLowerCase().replace(/'/g, '’').trim();
  const items = $$('[data-item]', root).map((el) => ({ el, text: plain(el.textContent ?? '') }));

  // On a phone the features fold: the first group is open, and a tap opens the others. A search opens whatever it finds.
  const folds = $$('[data-fold]', root).map((group) => ({ group, title: need('h2', group), words: need('h2', group).textContent ?? '' }));
  const small = matchMedia('(max-width: 899px)'), open = new Set<HTMLElement>(folds.slice(0, 1).map((f) => f.group));
  const fold = (all: boolean): void => {
    for (const { group, title } of folds) {
      const shown = all || open.has(group);
      group.classList.toggle('is-shut', !shown);
      $('button', title)?.setAttribute('aria-expanded', String(shown));
    }
  };
  const searching = (): boolean => box.value.trim() !== '' || Boolean($<HTMLInputElement>('[name=who]:checked', root)?.value);
  const lay = (): void => {
    for (const { group, title, words } of folds) {
      if (!small.matches) { title.textContent = words; continue; }
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = `<span>${words}</span>${icon('plus', 24)}`;
      button.addEventListener('click', () => {
        const shut = group.classList.contains('is-shut');
        if (shut) open.add(group); else open.delete(group);
        group.classList.toggle('is-shut', !shut);
        button.setAttribute('aria-expanded', String(shut));
      });
      title.replaceChildren(button);
    }
    fold(!small.matches || searching());
  };
  const unfold = (): void => { const { group } = folds.find((f) => `#${f.group.id}` === location.hash) ?? {}; if (group) { open.add(group); fold(!small.matches || searching()); group.scrollIntoView(); } };
  if (folds.length) { small.addEventListener('change', lay); lay(); unfold(); addEventListener('hashchange', unfold); }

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
    if (folds.length) fold(!small.matches || searching());
    found.textContent = words.length || who ? `${n} ${n === 1 ? 'result' : 'results'}` : '';
  };
  box.addEventListener('input', draw);
  for (const r of $$('[name=who]', root)) r.addEventListener('change', draw);
}
const root = $('[data-find]');
if (root) find(root);

// Beside the questions, on a wide screen: which topic you are reading.
const topics = $$<HTMLAnchorElement>('.jump a');
if (topics.length) {
  const seen = new IntersectionObserver((all) => { for (const { target, isIntersecting } of all) if (isIntersecting) for (const a of topics) { if (a.hash === `#${target.id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); } }, { rootMargin: '-25% 0px -70%' });
  for (const group of $$('[data-group]')) seen.observe(group);
}

// A link to one answer opens it.
const open = (): void => {
  const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (target instanceof HTMLDetailsElement) target.open = true;
};
addEventListener('hashchange', open);
open();
