// Draws the little gym. Three passes: how deep the light gets from the sun, how open the sky is from straight above (which
// darkens the corners where things meet), and then the picture. Needs WebGL 2; without it the page keeps its still picture.
import { breathe } from './breathe.ts';
import { CAST, quiet, type Cloth, type Person } from './cast.ts';
import { STRIDE, walk, wave, type Moment, type Prop } from './moves.ts';
import { PARTS, POINTS } from './people.ts';
import { BONES, add, blend, cross, dot, mix, mul, solve, spin, sub, unit, type M3, type V3 } from './rig.ts';
import { Heap, INKS, THICK, gym, outline, phone, props } from './things.ts';

export type RGB = [number, number, number];
export interface Colours { inks: RGB[]; cloth: Record<Cloth, RGB>; ghost: RGB; shade: number; light: number }
/** Where somebody is on the page: the top of their head, and the floor they stand on. */
export interface Tag { name: string; x: number; y: number; floor: number; state: 'away' | 'coming' | 'back' }
export interface View { side: number; high: number; far: number; at: V3; wide: number }
export interface Options { canvas: HTMLCanvasElement; people: Uint8Array; screen: TexImageSource; colours: Colours; calm: boolean; sharp?: number; /** Not without a real graphics card. */ strict?: boolean; /** Other people than the usual ones, */ cast?: Person[]; /** and nothing round them. */ bare?: boolean; placed?: (tags: Tag[]) => void; arrived?: (name: string) => void; lost?: () => void }

const COMMON = `
precision highp float; precision highp sampler2DShadow;
uniform sampler2DShadow sunMap, skyMap; uniform mat4 SUN, SKY; uniform vec3 sun, eye; uniform float bright;
float spun() { return 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); }
float sunlit(vec3 w, float facing) {
  vec3 c = (SUN * vec4(w, 1.)).xyz * .5 + .5; c.z -= mix(.0032, .0011, clamp(facing, 0., 1.));
  if (c.x < 0. || c.y < 0. || c.x > 1. || c.y > 1.) return 1.;
  float s = 0., go = spun(), one = 1. / float(textureSize(sunMap, 0).x);
  for (int i = 0; i < 12; i++) { float r = sqrt((float(i) + .5) / 12.) * SOFT, a = float(i) * 2.399963 + go; s += texture(sunMap, vec3(c.xy + vec2(cos(a), sin(a)) * r * one, c.z)); }
  return s / 12.;
}
float open(vec3 w, float lift) {
  vec3 c = (SKY * vec4(w, 1.)).xyz * .5 + .5; c.z -= lift; float s = 0., all = 0., go = spun();
  for (int i = 0; i < 16; i++) { float r = sqrt((float(i) + .5) / 16.), a = float(i) * 2.399963 + go, k = 1.2 - r; s += k * texture(skyMap, vec3(c.xy + vec2(cos(a), sin(a)) * r * .034, c.z)); all += k; }
  return s / all;
}
vec3 lit(vec3 c, vec3 n, vec3 w, float gloss, float ao) {
  float f = dot(n, sun), s = f > 0. ? sunlit(w + n * .012, f) : 0.; vec3 v = normalize(eye - w), h = normalize(v + sun);
  vec3 sky = mix(vec3(.40, .385, .38), vec3(.60, .61, .635), n.y * .5 + .5) * ao;
  vec3 o = c * (sky + vec3(.72, .69, .64) * max(f, 0.) * s) * bright;
  float edge = pow(1. - max(dot(n, v), 0.), 4.);
  return o + (gloss * (pow(max(dot(n, h), 0.), 48.) * s + .22 * edge * ao) + .035 * edge) * mix(vec3(1.), c, .3) * bright;
}
vec4 show(vec3 c, float a) { return vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)) * a, a); }
`;
const THING_V = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float k; uniform mat4 VP; uniform vec4 M[3]; out vec3 W, N; flat out int K;
void main() { vec4 q = vec4(p, 1.); W = vec3(dot(M[0], q), dot(M[1], q), dot(M[2], q)); N = vec3(dot(M[0].xyz, n), dot(M[1].xyz, n), dot(M[2].xyz, n)); K = int(k + .5); gl_Position = VP * vec4(W, 1.); }`;
const THING_F = `#version 300 es
${COMMON} in vec3 W, N; flat in int K; uniform vec3 INK[${INKS}]; out vec4 o;
void main() { vec3 n = normalize(N); float ao = K == 8 ? mix(.55, 1., smoothstep(-.8, -.02, W.y)) : mix(.5, 1., open(W + n * .05, .02)); vec3 c = INK[K]; float g = K == 0 ? .5 : K == 8 ? .55 : K == 9 ? .5 : K == 10 ? .9 : K == 3 ? .12 : .16;
 if (K == 8) { vec3 r = reflect(normalize(W - eye), n); c *= mix(.62, 1.3, smoothstep(-.35, .55, r.y)); } o = show(lit(c, n, W, g, ao), 1.); }`;
const BODY = `
layout(location=0) in vec3 p; layout(location=1) in vec2 q; layout(location=2) in vec3 n; layout(location=3) in vec4 b; layout(location=4) in vec4 w;
uniform mat4 VP; uniform vec4 M[3], B[${BONES * 3}];
void bend(vec3 at, vec3 slope, out vec3 W, out vec3 N) {
  vec4 r0 = vec4(0.), r1 = r0, r2 = r0; for (int i = 0; i < 4; i++) { int k = int(b[i] + .5) * 3; r0 += w[i] * B[k]; r1 += w[i] * B[k + 1]; r2 += w[i] * B[k + 2]; }
  vec4 P = vec4(at, 1.); vec4 s = vec4(dot(r0, P), dot(r1, P), dot(r2, P), 1.); vec3 m = vec3(dot(r0.xyz, slope), dot(r1.xyz, slope), dot(r2.xyz, slope));
  W = vec3(dot(M[0], s), dot(M[1], s), dot(M[2], s)); N = vec3(dot(M[0].xyz, m), dot(M[1].xyz, m), dot(M[2].xyz, m));
}`;
const WEAR = `
uniform vec4 wear; // where the sleeves, the legs and the hem of the top end
float topOn(vec3 r, float along) { float neck = length(vec3(r.x, (r.y - 1.492) * .8, (r.z - .03) * .8)) - .088; return min(min((wear.x - along) * .64, r.y - wear.z), min(neck, 1.462 - r.y)); }
float legsOn(vec3 r) { return min(min(1.02 - r.y, r.y - wear.y), .27 - abs(r.x)); }`;
const PERSON_V = `#version 300 es
${BODY} ${WEAR} out vec3 W, N, R; out float A; flat out int K;
void main() { vec3 r = p / 12000.; A = q.x / 255.; K = int(q.y + .5); R = r; vec3 s = normalize(n); float on = K > 0 ? 0. : max(smoothstep(-.012, .012, topOn(r, A)) * 1.25, smoothstep(-.012, .012, legsOn(r))); bend(r + s * .0105 * on, s, W, N); gl_Position = VP * vec4(W, 1.); }`;
const PERSON_F = `#version 300 es
${COMMON} ${WEAR} in vec3 W, N, R; in float A; flat in int K; uniform vec3 skin, dye, wrap, top, bottom, shoes, ghost; uniform float gone; out vec4 o;
float on(float d) { return clamp(d / fwidth(d) + .5, 0., 1.); }
void main() {
  vec3 n = normalize(N), c = skin;
  if (K == 2) c = wrap; else if (K == 1) c = dye; else {
    c = mix(c, bottom, on(legsOn(R))); c = mix(c, top, on(topOn(R, A)));
    c = mix(c, shoes, on(min(.084 + max(0., -R.z) * .35 - R.y, .27 - abs(R.x)))); c = mix(c, shoes * .55, on(.016 - R.y));
    if (R.z > .06) { float x = abs(R.x) - .038; c = mix(c, vec3(.018, .013, .012), on(.0108 - length(vec2(x, (R.y - 1.627) * .74)))); c = mix(c, dye, on(.0042 - max(abs(R.y - 1.668 + x * .1 + x * x * 9.), abs(x) - .019))); c = mix(c, skin * vec3(.42, .26, .24), on(.0036 - max(abs(R.y - 1.5665 - R.x * R.x * 13.), abs(R.x) - .025))); }
  }
  c = mix(c, ghost, gone * .85); float ao = mix(.62, 1., open(W + n * .03, .03)); o = show(lit(c, n, W, .05, ao), 1.);
}`;
const DEEP_V = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 VP; uniform vec4 M[3]; void main() { vec4 q = vec4(p, 1.); gl_Position = VP * vec4(dot(M[0], q), dot(M[1], q), dot(M[2], q), 1.); }`;
const DEEP_BODY_V = `#version 300 es
${BODY} void main() { vec3 W, N; bend(p / 12000., vec3(0., 1., 0.), W, N); gl_Position = VP * vec4(W, 1.); }`;
const DEEP_F = '#version 300 es\nprecision lowp float; void main() {}';
const FLAT_V = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 VP; out vec3 W; void main() { W = p; gl_Position = VP * vec4(p, 1.); }`;
const SCREEN_F = `#version 300 es
${COMMON} in vec3 W; uniform sampler2D app; uniform vec2 size; uniform float dim; out vec4 o;
void main() { vec3 c = pow(texture(app, W.xz / size + .5).rgb, vec3(2.2)); float s = sunlit(W, 1.), a = open(W, .012); vec3 v = normalize(eye - W);
 vec3 r = c * mix(1. - dim, 1., s) * mix(1. - dim * 1.15, 1., a); r += .05 * pow(1. - max(v.y, 0.), 3.); o = show(r, 1.); }`;
const GROUND_F = `#version 300 es
${COMMON} in vec3 W; uniform float dim; uniform vec3 tint; out vec4 o;
void main() { float s = sunlit(W, 1.), a = open(W, .012), d = 1. - mix(1. - dim * .62, 1., s) * mix(1. - dim * .95, 1., a); d *= 1. - smoothstep(5.5, 9.5, length(W.xz * vec2(1., .72))); o = vec4(tint * d, d); }`;

type M4 = Float32Array;
const times = (a: M4, b: M4): M4 => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const look = (eye: V3, at: V3, up: V3): M4 => { const z = unit(sub(eye, at)), x = unit(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]); };
const lens = (fov: number, ratio: number, near: number, far: number, sx = 0, sy = 0): M4 => { const f = 1 / Math.tan(fov / 2); return new Float32Array([f / ratio, 0, 0, 0, 0, f, 0, 0, sx, sy, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]); };
/** A flat view from `dir` that just holds the whole scene. */
function flatView(dir: V3, up: V3): M4 {
  const v = look(dir, [0, 0, 0], up), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const x of [-3.7, 5.6]) for (const y of [-THICK, 2.5]) for (const z of [-7, 7]) for (let i = 0; i < 3; i++) { const q = v[i] * x + v[4 + i] * y + v[8 + i] * z + v[12 + i]; lo[i] = Math.min(lo[i], q); hi[i] = Math.max(hi[i], q); }
  const s = [0, 1, 2].map((i) => 2 / (hi[i] - lo[i])), m = [0, 1, 2].map((i) => -(hi[i] + lo[i]) / (hi[i] - lo[i]));
  return times(new Float32Array([s[0], 0, 0, 0, 0, s[1], 0, 0, 0, 0, -s[2], 0, m[0], m[1], -m[2], 1]), v);
}
const SUN: V3 = unit([-0.62, 1.22, 0.52]);
/** For a box 10 wide and 7 high, and one 10 wide and 11 high. The still pictures are drawn with the same two. */
export const VIEWS = { wide: { side: 0.66, high: 0.62, far: 30, at: [0.3, -0.12, 0.46], wide: 0.318 }, tall: { side: 0.5, high: 0.78, far: 33, at: [0.36, 0.05, 0.36], wide: 0.412 } } satisfies Record<string, View>;

interface Actor { who: Person; bones: Float32Array; place: { at: V3; yaw: number }; gone: number; state: Tag['state']; since: number; moment: Moment; held: { what: Prop['what']; m: Float32Array }[]; top: V3; body: Float32Array }
export interface Gym { look(colours: Colours, screen: TexImageSource): void; call(name: string): void; again(): void; turn(by: number): void; view(v: View): void; draw(at?: number): void; run(on: boolean): void; /** How many dots to draw for each point of the page, at most. */ sharpen(dots: number): void; stop(): void; tags(): Tag[]; time(): number }

export async function openGym({ canvas, people, screen, colours, calm, sharp = 2, strict = false, cast = CAST, bare, placed, arrived, lost }: Options): Promise<Gym> {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: strict }) as WebGL2RenderingContext;
  if (!gl) throw new Error('No WebGL 2 here');
  if (strict) {
    // Some browsers draw in software where there is no card, and don't say so. That would take seconds.
    const info = gl.getExtension('WEBGL_debug_renderer_info'), card = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(card)) throw new Error(`No graphics card here: ${card}`);
  }
  const program = (v: string, f: string, soft = '2.6'): { p: WebGLProgram; at: (name: string) => WebGLUniformLocation | null } => {
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f.replace('SOFT', soft)]] as const) { const s = gl.createShader(type) as WebGLShader; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    const known = new Map<string, WebGLUniformLocation | null>();
    return { p, at: (name) => { if (!known.has(name)) known.set(name, gl.getUniformLocation(p, name)); return known.get(name) ?? null; } };
  };
  const things = program(THING_V, THING_F), folk = program(PERSON_V, PERSON_F), deep = program(DEEP_V, DEEP_F), deepFolk = program(DEEP_BODY_V, DEEP_F), glass = program(FLAT_V, SCREEN_F), floor = program(FLAT_V, GROUND_F);

  // Shapes. The browser gets the programs above ready meanwhile, on the side.
  await breathe();
  const heap = new Heap(); phone(heap); heap.mark('handset'); await breathe(); gym(heap); await breathe(); props(heap); await breathe();
  const vao = (fill: () => void): WebGLVertexArrayObject => { const v = gl.createVertexArray(); gl.bindVertexArray(v); fill(); gl.bindVertexArray(null); return v; };
  const load = (kind: number, data: AllowSharedBufferSource): void => { gl.bindBuffer(kind, gl.createBuffer()); gl.bufferData(kind, data, gl.STATIC_DRAW); };
  const solid = vao(() => { load(gl.ARRAY_BUFFER, new Float32Array(heap.points)); load(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(heap.faces)); [[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o); }); });
  const bodies = vao(() => {
    load(gl.ARRAY_BUFFER, people.subarray(0, POINTS * 20)); load(gl.ELEMENT_ARRAY_BUFFER, people.subarray(POINTS * 20));
    ([[0, 3, gl.SHORT, false, 0], [1, 2, gl.UNSIGNED_BYTE, false, 6], [2, 3, gl.BYTE, true, 8], [3, 4, gl.UNSIGNED_BYTE, false, 12], [4, 4, gl.UNSIGNED_BYTE, true, 16]] as const).forEach(([i, n, type, norm, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, 20, o); });
  });
  const fan = (line: V3[]): { v: WebGLVertexArrayObject; n: number } => ({ n: line.length, v: vao(() => { load(gl.ARRAY_BUFFER, new Float32Array(line.flat())); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); }) });
  const display = fan(outline(16, 0.002)), ground = fan([[-9.5, -THICK, -9.5], [-9.5, -THICK, 9.5], [9.5, -THICK, 9.5], [9.5, -THICK, -9.5]]);

  // Asking how a program is doing waits until it is done, so ask only when it is.
  const side = gl.getExtension('KHR_parallel_shader_compile');
  for (const { p } of [things, folk, deep, deepFolk, glass, floor]) {
    while (side && !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR)) await new Promise((r) => { setTimeout(r, 16); });
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error([...(gl.getAttachedShaders(p) ?? []).map((s) => gl.getShaderInfoLog(s)), gl.getProgramInfoLog(p)].filter(Boolean).join('\n') || 'The shaders do not fit');
    await breathe();
  }

  // Light
  const depth = (size: number): { size: number; map: WebGLTexture; buffer: WebGLFramebuffer } => {
    const map = gl.createTexture(), buffer = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, map); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { size, map, buffer };
  };
  const sunMap = depth(sharp > 1.5 ? 2048 : 1024), skyMap = depth(512), sunView = flatView(SUN, [0, 1, 0]), skyView = flatView([0, 1, 0], [0, 0, -1]);
  const app = gl.createTexture();
  const wear = (now: Colours, picture: TexImageSource): void => { colours = now; gl.bindTexture(gl.TEXTURE_2D, app); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const sharper = gl.getExtension('EXT_texture_filter_anisotropic'); if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  wear(colours, screen);

  // People
  const STILL = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
  const rows = (turned: M3, at: V3, size = 1): Float32Array => { const o = new Float32Array(12); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) o[r * 4 + c] = turned[c][r] * size; o[r * 4 + 3] = at[r]; } return o; };
  const actors: Actor[] = cast.map((who) => ({ who, bones: new Float32Array(BONES * 12), place: who.away ? { at: who.away.at, yaw: who.away.yaw } : { at: who.at, yaw: who.yaw }, gone: who.away ? 1 : 0, state: who.away ? 'away' : 'back', since: 0, moment: quiet(0), held: [], top: [0, 0, 0], body: STILL }));
  const SPEED = 2.05, dist = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[2] - b[2]), facing = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
  const towards = (a: number, b: number, k: number): number => { const d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; return a + d * Math.min(1, Math.max(0, k)); };
  /** On the way back: a wave, a walk to the phone, a hop up, and on to the place where they train. */
  function comeBack(a: Actor, t: number): Moment | null {
    const w = a.who, off = w.away as NonNullable<Person['away']>, s = t - a.since, WAVE = 1.05, HOP = 0.52, way = dist(off.at, off.edge) / SPEED, on = dist(off.land, w.at) / SPEED;
    a.gone = 1 - Math.min(1, Math.max(0, (s - 0.12) / 0.6)); const go = facing(off.at, off.edge), last = facing(off.land, w.at);
    if (s < WAVE) { a.place = { at: off.at, yaw: towards(off.yaw, go, (s - WAVE + 0.25) / 0.25) }; return wave(s); }
    if (s < WAVE + way) { const u = (s - WAVE) / way; a.place = { at: blend(off.at, off.edge, u), yaw: go }; return walk(((s - WAVE) * SPEED) / STRIDE); }
    if (s < WAVE + way + HOP) { const u = (s - WAVE - way) / HOP, p = blend(off.edge, off.land, u); p[1] = mix(-THICK, 0, u) + 1.35 * u * (1 - u) + 0.0; a.place = { at: p, yaw: towards(go, last, u) }; const m = walk(0.12 + u * 0.2); m.pose.hands = [[0.42, 1.25, 0.18], [-0.42, 1.25, 0.18]]; return m; }
    if (s < WAVE + way + HOP + on) { const u = (s - WAVE - way - HOP) / on; a.place = { at: blend(off.land, w.at, u), yaw: last }; return walk(((s - WAVE - way) * SPEED) / STRIDE); }
    const u = s - WAVE - way - HOP - on; a.place = { at: w.at, yaw: towards(last, w.yaw, u / 0.35) };
    if (u > 0.35) { a.state = 'back'; a.since = t; arrived?.(w.name); return w.move(0); }
    return walk(0.02);
  }
  function pose(t: number): void {
    for (const a of actors) {
      const w = a.who; let m: Moment;
      if (a.state === 'away') m = quiet(t + w.size * 40); else if (a.state === 'coming') m = comeBack(a, t) ?? quiet(t); else m = w.move(w.away ? t - a.since : t + w.from);
      const end = solve(m.pose, a.bones), body = spin(0, a.place.yaw); a.moment = m; a.body = rows(body, a.place.at, w.size);
      a.held = (m.props ?? []).map((p) => { const q = p.turn ?? spin(0), turned = [0, 1, 2].map((i) => { const c = q[i]; return add(add(mul(body[0], c[0]), mul(body[1], c[1])), mul(body[2], c[2])); }) as M3, at = mul(p.at, w.size); return { what: p.what, m: rows(turned, add(a.place.at, add(add(mul(body[0], at[0]), mul(body[1], at[1])), mul(body[2], at[2])))) }; });
      const crown = add(end.head.at, [0, 0.36, 0]); a.top = add(a.place.at, add(add(mul(body[0], crown[0]), mul(body[1], crown[1])), mul(body[2], crown[2])));
    }
  }

  // Drawing
  let width = 0, height = 0, now = 0, before = 0, asked = 0, on = false, sway = 0, wanted = 0, camera: View = VIEWS.wide, eye: V3 = [0, 0, 0], VP: M4 = new Float32Array(16), over = false;
  const parts = (name: string): void => { const [from, n] = heap.marks[name]; gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, from * 4); };
  const drawSolid = (u: { at: (n: string) => WebGLUniformLocation | null }, ghosts: boolean): void => { gl.bindVertexArray(solid); gl.uniform4fv(u.at('M'), STILL); if (!bare) { parts('handset'); parts('gym'); } for (const a of actors) if (ghosts || a.gone < 1) for (const h of a.held) { gl.uniform4fv(u.at('M'), h.m); parts(h.what); } };
  const drawFolk = (u: { at: (n: string) => WebGLUniformLocation | null }, full: boolean): void => {
    gl.bindVertexArray(bodies);
    for (const a of actors) {
      const w = a.who; gl.uniform4fv(u.at('M'), a.body); gl.uniform4fv(u.at('B'), a.bones);
      if (full) {
        gl.uniform4f(u.at('wear'), w.sleeve, w.leg, w.hem ?? 0.965, 0);
        gl.uniform3fv(u.at('skin'), rgb(w.skin)); gl.uniform3fv(u.at('dye'), rgb(w.dye ?? '#17110e')); gl.uniform3fv(u.at('top'), colours.cloth[w.top]); gl.uniform3fv(u.at('wrap'), colours.cloth[w.wrap ?? w.top]); gl.uniform3fv(u.at('bottom'), colours.cloth[w.bottom]); gl.uniform3fv(u.at('shoes'), colours.cloth[w.shoes]); gl.uniform3fv(u.at('ghost'), colours.ghost); gl.uniform1f(u.at('gone'), a.gone);
      }
      for (const part of [w.body, ...w.hair]) { const [from, n] = PARTS[part]; gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, from * 2); }
    }
  };
  const use = (u: ReturnType<typeof program>): typeof u => {
    gl.useProgram(u.p); gl.uniformMatrix4fv(u.at('VP'), false, VP); gl.uniformMatrix4fv(u.at('SUN'), false, sunView); gl.uniformMatrix4fv(u.at('SKY'), false, skyView);
    gl.uniform1i(u.at('sunMap'), 0); gl.uniform1i(u.at('skyMap'), 1); gl.uniform1i(u.at('app'), 2); gl.uniform3fv(u.at('sun'), SUN); gl.uniform3fv(u.at('eye'), eye); gl.uniform1f(u.at('bright'), colours.light); gl.uniform1f(u.at('dim'), colours.shade); return u;
  };
  function paint(): void {
    const a = camera.side + sway, c: V3 = [Math.sin(a) * Math.cos(camera.high), Math.sin(camera.high), Math.cos(a) * Math.cos(camera.high)]; eye = add(camera.at, mul(c, camera.far));
    VP = times(lens(camera.wide, width / height, camera.far - 12, camera.far + 14), look(eye, camera.at, [0, 1, 0]));
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
    for (const [m, v] of [[sunMap, sunView], [skyMap, skyView]] as const) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, m.buffer); gl.viewport(0, 0, m.size, m.size); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(deep.p); gl.uniformMatrix4fv(deep.at('VP'), false, v); drawSolid(deep, true);
      gl.useProgram(deepFolk.p); gl.uniformMatrix4fv(deepFolk.at('VP'), false, v); drawFolk(deepFolk, false);
    }
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    [sunMap.map, skyMap.map, app].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.activeTexture(gl.TEXTURE0 + 2);
    const s = use(glass); gl.uniform2f(s.at('size'), 402 * (5.6 / 402), 874 * (5.6 / 402)); gl.bindVertexArray(display.v); if (!bare) gl.drawArrays(gl.TRIANGLE_FAN, 0, display.n);
    const t = use(things); gl.uniform3fv(t.at('INK'), colours.inks.flat()); drawSolid(t, false);
    drawFolk(use(folk), true);
    const f = use(floor); gl.uniform3f(f.at('tint'), 0, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(ground.v); gl.drawArrays(gl.TRIANGLE_FAN, 0, ground.n); gl.depthMask(true); gl.bindVertexArray(null);
  }
  const seen = (p: V3): [number, number] => { const [x, y, , w] = [0, 1, 2, 3].map((r) => VP[r] * p[0] + VP[4 + r] * p[1] + VP[8 + r] * p[2] + VP[12 + r]); return [(x / w / 2 + 0.5) * width, (0.5 - y / w / 2) * height]; };
  const tags = (): Tag[] => actors.filter((a) => a.who.away).map((a) => { const [x, y] = seen(a.top); return { name: a.who.name, x, y, floor: seen(a.place.at)[1], state: a.state }; });
  function draw(at = now): void { if (over || !width) return; now = at; pose(now); paint(); placed?.(tags()); }
  function frame(stamp: number): void { asked = 0; if (!on || over) return; const gap = Math.min(0.05, (stamp - before) / 1000 || 0.016); before = stamp; sway = mix(sway, wanted, 1 - Math.exp(-gap * 7)); draw(now + gap); asked = requestAnimationFrame(frame); }
  const fit = (): void => { const box = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio, sharp); if (!box.width) return; width = box.width; height = box.height; canvas.width = Math.round(width * k); canvas.height = Math.round(height * k); draw(); };
  const watch = new ResizeObserver(fit); watch.observe(canvas);
  const gone = (e: Event): void => { e.preventDefault(); over = true; lost?.(); };
  canvas.addEventListener('webglcontextlost', gone);
  fit();
  return {
    look(c, picture) { wear(c, picture); draw(); },
    call(name) { const a = actors.find((x) => x.who.name === name); if (!a || a.state !== 'away') return; if (calm) { a.state = 'back'; a.gone = 0; a.place = { at: a.who.at, yaw: a.who.yaw }; a.since = now; draw(); arrived?.(name); return; } a.state = 'coming'; a.since = now; },
    again() { for (const a of actors) if (a.who.away) { a.state = 'away'; a.gone = 1; a.place = { at: a.who.away.at, yaw: a.who.away.yaw }; } draw(); },
    turn(by) { wanted = Math.max(-0.42, Math.min(0.42, by)); if (!on) { sway = wanted; draw(); } },
    view(v) { camera = v; draw(); },
    draw, tags, time: () => now,
    run(yes) { if (yes === on || calm) return; on = yes; if (on) { before = performance.now(); asked ||= requestAnimationFrame(frame); } else { cancelAnimationFrame(asked); asked = 0; } },
    sharpen(dots) { sharp = dots; fit(); },
    stop() { over = true; cancelAnimationFrame(asked); watch.disconnect(); canvas.removeEventListener('webglcontextlost', gone); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
/** A colour as light adds up, which is not how a screen's numbers do. */
export const rgb = (hex: string): RGB => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as RGB;
