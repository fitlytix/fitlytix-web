// Sculpts the little people for the gym on the front page, and packs them for the graphics card.
//   node tools/people.ts
// Each is described as soft shapes that melt into each other. This finds the skin round them, and how its points join up.
// Two bodies, and hair, a turban and a beard to put on them.
import { mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { ARM, REST, add, blend, cross, dot, elbow, long, mix, mul, sub, unit, wrist, type V3 } from '../src/gym/rig.ts';

type Shape = (p: V3) => number;
const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
const melt = (k: number, ...all: number[]): number => all.reduce((a, b) => { const h = clamp(0.5 + (0.5 * (b - a)) / k); return mix(b, a, h) - k * h * (1 - h); });
const limb = (a: V3, b: V3, ra: number, rb: number, flat = 1): Shape => (p) => {
  const q: V3 = [p[0], p[1], a[2] + (p[2] - a[2]) / flat], ab = sub(b, a), t = clamp(dot(sub(q, a), ab) / dot(ab, ab));
  return (long(sub(q, add(a, mul(ab, t)))) - mix(ra, rb, t)) * Math.min(1, flat);
};
const egg = (c: V3, r: V3): Shape => (p) => { const q = sub(p, c), k0 = long([q[0] / r[0], q[1] / r[1], q[2] / r[2]]), k1 = long([q[0] / r[0] ** 2, q[1] / r[1] ** 2, q[2] / r[2] ** 2]); return k1 ? (k0 * (k0 - 1)) / k1 : -Math.min(...r); };
const ball = (c: V3, r: number): Shape => (p) => long(sub(p, c)) - r;
const mirror = (s: Shape): Shape => (p) => s([Math.abs(p[0]), p[1], p[2]]);

interface Build { torso: Shape[]; k: number; arm: Shape; leg: Shape; bust?: Shape }
const E1 = elbow(1), W1 = wrist(1), S1 = REST.shoulder, tip = (d: number): V3 => add(W1, mul(ARM, d));
const armOf = (f: number): Shape => {
  const parts = [ball(add(S1, [-0.012, -0.006, 0]), 0.057 * f), limb(S1, E1, 0.052 * f, 0.0425 * f), limb(E1, W1, 0.0435 * f, 0.0305 * f), ball(blend(E1, W1, 0.26), 0.0435 * f), limb(tip(0.028), tip(0.088), 0.036 * f, 0.03 * f, 0.72), limb(add(tip(0.03), [0, 0, 0.022]), add(tip(0.068), [-0.008, 0, 0.05]), 0.016 * f, 0.013 * f)];
  return (p) => melt(0.034, ...parts.map((s) => s(p)));
};
const legOf = (f: number, thick: number): Shape => {
  const { thigh: H, knee: K, ankle: A } = REST;
  const parts = [limb(H, K, thick, 0.0585 * f), limb(K, A, 0.0565 * f, 0.037 * f), ball([K[0] + 0.002, 0.375, -0.017], 0.0525 * f)];
  const foot = [limb([A[0], 0.05, -0.052], [A[0] + 0.006, 0.04, 0.125], 0.05, 0.044), limb([A[0], 0.075, -0.03], [A[0] + 0.003, 0.062, 0.06], 0.043, 0.036)];
  return (p) => Math.max(melt(0.034, ...parts.map((s) => s(p)), melt(0.03, ...foot.map((s) => s(p)))), -p[1]);
};
const head: Shape[] = [egg([0, 1.632, 0.008], [0.099, 0.122, 0.108]), egg([0, 1.572, 0.026], [0.072, 0.066, 0.078]), mirror(egg([0.1, 1.618, -0.004], [0.017, 0.031, 0.022])), egg([0, 1.608, 0.114], [0.016, 0.026, 0.021])];
const HEAD: Shape = (p) => melt(0.018, ...head.map((s) => s(p)));
const BODIES: Record<string, Build> = {
  man: { k: 0.05, arm: armOf(1.06), leg: legOf(1.02, 0.09), torso: [egg([0, 0.945, -0.004], [0.142, 0.115, 0.112]), limb([0, 1.0, 0], [0, 1.17, 0], 0.122, 0.128, 0.8), egg([0, 1.285, 0.002], [0.178, 0.15, 0.116]), limb([-0.142, 1.392, -0.012], [0.142, 1.392, -0.012], 0.06, 0.06), limb([0, 1.42, -0.008], [0, 1.55, 0.004], 0.056, 0.05)] },
  woman: { k: 0.05, arm: armOf(0.88), leg: legOf(0.92, 0.094), torso: [egg([0, 0.935, -0.006], [0.156, 0.118, 0.122]), limb([0, 1.0, 0], [0, 1.16, 0], 0.104, 0.1, 0.82), egg([0, 1.275, -0.002], [0.146, 0.138, 0.098]), mirror(egg([0.058, 1.272, 0.066], [0.06, 0.056, 0.046])), limb([-0.132, 1.386, -0.012], [0.132, 1.386, -0.012], 0.049, 0.049), limb([0, 1.42, -0.008], [0, 1.55, 0.004], 0.045, 0.042)] },
};
const bodyOf = (b: Build): Shape => (p) => { const q: V3 = [Math.abs(p[0]), p[1], p[2]]; return melt(0.016, melt(0.052, melt(b.k, ...b.torso.map((s) => s(p))), b.arm(q), b.leg(q)), HEAD(p)); };

// Hair grows above a line from the forehead to the nape.
const above = (p: V3, y: number, z: number, n: V3): number => -dot(sub(p, [0, y, z]), unit(n));
const cap: Shape = (p) => -melt(0.02, -egg([0, 1.648, -0.006], [0.11, 0.122, 0.121])(p), -above(p, 1.672, 0.074, [0, 0.62, -0.78]));
const HAIR: Record<string, Shape> = {
  short: cap,
  bun: (p) => melt(0.016, cap(p), ball([0, 1.752, -0.078], 0.052)(p)),
  tail: (p) => melt(0.02, cap(p), limb([0, 1.7, -0.118], [0, 1.6, -0.178], 0.036, 0.036)(p), limb([0, 1.6, -0.178], [0, 1.43, -0.166], 0.036, 0.014)(p)),
  bob: (p) => melt(0.03, cap(p), limb([-0.052, 1.61, -0.066], [0.052, 1.61, -0.066], 0.07, 0.07)(p), limb([-0.05, 1.53, -0.072], [0.05, 1.53, -0.072], 0.052, 0.052)(p)),
  // Wound from the brow, over the ears, and crossing at the front.
  turban: (p) => melt(0.012, -melt(0.014, -egg([0, 1.676, -0.012], [0.121, 0.124, 0.133])(p), -above(p, 1.655, 0.09, [0, 0.95, -0.3])),
    mirror(limb([0.004, 1.752, 0.09], [0.1, 1.686, 0.066], 0.03, 0.027))(p), mirror(limb([0.1, 1.686, 0.066], [0.106, 1.664, -0.05], 0.027, 0.026))(p), mirror(limb([0.004, 1.79, 0.042], [0.098, 1.728, -0.01], 0.03, 0.028))(p)),
  beard: (p) => -melt(0.012, -melt(0.02, egg([0, 1.562, 0.03], [0.082, 0.07, 0.084])(p), egg([0, 1.53, 0.048], [0.055, 0.052, 0.058])(p)), -above(p, 1.549, 0.1, [0, -1, -0.62]), HEAD(p) + 0.03),
};

// ── Finding the skin ────────────────────────────────────────────────────────
interface Mesh { points: V3[]; normals: V3[]; faces: number[] }
function skin(shape: Shape, from: V3, to: V3, step: number): Mesh {
  const n = [0, 1, 2].map((i) => Math.ceil((to[i] - from[i]) / step) + 1), at = (x: number, y: number, z: number): V3 => [from[0] + x * step, from[1] + y * step, from[2] + z * step];
  const id = (x: number, y: number, z: number): number => (z * n[1] + y) * n[0] + x, value = new Float32Array(n[0] * n[1] * n[2]);
  for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) value[id(x, y, z)] = shape(at(x, y, z));
  const slope = (p: V3): V3 => { const e = 0.0015; return unit([shape([p[0] + e, p[1], p[2]]) - shape([p[0] - e, p[1], p[2]]), shape([p[0], p[1] + e, p[2]]) - shape([p[0], p[1] - e, p[2]]), shape([p[0], p[1], p[2] + e]) - shape([p[0], p[1], p[2] - e])]); };
  const points: V3[] = [], normals: V3[] = [], where = new Int32Array(value.length).fill(-1), faces: number[] = [];
  const corners: V3[] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) {
    const v = corners.map((c) => value[id(x + c[0], y + c[1], z + c[2])]);
    if (v.every((d) => d > 0) || v.every((d) => d <= 0)) continue;
    let sum: V3 = [0, 0, 0], count = 0;
    for (const [a, b] of edges) if (v[a] > 0 !== v[b] > 0) { sum = add(sum, blend(corners[a], corners[b], v[a] / (v[a] - v[b]))); count++; }
    let p = add(at(x, y, z), mul(sum, step / count));
    for (let i = 0; i < 3; i++) p = sub(p, mul(slope(p), shape(p) * 0.9));
    where[id(x, y, z)] = points.length; points.push(p); normals.push(slope(p));
  }
  for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) {
    const here = value[id(x, y, z)] > 0;
    ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as V3[]).forEach((d, axis) => {
      if (here === value[id(x + d[0], y + d[1], z + d[2])] > 0) return;
      const u: V3 = axis === 0 ? [0, 1, 0] : axis === 1 ? [0, 0, 1] : [1, 0, 0], w: V3 = axis === 0 ? [0, 0, 1] : axis === 1 ? [1, 0, 0] : [0, 1, 0];
      const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => where[id(x - u[0] * i - w[0] * j, y - u[1] * i - w[1] * j, z - u[2] * i - w[2] * j)]);
      if (q.some((i) => i < 0)) return;
      const out = here ? -1 : 1, face = cross(sub(points[q[1]], points[q[0]]), sub(points[q[2]], points[q[0]])), ok = dot(face, normals[q[0]]) > 0;
      void out;
      faces.push(...(ok ? [q[0], q[1], q[2], q[0], q[2], q[3]] : [q[0], q[2], q[1], q[0], q[3], q[2]]));
    });
  }
  return { points, normals, faces };
}

// ── Packing ─────────────────────────────────────────────────────────────────
// Only where the points are (1/8000 m) and how they join up: each number as the step from the one before it, the high and
// low halves apart, which squeezes well. The rest is worked out where they are drawn: src/gym/open.ts turns this back.
const parts: { name: string; mesh: Mesh }[] = [
  ...Object.entries(BODIES).map(([name, b]) => ({ name, mesh: skin(bodyOf(b), [-0.62, -0.03, -0.2], [0.62, 1.79, 0.24], 0.0265) })),
  ...Object.entries(HAIR).map(([name, s]) => ({ name, mesh: skin(s, [-0.17, 1.36, -0.24], [0.17, 1.85, 0.18], 0.0215) })),
];
const steps = (list: number[]): Buffer => {
  const out = Buffer.alloc(list.length * 2);
  list.reduce((before, v, i) => { const by = v - before, code = ((by << 1) ^ (by >> 31)) & 0xffff; out[i] = code >> 8; out[list.length + i] = code & 255; return v; }, 0);
  return out;
};
const points = parts.flatMap((p) => p.mesh.points), index: Record<string, [number, number, number]> = {}, faces: number[] = [];
let base = 0;
for (const { name, mesh } of parts) { index[name] = [faces.length, mesh.faces.length, base]; faces.push(...mesh.faces.map((f) => f + base)); base += mesh.points.length; }
const packed = gzipSync(Buffer.concat([...[0, 1, 2].map((a) => steps(points.map((p) => Math.round(p[a] * 8000)))), ...[0, 1, 2].map((k) => steps(faces.filter((_, i) => i % 3 === k)))]), { level: 9 });
mkdirSync('assets/gym', { recursive: true });
writeFileSync('assets/gym/people.bin', packed);
writeFileSync('src/gym/people.ts', `// Made by tools/people.ts. Not written by hand.\n// Points and corners in assets/gym/people.bin. For each part: where its corners begin, how many there are, and its first point.\nexport const POINTS = ${points.length}, CORNERS = ${faces.length};\nexport const PARTS = {\n${Object.entries(index).map(([k, v]) => `  ${k}: [${v.join(', ')}],`).join('\n')}\n} as const;\nexport type Part = keyof typeof PARTS;\n`);
console.log(`${points.length} points, ${faces.length / 3} faces, ${Math.round(packed.length / 1024)} KB.`);
