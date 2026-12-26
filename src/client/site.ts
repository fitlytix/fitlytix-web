// On every public page: the phone menu, the colours, and showing the controls that only make sense with scripts on.
import { LOOKS, type Look } from '../looks.ts';
import { KEPT } from '../wear.ts';
import { $, $$, calm, wearing, type Wear } from './dom.ts';

for (const el of $$('[data-needs-script]')) el.hidden = false;

// ── A fresh visit gets the top of the page first (the end of base.css). The rest follows here, one part at a time, so that no tap has to wait ──
const root = document.documentElement;
const later = root.classList.contains('fresh') ? $$('main > section:nth-of-type(n + 3)') : [];
const layOutAll = (): void => { later.length = 0; root.classList.remove('fresh'); };
if (later.length) {
  const soon = (what: () => void): void => { if ('requestIdleCallback' in window) requestIdleCallback(what, { timeout: 200 }); else setTimeout(what, 60); };
  const next = (): void => { const part = later.shift(); if (!part) { layOutAll(); return; } part.style.contentVisibility = 'visible'; soon(next); };
  if (document.readyState === 'complete') soon(next); else addEventListener('load', () => soon(next), { once: true });
} else layOutAll();

// ── A link to another part of the page glides there. It aims once, at the start, so if the page has grown on the way this puts it right ──
addEventListener('click', (e) => {
  const to = document.getElementById((e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')?.hash.slice(1) ?? '');
  // Not the menu button, which is a link too, and not somebody opening a new tab.
  if (!to || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
  layOutAll(); // to aim, the browser has to know how tall everything is
  if (calm()) return;
  const going = new AbortController(), { signal } = going, end = (): void => { root.classList.remove('glide'); clearTimeout(limit); going.abort(); };
  const land = (): void => { end(); to.scrollIntoView(); }, limit = setTimeout(land, 2000);
  root.classList.add('glide');
  addEventListener('scrollend', land, { signal });
  // Whoever moves on by themselves is left alone.
  for (const own of ['wheel', 'touchstart', 'keydown']) addEventListener(own, end, { signal, passive: true });
});

// ── The menu ────────────────────────────────────────────────────────────────
const menu = $<HTMLDialogElement>('#menu'), burger = $('.burger');
if (menu && burger) {
  // Without scripts it's a link to the list of pages at the bottom.
  burger.setAttribute('role', 'button');
  burger.setAttribute('aria-haspopup', 'dialog');
  burger.addEventListener('click', (e) => {
    e.preventDefault();
    menu.showModal();
  });
  burger.addEventListener('keydown', (e) => {
    if (e.key === ' ') { e.preventDefault(); menu.showModal(); }
  });
  $('[data-close]', menu)?.addEventListener('click', () => menu.close());
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) menu.close();
  });
}

// ── Rows of phones: on a small screen they slide, and the dots under them say where you are ──
for (const row of $$('[data-reel]')) {
  const marks = [...(row.nextElementSibling?.children ?? [])];
  const draw = (): void => {
    const room = row.scrollWidth - row.clientWidth, at = Math.round((row.scrollLeft / Math.max(1, room)) * (marks.length - 1));
    marks.forEach((m, i) => m.classList.toggle('on', i === at));
    if (room > 2) row.tabIndex = 0; else row.removeAttribute('tabindex'); // nothing to slide, so nothing to stop at
  };
  row.addEventListener('scroll', draw, { passive: true });
  new ResizeObserver(draw).observe(row);
}

// ── The colours: the whole site wears whichever you pick, and keeps it on for the next page ──
const mark = (id: string): void => { for (const b of $$('[data-wear]')) b.setAttribute('aria-pressed', String(b.dataset.wear === id)); };
const dress = (look: Look): void => {
  if (look === LOOKS[0]) delete root.dataset.look;
  else root.dataset.look = look.id;
  $('meta[name=theme-color]')?.setAttribute('content', look.p.bg);
};
let latest = 0;
async function wear(look: Look, x: number, y: number): Promise<void> {
  const turn = ++latest;
  mark(look.id);
  try { if (look === LOOKS[0]) localStorage.removeItem(KEPT); else localStorage.setItem(KEPT, look.id); } catch { /* then only this page wears it */ }

  // Get everything ready first: the pictures on the screen or just off it, and the drawings in 3D. Then it all changes at once.
  const coming: Promise<unknown>[] = [], also: (() => void)[] = [];
  let changed = false;
  document.dispatchEvent(new CustomEvent<Wear>('wear', { detail: { look, ready: (p) => { coming.push(p.then((f) => { if (changed) f(); else also.push(f); })); } } }));
  for (const picture of $$<HTMLImageElement>(`img.in-${look.id}, .in-${look.id} img`)) {
    const box = (picture.closest('[class]:not([class*="in-"])') ?? root).getBoundingClientRect();
    if (box.bottom < -innerHeight / 2 || box.top > innerHeight * 1.5) continue;
    picture.loading = 'eager';
    coming.push(picture.decode());
  }
  await Promise.race([Promise.allSettled(coming), new Promise((r) => { setTimeout(r, 1500); })]);
  if (turn !== latest) return;

  const change = (): void => { changed = true; dress(look); for (const f of also) f(); };
  if (!document.startViewTransition || calm()) { change(); return; }
  for (const [name, value] of [['x', x], ['y', y], ['r', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))]] as const) root.style.setProperty(`--${name}`, `${value}px`);
  root.classList.add('flood');
  void document.startViewTransition(change).finished.finally(() => { if (turn === latest) root.classList.remove('flood'); });
}
for (const b of $$('[data-wear]')) b.addEventListener('click', () => {
  const look = LOOKS.find((l) => l.id === b.dataset.wear), box = b.getBoundingClientRect();
  if (look && look !== wearing()) void wear(look, box.left + box.width / 2, box.top + box.height / 2);
});
mark(wearing().id);
// Going back to a page the browser kept as it was: it may have been left in another colour.
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  let kept: string | null = null;
  try { kept = localStorage.getItem(KEPT); } catch { /* gold, then */ }
  const look = LOOKS.find((l) => l.id === kept) ?? LOOKS[0];
  if (look !== wearing()) void wear(look, innerWidth / 2, 0);
});
