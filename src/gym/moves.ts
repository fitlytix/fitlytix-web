// How everybody in the little gym moves. Each move says, for a moment in time, where hands, feet and hips are; the
// skeleton (rig.ts) works out the elbows and knees. Anything somebody holds comes along with it.
import { add, mix, spin, turn, type Foot, type M3, type Pose, type V3 } from './rig.ts';

export interface Prop { what: 'bar' | 'bell' | 'kettle' | 'grip' | 'phone'; at: V3; turn?: M3 }
export interface Moment { pose: Pose; props?: Prop[] }
export type Move = (t: number) => Moment;

const { PI, abs, cos, max, min, sin } = Math;
const smooth = (v: number): number => { const x = min(1, max(0, v)); return x * x * (3 - 2 * x); };
/** One repetition, over and over: down, a moment there, up, a breath. 0 is the start and 1 the far end of it. */
const rep = (t: number, down: number, hold: number, up: number, rest: number): number => {
  const x = ((t % (down + hold + up + rest)) + down + hold + up + rest) % (down + hold + up + rest);
  return x < down ? smooth(x / down) : x < down + hold ? 1 : x < down + hold + up ? 1 - smooth((x - down - hold) / up) : 0;
};
const pair = (f: (s: number) => V3): [V3, V3] => [f(1), f(-1)];
const feet = (x: number, z = 0, out = 0.2): [Foot, Foot] => [{ at: [x, 0.09, z], out }, { at: [-x, 0.09, z], out }];
const AHEAD: [V3, V3] = [[0.15, 0, 1], [-0.15, 0, 1]], BACK: [V3, V3] = [[0.35, -0.5, -1], [-0.35, -0.5, -1]];
/** The middle of the shoulders, for hips at `hip` and a straight back leaning `lean`. */
const chest = (hip: V3, lean: number, up = 0.455): V3 => add(hip, turn(spin(lean), [0, up, 0]));

export const squat: Move = (t) => {
  const d = rep(t, 1.5, 0.15, 1.05, 0.7), hip: V3 = [0, 0.925 - 0.37 * d, -0.02 - 0.24 * d], lean = 0.1 + 0.5 * d, bar = add(chest(hip, lean, 0.475), turn(spin(lean), [0, 0, -0.105]));
  return { pose: { hip, lean: [lean, 0, 0], look: [-0.1 - 0.42 * d, 0, 0], hands: pair((s) => add(bar, [0.33 * s, 0, 0.012])), elbows: pair((s) => [0.25 * s, -1, -0.55]), feet: feet(0.2, 0, 0.42), knees: pair((s) => [0.5 * s, 0, 1]) }, props: [{ what: 'bar', at: bar }] };
};
export const bench: Move = (t) => {
  const d = rep(t, 1.4, 0.12, 0.95, 0.6), bar: V3 = [0, mix(1.09, 0.735, d), mix(-0.2, -0.1, d)];
  return { pose: { hip: [0, 0.58, 0.25], lean: [-PI / 2, 0, 0], look: [0.12, 0, 0], hands: pair((s) => add(bar, [0.36 * s, 0, 0])), elbows: pair((s) => [s, -0.55, 0.35]), feet: feet(0.27, 0.62, 0.25), knees: pair((s) => [0.25 * s, 1, 0.45]) }, props: [{ what: 'bar', at: bar }] };
};
export const deadlift: Move = (t) => {
  const d = 1 - rep(t, 1.15, 0.5, 1.5, 0.45), hip: V3 = [0, mix(0.925, 0.56, d), mix(0.02, -0.3, d)], lean = mix(-0.04, 1.0, d), bar: V3 = [0, mix(0.815, 0.235, d), mix(0.115, 0.165, d)];
  return { pose: { hip, lean: [lean, 0, 0], look: [-0.35 * d, 0, 0], hands: pair((s) => add(bar, [0.29 * s, 0, 0])), elbows: pair((s) => [0.4 * s, 0, -1]), feet: feet(0.14, 0, 0.18), knees: AHEAD }, props: [{ what: 'bar', at: bar }] };
};
export const curl: Move = (t) => {
  const up = [rep(t, 0.95, 0.12, 1.2, 1.35), rep(t + 1.81, 0.95, 0.12, 1.2, 1.35)];
  const hands = [1, -1].map((s, i): V3 => { const a = mix(0.12, 2.35, up[i]); return [0.235 * s, 1.105 - 0.3 * cos(a), 0.02 + 0.3 * sin(a)]; }) as [V3, V3];
  return { pose: { hip: [0, 0.915, 0], lean: [-0.03, 0, 0.018 * (up[0] - up[1])], look: [0.12, 0.2 * (up[0] - up[1]), 0], hands, elbows: pair((s) => [0.12 * s, -0.35, -1]), feet: feet(0.14), knees: AHEAD }, props: hands.map((at) => ({ what: 'bell', at })) };
};
export const press: Move = (t) => {
  const d = rep(t, 1.0, 0.2, 1.3, 0.35), hands = pair((s) => [mix(0.3, 0.2, d) * s, mix(1.47, 1.94, d), mix(0.06, 0.0, d)]);
  return { pose: { hip: [0, 0.92, 0], lean: [-0.05, 0, 0], look: [-0.12 * d, 0, 0], hands, elbows: pair((s) => [0.7 * s, -1, 0.12]), feet: feet(0.17), knees: AHEAD }, props: hands.map((at) => ({ what: 'bell', at })) };
};
export const pushup: Move = (t) => {
  const d = rep(t, 1.0, 0.08, 0.8, 0.35), a = mix(0.36, 0.13, d), hip: V3 = [0, 0.1 + 0.84 * sin(a), -0.87 + 0.84 * cos(a)];
  return { pose: { hip, lean: [PI / 2 - a, 0, 0], look: [-0.5, 0, 0], hands: pair((s) => [0.25 * s, 0.035, 0.37]), elbows: pair((s) => [0.8 * s, 0.5, -0.8]), feet: [{ at: [0.09, 0.14, -0.87], lift: 1.1 }, { at: [-0.09, 0.14, -0.87], lift: 1.1 }], knees: pair(() => [0, -1, 0.2]) } };
};
export const swing: Move = (t) => {
  const s = 0.5 - 0.5 * cos(t * 3.9), hip: V3 = [0, 0.925 - 0.2 * (1 - s), -0.25 * (1 - s)], lean = mix(0.92, -0.07, s), from = chest(hip, lean, 0.44), a = mix(-0.32, 1.5, s) - (1 - s) * 0.1;
  const hold = add(from, [0, -0.545 * cos(a), 0.545 * sin(a)]);
  return { pose: { hip, lean: [lean, 0, 0], look: [-0.4 * (1 - s), 0, 0], hands: pair((k) => add(hold, [0.035 * k, 0, 0])), elbows: pair((k) => [k, -0.4, -0.2]), feet: feet(0.21, 0, 0.35), knees: pair((k) => [0.4 * k, 0, 1]) }, props: [{ what: 'kettle', at: hold, turn: spin(-a * 0.92) }] };
};
export const pulldown: Move = (t) => {
  const d = rep(t, 1.1, 0.25, 1.45, 0.3), bar: V3 = [0, mix(1.555, 1.16, d), mix(0.17, 0.2, d)];
  return { pose: { hip: [0, 0.615, 0], lean: [-0.04 - 0.16 * d, 0, 0], look: [-0.1, 0, 0], hands: pair((s) => add(bar, [0.4 * s, 0, 0])), elbows: pair((s) => [0.7 * s, -1, -0.25]), feet: feet(0.17, 0.43, 0.15), knees: pair((s) => [0.1 * s, 1, 0.7]) }, props: [{ what: 'grip', at: bar }] };
};
/** A foot going round: on the ground for `on` of the way, then through the air. */
const step = (x: number, on: number, front: number, back: number, high: number, side: number): Foot => {
  const f = ((x % 1) + 1) % 1;
  if (f < on) { const u = f / on; return { at: [side, 0.09 + 0.05 * smooth((u - 0.7) / 0.3), mix(front, back, u)], lift: mix(-0.12, 0.62, smooth((u - 0.45) / 0.55)) }; }
  const u = (f - on) / (1 - on);
  return { at: [side, 0.14 + high * sin(PI * u ** 0.8) - 0.05 * u, mix(back, front, smooth(u))], lift: mix(0.95, -0.15, smooth(u * 1.15)) };
};
export const run: Move = (t) => {
  const x = t * 1.42, s = sin(2 * PI * x + 0.5);
  return { pose: { hip: [0, 0.9 + 0.03 * cos(4 * PI * x + 0.6), 0], lean: [0.13, 0.1 * s, 0], bend: [0, -0.24 * s, 0], look: [-0.08, 0.13 * s, 0], hands: [[0.17, 1.13 + 0.13 * -s, 0.15 - 0.22 * s], [-0.17, 1.13 + 0.13 * s, 0.15 + 0.22 * s]], elbows: BACK, feet: [step(x, 0.36, 0.27, -0.33, 0.3, 0.075), step(x + 0.5, 0.36, 0.27, -0.33, 0.3, -0.075)], knees: AHEAD } };
};
/** Walking. `x` counts double steps, and each covers STRIDE metres. */
export const STRIDE = 1.35;
export const walk = (x: number): Moment => {
  const s = sin(2 * PI * x + 0.35);
  return { pose: { hip: [0, 0.905 + 0.016 * cos(4 * PI * x + 0.3), 0], lean: [0.04, 0.07 * s, 0], bend: [0, -0.16 * s, 0], look: [-0.02, 0.08 * s, 0], hands: [[0.25, 0.86 + 0.03 * abs(s), 0.05 - 0.2 * s], [-0.25, 0.86 + 0.03 * abs(s), 0.05 + 0.2 * s]], elbows: BACK, feet: [step(x, 0.58, 0.31, -0.33, 0.1, 0.085), step(x + 0.5, 0.58, 0.31, -0.33, 0.1, -0.085)], knees: AHEAD } };
};
const stand = (t: number, sway = 1): Pick<Pose, 'hip' | 'lean' | 'feet' | 'knees'> => {
  const s = sin(t * 0.55) * sway;
  return { hip: [0.022 * s, 0.915 + 0.003 * sin(t * 1.7), 0], lean: [0.0, 0.05 * s, 0.02 * s], feet: feet(0.125, 0, 0.24), knees: AHEAD };
};
/** A trainer: phone in one hand, looking from it to whoever is training, and tapping when a set is done. */
export const coach: Move = (t) => {
  const x = (t % 7) / 7, down = smooth((x - 0.5) / 0.06) * (1 - smooth((x - 0.9) / 0.06)), tap = down * max(0, sin(t * 7)) * (x > 0.62 && x < 0.84 ? 1 : 0);
  const phone: V3 = [0.1, 1.17 + 0.015 * down, 0.31], right: V3 = [mix(-0.19, 0.03, down), mix(1.02, 1.2 - 0.012 * tap, down), mix(0.21, 0.345 - 0.018 * tap, down)];
  return { pose: { ...stand(t), bend: [0.05 * down, 0, 0], look: [mix(0.05, 0.46, down), mix(0.1, 0.12, down), 0], hands: [phone, right], elbows: pair((s) => [0.45 * s, -1, -0.35]) }, props: [{ what: 'phone', at: add(phone, [0, 0.045, 0.028]), turn: spin(-0.75, 0, 0) }] };
};
/** Somebody who has stopped coming: arms down, looking at their feet. */
export const quiet: Move = (t) => ({ pose: { ...stand(t, 0.6), bend: [0.13, 0, 0], look: [0.36 + 0.03 * sin(t * 0.8), 0.1 * sin(t * 0.33), 0], hands: pair((s) => [0.225 * s, 0.805, 0.075]), elbows: BACK } });
export const wave: Move = (t) => ({ pose: { ...stand(t, 0.4), look: [-0.16, 0, 0.06], hands: [[0.225, 0.805, 0.04], [-0.33 - 0.09 * sin(t * 9), 1.76, 0.12]], elbows: [[0.35, -0.5, -1], [-1, -0.6, 0]] } });
