// The camera round the 3D body: turning, zooming, flying to a muscle, and the change from one layer to the next.
// No drawing and no React in here. The page tells it what the fingers do and asks it, picture by picture, what to show.
import { lens, slope, SLOTS, tapOn } from './model';

const TURN = Math.PI * 2;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// the same direction, reached by the shorter way round
const nearest = (yaw, from) => yaw + Math.round((from - yaw) / TURN) * TURN;

const HOME = { yaw: 0, pitch: 0.05, x: 0, y: 0.835, z: 0.085 };
const TALL = 1.84, WIDE = 0.8;          // metres of room the whole body needs
const CLOSE = 0.8;                      // nearest the camera comes
const FLY = 6.5, GLIDE = 4.2;           // how quickly it gets somewhere: when sent, and when let go
const ROOM = { x: [-0.36, 0.36], y: [0.05, 1.66], z: [-0.25, 0.42] }; // where it can be made to look
const MEANT = 14;                       // pixels the finger that is left after a pinch has to go before it turns the body
const SWEEP_MS = 1000, LIGHT_MS = 260, FLASH_MS = 800;

// Something that moves to where it is sent and slows down before it gets there, even when it is sent elsewhere halfway.
const mover = value => ({ at: value, to: value, speed: 0, pull: FLY });
function step(m, s) {
  const gap = m.at - m.to, push = m.speed + m.pull * gap, fade = Math.exp(-m.pull * s);
  m.at = m.to + (gap + push * s) * fade;
  m.speed = (push - m.pull * (gap + push * s)) * fade;
}
const still = (m, eps) => Math.abs(m.at - m.to) < eps && Math.abs(m.speed) < eps * 4;

// website: `still` starts where the picture on the page left off, without the small turn it comes in with
export function createStage(model, { calm = false, still: quiet = false } = {}) {
  let width = 1, height = 1, free = { top: 0, bottom: 0 };
  let layer = 0, from = 0, sweepAt = null, picked = null, side = 1, flashAt = null, last = null, hand = null, awake = true, entered = false;
  let aim = { tall: TALL, wide: WIDE }; // what has to fit in the picture; null once a hand has moved it
  const cam = Object.fromEntries(Object.entries({ ...HOME, dist: 5, pad: 0 }).map(([k, v]) => [k, mover(v)]));
  const lit = new Float32Array(SLOTS.length), wanted = new Float32Array(SLOTS.length);
  let dim = 0;

  const aspect = () => width / height;
  const open = () => clamp((height - free.top - free.bottom) / height, 0.2, 1);  // the share of the height nothing covers
  const padOf = () => (free.bottom - free.top) / height;
  const far = (tall, wide) => Math.max(tall / (2 * slope(aspect()) * open()), wide / (2 * slope(aspect()) * aspect()));
  const home = () => far(TALL, WIDE);
  const fit = () => clamp(far(aim.tall, aim.wide), CLOSE, home());
  const perPixel = (dist = cam.dist.at) => 2 * slope(aspect()) * dist / height;  // metres a pixel stands for, at the body
  const view = () => lens({ yaw: cam.yaw.at, pitch: cam.pitch.at, dist: cam.dist.at, x: cam.x.at, y: cam.y.at, z: cam.z.at }, aspect(), cam.pad.at);
  const send = (to, pull = FLY) => { for (const k in to) { cam[k].to = to[k]; cam[k].pull = calm ? 1000 : pull; } awake = true; };
  const near = () => clamp((home() - cam.dist.at) / (home() * 0.5), 0, 1);       // 0 the whole body, 1 close up

  // Where to look, so that what was under one spot of the picture comes under another, also when the distance changed.
  // which: 'at' where the camera is, 'to' where it is going
  function carry(which, a, before, b, after) {
    const { right, up } = view(), cx = width / 2, cy = height / 2 * (1 - cam.pad.at);
    const side = (a.x - cx) * before - (b.x - cx) * after, down = (a.y - cy) * before - (b.y - cy) * after;
    return Object.fromEntries(['x', 'y', 'z'].map((k, i) => [k, clamp(cam[k][which] + right[i] * side - up[i] * down, ...ROOM[k])]));
  }

  function goHome() {
    aim = { tall: TALL, wide: WIDE };
    send({ ...HOME, yaw: nearest(Math.cos(cam.yaw.to) >= 0 ? 0 : Math.PI, cam.yaw.at), dist: home() });
  }

  // Fly to a group. tapped: the side of the body the finger was on, when it was a finger. Then the body turns only as
  // far as it must, so the muscle under the finger stays where the eye is.
  function goTo(key, tapped) {
    const p = model.places[key];
    const facing = Math.abs(p.yaw);
    let yaw, x;
    if (tapped) {
      side = tapped;
      const best = nearest(p.yaw * side, cam.yaw.at), off = cam.yaw.at - best, room = 0.7;
      yaw = best + clamp(off, -room, room); x = p.x * side * 0.55;
    } else if (facing < 0.95) { yaw = nearest(p.yaw * 0.45, cam.yaw.at); x = 0; side = 1; }                       // on the front: both of them
    else if (facing > 2.2) { yaw = nearest(Math.PI - (Math.PI - facing) * 0.45, cam.yaw.at); x = 0; side = 1; }   // on the back
    else {                                                                                                     // on the side: the nearer one
      const a = nearest(p.yaw, cam.yaw.at), b = nearest(-p.yaw, cam.yaw.at);
      side = Math.abs(a - cam.yaw.at) <= Math.abs(b - cam.yaw.at) ? 1 : -1;
      yaw = side > 0 ? a : b; x = p.x * side * 0.55;
    }
    aim = { tall: Math.max(0.52, p.tall * 1.45), wide: Math.max(0.5, x ? 0.5 : p.wide * 1.25) };
    send({ yaw, x, y: clamp(p.y, 0.14, 1.52), z: p.z * 0.5 + HOME.z * 0.5, pitch: HOME.pitch, dist: fit() });
  }

  return {
    get layer() { return layer; },
    get picked() { return picked; },
    get side() { return side; },
    view,
    // free: how many pixels the page's own things cover at the top and at the bottom
    resize(w, h, covered) {
      const first = !entered;
      width = Math.max(1, w); height = Math.max(1, h); free = covered ?? free;
      cam.pad.to = padOf(); cam.pad.pull = calm ? 1000 : FLY;
      if (first) {
        entered = true;
        cam.pad.at = cam.pad.to; cam.dist.at = cam.dist.to = home();
        // it comes in with a small turn, which says "this is not a picture" better than words
        if (!calm && !quiet) { cam.yaw.at = -0.75; cam.dist.at *= 1.14; for (const k of ['yaw', 'dist']) cam[k].pull = 3.2; }
      } else if (aim) { cam.dist.to = fit(); cam.dist.pull = calm ? 1000 : FLY; }
      awake = true;
    },
    // key: a muscle group, or null for none. tapped: 1 or -1, the side of the body the finger was on.
    // website: stay lights it without going there.
    pick(key, tapped = null, stay = false) {
      const again = key === picked;
      picked = key; wanted.fill(0);
      if (!key) { goHome(); return; }
      wanted[SLOTS.indexOf(key)] = 1;
      const p = model.places[key];
      if (!p.layers[layer]) this.show(p.layer);
      if (!again) flashAt = calm ? null : 0;
      if (stay) awake = true;
      else goTo(key, tapped);
    },
    show(next) {
      if (next === layer) return;
      from = layer; layer = next; sweepAt = calm ? null : 0; awake = true;
    },
    // Front to back and back again.
    turn() {
      const now = Math.cos(cam.yaw.to) >= 0 ? Math.PI : 0;
      send({ yaw: nearest(now, cam.yaw.to + 0.01) });
    },
    home() { goHome(); },
    // website: a small turn, which says "this is not a picture" better than words.
    hello() { send({ yaw: cam.yaw.to - 0.55 }, 2.6); },

    // ---- fingers ----
    // touches: [{ x, y, id }], in pixels from the top left of the picture. The first call is the finger going down.
    grab(touches) {
      if (!touches.length) { hand = null; return; }
      const [a, b] = touches, who = touches.map(t => t.id).join();
      const x = b ? (a.x + b.x) / 2 : a.x, y = b ? (a.y + b.y) / 2 : a.y, spread = b ? Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) : 0;
      if (hand?.who !== who) {
        // a hand on the body stops it where it is
        for (const k in cam) if (k !== 'pad') { cam[k].to = cam[k].at; cam[k].speed = 0; }
        // Of two fingers one always lifts a moment before the other. What the other does then is not meant as a turn.
        hand = { who, x, y, spread, startX: x, startY: y, startSpread: spread, moved: hand?.moved ?? 0, many: !!b || !!hand?.many, waits: !b && !!hand?.many };
        awake = true;
        return;
      }
      const dx = x - hand.x, dy = y - hand.y, metre = perPixel(), close = near(), gone = Math.hypot(x - hand.startX, y - hand.startY);
      hand.moved = Math.max(hand.moved, gone + Math.abs(spread - hand.startSpread));
      if (hand.moved > 9) aim = null;
      if (b) {
        // what is between the fingers stays between them
        cam.dist.to = cam.dist.at = clamp(cam.dist.at * hand.spread / spread, CLOSE, home() * 1.12);
        const to = carry('at', hand, metre, { x, y }, perPixel());
        for (const k in to) cam[k].to = cam[k].at = to[k];
      } else if (hand.waits && gone < MEANT) {
        awake = true;
      } else {
        hand.waits = false;
        const turn = dx * Math.min(0.0095, metre / 0.2);
        cam.yaw.to = cam.yaw.at = cam.yaw.at - turn;
        // up and down tilts the whole body; close up it moves along it instead
        cam.pitch.to = cam.pitch.at = clamp(cam.pitch.at + dy * 0.0042 * (1 - close * 0.8), -0.42, 0.62);
        cam.y.to = cam.y.at = clamp(cam.y.at + dy * metre * close, ...ROOM.y);
      }
      Object.assign(hand, { x, y, spread });
      awake = true;
    },
    // Fingers off. Gives back true when it was a tap and not a move.
    // speed: pixels a second the finger was going sideways
    release(speed = 0) {
      const tap = !!hand && hand.moved < 9 && !hand.many;
      if (hand && !hand.many && !tap && !calm) {
        const v = clamp(-speed * Math.min(0.0095, perPixel() / 0.2), -9, 9);
        cam.yaw.pull = GLIDE; cam.yaw.speed = v; cam.yaw.to = cam.yaw.at + v / GLIDE;
      }
      hand = null; awake = true;
      if (!tap && cam.dist.at > home() * 0.93 && !picked) { aim = { tall: TALL, wide: WIDE }; send({ dist: home(), x: HOME.x, y: HOME.y, z: HOME.z }); }
      return tap;
    },
    // A mouse wheel or a trackpad. by: above 1 is further away. spot: { x, y } of the arrow, which stays on what it is on.
    zoom(by, spot) {
      const before = perPixel(cam.dist.to);
      cam.dist.to = clamp(cam.dist.to * by, CLOSE, home()); cam.dist.pull = 11; awake = true;
      const whole = cam.dist.to > home() * 0.96;
      aim = whole ? { tall: TALL, wide: WIDE } : null;
      if (whole) send({ x: HOME.x, y: HOME.y, z: HOME.z });
      else if (spot) send(carry('to', spot, before, spot, perPixel(cam.dist.to)), 11);
    },
    // What is under a finger: { part, side, at } or null.
    under: (x, y) => tapOn(model, layer, view(), x, y, width, height),

    // ---- picture by picture ----
    get awake() { return awake; },
    // now: milliseconds. Gives back what to draw.
    next(now) {
      const ms = last === null ? 16 : clamp(now - last, 1, 50);
      last = now;
      let busy = !!hand;
      for (const k in cam) {
        const eps = k === 'yaw' || k === 'pitch' ? 0.0006 : 0.0005;
        if (hand && k !== 'pad') continue;
        step(cam[k], ms / 1000);
        if (still(cam[k], eps)) { cam[k].at = cam[k].to; cam[k].speed = 0; } else busy = true;
      }
      const slide = (x, to) => { const by = calm ? 1 : ms / LIGHT_MS; const y = x < to ? Math.min(to, x + by) : Math.max(to, x - by); if (y !== to) busy = true; return y; };
      for (let i = 0; i < lit.length; i++) lit[i] = slide(lit[i], wanted[i]);
      dim = slide(dim, picked ? 1 : 0);
      let sweep = 1, flash = 0;
      if (sweepAt !== null) { sweepAt += ms; sweep = ease(Math.min(1, sweepAt / SWEEP_MS)); if (sweepAt >= SWEEP_MS) sweepAt = null; else busy = true; }
      if (flashAt !== null) { flashAt += ms; const t = flashAt / FLASH_MS; if (t >= 1) flashAt = null; else { flash = Math.sin(Math.PI * Math.sqrt(t)) * (1 - t); busy = true; } }
      awake = busy;
      if (!busy) last = null;
      return { view: view(), layer, from, sweep, lit, dim, flash };
    },
  };
}
