// On every public page: the phone menu, and showing the controls that only make sense with scripts on.
import { $, $$ } from './dom.ts';

for (const el of $$('[data-needs-script]')) el.hidden = false;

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
