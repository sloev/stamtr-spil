import { LOOKS } from './looks.js';
import { X, band, disc, inView, mod, poly } from './pixels.js';
import { pixelText, pixelTextWidth } from './scenery.js';
import { hear } from './sounds.js';

/* ---------- interiors ---------- */
// Interiors are painted in world coordinates like the outdoor rooms; V.ww is
// the room's width. A room narrower than the view is centred by the camera
// (negative V.cam) and roomEnds() paints the darkness beyond its walls.

export function glow(ctx, x, y, r, color, a) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color;
  disc(ctx, x, y, r); ctx.restore();
}
export function flicker(V, seed) { return 0.5 + 0.5 * Math.sin(V.t * 9 + seed) * Math.sin(V.t * 5.3 + seed * 2); }

function walls(ctx, V, P) {
  band(ctx, 0, 0, V.w, V.wl, P.wall);
  const st = P.stripe || 12;
  for (let wx = Math.floor(V.cam / st) * st; wx < V.cam + V.w + st; wx += st) {
    band(ctx, X(V, wx), 0, 1, V.wl, P.wallD);
    if (P.dots) for (let y = 12 + ((wx / st) & 1) * 6; y < V.wl - 26; y += 12) band(ctx, X(V, wx + (st >> 1)), y, 1, 1, P.dots);
  }
  if (P.frame) {   // exposed half-timbering on the back wall: posts, a rail, braces
    const fs = P.frameStep || 40;
    band(ctx, 0, 30, V.w, 2, P.frame);
    for (let wx = Math.floor(V.cam / fs) * fs; wx < V.cam + V.w + fs; wx += fs) {
      const x = X(V, wx);
      band(ctx, x, 6, 3, V.wl - 6, P.frame);
      for (let i = 0; i < 16; i++) band(ctx, x + 3 + i, 29 - i, 2, 1, P.frame);
    }
  }
  band(ctx, 0, 0, V.w, 6, P.beam); band(ctx, 0, 6, V.w, 1, '#1a1410');
  for (let wx = Math.floor(V.cam / 32) * 32; wx < V.cam + V.w + 32; wx += 32) {   // joists resting on the beam
    const x = X(V, wx + 14);
    band(ctx, x, 6, 5, 4, P.beam); band(ctx, x, 10, 5, 1, '#1a1410'); band(ctx, x, 6, 1, 4, '#ffffff12');
  }
  if (P.panel) {
    band(ctx, 0, V.wl - 22, V.w, 22, P.panel); band(ctx, 0, V.wl - 23, V.w, 1, P.panelD);
    for (let wx = Math.floor(V.cam / 24) * 24; wx < V.cam + V.w + 24; wx += 24) band(ctx, X(V, wx), V.wl - 22, 1, 22, P.panelD);
  }
  band(ctx, 0, V.wl, V.w, V.h - V.wl, P.floor);
  // floorboards: courses running along the room, staggered butt joints, nails
  for (let k = 0, y = V.wl + 1; y < V.h; k++, y += 2) {
    band(ctx, 0, y + 1, V.w, 1, P.floorD);
    const off = (k * 13) % 29;
    for (let wx = Math.floor(V.cam / 29) * 29 - 29; wx < V.cam + V.w + 29; wx += 29) {
      band(ctx, X(V, wx + off), y, 1, 1, P.floorD);
      if (V.noise(wx + k * 7) > 0.6) band(ctx, X(V, wx + off + 4), y, 1, 1, '#00000040');
    }
  }
  band(ctx, 0, V.h - 1, V.w, 1, '#00000040');
  band(ctx, 0, V.wl - 2, V.w, 3, P.base); band(ctx, 0, V.wl - 2, V.w, 1, '#ffffff14'); band(ctx, 0, V.wl + 1, V.w, 1, '#00000050');
}
function roomEnds(ctx, V) {
  const l = -V.cam, r = V.ww - V.cam;
  if (l > 0) { band(ctx, 0, 0, l, V.h, '#08070c'); band(ctx, l - 2, 0, 2, V.h, '#2a2228'); }
  if (r < V.w) { band(ctx, r, 0, V.w - r, V.h, '#08070c'); band(ctx, r, 0, 2, V.h, '#2a2228'); }
}
// The way out: an open doorway with the outdoor light behind it.
function doorway(ctx, V, wx, light) {
  const x = X(V, wx) - 9, wl = V.wl;
  if (!inView(V, x, 18)) return;
  band(ctx, x - 2, wl - 32, 22, 32, '#2a1c14');
  band(ctx, x, wl - 30, 18, 30, light);
  band(ctx, x, wl - 8, 18, 8, '#00000033');
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = light;
  poly(ctx, [[x, wl], [x + 18, wl], [x + 30, V.h], [x - 6, V.h]]);
  ctx.restore();
}
function windowAt(ctx, V, wx, y, w, h, kind) {
  const x = X(V, wx) - (w >> 1);
  if (!inView(V, x - 3, w + 6)) return;
  const skies = { dusk: ['#6b2f4a', '#e89a5a'], snow: ['#1c2642', '#4a5272'], sea: ['#8ab0c8', '#c2d8e0'], grey: ['#5a6474', '#969ca2'], summer: ['#76a0ca', '#bed2de'] };
  const c = skies[kind] || skies.sea;
  band(ctx, x - 2, y - 2, w + 4, h + 4, '#2a2018');
  band(ctx, x, y, w, h >> 1, c[0]); band(ctx, x, y + (h >> 1), w, h - (h >> 1), c[1]);
  if (kind === 'sea') {
    band(ctx, x, y + h - 6, w, 6, '#3a6a8a');
    for (let i = 0; i < 3; i++) if (Math.sin(V.t * 3 + i * 2) > 0) band(ctx, x + 2 + i * 6, y + h - 5 + (i & 1), 3, 1, '#d8eef4');
  } else if (kind === 'dusk') {
    band(ctx, x, y + h - 4, w, 4, '#3a2438');
  } else if (kind === 'grey') {
    band(ctx, x, y + h - 4, w, 4, '#5a6650');
    for (let i = 0; i < 4; i++) band(ctx, x + Math.floor(mod(V.noise(i * 2.1) * w + V.t * 14, w)), y + 2 + i * 2, 1, 1, '#c8a060');
  } else if (kind === 'summer') {
    band(ctx, x, y + h - 7, w, 3, '#4a80a6'); band(ctx, x, y + h - 4, w, 4, '#c8a44a');
  } else if (kind === 'snow') {
    band(ctx, x, y + h - 3, w, 3, '#c8c8d8');
    for (let i = 0; i < 7; i++) {
      const fx = Math.floor(mod(V.noise(i * 3.1) * w + Math.sin(V.t + i) * 2, w));
      const fy = Math.floor(mod(V.noise(i * 7.3) * h + V.t * 6, h - 3));
      band(ctx, x + fx, y + fy, 1, 1, '#f0f0f8');
    }
  } else if (kind === 'night') {
    band(ctx, x, y + h - 5, w, 5, '#1e2430');
    // a gas lamp burning outside
    band(ctx, x + (w >> 1) - 2, y + 3, 4, 4, '#f2c86a');
    band(ctx, x + (w >> 1) - 1, y + 2, 2, 1, '#f8e2a0');
    ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#f2c86a';
    ctx.fillRect(x - 8, y + h, w + 16, V.wl - y - h); ctx.restore();
  } else if (kind === 'louvred') {
    // tropical louvres: slats over a hard sea view
    band(ctx, x, y + h - 5, w, 5, '#2a7a98');
    band(ctx, x + 3, y + h - 3, 5, 1, '#d8eef4');
    for (let i = 0; i < 5; i++) band(ctx, x, y + 1 + i * Math.floor((h - 4) / 5), w, 2, '#3e3226');
    for (let i = 0; i < 5; i++) band(ctx, x, y + 2 + i * Math.floor((h - 4) / 5), w, 1, '#5e4e3a');
  }
  band(ctx, x + (w >> 1), y, 1, h, '#2a2018'); band(ctx, x, y + (h >> 1), w, 1, '#2a2018');
  band(ctx, x - 3, y + h + 2, w + 6, 2, '#5a4434');
  if (kind === 'sea' || kind === 'summer' || kind === 'grey' || kind === 'louvred') {   // daylight falling into the room
    ctx.save(); ctx.globalAlpha = kind === 'grey' ? 0.05 : 0.08; ctx.fillStyle = '#fff4d0';
    poly(ctx, [[x, y + h], [x + w, y + h], [x + w + 22, V.wl], [x + 14, V.wl]]);
    ctx.restore();
  }
}
function wallClock(ctx, V, wx, y) {
  hear(V, 'clock', wx, V.wl - y - 6);
  const x = X(V, wx);
  if (!inView(V, x - 6, 12)) return;
  band(ctx, x - 5, y, 11, 30, '#3a2418'); band(ctx, x - 4, y + 1, 9, 9, '#e8dcc0');
  band(ctx, x, y + 2, 1, 4, '#1a1410'); band(ctx, x, y + 5, 3, 1, '#1a1410');
  band(ctx, x - 3, y + 11, 7, 17, '#1e140e');
  const sw = Math.round(Math.sin(V.t * Math.PI) * 2);  // one swing a second
  band(ctx, x + (sw >> 1), y + 12, 1, 6, '#a88a3a'); band(ctx, x + sw, y + 17, 1, 5, '#a88a3a');
  band(ctx, x + sw - 1, y + 22, 3, 3, '#e8c050');
}
function tileStove(ctx, V, wx) {
  hear(V, 'stove', wx, 10);
  const x = X(V, wx) - 9, wl = V.wl;
  if (!inView(V, x, 18)) return;
  const sh = Math.min(46, wl - 15), rows = Math.floor((sh - 4) / 7);   // a kakkelovn about 1.4x a person
  band(ctx, x + 6, 6, 6, wl - sh - 8, '#2a2420');
  band(ctx, x, wl - sh, 18, sh, '#d8d4c4');
  for (let r = 0; r < rows; r++) for (let c = 0; c < 3; c++) band(ctx, x + 1 + c * 6, wl - sh + 1 + r * 7, 5, 6, (r + c) & 1 ? '#5a8a7a' : '#6a9a8a');
  band(ctx, x - 1, wl - sh - 2, 20, 3, '#bab6a6');
  band(ctx, x + 5, wl - 14, 8, 7, '#1a1410');
  const f = flicker(V, 1.3);
  floorLight(ctx, V, x + 9, 22 + Math.round(f * 2), '#f2a03a');
  band(ctx, x - 1, wl, 20, 1, '#00000060');
  band(ctx, x + 6, wl - 12, 6, 4, f > 0.5 ? '#f2a03a' : '#d86a2a');
  glow(ctx, x + 9, wl - 6, 12 + f * 2, '#f2a03a', 0.12);
}
function ironStove(ctx, V, wx) {
  hear(V, 'stove', wx, 16);
  const x = X(V, wx) - 8, wl = V.wl;
  if (!inView(V, x, 16)) return;
  band(ctx, x + 6, 6, 4, wl - 34, '#1e1c20');
  band(ctx, x + 2, wl - 30, 12, 4, '#2a2830'); band(ctx, x, wl - 26, 16, 20, '#2a2830');
  band(ctx, x + 2, wl - 6, 3, 6, '#2a2830'); band(ctx, x + 11, wl - 6, 3, 6, '#2a2830');
  const f = flicker(V, 4.1);
  floorLight(ctx, V, x + 8, 22 + Math.round(f * 2), '#f29a4a');
  band(ctx, x, wl, 16, 1, '#00000060');
  band(ctx, x + 4, wl - 20, 8, 6, f > 0.45 ? '#f2a03a' : '#c8582a');
  band(ctx, x + 4, wl - 20, 8, 1, '#1e1c20'); band(ctx, x + 1, wl - 25, 14, 1, '#4a4852');
  glow(ctx, x + 8, wl - 16, 14 + f * 2, '#f29a4a', 0.12);
}
function oilLamp(ctx, V, x, y, seed) {
  const f = flicker(V, seed);
  band(ctx, x - 2, y, 5, 3, '#a88a3a'); band(ctx, x - 1, y - 6, 3, 6, '#e8e0c8');
  band(ctx, x, y - 4 - (f > 0.6 ? 1 : 0), 1, 2, '#ffd870');
  glow(ctx, x, y - 4, 20 + f * 3, '#ffd080', 0.13);
}
// Warm light pooled on the floorboards: stepped bands, brightest in the middle.
function floorLight(ctx, V, x, r, color) {
  ctx.save(); ctx.fillStyle = color;
  for (let k = 0; k < 3; k++) {
    const hw = Math.round(r * (1 - k * 0.3));
    ctx.globalAlpha = 0.07;
    ctx.fillRect(Math.round(x - hw), V.wl - 1, hw * 2, V.h - V.wl + 1);
    ctx.fillRect(Math.round(x - hw * 0.8), V.wl - 6 - k * 2, Math.round(hw * 1.6), 5);
  }
  ctx.restore();
}
export function rug(ctx, V, wx, w, cols) {   // a rag rug (kludetæppe) on the floor
  const x = X(V, wx) - (w >> 1);
  if (!inView(V, x, w)) return;
  for (let c = 0; c < w; c += 3) band(ctx, x + c, V.wl + 1, 3, V.h - V.wl - 2, cols[(c / 3 | 0) % cols.length]);
  for (let c = 0; c < w; c += 2) band(ctx, x + c, V.h - 1, 1, 1, '#d8d0bc');
}
export function basket(ctx, V, wx, fill) {   // a wicker basket on the floor
  const x = X(V, wx) - 6, wl = V.wl;
  band(ctx, x, wl - 7, 12, 7, '#a8864e'); for (let r = 1; r < 7; r += 2) band(ctx, x, wl - 7 + r, 12, 1, '#866638');
  band(ctx, x + 1, wl - 9, 10, 2, fill || '#c8c0b0'); band(ctx, x + 2, wl - 12, 1, 3, '#866638'); band(ctx, x + 9, wl - 12, 1, 3, '#866638'); band(ctx, x + 2, wl - 12, 8, 1, '#866638');
  band(ctx, x, wl, 12, 1, '#00000050');
}
export function pail(ctx, V, wx, milk) {
  const x = X(V, wx) - 4, wl = V.wl;
  band(ctx, x, wl - 8, 8, 8, '#8a6a44'); band(ctx, x, wl - 7, 8, 1, '#4a4a52'); band(ctx, x, wl - 3, 8, 1, '#4a4a52');
  band(ctx, x + 1, wl - 8, 6, 1, milk ? '#f4efd8' : '#2a2018'); band(ctx, x + 1, wl - 8, 1, 8, '#9a7a50'); band(ctx, x, wl, 8, 1, '#00000050');
}
export function shoes(ctx, V, wx, c) {
  const x = X(V, wx), wl = V.wl;
  band(ctx, x, wl - 2, 4, 2, c); band(ctx, x + 5, wl - 2, 4, 2, c); band(ctx, x, wl - 2, 1, 1, '#1a1410'); band(ctx, x + 5, wl - 2, 1, 1, '#1a1410');
}
export function hook(ctx, V, wx, y, what) {   // things hanging on a peg: coat, harness, lantern
  const x = X(V, wx);
  band(ctx, x - 1, y, 3, 2, '#3a2a1c');
  if (what === 'coat') { band(ctx, x - 4, y + 2, 9, 22, '#3a3a44'); band(ctx, x - 3, y + 2, 2, 22, '#4a4a56'); band(ctx, x - 1, y + 2, 1, 8, '#2a2a32'); band(ctx, x - 4, y - 3, 9, 3, '#2a2a30'); band(ctx, x - 5, y, 11, 1, '#2a2a30'); }
  else if (what === 'harness') {
    band(ctx, x - 5, y + 4, 11, 2, '#4a3020'); band(ctx, x - 5, y + 14, 11, 2, '#4a3020'); band(ctx, x - 6, y + 5, 2, 10, '#4a3020'); band(ctx, x + 5, y + 5, 2, 10, '#4a3020');
    band(ctx, x - 1, y + 2, 2, 18, '#5a3a24'); band(ctx, x - 6, y + 9, 2, 2, '#c9a227'); band(ctx, x + 5, y + 9, 2, 2, '#c9a227');
  } else if (what === 'lantern') {
    const f = flicker(V, wx);
    band(ctx, x - 2, y + 2, 5, 7, '#2a2630'); band(ctx, x - 1, y + 3, 3, 4, f > 0.5 ? '#f8d878' : '#e8b858');
    glow(ctx, x, y + 6, 16 + f * 2, '#f8d878', 0.1);
  } else if (what === 'skimmer') { band(ctx, x, y + 2, 1, 10, '#8a8a90'); band(ctx, x - 2, y + 12, 5, 3, '#a8a8b0'); }
}
export function wallShelf(ctx, V, wx, y, w, items) {   // a shelf with bowls, jars or books
  const x = X(V, wx) - (w >> 1);
  if (!inView(V, x, w)) return;
  band(ctx, x, y, w, 2, '#5a3a24'); band(ctx, x + 1, y + 2, 1, 3, '#4a3020'); band(ctx, x + w - 2, y + 2, 1, 3, '#4a3020'); band(ctx, x, y + 2, w, 1, '#00000030');
  let c = 2;
  items.forEach((it) => {
    if (it === 'bowl') { band(ctx, x + c, y - 3, 6, 3, '#8a6a44'); band(ctx, x + c + 1, y - 3, 4, 1, '#a8865a'); c += 7; }
    else if (it === 'jar') { band(ctx, x + c, y - 6, 4, 6, '#6a7a5a'); band(ctx, x + c, y - 7, 4, 1, '#d8d0bc'); c += 5; }
    else if (it === 'crock') { band(ctx, x + c, y - 6, 5, 6, '#b8a080'); band(ctx, x + c, y - 4, 5, 1, '#5a6a8a'); c += 6; }
    else if (it === 'spoons') { for (let i = 0; i < 3; i++) band(ctx, x + c + i * 2, y - 7, 1, 7, '#a8865a'); c += 7; }
    else { const cols = ['#5a3a2a', '#3a4a3a', '#6a5a3a', '#4a3a4a']; for (let i = 0; i < 4; i++) band(ctx, x + c + i * 2, y - 7 + (i & 1), 2, 7 - (i & 1), cols[i]); c += 9; }
  });
}
export function vase(ctx, x, y, col) {   // flowers on a sill
  band(ctx, x, y - 4, 3, 4, '#d8d0c0'); band(ctx, x + 1, y - 7, 1, 3, '#4e7a3a');
  band(ctx, x - 1, y - 8, 2, 2, col); band(ctx, x + 2, y - 9, 2, 2, col); band(ctx, x, y - 10, 2, 1, '#f4e070');
}
function table(ctx, V, wx, w, top) {
  const x = X(V, wx) - (w >> 1), wl = V.wl;
  if (!inView(V, x, w)) return x;
  band(ctx, x, wl - top, w, 3, '#6a4630'); band(ctx, x, wl - top + 3, w, 1, '#4a3020');
  band(ctx, x + 2, wl - top + 3, 2, top - 3, '#4a3020'); band(ctx, x + w - 4, wl - top + 3, 2, top - 3, '#4a3020');
  band(ctx, x, wl - top, w, 1, '#8a6040'); band(ctx, x + 4, wl - top + 4, w - 8, 1, '#00000030');
  band(ctx, x + 1, wl, w - 2, 1, '#00000050');
  return x;
}
function frame(ctx, V, wx, y, w, h, inner) {
  const x = X(V, wx) - (w >> 1);
  if (!inView(V, x, w)) return;
  band(ctx, x, y, w, h, '#a88a3a'); band(ctx, x + 1, y + 1, w - 2, h - 2, inner);
}
function plateRack(ctx, V, wx, y, cols) {   // tallerkenrække: plates standing on a shelf
  const x = X(V, wx) - 12;
  if (!inView(V, x, 24)) return;
  band(ctx, x, y + 9, 24, 2, '#5a3a24'); band(ctx, x, y + 5, 24, 1, '#5a3a24');
  for (let i = 0; i < 4; i++) { band(ctx, x + 1 + i * 6, y + 2, 5, 7, cols[i % cols.length]); band(ctx, x + 2 + i * 6, y + 4, 3, 3, i & 1 ? '#c8c0b0' : '#4a6a9a'); }
}
function ledgers(ctx, V, wx, y, w, rows, seed) {
  const x = X(V, wx);
  if (!inView(V, x, w)) return;
  const cols = ['#5a3a2a', '#3a4a3a', '#6a5a3a', '#4a3a4a', '#7a4a3a'];
  for (let s = 0; s < rows; s++) {
    const sy = y + s * 20;
    band(ctx, x, sy + 16, w, 3, '#3a2a1c');
    for (let b = 0; b * 4 < w - 3; b++) {
      const n = V.noise(seed + s * 41 + b * 7.3), bh = 11 + Math.floor(n * 5);
      band(ctx, x + 2 + b * 4, sy + 16 - bh, 3, bh, cols[Math.floor(n * 5) % 5]);
      if (n > 0.5) band(ctx, x + 2 + b * 4, sy + 16 - bh + 3, 3, 1, '#c9a227');
    }
  }
}

export const INTERIORS = {
  parlour(ctx, V) {
    walls(ctx, V, { wall: '#c8b890', wallD: '#b8a67c', dots: '#9a8a64', beam: '#4a3426', panel: '#6a4a32', panelD: '#4e3624', floor: '#6a4a34', floorD: '#55392a', base: '#3a281c', stripe: 10 });
    const wl = V.wl;
    doorway(ctx, V, 30, '#e89a5a');
    windowAt(ctx, V, 80, wl - 36, 22, 20, 'dusk');
    frame(ctx, V, 122, wl - 32, 12, 14, '#4a3a30');
    band(ctx, X(V, 122) - 2, wl - 28, 4, 5, '#c8a888');
    tileStove(ctx, V, 160);
    const tx = table(ctx, V, 220, 34, 14);
    band(ctx, tx + 4, wl - 15, 8, 1, '#f0e8d4'); band(ctx, tx + 6, wl - 16, 7, 1, '#e8e0c8');
    oilLamp(ctx, V, tx + 24, wl - 17, 2.2);
    const cx = X(V, 248);
    band(ctx, cx, wl - 22, 2, 22, '#4a3020'); band(ctx, cx, wl - 10, 9, 2, '#6a4630'); band(ctx, cx + 7, wl - 10, 2, 10, '#4a3020');
    wallClock(ctx, V, 275, wl - 38);
    plateRack(ctx, V, 104, wl - 40, ['#e8e0d0', '#4a6a9a', '#e8e0d0']);
    roomEnds(ctx, V);
  },
  barn(ctx, V) {
    walls(ctx, V, { wall: '#4a3426', wallD: '#3a281c', beam: '#2a1c14', floor: '#6a5636', floorD: '#56442a', base: '#3a2a1c', stripe: 8 });
    const wl = V.wl;
    // hay loft along the back, with its ladder
    const lx = X(V, 120);
    band(ctx, lx, wl - 52, V.ww - 120, 4, '#3a2618'); band(ctx, lx, wl - 48, V.ww - 120, 1, '#1e140c');
    for (let wx = 124; wx < V.ww - 4; wx += 6) {
      const hgt = 8 + Math.floor(V.noise(wx * 0.7) * 8);
      band(ctx, X(V, wx), wl - 52 - hgt, 7, hgt, V.noise(wx * 1.3) > 0.5 ? '#c8a84a' : '#b08e3a');
    }
    for (let wx = 150; wx < V.ww; wx += 60) band(ctx, X(V, wx), wl - 48, 3, 48, '#3a2618');
    const ladX = X(V, 110);
    if (V.hide && V.hide.loftLadder) {   // only the two hooks it hangs from
      band(ctx, ladX, wl - 48, 1, 3, '#8a8a90'); band(ctx, ladX + 7, wl - 48, 1, 3, '#8a8a90');
    } else {
      band(ctx, ladX, wl - 56, 1, 56, '#7a5a3a'); band(ctx, ladX + 7, wl - 56, 1, 56, '#7a5a3a');
      for (let y = wl - 52; y < wl; y += 7) band(ctx, ladX, y, 8, 1, '#8a6a44');
    }
    doorway(ctx, V, 30, '#f2b25c');
    // horse stall (the horse itself is a critter)
    const sx = X(V, 196);
    band(ctx, sx, wl - 22, 40, 22, '#5a3e28');
    for (let i = 0; i < 40; i += 5) band(ctx, sx + i, wl - 22, 1, 22, '#3a2818');
    band(ctx, sx - 1, wl - 24, 42, 2, '#7a5a3a');
    // pitchfork, hay pile, sacks
    const px = X(V, 262);
    band(ctx, px, wl - 30, 1, 30, '#8a6a44'); band(ctx, px - 2, wl - 33, 5, 1, '#8a8a90');
    band(ctx, px - 2, wl - 36, 1, 3, '#8a8a90'); band(ctx, px, wl - 36, 1, 3, '#8a8a90'); band(ctx, px + 2, wl - 36, 1, 3, '#8a8a90');
    const hx = X(V, 285);
    ctx.fillStyle = '#c8a84a'; disc(ctx, hx, wl, 13, true);
    band(ctx, hx - 6, wl - 9, 2, 1, '#e0c060'); band(ctx, hx + 3, wl - 6, 2, 1, '#e0c060');
    band(ctx, X(V, 150), wl - 34, 1, 2, '#d8d0c0'); band(ctx, X(V, 150) - 1, wl - 32, 3, 3, '#e8e0d0');
    roomEnds(ctx, V);
  },
  birthroom(ctx, V) {
    walls(ctx, V, { wall: '#b89c84', wallD: '#a8907a', dots: '#c87a6a', beam: '#3a2a20', floor: '#5a4030', floorD: '#4a3426', base: '#2e2018', stripe: 12 });
    const wl = V.wl;
    doorway(ctx, V, 30, '#5a5a7e');
    // washstand with basin and jug
    const wx = table(ctx, V, 78, 18, 16);
    band(ctx, wx + 2, wl - 18, 10, 2, '#e8e8f0'); band(ctx, wx + 12, wl - 23, 4, 7, '#d8e0e8');
    frame(ctx, V, 78, wl - 38, 10, 14, '#8a98a8');
    // bed with a patchwork quilt
    const bx = X(V, 112);
    if (inView(V, bx, 56)) {
      band(ctx, bx, wl - 26, 4, 26, '#5a3a24'); band(ctx, bx + 52, wl - 16, 4, 16, '#5a3a24');
      band(ctx, bx + 4, wl - 14, 48, 7, '#e8e0d0'); band(ctx, bx + 5, wl - 18, 10, 4, '#f4f0e8');
      for (let i = 0; i < 9; i++) band(ctx, bx + 16 + i * 4, wl - 15, 4, 6, ['#a84a4a', '#4a6a8a', '#c8a84a'][i % 3]);
      band(ctx, bx + 4, wl - 7, 48, 2, '#5a3a24');
    }
    // rocking cradle
    const rock = Math.round(Math.sin(V.t * 1.6) * 1);
    const cx = X(V, 196);
    if (inView(V, cx - 12, 24)) {
      band(ctx, cx - 10, wl - 3 + rock, 20, 2, '#6a4630'); band(ctx, cx - 9, wl - 12 - rock, 18, 9, '#7a5638');
      band(ctx, cx - 8, wl - 11 - rock, 10, 3, '#f0e8dc'); band(ctx, cx - 7, wl - 12 - rock, 3, 2, '#f0c8a8');
      band(ctx, cx + 6, wl - 16 - rock, 3, 6, '#7a5638');
    }
    const hs = X(V, 140);   // a hanging shelf over the bed: a hymn book and a candlestick
    band(ctx, hs - 10, wl - 36, 20, 2, '#5a3a24'); band(ctx, hs - 9, wl - 34, 1, 3, '#5a3a24'); band(ctx, hs + 8, wl - 34, 1, 3, '#5a3a24');
    band(ctx, hs - 7, wl - 41, 5, 5, '#3a2a2a'); band(ctx, hs - 7, wl - 41, 5, 1, '#c9a227'); band(ctx, hs + 3, wl - 41, 2, 5, '#f0ece0'); band(ctx, hs + 2, wl - 37, 4, 1, '#c9a227');
    const lx = table(ctx, V, 228, 14, 18);
    oilLamp(ctx, V, lx + 7, wl - 19, 0.7);
    windowAt(ctx, V, 256, wl - 34, 20, 22, 'snow');
    ctx.save(); ctx.globalAlpha = 0.07 + 0.02 * flicker(V, 0.7); ctx.fillStyle = '#ffb860'; ctx.fillRect(0, 0, V.w, V.h); ctx.restore();
    roomEnds(ctx, V);
  },
  office(ctx, V) {
    const OL = (LOOKS[V.chapterId] || {}).office || {};
    walls(ctx, V, OL.walls || { wall: '#8a8a78', wallD: '#7a7a6a', beam: '#3a3a34', panel: '#5a4a3a', panelD: '#45382c', floor: '#6a5a44', floorD: '#584a38', base: '#3a3028', stripe: 16 });
    const wl = V.wl;
    doorway(ctx, V, 30, OL.door || '#5a5a7e');
    ironStove(ctx, V, 72);
    wallClock(ctx, V, 108, wl - 42);
    // wall calendar (or a theme wall-piece in its place)
    const kw = pixelTextWidth('JANUAR') + 6, kx = X(V, 140) - (kw >> 1);
    if (inView(V, kx, kw)) {
      if (OL.board) {   // a cork notice board with pinned papers
        band(ctx, kx - 2, wl - 42, kw + 4, 30, '#6a4a32');
        band(ctx, kx, wl - 40, kw, 26, '#a8865e');
        band(ctx, kx + 2, wl - 36, 10, 8, '#e8e0cc'); band(ctx, kx + 14, wl - 32, 12, 10, '#e2d8c0');
        band(ctx, kx + 6, wl - 34, 6, 1, '#8a7a5a'); band(ctx, kx + 16, wl - 28, 8, 1, '#8a7a5a');
      } else {
        band(ctx, kx, wl - 40, kw, 26, '#e8e0cc'); band(ctx, kx, wl - 40, kw, 8, '#a83a30');
        pixelText(ctx, 'JANUAR', kx + 3, wl - 39, '#f4ead4');
        for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) band(ctx, kx + 3 + c * 4, wl - 29 + r * 4, 3, 2, r === 1 && c === 3 ? '#a83a30' : '#8a8274');
      }
    }
    // standing desk where the register lies open
    const dx = X(V, 178);
    if (inView(V, dx - 12, 26)) {
      band(ctx, dx - 12, wl - 22, 24, 4, OL.deskTop || '#6a4630'); band(ctx, dx - 12, wl - 18, 24, 1, '#4a3020');
      band(ctx, dx - 10, wl - 18, 3, 18, '#4a3020'); band(ctx, dx + 7, wl - 18, 3, 18, '#4a3020');
      band(ctx, dx - 9, wl - 24, 18, 2, OL.sheet || '#f0e8d4'); band(ctx, dx, wl - 24, 1, 2, '#8a7a5a');
      band(ctx, dx + 8, wl - 27, 1, 4, '#1a1410');
      if (OL.baize) {   // green baize over the desk (the war commission)
        band(ctx, dx - 13, wl - 25, 26, 3, '#2e5a44'); band(ctx, dx - 13, wl - 25, 26, 1, '#3e6a54');
        band(ctx, dx - 8, wl - 28, 2, 4, '#e8dcc0'); band(ctx, dx + 4, wl - 29, 2, 5, '#e8dcc0');
        band(ctx, dx - 8, wl - 31, 1, 3, '#d8b060'); band(ctx, dx + 5, wl - 32, 1, 3, '#d8b060');
      }
      if (OL.mapSheet) {   // a fortress map pinned over the sheet
        band(ctx, dx - 8, wl - 26, 16, 3, '#c8d4dc'); band(ctx, dx - 5, wl - 25, 10, 1, '#4e6a8a');
      }
    }
    ledgers(ctx, V, 218, wl - 44, 72, 2, 9);
    windowAt(ctx, V, 300, wl - 40, 20, 22, OL.winKind || 'snow');
    // ---- signature props per office theme ----
    if (OL.fan) {   // a slow ceiling fan, St. Croix
      const fx = X(V, 200); if (inView(V, fx - 20, 40)) {
        band(ctx, fx - 1, 6, 2, 6, '#3e3226');
        const a = V.t * 2.2;
        for (let k = 0; k < 3; k++) {
          const ang = a + k * (Math.PI * 2 / 3);
          band(ctx, fx + Math.round(Math.cos(ang) * 12) - 6, 10 + Math.round(Math.sin(ang) * 4), 12, 2, k % 2 ? '#5e5448' : '#6a6052');
        }
      }
    }
    if (OL.palmPot) {   // a potted palm by the window
      const px = X(V, 332); if (inView(V, px - 6, 14)) {
        band(ctx, px, wl - 10, 8, 8, '#8a4434'); band(ctx, px - 1, wl - 10, 10, 2, '#a05a44');
        band(ctx, px + 3, wl - 18, 2, 9, '#4e6a3e');
        band(ctx, px - 3, wl - 22, 10, 4, '#4e6a3e'); band(ctx, px - 1, wl - 24, 7, 3, '#5e7a4a');
      }
    }
    if (OL.bales) {   // paper bales stacked by the door
      const bx = X(V, 58); if (inView(V, bx - 6, 26)) {
        band(ctx, bx, wl - 8, 16, 8, '#d8d0bc'); band(ctx, bx + 2, wl - 15, 14, 7, '#e8e0cc');
        band(ctx, bx + 1, wl - 6, 14, 1, '#8a7a5a'); band(ctx, bx + 3, wl - 13, 12, 1, '#8a7a5a');
      }
    }
    if (OL.typeRack) {   // composing type cases and drying proofs, the print shop
      const rx = X(V, 258); if (inView(V, rx - 6, 40)) {
        band(ctx, rx, wl - 40, 30, 3, '#5e4632');
        for (let i = 0; i < 2; i++) {
          band(ctx, rx + i * 16, wl - 36, 14, 8, '#7a5e3e');
          for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++)
            band(ctx, rx + i * 16 + 1 + c * 2, wl - 35 + r * 2, 1, 1, '#3e3226');
        }
        band(ctx, rx + 4, wl - 30, 20, 1, '#6e5438');
        band(ctx, rx + 6, wl - 28, 8, 6, '#e8e0cc'); band(ctx, rx + 8, wl - 26, 4, 2, '#8a7a5a');
      }
    }
    if (OL.mapRack) {   // a tube rack with rolled maps, the drawing office
      const mx = X(V, 260); if (inView(V, mx - 6, 40)) {
        band(ctx, mx, wl - 44, 3, 44, '#4e3e30'); band(ctx, mx + 28, wl - 44, 3, 44, '#443628');
        for (let i = 0; i < 4; i++) {
          band(ctx, mx + 3, wl - 38 + i * 9, 25, 2, i % 2 ? '#c8d4dc' : '#b8c0cc');
          band(ctx, mx + 3, wl - 36 + i * 9, 25, 2, i % 2 ? '#a8b4c0' : '#98a4b0');
        }
      }
    }
    roomEnds(ctx, V);
  },
  // Langø: the farmhouse kitchen and dairy, where Ane Marie kept the books.
  langohouse(ctx, V) {
    walls(ctx, V, { wall: '#e4ddcc', wallD: '#d4ccb8', beam: '#4a3a2c', panel: '#4a6a86', panelD: '#3a5672', floor: '#9a8a6e', floorD: '#86765c', base: '#3a3028', stripe: 14 });
    const wl = V.wl;
    doorway(ctx, V, 30, '#c2d8e0');
    windowAt(ctx, V, 78, wl - 36, 22, 18, 'sea');
    // shelf of shallow milk pans, the cream settling
    const sx = X(V, 108);
    if (inView(V, sx, 64)) {
      band(ctx, sx, wl - 38, 62, 2, '#6a4a32'); band(ctx, sx, wl - 22, 62, 2, '#6a4a32');
      for (let i = 0; i < 4; i++) {
        band(ctx, sx + 2 + i * 15, wl - 42, 13, 4, '#a8b0b8'); band(ctx, sx + 3 + i * 15, wl - 42, 11, 1, '#f4efd8');
        band(ctx, sx + 3 + i * 15, wl - 26, 11, 4, '#b8a088'); band(ctx, sx + 4 + i * 15, wl - 26, 9, 1, '#d8c0a0');
      }
    }
    // butter churn with its dasher going up and down
    const cx = X(V, 190), up = Math.round((Math.sin(V.t * 4) + 1) * 2);
    if (inView(V, cx - 8, 16)) {
      band(ctx, cx, wl - 34 - up, 1, 14, '#8a6a44');
      band(ctx, cx - 6, wl - 22, 13, 22, '#8a6440'); band(ctx, cx - 7, wl - 22, 15, 2, '#5a4030');
      band(ctx, cx - 7, wl - 12, 15, 1, '#5a4030'); band(ctx, cx - 7, wl - 4, 15, 1, '#5a4030');
      band(ctx, cx - 5, wl - 21, 2, 20, '#9a744e');
    }
    // the account book on the table
    const tx = table(ctx, V, 236, 30, 14);
    band(ctx, tx + 5, wl - 16, 12, 2, '#f0e8d4'); band(ctx, tx + 11, wl - 16, 1, 2, '#6a5a3e');
    band(ctx, tx + 6, wl - 15, 4, 1, '#3a3028'); band(ctx, tx + 20, wl - 18, 3, 4, '#1e1e2a');
    const pr = X(V, 236);   // copper pans hanging over the table
    band(ctx, pr - 16, wl - 40, 32, 2, '#4a3a2c');
    [-12, -2, 8].forEach((o, i) => { band(ctx, pr + o + 3, wl - 38, 1, 4, '#3a2a1c'); band(ctx, pr + o, wl - 34 + i, 7 - i, 6 - i, '#b8683a'); band(ctx, pr + o + 1, wl - 33 + i, 2, 2, '#e8a06a'); });
    ironStove(ctx, V, 276);
    roomEnds(ctx, V);
  },
  // Fredmose: a husmand's one low room — open hearth, alcove bed, wheel.
  husmandshus(ctx, V) {
    walls(ctx, V, { wall: '#b4a688', wallD: '#a09274', frame: '#3a3028', frameStep: 48, beam: '#2e241c', floor: '#5a4c3a', floorD: '#4a3e2e', base: '#2e261e', stripe: 9 });
    const wl = V.wl;
    for (let wx = 60; wx < V.ww; wx += 50) band(ctx, X(V, wx), 7, 3, 4, '#2e241c');  // ceiling joists
    doorway(ctx, V, 30, '#9aa2aa');
    // open hearth with a pot over the fire
    hear(V, 'fire', 82, 18, 0.7);
    const hx = X(V, 82);
    if (inView(V, hx - 16, 32)) {
      band(ctx, hx - 14, wl - 36, 28, 5, '#8a5a44'); band(ctx, hx - 10, wl - 40, 20, 4, '#9a6a52');
      band(ctx, hx - 14, wl - 14, 28, 14, '#8a5a44');
      for (let r = 0; r < 14; r += 3) band(ctx, hx - 14, wl - 14 + r, 28, 1, '#6a4434');
      band(ctx, hx - 10, wl - 31, 20, 17, '#1e1612');
      const f = flicker(V, 2.7);
      band(ctx, hx - 6, wl - 20, 12, 5, f > 0.5 ? '#f2a03a' : '#d86a2a'); band(ctx, hx - 3, wl - 23, 6, 3, '#f8d070');
      band(ctx, hx, wl - 31, 1, 1, '#2a2420');
      band(ctx, hx - 5, wl - 30, 11, 7, '#2a2830'); band(ctx, hx - 6, wl - 30, 13, 1, '#3a3840');
      ctx.save(); ctx.globalAlpha = 0.4;
      band(ctx, hx - 2 + Math.round(Math.sin(V.t * 2)), wl - 29 - (Math.floor(V.t * 3) % 3), 2, 2, '#d8d4cc'); ctx.restore();
      glow(ctx, hx, wl - 18, 18 + f * 3, '#f2a03a', 0.14);
      floorLight(ctx, V, hx, 30 + Math.round(f * 3), '#f2a03a');
    }
    // alcove bed behind a checked curtain
    const ax = X(V, 120);
    if (inView(V, ax, 52)) {
      band(ctx, ax, wl - 40, 50, 40, '#3a2c20'); band(ctx, ax + 3, wl - 36, 44, 20, '#1e1612');
      band(ctx, ax + 6, wl - 24, 38, 6, '#d8d0bc'); band(ctx, ax + 8, wl - 28, 9, 4, '#ece6d8');
      for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) if ((i + j) & 1) band(ctx, ax + 3 + i * 3, wl - 36 + j * 4, 3, 4, '#5a6a8a');
      for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) if (!((i + j) & 1)) band(ctx, ax + 3 + i * 3, wl - 36 + j * 4, 3, 4, '#c8c0b0');
      band(ctx, ax, wl - 16, 50, 3, '#4a3828');
    }
    // spinning wheel, turning slowly
    const wx = X(V, 200);
    if (inView(V, wx - 14, 28)) {
      const a = V.t * 2;
      ctx.fillStyle = '#6a4a30';
      for (let i = 0; i < 6; i++) {
        const an = a + i * Math.PI / 3;
        for (let r = 2; r < 9; r += 2) ctx.fillRect(Math.round(wx + Math.cos(an) * r), Math.round(wl - 20 + Math.sin(an) * r), 1, 1);
      }
      ctx.fillStyle = '#7a5638';
      for (let i = 0; i < 56; i++) { const an = i * Math.PI / 28; ctx.fillRect(Math.round(wx + Math.cos(an) * 9), Math.round(wl - 20 + Math.sin(an) * 9), 1, 1); }
      band(ctx, wx - 1, wl - 21, 3, 3, '#4a3020');
      band(ctx, wx - 12, wl - 8, 26, 3, '#6a4a30'); band(ctx, wx - 10, wl - 5, 2, 5, '#4a3020'); band(ctx, wx + 10, wl - 5, 2, 5, '#4a3020');
      band(ctx, wx + 10, wl - 18, 2, 10, '#6a4a30'); band(ctx, wx + 9, wl - 21, 4, 4, '#e8e0cc');
    }
    windowAt(ctx, V, 236, wl - 34, 18, 16, 'grey');
    roomEnds(ctx, V);
  },
  // Dalsgård: the best room, laid for the silver wedding in summer 1895.
  storstue(ctx, V) {
    walls(ctx, V, { wall: '#a8b48c', wallD: '#98a47c', dots: '#c8c890', beam: '#4a3a2c', panel: '#5a4636', panelD: '#44342a', floor: '#7a5a3a', floorD: '#664a30', base: '#3a2a1e', stripe: 10 });
    const wl = V.wl;
    doorway(ctx, V, 30, '#f2e0a0');
    windowAt(ctx, V, 72, wl - 36, 22, 22, 'summer');
    // beech-leaf garland along the beam for the silver wedding
    for (let wx = 100; wx < 250; wx += 4) {
      const x = X(V, wx), sag = Math.round(Math.sin((wx - 100) / 150 * Math.PI * 3) * 3 + 3);
      band(ctx, x, 9 + Math.abs(sag), 3, 2, (wx >> 2) & 1 ? '#4e7a3a' : '#6a9a4a');
      if (wx % 24 === 0) band(ctx, x + 1, 12 + Math.abs(sag), 1, 2, '#d8d8e0');
    }
    frame(ctx, V, 128, wl - 36, 16, 20, '#6a7a8a');  // a mirror
    band(ctx, X(V, 128) - 5, wl - 33, 2, 6, '#c8d4e0');
    // the long table with a white cloth, cake, candles and the photograph
    const tx = table(ctx, V, 180, 64, 16);
    if (inView(V, tx, 64)) {
      band(ctx, tx - 1, wl - 17, 66, 3, '#f4f0e8'); band(ctx, tx - 1, wl - 14, 2, 6, '#f4f0e8'); band(ctx, tx + 63, wl - 14, 2, 6, '#f4f0e8');
      band(ctx, tx + 24, wl - 22, 14, 5, '#e8d8b8'); band(ctx, tx + 24, wl - 22, 14, 1, '#f8f0e0');
      [tx + 10, tx + 52].forEach((cx, i) => {
        band(ctx, cx, wl - 24, 2, 7, '#f0ece0'); band(ctx, cx - 1, wl - 18, 4, 1, '#c9a227');
        const f = flicker(V, 3 + i);
        band(ctx, cx, wl - 26 - (f > 0.6 ? 1 : 0), 2, 2, '#ffd870'); glow(ctx, cx + 1, wl - 26, 10 + f * 2, '#ffd080', 0.1);
      });
      // the group photograph propped on the table: two rows of tiny figures
      band(ctx, tx + 40, wl - 27, 10, 9, '#3a2a1c'); band(ctx, tx + 41, wl - 26, 8, 7, '#c8b896');
      for (let i = 0; i < 4; i++) { band(ctx, tx + 42 + i * 2, wl - 25, 1, 2, '#5a4a3a'); band(ctx, tx + 42 + i * 2, wl - 22, 1, 2, '#5a4a3a'); }
    }
    [140, 222].forEach((cx) => {   // chairs
      const x = X(V, cx);
      band(ctx, x, wl - 24, 2, 24, '#4a3020'); band(ctx, x, wl - 11, 9, 2, '#6a4630'); band(ctx, x + 7, wl - 11, 2, 11, '#4a3020');
    });
    tileStove(ctx, V, 262);
    wallClock(ctx, V, 296, wl - 38);
    ctx.save(); ctx.globalAlpha = 0.06; ctx.fillStyle = '#fff0c0'; ctx.fillRect(0, 0, V.w, V.h); ctx.restore();
    roomEnds(ctx, V);
  },
  fishhouse(ctx, V) {
    walls(ctx, V, { wall: '#6a5a48', wallD: '#584a3a', beam: '#3a2e24', floor: '#5a4a3a', floorD: '#4a3c2e', base: '#342a20', stripe: 7 });
    const wl = V.wl;
    doorway(ctx, V, 30, '#c2d8e0');
    windowAt(ctx, V, 84, wl - 34, 22, 18, 'sea');
    // nets hanging from the beam, swaying a little
    const nx = X(V, 112), sway = Math.round(Math.sin(V.t * 0.9) * 1);
    if (inView(V, nx, 60)) {
      ctx.fillStyle = '#8a7c60';
      for (let i = 0; i < 60; i += 4) for (let y = 8; y < wl - 30; y += 4) {
        const off = Math.round((y - 8) / 30 * sway);
        ctx.fillRect(nx + i + ((y >> 2) & 1) * 2 + off, y, 1, 1);
      }
      for (let i = 0; i < 60; i += 10) band(ctx, nx + i + sway, wl - 31, 3, 3, '#c85a3a');
    }
    // lantern swinging on a hook
    const la = Math.sin(V.t * 1.4) * 2, lx = X(V, 186);
    band(ctx, lx, 7, 1, 10, '#2a2420');
    band(ctx, lx - 2 + Math.round(la), 17, 5, 7, '#3a3430'); band(ctx, lx - 1 + Math.round(la), 18, 3, 4, '#f8d878');
    glow(ctx, lx + la, 21, 14, '#f8d878', 0.1);
    // oilskins on pegs
    const ox = X(V, 210);
    if (inView(V, ox - 4, 26)) {
      band(ctx, ox - 4, wl - 40, 26, 2, '#3a2e24');
      band(ctx, ox, wl - 38, 9, 24, '#d8b030'); band(ctx, ox + 1, wl - 38, 7, 2, '#b89020');
      band(ctx, ox + 13, wl - 38, 8, 5, '#d8b030'); band(ctx, ox + 12, wl - 34, 10, 1, '#b89020');
    }
    ironStove(ctx, V, 244);
    const kx = X(V, 244);
    band(ctx, kx - 3, V.wl - 33, 7, 4, '#5a5a62'); band(ctx, kx + 4, V.wl - 32, 2, 1, '#5a5a62');
    // rope coil and glass floats
    const rx = X(V, 104);
    band(ctx, rx - 6, wl - 3, 12, 3, '#a8946a'); band(ctx, rx - 4, wl - 5, 8, 2, '#b8a47a');
    const gx = X(V, 266);
    band(ctx, gx, wl - 6, 5, 5, '#5a9a7a'); band(ctx, gx + 4, wl - 9, 5, 5, '#4a8a6a'); band(ctx, gx + 1, wl - 5, 1, 1, '#c8f0d8');
    roomEnds(ctx, V);
  }
};
