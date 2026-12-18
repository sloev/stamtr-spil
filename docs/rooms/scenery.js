/* SPOR rooms — shared scenery painters: sky, stars, clouds, hills, ground,
   grass, and the tiny pixel font for painted signs. */

import { band, hexLerp, mod, poly } from './pixels.js';

export function sky(ctx, V, colors) {
  const bot = V.horizon + 4;
  const steps = Math.max(colors.length, Math.min(90, Math.floor(bot / 8)));
  const seg = (colors.length - 1) / steps;
  const bh = bot / steps;
  for (let i = 0; i < steps; i++) {
    const t = i * seg, k = Math.min(colors.length - 2, Math.floor(t));
    band(ctx, 0, Math.floor(i * bh), V.w, Math.ceil(bh) + 1, hexLerp(colors[k], colors[k + 1], t - k));
  }
}

export function stars(ctx, V, count, seed, maxY, color, dim) {
  for (let i = 0; i < count; i++) {
    const n1 = V.noise(seed + i * 3.1), n2 = V.noise(seed + i * 7.7);
    const x = Math.floor(n1 * V.w), y = Math.floor(n2 * maxY);
    const tw = (Math.sin(V.t * 2 + i * 1.7) + 1) / 2;
    ctx.fillStyle = dim && tw < 0.5 ? color : '#fff6dc';
    ctx.fillRect(x, y, 1, 1);
  }
}

export function clouds(ctx, V, seed, y0, y1, color, speed, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  for (let i = 0; i < 6; i++) {
    const n1 = V.noise(seed + i * 5.3), n2 = V.noise(seed + i * 2.9);
    const cx = Math.floor(((n1 * (V.w + 120)) - V.cam * speed - V.t * 3) % (V.w + 120)) - 60;
    const cy = Math.floor(y0 + n2 * (y1 - y0));
    const cw = 26 + Math.floor(V.noise(seed + i * 11.1) * 30);
    for (let r = 0; r < 4; r++) {
      ctx.fillRect(cx + (r % 2) * 4, cy + r * 2, cw - (r % 2) * 8, 2);
      ctx.fillRect(cx + 6, cy - 1 + r, 10, 2);
    }
  }
  ctx.restore();
}

export function hills(ctx, V, color, height, seed, parallax) {
  const off = -V.cam * parallax;
  ctx.fillStyle = color;
  const pts = [[0, V.h]];
  for (let x = 0; x <= V.w + 3; x += 4) {
    const wx = x - off;
    pts.push([x, V.horizon - height - Math.round(Math.sin(wx * 0.021 + seed) * 7 + Math.sin(wx * 0.043 + seed * 2) * 4)]);
  }
  pts.push([V.w + 4, V.h]);
  poly(ctx, pts);
}

// The ground plane between the horizon and the path, drawn in perspective:
// bands that get taller toward the viewer, the far ground hazed toward the
// sky, and texture marks in world space that grow, spread out and move
// faster (parallax) the nearer they are.
export function ground(ctx, V, top, base, dark, pathColor, pathY) {
  const y0 = V.horizon, y1 = V.wl, H = Math.max(1, y1 - y0), haze = hexLerp(top, '#d8dcd4', 0.45);
  band(ctx, 0, y0, V.w, H, base);
  for (let y = y0, k = 0; y < y1; k++) {
    const d = (y - y0) / H, bh = Math.max(1, Math.round(1 + d * d * 7));
    const c = hexLerp(hexLerp(haze, base, Math.min(1, d * 1.6)), k & 1 ? dark : top, 0.12 + d * 0.1);
    band(ctx, 0, y, V.w, Math.min(bh, y1 - y), c);
    // marks: clods, tufts and stones, nearer ones bigger and further apart
    const sp = Math.round(7 + d * 26), mw = 1 + Math.floor(d * 2.5), p = 0.25 + 0.75 * d, off = V.cam * p;
    const mDark = hexLerp(c, dark, 0.35 + 0.65 * d), mTop = hexLerp(c, top, 0.35 + 0.65 * d);   // far marks fade into the haze
    for (let i = Math.floor(off / sp) - 1; i < (off + V.w) / sp + 1; i++) {
      const n = V.noise(i * 7.13 + k * 3.71);
      if (V.noise(i * 2.31 + k * 5.3) > 0.45 + d * 0.55) continue;   // sparser far away
      const x = Math.round(i * sp + n * sp - off), yy = y + Math.floor(V.noise(i * 1.7 + k) * bh);
      ctx.fillStyle = n > 0.5 ? mDark : mTop;
      ctx.fillRect(x, yy, n > 0.8 ? mw + 1 : mw, 1);
    }
    y += bh;
  }
  if (pathColor) {
    band(ctx, 0, pathY, V.w, 9, pathColor);
    // foreground edge below the path, down to the bottom of the screen
    band(ctx, 0, pathY + 9, V.w, Math.max(0, V.h - (pathY + 9)), dark);
    for (let i = 0; i < V.w * 0.5; i++) {
      const n1 = V.noise(i * 5.7 + 13), n2 = V.noise(i * 3.1 + 29);
      ctx.fillStyle = top;
      ctx.fillRect(Math.floor(mod(n1 * V.w * 3 - V.cam, V.w)), pathY + 10 + Math.floor(n2 * Math.max(1, V.h - pathY - 11)), 1, 1);
    }
  }
}
// A town seen across the square: a hazy row of roofs, gables, chimneys and
// a spire on the horizon, moving slowly (it is far away); the depth cue a
// town street needs instead of an empty plain.
export function townFar(ctx, V, T) {
  const c = T.c || '#7a8088', d = T.d || hexLerp(c, '#000000', 0.15), lit = T.lit, p = 0.3, off = V.cam * p;
  const base = V.horizon + 3;
  for (let i = Math.floor(off / 14) - 1; i < (off + V.w) / 14 + 1; i++) {
    const n = V.noise(i * 4.37 + 11), x = Math.round(i * 14 - off + V.noise(i * 3.3) * 5), w = 8 + Math.floor(n * 10), h = 4 + Math.floor(V.noise(i * 2.9) * 8);
    band(ctx, x, base - h, w, h, c);
    const hw = w >> 1, roofC = n > 0.5 ? d : c;
    if (n > 0.35) for (let r = 0; r < hw; r++) band(ctx, x + hw - r - 1, base - h - hw + r, (r + 1) * 2, 1, roofC);   // gable end
    else band(ctx, x - 1, base - h - 3, w + 2, 3, roofC);                                                              // long roof, eaves on
    if (n > 0.6) band(ctx, x + 2, base - h - 5, 2, 4, d);   // chimney
    if (lit && V.noise(i * 7.7) > 0.55) band(ctx, x + 3, base - h + 2, 1, 1, '#f2c86a');
    if (V.noise(i * 9.1 + 3) > 0.94) {   // a church spire now and then
      band(ctx, x + 4, base - h - 12, 3, 12, d); for (let r = 0; r < 6; r++) band(ctx, x + 5, base - h - 18 + r, 1, 1, d);
    }
  }
  band(ctx, 0, base, V.w, 1, d);
}
// Ploughed furrows running away from the viewer: lines from the near
// edge to a vanishing point on the horizon, darker and wider up close.
export function furrows(ctx, V, yTop, yBot, c, gap) {
  const vx = Math.round(V.w * 0.5 - V.cam * 0.25), H = yBot - yTop, g = gap || 14;
  const x0 = Math.floor((V.cam - V.w) / g) * g;
  for (let wx = x0; wx < V.cam + V.w * 2; wx += g) {
    const bx = wx - V.cam, idx = Math.round(wx / g);
    for (let y = yTop; y < yBot; y++) {
      const t = (y - yTop) / H, x = Math.round(vx + (bx - vx) * t);
      if ((t < 0.35 && (idx & 1)) || (t < 0.15 && (idx & 3))) continue;   // far off the furrows merge
      if (x < -2 || x > V.w + 2) continue;
      band(ctx, x, y, t > 0.6 ? 2 : 1, 1, c);
    }
  }
}

export function grassTufts(ctx, V, seed, color1, color2, yTop, yBot) {
  for (let i = 0; i < Math.floor(V.w / 9); i++) {
    const n1 = V.noise(seed + i * 4.7), n2 = V.noise(seed + i * 8.3);
    const x = Math.floor(n1 * V.w), y = yTop + Math.floor(n2 * (yBot - yTop));
    ctx.fillStyle = n2 > 0.5 ? color1 : color2;
    ctx.fillRect(x, y, 1, 2); ctx.fillRect(x + 1, y - 1, 1, 3);
  }
}

/* ---------- tiny pixel font for painted signs (5 px tall) ---------- */
// Text on the low-res canvas must be pixels, not a smoothed system font.
const GLYPHS = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['.##', '#..', '#..', '#..', '.##'], D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'], J: ['..#', '..#', '..#', '#.#', '.#.'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'], S: ['.##', '#..', '.#.', '..#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'], U: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  V: ['#.#', '#.#', '#.#', '.#.', '.#.'], Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  'Æ': ['.####', '#.#..', '####.', '#.#..', '#.###'], 'Ø': ['.###', '#..#', '#.##', '##.#', '###.'],
  'Å': ['.#.', '...', '.#.', '#.#', '###'], ' ': ['..', '..', '..', '..', '..'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Q: ['.#.', '#.#', '#.#', '##.', '.##'], Z: ['###', '..#', '.#.', '#..', '###'],
  '.': ['.', '.', '.', '.', '#'], '-': ['..', '..', '##', '..', '..']
};
export function pixelTextWidth(str) {
  let w = 0;
  for (const ch of String(str).toUpperCase()) w += (GLYPHS[ch] || GLYPHS[' '])[0].length + 1;
  return Math.max(0, w - 1);
}
export function pixelText(ctx, str, x, y, color) {
  ctx.fillStyle = color;
  for (const ch of String(str).toUpperCase()) {
    const g = GLYPHS[ch] || GLYPHS[' '];
    for (let r = 0; r < g.length; r++) for (let c = 0; c < g[r].length; c++) if (g[r][c] === '#') ctx.fillRect(x + c, y + r, 1, 1);
    x += g[0].length + 1;
  }
}
