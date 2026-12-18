/* SPOR rooms — the house kit: walls, roofs, windows, doors, chimneys,
   dormers, snow and the small things in a yard. */

import { glow } from './interiors.js';
import { LIGHT_STEP, dormerShade, lightOf, lightPass, lightRect, lightSpan, roofSpan } from './light.js';
import { band, clipPoly, disc, hexLerp, mod } from './pixels.js';

/* ---------- buildings / big structures ---------- */

export function lampPost(ctx, V, wx, lit) {
  const x = Math.round(wx - V.cam);
  if (x < -20 || x > V.w + 20) return;
  const wl = V.wl;
  band(ctx, x, wl - 46, 2, 46, '#2a2630');
  band(ctx, x - 2, wl - 48, 6, 3, '#2a2630');
  band(ctx, x - 3, wl - 56, 8, 9, '#2a2630');
  band(ctx, x - 2, wl - 55, 6, 7, lit ? '#f8d878' : '#3a3a48');
  if (lit && V.lamps) V.lamps.push({ x, y: wl - 51, r: 15, pool: 34 });
  if (lit) {
    ctx.save(); ctx.globalAlpha = 0.18 + 0.03 * Math.sin(V.t * 1.7);
    ctx.fillStyle = '#f8d878';
    disc(ctx, x, wl - 50, 16);
    ctx.restore();
  }
}

/* ---------- the house kit ---------- */
// Every building is a config for house(): walls (limewash, brick, boards,
// plaster; optional half-timbering), a roof with its own silhouette and
// material, windows, a door, chimneys, dormers, a lean-to and small props.
// wx is the left edge of the main wall; offsets in a config are from there.

// Half-width of a roof at row r (0 = ridge) for each silhouette.
//   gable    the gable end faces us: a triangle (gableEnd fills it with wall)
//   hip      hipped ends seen from the eaves side: a trapezoid
//   halfhip  a gable with its top clipped (halvvalm)
//   long     a plain gable roof seen from the eaves side
//   mansard  steep lower slope, shallow upper slope
export function roofHalf(shape, r, RH, full) {
  const t = RH > 1 ? r / (RH - 1) : 1;
  if (shape === 'gable' || shape === 'gableEnd') return Math.round(3 + t * (full - 3));
  if (shape === 'hip') { const top = Math.max(6, Math.round(full - RH * 1.2)); return Math.round(top + Math.pow(t, 0.75) * (full - top)); }
  if (shape === 'halfhip') { const k = Math.round(RH * 0.4); return r < k ? Math.round(full - (k - r) * 1.7) : full; }
  if (shape === 'mansard') {
    const k = Math.round(RH * 0.4);
    return r < k ? Math.round(full - 5 - (k - r) * 2.4) : Math.round(full - 5 + (r - k) * 5 / Math.max(1, RH - 1 - k));
  }
  return r === 0 ? full - 2 : r === 1 ? full - 1 : full;   // long
}
// One row of roof material.
export function roofRow(ctx, V, R, x0, y, w, r, RH, seed) {
  const k = R.kind;
  band(ctx, x0, y, w, 1, R.c);
  if (k === 'thatch') {
    if (r < 3) { band(ctx, x0, y, w, 1, R.ridge); if (r === 2) for (let c = 1; c < w; c += 3) band(ctx, x0 + c, y + 1, 1, 1, R.ridge); }
    else if (r >= RH - 2) {   // the cut reed edge, with straws hanging below it
      band(ctx, x0, y, w, 1, r === RH - 1 ? R.d : R.l);
      if (r === RH - 1) for (let c = 1; c < w - 1; c += 2) if (V.noise(seed + c * 2.3) > 0.45) band(ctx, x0 + c, y + 1, 1, 1 + (V.noise(seed + c) > 0.8 ? 1 : 0), R.d);
    } else {
      const tier = (r - 3) % 5;   // the reed is laid in courses: a shadow under each, a lit top
      if (tier === 4) for (let c = 0; c < w; c++) { if (V.noise(seed + c * 0.9 + r) > 0.25) band(ctx, x0 + c, y, 1, 1, R.d); }
      else if (tier === 0) for (let c = 0; c < w; c += 2) { if (V.noise(seed + c * 1.7 + r) > 0.4) band(ctx, x0 + c, y, 1, 1, R.l); }
      for (let c = 1; c < w - 1; c += 2) if (V.noise(seed + c * 1.31 + r * 7.7) > 0.68) band(ctx, x0 + c, y, 1, 1, R.d);
      band(ctx, x0 + w - 3, y, 2, 1, R.d);
      if (R.moss) for (let c = 2; c < w - 2; c += 3) if (V.noise(seed * 0.7 + (c >> 2) * 3.1 + (r >> 2) * 9.3) > 0.9) band(ctx, x0 + c, y, 3, 1, R.moss);
    }
  } else if (k === 'tile') {
    const m = r % 3;
    if (r < 2) band(ctx, x0, y, w, 1, R.ridge || R.d);
    else if (m === 2) band(ctx, x0, y, w, 1, R.d);
    else {
      for (let c = ((r / 3 | 0) & 1) * 2; c < w; c += 4) { band(ctx, x0 + c, y, 1, 1, R.d); if (m === 0) band(ctx, x0 + c + 1, y, 2, 1, R.l); }
      if (r === RH - 1 || r === RH - 2) for (let c = ((r / 3 | 0) & 1) * 2; c < w; c += 4) band(ctx, x0 + c + 3, y + 1, 1, 1, R.d);
    }
    band(ctx, x0 + w - 2, y, 1, 1, R.d);
    if (R.moss && r > 2) for (let c = 0; c < w; c += 3) if (V.noise(seed + (c >> 2) * 2.3 + (r >> 1) * 5.9) > 0.9) band(ctx, x0 + c, y, 2, 1, R.moss);
  } else if (k === 'slate') {
    if (r < 1) band(ctx, x0, y, w, 1, R.ridge || R.d);
    else if (r % 2 === 1) band(ctx, x0, y, w, 1, R.d);
    else for (let c = ((r >> 1) & 1) * 2; c < w; c += 4) band(ctx, x0 + c, y, 1, 1, V.noise(seed + c + r * 3) > 0.8 ? R.l : R.d);
  } else {   // felt: tarred roofing felt on boards, with battens
    for (let c = 3; c < w; c += 7) band(ctx, x0 + c, y, 1, 1, R.d);
    if (r === 0) band(ctx, x0, y, w, 1, R.ridge || R.d);
  }
  band(ctx, x0, y, 1, 1, R.d); band(ctx, x0 + w - 1, y, 1, 1, R.d);
  if (R.snow) {
    if (r < 3) band(ctx, x0, y, w, 1, r === 2 ? '#c8ccd8' : '#e4e6ee');
    else for (let c = 0; c < w; c += 2) if (V.noise(seed + c * 0.7 + r * 3.3) > 0.78 - (r < 6 ? 0.3 : 0)) band(ctx, x0 + c, y, 2, 1, '#dcdee8');
  }
}
// Wall material over a rectangle.
export function paintWall(ctx, V, x, y, w, h, Wl, seed) {
  band(ctx, x, y, w, h, Wl.c);
  if (Wl.kind === 'brick') {
    for (let r = 0; r < h; r += 3) {
      band(ctx, x, y + r, w, 1, Wl.d);
      for (let c = (r / 3 & 1) * 3; c < w; c += 6) band(ctx, x + c, y + r + 1, 1, 2, Wl.d);
    }
    for (let i = 0; i < w * h / 60; i++) band(ctx, x + Math.floor(V.noise(seed + i * 4.7) * w), y + 1 + 3 * Math.floor(V.noise(seed + i * 2.9) * (h / 3)), 2, 2, Wl.l || Wl.c);
  } else if (Wl.kind === 'boards') {
    for (let c = 0; c < w; c += 4) {
      const n = V.noise(seed + c * 0.53);
      if (n > 0.66) band(ctx, x + c + 1, y, 3, h, Wl.l || Wl.c); else if (n < 0.2) band(ctx, x + c + 1, y, 3, h, Wl.d);
      band(ctx, x + c, y, 1, h, Wl.d); band(ctx, x + c + 2, y + 2 + Math.floor(n * 6), 1, 1, '#00000055');   // nail heads
    }
    for (let c = 2; c < w; c += 8) if (V.noise(seed + c) > 0.5) band(ctx, x + c, y + Math.floor(V.noise(seed + c * 3) * h), 1, 3, Wl.l || Wl.d);
  } else {
    for (let i = 0; i < w * h / 24; i++) band(ctx, x + Math.floor(V.noise(seed + i * 5.1) * w), y + Math.floor(V.noise(seed + i * 3.7) * h), 1, 1, Wl.d);
  }
  for (let c = 0; c < w; c++) {   // splash and weathering just above the plinth
    const k = Math.floor(V.noise(seed + c * 0.31) * 4);
    if (k) band(ctx, x + c, y + h - 4 - k, 1, k, '#00000018');
  }
  if (Wl.quoins) for (let r = 0; r < h - 4; r += 4) { const qw = (r >> 2) & 1 ? 4 : 6; band(ctx, x, y + r, qw, 3, Wl.quoins); band(ctx, x + w - qw, y + r, qw, 3, Wl.quoins); }
  if (Wl.timber) {   // bindingsværk: posts, sill, top plate, a rail and braces at the ends
    const T = Wl.timber, step = Wl.post || 14;
    band(ctx, x, y, w, 2, T); band(ctx, x, y + h - 6, w, 2, T);
    if (Wl.rail) band(ctx, x, y + Wl.rail, w, 2, T);
    for (let c = 0; c <= w - 3; c += step) band(ctx, x + c, y, 2, h - 4, T);
    band(ctx, x + w - 2, y, 2, h - 4, T);
    if (Wl.brace !== false) {
      const bh = Math.min(step, (Wl.rail || h - 6) - 2);
      for (let i = 0; i < bh; i++) { band(ctx, x + 2 + i, y + 2 + bh - i, 2, 1, T); band(ctx, x + w - 4 - i, y + 2 + bh - i, 2, 1, T); }
    }
  }
  if (Wl.dentil) {   // savtakket gesims: a saw-tooth brick cornice under the eaves
    band(ctx, x - 1, y + 1, w + 2, 1, Wl.d);
    for (let c = 0; c < w; c += 2) band(ctx, x + c, y + 2, 1, 1, Wl.d);
  }
}
export function plinth(ctx, V, x, wl, w, B, seed) {
  if (!B) return;
  const h = B.h || 4;
  if (B.kind === 'stone') {   // kampesten: rounded field stones
    band(ctx, x, wl - h, w, h, '#4a4640');
    for (let c = 0; c < w;) {
      const sw = 3 + Math.floor(V.noise(seed + c * 1.9) * 4), g = ['#7a766c', '#8a847a', '#6a665e', '#9a9488'][Math.floor(V.noise(seed + c) * 4)];
      band(ctx, x + c, wl - h + 1, sw - 1, h - 1, g); band(ctx, x + c, wl - h + 1, sw - 1, 1, '#aaa496');
      c += sw;
    }
  } else if (B.kind === 'granite') {
    band(ctx, x, wl - h, w, h, '#6a6a70');
    for (let c = 0; c < w; c += 10) band(ctx, x + c, wl - h, 1, h, '#4a4a52');
    band(ctx, x, wl - h, w, 1, '#8a8a92');
  } else {   // tar (tjæret sokkel) or brick
    band(ctx, x, wl - h, w, h, B.c || '#2a2622');
    if (B.kind === 'brick') for (let r = 1; r < h; r += 3) band(ctx, x, wl - h + r, w, 1, B.d || '#4a2a22');
    else band(ctx, x, wl - h, w, 1, '#3a3632');
  }
}
export function houseWindow(ctx, V, x, y, w, h, o) {
  const f = o.frame || '#e8e0cc', lit = o.lit;
  const glass = lit ? '#f2c76a' : (o.glass || '#3a4a5c'), hi = lit ? '#ffe8a8' : '#6a7a90';
  if (o.shut) {
    band(ctx, x - 5, y - 1, 4, h + 2, o.shut); band(ctx, x + w + 1, y - 1, 4, h + 2, o.shut);
    band(ctx, x - 5, y + (h >> 1), 4, 1, '#00000044'); band(ctx, x + w + 1, y + (h >> 1), 4, 1, '#00000044');
  }
  if (o.arch) { band(ctx, x, y - 3, w, 3, f); band(ctx, x + 1, y - 4, w - 2, 1, f); band(ctx, x + 1, y - 2, w - 2, 2, glass); }
  band(ctx, x - 1, y - 1, w + 2, h + 2, f);
  const LT = V.lit;
  if (!LT) band(ctx, x - 2, y - 2, w + 4, 1, '#00000030');   // the reveal: a frame sunk into the wall
  else {   // the jamb on the light's side shades the frame and glass
    const [ox, oy] = castOff(LT, 1.5), sw = Math.min(3, Math.abs(ox)), amt = lit ? -1 : -2;
    if (ox > 0) lightRect(V, x - 1, y - 1, sw, h + 2, amt); else if (ox < 0) lightRect(V, x + w + 1 - sw, y - 1, sw, h + 2, amt);
    lightRect(V, x - 1, y - 1, w + 2, Math.max(1, oy), amt);
  }
  band(ctx, x, y, w, h, glass);
  band(ctx, x, y, w, 1, '#00000055'); band(ctx, x, y, 1, h, '#00000040');
  band(ctx, x + 1, y + 1, Math.max(2, w >> 2), 1, hi); band(ctx, x + 1, y + 2, 1, Math.max(1, (h >> 2) - 1), hi);
  if (!lit && w > 6) { band(ctx, x + w - 3, y + h - 4, 1, 1, hi); band(ctx, x + w - 4, y + h - 3, 1, 1, hi); }
  if (o.curtain) { band(ctx, x, y, 2, h, o.curtain); band(ctx, x + w - 2, y, 2, h, o.curtain); }
  if (lit && h > 7) { band(ctx, x, y + 1, w, 2, '#f4ecd8'); for (let c = 0; c < w; c += 2) band(ctx, x + c, y + 3, 1, 1, '#f4ecd8'); }
  const cols = o.cols || 2, rows = o.rows || 2;
  for (let i = 1; i < cols; i++) band(ctx, x + Math.round(i * w / cols), y, 1, h, f);
  for (let i = 1; i < rows; i++) band(ctx, x, y + Math.round(i * h / rows), w, 1, f);
  if (lit) glow(ctx, x + w / 2, y + h / 2, w + 4, '#ffc870', 0.1);
  if (lit && V.lamps && !V.noSnow) V.lamps.push({ x: x + w / 2, y: y + h / 2, r: 0, pool: w + 6, win: true });
  band(ctx, x - 2, y + h + 1, w + 4, 1, o.sill || '#d8d0c0');
  if (!LT) band(ctx, x - 2, y + h + 2, w + 4, 1, '#00000040');
  else { const [ox] = castOff(LT, 1.5); lightRect(V, x - 2 + ox, y + h + 2, w + 4, 1, -2); lightRect(V, x - 2 + ox, y + h + 3, w + 4, 1, -1); lightSpan(V, y + h + 1, ox > 0 ? x - 2 : x + w + 1, ox > 0 ? x - 1 : x + w + 2, 2); }
  if (o.snow) band(ctx, x - 2, y + h + 1, w + 4, 1, '#e4e6ee');
  if (o.pots) for (let c = 1; c < w; c += 4) {   // geraniums on the sill
    band(ctx, x + c, y + h - 2, 2, 2, '#a85a3a'); band(ctx, x + c, y + h - 4, 2, 2, o.pots); band(ctx, x + c + 1, y + h - 5, 1, 1, '#4e7a3a');
  }
}
// Door centred on cx, standing on y = base.
export function houseDoor(ctx, V, cx, base, o) {
  const w = o.w || 12, h = o.h || 24, x = cx - (w >> 1), st = o.steps || 0, b = base - st * 2, y = b - h;
  const fr = o.frame || '#e8e0cc';
  if (!st && o.kind !== 'gate') { band(ctx, x - 2, base - 1, w + 4, 2, '#8a867c'); band(ctx, x - 2, base - 1, w + 4, 1, '#a8a49a'); }
  for (let s = 0; s < st; s++) { band(ctx, x - 2 - s * 2, b + s * 2, w + 4 + s * 4, 2, s & 1 ? '#7a766c' : '#8a867c'); band(ctx, x - 2 - s * 2, b + s * 2, w + 4 + s * 4, 1, '#a8a49a'); }
  if (o.arch) {   // a brick arch over a barn gate
    for (let i = 0; i < 4; i++) band(ctx, x - 2 + i, y - 4 + i, w + 4 - i * 2, 1, o.arch);
  }
  band(ctx, x - 1, y - 1, w + 2, h + 1, fr);
  band(ctx, x, y, w, h, o.c);
  if (V.lit && o.kind !== 'gate') {   // the door sits back in its frame
    const [ox, oy] = castOff(V.lit, 2), sw = Math.min(4, Math.abs(ox));
    lightRect(V, ox > 0 ? x : x + w - sw, y, sw, h, -2); lightRect(V, x, y, w, Math.max(1, oy), -2);
  }
  if (o.kind === 'gate') {   // double gate with braces; o.ajar opens the right leaf
    const hw = w >> 1;
    if (o.ajar) { band(ctx, x + hw, y, w - hw, h, '#1a120c'); band(ctx, x + hw, y + h - 4, w - hw, 4, '#2a2016'); }
    for (let c = 0; c < (o.ajar ? hw : w); c += 3) band(ctx, x + c, y, 1, h, o.l);
    const leaves = o.ajar ? [x] : [x, x + hw];
    leaves.forEach((lx) => {
      band(ctx, lx, y + 2, hw, 2, o.d || '#3a2a1c'); band(ctx, lx, y + h - 4, hw, 2, o.d || '#3a2a1c');
      for (let i = 0; i < h - 8; i++) band(ctx, lx + Math.round(i * (hw - 2) / (h - 8)), y + h - 5 - i, 2, 1, o.d || '#3a2a1c');
    });
    if (o.ajar) { band(ctx, x + w - 3, y, 3, h, o.l); band(ctx, x + w - 3, y, 1, h, o.d || '#3a2a1c'); }
    else band(ctx, x + hw - 1, y, 1, h, '#1a120c');
  } else if (o.kind === 'panel') {   // painted panel door; o.orn draws the Sønderjysk diamond and sunburst
    const pw = (w - 5) >> 1;
    [[2, 3, 8], [2, 13, h - 16]].forEach(([dx, dy, ph]) => {
      band(ctx, x + dx, y + dy, pw, ph, o.l); band(ctx, x + dx + pw + 1, y + dy, pw, ph, o.l);
    });
    if (o.orn) {
      for (let i = 0; i < 3; i++) { band(ctx, x + 2 + (pw >> 1) - i, y + 5 + i, 1 + i * 2, 1, o.orn); band(ctx, x + 2 + (pw >> 1) - i, y + 9 - i, 1 + i * 2, 1, o.orn); }
      for (let i = 0; i < 3; i++) { band(ctx, x + 3 + pw + (pw >> 1) - i, y + 5 + i, 1 + i * 2, 1, o.orn); band(ctx, x + 3 + pw + (pw >> 1) - i, y + 9 - i, 1 + i * 2, 1, o.orn); }
    }
    band(ctx, x + w - 3, y + (h >> 1), 2, 2, '#c9a227');
  } else {   // plank or dutch (staldør)
    for (let c = 3; c < w; c += 3) band(ctx, x + c, y, 1, h, o.l);
    band(ctx, x + 1, y + 3, 6, 1, '#1a1410'); band(ctx, x + 1, y + h - 5, 6, 1, '#1a1410');   // strap hinges
    if (o.kind === 'dutch') band(ctx, x, y + (h >> 1), w, 1, o.d || '#1a1410');
    band(ctx, x + w - 3, y + (h >> 1) + 1, 2, 2, '#c9a227');
  }
  if (o.fan) {   // fanlight over the door
    const fy = y - 6;
    band(ctx, x - 1, fy - 1, w + 2, 7, fr);
    band(ctx, x + 1, fy, w - 2, 5, o.lit ? '#f2c76a' : '#4a5a6a');
    for (let i = 1; i < 4; i++) band(ctx, x + Math.round(i * w / 4), fy, 1, 5, fr);
  }
  if (o.canopy) {
    const cy = y - (o.fan ? 9 : 3);
    band(ctx, x - 4, cy - 2, w + 8, 2, o.canopy); band(ctx, x - 3, cy - 3, w + 6, 1, o.canopy);
    band(ctx, x - 3, cy, 1, 3, o.canopy); band(ctx, x + w + 2, cy, 1, 3, o.canopy);
  }
  if (o.lamp) { band(ctx, x + w + 3, y - 2, 3, 4, '#2a2630'); band(ctx, x + w + 4, y - 1, 1, 2, '#f8d878'); glow(ctx, x + w + 4, y, 10, '#f8d878', 0.18); if (V.lamps) V.lamps.push({ x: x + w + 4, y, r: 9, pool: 20 }); }
}
// A chimney standing on the roof at y = base; smoke drifts off it if lit.
export function houseChimney(ctx, V, x, base, h, o, lit, seed) {
  const w = o.w || 6, top = base - h;
  band(ctx, x, top, w, h + 3, o.c);
  if (o.kind === 'brick') for (let r = 1; r < h + 3; r += 2) band(ctx, x, top + r, w, 1, o.d);
  else band(ctx, x + w - 1, top, 1, h + 3, o.d);
  band(ctx, x - 1, top - 1, w + 2, 2, o.cap || '#2a2420');
  if (V.lit) {
    const LT = V.lit, sd = LT.v[0] < 0 ? 1 : -1;
    lightRect(V, sd > 0 ? x : x + w - 1, top + 1, 1, h + 2, 2); lightRect(V, sd > 0 ? x + w - 1 : x, top + 1, 1, h + 2, -2);
    const len = Math.min(18, Math.round(h * Math.abs(LT.v[0]) / (LT.v[1] + LT.v[2])));
    for (let j = 0; j < 5; j++) {
      const a = sd > 0 ? x + w : x - len + j * 2, b = sd > 0 ? x + w + len - j * 2 : x;
      roofSpan(V, base - 1 + j, a, b, -2);
    }
  }
  if (lit) {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const p = mod(V.t * 0.35 + i / 3 + seed, 1), s = 2 + Math.round(p * 3);
      ctx.globalAlpha = 0.45 * (1 - p); ctx.fillStyle = o.smoke || '#c8c4cc';
      ctx.fillRect(Math.round(x + 1 + p * 9 + Math.sin(V.t + i) * 1.5), Math.round(top - 3 - p * 15), s, s);
    }
    ctx.restore();
  }
}
// Lean-to on side 'L' or 'R' of the wall line x0..x1: a single-pitch roof
// falling away from the house, open (with what is stored in it) or closed.
function leanTo(ctx, V, x0, x1, wl, o, seed) {
  const w = o.w, h = o.h, side = o.side, lx = side === 'L' ? x0 - w : x1;
  for (let c = 0; c < w; c++) {
    const d = side === 'L' ? w - c : c + 1, ry = wl - h - 5 + Math.round(d * 5 / w), x = lx + c;
    band(ctx, x, ry + 3, 1, wl - ry - 3, o.open ? '#1e1812' : o.wall.c);
    band(ctx, x, ry, 1, 3, o.roof.c); band(ctx, x, ry + 2, 1, 1, o.roof.d);
    if (o.roof.snow) band(ctx, x, ry, 1, 1, '#e4e6ee');
    if (!o.open && o.wall.kind === 'boards' && (c & 3) === 0) band(ctx, x, ry + 3, 1, wl - ry - 3, o.wall.d);
  }
  if (!o.open && o.wall.timber) {
    band(ctx, lx, wl - 6, w, 2, o.wall.timber);
    for (let c = 0; c < w; c += 12) band(ctx, lx + c, wl - h, 2, h - 4, o.wall.timber);
  }
  const inner = side === 'L' ? lx + 2 : lx + 1, iw = w - 3, top = wl - h + 2;
  if (o.open) {
    band(ctx, side === 'L' ? lx : lx + w - 2, top - 2, 2, h, o.post || '#4a3a2a');
    if (o.stuff === 'wood') {   // stacked split logs
      for (let r = 0; r < Math.floor((h - 4) / 3); r++) for (let c = (r & 1); c < iw - 2; c += 3) {
        band(ctx, inner + c, wl - 4 - r * 3, 3, 3, '#6a4a30'); band(ctx, inner + c + 1, wl - 3 - r * 3, 1, 1, '#b8946a');
      }
    } else if (o.stuff === 'peat') {   // tørv: dark peat stacked crosswise
      for (let r = 0; r < Math.floor((h - 4) / 2); r++) for (let c = (r & 1) * 2; c < iw - 3; c += 5) band(ctx, inner + c, wl - 3 - r * 2, 4, 2, r & 1 ? '#3a2a1e' : '#4a3626');
    } else if (o.stuff === 'boat') {   // oars, floats and a fish box
      band(ctx, inner + 2, top + 1, 1, h - 4, '#a8946a'); band(ctx, inner + 4, top + 2, 1, h - 5, '#a8946a');
      band(ctx, inner + 1, wl - 8, 3, 5, '#c8b070'); band(ctx, inner + 3, wl - 9, 3, 5, '#c8b070');
      for (let i = 0; i < 3; i++) band(ctx, inner + 8 + i * 4, top + 3 + (i & 1) * 2, 3, 3, i & 1 ? '#5a9a7a' : '#c85a3a');
      band(ctx, inner + 7, wl - 6, iw - 8, 6, '#6a5a44'); band(ctx, inner + 7, wl - 6, iw - 8, 1, '#8a7a5a');
    }
  } else if (o.win) {
    houseWindow(ctx, V, lx + (w >> 1) - 4, wl - h + 4, 8, 7, { frame: o.frame, lit: o.lit });
  }
}
// Dormers ("kviste"): front (the wall rises through the eaves into a small
// gable), eyebrow (thatch arching over a window), hoist (barn hatch with a
// pulley beam), box (a small gabled box in a slate or tile roof).
function dormer(ctx, V, x, wallY, yTop, P, D, seed) {
  const cx = x + D.x, w = D.w || 14, R = P.roof;
  if (D.kind === 'front') {
    const h = D.h || 16, dx = cx - (w >> 1), top = wallY - h;
    paintWall(ctx, V, dx, top, w, h + 3, Object.assign({}, D.wall || P.wall, { timber: null, quoins: null, dentil: false }), seed + 3);
    for (let r = 0; r < (w >> 1) + 2; r++) band(ctx, cx - r - 1, top - (w >> 1) - 2 + r, (r + 1) * 2, 1, r < 2 ? (D.edge || R.d) : (D.gable || (D.wall || P.wall).c));
    for (let r = 0; r < (w >> 1) + 2; r++) { band(ctx, cx - r - 2, top - (w >> 1) - 2 + r, 2, 1, D.edge || R.d); band(ctx, cx + r, top - (w >> 1) - 2 + r, 2, 1, D.edge || R.d); }
    houseWindow(ctx, V, cx - 5, top + 4, 10, 9, { frame: P.winStyle.frame, lit: P.lit, cols: 2, rows: 2 });
    if (V.lit) dormerShade(V, cx, w, top - (w >> 1) - 2, wallY);
    if (D.vent) { band(ctx, cx - 1, top - 5, 3, 2, '#1a120c'); }
  } else if (D.kind === 'eyebrow') {
    const wy = yTop + Math.round(R.h * 0.45);
    houseWindow(ctx, V, cx - 4, wy, 8, 6, { frame: P.winStyle.frame, lit: P.lit, cols: 2, rows: 1 });
    for (let c = -w / 2; c < w / 2; c++) {
      const lift = Math.round(Math.cos(c / (w / 2) * Math.PI / 2) * 4);
      band(ctx, cx + c, wy - 2 - lift, 1, 2 + lift, R.c); band(ctx, cx + c, wy - 3 - lift, 1, 1, R.d);
    }
  } else if (D.kind === 'hoist') {   // hejsekvist with the hay hatch and pulley beam
    const h = D.h || 14, dx = cx - (w >> 1), top = wallY - h;
    band(ctx, dx, top, w, h + 2, D.c || '#5a4030');
    band(ctx, dx + 2, top + 2, w - 4, h - 2, '#1a120c');
    band(ctx, dx + 2, top + h - 4, w - 4, 2, '#c8a84a');
    for (let r = 0; r < (w >> 1) + 3; r++) band(ctx, cx - r - 1, top - (w >> 1) - 3 + r, (r + 1) * 2, 1, r < 2 ? R.ridge || R.d : R.c);
    band(ctx, cx - 1, top - 4, 2, 2, '#3a2a1c'); band(ctx, cx, top - 3, 9, 2, '#4a3a2a');
    if (V.lit) dormerShade(V, cx, w, top - (w >> 1) - 3, wallY);
    const sw = Math.round(Math.sin(V.t * 0.8) * 1);
    band(ctx, cx + 8 + sw, top - 1, 1, h, '#a8946a'); band(ctx, cx + 7 + sw, top + h - 1, 3, 2, '#5a5a62');
  } else {   // box
    const h = D.h || 10, dx = cx - (w >> 1), dy = yTop + (D.y || Math.round(R.h * 0.45));
    band(ctx, dx, dy, w, h, D.c || P.wall.c);
    houseWindow(ctx, V, dx + 2, dy + 2, w - 4, h - 3, { frame: P.winStyle.frame, lit: P.lit, cols: 2, rows: 1, snow: R.snow });
    for (let r = 0; r < (w >> 1) + 2; r++) band(ctx, cx - r - 1, dy - (w >> 1) - 2 + r, (r + 1) * 2, 1, r === 0 || r === (w >> 1) + 1 ? R.d : (R.snow && r < 3 ? '#e4e6ee' : R.c));
  }
}
// People are 24 px tall (16x24 frames). A building whose door is lower
// than 28 px is grown once: wall and door gain the difference, windows
// move down in proportion to their height on the wall (lower ones keep
// their sill height, upper ones stay under the eaves), a lean-to grows too.
const FIG_H = 24, DOOR_MIN = FIG_H + 4, GROWN = new WeakMap();
export function grown(P) {
  let g = GROWN.get(P);
  if (g) return g;
  const G = P.door ? Math.max(0, DOOR_MIN - (P.door.h || 0)) : 0;
  if (!G) { GROWN.set(P, P); return P; }
  g = Object.assign({}, P, { h: P.h + G, door: Object.assign({}, P.door, { h: P.door.h + G }) });
  if (P.win) g.win = P.win.map(w => Object.assign({}, w, { y: w.y + Math.round(G * (w.y + (w.h || 0)) / P.h) }));
  if (P.lean && P.lean.h) g.lean = Object.assign({}, P.lean, { h: P.lean.h + G });
  GROWN.set(P, g);
  return g;
}
export function house(ctx, V, wx, P0) {
  P0 = grown(P0);
  const x = Math.round(wx - V.cam), wl = V.wl, W = P0.w, H = P0.h;
  const lw = P0.lean ? P0.lean.w : 0;
  if (x - lw - 40 > V.w || x + W + lw + 40 < 0) return;
  const LT0 = lightOf(V), P = LT0 ? rampHouse(P0, LT0) : P0;
  const wallY = wl - H, seed = wx * 0.37, R = P.roof, RH = R.h;
  const full = (W >> 1) + (R.over != null ? R.over : 6), cx = x + (W >> 1);
  const yTop = wallY - RH + (R.sink != null ? R.sink : 2);
  if (P.behind) P.behind(ctx, V, x, wallY, wl, yTop);
  const gx0 = x - (P.lean && P.lean.side === 'L' ? lw : 0) - 3, gx1 = x + W + (P.lean && P.lean.side === 'R' ? lw : 0) + 3;
  band(ctx, gx0, wl, gx1 - gx0, 1, '#00000048'); band(ctx, gx0 + 3, wl + 1, gx1 - gx0 - 6, 1, '#00000028');
  const LT = lightOf(V);
  if (LT) {
    LT.ops = LT.ops || []; LT.ops.length = 0; V.lit = LT;
    LT.roof = { cx, yTop, RH, full, shape: R.shape === 'gableEnd' ? 'gable' : R.shape };
    // the building's shadow on the ground, falling away from the light
    // and back into the field: a wedge that shortens as it recedes
    const sd = LT.v[0] < 0 ? 1 : -1, foot = sd > 0 ? gx1 - 3 : gx0 + 3;
    const len = Math.max(8, Math.min(48, Math.round((H + RH) * Math.abs(LT.v[0]) / (Math.abs(LT.v[0]) + LT.v[1] * 2))));
    for (let j = 0; j < 6; j++) {
      const a = foot + sd * j * 2, b = foot + sd * (len - j * 6);
      if ((b - a) * sd > 0) lightSpan(V, wl - 1 - j, Math.min(a, b), Math.max(a, b), j < 4 ? -2 : -1);
    }
  }
  if (P.lean) leanTo(ctx, V, x, x + W, wl, P.lean, seed);
  paintWall(ctx, V, x, wallY, W, H, P.wall, seed);
  if (LT) rimRow(V, LT, x, x + W, wallY, H);
  plinth(ctx, V, x - 1, wl, W + 2, P.plinth, seed);
  (P.win || []).forEach((o) => houseWindow(ctx, V, x + o.x, wallY + (o.y != null ? o.y : 7), o.w || 11, o.h || 10, Object.assign({ lit: P.lit }, P.winStyle, o)));
  if (P.door) houseDoor(ctx, V, x + P.door.x, wl - (P.door.sill || 0), Object.assign({ lit: P.lit }, P.door));
  // the roof (a gable end facing us is wall inside a frame of roof edge)
  if (R.shape === 'gableEnd') {
    const e = R.edge || 4;
    ctx.save();
    clipPoly(ctx, [[cx, yTop], [cx + full, yTop + RH], [cx - full, yTop + RH]]);
    paintWall(ctx, V, cx - full, yTop, full * 2, RH, Object.assign({}, P.gableWall || P.wall, { timber: null, quoins: null, dentil: false }), seed + 1);
    ctx.restore();
    for (let r = 0; r < RH; r++) {
      const half = roofHalf('gable', r, RH, full), y = yTop + r;
      if (LT) rimRow(V, LT, cx - half, cx + half, y);
      roofRow(ctx, V, R, cx - half, y, Math.min(e + 1, half), r, RH, seed);
      roofRow(ctx, V, R, cx + half - Math.min(e + 1, half), y, Math.min(e + 1, half), r, RH, seed + 9);
      if (r < 3) roofRow(ctx, V, R, cx - half, y, half * 2, r, RH, seed);
    }
    if (R.dentil) for (let r = 4; r < RH - 2; r += 2) { const half = roofHalf('gable', r, RH, full); band(ctx, cx - half + e + 1, yTop + r, 1, 1, P.wall.d); band(ctx, cx + half - e - 2, yTop + r, 1, 1, P.wall.d); }
    band(ctx, x - 2, wallY + 1, W + 4, 1, R.d);
    if (P.gable) P.gable(ctx, V, cx, yTop, RH);
  } else {
    for (let r = 0; r < RH; r++) {
      const half = roofHalf(R.shape, r, RH, full);
      roofRow(ctx, V, R, cx - half, yTop + r, half * 2, r, RH, seed);
      if (LT) rimRow(V, LT, cx - half, cx + half, yTop + r);
    }
    if (R.kind === 'thatch' && R.pegs !== false) {   // kragtræer: crossed pegs along the ridge
      const top = roofHalf(R.shape, 0, RH, full);
      for (let c = -top + 4; c < top - 4; c += 6) { band(ctx, cx + c, yTop - 2, 1, 1, R.ridge); band(ctx, cx + c + 2, yTop - 2, 1, 1, R.ridge); band(ctx, cx + c + 1, yTop - 1, 1, 1, R.ridge); }
    }
    band(ctx, x, yTop + RH, W, 1, R.d);   // shadow under the eaves
    if (LT) {   // the eaves cast it down the wall: deeper the higher the light
      const sh = Math.max(2, Math.min(6, Math.round(5 * LT.v[1] / LT.v[2])));
      lightRect(V, x, yTop + RH + 1, W, sh, -2); lightRect(V, x, yTop + RH + 1 + sh, W, 1, -1);
    } else { band(ctx, x, yTop + RH + 1, W, 2, '#00000030'); band(ctx, x, yTop + RH + 3, W, 1, '#00000018'); }
  }
  (P.dormers || []).forEach((D) => dormer(ctx, V, x, wallY, yTop, P, D, seed));
  (P.chim || []).forEach((c, i) => {
    const cw = c.w || 6, mid = x + c.x + (cw >> 1);
    let r = 0;
    while (r < RH - 1 && Math.abs(mid - cx) > roofHalf(R.shape, r, RH, full) - 4) r++;
    houseChimney(ctx, V, x + c.x, yTop + r + 1, c.h || 8, c, P.smoke !== false, i * 0.37 + seed);
  });
  if (P.front) P.front(ctx, V, x, wallY, wl, yTop);
  yardBits(ctx, V, gx0, gx1, wl, P.yard || {}, seed);
  if (!V.noSnow && (R.snow || (P.yard && P.yard.snow))) settleSnow(ctx, V, wx, P0);
  if (LT) { lightPass(ctx, V); V.lit = null; }
}

/* In a lit scene a material's dark and light tones are steps on its own
   ramp (toward the scene's shadow and light colours) instead of the
   hand-picked ones, so every building shares one shading logic. */
const RAMPED = new WeakMap();
function tone(c, LT, step) {
  if (!c || c[0] !== '#' || c.length !== 7) return c;
  return hexLerp(c, step < 0 ? LT.shadow : LT.light, Math.min(0.9, Math.abs(step) * LIGHT_STEP * (LT.str || 1)));
}
function rampMat(M, LT, keepD) {
  if (!M || !M.c) return M;
  const o = Object.assign({}, M);
  if (!keepD) o.d = tone(M.c, LT, -1);
  o.l = tone(M.c, LT, 1);
  return o;
}
function rampHouse(P, LT) {
  let byLight = RAMPED.get(P);
  if (!byLight) { byLight = new Map(); RAMPED.set(P, byLight); }
  let Q = byLight.get(LT);
  if (Q) return Q;
  Q = Object.assign({}, P);
  Q.wall = rampMat(P.wall, LT);
  Q.roof = Object.assign(rampMat(P.roof, LT), P.roof.ridge ? { ridge: tone(P.roof.c, LT, -2) } : {});
  if (P.chim) Q.chim = P.chim.map((c) => rampMat(c, LT));
  if (P.dormers) Q.dormers = P.dormers.map((D) => D.wall ? Object.assign({}, D, { wall: rampMat(D.wall, LT) }) : D);
  if (P.lean && P.lean.roof) Q.lean = Object.assign({}, P.lean, { roof: rampMat(P.lean.roof, LT), wall: rampMat(P.lean.wall, LT) });
  byLight.set(LT, Q);
  return Q;
}

/* Snow settles on every edge that faces up: ridges, chimney caps, dormers,
   lean-tos, barrels and benches. The building is drawn once, unlit, on a
   clear canvas; wherever it has a pixel with nothing above it, snow lies,
   two pixels deep where the surface runs flat. Cached per building. */
const SNOWTOPS = new Map();
let snowCv = null;
function settleSnow(ctx, V, wx, P) {
  const key = P;
  let tops = SNOWTOPS.get(key);
  if (!tops || tops.wl !== V.wl) {
    const M = 50, Wd = P.w + (P.lean ? P.lean.w : 0) * 2 + M * 2, Hd = V.wl + 4;
    if (!snowCv) snowCv = document.createElement('canvas');
    snowCv.width = Wd; snowCv.height = Hd;
    const c2 = snowCv.getContext('2d', { willReadFrequently: true });
    const V2 = Object.assign({}, V, { cam: wx - M - (P.lean ? P.lean.w : 0), w: Wd, h: Hd, chapterId: '', noSnow: true, t: 0, lit: null });
    house(c2, V2, wx, Object.assign({}, P, { lit: false, smoke: false, yard: Object.assign({}, P.yard, { snow: false, g1: '#000000', g2: '#000000' }) }));
    const d = c2.getImageData(0, 0, Wd, Hd).data, A = (x, y) => y >= 0 && d[(y * Wd + x) * 4 + 3] > 200;
    const list = [];
    for (let y = 1; y < V.wl - 1; y++) for (let x = 1; x < Wd - 1; x++) {
      if (!A(x, y) || A(x, y - 1)) continue;
      const flat = A(x - 1, y) && !A(x - 1, y - 1) && A(x + 1, y) && !A(x + 1, y - 1);
      list.push(x - M - (P.lean ? P.lean.w : 0), y, flat ? 2 : 1);
    }
    tops = { wl: V.wl, list };
    SNOWTOPS.set(key, tops);
  }
  const ox = Math.round(wx - V.cam), L = tops.list;
  for (let i = 0; i < L.length; i += 3) {
    const x = ox + L[i], y = L[i + 1];
    if (x < -1 || x > V.w) continue;
    band(ctx, x, y - 1, 1, 1, '#f2f4fa');
    band(ctx, x, y, 1, L[i + 2], L[i + 2] > 1 ? '#e2e6f0' : '#d4d8e6');
  }
}
// The outline facing the light catches it; the far edge falls into shade.
function rimRow(V, LT, x0, x1, y, h) {
  const lit = LT.v[0] < 0 ? x0 : x1 - 1, dark = LT.v[0] < 0 ? x1 - 1 : x0;
  for (let r = 0; r < (h || 1); r++) { lightSpan(V, y + r, lit, lit + 1, 2); lightSpan(V, y + r, dark, dark + 1, -1); }
}
// A shadow cast by something standing `depth` px out from a surface: how far
// it lands to the side (signed) and below.
function castOff(LT, depth) {
  return [Math.round(-LT.v[0] / LT.v[2] * depth), Math.round(LT.v[1] / LT.v[2] * depth)];
}
// Weeds, tufts and small stones where the walls meet the ground.
function yardBits(ctx, V, x0, x1, wl, Y, seed) {
  const g1 = Y.g1 || '#4e6a3a', g2 = Y.g2 || '#6a8a4a';
  for (let x = x0; x < x1; x += 3) {
    const n = V.noise(seed + x * 0.77);
    if (n > 0.8 || x - x0 < 4 || x1 - x < 5) {
      if (Y.snow) { band(ctx, x, wl - 2, 4, 2, '#e4e6ee'); band(ctx, x + 1, wl - 3, 2, 1, '#f0f0f6'); continue; }
      const sw = Math.round(Math.sin(V.t * 1.3 + x) * 0.5);
      band(ctx, x, wl - 3, 1, 3, g1); band(ctx, x + 1 + sw, wl - 5, 1, 5, g2); band(ctx, x + 2, wl - 2, 1, 2, g1);
    } else if (n < 0.08) { band(ctx, x, wl - 2, 3, 2, '#7a766c'); band(ctx, x, wl - 2, 2, 1, '#9a948a'); }
  }
}

/* small yard props drawn by building configs (screen coords) */
export function rainBarrel(ctx, x, wl) {
  band(ctx, x, wl - 10, 8, 10, '#5a4030'); band(ctx, x, wl - 9, 8, 1, '#2a2420'); band(ctx, x, wl - 3, 8, 1, '#2a2420');
  band(ctx, x + 1, wl - 10, 6, 1, '#3a5a6a'); band(ctx, x + 2, wl - 10, 1, 10, '#6a5040');
}
export function clogs(ctx, x, wl) {   // træsko left by the door
  band(ctx, x, wl - 2, 4, 2, '#a8865a'); band(ctx, x + 5, wl - 2, 4, 2, '#9a7a50'); band(ctx, x, wl - 2, 1, 1, '#6a5038'); band(ctx, x + 5, wl - 2, 1, 1, '#6a5038');
}
export function bucket(ctx, x, wl) {
  band(ctx, x, wl - 6, 6, 6, '#7a5a3a'); band(ctx, x, wl - 5, 6, 1, '#3a3632'); band(ctx, x, wl - 2, 6, 1, '#3a3632');
  band(ctx, x + 1, wl - 8, 1, 2, '#3a3632'); band(ctx, x + 4, wl - 8, 1, 2, '#3a3632'); band(ctx, x + 2, wl - 9, 2, 1, '#3a3632');
}
export function bench(ctx, x, wl, w) {
  band(ctx, x, wl - 6, w, 2, '#7a5a3a'); band(ctx, x + 1, wl - 4, 1, 4, '#4a3a2a'); band(ctx, x + w - 2, wl - 4, 1, 4, '#4a3a2a');
}
export function hollyhocks(ctx, V, x, wl, n, seed) {   // stokroser along the wall
  for (let i = 0; i < n; i++) {
    const sx = x + i * 3, hgt = 14 + Math.floor(V.noise(seed + i * 3.1) * 8), sw = Math.round(Math.sin(V.t * 1.1 + i) * 0.6);
    band(ctx, sx, wl - hgt, 1, hgt, '#4e6a3a');
    for (let k = 3; k < hgt - 2; k += 3) band(ctx, sx - 1 + sw, wl - hgt + k, 3, 2, ['#d86a8a', '#e8a0b8', '#b83a5a', '#f0e0e8'][(i + k) & 3]);
    band(ctx, sx - 1, wl - 4, 3, 2, '#3e5a30');
  }
}
export function churnStand(ctx, x, wl) {   // mælkebukken by the lane, with milk churns
  band(ctx, x, wl - 12, 22, 2, '#7a5a3a'); band(ctx, x + 1, wl - 10, 2, 10, '#4a3a2a'); band(ctx, x + 19, wl - 10, 2, 10, '#4a3a2a');
  [2, 9, 15].forEach((c) => {
    band(ctx, x + c, wl - 21, 6, 9, '#b8bcc4'); band(ctx, x + c + 1, wl - 23, 4, 2, '#9a9ea8'); band(ctx, x + c, wl - 18, 6, 1, '#8a8e98');
    band(ctx, x + c + 1, wl - 21, 1, 9, '#d8dce4');
  });
}
export function breadOven(ctx, x, wl, c, d) {   // a bread oven bulging out of the gable
  for (let r = 0; r < 12; r++) { const half = Math.round(Math.sqrt(Math.max(0, 144 - (12 - r) * (12 - r))) * 0.7); band(ctx, x, wl - 12 + r, half, 1, r < 2 ? d : c); }
  band(ctx, x, wl - 3, 8, 3, '#5a5048');
}
export function storkNest(ctx, V, x, y) {   // a stork on its nest on the ridge (summer)
  band(ctx, x - 6, y - 3, 13, 3, '#5a4630'); band(ctx, x - 7, y - 2, 15, 1, '#6a5640');
  for (let i = 0; i < 6; i++) band(ctx, x - 6 + i * 2, y - 4 + (i & 1), 2, 1, '#7a6040');
  const bob = Math.sin(V.t * 1.3) > 0.7 ? 1 : 0;
  band(ctx, x - 2, y - 9, 6, 5, '#f4f4f0'); band(ctx, x - 2, y - 6, 6, 2, '#1a1a1e');   // body, black flight feathers
  band(ctx, x + 2, y - 13 + bob, 1, 4, '#f4f4f0'); band(ctx, x + 2, y - 14 + bob, 2, 2, '#f4f4f0');
  band(ctx, x + 4, y - 13 + bob, 3, 1, '#d84a2a');
  band(ctx, x, y - 4, 1, 1, '#d84a2a'); band(ctx, x + 2, y - 4, 1, 1, '#d84a2a');
}
export function fishLine(ctx, V, x, wl, w) {   // flatfish drying on a line between two posts
  band(ctx, x, wl - 22, 1, 22, '#4a3a2a'); band(ctx, x + w, wl - 22, 1, 22, '#4a3a2a'); band(ctx, x, wl - 21, w, 1, '#8a7c60');
  for (let c = 3; c < w - 2; c += 4) { const s = Math.round(Math.sin(V.t * 1.6 + c) * 0.5); band(ctx, x + c + s, wl - 20, 3, 5, '#a89a80'); band(ctx, x + c + 1 + s, wl - 15, 1, 2, '#8a7c60'); }
}
export function woodpile(ctx, x, wl, w, rows) {
  for (let r = 0; r < rows; r++) for (let c = (r & 1); c < w - 2; c += 3) { band(ctx, x + c, wl - 3 - r * 3, 3, 3, '#6a4a30'); band(ctx, x + c + 1, wl - 2 - r * 3, 1, 1, '#c8a47a'); }
}
