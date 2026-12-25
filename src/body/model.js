// The 3D body as numbers: reading the packed model, the camera, and what a finger points at.
// Nothing here draws or touches the phone, so all of it can be tested.
//
// Only the right half of the body is stored. The left is the same half with x turned round.

const CODES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
let table;
export function bytesOf(text) {
  if (!table) { table = new Uint8Array(128); for (let i = 0; i < 64; i++) table[CODES.charCodeAt(i)] = i; }
  const size = text.length, tail = text[size - 1] === '=' ? (text[size - 2] === '=' ? 2 : 1) : 0;
  const out = new Uint8Array(size / 4 * 3 - tail);
  for (let i = 0, o = 0; i < size; i += 4) {
    const n = table[text.charCodeAt(i)] << 18 | table[text.charCodeAt(i + 1)] << 12 | (table[text.charCodeAt(i + 2)] & 63) << 6 | table[text.charCodeAt(i + 3)] & 63;
    out[o++] = n >> 16; if (o < out.length) out[o++] = n >> 8 & 255; if (o < out.length) out[o++] = n & 255;
  }
  return out;
}

export const LAYERS = 3;      // outer muscles, the ones under them, the deepest with the skeleton
export const STRIDE = 20;     // bytes per point

// The muscle groups. The order is baked into the points: a point's group is its place in this list, 0 being none.
export const SLOTS = [
  '', 'upper_chest', 'chest', 'serratus', 'front_delts', 'side_delts', 'rear_delts', 'rotator_cuff', 'biceps', 'brachialis', 'triceps', 'forearms', 'traps', 'upper_back',
  'lats', 'lower_back', 'abs', 'obliques', 'deep_core', 'glutes', 'side_glutes', 'hip_flexors', 'quads', 'adductors', 'hamstrings', 'calves', 'shins', 'neck',
];

// meta: { points, faces, lo, size, parts: [[name, region, last layer, kind, first face, faces, box]], places }
export const partsOf = meta => meta.parts.map(([name, region, last, kind, first, count, box]) => ({ name, region, last, kind, first, count, box }));

export function readModel(meta, packed) {
  const bytes = typeof packed === 'string' ? bytesOf(packed) : packed; // website: the bytes come as they are
  const points = bytes.subarray(0, meta.points * STRIDE);
  const at = meta.points * STRIDE;
  const faces = new Uint16Array(meta.faces * 3);
  for (let i = 0, k = at; i < faces.length; i++, k += 2) faces[i] = bytes[k] | bytes[k + 1] << 8;
  const masks = bytes.subarray(at + faces.length * 2, at + faces.length * 2 + meta.faces);
  const pos = new Float32Array(meta.points * 3);
  for (let v = 0; v < meta.points; v++) for (let c = 0; c < 3; c++) {
    const k = v * STRIDE + c * 2;
    pos[v * 3 + c] = meta.lo[c] + (points[k] | points[k + 1] << 8) / 65535 * meta.size[c];
  }
  const parts = partsOf(meta);
  parts.forEach(p => { p.box ??= boxOf(pos, faces, p.first, p.count); });
  // the triangles each layer shows
  const layers = [];
  for (let L = 0; L < LAYERS; L++) {
    let n = 0;
    for (let f = 0; f < meta.faces; f++) if (masks[f] >> L & 1) n++;
    const list = new Uint16Array(n * 3);
    for (let f = 0, o = 0; f < meta.faces; f++) if (masks[f] >> L & 1) { list[o++] = faces[f * 3]; list[o++] = faces[f * 3 + 1]; list[o++] = faces[f * 3 + 2]; }
    layers.push(list);
  }
  return { points, pos, faces, masks, parts, layers, lo: meta.lo, size: meta.size, places: meta.places };
}

export function boxOf(pos, faces, first, count) {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let i = first * 3; i < (first + count) * 3; i++) for (let c = 0; c < 3; c++) {
    const x = pos[faces[i] * 3 + c];
    if (x < b[c]) b[c] = x;
    if (x > b[c + 3]) b[c + 3] = x;
  }
  return b;
}

// ---- camera ----
// { yaw, pitch, dist, x, y, z }: turned `yaw` round the body and `pitch` up, `dist` metres from the point it looks at.
// pad: the share of the picture's height that is covered at the bottom, so the body sits in the free part.
export const FOV = 24 * Math.PI / 180;
// Half the picture's height at one metre away. A narrow screen would cut the arms off, so there the view opens up.
export const slope = aspect => Math.tan(FOV / 2) * Math.max(1, 0.5 / aspect);

export function lens(cam, aspect, pad = 0) {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const back = [sy * cp, sp, cy * cp], right = [cy, 0, -sy], up = [-sy * sp, cp, -cy * sp];
  const eye = [cam.x + back[0] * cam.dist, cam.y + back[1] * cam.dist, cam.z + back[2] * cam.dist];
  const t = slope(aspect);
  // as tight as the body allows: some phones have few steps of depth to share out
  const near = Math.max(0.08, cam.dist - 1.25), far = cam.dist + 1.6;
  const fx = 1 / (t * aspect), fy = 1 / t, a = (far + near) / (near - far), b = 2 * far * near / (near - far);
  const e = v => -(v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2]);
  // rows: right, up, back; then the lens; `pad` slides the picture up
  const matrix = new Float32Array([
    right[0] * fx, up[0] * fy - back[0] * pad, back[0] * a, -back[0],
    right[1] * fx, up[1] * fy - back[1] * pad, back[1] * a, -back[1],
    right[2] * fx, up[2] * fy - back[2] * pad, back[2] * a, -back[2],
    e(right) * fx, e(up) * fy - e(back) * pad, e(back) * a + b, -e(back),
  ]);
  return { eye, right, up, back, fx, fy, pad, matrix };
}

// The line from the eye through a spot on the picture. u, v: -1..1, v up.
export function lineThrough(view, u, v) {
  const x = u / view.fx, y = (v - view.pad) / view.fy;
  const d = [0, 1, 2].map(i => view.right[i] * x + view.up[i] * y - view.back[i]);
  const l = Math.hypot(d[0], d[1], d[2]);
  return { from: view.eye, to: d.map(i => i / l) };
}

// ---- pointing ----
const hitsBox = (b, o, d) => {
  let near = -Infinity, far = Infinity;
  for (let c = 0; c < 3; c++) {
    if (Math.abs(d[c]) < 1e-9) { if (o[c] < b[c] || o[c] > b[c + 3]) return Infinity; continue; }
    let a = (b[c] - o[c]) / d[c], z = (b[c + 3] - o[c]) / d[c];
    if (a > z) [a, z] = [z, a];
    if (a > near) near = a;
    if (z < far) far = z;
  }
  return near <= far && far > 0 ? near : Infinity;
};

// The nearest piece on a line, in one layer: { part, side, dist, at } or null. side: 1 the body's right, -1 its left.
export function pointAt(model, layer, line) {
  let best = null, reach = Infinity;
  const { pos, faces, masks } = model;
  // the closest pieces first: once one is hit, whatever starts behind it can be skipped
  const ahead = [];
  for (const side of [1, -1]) {
    const o = [line.from[0] * side, line.from[1], line.from[2]], d = [line.to[0] * side, line.to[1], line.to[2]];
    for (const part of model.parts) {
      if (part.last < layer) continue;
      const near = hitsBox(part.box, o, d);
      if (near < Infinity) ahead.push({ part, side, near, o, d });
    }
  }
  ahead.sort((a, b) => a.near - b.near);
  for (const { part, side, near, o, d } of ahead) {
    if (near >= reach) break;
    const ox = o[0], oy = o[1], oz = o[2], dx = d[0], dy = d[1], dz = d[2];
    for (let f = part.first, end = part.first + part.count; f < end; f++) {
      if (!(masks[f] >> layer & 1)) continue;
      const a = faces[f * 3] * 3, b = faces[f * 3 + 1] * 3, c = faces[f * 3 + 2] * 3;
      const ax = pos[a], ay = pos[a + 1], az = pos[a + 2];
      const e1x = pos[b] - ax, e1y = pos[b + 1] - ay, e1z = pos[b + 2] - az;
      const e2x = pos[c] - ax, e2y = pos[c + 1] - ay, e2z = pos[c + 2] - az;
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
      const det = e1x * px + e1y * py + e1z * pz;
      if (det < 1e-12) continue; // seen from behind
      const tx = ox - ax, ty = oy - ay, tz = oz - az;
      const u = tx * px + ty * py + tz * pz;
      if (u < 0 || u > det) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
      const v = dx * qx + dy * qy + dz * qz;
      if (v < 0 || u + v > det) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) / det;
      if (t > 0 && t < reach) { reach = t; best = { part, side, dist: t }; }
    }
  }
  if (best) best.at = [0, 1, 2].map(i => line.from[i] + line.to[i] * best.dist);
  return best;
}

// A tap is wider than a point: when it lands on bone, skin or beside a thin muscle, the nearest muscle around it counts.
export function tapOn(model, layer, view, x, y, width, height, radius = 26) {
  const look = (px, py) => { const hit = pointAt(model, layer, lineThrough(view, px / width * 2 - 1, 1 - py / height * 2)); return hit?.part.region ? hit : null; };
  const first = look(x, y);
  if (first) return first;
  for (const r of [radius / 2, radius]) for (let i = 0; i < 8; i++) {
    const near = look(x + Math.cos(i * Math.PI / 4) * r, y + Math.sin(i * Math.PI / 4) * r);
    if (near) return near;
  }
  return null;
}

// Where each muscle group sits and which way it faces, so the camera can go and look at it. Worked out once, when
// the model is made, and stored with it.
// { [region]: { layer, layers, y, x, z, yaw, tall, wide } }, for the body's right side; yaw 0 is the front.
export function placesOf(model) {
  const out = {};
  const { pos, faces, masks } = model;
  const best = {};
  for (const part of model.parts) {
    if (!part.region) continue;
    for (let f = part.first; f < part.first + part.count; f++) {
      const a = faces[f * 3] * 3, b = faces[f * 3 + 1] * 3, c = faces[f * 3 + 2] * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], area = Math.hypot(n[0], n[1], n[2]);
      for (let L = 0; L < LAYERS; L++) {
        if (!(masks[f] >> L & 1) || part.last < L) continue;
        const s = (best[part.region] ??= Array.from({ length: LAYERS }, () => ({ area: 0, n: [0, 0, 0], c: [0, 0, 0], lo: [9, 9, 9], hi: [-9, -9, -9] })))[L];
        s.area += area;
        for (let k = 0; k < 3; k++) { const m = (pos[a + k] + pos[b + k] + pos[c + k]) / 3; s.n[k] += n[k]; s.c[k] += m * area; if (m < s.lo[k]) s.lo[k] = m; if (m > s.hi[k]) s.hi[k] = m; }
      }
    }
  }
  for (const [region, ls] of Object.entries(best)) {
    const most = Math.max(...ls.map(l => l.area));
    const layer = ls.findIndex(l => l.area > most * 0.34); // the first layer that shows a good part of it
    const s = ls[layer];
    out[region] = { layer, layers: ls.map(l => l.area > most * 0.12), x: s.c[0] / s.area, y: s.c[1] / s.area, z: s.c[2] / s.area, yaw: Math.atan2(s.n[0], s.n[2]), tall: s.hi[1] - s.lo[1], wide: -s.lo[0] * 2 };
  }
  return out;
}

// What to call what was touched: the muscle's own name, or for a tendon and for a whole group its biggest muscle.
export function nameOf(model, region, part) {
  if (part && part.kind === 0) return part.name;
  return model.parts.filter(p => p.region === region && p.kind === 0).sort((a, b) => b.count - a.count)[0]?.name ?? null;
}
