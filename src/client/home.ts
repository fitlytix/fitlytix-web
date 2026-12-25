import './try.ts';
import { $, $$, calm, need } from './dom.ts';
import { LOOKS } from '../looks.ts';
import { HEIGHT, MONTH, WIDTH } from '../month.ts';
import { about } from '../muscle.ts';
import { MUSCLES } from '../muscles.ts';
import type { Body } from './body.ts';

// ── The month of sessions: say what the bar under the finger is ─────────────
const month = $('.month');
if (month) {
  const svg = need<SVGSVGElement>('svg', month), tip = need('.month-tip', month), picked = need<SVGPathElement>('.picked', month);
  const WHAT = { d: 'Done', m: 'Missed', b: 'Booked' };
  const clock = (t: string): string => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
  const day = (d: number): string => new Date(Date.UTC(2026, 11, d)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const show = (e: PointerEvent): void => {
    const box = svg.getBoundingClientRect(), x = ((e.clientX - box.left) / box.width) * WIDTH;
    const s = MONTH.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
    picked.setAttribute('d', `M${s.x} ${HEIGHT}V${HEIGHT - s.tall}`);
    tip.replaceChildren(Object.assign(document.createElement('b'), { textContent: `${s.member} with ${s.trainer}` }), `${day(s.day)}, ${clock(s.time)}, ${s.minutes} min. ${WHAT[s.state]}.`);
    tip.hidden = false;
    const middle = box.left + (s.x / WIDTH) * box.width - month.getBoundingClientRect().left, half = tip.offsetWidth / 2 + 12;
    tip.style.left = `${Math.min(month.clientWidth - half, Math.max(half, middle))}px`;
    tip.style.bottom = `${(s.tall / HEIGHT) * box.height + 14}px`;
  };
  const hide = (): void => { tip.hidden = true; picked.setAttribute('d', ''); };
  svg.addEventListener('pointermove', show);
  svg.addEventListener('pointerdown', show);
  svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
  document.addEventListener('pointerdown', (e) => { if (!svg.contains(e.target as Node)) hide(); });
}

// ── The evening: buttons for people without a trackpad or a finger ──────────
const reel = $('.reel');
if (reel) {
  const buttons = $$<HTMLButtonElement>('[data-reel]');
  const ends = (): void => {
    buttons[0].disabled = reel.scrollLeft < 8;
    buttons[1].disabled = reel.scrollLeft > reel.scrollWidth - reel.clientWidth - 8;
  };
  for (const b of buttons) b.addEventListener('click', () => {
    const card = need('li', reel).getBoundingClientRect().width + 20;
    reel.scrollBy({ left: Number(b.dataset.reel) * card * Math.max(1, Math.floor(reel.clientWidth / card) - 1), behavior: calm() ? 'auto' : 'smooth' });
  });
  reel.addEventListener('scroll', ends, { passive: true });
}

// ── The body: a picture until somebody touches it, and then the app's own 3D body ──
const stage = $('[data-stage]');
if (stage) {
  const card = need('[data-muscle]'), choices = $$<HTMLInputElement>('[name=muscle]'), layers = $$<HTMLInputElement>('[name=layer]', stage);
  const wake = need<HTMLButtonElement>('[data-wake]', stage), label = need('[data-wake-label]', stage), tools = need('[data-stage-tools]', stage);
  let body: Body | null = null, coming: Promise<void> | null = null, lit: string | null = 'chest', layer = 0;

  const deep = (to: number): void => { layer = to; layers[to].checked = true; };
  const pick = (key: string | null, side: 1 | -1 | null = null, latin?: string): void => {
    lit = key;
    const muscle = MUSCLES.find((m) => m.key === key);
    card.innerHTML = muscle ? about(muscle, latin) : '<p class="muscle-name"><b>Touch a muscle</b></p><p>Drag to turn, pinch to zoom.</p>';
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
    label.textContent = 'Fetching the body';
    try {
      const { start } = (await import(stage.dataset.script as string)) as typeof import('./body.ts');
      body = await start({
        box: need('[data-box]', stage), points: stage.dataset.points as string, relief: stage.dataset.relief as string, lit: 'chest',
        onTouch: (hit) => pick(hit?.key ?? null, hit?.side, hit?.name), onLost: () => lost('Touch to turn'),
      });
      stage.classList.replace('is-loading', 'is-live');
      wake.hidden = true;
      tools.hidden = false;
    } catch (error) {
      console.error('The 3D body did not start', error);
      lost('It didn’t load. Try again');
    }
  })();

  wake.addEventListener('click', async () => { await fetchBody(); body?.hello(); });
  const sparing = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  for (const c of choices) c.addEventListener('change', async () => {
    pick(c.value);
    if (body || sparing) return;
    await fetchBody();
    if (lit) pick(lit); // it may have changed while the body was on its way
  });
  for (const l of layers) l.addEventListener('change', () => {
    layer = Number(l.value);
    if (lit && !body?.shows(lit, layer)) pick(null);
    body?.show(layer);
  });
  need('[data-turn]', stage).addEventListener('click', () => body?.turn());
}

// ── The looks: the page wears whichever you pick, until you leave it ────────
const root = document.documentElement, photo = $<HTMLImageElement>('[data-look-shot]');
for (const input of $$<HTMLInputElement>('[name=look]')) {
  if (input.checked && input.value !== 'gold') need<HTMLInputElement>('[name=look][value=gold]').checked = true; // the browser remembered an old pick
  input.addEventListener('change', () => {
    const look = LOOKS.find((l) => l.id === input.value);
    if (!look) return;
    const wear = (): void => {
      for (const [part, colours] of [['p', look.p], ['f', look.f]] as const) for (const [name, value] of Object.entries(colours)) root.style.setProperty(`--${part}-${name}`, value);
      root.style.colorScheme = look.kind === 'Dark' ? 'dark' : 'light';
      $('meta[name=theme-color]')?.setAttribute('content', look.f.bg);
      const picture = photo?.closest('picture');
      if (photo && picture) {
        const name = look.id === 'gold' ? 'gym' : `look-${look.id}`;
        need<HTMLSourceElement>('source', picture).srcset = `/assets/screens/${name}-480.avif 480w, /assets/screens/${name}.avif 780w`;
        photo.src = `/assets/screens/${name}.webp`;
      }
    };
    if (document.startViewTransition && !calm()) document.startViewTransition(wear);
    else wear();
  });
}
