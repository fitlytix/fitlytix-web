// Turns the packed people (tools/people.ts) into what the graphics card wants: 20 bytes a point, and then the faces.
//   place (3 x int16, 1/12000 m), how far down the arm, what it is (skin, hair or cloth), slope (3 x int8 and one spare),
//   four bones, how much it follows each
import { breathe } from './breathe.ts';
import { CORNERS, PARTS, POINTS, type Part } from './people.ts';
import { add, alongArm, cross, follow, sub, unit, type V3 } from './rig.ts';

export async function openPeople(address: string): Promise<Uint8Array> {
  const answer = await fetch(address);
  if (!answer.ok || !answer.body) throw new Error(`The people answered ${answer.status}`);
  const packed = new Uint8Array(await new Response(answer.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let from = 0;
  const steps = (count: number): Int32Array => { const out = new Int32Array(count); for (let i = 0, now = 0; i < count; i++) { const code = (packed[from + i] << 8) | packed[from + count + i]; out[i] = now += (code >>> 1) ^ -(code & 1); } from += count * 2; return out; };
  const [x, y, z] = [0, 1, 2].map(() => steps(POINTS)), corners = [0, 1, 2].map(() => steps(CORNERS / 3)), out = new Uint8Array(POINTS * 20 + CORNERS * 2), view = new DataView(out.buffer);
  const at = (i: number): V3 => [x[i] / 8000, y[i] / 8000, z[i] / 8000], slope: V3[] = Array.from({ length: POINTS }, () => [0, 0, 0]);
  for (let f = 0; f < CORNERS / 3; f++) {
    if (f % 256 === 0) await breathe();
    const c = corners.map((k) => k[f]), [a, b, d] = c.map(at), n = cross(sub(b, a), sub(d, a));
    c.forEach((i, k) => { slope[i] = add(slope[i], n); view.setUint16(POINTS * 20 + (f * 3 + k) * 2, i, true); });
  }
  const names = Object.keys(PARTS) as Part[], kind = (i: number): number => { const part = names.findLast((n) => PARTS[n][2] <= i); return part === 'man' || part === 'woman' ? 0 : part === 'turban' ? 2 : 1; };
  for (let i = 0, o = 0; i < POINTS; i++, o += 20) {
    if (i % 128 === 0) await breathe();
    const p = at(i), what = kind(i), n = unit(slope[i]), bones = what ? [[2, 255], [0, 0], [0, 0], [0, 0]] : follow(p);
    p.forEach((v, k) => { view.setInt16(o + k * 2, Math.round(v * 12000), true); view.setInt8(o + 8 + k, Math.round(n[k] * 127)); });
    out[o + 6] = Math.round((what ? 0 : alongArm(p)) * 255); out[o + 7] = what;
    bones.forEach(([bone, w], k) => { out[o + 12 + k] = bone; out[o + 16 + k] = w; });
  }
  return out;
}
