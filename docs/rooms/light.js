/* SPOR rooms — light: one light direction per scene, colour ramps, foot
   shadows, lit figures, lamps at night and figure/background separation. */

import { roofHalf } from './housekit.js';
import { LOOKS } from './looks.js';
import { disc } from './pixels.js';

/* ---------- light: colour ramps and one light direction ----------
   A chapter can give its scene a light: LOOKS[ch].light =
     { x, y, z,        direction the light comes FROM (x<0 left, y up, z toward the viewer)
       shadow, light } the colours a ramp runs toward on its dark and lit ends
   Every colour then has a six-step ramp: three steps toward the shadow
   colour (hue-shifted, not grey) and two toward the light colour. Painters
   record where light falls and where shadows are cast (lightSpan); at the
   end of a building one pass moves each pixel there along its own ramp, so
   a shadow keeps the brick or tile pattern under it and every shadow in
   the scene has the same hue and the same direction. */
export const LIGHT_STEP = 0.2;
// The lights scenes get from their sky unless a look names its own:
//   dusk  the low sun on the left of the default farm sunset
//   day   a high sun up on the left (daySun draws it there)
//   dayR  Dalsgård's high sun on the right
//   moon  a weak cool light from above right on night scenes
//   grey  overcast: soft light from straight above, faint shadows
const LIGHTS = {
  dusk: { x: -1, y: 0.32, z: 0.55, shadow: '#2a1a40', light: '#ffc478', lamps: 0.6 },
  day: { x: -0.55, y: 1, z: 0.6, shadow: '#26304c', light: '#fff4d8' },
  dayR: { x: 0.55, y: 1, z: 0.6, shadow: '#26304c', light: '#fff4d8' },
  moon: { x: 0.45, y: 0.8, z: 0.6, shadow: '#080c1c', light: '#c8d4ee', str: 0.65, lamps: 1 },
  grey: { x: -0.15, y: 1, z: 0.55, shadow: '#262c3a', light: '#eceef0', str: 0.6 }
};
const ROOM_LIGHT = { farm: 'dusk', street: 'moon', coast: 'day', lango: 'day', nordenbro: 'grey', dalsgaard: 'dayR' };
// The sky over a scene: 'dusk', 'day', 'dayR', 'moon', 'grey', a look's own
// light object, or null indoors (the audio engine picks its ambience by it).
export function skyOf(V) {
  if (!V.chapterId) return null;   // the title screen keeps its own look
  const L = LOOKS[V.chapterId] || {}, room = V.roomId || 'farm';
  if (L.light === false || !ROOM_LIGHT[room]) return null;   // indoors the sky's light doesn't reach
  return L.light || (L.day ? (room === 'dalsgaard' ? 'dayR' : 'day') : L.night ? 'moon' : ROOM_LIGHT[room]);
}
export function lightOf(V) {
  let S = skyOf(V);
  if (!S) return null;
  if (typeof S === 'string') S = LIGHTS[S];
  if (!S) return null;
  if (!S.v) {
    const n = Math.hypot(S.x, S.y, S.z);
    S.v = [S.x / n, S.y / n, S.z / n];
    S.sr = parseInt(S.shadow.slice(1, 3), 16); S.sg = parseInt(S.shadow.slice(3, 5), 16); S.sb = parseInt(S.shadow.slice(5, 7), 16);
    S.lr = parseInt(S.light.slice(1, 3), 16); S.lg = parseInt(S.light.slice(3, 5), 16); S.lb = parseInt(S.light.slice(5, 7), 16);
    S.cache = new Map();
  }
  return S;
}
// Record a horizontal run of pixels to move `amt` steps along their ramps
// (negative = into shadow, positive = into light).
export function lightSpan(V, y, x0, x1, amt) {
  const LT = V.lit;
  if (LT && amt && x1 > x0) LT.ops.push(y | 0, Math.round(x0), Math.round(x1), amt);
}
// A shadow that lands on the roof: only where there is roof at that row.
export function roofSpan(V, y, x0, x1, amt) {
  const F = V.lit && V.lit.roof;
  if (!F || y < F.yTop || y >= F.yTop + F.RH) return;
  const half = roofHalf(F.shape, y - F.yTop, F.RH, F.full);
  lightSpan(V, y, Math.max(x0, F.cx - half + 1), Math.min(x1, F.cx + half - 1), amt);
}
export function lightRect(V, x, y, w, h, amt) { for (let r = 0; r < h; r++) lightSpan(V, y + r, x, x + w, amt); }
export function lightPass(ctx, V) {
  const LT = V.lit, ops = LT.ops;
  if (!ops.length) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < ops.length; i += 4) {
    y0 = Math.min(y0, ops[i]); y1 = Math.max(y1, ops[i] + 1);
    x0 = Math.min(x0, ops[i + 1]); x1 = Math.max(x1, ops[i + 2]);
  }
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(V.w, x1); y1 = Math.min(V.h, y1);
  if (x1 <= x0 || y1 <= y0) return;
  const W = x1 - x0, img = ctx.getImageData(x0, y0, W, y1 - y0), d = img.data, C = LT.cache;
  for (let i = 0; i < ops.length; i += 4) {
    const y = ops[i] - y0, amt = ops[i + 3];
    if (y < 0 || y >= y1 - y0) continue;
    const a = Math.max(0, ops[i + 1] - x0), b = Math.min(W, ops[i + 2] - x0);
    const t = Math.min(0.9, Math.abs(amt) * LIGHT_STEP * (amt > 0 ? 1.1 : 1) * (LT.str || 1));
    const tr = amt > 0 ? LT.lr : LT.sr, tg = amt > 0 ? LT.lg : LT.sg, tb = amt > 0 ? LT.lb : LT.sb;
    for (let x = a; x < b; x++) {
      const k = (y * W + x) * 4, key = (d[k] << 16 | d[k + 1] << 8 | d[k + 2]) * 16 + amt + 8;
      let v = C.get(key);
      if (v === undefined) {
        v = Math.round(d[k] + (tr - d[k]) * t) << 16 | Math.round(d[k + 1] + (tg - d[k + 1]) * t) << 8 | Math.round(d[k + 2] + (tb - d[k + 2]) * t);
        C.set(key, v);
      }
      d[k] = v >> 16; d[k + 1] = (v >> 8) & 255; d[k + 2] = v & 255;
    }
  }
  ctx.putImageData(img, x0, y0);
  ops.length = 0;
}

// Sky as a finely banded pixel gradient (~8px bands) so tall phone screens
// get a smooth dusk sky instead of six huge stripes.

// The high sun of a day scene, up on the left where the day light comes from.
export function daySun(ctx, V, force) {
  const L = LOOKS[V.chapterId] || {};
  if ((!L.day && !force) || L.noSun || (!force && !L.sky)) return;   // a day look on the default dusk sky keeps that sky as it is
  const x = Math.round(V.w * 0.16 - V.cam * 0.03), y = Math.round(V.horizon * 0.24);
  ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = L.sunGlow || '#fff4c8'; disc(ctx, x, y, 11); ctx.restore();
  ctx.fillStyle = L.sun || '#fffaf0'; disc(ctx, x, y, 6);
}
// Ground shadows for the people and animals: a dark spot under the feet and
// a short shadow trailing away from the light. list: [{x, w, h}] in screen x.
export function footShadows(ctx, V, list) {
  const LT = lightOf(V);
  if (!LT || !list.length) return;
  LT.ops = LT.ops || []; LT.ops.length = 0; V.lit = LT;
  const sd = LT.v[0] < 0 ? 1 : -1, k = Math.abs(LT.v[0]) / (LT.v[1] + LT.v[2]), wl = V.wl;
  for (const f of list) {
    const cx = Math.round(f.x), half = f.w >> 1, len = Math.max(1, Math.min(18, Math.round(f.h * k * 0.6)));
    lightSpan(V, wl, cx - half + 1, cx + half, -1);
    const a = cx, b = cx + sd * (half + len);
    lightSpan(V, wl - 1, Math.min(a, b), Math.max(a, b), -2);
    const c = cx + sd * 2, d = cx + sd * (half + len - 3);
    if ((d - c) * sd > 0) lightSpan(V, wl - 2, Math.min(c, d), Math.max(c, d), -1);
  }
  lightPass(ctx, V); V.lit = null;
}
// A figure catches the light on the side it comes from (and on top when the
// sun is high) and falls into shade on the far edge. d: RGBA of the figure
// alone, W×H, placed at screen X, Y.
export function litFigure(ctx, V, X, Y, W, H, d) {
  const LT = lightOf(V);
  if (!LT) return;
  LT.ops = LT.ops || []; LT.ops.length = 0; V.lit = LT;
  const side = Math.round(Math.abs(LT.v[0]) * 2.4), from = LT.v[0] < 0 ? -1 : 1, top = LT.v[1] > 0.75;
  const A = (x, y) => d[(y * W + x) * 4 + 3] > 128;
  for (let y = 0; y < H; y++) {
    let a = -1, b = -1;
    for (let x = 0; x < W; x++) if (A(x, y)) { if (a < 0) a = x; b = x; }
    if (a < 0) continue;
    const near = from < 0 ? a : b, far = from < 0 ? b : a;
    if (side) lightSpan(V, Y + y, X + near, X + near + 1, side);
    if (far !== near) lightSpan(V, Y + y, X + far, X + far + 1, -1);
  }
  if (top) for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (A(x, y)) { lightSpan(V, Y + y, X + x, X + x + 1, 1); break; }
  lightPass(ctx, V); V.lit = null;
}
/* Lamps, lanterns and lit windows at dusk and at night: the light they give
   falls on the ground below them and on whoever walks past, in two stepped
   rings (pixel-art banding, not a smooth gradient). Painters register a
   lamp in V.lamps; the engine runs this pass after the figures are drawn. */
const WARM = [255, 196, 112];
export function lampPass(ctx, V) {
  const LT = lightOf(V), list = V.lamps;
  if (!LT || !LT.lamps || !list || !list.length) return;
  const wl = V.wl, k = LT.lamps;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const L of list) {
    x0 = Math.min(x0, L.x - Math.max(L.r, L.pool)); x1 = Math.max(x1, L.x + Math.max(L.r, L.pool));
    y0 = Math.min(y0, L.y - L.r, wl - 26); y1 = Math.max(y1, wl + 4);
  }
  x0 = Math.max(0, Math.floor(x0)); x1 = Math.min(V.w, Math.ceil(x1)); y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(V.h, Math.ceil(y1));
  if (x1 <= x0 || y1 <= y0) return;
  const W = x1 - x0, H = y1 - y0, img = ctx.getImageData(x0, y0, W, H), d = img.data;
  const step = new Uint8Array(W * H);
  for (const L of list) {
    if (L.r) {   // the halo round the flame
      for (let y = Math.max(0, Math.floor(L.y - L.r - y0)); y < Math.min(H, L.y + L.r - y0); y++)
        for (let x = Math.max(0, Math.floor(L.x - L.r - x0)); x < Math.min(W, L.x + L.r - x0); x++) {
          const q = Math.hypot(x + x0 - L.x, y + y0 - L.y) / L.r, s = q < 0.5 ? 2 : q < 1 ? 1 : 0, i = y * W + x;
          if (s > step[i]) step[i] = s;
        }
    }
    // the pool: on the ground (an ellipse) and up the legs of anyone in it
    const rx = L.pool, ry = L.win ? 3 : 7, gy = wl + 1, up = L.up || (L.win ? 10 : 24);
    for (let y = Math.max(0, gy - up - y0); y < Math.min(H, gy + ry - y0); y++)
      for (let x = Math.max(0, Math.floor(L.x - rx - x0)); x < Math.min(W, L.x + rx - x0); x++) {
        const yy = y + y0, dy = yy > gy ? (yy - gy) / ry : (gy - yy) / up, q = Math.hypot((x + x0 - L.x) / rx, dy);
        const s = q < 0.55 ? (L.win ? 1 : 2) : q < 1 ? 1 : 0, i = y * W + x;
        if (s > step[i]) step[i] = s;
      }
  }
  for (let i = 0; i < step.length; i++) {
    const s = step[i];
    if (!s) continue;
    const t = s * 0.13 * k, j = i * 4;
    d[j] = Math.round(d[j] + (WARM[0] - d[j]) * t); d[j + 1] = Math.round(d[j + 1] + (WARM[1] - d[j + 1]) * t); d[j + 2] = Math.round(d[j + 2] + (WARM[2] - d[j + 2]) * t);
  }
  ctx.putImageData(img, x0, y0);
}
/* Readability: a figure must stand apart from whatever is behind it. Where
   an edge pixel of the figure is close in value to the pixel next to it
   outside, the edge pixel is pushed away from it: darker against a light
   background, lighter against a dark one. The sprite keeps its size; only
   its own outline gains contrast. Low-contrast edges are counted in
   window.SPOR_SEP (when set) for tools/art_check.js. */
const SEP_MIN = 40;
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];   // 4-neighbourhood, hoisted out of the per-pixel loop
function lum(d, k) { return 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]; }
export function separateFigure(ctx, V, X, Y, W, H, m) {
  const x0 = Math.max(0, X), y0 = Math.max(0, Y), x1 = Math.min(V.w, X + W), y1 = Math.min(V.h, Y + H);
  if (x1 - x0 < 3 || y1 - y0 < 3) return;
  const w = x1 - x0, h = y1 - y0, img = ctx.getImageData(x0, y0, w, h), d = img.data;
  const IN = (x, y) => { const mx = x + x0 - X, my = y + y0 - Y; return mx >= 0 && my >= 0 && mx < W && my < H && m[(my * W + mx) * 4 + 3] > 128; };
  const LT = lightOf(V), dark = LT ? [LT.sr, LT.sg, LT.sb] : [26, 20, 32], light = LT ? [LT.lr, LT.lg, LT.lb] : [240, 232, 216];
  const stat = window.SPOR_SEP, changes = [];
  let edges = 0, low = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!IN(x, y)) continue;
    let bg = -1;
    for (const [dx, dy] of NB) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || IN(nx, ny)) continue;
      const L = lum(d, (ny * w + nx) * 4);
      if (bg < 0 || Math.abs(L - lum(d, (y * w + x) * 4)) < Math.abs(bg - lum(d, (y * w + x) * 4))) bg = L;
    }
    if (bg < 0) continue;
    edges++;
    const k = (y * w + x) * 4, e = lum(d, k);
    if (Math.abs(e - bg) >= SEP_MIN) continue;
    low++;
    changes.push(k, e >= bg ? 1 : 0);
  }
  if (stat) { stat.edges = (stat.edges || 0) + edges; stat.low = (stat.low || 0) + low; }
  if (!changes.length) return;
  for (let i = 0; i < changes.length; i += 2) {
    const k = changes[i], T = changes[i + 1] ? light : dark, t = 0.45;
    d[k] = Math.round(d[k] + (T[0] - d[k]) * t); d[k + 1] = Math.round(d[k + 1] + (T[1] - d[k + 1]) * t); d[k + 2] = Math.round(d[k + 2] + (T[2] - d[k + 2]) * t);
  }
  ctx.putImageData(img, x0, y0);
}

export function dormerShade(V, cx, w, y0, y1) {
  const LT = V.lit, sd = LT.v[0] < 0 ? 1 : -1;
  const k = Math.abs(LT.v[0]) / (LT.v[1] + LT.v[2]), hw = (w >> 1) + 2;
  for (let y = y0; y < y1; y++) {
    const r = y - y0, edge = Math.min(r + 1, hw), len = Math.min(16, Math.round(r * k * 0.8));
    if (len <= 0) continue;
    const a = cx + sd * edge, b = a + sd * len;
    roofSpan(V, y, Math.min(a, b), Math.max(a, b), -2);
  }
}
