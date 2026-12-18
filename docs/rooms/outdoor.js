/* SPOR rooms — outdoor room painters. Each gets V = {w,h,wl,horizon,cam,t,noise}
   and paints the visible strip. */

import { B, brickworks, churchFar, farShore, treeRow } from './buildings.js';
import { house, lampPost } from './housekit.js';
import { glow } from './interiors.js';
import { daySun } from './light.js';
import { LMARK, LOOKS } from './looks.js';
import { band, disc, hexLerp, mod, poly } from './pixels.js';
import { clouds, furrows, grassTufts, ground, hills, sky, stars, townFar } from './scenery.js';

/* ---------- room painters ---------- */

export const ROOMS = {
  farm: function (ctx, V) {
    const L = LOOKS[V.chapterId] || {};
    sky(ctx, V, L.sky || ['#241a38', '#3c2350', '#6b2f4a', '#a8453f', '#d87a4a', '#f2b25c']);
    daySun(ctx, V);
    if (!L.day && !L.night) stars(ctx, V, 40, 11, Math.floor(V.horizon * 0.55), '#e8d8c0', true);
    clouds(ctx, V, 21, Math.floor(V.horizon * 0.2), Math.floor(V.horizon * 0.75), L.cloud || '#4a2c50', 0.15, L.day ? 0.8 : 0.55);
    if (!L.day && !L.night) {
      // low sun
      const sunX = Math.round(80 - V.cam * 0.2), sunY = V.horizon - 10;
      ctx.fillStyle = '#ffdf8a';
      disc(ctx, sunX, sunY, 12);
      ctx.save(); ctx.globalAlpha = 0.25;
      disc(ctx, sunX, sunY, 20);
      ctx.restore();
    }
    const hc = L.hillC || '#3a2438';
    hills(ctx, V, hc, 12, 3, 0.3);
    hills(ctx, V, hexLerp(hc, '#000000', 0.3), 6, 8, 0.45);
    if (L.sea) { band(ctx, 0, V.horizon - 2, V.w, 4, L.seaC || '#3a6a8a'); band(ctx, 0, V.horizon - 2, V.w, 1, L.seaHi || '#4a7a98'); }
    const g = L.ground || ['#7a5c40', '#6b4a34', '#54381f'];
    ground(ctx, V, g[0], g[1], g[2], L.path || '#8a6a48', V.wl - 2);
    grassTufts(ctx, V, 31, L.tuftC || (L.day ? '#5e6a3c' : '#4a3a28'), L.tuftC2 || (L.day ? '#7a8a4c' : '#5c4a34'), V.horizon + 6, V.wl - 12);
    (L.marks || []).forEach(k => { if (k === 'grainField') LMARK[k](ctx, V); });   // the crop stays behind the buildings
    if (!L.noHouses) {
      house(ctx, V, 470, B[L.barnB] || B.nybolBarn);
      house(ctx, V, 330, B[L.stueB] || B.nybolHouse);
    }
    (L.marks || []).forEach(k => { if (k !== 'grainField') LMARK[k](ctx, V); });
    // crows
    for (let i = 0; i < 3; i++) {
      const cx = Math.round((40 + i * 90 + Math.sin(V.t * 0.7 + i * 2) * 14 - V.cam * 0.5));
      const cy = Math.round(V.horizon * 0.4 + Math.sin(V.t + i) * 3);
      ctx.fillStyle = '#1a1420';
      ctx.fillRect(cx, cy, 2, 1); ctx.fillRect(cx - 2, cy - 1, 2, 1); ctx.fillRect(cx + 2, cy - 1, 2, 1);
    }
  },

  street: function (ctx, V) {
    const L = LOOKS[V.chapterId] || {};
    sky(ctx, V, L.sky || ['#10182e', '#1c2642', '#334066', '#5a5a7e', '#9a6a7e', '#d88a7a']);
    daySun(ctx, V);
    if (!L.noStars) stars(ctx, V, 34, 17, Math.floor(V.horizon * 0.5), '#c8d0e8', true);
    // sea sliver
    if (L.sea) { band(ctx, 0, V.horizon - 2, V.w, 4, L.seaC || '#2a3a5a'); band(ctx, 0, V.horizon - 2, V.w, 1, L.seaHi || '#4a6a8a'); }
    else band(ctx, 0, V.horizon - 2, V.w, 4, '#2a3a5a');
    hills(ctx, V, L.hillC || '#232c48', 8, 5, 0.3);
    const g = L.ground || ['#b8b6c4', '#9a98ac', '#7e7c92'];
    ground(ctx, V, g[0], g[1], g[2], L.path || '#c8c4d0', V.wl - 2);
    if (L.town) townFar(ctx, V, L.town);
    // snow patches
    if (!L.noSnow) for (let i = 0; i < 26; i++) {
      const n1 = V.noise(i * 3.9 + 21), n2 = V.noise(i * 7.1 + 9);
      ctx.fillStyle = '#d8d8e4';
      ctx.fillRect(Math.floor(n1 * V.w), V.horizon + 4 + Math.floor(n2 * (V.wl - V.horizon - 6)), 3 + Math.floor(n2 * 4), 2);
    }
    if (!L.night && !L.noHouses) {
      if (!L.noWorks) brickworks(ctx, V, 250, 0.3);
      house(ctx, V, 120, B[L.homeB] || B.egernHome);   // warm window: the birth room
      house(ctx, V, 400, B[L.officeB] || B.egernOffice);
      if (!L.noLamps) { lampPost(ctx, V, 300, true); lampPost(ctx, V, 560, false); }
    }
    (L.marks || []).forEach(k => LMARK[k](ctx, V));
  },

  coast: function (ctx, V) {
    const L = LOOKS[V.chapterId] || {};
    sky(ctx, V, L.sky || ['#3a6a9a', '#5585ac', '#7aa3c0', '#9cbcd0', '#c2d8e0']);
    daySun(ctx, V);
    clouds(ctx, V, 45, Math.floor(V.horizon * 0.2), Math.floor(V.horizon * 0.7), L.cloud || '#e8f0f4', 0.1, 0.8);
    // sea
    band(ctx, 0, V.horizon - 8, V.w, 10, L.seaC || '#3a6a8a');
    band(ctx, 0, V.horizon - 4, V.w, 6, hexLerp(L.seaC || '#3a6a8a', '#ffffff', 0.14));
    for (let i = 0; i < 18; i++) {
      const n1 = V.noise(i * 5.3 + 3);
      const x = Math.floor(n1 * V.w), y = V.horizon - 7 + (i % 3);
      ctx.fillStyle = Math.sin(V.t * 3 + i * 2) > 0 ? (L.foam || '#d8eef4') : (L.seaHi || '#7aa3c0');
      ctx.fillRect(x, y, 3, 1);
    }
    hills(ctx, V, L.hillC || '#3e5a46', 7, 9, 0.3);
    const g = L.ground || ['#5e7a4a', '#527044', '#3e5a36'];
    ground(ctx, V, g[0], g[1], g[2], L.path || '#8a7c60', V.wl - 2);
    grassTufts(ctx, V, 61, L.tuftC || '#4e6a3e', L.tuftC2 || '#6a8a54', V.horizon + 4, V.wl - 10);
    if (L.town) townFar(ctx, V, L.town);
    if (!L.noHouse) house(ctx, V, L.coastX || 420, B[L.coastB] || B.snogbaek);   // the court notice hangs by its door (x 470)
    // gulls
    for (let i = 0; i < 2; i++) {
      const cx = Math.round(90 + i * 150 + Math.sin(V.t * 0.9 + i * 3) * 20 - V.cam * 0.4);
      const cy = Math.round(V.horizon * 0.5 + Math.sin(V.t * 1.3 + i) * 4);
      ctx.fillStyle = '#f4f4f0';
      ctx.fillRect(cx, cy, 2, 1); ctx.fillRect(cx - 2, cy - 1, 2, 1); ctx.fillRect(cx + 2, cy - 1, 2, 1);
    }
    (L.marks || []).forEach(k => LMARK[k](ctx, V));
  },

  // Langø in Lindelse Nor: a bright spring day on the island, the 1911
  // causeway running from the shore across the nor to Langeland.
  lango: function (ctx, V) {
    sky(ctx, V, ['#6e8eac', '#8aa6be', '#a8bed0', '#c6d4dc', '#dfe4e0']);
    daySun(ctx, V, true);
    clouds(ctx, V, 52, Math.floor(V.horizon * 0.15), Math.floor(V.horizon * 0.7), '#f4f6f4', 0.1, 0.75);
    // Langeland's far shore, a kilometre off across the nor: hazy, low and
    // small, so it reads as land in the distance and not as a hedge
    farShore(ctx, V, V.horizon - 1, 0.2, '#a8bed0', 7);
    const seaH = Math.max(10, Math.floor((V.wl - V.horizon) * 0.5)), seaB = V.horizon + seaH;
    ground(ctx, V, '#6a8a52', '#5e7e4a', '#4a6a3c', '#a8987a', V.wl - 2);
    band(ctx, 0, V.horizon - 1, V.w, seaH + 1, '#4a7a96');
    band(ctx, 0, V.horizon - 1, V.w, 2, '#3e6a86');
    band(ctx, 0, V.horizon + 1, V.w, Math.floor(seaH * 0.3), '#6a94ac');   // far water mirrors the sky
    for (let i = 0; i < 44; i++) {
      const n1 = V.noise(i * 5.3 + 8), n2 = V.noise(i * 2.7 + 5), d = n2 * n2;  // more ripples far off
      const p = 0.2 + d * 0.6, x = Math.floor(mod(n1 * V.w * 2 - V.cam * p, V.w + 8)) - 4, y = V.horizon + 1 + Math.floor(d * (seaH - 2));
      ctx.fillStyle = Math.sin(V.t * 2.4 + i * 2) > 0.2 ? '#cfe6ee' : '#5e8ca6';
      ctx.fillRect(x, y, 1 + Math.floor(d * 4), 1);
    }
    // reed and sand at the waterline
    band(ctx, 0, seaB, V.w, 2, '#c8b88a');
    for (let wx = Math.floor(V.cam / 3) * 3; wx < V.cam + V.w; wx += 3) {
      if (V.noise(wx * 0.91) > 0.6) band(ctx, Math.round(wx - V.cam), seaB - 3, 1, 4, V.noise(wx) > 0.5 ? '#8a8a4a' : '#6a7a3e');
    }
    // the causeway (1911): an earth bank faced with stones, its gravel
    // road receding from the island shore (world x ~372) across the nor to
    // the far shore. Drawn far to near, each row with its stone face below
    // it, so the bank stays solid and narrows with distance.
    const rows = seaB + 1 - V.horizon, nx = 372 - V.cam, fxx = nx + 46 + V.cam * 0.08;   // nearly straight away from us: little sideways swing
    for (let y = V.horizon; y <= seaB + 1; y++) {
      const k = (seaB + 1 - y) / rows, k2 = k * k;                   // 0 near, 1 far
      const cx = Math.round(nx + (fxx - nx) * k);
      const w = Math.max(2, Math.round(20 - 18 * k)), face = Math.max(1, Math.round(4 - k * 4));
      const x = cx - (w >> 1);
      if (x > V.w + 20 || x + w < -20) continue;
      band(ctx, x - 1, y + face, w + 3, 1, k > 0.6 ? '#5e8ca6' : '#cfe6ee');   // water lapping at its foot
      band(ctx, x - 1, y + 1, w + 2, face, hexLerp('#6e6e66', '#9aaab4', k)); // stone face
      if (face > 1) for (let sx = x; sx < x + w; sx += 3) band(ctx, sx + ((y >> 1) & 1), y + 1 + ((sx >> 1) & 1), 1, 1, '#8a8a7e');
      band(ctx, x, y, w, 1, hexLerp('#c0ac80', '#b8c4c4', k2));       // the gravel road on top
      if (w > 8 && (y & 1)) band(ctx, cx, y, 1, 1, '#a8946a');        // wheel ruts
    }
    const fx = Math.round(nx);   // where the bank meets the island path
    band(ctx, fx - 10, seaB, 20, V.wl - seaB, '#c0ac80');
    band(ctx, fx - 11, seaB, 2, V.wl - seaB, '#6a6a60'); band(ctx, fx + 9, seaB, 2, V.wl - seaB, '#6a6a60');
    grassTufts(ctx, V, 63, '#4e6a3e', '#7a9a5a', seaB + 3, V.wl - 10);
    house(ctx, V, 500, B.lango);
    // gulls over the nor
    for (let i = 0; i < 3; i++) {
      const cx = Math.round(70 + i * 170 + Math.sin(V.t * 0.8 + i * 3) * 24 - V.cam * 0.4);
      const cy = Math.round(V.horizon * 0.45 + Math.sin(V.t * 1.2 + i) * 5);
      const up = Math.sin(V.t * 6 + i) > 0;
      ctx.fillStyle = '#f8f8f4';
      ctx.fillRect(cx, cy, 2, 1); ctx.fillRect(cx - 2, cy - (up ? 1 : 0), 2, 1); ctx.fillRect(cx + 2, cy - (up ? 1 : 0), 2, 1);
    }
  },

  // Fredmose by Magleby, Sydlangeland, 1870s: a grey windy autumn, two
  // husmand cottages and the church on the rise behind.
  nordenbro: function (ctx, V) {
    sky(ctx, V, ['#46505e', '#5a6474', '#76808c', '#969ca2', '#b4b4ac']);
    clouds(ctx, V, 77, Math.floor(V.horizon * 0.1), Math.floor(V.horizon * 0.75), '#3a4250', 0.35, 0.5);
    hills(ctx, V, '#5a6650', 10, 2, 0.35);
    churchFar(ctx, V, 360, 0.45);
    treeRow(ctx, V, 120, 260, V.horizon - 6, 0.45, '#4a5640', '#3a4634', 3);
    hills(ctx, V, '#4a5640', 4, 6, 0.55);
    ground(ctx, V, '#7a6a4a', '#6a5a3e', '#544630', '#8a7a5a', V.wl - 2);
    // ploughed furrows in the field behind
    furrows(ctx, V, V.horizon + 2, V.wl - 12, '#5a4a32', 12);
    grassTufts(ctx, V, 41, '#5a6a3e', '#7a7a4a', V.wl - 14, V.wl - 4);
    house(ctx, V, 165, B.fredmose);
    house(ctx, V, 470, B.fredmose2);
  },

  // Dalsgård in Rinkenæs, summer 1895: a sunlit brick farm above the fjord.
  dalsgaard: function (ctx, V) {
    sky(ctx, V, ['#5a88bc', '#76a0ca', '#98b8d6', '#bed2de', '#e6e2c8']);
    clouds(ctx, V, 33, Math.floor(V.horizon * 0.15), Math.floor(V.horizon * 0.6), '#fafaf4', 0.12, 0.85);
    const sunX = Math.round(V.w * 0.8 - V.cam * 0.05);
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff4c8';
    disc(ctx, sunX, Math.round(V.horizon * 0.3), 16); ctx.restore();
    ctx.fillStyle = '#fffaf0'; disc(ctx, sunX, Math.round(V.horizon * 0.3), 8);
    // the fjord with the wooded shore beyond
    hills(ctx, V, '#5e7a6a', 8, 5, 0.2);
    band(ctx, 0, V.horizon - 6, V.w, 8, '#4a80a6');
    for (let i = 0; i < 16; i++) {
      const n1 = V.noise(i * 6.1 + 2);
      ctx.fillStyle = Math.sin(V.t * 2.6 + i * 2) > 0.3 ? '#e4f2f6' : '#6a9ab8';
      ctx.fillRect(Math.floor(n1 * V.w), V.horizon - 5 + (i % 4), 3, 1);
    }
    ground(ctx, V, '#a8a858', '#8e9a4c', '#6e7e3c', '#b8a880', V.wl - 2);
    // ripe grain in the field behind the farm
    for (let wx = Math.floor(V.cam * 0.8 / 2) * 2; wx < V.cam * 0.8 + V.w; wx += 2) {
      const x = Math.round(wx - V.cam * 0.8), sw = Math.round(Math.sin(V.t * 1.5 + wx * 0.08));
      band(ctx, x + sw, V.horizon + 2, 1, 6 + (wx % 3), V.noise(wx * 0.3) > 0.5 ? '#d8b860' : '#c8a44a');
    }
    grassTufts(ctx, V, 19, '#6e7e3c', '#b0b060', V.horizon + 12, V.wl - 8);
    house(ctx, V, 230, B.dalsBarn);   // the barn wing
    house(ctx, V, 500, B.dalsHouse);  // the farmhouse
  },

  archive: function (ctx, V) {
    // interior: warm wooden reading room
    band(ctx, 0, 0, V.w, V.wl, '#4a3830');
    // wall panels with a wainscot rail
    for (let x = 0; x < V.w; x += 44) {
      const px = x + (Math.floor(-V.cam * 0.9) % 44 + 44) % 44 - 44;
      band(ctx, px, 8, 40, V.wl - 8, '#563f34');
      band(ctx, px + 2, 12, 36, 1, '#5e463a');           // panel top light
      band(ctx, px + 2, V.wl - 30, 36, 1, '#403028');    // panel shadow
    }
    band(ctx, 0, V.wl - 26, V.w, 2, '#3a2c24');          // wainscot rail
    // high window with daylight and a shaft of light on the floor
    const winX = Math.round(90 - V.cam * 0.8), winY = Math.max(22, V.wl - 136);
    if (winX > -80 && winX < V.w + 80) {
      band(ctx, winX - 3, winY - 3, 52, 40, '#2a201c');
      band(ctx, winX, winY, 46, 34, '#c2d8e0');
      band(ctx, winX, winY, 46, 10, '#d8e8ec');
      band(ctx, winX + 22, winY, 2, 34, '#2a201c');
      band(ctx, winX, winY + 16, 46, 2, '#2a201c');
      // sill and a little plant
      band(ctx, winX - 5, winY + 34, 56, 3, '#3e2e26');
      band(ctx, winX + 36, winY + 28, 3, 6, '#6a4a32');
      band(ctx, winX + 33, winY + 24, 8, 5, '#4e6a42');
      band(ctx, winX + 35, winY + 22, 4, 3, '#5e7a50');
      // shaft of light falling to the floor
      ctx.save(); ctx.globalAlpha = 0.10;
      ctx.fillStyle = '#e8dcb8';
      poly(ctx, [[winX + 4, winY + 36], [winX + 42, winY + 36], [winX + 62, V.wl], [winX - 6, V.wl]]);
      ctx.restore();
    }
    // shelf rows (binders) on back wall — three cases with varied spines
    const shX = Math.round(220 - V.cam);
    if (shX > -180 && shX < V.w + 60) {
      for (let s = 0; s < 3; s++) {
        const sy = V.wl - 96 + s * 30;
        band(ctx, shX - 4, sy - 2, 158, 3, '#3a2c24');
        for (let b = 0; b < 30; b++) {
          const n = V.noise(s * 97 + b * 7.3);
          const bh = 16 + Math.floor(V.noise(s * 31 + b * 13.7) * 5);
          const cols = ['#6a5442', '#5a4a58', '#4a5a50', '#6a5a3e', '#54505e', '#6e4a3c', '#7e5a44', '#46505e'];
          const col = cols[Math.floor(n * cols.length) % cols.length];
          band(ctx, shX + 4 + b * 5, sy - bh, 4, bh, col);
          band(ctx, shX + 4 + b * 5, sy - bh, 4, 1, '#8a745e');       // spine top glint
          if (V.noise(b * 5.1 + s) > 0.8) band(ctx, shX + 5 + b * 5, sy - bh + 3, 1, 3, '#c8b48a'); // label
        }
      }
      band(ctx, shX - 3, V.wl - 2, 156, 2, '#2e241e');
      // tilted ladder against the cases
      const lx = shX + 168;
      if (lx < V.w) {
        for (let i = 0; i < 9; i++) band(ctx, lx - Math.round(i * 0.8), V.wl - 8 - i * 10, 1, 10, '#5e4632');
        for (let i = 0; i < 9; i++) band(ctx, lx + 6 + Math.round(i * 0.8), V.wl - 8 - i * 10, 1, 10, '#54402c');
        for (let i = 1; i < 6; i++) band(ctx, lx - Math.round(i * 0.8) + 1, V.wl - 6 - i * 10, 7, 1, '#6a5038');
      }
    }
    // the reading table with a green banker's lamp and papers
    const tx = Math.round(120 - V.cam * 0.9);
    if (tx > -80 && tx < V.w + 40) {
      const ty = V.wl - 24;
      band(ctx, tx, ty, 74, 4, '#6a4630'); band(ctx, tx, ty, 74, 1, '#7e5a3e');
      band(ctx, tx + 3, ty + 4, 4, 20, '#4e3624'); band(ctx, tx + 67, ty + 4, 4, 20, '#4e3624');
      // open register
      band(ctx, tx + 14, ty - 4, 26, 3, '#f0e8d4'); band(ctx, tx + 14, ty - 4, 13, 3, '#e2d8c0');
      for (let l = 0; l < 3; l++) band(ctx, tx + 16 + l * 5, ty - 3, 4, 1, '#8a7a5a');
      // banker's lamp with a warm pool
      band(ctx, tx + 48, ty - 2, 3, 6, '#3e3e46'); band(ctx, tx + 44, ty - 8, 12, 3, '#2e4a34');
      band(ctx, tx + 46, ty - 6, 8, 2, '#3e5a40');
      glow(ctx, tx + 50, ty - 6, 26, '#f2c86a', 0.20);
      ctx.save(); ctx.globalAlpha = 0.85;
      band(ctx, tx + 49, ty - 6, 2, 2, '#f8e2a0');
      ctx.restore();
      // loose papers
      band(ctx, tx + 54, ty - 3, 12, 2, '#e8e0cc'); band(ctx, tx + 58, ty - 5, 10, 2, '#d8d0bc');
    }
    // the card cabinet with brass knobs
    const cx2 = Math.round(430 - V.cam * 0.9);
    if (cx2 > -70 && cx2 < V.w + 40) {
      const cy = V.wl - 6;
      band(ctx, cx2, cy - 30, 40, 30, '#5a4436'); band(ctx, cx2, cy - 30, 40, 2, '#6e5644');
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
        band(ctx, cx2 + 3 + c * 12, cy - 27 + r * 7, 10, 6, '#6a5442');
        band(ctx, cx2 + 7 + c * 12, cy - 25 + r * 7, 2, 2, '#c9a227');
      }
    }
    // wall clock and a framed portrait
    const wx2 = Math.round(360 - V.cam * 0.9);
    if (wx2 > -30 && wx2 < V.w + 20) {
      band(ctx, wx2 - 7, 26, 14, 20, '#3a2c24');
      band(ctx, wx2 - 5, 28, 10, 14, '#e8e0cc');
      band(ctx, wx2 - 1, 34, 1, 5, '#2a201c'); band(ctx, wx2, 34, 3, 1, '#2a201c');
    }
    // dust motes drifting in the window light
    for (let i = 0; i < 8; i++) {
      const mx = Math.round(96 + Math.sin(V.t * 0.35 + i * 2.3) * 26 - V.cam * 0.8);
      const my = Math.round(winY + 40 + (i * 13 + V.t * 3.5) % (V.wl - winY - 44));
      if (mx > 0 && mx < V.w) band(ctx, mx, my, 1, 1, '#d8ccb0');
    }
    // floor
    band(ctx, 0, V.wl, V.w, V.h - V.wl, '#3a2c24');
    for (let i = 0; i < V.w * 0.6; i++) {
      const n1 = V.noise(i * 4.3 + 77), n2 = V.noise(i * 8.9 + 31);
      ctx.fillStyle = n1 > 0.6 ? '#463628' : '#332720';
      ctx.fillRect(Math.floor(n1 * V.w), V.wl + Math.floor(n2 * (V.h - V.wl)), 1, 1);
    }
    band(ctx, 0, V.wl - 2, V.w, 3, '#5e4636');
  }
};
