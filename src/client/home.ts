import './try.ts';
import { $, $$, need, wearing, type Wear } from './dom.ts';
import { about } from '../muscle.ts';
import { MUSCLES } from '../muscles.ts';
import { ALL, QUIET, message } from '../quiet.ts';
import type { Body } from './body.ts';
import type { LiveGym } from './gym.ts';

const sparing = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

// ── The gym: a picture first, and then it moves. Say hi to the two who stopped coming ──
const gym = $('[data-gym]');
if (gym) {
  const box = need('.gym-box', gym), tags = $$<HTMLButtonElement>('[data-call]', gym), count = need('[data-gym-count]', gym), line = need('[data-gym-line]', gym);
  const chat = need('[data-gym-chat]', gym), again = need<HTMLButtonElement>('[data-gym-again]', gym), first = line.innerHTML;
  // On a small screen the tags hang under the feet, where they cover nobody.
  const back = new Set<string>(), under = matchMedia('(max-width: 899px)');
  let live: LiveGym | null = null;

  const draw = (): void => { count.textContent = String(ALL - QUIET.length + back.size); };
  const say = (tag: HTMLElement, words: string): void => { need('[data-tag-end]', tag).textContent = words; };
  const home = (name: string): void => {
    const tag = tags.find((t) => t.dataset.call === name);
    back.add(name);
    draw();
    if (tag) { say(tag, 'is back'); tag.classList.add('is-back'); }
    const left = QUIET.filter((q) => !back.has(q.name));
    line.textContent = left.length ? `${name} is back. Now say hi to ${left[0].name}.` : 'Everybody is back. That is the whole idea.';
    again.hidden = left.length > 0;
  };
  for (const tag of tags) tag.addEventListener('click', () => {
    const name = tag.dataset.call as string;
    if (tag.getAttribute('aria-disabled') === 'true') return;
    tag.setAttribute('aria-disabled', 'true');
    say(tag, 'is on the way');
    need('[data-gym-message]', gym).textContent = message(QUIET.find((q) => q.name === name) ?? QUIET[0]);
    chat.hidden = false;
    if (live) live.call(name);
    else setTimeout(() => home(name), 900);
  });
  again.addEventListener('click', () => {
    back.clear();
    draw();
    live?.again();
    for (const tag of tags) { tag.removeAttribute('aria-disabled'); tag.classList.remove('is-back'); say(tag, 'Say hi'); }
    line.innerHTML = first;
    chat.hidden = again.hidden = true;
    tags[0].focus({ preventScroll: true });
  });

  const wake = async (): Promise<void> => {
    const canvas = need<HTMLCanvasElement>('canvas', gym);
    canvas.hidden = false;
    const over = (): void => { live = null; gym.classList.remove('is-live'); canvas.hidden = true; for (const t of tags) t.removeAttribute('style'); };
    try {
      const { start } = (await import(gym.dataset.script as string)) as typeof import('./gym.ts'), look = wearing();
      live = await start({
        canvas, people: gym.dataset.people as string, look, arrived: home, lost: over,
        // It draws a few times to see how fast it is, before anybody sees it. The names stay with the picture until then.
        placed: (all) => { if (live) for (const { name, x, y, floor } of all) { const tag = tags.find((t) => t.dataset.call === name); if (tag) { const half = tag.offsetWidth / 2 + 8, at = Math.min(box.clientWidth - half, Math.max(half, x)); tag.style.transform = `translate(${at.toFixed(1)}px, ${(under.matches ? floor : y).toFixed(1)}px)`; tag.style.setProperty('--off', `${(x - at).toFixed(1)}px`); } } },
      });
      if (live && wearing() !== look) (await live.wear(wearing()))(); // it may have changed while the gym was on its way
    } catch (error) { console.info('The gym stays a picture.', error); }
    if (!live) { over(); return; }
    const now = live;
    gym.classList.add('is-live');
    now.draw();
    for (const name of tags.filter((t) => t.getAttribute('aria-disabled')).map((t) => t.dataset.call as string)) now.call(name);
    new IntersectionObserver(([seen]) => now.run(seen.isIntersecting)).observe(box);
    // A mouse looks round it by moving, a finger by dragging. Up and down still scrolls the page.
    let held: number | null = null;
    gym.addEventListener('pointermove', (e) => {
      const { left, width } = box.getBoundingClientRect(), at = (e.clientX - left) / width;
      if (e.pointerType === 'mouse') now.turn((0.5 - at) * 0.5);
      else if (held !== null) now.turn((held - at) * 1.1);
    });
    box.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') held = (e.clientX - box.getBoundingClientRect().left) / box.clientWidth; });
    for (const end of ['pointerup', 'pointercancel']) box.addEventListener(end, () => { held = null; if (matchMedia('(hover: none)').matches) now.turn(0); });
    gym.addEventListener('pointerleave', () => now.turn(0));
  };
  document.addEventListener('wear', (e) => { if (live) (e as CustomEvent<Wear>).detail.ready(live.wear((e as CustomEvent<Wear>).detail.look)); });
  // Only once everything else is there, so that nobody waits for it.
  const settled = (): void => { if ('requestIdleCallback' in window) requestIdleCallback(() => void wake(), { timeout: 1500 }); else setTimeout(() => void wake(), 300); };
  if (!sparing && 'WebGL2RenderingContext' in window) { if (document.readyState === 'complete') settled(); else addEventListener('load', settled, { once: true }); }
}

// ── The body: a picture until somebody touches it, and then the app's own 3D body ──
const stage = $('[data-stage]');
if (stage) {
  const card = need('[data-muscle]'), choices = $$<HTMLInputElement>('[name=muscle]'), layers = $$<HTMLInputElement>('[name=layer]', stage);
  const wake = need<HTMLButtonElement>('[data-wake]', stage), label = need('[data-wake-label]', stage), tools = need('[data-stage-tools]', stage), start = label.textContent;
  let body: Body | null = null, coming: Promise<void> | null = null, lit: string | null = 'chest', layer = 0;

  const deep = (to: number): void => { layer = to; layers[to].checked = true; };
  const pick = (key: string | null, side: 1 | -1 | null = null, latin?: string): void => {
    lit = key;
    const muscle = MUSCLES.find((m) => m.key === key);
    card.innerHTML = muscle ? about(muscle, latin) : '<p class="muscle-name"><b>Tap a muscle</b></p><p>Drag to turn. Pinch to zoom.</p>';
    for (const c of choices) c.checked = c.value === key;
    if (!body) return;
    if (key) deep(body.layerFor(key, layer));
    body.pick(key, side);
  };
  const lost = (why: string): void => {
    body = coming = null;
    stage.classList.remove('is-loading', 'is-live');
    tools.hidden = true;
    wake.hidden = false;
    label.textContent = why;
  };
  const fetchBody = (): Promise<void> => coming ??= (async () => {
    stage.classList.add('is-loading');
    label.textContent = 'One moment';
    try {
      const { start: open } = (await import(stage.dataset.script as string)) as typeof import('./body.ts');
      body = await open({
        box: need('[data-box]', stage), points: stage.dataset.points as string, relief: stage.dataset.relief as string, lit: 'chest', look: wearing(),
        onTouch: (hit) => pick(hit?.key ?? null, hit?.side, hit?.name), onLost: () => lost(start),
      });
      body.wear(wearing()); // it may have changed while the body was on its way
      stage.classList.replace('is-loading', 'is-live');
      wake.hidden = true;
      tools.hidden = false;
    } catch (error) {
      console.error('The 3D body did not start', error);
      lost('It didn’t load. Try again');
    }
  })();

  wake.addEventListener('click', async () => { await fetchBody(); body?.hello(); });
  for (const c of choices) c.addEventListener('change', async () => {
    pick(c.value);
    if (body || sparing) return;
    await fetchBody();
    if (lit) pick(lit);
  });
  for (const l of layers) l.addEventListener('change', () => {
    layer = Number(l.value);
    if (lit && !body?.shows(lit, layer)) pick(null);
    body?.show(layer);
  });
  need('[data-turn]', stage).addEventListener('click', () => body?.turn());
  document.addEventListener('wear', (e) => { const { look, ready } = (e as CustomEvent<Wear>).detail; ready(Promise.resolve(() => body?.wear(look))); });
}
