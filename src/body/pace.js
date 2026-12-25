// How finely to draw while the body moves. A fast phone draws every picture as fine as its screen. A slower one can't
// keep up with that, and the body would trail behind the finger, so there the moving pictures get coarser until it can.
// At rest it is always the full picture.
const SHARES = [0, 0.8, 0.65, 0.5]; // 0: straight onto the screen. Otherwise this part of its fineness, edges rounded off after
const LATE = 24;                    // a picture that comes after more milliseconds than this is late
const WATCH = 20, MANY = 0.3;       // out of this many pictures, this share of late ones is too many

// ms: how long one full picture takes here, on its own
export function createPace(ms = 0) {
  const first = ms > 45 ? 3 : ms > 30 ? 2 : ms > 22 ? 1 : 0;
  let step = first, before = 0, settled = false;
  let seen = -WATCH, late = 0, sum = 0; // the first ones don't count: the page is still opening
  return {
    get share() { return SHARES[step]; },
    // gap: milliseconds since the picture before
    count(gap) {
      if (settled || gap > 200 || ++seen <= 0) return;
      sum += gap;
      if (gap > LATE) late++;
      if (seen < WATCH) return;
      const mean = sum / seen, slow = late / seen > MANY;
      seen = late = sum = 0;
      if (!slow) return;
      before ||= mean;
      if (step < SHARES.length - 1) { step++; return; }
      // As coarse as it goes and no faster for it: the phone itself holds the screen back, to spare its battery.
      settled = true;
      if (mean > before * 0.85) step = first;
    },
  };
}
