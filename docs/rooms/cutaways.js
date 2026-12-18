import { houseChimney, roofHalf, roofRow } from './housekit.js';
import { basket, glow, hook, pail, rug, shoes, vase, wallShelf } from './interiors.js';
import { X, band, mod } from './pixels.js';

/* ---------- cutaway houses ---------- */
// Interiors are shown as a slice through the building: black night around
// it, the outer walls, floor beam, foundation and roof drawn in the
// building's own materials (the same roof silhouette as outdoors), an
// attic under the roof and chimneys rising from the stoves below.
// The room painter draws into a clipped box ROOM_H px tall whose floor is
// the walk line, so painters keep working in their own coordinates.
// Tallest house: roof 30 + chimney 4 + beam 5 over the 80 px room; floor,
// floor beam and foundation take 15 px below the walk line.
const ROOM_H = 80, WALL_T = 4;   // the barn keeps 80 (hay loft); dwellings set h in CUT
export const CUT = {
  parlour: { h: 50, wall: { kind: 'lime', c: '#d8b060', d: '#b8904a' }, base: { kind: 'brick', c: '#7a3a2e', d: '#5a2a22' },
    roof: { kind: 'tile', shape: 'halfhip', h: 28, c: '#8a3a30', d: '#6a2a24', l: '#a8503e', ridge: '#5a2420' },
    attic: '#3a2a20', atticD: '#2a1e16', loft: 'farm', gwin: 'round', sky: '#6b2f4a',
    chim: [{ x: 160, kind: 'brick', c: '#8a4434', d: '#6a3024' }] },
  barn: { h: 80, wall: { kind: 'brick', c: '#9a4a3a', d: '#7a3628', timber: '#2a2420' }, base: { kind: 'stone' },
    roof: { kind: 'thatch', shape: 'hip', h: 30, c: '#8a7448', d: '#6a5634', l: '#b09a68', ridge: '#4a3e28', moss: '#5a6a3a' },
    attic: '#2e2018', atticD: '#20160e', loft: 'hay', smoke: false },
  birthroom: { h: 50, wall: { kind: 'brick', c: '#8a7a58', d: '#6a5c40' }, base: { kind: 'tar' },
    roof: { kind: 'tile', shape: 'gable', h: 30, c: '#4a3a40', d: '#2e2430', l: '#5a4a50', snow: true },
    attic: '#2e2620', atticD: '#201a16', loft: 'laundry', gwin: 'square', sky: '#1c2642', lit: true,
    chim: [{ x: 140, kind: 'brick', c: '#6a4a3a', d: '#4a3028' }] },
  office: { h: 56, wall: { kind: 'lime', c: '#6e6e78', d: '#5a5a64', quoins: '#82828c' }, base: { kind: 'granite' },
    roof: { kind: 'slate', shape: 'mansard', h: 28, c: '#3e4450', d: '#2e323c', l: '#5a6270', snow: true },
    attic: '#2a2a30', atticD: '#1e1e24', loft: 'files', dormers: 2, sky: '#1c2642', lit: true,
    chim: [{ x: 72, kind: 'brick', c: '#5a4a48', d: '#3e3232' }] },
  fishhouse: { h: 50, wall: { kind: 'boards', c: '#4a3a2e', d: '#3a2c22' }, base: { kind: 'stone' },
    roof: { kind: 'tile', shape: 'gable', h: 30, c: '#8a4a3a', d: '#6a3428', l: '#a05a44', moss: '#5a7a4a' },
    attic: '#2e2a26', atticD: '#201e1a', loft: 'nets', gwin: 'hatch', sky: '#8ab0c8', hatch: 56,
    chim: [{ x: 244, c: '#e8e4dc', d: '#c8c4bc' }] },
  langohouse: { h: 50, wall: { kind: 'lime', c: '#ece6d6', d: '#d8d0be' }, base: { kind: 'tar' },
    roof: { kind: 'thatch', shape: 'hip', h: 30, c: '#9a8450', d: '#7a663c', l: '#c0a870', ridge: '#5a4a2e' },
    attic: '#3a3020', atticD: '#2a2218', loft: 'grain', gwin: 'eyebrow', sky: '#a8bed0',
    chim: [{ x: 276, c: '#ece6d6', d: '#c8c0b0' }] },
  husmandshus: { h: 50, wall: { kind: 'lime', c: '#e4dccb', d: '#cfc6b2', timber: '#3a3028' }, base: { kind: 'stone' },
    roof: { kind: 'thatch', shape: 'hip', h: 26, c: '#7e6c46', d: '#5e4e30', l: '#9a8a5a', ridge: '#4a5a34', moss: '#5a6a3a' },
    attic: '#2a2216', atticD: '#1c160e', loft: 'smoke', hatch: 106,
    chim: [{ x: 82, c: '#e4dccb', d: '#c4bca8', w: 10 }] },
  storstue: { h: 50, wall: { kind: 'brick', c: '#a8483a', d: '#8a3a2e' }, base: { kind: 'stone' },
    roof: { kind: 'thatch', shape: 'halfhip', h: 30, c: '#a08850', d: '#7e6a3c', l: '#c8b078', ridge: '#5e4c2c' },
    attic: '#3a2e20', atticD: '#2a2016', loft: 'kammer', gwin: 'square', sky: '#98b8d6',
    chim: [{ x: 262, kind: 'brick', c: '#9a4434', d: '#7a3024' }] }
};
function roomBox(V) {
  const top = V.wl - (V.roomH || ROOM_H);
  return { top, L: X(V, 0), R: X(V, V.ww) };
}
// Run fn with the canvas clipped to the room and shifted so the room's
// ceiling is y = 0; fn gets a view whose walk line is the room height.
export function inRoom(ctx, V, fn) {
  const b = roomBox(V);
  ctx.save();
  const RH = V.roomH || ROOM_H;
  ctx.beginPath(); ctx.rect(b.L, b.top, b.R - b.L, RH + 5); ctx.clip();
  ctx.translate(0, b.top);
  fn(Object.assign({}, V, { wl: RH, h: RH + 5, horizon: 0 }));
  ctx.restore();
}
function loftContents(ctx, V, C, base, room) {
  const ww = V.ww, sway = Math.sin(V.t * 0.9);
  if (C.loft === 'farm') {   // a trunk and a straw mattress
    const t = X(V, Math.round(ww * 0.3));
    band(ctx, t, base - 7, 14, 7, '#6a4630'); band(ctx, t, base - 7, 14, 2, '#4a3020'); band(ctx, t + 6, base - 5, 2, 2, '#c9a227');
    const m = X(V, Math.round(ww * 0.68));
    band(ctx, m, base - 3, 26, 3, '#c8b070'); band(ctx, m + 1, base - 5, 7, 2, '#e8e0d0');
  } else if (C.loft === 'hay') {
    for (let wx = 20; wx < ww - 20; wx += 9) {
      const hx = X(V, wx), d = Math.abs(wx - (ww >> 1)) / (ww >> 1);
      const hh = Math.max(3, Math.round((1 - d * d) * 16) - (V.noise(wx) > 0.5 ? 2 : 0));
      band(ctx, hx, base - hh, 9, hh, V.noise(wx * 1.7) > 0.5 ? '#c8a84a' : '#b08e3a');
      band(ctx, hx, base - hh, 9, 1, '#e0c060');
    }
  } else if (C.loft === 'laundry') {
    const l = X(V, 40), r = X(V, ww - 40);
    band(ctx, l, base - 14, r - l, 1, '#8a7c6a');
    ['#e8e0d0', '#a8b8c8', '#e8e0d0', '#c8a890'].forEach((col, i) => {
      const x = l + 18 + i * Math.floor((r - l - 30) / 4) + Math.round(sway * (i & 1 ? 1 : -1));
      band(ctx, x, base - 13, 9, 8 + (i & 1) * 2, col);
    });
  } else if (C.loft === 'files') {
    for (let i = 0; i < 8; i++) {
      const x = X(V, 30 + i * Math.floor((ww - 60) / 8)), hgt = 4 + (i % 3) * 3;
      for (let y = 0; y < hgt; y += 4) band(ctx, x + (y & 4 ? 1 : 0), base - y - 4, 11, 4, y & 4 ? '#8a7a5a' : '#a8946a');
    }
  } else if (C.loft === 'nets') {
    ctx.fillStyle = '#8a7c60';
    const nx = X(V, Math.round(ww * 0.36));
    for (let i = 0; i < 70; i += 3) for (let y = base - 12; y < base; y += 3) ctx.fillRect(nx + i + ((y / 3) & 1) + Math.round(sway), y, 1, 1);
    for (let i = 0; i < 4; i++) band(ctx, X(V, Math.round(ww * 0.7)) + i * 8, base - 5, 5, 5, i & 1 ? '#5a9a7a' : '#c85a3a');
  } else if (C.loft === 'grain') {   // grain sacks and a rack of apples
    for (let i = 0; i < 5; i++) {
      const x = X(V, Math.round(ww * 0.2) + i * 12);
      band(ctx, x, base - 9, 10, 9, '#c8b890'); band(ctx, x + 1, base - 11, 8, 2, '#b8a880'); band(ctx, x + 4, base - 12, 2, 2, '#8a7a5a');
    }
    const ax = X(V, Math.round(ww * 0.62));
    for (let s = 0; s < 2; s++) {
      band(ctx, ax, base - 5 - s * 7, 34, 1, '#6a4a30');
      for (let c = 1; c < 33; c += 3) band(ctx, ax + c, base - 7 - s * 7, 2, 2, (c + s) % 4 ? '#c84a3a' : '#a8b03a');
    }
  } else if (C.loft === 'smoke') {   // røgloft: hams and sausages smoking under the thatch
    const l = X(V, 50), r = X(V, ww - 70);
    band(ctx, l, base - 17, r - l, 1, '#4a3a28');
    for (let x = l + 6, i = 0; x < r - 6; x += 11, i++) {
      const s = Math.round(sway * (i & 1 ? 1 : -1) * 0.6);
      band(ctx, x + s, base - 16, 1, 3, '#8a7c60');
      if (i % 3 === 0) { band(ctx, x - 2 + s, base - 13, 6, 8, '#7a3a2a'); band(ctx, x - 1 + s, base - 13, 4, 2, '#a85a3a'); }
      else { band(ctx, x + s, base - 13, 2, 7, '#6a2a22'); band(ctx, x + 3 + s, base - 13, 2, 6, '#5a2a1e'); }
    }
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#8a8478';
    for (let i = 0; i < 6; i++) { const p = mod(V.t * 0.08 + i / 6, 1); ctx.fillRect(X(V, 82) + Math.round(p * (ww - 120)), base - 22 + Math.round(Math.sin(p * 6 + i) * 2), 14, 3); }
    ctx.restore();
  } else if (C.loft === 'kammer') {   // a sleeping chamber up under the roof
    const bx = X(V, Math.round(ww * 0.6));
    band(ctx, bx, base - 9, 3, 9, '#5a3a24'); band(ctx, bx + 31, base - 6, 3, 6, '#5a3a24');
    band(ctx, bx + 3, base - 5, 28, 3, '#e8e0d0'); band(ctx, bx + 4, base - 7, 7, 2, '#f4f0e8');
    for (let i = 0; i < 5; i++) band(ctx, bx + 12 + i * 4, base - 6, 4, 2, ['#4a6a8a', '#a84a4a'][i & 1]);
    const cx = X(V, Math.round(ww * 0.3));
    band(ctx, cx, base - 7, 16, 7, '#3e5a4a'); band(ctx, cx + 1, base - 6, 14, 1, '#c8a84a'); band(ctx, cx + 7, base - 4, 2, 2, '#c9a227');
  }
}
// Small things that tell who lives here, painted after each room.
const STORY = {
  parlour(ctx, V) {
    rug(ctx, V, 220, 46, ['#8a4a3a', '#4a6a8a', '#c8a84a', '#6a7a5a']);
    basket(ctx, V, 100, '#a84a4a');
    vase(ctx, X(V, 86), V.wl - 14, '#d84a4a');
  },
  barn(ctx, V) {
    hook(ctx, V, 70, V.wl - 56, 'harness'); hook(ctx, V, 240, V.wl - 62, 'lantern');
    pail(ctx, V, 176, true); basket(ctx, V, 300, '#c8a84a');
  },
  birthroom(ctx, V) {
    rug(ctx, V, 140, 50, ['#a84a4a', '#e8e0d0', '#4a6a8a', '#c8a84a']);
    shoes(ctx, V, 96, '#3a2a20');
    band(ctx, X(V, 78) - 9, V.wl - 15, 2, 9, '#e8e8f0');   // a towel on the washstand
  },
  office(ctx, V) {
    hook(ctx, V, 50, V.wl - 40, 'coat');
    basket(ctx, V, 150, '#e8e0cc');
  },
  fishhouse(ctx, V) {
    basket(ctx, V, 132, '#a8b0b8');
    const x = X(V, 160), wl = V.wl;   // a herring barrel
    band(ctx, x - 6, wl - 14, 12, 14, '#6a5038'); band(ctx, x - 6, wl - 12, 12, 1, '#3a3632'); band(ctx, x - 6, wl - 4, 12, 1, '#3a3632');
    band(ctx, x - 4, wl - 14, 1, 14, '#7a6048'); band(ctx, x - 6, wl, 12, 1, '#00000050');
  },
  langohouse(ctx, V) {
    rug(ctx, V, 236, 36, ['#4a6a8a', '#e8e0d0', '#4a6a8a', '#a84a4a']);
    pail(ctx, V, 168, true); hook(ctx, V, 96, V.wl - 36, 'skimmer');
  },
  husmandshus(ctx, V) {
    shoes(ctx, V, 46, '#a8865a');
    wallShelf(ctx, V, 186, V.wl - 30, 26, ['bowl', 'spoons', 'crock']);
    pail(ctx, V, 226, false);
  },
  storstue(ctx, V) {
    rug(ctx, V, 182, 70, ['#8a4a3a', '#c8a84a', '#3e5a4a', '#e8e0d0']);
    vase(ctx, X(V, 78), V.wl - 12, '#e8e0f0');
    wallShelf(ctx, V, 104, V.wl - 30, 16, ['books']);
  }
};
// Light and shade over a room: dim corners under the ceiling and by the walls.
function roomShade(ctx, V) {
  const L = X(V, 0), R = X(V, V.ww);
  band(ctx, L, 7, R - L, 4, '#00000022'); band(ctx, L, 11, R - L, 3, '#00000012');
  for (let i = 0; i < 3; i++) { band(ctx, L + i * 3, 0, 3, V.h, '#00000018'); band(ctx, R - 3 - i * 3, 0, 3, V.h, '#00000018'); }
}
function cutBase(ctx, V, x, y, w, B) {   // foundation under the floor beam
  if (B.kind === 'stone') {
    band(ctx, x, y, w, 5, '#3a3630');
    for (let c = 0; c < w;) {
      const sw = 4 + Math.floor(V.noise(c * 1.7 + 5) * 5), g = ['#6a665e', '#7a766c', '#5a5650', '#8a847a'][Math.floor(V.noise(c + 2) * 4)];
      band(ctx, x + c, y + 1, sw - 1, 4 + (c & 1), g); band(ctx, x + c, y + 1, sw - 1, 1, '#9a9488');
      c += sw;
    }
  } else if (B.kind === 'granite') {
    band(ctx, x, y, w, 6, '#6a6a70'); band(ctx, x, y, w, 1, '#8a8a92');
    for (let c = 0; c < w; c += 12) band(ctx, x + c, y, 1, 6, '#4a4a52');
  } else if (B.kind === 'brick') {
    band(ctx, x, y, w, 6, B.c);
    for (let r = 1; r < 6; r += 2) band(ctx, x, y + r, w, 1, B.d);
    for (let c = 0; c < w; c += 4) band(ctx, x + c + ((c >> 2) & 1) * 2, y, 1, 6, B.d);
  } else {   // tarred plinth on field stones
    band(ctx, x, y, w, 3, '#2a2622'); band(ctx, x, y + 3, w, 3, '#5a5650');
    for (let c = 0; c < w; c += 5) band(ctx, x + c, y + 3 + (c & 1), 4, 2, '#6a665e');
  }
}
function cutWall(ctx, V, x, y, h, Wl) {   // one outer wall seen in section
  band(ctx, x, y, WALL_T, h, Wl.c);
  if (Wl.kind === 'brick') for (let r = 0; r < h; r += 3) { band(ctx, x, y + r, WALL_T, 1, Wl.d); band(ctx, x + ((r / 3) & 1) * 2, y + r + 1, 1, 2, Wl.d); }
  else if (Wl.kind === 'boards') { band(ctx, x + 1, y, 1, h, Wl.d); band(ctx, x + 3, y, 1, h, Wl.d); }
  if (Wl.timber) { band(ctx, x, y, WALL_T, h, Wl.timber); band(ctx, x + 1, y, 1, h, '#00000033'); }
  if (Wl.quoins) for (let r = 0; r < h; r += 6) band(ctx, x, y + r, WALL_T, 3, Wl.quoins);
}
export function cutaway(key, paint) {
  const C = CUT[key], R = C.roof, RH = R.h;
  const thick = R.kind === 'thatch' ? 6 : 3, side = R.kind === 'thatch' ? 8 : 4;
  return function (ctx, V) {
    V.roomH = C.h || ROOM_H;
    band(ctx, 0, 0, V.w, V.h, '#07060b');
    const b = roomBox(V), wl = V.wl, L = b.L, Rr = b.R, top = b.top;
    const beamY = top - 5, cx = Math.round((L + Rr) / 2), full = Math.round((Rr - L) / 2) + WALL_T + 7;
    const yTop = beamY - RH, seed = key.length * 7.1;
    const half = (r) => roofHalf(R.shape, r, RH, full);
    const inner = (r) => (r < thick ? 0 : Math.min(half(r - thick) - 2, half(r) - side));
    // roof material, then the attic hollowed out of it
    for (let r = 0; r < RH; r++) {
      const h = half(r);
      roofRow(ctx, V, R, cx - h, yTop + r, h * 2, r, RH, seed);
      const i = inner(r);
      if (i > 0) band(ctx, cx - i, yTop + r, i * 2, 1, (r & 3) === 0 ? C.atticD : C.attic);
    }
    if (R.kind === 'thatch') {   // crossed ridge pegs
      const t = half(0);
      for (let c = -t + 4; c < t - 4; c += 6) { band(ctx, cx + c, yTop - 2, 1, 1, R.ridge); band(ctx, cx + c + 2, yTop - 2, 1, 1, R.ridge); band(ctx, cx + c + 1, yTop - 1, 1, 1, R.ridge); }
    }
    // rafters and a collar beam, seen from inside
    for (let k = 1; k < 8; k++) {
      const fx = L + Math.round((Rr - L) * k / 8);
      let r = thick; while (r < RH && inner(r) <= Math.abs(fx - cx) + 1) r++;
      if (r < RH) band(ctx, fx, yTop + r, 2, beamY - yTop - r, C.atticD);
    }
    const cr = thick + Math.round((RH - thick) * 0.3), ci = inner(cr);
    if (ci > 4) band(ctx, cx - ci, yTop + cr, ci * 2, 2, C.atticD);
    // a window in the far gable or a dormer in the roof
    const gy = beamY - 13;
    if (C.gwin === 'round') {
      band(ctx, cx - 4, gy - 1, 8, 8, '#1a120c'); band(ctx, cx - 3, gy, 6, 6, C.sky);
      band(ctx, cx, gy, 1, 6, '#1a120c'); band(ctx, cx - 3, gy + 3, 6, 1, '#1a120c');
    } else if (C.gwin === 'square') {
      band(ctx, cx - 5, gy - 2, 10, 10, '#1a120c'); band(ctx, cx - 4, gy - 1, 8, 8, C.lit ? '#f2c76a' : C.sky);
      band(ctx, cx, gy - 1, 1, 8, '#1a120c'); band(ctx, cx - 4, gy + 3, 8, 1, '#1a120c');
      if (C.lit) glow(ctx, cx, gy + 3, 12, '#ffc870', 0.08);
    } else if (C.gwin === 'hatch') {
      band(ctx, cx - 5, gy - 3, 10, 12, '#1a120c'); band(ctx, cx - 4, gy - 2, 8, 10, C.sky); band(ctx, cx - 4, gy + 6, 8, 2, '#3a6a8a');
      band(ctx, cx + 4, gy - 2, 3, 10, '#3a5a7a');
    } else if (C.gwin === 'eyebrow') {
      const ex = X(V, Math.round(V.ww * 0.45));
      band(ctx, ex - 5, gy - 1, 10, 7, '#1a120c'); band(ctx, ex - 4, gy, 8, 5, C.sky); band(ctx, ex, gy, 1, 5, '#1a120c');
      for (let c = -7; c < 7; c++) band(ctx, ex + c, gy - 3 - Math.round(Math.cos(c / 7 * Math.PI / 2) * 2), 1, 2, R.c);
    }
    if (C.dormers) for (let k = 0; k < C.dormers; k++) {   // mansard dormers, cut through
      const dx = L + Math.round((Rr - L) * (k + 1) / (C.dormers + 1)) - 6, dy = beamY - 14;
      band(ctx, dx, dy, 12, 10, C.atticD); band(ctx, dx + 2, dy + 2, 8, 7, C.lit ? '#f2c76a' : C.sky); band(ctx, dx + 6, dy + 2, 1, 7, C.atticD);
    }
    loftContents(ctx, V, C, beamY, b);
    // chimneys: the flue climbs from the stove below through the attic and roof
    (C.chim || []).forEach((c, i) => {
      const w = c.w || 6, x = X(V, c.x) - (w >> 1), mid = x + (w >> 1);
      let r = 0; while (r < RH - 1 && half(r) - 3 < Math.abs(mid - cx)) r++;
      const t = Math.max(yTop - 4, yTop + r - 5);
      houseChimney(ctx, V, x, t + 6, 6, c, C.smoke !== false, i * 0.41);
      band(ctx, x, t + 6, w, beamY - t - 6, c.c);
      if (c.kind === 'brick') for (let y = t + 7; y < beamY; y += 2) band(ctx, x, y, w, 1, c.d);
      else band(ctx, x + w - 1, t + 6, 1, beamY - t - 6, c.d);
    });
    // ceiling beam, outer walls, floor beam and foundation
    band(ctx, L - WALL_T, beamY, Rr - L + WALL_T * 2, 5, C.wall.d);
    band(ctx, L - WALL_T, beamY, Rr - L + WALL_T * 2, 1, C.wall.timber || C.wall.c);
    for (let x = L + 10; x < Rr - 4; x += 24) band(ctx, x, beamY + 2, 2, 2, '#1a1410');
    cutWall(ctx, V, L - WALL_T, beamY, wl + 5 - beamY, C.wall);
    cutWall(ctx, V, Rr, beamY, wl + 5 - beamY, C.wall);
    band(ctx, L - 1, beamY + 5, 1, wl - beamY - 2, '#00000055');
    band(ctx, Rr, beamY + 5, 1, wl - beamY - 2, '#00000055');
    inRoom(ctx, V, (RV) => { paint(ctx, RV); if (STORY[key]) STORY[key](ctx, RV); roomShade(ctx, RV); });
    if (C.hatch != null) {   // a loft ladder up through a hatch in the ceiling
      const hx = X(V, C.hatch);
      band(ctx, hx - 6, beamY, 12, 5, '#0e0a08');
      band(ctx, hx - 4, beamY - 6, 1, wl - beamY + 6, '#7a5a3a'); band(ctx, hx + 3, beamY - 6, 1, wl - beamY + 6, '#7a5a3a');
      for (let y = beamY - 3; y < wl; y += 6) band(ctx, hx - 4, y, 8, 1, '#8a6a44');
    }
    band(ctx, L - WALL_T, wl + 5, Rr - L + WALL_T * 2, 4, C.wall.d);
    band(ctx, L - WALL_T, wl + 5, Rr - L + WALL_T * 2, 1, '#1a1410');
    cutBase(ctx, V, L - WALL_T - 2, wl + 9, Rr - L + WALL_T * 2 + 4, C.base);
  };
}
