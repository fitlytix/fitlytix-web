// Who is in the little gym, what they wear and what they are doing. Everybody is made up; the two who have gone quiet are
// the same two as in the app's photos.
import { bench, coach, curl, deadlift, press, pulldown, pushup, quiet, run, squat, swing, type Move } from './moves.ts';
import type { V3 } from './rig.ts';
import { SPOTS, THICK } from './things.ts';
import type { Part } from './people.ts';

export type Cloth = 'bright' | 'white' | 'ink' | 'pale' | 'deep' | 'dark' | 'grey';
export interface Person {
  name: string; body: 'man' | 'woman'; size: number; skin: string; hair: Part[]; dye?: string;
  top: Cloth; wrap?: Cloth; bottom: Cloth; shoes: Cloth; sleeve: number; leg: number; hem?: number; // sleeve: how far down the arm. leg: where the shorts end, in metres up
  at: V3; yaw: number; move: Move; from: number; // from: how far into the move they are at the start
  away?: { at: V3; yaw: number; days: number; edge: V3; land: V3 };
}
const TEE = 0.27, TANK = 0.035, SHORTS = 0.56, TIGHTS = 0.115, KNEE = 0.47;
const by = (s: { at: readonly number[]; yaw: number }, x: number, y: number, z: number): V3 => { const c = Math.cos(s.yaw), n = Math.sin(s.yaw); return [s.at[0] + x * c + z * n, s.at[1] + y, s.at[2] - x * n + z * c]; };
const S = SPOTS;

export const CAST: Person[] = [
  { name: 'Karthik', body: 'man', size: 1.0, skin: '#a8714a', hair: ['short', 'beard'], top: 'bright', bottom: 'ink', shoes: 'white', sleeve: TEE, leg: SHORTS, at: by(S.bench, 0, 0, 0), yaw: S.bench.yaw, move: bench, from: 0.9 },
  { name: 'Arjun', body: 'man', size: 1.03, skin: '#b47e55', hair: ['short'], top: 'ink', bottom: 'ink', shoes: 'bright', sleeve: TEE, leg: TIGHTS, at: by(S.bench, -0.15, 0, -1.12), yaw: S.bench.yaw + 0.1, move: coach, from: 4.6 },
  { name: 'Priya', body: 'woman', size: 0.97, skin: '#b98459', hair: ['tail'], top: 'white', bottom: 'ink', shoes: 'bright', sleeve: TANK, leg: TIGHTS, at: by(S.rack, 0, 0, -0.08), yaw: S.rack.yaw, move: squat, from: 1.45 },
  { name: 'Vikram', body: 'man', size: 1.02, skin: '#8d5a38', hair: ['turban', 'beard'], top: 'white', wrap: 'bright', bottom: 'dark', shoes: 'white', sleeve: TEE, leg: KNEE, at: by(S.lift, 0, 0.044, -0.05), yaw: S.lift.yaw, move: deadlift, from: 2.55 },
  { name: 'Tara', body: 'woman', size: 0.96, skin: '#c08d63', hair: ['bun'], top: 'bright', bottom: 'ink', shoes: 'white', sleeve: TANK, leg: TIGHTS, at: by(S.mill, 0, 0.2, 0.02), yaw: S.mill.yaw, move: run, from: 0.2 },
  { name: 'Manoj', body: 'man', size: 0.99, skin: '#9b6440', hair: ['short'], top: 'white', bottom: 'ink', shoes: 'bright', sleeve: TEE, leg: SHORTS, at: [-1.32, 0, -0.75], yaw: 0.75, move: curl, from: 0.55 },
  { name: 'Revathi', body: 'woman', size: 0.96, skin: '#a56f47', hair: ['bob'], top: 'deep', bottom: 'ink', shoes: 'white', sleeve: TEE, leg: TIGHTS, at: by(S.cable, 0, 0, 0), yaw: S.cable.yaw, move: pulldown, from: 1.0 },
  { name: 'Zain', body: 'man', size: 1.0, skin: '#b5815a', hair: ['short', 'beard'], top: 'dark', bottom: 'pale', shoes: 'bright', sleeve: TANK, leg: SHORTS, at: by(S.mat, 0, 0.028, 0), yaw: S.mat.yaw, move: pushup, from: 0.1 },
  { name: 'Divya', body: 'woman', size: 0.98, skin: '#ae7a50', hair: ['tail'], top: 'ink', bottom: 'ink', shoes: 'bright', sleeve: TEE, leg: TIGHTS, at: [0.0, 0, -4.2], yaw: -1.08, move: coach, from: 1.2 },
  { name: 'Ritu', body: 'woman', size: 0.95, skin: '#bb8860', hair: ['bun'], top: 'pale', bottom: 'bright', shoes: 'white', sleeve: TANK, leg: TIGHTS, at: by(S.mat2, 0, 0.028, 0), yaw: S.mat2.yaw, move: swing, from: 0.75 },
  { name: 'Rahul', body: 'man', size: 1.0, skin: '#a06a43', hair: ['short'], top: 'bright', bottom: 'ink', shoes: 'white', sleeve: TEE, leg: SHORTS, at: [2.0, 0, 4.95], yaw: 0.75, move: press, from: 0, away: { at: [4.75, -THICK, 4.3], yaw: 0.62, days: 16, edge: [3.35, -THICK, 4.75], land: [2.45, 0, 4.85] } },
  { name: 'Swathi', body: 'woman', size: 0.96, skin: '#b67f55', hair: ['tail'], top: 'bright', bottom: 'ink', shoes: 'white', sleeve: TANK, leg: TIGHTS, at: [2.15, 0, 0.15], yaw: 1.0, move: curl, from: 0, away: { at: [4.85, -THICK, -0.75], yaw: 0.7, days: 12, edge: [3.35, -THICK, -0.15], land: [2.45, 0, 0.0] } },
];
export { quiet };
