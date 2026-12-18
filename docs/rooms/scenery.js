/* SPOR rooms — shared scenery painters: sky, stars, clouds, hills, ground,
   grass, and the tiny pixel font for painted signs. */

import { band, hexLerp, poly } from './pixels.js';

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

export function ground(ctx, V, top, base, dark, pathColor, pathY) {
  band(ctx, 0, V.horizon, V.w, V.wl - V.horizon, base);
  // texture noise
  for (let i = 0; i < V.w * 1.4; i++) {
    const n1 = V.noise(i * 3.3 + 7), n2 = V.noise(i * 9.1 + 3);
    const x = Math.floor(n1 * V.w), y = V.horizon + Math.floor(n2 * (V.wl - V.horizon));
    ctx.fillStyle = n1 > 0.5 ? dark : top;
    ctx.fillRect(x, y, 1, 1);
  }
  if (pathColor) {
    band(ctx, 0, pathY, V.w, 9, pathColor);
    // foreground edge below the path, down to the bottom of the screen
    band(ctx, 0, pathY + 9, V.w, Math.max(0, V.h - (pathY + 9)), dark);
    for (let i = 0; i < V.w * 0.5; i++) {
      const n1 = V.noise(i * 5.7 + 13), n2 = V.noise(i * 3.1 + 29);
      ctx.fillStyle = top;
      ctx.fillRect(Math.floor(n1 * V.w), pathY + 10 + Math.floor(n2 * Math.max(1, V.h - pathY - 11)), 1, 1);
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
