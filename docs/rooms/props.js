/* SPOR rooms — prop painters placed by chapters ("props": [{type, x}]). */

import { band, disc } from './pixels.js';
import { pixelText, pixelTextWidth } from './scenery.js';

/* ---------- prop painters ---------- */

export const PROPS = {
  sign(ctx, V, x, text) {
    const px = Math.round(x - V.cam), wl = V.wl;
    const bw = Math.max(20, pixelTextWidth(text || '') + 8), bx = px - (bw >> 1);
    if (bx > V.w + 10 || bx + bw < -10) return;
    band(ctx, px - 1, wl - 22, 3, 22, '#4a3a2a');
    band(ctx, bx, wl - 32, bw, 11, '#7a5a3a');
    band(ctx, bx + 1, wl - 31, bw - 2, 9, '#9a7a50');
    if (text) pixelText(ctx, text, bx + 4, wl - 29, '#2a1e12');
  },
  fence(ctx, V, x) {
    const px = Math.round(x - V.cam), wl = V.wl;
    for (let i = 0; i < 5; i++) {
      const fx = px + i * 10;
      if (fx < -10 || fx > V.w + 10) continue;
      band(ctx, fx, wl - 16, 2, 16, '#5a4632');
      band(ctx, fx, wl - 16, 1, 16, '#6a5640');
    }
    band(ctx, px - 2, wl - 13, 52, 2, '#6a5640');
    band(ctx, px - 2, wl - 7, 52, 2, '#6a5640');
  },
  well(ctx, V, x) {
    const px = Math.round(x - V.cam), wl = V.wl;
    if (px < -30 || px > V.w + 30) return;
    band(ctx, px - 8, wl - 14, 16, 14, '#6a6258');
    band(ctx, px - 8, wl - 14, 16, 3, '#7a7268');
    band(ctx, px - 6, wl - 12, 12, 10, '#4a443c');
    band(ctx, px - 12, wl - 30, 2, 18, '#4a3a2a');
    band(ctx, px + 10, wl - 30, 2, 18, '#4a3a2a');
    band(ctx, px - 14, wl - 34, 28, 3, '#6a523a');
    band(ctx, px - 13, wl - 31, 26, 3, '#8a6a4a');
    band(ctx, px - 1, wl - 28, 2, 8, '#3a322a');
    band(ctx, px - 3, wl - 20, 6, 5, '#5a4632');
  },
  cart(ctx, V, x) {
    const px = Math.round(x - V.cam), wl = V.wl;
    if (px < -40 || px > V.w + 40) return;
    band(ctx, px - 18, wl - 14, 36, 5, '#6a4c34');
    band(ctx, px - 16, wl - 12, 32, 3, '#8a6a48');
    band(ctx, px - 19, wl - 10, 38, 2, '#4a3a28');
    band(ctx, px - 14, wl - 8, 2, 8, '#4a3a28');
    band(ctx, px + 12, wl - 8, 2, 8, '#4a3a28');
    ctx.fillStyle = '#3a3226';
    disc(ctx, px - 10, wl - 4, 5);
    ctx.fillStyle = '#5a4a34';
    disc(ctx, px - 10, wl - 4, 2);
    ctx.fillStyle = '#3a3226';
    disc(ctx, px + 11, wl - 4, 5);
    ctx.fillStyle = '#5a4a34';
    disc(ctx, px + 11, wl - 4, 2);
  },
  table(ctx, V, x) {
    const px = Math.round(x - V.cam), wl = V.wl;
    if (px < -30 || px > V.w + 30) return;
    band(ctx, px - 12, wl - 14, 24, 3, '#7a5a3a');
    band(ctx, px - 11, wl - 11, 2, 11, '#5a4030');
    band(ctx, px + 9, wl - 11, 2, 11, '#5a4030');
    // papers
    band(ctx, px - 8, wl - 16, 9, 3, '#e8e0cc');
    band(ctx, px - 7, wl - 15, 7, 1, '#8a7a5a');
    if (V.hide && V.hide.lastSheet) return;   // the wind took it
    band(ctx, px + 1, wl - 16, 8, 3, '#ded4bc');
    band(ctx, px + 2, wl - 15, 6, 1, '#8a7a5a');
  },
  crate(ctx, V, x) {
    const px = Math.round(x - V.cam), wl = V.wl;
    band(ctx, px - 6, wl - 12, 12, 12, '#7a5a3a');
    band(ctx, px - 5, wl - 11, 10, 10, '#8a6a48');
    band(ctx, px - 6, wl - 12, 12, 2, '#5a4030');
    band(ctx, px - 1, wl - 10, 2, 8, '#5a4030');
  },
  boat(ctx, V, x) {
    const px = Math.round(x - V.cam), wl = V.wl;
    if (px < -40 || px > V.w + 40) return;
    band(ctx, px - 16, wl - 10, 32, 5, '#5a4030');
    band(ctx, px - 14, wl - 12, 28, 2, '#7a5a3a');
    band(ctx, px - 12, wl - 11, 24, 2, '#3a2e22');
    band(ctx, px + 14, wl - 14, 6, 5, '#5a4030');
    band(ctx, px - 18, wl - 8, 4, 3, '#5a4030');
  },
  net(ctx, V, x) {
    const px = Math.round(x - V.cam), wl = V.wl;
    band(ctx, px - 10, wl - 28, 2, 28, '#4a3a2a');
    band(ctx, px + 10, wl - 28, 2, 28, '#4a3a2a');
    band(ctx, px - 11, wl - 28, 22, 2, '#6a523a');
    ctx.save(); ctx.globalAlpha = 0.75; ctx.fillStyle = '#c8b890';
    for (let r = 0; r < 7; r++) for (let c = 0; c < 10; c++) {
      if ((r + c) % 2 === 0) ctx.fillRect(px - 8 + c * 2, wl - 26 + r * 3, 1, 2);
    }
    ctx.restore();
  },
  lampdesk(ctx, V, x) { /* archive reading lamp */
    const px = Math.round(x - V.cam), wl = V.wl;
    band(ctx, px - 5, wl - 12, 10, 2, '#4a3a2c');
    band(ctx, px - 4, wl - 10, 2, 10, '#4a3a2c');
    band(ctx, px + 2, wl - 10, 2, 10, '#4a3a2c');
    band(ctx, px - 4, wl - 20, 8, 8, '#2e5a3c');
    band(ctx, px - 3, wl - 19, 6, 6, '#3e7a52');
    ctx.save(); ctx.globalAlpha = 0.16 + 0.02 * Math.sin(V.t * 2.2);
    ctx.fillStyle = '#8ae0a8';
    disc(ctx, px, wl - 12, 13);
    ctx.restore();
  },
  drawers(ctx, V, x) {
    const px = Math.round(x - V.cam), wl = V.wl;
    if (px < -40 || px > V.w + 40) return;
    band(ctx, px - 14, wl - 40, 28, 40, '#4a3a30');
    for (let r = 0; r < 5; r++) {
      band(ctx, px - 12, wl - 38 + r * 8, 24, 6, '#5a483a');
      band(ctx, px - 12, wl - 38 + r * 8, 24, 1, '#6a584a');
      band(ctx, px - 2, wl - 35 + r * 8, 4, 2, '#c8b070');
    }
  },
  stones(ctx, V, x) {  // two granite memorial stones side by side
    const px = Math.round(x - V.cam), wl = V.wl;
    if (px < -30 || px > V.w + 30) return;
    [[-12, 18, 11], [3, 15, 10]].forEach(([ox, h, w], i) => {
      const sx = px + ox;
      band(ctx, sx + 1, wl - h, w - 2, 1, '#8a8a90');
      band(ctx, sx, wl - h + 1, w, h - 1, '#7a7a82');
      band(ctx, sx, wl - h + 1, 2, h - 1, '#9a9aa2');
      band(ctx, sx + w - 2, wl - h + 2, 2, h - 2, '#5e5e66');
      for (let k = 0; k < 6; k++) band(ctx, sx + 2 + Math.floor(V.noise(k * 3.3 + i * 11) * (w - 4)), wl - h + 2 + Math.floor(V.noise(k * 5.9 + i) * (h - 4)), 1, 1, '#6a6a72');
      for (let r = 0; r < 3; r++) band(ctx, sx + 3, wl - h + 4 + r * 3, w - 6, 1, '#4a4a52');  // carved lines
    });
    band(ctx, px - 14, wl - 2, 30, 2, '#4a6a3a');
  },
  tree(ctx, V, x) {  // a big old tree (lime/ash) by the farm
    const px = Math.round(x - V.cam), wl = V.wl;
    if (px < -40 || px > V.w + 40) return;
    band(ctx, px - 2, wl - 40, 5, 40, '#4a3a2a'); band(ctx, px - 2, wl - 40, 1, 40, '#5e4a36');
    band(ctx, px - 5, wl - 3, 11, 3, '#4a3a2a');
    band(ctx, px + 2, wl - 34, 8, 2, '#4a3a2a'); band(ctx, px - 8, wl - 30, 7, 2, '#4a3a2a');
    const sway = Math.round(Math.sin(V.t * 0.8 + x) * 1);
    [[0, -52, 14, '#3e5a36'], [-10, -44, 10, '#3e5a36'], [11, -44, 10, '#3e5a36'], [-4, -56, 9, '#5e7a4a'], [6, -48, 8, '#5e7a4a']].forEach(([ox, oy, r, c]) => {
      ctx.fillStyle = c; disc(ctx, px + ox + sway, wl + oy, r);
    });
    for (let k = 0; k < 10; k++) band(ctx, px - 14 + Math.floor(V.noise(k * 4.1 + x) * 28) + sway, wl - 64 + Math.floor(V.noise(k * 2.3 + x) * 22), 2, 1, '#7a9a5a');
  },
  papers(ctx, V, x) {
    const px = Math.round(x - V.cam), wl = V.wl;
    band(ctx, px - 7, wl - 4, 14, 4, '#e8e0cc');
    band(ctx, px - 6, wl - 3, 12, 1, '#8a7a5a');
    band(ctx, px - 5, wl - 5, 10, 1, '#ded4bc');
  },
  bush(ctx, V, x, c1, c2) {
    const px = Math.round(x - V.cam), wl = V.wl;
    c1 = c1 || '#3e5a36'; c2 = c2 || '#5e7a4a';
    ctx.fillStyle = c1;
    disc(ctx, px, wl - 4, 7, true);
    ctx.fillStyle = c2;
    ctx.fillRect(px - 4, wl - 8, 3, 3); ctx.fillRect(px + 2, wl - 6, 2, 2);
  }
};
