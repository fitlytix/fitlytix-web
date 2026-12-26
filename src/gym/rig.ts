// The skeleton of the little people in the gym: where the joints are at rest, and how a pose becomes the thirteen bones a
// graphics card bends the body with. Metres, y up, and everybody faces +z.
export type V3 = [number, number, number];
export type M3 = [V3, V3, V3]; // columns

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const long = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => mul(a, 1 / (long(a) || 1));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const blend = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const turn = (m: M3, v: V3): V3 => add(add(mul(m[0], v[0]), mul(m[1], v[1])), mul(m[2], v[2]));
export const both = (a: M3, b: M3): M3 => [turn(a, b[0]), turn(a, b[1]), turn(a, b[2])];
const flip = (m: M3): M3 => [[m[0][0], m[1][0], m[2][0]], [m[0][1], m[1][1], m[2][1]], [m[0][2], m[1][2], m[2][2]]];
/** Leaning forward (x), then turning (y), then tipping sideways (z). */
export function spin(x: number, y = 0, z = 0): M3 {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  const rx: M3 = [[1, 0, 0], [0, cx, sx], [0, -sx, cx]], ry: M3 = [[cy, 0, -sy], [0, 1, 0], [sy, 0, cy]], rz: M3 = [[cz, sz, 0], [-sz, cz, 0], [0, 0, 1]];
  return both(ry, both(rx, rz));
}

// ── At rest: standing, arms held a little away ──────────────────────────────
export const ARM: V3 = unit([0.6, -0.8, 0]);
export const UPPER = 0.27, FORE = 0.245, HAND = 0.07, THIGH = 0.41, SHIN = 0.4;
export const REST = {
  hip: [0, 0.93, 0] as V3, waist: [0, 1.07, 0] as V3, neck: [0, 1.5, 0] as V3,
  shoulder: [0.178, 1.385, -0.008] as V3, thigh: [0.092, 0.9, 0] as V3, knee: [0.098, 0.49, 0.008] as V3, ankle: [0.102, 0.09, -0.012] as V3,
};
const side = (v: V3, s: number): V3 => [v[0] * s, v[1], v[2]];
export const elbow = (s: number): V3 => add(side(REST.shoulder, s), mul(side(ARM, s), UPPER));
export const wrist = (s: number): V3 => add(elbow(s), mul(side(ARM, s), FORE));

/** Where the middle joint of an arm or leg goes, so that the end reaches `to` and the joint points towards `pole`. */
function reach(from: V3, to: V3, a: number, b: number, pole: V3): { joint: V3; end: V3; hinge: V3 } {
  const way = sub(to, from), d = Math.min(long(way), (a + b) * 0.9995), dir = unit(way), out = unit(sub(pole, mul(dir, dot(pole, dir))));
  const along = (a * a - b * b + d * d) / (2 * d), up = Math.sqrt(Math.max(0, a * a - along * along));
  return { joint: add(from, add(mul(dir, along), mul(out, up))), end: add(from, mul(dir, d)), hinge: cross(dir, out) };
}
const frame = (dir: V3, hinge: V3): M3 => { const h = unit(sub(hinge, mul(dir, dot(hinge, dir)))); return [h, dir, cross(h, dir)]; };

export interface Foot { at: V3; lift?: number; out?: number }
export interface Pose {
  hip: V3; lean?: V3; bend?: V3; look?: V3; // where the hips are, how they tip, how the back bends from there, and the head
  hands: [V3, V3]; elbows: [V3, V3]; feet: [Foot, Foot]; knees: [V3, V3]; // left is +x
}
export interface Held { at: V3; turn: M3 }
export const BONES = 13;

/** Fills `out` with three rows of four for each bone, and says where the hands, chest and head ended up. */
export function solve(p: Pose, out: Float32Array): { hands: [Held, Held]; chest: Held; head: Held } {
  const put = (bone: number, turned: M3, at: V3, rest: V3): void => {
    const t = sub(at, turn(turned, rest));
    for (let r = 0; r < 3; r++) { const o = bone * 12 + r * 4; out[o] = turned[0][r]; out[o + 1] = turned[1][r]; out[o + 2] = turned[2][r]; out[o + 3] = t[r]; }
  };
  const lean = p.lean ?? [0, 0, 0], bend = p.bend ?? [0, 0, 0], look = p.look ?? [0, 0, 0];
  const hips = spin(...lean), chest = both(hips, spin(...bend)), head = both(chest, spin(...look));
  const waist = add(p.hip, turn(hips, sub(REST.waist, REST.hip))), neck = add(waist, turn(chest, sub(REST.neck, REST.waist)));
  put(0, hips, p.hip, REST.hip); put(1, chest, waist, REST.waist); put(2, head, neck, REST.neck);
  const hands = [1, -1].map((s, i): Held => {
    const from = add(waist, turn(chest, sub(side(REST.shoulder, s), REST.waist))), raised = Math.max(0, unit(sub(p.hands[i], from))[1]);
    const shoulder = add(from, turn(chest, [-0.012 * s * raised, 0.05 * raised, 0]));
    const { joint, end, hinge } = reach(shoulder, p.hands[i], UPPER, FORE + HAND, p.elbows[i]);
    const arm = side(ARM, s), rest = flip(frame(arm, cross(arm, [0, 0, -1])));
    const up = both(frame(unit(sub(joint, shoulder)), hinge), rest), low = both(frame(unit(sub(end, joint)), hinge), rest);
    put(3 + i * 2, up, shoulder, side(REST.shoulder, s)); put(4 + i * 2, low, joint, elbow(s));
    return { at: end, turn: low };
  }) as [Held, Held];
  [1, -1].forEach((s, i) => {
    const from = add(p.hip, turn(hips, sub(side(REST.thigh, s), REST.hip))), foot = p.feet[i];
    const { joint, end, hinge } = reach(from, foot.at, THIGH, SHIN, p.knees[i]);
    const a = side(REST.thigh, s), b = side(REST.knee, s), c = side(REST.ankle, s), ahead: V3 = [0, 0, 1];
    const d1 = unit(sub(b, a)), d2 = unit(sub(c, b));
    put(7 + i * 3, both(frame(unit(sub(joint, from)), hinge), flip(frame(d1, cross(d1, ahead)))), from, a);
    put(8 + i * 3, both(frame(unit(sub(end, joint)), hinge), flip(frame(d2, cross(d2, ahead)))), joint, b);
    put(9 + i * 3, spin(foot.lift ?? 0, (foot.out ?? 0) * s), end, c);
  });
  return { hands, chest: { at: waist, turn: chest }, head: { at: neck, turn: head } };
}

// ── Skin ────────────────────────────────────────────────────────────────────
const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
const near = (a: V3, b: V3, r: number): ((p: V3) => number) => (p) => { const ab = sub(b, a), t = clamp(dot(sub(p, a), ab) / dot(ab, ab)); return Math.max(0.004, long(sub(p, add(a, mul(ab, t)))) - r); };
const bones: ((p: V3) => number)[] = [
  near([0, 0.9, 0], [0, 1.0, 0], 0.075), near([0, 1.17, 0], [0, 1.4, 0], 0.095), near([0, 1.53, 0.005], [0, 1.66, 0.01], 0.07),
  ...[1, -1].flatMap((s) => [near(add(side(REST.shoulder, s), mul(side(ARM, s), 0.045)), elbow(s), 0.03), near(elbow(s), side(add(wrist(1), mul(ARM, 0.09)), s), 0.025)]),
  ...[1, -1].flatMap((s) => [near(add(side(REST.thigh, s), [0.012 * s, -0.09, 0]), side(REST.knee, s), 0.045), near(side(REST.knee, s), side(REST.ankle, s), 0.03), near([REST.ankle[0] * s, 0.055, -0.03], [REST.ankle[0] * s, 0.045, 0.13], 0.035)]),
];
/** The four bones a point of the skin follows most, and how much of 255 each gets. */
export function follow(p: V3): [number, number][] {
  const all = bones.map((d, i): [number, number] => {
    if ((i === 3 || i === 4) && p[0] < 0.05) return [i, 0]; if ((i === 5 || i === 6) && p[0] > -0.05) return [i, 0];
    if (i >= 7 && i <= 9 && p[0] < -0.012) return [i, 0]; if (i >= 10 && p[0] > 0.012) return [i, 0];
    if ((i === 9 || i === 12) && p[1] > 0.13) return [i, 0]; if (i === 2 && p[1] < 1.44) return [i, 0]; if (i < 2 && Math.abs(p[0]) > 0.3) return [i, 0];
    return [i, 1 / d(p) ** 3.2];
  }).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const sum = all.reduce((a, b) => a + b[1], 0), bytes = all.map(([i, w]): [number, number] => [i, Math.round((w / sum) * 255)]);
  bytes[0][1] += 255 - bytes.reduce((a, b) => a + b[1], 0);
  return bytes;
}

/** How far down the arm a point is, from 0 at the shoulder to 1. The rest of the body is 0. */
export function alongArm(p: V3): number {
  const s = Math.sign(p[0]) || 1, from = sub(p, side(REST.shoulder, s)), along = dot(from, side(ARM, s));
  if (Math.abs(p[0]) < 0.15 || p[1] > 1.46 || p[1] < 0.7) return 0;
  // The hips are as far down as the arm is, but nowhere near it.
  return clamp(along / 0.64) * (1 - clamp((long(sub(from, mul(side(ARM, s), along))) - 0.09) / 0.05));
}
