// The 3D body on a web page: draws while something moves, and turns fingers, mouse and wheel into orders for the camera.
// A browser runs it in the app's own page (Canvas3D.web.js), a phone in a small page inside the app (inside.js). So it is
// the same everywhere, and uses nothing but what every browser has.
import { createEngine } from './engine';
import { nameOf, readModel } from './model';
import { createPace } from './pace';
import { createStage } from './stage';

const STYLE = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none;outline:0;'
  + 'user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;';
const css = c => `rgb(${c.map(x => Math.round(x * 255)).join()})`;

// box       the element to fill
// colours   from sceneColours
// covered   { top, bottom }: pixels of it that lie under the page's own things
// say       (name, data): 'ready' when there is a body to see, 'tap' { key, side, name } or null, 'fail' why
// inPage    website: it is one part of a page that scrolls. One finger up or down and the wheel move the page, not the body.
export function createPlayer({ box, model, relief, colours, covered, label, say, inPage = false }) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = `${inPage ? STYLE.replace('touch-action:none', 'touch-action:pan-y') : STYLE}background:${css(colours.back)}`;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  box.appendChild(canvas);
  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
  const stage = createStage(model, { calm: matchMedia('(prefers-reduced-motion: reduce)').matches, still: inPage });
  let engine = null, pace = null, width = 0, height = 0; // pace: known once a picture has been timed
  let next = 0, last = 0, drawn = 0, extra = 0, over = false; // next: the picture that has been asked for

  const run = () => { if (!next && engine && width) next = requestAnimationFrame(frame); };
  const draw = (f, share) => engine.draw({ ...f, width: canvas.width, height: canvas.height, colours, share });
  const fail = e => { if (!over) { stop(); say('fail', String(e?.message ?? e)); } };

  // now: the moment the screen shows this picture. Counting from there, and not from when this runs, makes every step even.
  function frame(now) {
    next = 0;
    if (!engine) return;
    try {
      const f = stage.next(now), moving = stage.awake;
      if (moving && last) pace?.count(now - last);
      last = moving ? now : 0;
      draw(f, (moving && pace?.share) || 0); // at rest there is all the time in the world
      if (moving || extra-- > 0) run();
      if (++drawn === 2) say('ready');
    } catch (e) { fail(e); }
  }

  // How long one full picture takes here, in milliseconds. Reading one dot of it back means waiting until it is done.
  function measure() {
    const still = createStage(model, { calm: true }), dot = new Uint8Array(4);
    still.resize(width, height, covered);
    const f = still.next(0), once = () => { draw(f, 0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); };
    once(); // the first has everything to set up
    const start = performance.now();
    once(); once();
    return (performance.now() - start) / 2;
  }

  // As many dots as the screen has. A new size empties the picture, so it is drawn again before anybody sees that.
  function fit() {
    const r = canvas.getBoundingClientRect(), w = Math.round(r.width * devicePixelRatio), h = Math.round(r.height * devicePixelRatio);
    if (over || !w || !h || (r.width === width && r.height === height)) return;
    ({ width, height } = r);
    canvas.width = w; canvas.height = h;
    stage.resize(width, height, covered);
    if (!engine) return;
    try { pace ??= createPace(measure()); } catch (e) { fail(e); return; }
    cancelAnimationFrame(next);
    frame(performance.now());
  }

  function begin() {
    engine = createEngine(gl, model);
    if (relief) engine.showRelief(relief);
    extra = 2;
    run();
  }

  // ---- fingers ----
  let at = null; // the first finger: where it was last, when, and how fast it was going sideways
  // list: the fingers on the body now, none when the last one has gone. sure: false when the phone took them away.
  function hand(list, time, sure = true) {
    if (!list.length) {
      const tap = stage.release(sure && at && time - at.time < 90 ? at.speed : 0);
      if (tap && sure && at) { const hit = stage.under(at.x, at.y); say('tap', hit && { key: hit.part.region, side: hit.side, name: nameOf(model, hit.part.region, hit.part) }); }
      at = null;
    } else {
      const r = canvas.getBoundingClientRect(), spots = Array.from(list).slice(0, 2).map(t => ({ id: t.identifier, x: t.clientX - r.left, y: t.clientY - r.top }));
      const [a] = spots, on = at?.id === a.id && spots.length === 1;
      at = { ...a, time, speed: on ? at.speed * 0.55 + (a.x - at.x) / Math.max(6, time - at.time) * 1000 * 0.45 : 0 };
      stage.grab(spots);
    }
    run();
  }

  const undo = [];
  const on = (where, names, f) => names.split(' ').forEach(name => { where.addEventListener(name, f, { passive: false }); undo.push(() => where.removeEventListener(name, f)); });
  on(canvas, 'touchstart touchmove touchend touchcancel', e => {
    // or the page would scroll, zoom or select. In a page one finger may still scroll it, but no click must follow a touch.
    if (e.cancelable && (!inPage || e.type === 'touchend' || e.touches.length > 1)) e.preventDefault();
    hand(e.targetTouches, e.timeStamp, e.type !== 'touchcancel');
  });
  let held = false;
  const mouse = e => [{ identifier: 'mouse', clientX: e.clientX, clientY: e.clientY }];
  on(canvas, 'mousedown', e => { if (e.button) return; e.preventDefault(); held = true; hand(mouse(e), e.timeStamp); });
  on(window, 'mousemove', e => { if (held) hand(mouse(e), e.timeStamp); });
  on(window, 'mouseup', e => { if (held) { held = false; hand([], e.timeStamp); } });
  // the wheel of a mouse, and two fingers on a trackpad
  on(canvas, 'wheel', e => {
    if (inPage && !e.ctrlKey) return; // only a pinch on a trackpad zooms there
    e.preventDefault();
    const r = canvas.getBoundingClientRect(), by = Math.max(-120, Math.min(120, e.deltaY * (e.ctrlKey ? 7 : 1)));
    stage.zoom(Math.exp(by * 0.0018), { x: e.clientX - r.left, y: e.clientY - r.top });
    run();
  });
  on(document, 'visibilitychange', () => { if (document.visibilityState === 'visible') { last = 0; extra = 2; run(); } });
  // A phone may take the graphics away for a while, for instance when another app needs them.
  on(canvas, 'webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(next); next = 0; engine = null; });
  on(canvas, 'webglcontextrestored', () => { try { begin(); } catch (e) { fail(e); } });

  const watch = new ResizeObserver(fit);
  function stop() {
    over = true;
    cancelAnimationFrame(next);
    watch.disconnect();
    undo.forEach(f => f());
    engine = null;
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // a browser only keeps a few of these at a time
    canvas.remove();
  }

  try {
    if (!gl) throw new Error('No 3D here');
    begin();
    watch.observe(canvas); // tells the size at once, and the first picture follows from that
  } catch (e) { fail(e); }

  return {
    pick(key, side, stay) { stage.pick(key, side, stay); run(); },
    hello() { stage.hello(); run(); },
    show(layer) { stage.show(layer); run(); },
    turn() { stage.turn(); run(); },
    colours(now) { colours = now; canvas.style.background = css(now.back); extra = 1; run(); },
    cover(now) {
      if (now.top === covered.top && now.bottom === covered.bottom) return;
      covered = now;
      if (width) stage.resize(width, height, covered);
      run();
    },
    stop,
  };
}

let model = null; // unpacking it takes a moment, so it is kept

// Unpacks the body and starts it. parts: { meta, points, relief }, as load.js gives them. rest: as above.
export async function openBody(parts, rest) {
  const picture = new Image();
  picture.src = parts.relief;
  const relief = await picture.decode().then(() => picture, () => null); // without it the muscles are only smoother
  model ??= readModel(parts.meta, parts.points);
  return createPlayer({ ...rest, model, relief });
}
