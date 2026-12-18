/* SPOR rooms — pixel primitives: flat bands, colour blends and pixel-exact
   discs and polygons. Everything is drawn as whole 1x1 logical pixels. */

export function band(ctx, x0, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x0, y, w, h); }

export function hexLerp(a, b, t) {
  const r = Math.round(parseInt(a.slice(1, 3), 16) + (parseInt(b.slice(1, 3), 16) - parseInt(a.slice(1, 3), 16)) * t);
  const g = Math.round(parseInt(a.slice(3, 5), 16) + (parseInt(b.slice(3, 5), 16) - parseInt(a.slice(3, 5), 16)) * t);
  const b2 = Math.round(parseInt(a.slice(5, 7), 16) + (parseInt(b.slice(5, 7), 16) - parseInt(a.slice(5, 7), 16)) * t);
  return '#' + [r, g, b2].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}

/* ---------- pixel-exact shapes ----------
   Canvas paths smooth their edges, which leaves in-between colours that no
   palette has. These fill whole pixels only. */
// A filled disc (top: only the upper half, for domes and arches).
export function disc(ctx, x, y, r, top) {
  const cx = Math.round(x), cy = Math.round(y), R = Math.max(0, Math.round(r));
  for (let dy = -R; dy <= (top ? 0 : R); dy++) {
    const h = Math.floor(Math.sqrt(R * R - dy * dy) + 0.5);
    ctx.fillRect(cx - h, cy + dy, h * 2 + 1, 1);
  }
}
// A filled polygon, scanline by scanline at pixel centres.
function polyRows(pts, each) {
  let y0 = 1e9, y1 = -1e9;
  for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
    const yc = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= yc) !== (b[1] <= yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
      if (x1 > x0) each(x0, y, x1 - x0);
    }
  }
}
export function poly(ctx, pts) { polyRows(pts, (x, y, w) => ctx.fillRect(x, y, w, 1)); }
// Clip to a polygon made of whole-pixel rows (caller saves and restores).
export function clipPoly(ctx, pts) { ctx.beginPath(); polyRows(pts, (x, y, w) => ctx.rect(x, y, w, 1)); ctx.clip(); }

export function X(V, wx) { return Math.round(wx - V.cam); }
export function inView(V, x, w) { return x + w > -4 && x < V.w + 4; }
export function mod(a, m) { return ((a % m) + m) % m; }
