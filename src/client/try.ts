// Handing members over, logging a set and picking a plan. The markup is in src/try.ts.
import { $, $$, calm, need } from './dom.ts';

const smoothly = (change: () => void): Promise<unknown> => {
  if (!document.startViewTransition || calm()) { change(); return Promise.resolve(); }
  return document.startViewTransition(change).finished;
};

function handover(root: HTMLElement): void {
  const from = need('.people', root), members = $$('[data-member]', root), go = need<HTMLButtonElement>('[data-hand-go]', root);
  const done = need('[data-hand-done]', root), left = need('[data-hand-left]', root), choices = $$<HTMLInputElement>('[name=hand-to]', root);
  const home = left.textContent;
  const taker = (input: HTMLInputElement): HTMLElement => input.closest('.taker') as HTMLElement;
  const counts = (input: HTMLInputElement, extra: number): void => { need('[data-n]', taker(input)).textContent = String(Number(input.dataset.count) + extra); };
  // Each face flies on its own. They only have names while they do, or they would float over the colours changing.
  const fly = (change: () => void): void => {
    members.forEach((m, i) => { m.style.viewTransitionName = `member-${i}`; });
    void smoothly(change).finally(() => { for (const m of members) m.style.viewTransitionName = ''; });
  };

  go.addEventListener('click', () => {
    const to = choices.find((c) => c.checked) ?? choices[0];
    fly(() => {
      const list = need('[data-gets]', taker(to));
      list.append(...members);
      list.hidden = false;
      counts(to, members.length);
      left.textContent = 'Nobody is left behind';
      go.hidden = true;
      done.hidden = false;
      for (const c of choices) c.disabled = true;
      root.classList.add('is-done');
    });
    done.focus({ preventScroll: true });
  });
  need('[data-hand-again]', root).addEventListener('click', () => {
    fly(() => {
      from.append(...members);
      for (const c of choices) { c.disabled = false; counts(c, 0); need('[data-gets]', taker(c)).hidden = true; }
      left.textContent = home;
      go.hidden = false;
      done.hidden = true;
      root.classList.remove('is-done');
    });
    go.focus({ preventScroll: true });
  });
}

const LAST = { kg: 67.5, reps: 6 };
function train(root: HTMLElement): void {
  const weight = need<HTMLOutputElement>('[data-weight]', root), sets = $$('.sets li', root), rest = need('[data-rest]', root), clock = need('[data-clock]', root);
  const say = need('[data-say]', root), finish = need('[data-finish]', root), inside = need('.train-in', root), foot = need('.train-foot', root), done = need('[data-train-done]', root);
  const tickOf = (li: Element): HTMLElement => need('[data-set]', li), isDone = (li: Element): boolean => tickOf(li).getAttribute('aria-pressed') === 'true';
  let kg = LAST.kg, until = 0, timer = 0;

  const stop = (): void => { clearInterval(timer); rest.hidden = true; };
  const tick = (): void => {
    const s = Math.max(0, Math.round((until - Date.now()) / 1000));
    clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (!s) { stop(); say.textContent = 'Rest is over.'; }
  };
  const start = (): void => { until = Date.now() + 120_000; clearInterval(timer); timer = window.setInterval(tick, 500); rest.hidden = false; tick(); };
  const draw = (): void => {
    const n = sets.filter(isDone).length;
    need('[data-count-sets]', root).textContent = `${n} of ${sets.length} sets`;
    need('[data-bar]', root).style.width = `${(n / sets.length) * 100}%`;
    finish.classList.toggle('go', n > 0);
    finish.classList.toggle('soft', !n);
  };

  for (const b of $$('[data-kg]', root)) b.addEventListener('click', () => { kg = Math.min(200, Math.max(2.5, kg + Number(b.dataset.kg))); weight.value = String(kg); });
  for (const li of sets) {
    const reps = need<HTMLOutputElement>('[data-reps]', li);
    for (const b of $$('[data-rep]', li)) b.addEventListener('click', () => { reps.value = String(Math.min(30, Math.max(1, Number(reps.value) + Number(b.dataset.rep)))); });
    tickOf(li).addEventListener('click', () => {
      const now = !isDone(li);
      tickOf(li).setAttribute('aria-pressed', String(now));
      draw();
      if (now && !sets.every(isDone)) { start(); say.textContent = 'Set done. Two minutes’ rest.'; } else stop();
    });
  }
  need('[data-skip]', root).addEventListener('click', stop);
  finish.addEventListener('click', () => {
    const did = sets.filter(isDone);
    if (!did.length) { say.textContent = 'Tick a set first.'; tickOf(sets[0]).focus(); root.classList.remove('nudge'); void root.offsetWidth; root.classList.add('nudge'); return; }
    stop();
    const reps = did.map((li) => need<HTMLOutputElement>('[data-reps]', li).value), same = reps.every((r) => r === reps[0]), more = kg - LAST.kg;
    need('[data-sum]', root).textContent = `Bench Press, ${same ? `${did.length} × ${reps[0]}` : reps.join(', ')} at ${kg} kg. ` +
      (more > 0 ? `That’s ${more} kg more than last Monday.` : more < 0 ? `That’s ${-more} kg less than last Monday. Some days are like that.` : 'The same weight as last Monday.');
    void smoothly(() => { inside.hidden = foot.hidden = true; done.hidden = false; });
    done.focus({ preventScroll: true });
  });
  need('[data-again]', root).addEventListener('click', () => {
    kg = LAST.kg;
    weight.value = String(kg);
    for (const li of sets) { need<HTMLOutputElement>('[data-reps]', li).value = String(LAST.reps); tickOf(li).setAttribute('aria-pressed', 'false'); }
    draw();
    void smoothly(() => { inside.hidden = foot.hidden = false; done.hidden = true; });
    tickOf(sets[0]).focus({ preventScroll: true });
  });
}

function picker(root: HTMLElement): void {
  const range = need<HTMLInputElement>('input[type=range]', root), sites = need<HTMLInputElement>('[data-sites]', root), many = need<HTMLOutputElement>('[data-many]', root);
  const label = need('.many label', root), faces = $$('.team .face', root), more = need('[data-team-more]', root);
  const draw = (): void => {
    const n = Number(range.value), most = n >= Number(range.max);
    many.value = most ? '10+' : String(n);
    label.textContent = n === 1 ? 'trainer' : 'trainers';
    faces.forEach((f, i) => f.classList.toggle('in', i < n));
    more.hidden = !most;
    range.setAttribute('aria-valuetext', most ? 'More than 10 trainers' : `${n} ${n === 1 ? 'trainer' : 'trainers'}`);
    range.style.setProperty('--at', `${((n - 1) / (Number(range.max) - 1)) * 100}%`);
    const plan = sites.checked ? 'multi' : most ? 'more' : n > 2 ? 'gym' : 'studio';
    for (const card of $$('[data-plan]', root)) card.hidden = card.dataset.plan !== plan;
  };
  range.addEventListener('input', draw);
  sites.addEventListener('change', draw);
  draw();
}

for (const [mark, start] of [['[data-hand]', handover], ['[data-train]', train], ['[data-picker]', picker]] as const) {
  const root = $(mark);
  if (root) start(root);
}
