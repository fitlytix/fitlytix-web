// Everything in the little gym that is not a person: the phone it stands on, the racks, the benches, the weights. All of it
// is made from boxes, tubes and discs when the page opens, so none of it has to be downloaded.
import { add, cross, mul, sub, unit, type V3 } from './rig.ts';

export const INK = { steel: 0, frame: 1, bright: 2, pad: 3, rubber: 4, pale: 5, leaf: 6, pot: 7, metal: 8, black: 9, lens: 10, white: 11, deep: 12 } as const;
export type Ink = (typeof INK)[keyof typeof INK];
export const INKS = 13;

/** Collects points (place, slope, colour) and the faces between them. */
export class Heap {
  points: number[] = [];
  faces: number[] = [];
  marks: Record<string, [number, number]> = {};
  private open = 0;
  get count(): number { return this.points.length / 7; }
  point(p: V3, n: V3, ink: number): number { this.points.push(...p, ...n, ink); return this.count - 1; }
  face(...i: number[]): void { this.faces.push(...i); }
  /** Everything added since the last mark gets this name, and can be drawn by itself. */
  mark(name: string): void { this.marks[name] = [this.open, this.faces.length - this.open]; this.open = this.faces.length; }

  /** A box with its edges taken off. `yaw` turns it round, `tip` leans it. */
  box(at: V3, size: V3, ink: Ink, r = 0.02, yaw = 0, tip = 0): void {
    const h = mul(size, 0.5), e = Math.min(r, h[0], h[1], h[2]), c = Math.cos(yaw), s = Math.sin(yaw), ct = Math.cos(tip), st = Math.sin(tip);
    const place = (v: V3): V3 => { const y = v[1] * ct - v[2] * st, z = v[1] * st + v[2] * ct; return [v[0] * c + z * s, y, -v[0] * s + z * c]; };
    for (let axis = 0; axis < 3; axis++) for (const way of [1, -1]) {
      const u = (axis + 1) % 3, w = (axis + 2) % 3, first = this.count, lines = (x: number): number[] => [-x, -(x - e), x - e, x];
      for (const a of lines(h[u])) for (const b of lines(h[w])) {
        const p: V3 = [0, 0, 0]; p[axis] = h[axis] * way; p[u] = a; p[w] = b;
        const inner = p.map((v, i) => Math.max(-(h[i] - e), Math.min(h[i] - e, v))) as V3, n = unit(sub(p, inner));
        this.point(add(at, place(add(inner, mul(n, e)))), place(n), ink);
      }
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const q = first + i * 4 + j; if (way > 0) this.face(q, q + 4, q + 5, q, q + 5, q + 1); else this.face(q, q + 5, q + 4, q, q + 1, q + 5); }
    }
  }
  /** A tube or disc from a to b. Its rims are rounded by `soft`. */
  tube(a: V3, b: V3, r: number, ink: Ink, sides = 10, soft = Math.min(r * 0.3, 0.02), r2 = r): void {
    const dir = unit(sub(b, a)), u = unit(cross(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), w = cross(dir, u);
    const ring = (c: V3, rad: number, up: number): number => { const first = this.count; for (let i = 0; i < sides; i++) { const t = (i / sides) * 2 * Math.PI, out = add(mul(u, Math.cos(t)), mul(w, Math.sin(t))); this.point(add(c, mul(out, rad)), unit(add(mul(out, 1 - Math.abs(up)), mul(dir, up))), ink); } return first; };
    const rings = [ring(a, r - soft, -1), ring(add(a, mul(dir, soft)), r, -0.12), ring(add(b, mul(dir, -soft)), r2, 0.12), ring(b, r2 - soft, 1)];
    for (let k = 0; k < 3; k++) for (let i = 0; i < sides; i++) { const j = (i + 1) % sides, p = rings[k], q = rings[k + 1]; this.face(p + i, p + j, q + j, p + i, q + j, q + i); }
    for (let i = 1; i < sides - 1; i++) { this.face(rings[0], rings[0] + i + 1, rings[0] + i); this.face(rings[3], rings[3] + i, rings[3] + i + 1); }
  }
  ball(c: V3, r: V3 | number, ink: Ink, across = 10, down = 7): void {
    const s: V3 = typeof r === 'number' ? [r, r, r] : r, first = this.count;
    for (let i = 0; i <= down; i++) for (let j = 0; j <= across; j++) { const a = (i / down) * Math.PI, b = (j / across) * 2 * Math.PI, n: V3 = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; this.point([c[0] + n[0] * s[0], c[1] + n[1] * s[1], c[2] + n[2] * s[2]], unit([n[0] / s[0], n[1] / s[1], n[2] / s[2]]), ink); }
    for (let i = 0; i < down; i++) for (let j = 0; j < across; j++) { const q = first + i * (across + 1) + j; this.face(q, q + 1, q + across + 2, q, q + across + 2, q + across + 1); }
  }
  /** Rings of points, one inside the other, joined up. Each ring: its points, how much its slope looks outwards and up. */
  rings(rings: { line: V3[]; out: number; up: number }[], ink: Ink): void {
    const n = rings[0].line.length, first = this.count;
    for (const { line, out, up } of rings) line.forEach((p, i) => { const along = sub(line[(i + 1) % n], line[(i + n - 1) % n]), side = unit([along[2], 0, -along[0]]); this.point(p, unit([side[0] * out, up, side[2] * out]), ink); });
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = first + k * n, b = a + n; this.face(a + i, a + j, b + j, a + i, b + j, b + i); }
  }
  /** A flat shape lying down. */
  flat(line: V3[], ink: Ink): void { const first = this.count; for (const p of line) this.point(p, [0, 1, 0], ink); for (let i = 1; i < line.length - 1; i++) this.face(first, first + i, first + i + 1); }
}

// ── The phone, in metres: its screen is 5.6 m wide here ─────────────────────
export const PT = 5.6 / 402, WIDE = 402 * PT, LONG = 874 * PT, THICK = 52.8 * PT;
/** The outline of the phone or its screen, `inset` points in from the outside. Corners as in tools/phone.ts. Runs so that up is out. */
export function outline(inset: number, y: number): V3[] {
  const w = 217 - inset, h = 453 - inset, r = Math.max(8, 78 - inset), out: V3[] = [];
  const curves = [[[1.528665, 0], [1.088493, 0], [0.868407, 0], [0.631494, 0.074911]], [[0.631494, 0.074911], [0.372824, 0.16906], [0.16906, 0.372824], [0.074911, 0.631494]], [[0.074911, 0.631494], [0, 0.868407], [0, 1.088493], [0, 1.528665]]];
  const corner: [number, number][] = [];
  curves.forEach((c, k) => { for (let i = 0; i < 5; i++) { const t = i / 5, a = (1 - t) ** 3, b = 3 * t * (1 - t) ** 2, d = 3 * t * t * (1 - t), e = t ** 3; corner.push([0, 1].map((m) => a * c[0][m] + b * c[1][m] + d * c[2][m] + e * c[3][m]) as [number, number]); } if (k === 2) corner.push([0, 1.528665]); });
  const put = (x: number, z: number): void => { out.push([x * PT, y, z * PT]); };
  for (const [a, b] of corner) put(-w + a * r, -h + b * r);
  for (const [a, b] of [...corner].reverse()) put(-w + a * r, h - b * r);
  for (const [a, b] of corner) put(w - a * r, h - b * r);
  for (const [a, b] of [...corner].reverse()) put(w - a * r, -h + b * r);
  return out;
}
const pill = (x: number, z: number, w: number, h: number, y: number): V3[] => { const r = h / 2, out: V3[] = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; out.push([(x + w / 2 - r + r * Math.sin(a)) * PT, y, (z + r * Math.cos(a)) * PT]); } for (let i = 0; i <= 10; i++) { const a = Math.PI + (i / 10) * Math.PI; out.push([(x - w / 2 + r + r * Math.sin(a)) * PT, y, (z + r * Math.cos(a)) * PT]); } return out; };

export function phone(g: Heap): void {
  const T = THICK;
  g.rings([{ line: outline(9, -T), out: 0.3, up: -1 }, { line: outline(2, -T + 0.06), out: 1, up: -0.45 }, { line: outline(0, -T + 0.16), out: 1, up: 0 }, { line: outline(0, -0.12), out: 1, up: 0 }, { line: outline(1.6, -0.045), out: 1, up: 0.5 }, { line: outline(4.4, -0.008), out: 0.35, up: 1 }, { line: outline(7.5, 0), out: 0, up: 1 }], INK.metal);
  g.rings([{ line: outline(7.5, 0.001), out: 0, up: 1 }, { line: outline(16, 0.001), out: 0, up: 1 }], INK.black);
  const iz = -437 + 14 + 18.5;
  g.flat(pill(0, iz, 126, 37, 0.006), INK.black);
  g.flat(pill(44.5, iz, 14, 14, 0.009), INK.rubber); g.flat(pill(44.5, iz, 9.6, 9.6, 0.012), INK.lens);
  // The buttons, the camera control, and along the bottom the plug, the screws and what the sound comes out of.
  const side = (x: number, z: number, tall: number): void => g.box([x * 217.6 * PT, -T / 2, z * PT], [0.05, 0.2, tall * PT], INK.metal, 0.02);
  side(-1, -453 + 168 + 16, 33); side(-1, -453 + 234 + 32, 64); side(-1, -453 + 313 + 32, 64); side(1, -453 + 258 + 51, 102); side(1, -453 + 562 + 37, 74);
  const end = 453 * PT + 0.004, hole = (x: number, w: number, h: number, ink: Ink): void => { const y = -T / 2; g.box([x * PT, y, end - 0.02], [w * PT, h * PT, 0.05], ink, Math.min(w, h) * PT * 0.48); };
  hole(0, 54, 17, INK.black); hole(-44, 9, 9, INK.rubber); hole(44, 9, 9, INK.rubber);
  for (let i = 0; i < 6; i++) hole(70 + i * 13, 7, 7, INK.black);
  for (let i = 0; i < 3; i++) hole(-70 - i * 13, 7, 7, INK.black);
}

// ── What stands on it ───────────────────────────────────────────────────────
const plate = (g: Heap, x: number, r: number, wide: number, ink: Ink): void => { g.tube([x - wide / 2, 0, 0], [x + wide / 2, 0, 0], r, ink, 22, 0.018); g.tube([x - wide / 2 - 0.006, 0, 0], [x + wide / 2 + 0.006, 0, 0], r * 0.3, INK.steel, 12, 0.006); };
/** What people hold, each round its own middle. */
export function props(g: Heap): void {
  g.tube([-0.98, 0, 0], [0.98, 0, 0], 0.017, INK.steel, 8, 0.004);
  for (const s of [1, -1]) { plate(g, 0.71 * s, 0.235, 0.075, INK.bright); plate(g, 0.8 * s, 0.19, 0.055, INK.frame); g.tube([0.845 * s - 0.02, 0, 0], [0.845 * s + 0.02, 0, 0], 0.04, INK.steel, 10); }
  g.mark('bar');
  g.tube([-0.1, 0, 0], [0.1, 0, 0], 0.018, INK.steel, 8, 0.004);
  for (const s of [1, -1]) g.tube([0.115 * s - 0.042, 0, 0], [0.115 * s + 0.042, 0, 0], 0.074, INK.bright, 14, 0.018);
  g.mark('bell');
  g.ball([0, -0.19, 0], [0.105, 0.1, 0.105], INK.bright, 16, 10);
  for (let i = 0; i < 8; i++) { const p = (k: number): V3 => { const a = Math.PI * (k / 8) * 1.1 - 0.15; return [0.078 * Math.cos(a), -0.085 + 0.088 * Math.sin(a), 0]; }; g.tube(p(i), p(i + 1), 0.018, INK.frame, 8, 0.002); }
  g.mark('kettle');
  g.tube([-0.56, 0, 0], [0.56, 0, 0], 0.016, INK.steel, 8, 0.004); for (const s of [1, -1]) { g.tube([0.56 * s, 0, 0], [0.7 * s, -0.07, 0], 0.016, INK.steel, 8, 0.004); g.tube([0.3 * s, 0, 0], [0.5 * s, 0, 0], 0.024, INK.rubber, 10); }
  g.mark('grip');
  g.box([0, 0, 0], [0.084, 0.012, 0.172], INK.metal, 0.012); g.box([0, 0.0066, 0], [0.074, 0.004, 0.16], INK.bright, 0.002);
  g.mark('phone');
}
const put = (g: Heap, at: V3, yaw: number, make: (k: Heap) => void): void => {
  const k = new Heap(); make(k); const c = Math.cos(yaw), s = Math.sin(yaw), base = g.count, spun = (x: number, z: number): [number, number] => [x * c + z * s, -x * s + z * c];
  for (let i = 0; i < k.points.length; i += 7) { const q = k.points, [x, z] = spun(q[i], q[i + 2]), [nx, nz] = spun(q[i + 3], q[i + 5]); g.point([x + at[0], q[i + 1] + at[1], z + at[2]], [nx, q[i + 4], nz], q[i + 6]); }
  g.face(...k.faces.map((f) => f + base));
};
const rack = (g: Heap): void => {
  for (const x of [0.62, -0.62]) {
    for (const z of [0.12, -0.92]) g.box([x, 1.13, z], [0.075, 2.26, 0.075], INK.frame, 0.012);
    g.box([x, 0.035, -0.36], [0.085, 0.07, 1.34], INK.frame, 0.015); g.box([x, 2.225, -0.4], [0.075, 0.075, 1.04], INK.frame, 0.012);
    g.box([x, 0.62, -0.4], [0.045, 0.06, 1.0], INK.bright, 0.012); g.box([x, 1.3, 0.185], [0.05, 0.09, 0.07], INK.bright, 0.012);
    for (const y of [0.5, 0.95]) { g.tube([x * 1.04, y, -0.93], [x * 1.42, y, -0.93], 0.022, INK.steel, 8); g.tube([x * 1.1, y, -0.93], [x * 1.18, y, -0.93], 0.2, y < 0.6 ? INK.bright : INK.frame, 20, 0.016); g.tube([x * 1.2, y, -0.93], [x * 1.27, y, -0.93], 0.2, INK.frame, 20, 0.016); }
  }
  g.box([0, 2.225, 0.12], [1.24, 0.075, 0.075], INK.frame, 0.012); g.box([0, 2.225, -0.92], [1.24, 0.075, 0.075], INK.frame, 0.012); g.tube([-0.6, 2.13, -0.2], [0.6, 2.13, -0.2], 0.02, INK.steel, 8);
};
const benchPress = (g: Heap): void => {
  g.box([0, 0.425, -0.02], [0.32, 0.085, 1.3], INK.pad, 0.035); g.box([0, 0.36, -0.02], [0.09, 0.07, 1.2], INK.frame, 0.012);
  for (const z of [0.5, -0.5]) { g.box([0, 0.19, z], [0.075, 0.34, 0.075], INK.frame, 0.012); g.box([0, 0.028, z], [0.56, 0.056, 0.085], INK.frame, 0.015); }
  for (const x of [0.52, -0.52]) { g.box([x, 0.56, -0.56], [0.07, 1.12, 0.07], INK.frame, 0.012); g.box([x, 0.03, -0.56], [0.09, 0.06, 0.5], INK.frame, 0.015); g.box([x, 1.06, -0.5], [0.05, 0.07, 0.09], INK.bright, 0.012); }
  g.box([0, 0.3, -0.56], [1.04, 0.06, 0.06], INK.frame, 0.012);
};
const treadmill = (g: Heap): void => {
  g.box([0, 0.105, 0.05], [0.84, 0.17, 1.9], INK.frame, 0.05); g.box([0, 0.192, 0.0], [0.54, 0.012, 1.68], INK.rubber, 0.005);
  for (const x of [0.36, -0.36]) { g.box([x, 0.2, 0.02], [0.1, 0.03, 1.74], INK.bright, 0.012); g.tube([x, 0.14, 0.82], [x * 1.02, 1.22, 0.98], 0.034, INK.frame, 10); g.tube([x * 1.02, 1.02, 0.96], [x * 1.02, 0.99, 0.42], 0.026, INK.steel, 10); }
  g.box([0, 1.28, 0.99], [0.82, 0.1, 0.12], INK.frame, 0.03); g.box([0, 1.46, 1.03], [0.6, 0.36, 0.045], INK.frame, 0.03, 0, -0.16); g.box([0, 1.465, 1.002], [0.52, 0.28, 0.01], INK.bright, 0.004, 0, -0.16);
};
const bells = (g: Heap): void => {
  for (const x of [0.98, -0.98]) { g.box([x, 0.44, -0.04], [0.07, 0.86, 0.07], INK.frame, 0.012, 0, -0.16); g.box([x, 0.03, 0.02], [0.09, 0.06, 0.56], INK.frame, 0.015); }
  [[0.33, 0.12], [0.74, -0.04]].forEach(([y, z], row) => {
    g.box([0, y, z], [1.98, 0.04, 0.3], INK.frame, 0.012, 0, 0.26);
    for (let i = 0; i < 7; i++) { const x = -0.8 + i * 0.267, r = 0.062 + 0.004 * (row ? i : 6 - i) * 0.8, y2 = y + r + 0.03; g.tube([x, y2 - 0.02, z - 0.1], [x, y2 + 0.012, z + 0.1], 0.016, INK.steel, 8, 0.003); for (const s of [1, -1]) g.tube([x, y2 - 0.004 + 0.018 * -s, z + 0.075 * s - 0.028], [x, y2 - 0.004 + 0.018 * -s, z + 0.075 * s + 0.044], r, (i + row) % 3 === 0 ? INK.bright : INK.rubber, 14, 0.014); }
  });
};
const platform = (g: Heap): void => { g.box([0, 0.022, 0.05], [2.3, 0.044, 1.55], INK.rubber, 0.02); g.box([0, 0.026, 0.05], [1.02, 0.046, 1.5], INK.pale, 0.008); };
const cable = (g: Heap): void => {
  g.box([0, 0.03, -0.72], [0.95, 0.06, 0.5], INK.frame, 0.02); for (const x of [0.4, -0.4]) g.box([x, 1.12, -0.78], [0.08, 2.24, 0.09], INK.frame, 0.014);
  g.box([0, 2.23, -0.4], [0.11, 0.1, 0.98], INK.frame, 0.02); g.box([0, 2.23, -0.78], [0.88, 0.1, 0.1], INK.frame, 0.02); g.box([0, 0.03, -0.1], [0.1, 0.06, 1.1], INK.frame, 0.015);
  g.box([0, 0.26, 0.02], [0.09, 0.44, 0.09], INK.frame, 0.014); g.box([0, 0.475, -0.02], [0.4, 0.075, 0.36], INK.pad, 0.03); g.box([0, 0.5, 0.36], [0.07, 0.6, 0.07], INK.frame, 0.014); g.tube([-0.26, 0.74, 0.34], [0.26, 0.74, 0.34], 0.062, INK.pad, 14, 0.02);
  for (let i = 0; i < 9; i++) g.box([0, 0.14 + i * 0.085, -0.78], [0.5, 0.072, 0.16], i > 5 ? INK.bright : INK.rubber, 0.012);
};
const plant = (g: Heap, tall = 1): void => {
  g.tube([0, 0, 0], [0, 0.4, 0], 0.17, INK.pot, 16, 0.02, 0.215); g.tube([0, 0.385, 0], [0, 0.395, 0], 0.19, INK.rubber, 16, 0.002);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, lean = 0.16 + 0.055 * (i % 5), h = (0.62 + 0.075 * ((i * 7) % 6)) * tall, tip: V3 = [Math.cos(a) * lean * 1.5, 0.4 + h, Math.sin(a) * lean * 1.5], mid: V3 = [Math.cos(a) * lean * 0.5, 0.4 + h * 0.55, Math.sin(a) * lean * 0.5]; g.tube([Math.cos(a) * 0.05, 0.37, Math.sin(a) * 0.05], mid, 0.018, INK.leaf, 6, 0.002, 0.062); g.tube(mid, tip, 0.062, INK.leaf, 6, 0.002, 0.006); }
};
export interface Stand { at: V3; yaw: number }
export const SPOTS = {
  rack: { at: [-1.35, 0, -3.5], yaw: 0.42 }, bench: { at: [1.15, 0, -1.55], yaw: 0.9 }, mill: { at: [1.45, 0, -4.35], yaw: 0.35 },
  bells: { at: [-2.28, 0, -0.35], yaw: 1.5708 }, lift: { at: [-1.2, 0, 2.05], yaw: 0.55 }, cable: { at: [1.6, 0, 1.5], yaw: 0.15 }, mat: { at: [0.55, 0, 4.3], yaw: 1.05 }, mat2: { at: [-1.75, 0, 4.6], yaw: 0.6 },
} satisfies Record<string, Stand>;
export function gym(g: Heap): void {
  const at = (s: Stand, make: (k: Heap) => void): void => put(g, s.at, s.yaw, make);
  at(SPOTS.rack, rack); at(SPOTS.bench, benchPress); at(SPOTS.mill, treadmill); at(SPOTS.bells, bells); at(SPOTS.lift, platform); at(SPOTS.cable, cable);
  at(SPOTS.mat, (k) => k.box([0, 0.014, -0.25], [0.78, 0.028, 1.95], INK.bright, 0.014)); at(SPOTS.mat2, (k) => k.box([0, 0.014, 0], [1.3, 0.028, 1.3], INK.deep, 0.014));
  put(g, [2.36, 0, -5.4], 0.4, (k) => plant(k, 1.15)); put(g, [-2.38, 0, 5.55], 1.1, (k) => plant(k, 0.95)); put(g, [2.42, 0, 3.35], 2, (k) => plant(k, 0.8));
  for (const [x, z, r] of [[-0.35, 5.45, 0.13], [0.02, 5.6, 0.115], [0.36, 5.72, 0.1]] as const) put(g, [x, 0, z], 0.3, (k) => { k.ball([0, r, 0], [r, r * 0.96, r], INK.rubber, 14, 9); for (let i = 0; i < 6; i++) { const p = (j: number): V3 => { const a = Math.PI * (j / 6); return [r * 0.72 * Math.cos(a), r * 1.75 + r * 0.78 * Math.sin(a), 0]; }; k.tube(p(i), p(i + 1), r * 0.16, INK.steel, 7, 0.002); } });
  g.mark('gym');
}
