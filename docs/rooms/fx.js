/* SPOR rooms — foreground effects drawn over the characters, and the title
   screen painting. */

import { B } from './buildings.js';
import { inRoom } from './cutaways.js';
import { house } from './housekit.js';
import { LOOKS } from './looks.js';
import { band, disc, mod } from './pixels.js';
import { ground, hills, sky, stars } from './scenery.js';

/* ---------- foreground effects, drawn over the characters ---------- */
export const FX = {
  street(ctx, V) {  // falling snow — chapters with a LOOKS entry opt in via weather:'snow'
    const L = LOOKS[V.chapterId];
    if (L && L.weather !== 'snow') return;
    ctx.fillStyle = '#f0f0f8';
    const W = V.w + 40;
    for (let i = 0; i < 48; i++) {
      const depth = 0.7 + (i % 3) * 0.15;
      const x = mod(V.noise(i * 3.7) * W + Math.sin(V.t * 0.8 + i) * 6 - V.cam * depth, W) - 20;
      const y = mod(V.noise(i * 9.1) * V.h + V.t * (9 + (i % 3) * 4), V.h);
      ctx.fillRect(Math.round(x), Math.round(y), i % 5 === 0 ? 2 : 1, 1);
    }
  },
  barn(ctx, V) { inRoom(ctx, V, (RV) => motes(ctx, RV, '#f2d68a', 16)); },
  archive(ctx, V) { motes(ctx, V, '#e8e0c8', 12); }
};
function motes(ctx, V, color, n) {
  ctx.save(); ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(V.t * 1.5 + i * 2.1));
    const x = mod(V.noise(i * 5.3 + 1) * V.w + Math.sin(V.t * 0.3 + i) * 8 - V.cam * 0.2, V.w);
    const y = 8 + mod(V.noise(i * 2.9 + 4) * (V.wl - 12) - V.t * 2, V.wl - 12);
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  ctx.restore();
}

export function paintTitle(ctx, V) {
  sky(ctx, V, ['#0e0c20', '#1c1630', '#33204a', '#5a2e50', '#8a4250', '#c26a4a']);
  stars(ctx, V, 70, 5, Math.floor(V.horizon), '#e8e0d0', false);
  const sunX = Math.round(V.w * 0.62), sunY = V.horizon - 6;
  ctx.fillStyle = '#ffdf8a';
  disc(ctx, sunX, sunY, 14);
  ctx.save(); ctx.globalAlpha = 0.22;
  disc(ctx, sunX, sunY, 24);
  ctx.restore();
  hills(ctx, V, '#2e1c34', 14, 3, 0.12);
  hills(ctx, V, '#241528', 8, 8, 0.2);
  ground(ctx, V, '#5c422c', '#4a3424', '#3a2818', '#6a5138', V.wl - 2);
  const savedCam = V.cam; V.cam = Math.round(savedCam * 0.65 + 40);
  house(ctx, V, 430, B.nybolBarn);
  house(ctx, V, 300, B.nybolHouse);
  V.cam = savedCam;
  // fence silhouette foreground
  for (let x = 0; x < V.w; x += 26) band(ctx, x, V.wl - 18, 2, 18, '#17101c');
  band(ctx, 0, V.wl - 15, V.w, 2, '#17101c');
  band(ctx, 0, V.wl - 8, V.w, 2, '#17101c');
}
