// Draws the body. Plain WebGL (the old, small kind), which every browser has, a phone's as well.
import { STRIDE } from './model';

export const REGION_SLOTS = 28; // muscle groups the shader can light, 0 being "none"

const VERTEX = `
attribute vec3 aPos; attribute vec2 aInfo; attribute vec2 aFlat; attribute vec4 aNormal; attribute vec4 aLight;
uniform mat4 uView; uniform vec3 uLo, uSize, uLayer; uniform float uSide; uniform float uLit[${REGION_SLOTS}];
varying vec3 vNormal, vPlace; varying vec2 vFlat; varying vec4 vMix; varying float vKind;
void main() {
  vec3 p = uLo + aPos * uSize; p.x *= uSide;
  int region = int(aInfo.x + 0.5);
  vNormal = aNormal.xyz; vPlace = p; vFlat = aFlat; vKind = aNormal.w * 127.0;
  vMix = vec4(dot(aLight.xyz, uLayer), aInfo.y / 255.0, uLit[region], aLight.w);
  gl_Position = uView * vec4(p, 1.0);
}`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uRelief; uniform float uDetail, uSide, uDim, uFlash, uPale; uniform vec3 uEye, uRight, uUp, uBack, uAccent, uRim; uniform vec4 uSweep;
varying vec3 vNormal, vPlace; varying vec2 vFlat; varying vec4 vMix; varying float vKind;
vec3 lin(vec3 c) { return c * c * (c * 0.3 + 0.7); }
void main() {
#ifdef SWEEP
  float edge = (vPlace.y - uSweep.y) * uSweep.x;
  if (edge < 0.0) discard;
#endif
  vec3 smoothN = normalize(vNormal);
  // the picture holds how the fibres bend the light, and along the surface itself how deep the groove is
  vec3 d = (texture2D(uRelief, vFlat).rgb * 2.0 - 1.0) * 0.8 * uDetail;
  float deep = dot(d, smoothN);
  vec3 n = normalize(smoothN + (d - deep * smoothN) * 1.15);
  n.x *= uSide; smoothN.x *= uSide;
  vec3 V = normalize(uEye - vPlace);
  float light = vMix.x, lit = vMix.z;
  float hollow = clamp(1.0 + deep * 1.25, 0.18, 1.45);

  // what it is made of
  float tendon = smoothstep(0.34, 0.78, vMix.y + deep * 0.34);
  vec3 flesh = mix(lin(vec3(0.265, 0.070, 0.065)), lin(vec3(0.690, 0.285, 0.240)), clamp(0.52 + deep * 0.85 + (vMix.w - 0.5) * 0.14, 0.0, 1.0));
  vec3 ivory = lin(vec3(0.835, 0.755, 0.640)), bone = lin(vec3(0.865, 0.800, 0.695)), skin = lin(vec3(0.560, 0.520, 0.490)), ribs = lin(vec3(0.42, 0.155, 0.14));
  vec3 base = mix(flesh, ivory, tendon); float shine = mix(0.30, 0.22, tendon), tight = mix(30.0, 20.0, tendon);
  if (vKind > 0.5) { if (vKind < 1.5) base = ivory; else if (vKind < 2.5) { base = bone; shine = 0.12; tight = 14.0; } else if (vKind < 3.5) { base = skin; shine = 0.10; tight = 10.0; } else base = ribs; }
  base *= mix(1.0, hollow, vKind > 2.5 && vKind < 3.5 ? 0.35 : 0.85);

  // when one group is picked the others step back into grey
  float grey = dot(base, vec3(0.34, 0.51, 0.15)); grey = grey / (grey + 0.42);
  vec3 stone = mix(vec3(0.030, 0.034, 0.040) + grey * vec3(0.52, 0.56, 0.62), vec3(0.16) + grey * vec3(0.62, 0.64, 0.67), uPale);
  base = mix(base, stone, uDim * (1.0 - lit));
  vec3 hot = uAccent * (0.52 + 0.62 * clamp(0.45 + deep * 0.7, 0.0, 1.0)) * mix(1.0, 1.12, tendon);
  base = mix(base, hot, lit);

  // three lamps that follow the viewer: a warm key, a soft fill, and a rim from behind
  vec3 key = normalize(-0.62 * uRight + 0.66 * uUp + 0.48 * uBack), fill = normalize(0.90 * uRight + 0.02 * uUp + 0.36 * uBack);
  vec3 behindR = normalize(0.80 * uRight + 0.34 * uUp - 0.56 * uBack), behindL = normalize(-0.88 * uRight + 0.20 * uUp - 0.48 * uBack);
  float kd = max(0.0, (dot(n, key) + 0.12) / 1.12), fd = max(0.0, (dot(n, fill) + 0.25) / 1.25);
  float sky = n.y * 0.5 + 0.5, open = light * light;
  vec3 lamp = vec3(2.10, 1.98, 1.84) * kd * mix(0.35, 1.0, light) + vec3(0.30, 0.36, 0.46) * fd * light + mix(vec3(0.115, 0.095, 0.095), vec3(0.30, 0.32, 0.37), sky) * open;
  lamp *= 1.0 + uPale * 0.35;
  vec3 colour = base * lamp;
  float facing = max(0.0, dot(n, V));
  vec3 H = normalize(key + V);
  colour += vec3(1.0, 0.95, 0.90) * pow(max(0.0, dot(n, H)), tight) * shine * light * clamp(hollow, 0.3, 1.2);
  float thin = pow(1.0 - max(0.0, dot(smoothN, V)), 3.0);
  float back = max(0.0, dot(n, behindR)) + max(0.0, dot(n, behindL)) * 0.8;
  colour += uRim * back * (0.07 + thin * 1.25) * light * (1.0 - uPale * 0.7);
  colour += uAccent * lit * (0.08 + thin * 0.8 + uFlash * 0.9) * (0.4 + 0.6 * light);
#ifdef SWEEP
  colour += uAccent * exp(-edge * 34.0) * 2.4;
#endif
  colour = colour * (2.51 * colour + 0.03) / (colour * (2.43 * colour + 0.59) + 0.14); // film-like: deep darks, soft brights
  gl_FragColor = vec4(pow(clamp(colour, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

const FLOOR_V = `attribute vec2 aSpot; uniform mat4 uView; uniform vec4 uAt; varying vec2 vSpot; void main() { vSpot = aSpot; gl_Position = uView * vec4(aSpot.x * uAt.w, uAt.x, uAt.y + aSpot.y * uAt.z, 1.0); }`;
const FLOOR_F = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec4 uShade; varying vec2 vSpot;
void main() {
  float r = length(vSpot); vec2 l = vSpot * vec2(3.4, 1.55) - vec2(0.82, 0.0), k = vSpot * vec2(3.4, 1.55) + vec2(0.82, 0.0);
  float feet = exp(-dot(l, l) * 1.9) + exp(-dot(k, k) * 1.9);
  gl_FragColor = vec4(uShade.rgb, uShade.a * (max(0.0, 1.0 - r) * 0.55 + feet * 0.6) * (1.0 - smoothstep(0.7, 1.0, r)));
}`;

// Brings a picture that was drawn smaller to the screen, and rounds off its jagged edges. Only where light meets dark, so
// the fibres stay sharp. (The well-known FXAA, in short.)
const SOFT_V = `attribute vec2 aSpot; varying vec2 vSpot; void main() { vSpot = aSpot; gl_Position = vec4(aSpot, 0.0, 1.0); }`;
const SOFT_F = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uPicture; uniform vec2 uStep; varying vec2 vSpot;
float bright(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
void main() {
  vec2 p = vSpot * 0.5 + 0.5; vec3 m = texture2D(uPicture, p).rgb;
  float a = bright(texture2D(uPicture, p + vec2(-1.0, -1.0) * uStep).rgb), b = bright(texture2D(uPicture, p + vec2(1.0, -1.0) * uStep).rgb);
  float c = bright(texture2D(uPicture, p + vec2(-1.0, 1.0) * uStep).rgb), d = bright(texture2D(uPicture, p + vec2(1.0, 1.0) * uStep).rgb), e = bright(m);
  float lo = min(e, min(min(a, b), min(c, d))), hi = max(e, max(max(a, b), max(c, d)));
  gl_FragColor = vec4(m, 1.0);
  if (hi - lo < max(0.045, hi * 0.13)) return;
  vec2 along = vec2(c + d - a - b, a + c - b - d);
  along = clamp(along / (min(abs(along.x), abs(along.y)) + max((a + b + c + d) * 0.03125, 0.0078125)), -8.0, 8.0) * uStep;
  vec3 near = 0.5 * (texture2D(uPicture, p - along * 0.166667).rgb + texture2D(uPicture, p + along * 0.166667).rgb);
  vec3 wide = near * 0.5 + 0.25 * (texture2D(uPicture, p - along * 0.5).rgb + texture2D(uPicture, p + along * 0.5).rgb);
  float w = bright(wide);
  gl_FragColor = vec4(w < lo || w > hi ? near : wide, 1.0);
}`;

function program(gl, vertex, fragment, names) {
  const make = (type, text) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, text); gl.compileShader(s);
    if (__DEV__ && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`3D shader: ${gl.getShaderInfoLog(s)}`);
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, make(gl.VERTEX_SHADER, vertex)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, fragment));
  names.forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`3D program: ${gl.getProgramInfoLog(p)}`);
  const spots = {};
  return { use: () => gl.useProgram(p), at: name => (name in spots ? spots[name] : (spots[name] = gl.getUniformLocation(p, name))) };
}

// Every question asked of the graphics chip makes a phone wait for the answer, so there are as few as possible, and
// most of them are asked here at the start.
export function createEngine(gl, model) {
  const names = ['aPos', 'aInfo', 'aFlat', 'aNormal', 'aLight'];
  const body = program(gl, VERTEX, FRAGMENT, names);
  const floor = program(gl, FLOOR_V, FLOOR_F, ['aSpot']);
  let sweeping = null, soft = null; // made when a layer is first peeled off, and when a picture is first drawn smaller

  const buffer = (target, data) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
  const points = buffer(gl.ARRAY_BUFFER, model.points);
  const layers = model.layers.map(list => ({ buffer: buffer(gl.ELEMENT_ARRAY_BUFFER, list), count: list.length }));
  const square = buffer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

  // Until the picture of the fibres is there, one flat grey dot stands in for it: "no change".
  const picture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, picture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  let detail = 0;

  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);

  const spotsOf = n => { for (let i = 0; i < 5; i++) if (i < n) gl.enableVertexAttribArray(i); else gl.disableVertexAttribArray(i); };

  function drawBody(p, f, layer, sweep) {
    p.use();
    gl.uniformMatrix4fv(p.at('uView'), false, f.view.matrix);
    gl.uniform3fv(p.at('uLo'), model.lo); gl.uniform3fv(p.at('uSize'), model.size);
    gl.uniform3f(p.at('uLayer'), layer === 0 ? 1 : 0, layer === 1 ? 1 : 0, layer === 2 ? 1 : 0);
    gl.uniform1fv(p.at('uLit[0]'), f.lit);
    gl.uniform1i(p.at('uRelief'), 0); gl.uniform1f(p.at('uDetail'), detail);
    gl.uniform1f(p.at('uDim'), f.dim); gl.uniform1f(p.at('uFlash'), f.flash); gl.uniform1f(p.at('uPale'), f.colours.pale);
    gl.uniform3fv(p.at('uEye'), f.view.eye); gl.uniform3fv(p.at('uRight'), f.view.right); gl.uniform3fv(p.at('uUp'), f.view.up); gl.uniform3fv(p.at('uBack'), f.view.back);
    gl.uniform3fv(p.at('uAccent'), f.colours.accent); gl.uniform3fv(p.at('uRim'), f.colours.rim);
    if (sweep) gl.uniform4f(p.at('uSweep'), sweep[0], sweep[1], 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, points); spotsOf(5);
    gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, STRIDE, 0);
    gl.vertexAttribPointer(1, 2, gl.UNSIGNED_BYTE, false, STRIDE, 6);
    gl.vertexAttribPointer(2, 2, gl.UNSIGNED_SHORT, true, STRIDE, 8);
    gl.vertexAttribPointer(3, 4, gl.BYTE, true, STRIDE, 12);
    gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, STRIDE, 16);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, layers[layer].buffer);
    for (const side of [1, -1]) {
      gl.uniform1f(p.at('uSide'), side); gl.frontFace(side > 0 ? gl.CCW : gl.CW);
      gl.drawElements(gl.TRIANGLES, layers[layer].count, gl.UNSIGNED_SHORT, 0);
    }
  }

  // ---- a picture beside the screen, to round its edges off before it is shown ----
  let beside = null;
  function room(width, height) {
    if (beside?.width === width && beside.height === height) return beside;
    if (beside) { gl.deleteFramebuffer(beside.frame); gl.deleteTexture(beside.picture); gl.deleteRenderbuffer(beside.depth); }
    const b = { width, height, frame: gl.createFramebuffer(), picture: gl.createTexture(), depth: gl.createRenderbuffer() };
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.picture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, b.depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, width, height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.picture, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, b.depth);
    b.works = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return beside = b;
  }

  function scene(f, width, height) {
    const c = f.colours;
    gl.viewport(0, 0, width, height);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.clearColor(c.back[0], c.back[1], c.back[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // the shadow under the feet. The picture itself stays solid there, or the page would shine through it
    gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.bindBuffer(gl.ARRAY_BUFFER, square); spotsOf(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    floor.use(); gl.uniformMatrix4fv(floor.at('uView'), false, f.view.matrix); gl.uniform4f(floor.at('uAt'), -0.012, 0.09, 0.28, 0.42); gl.uniform4f(floor.at('uShade'), c.shade[0], c.shade[1], c.shade[2], c.shade[3]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE);
    if (f.sweep < 1 && f.from !== f.layer) {
      // one layer comes off from the top down, with a bright line where it does
      sweeping ??= program(gl, VERTEX, `#define SWEEP\n${FRAGMENT}`, names);
      const y = 1.72 - f.sweep * 1.8;
      drawBody(sweeping, f, f.layer, [1, y]); drawBody(sweeping, f, f.from, [-1, y]);
    } else drawBody(body, f, f.layer, null);
  }

  return {
    // source: an <img> with the picture of the fibres
    showRelief(source) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, picture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      detail = 1;
    },
    // f: { width, height, view, layer, from, sweep, lit, dim, flash, colours, share }
    // share: 0 to draw straight onto the screen; otherwise the edges are rounded off after, and it is the part of the
    // screen's own fineness to draw at: 1 all of it, less to keep a slow phone moving.
    draw(f) {
      const to = f.share ? room(Math.max(1, Math.round(f.width * f.share)), Math.max(1, Math.round(f.height * f.share))) : null;
      if (!to?.works) return scene(f, f.width, f.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.frame);
      scene(f, to.width, to.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, f.width, f.height);
      soft ??= program(gl, SOFT_V, SOFT_F, ['aSpot']);
      soft.use(); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, to.picture);
      gl.uniform1i(soft.at('uPicture'), 1); gl.uniform2f(soft.at('uStep'), 1 / to.width, 1 / to.height);
      gl.bindBuffer(gl.ARRAY_BUFFER, square); spotsOf(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.activeTexture(gl.TEXTURE0);
    },
  };
}
