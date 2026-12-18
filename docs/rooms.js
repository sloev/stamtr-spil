/* SPOR rooms — procedural pixel-art painters. Everything is drawn as 1x1 logical
   pixels (rect) on the low-res canvas, so the output is genuine pixel art.
   Each painter gets V = {w,h,wl,horizon,cam,t,noise} and paints the visible strip. */
(function () {
  'use strict';

  function band(ctx, x0, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x0, y, w, h); }

  function hexLerp(a, b, t) {
    const r = Math.round(parseInt(a.slice(1, 3), 16) + (parseInt(b.slice(1, 3), 16) - parseInt(a.slice(1, 3), 16)) * t);
    const g = Math.round(parseInt(a.slice(3, 5), 16) + (parseInt(b.slice(3, 5), 16) - parseInt(a.slice(3, 5), 16)) * t);
    const b2 = Math.round(parseInt(a.slice(5, 7), 16) + (parseInt(b.slice(5, 7), 16) - parseInt(a.slice(5, 7), 16)) * t);
    return '#' + [r, g, b2].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
  }

  /* ---------- pixel-exact shapes ----------
     Canvas paths smooth their edges, which leaves in-between colours that no
     palette has. These fill whole pixels only. */
  // A filled disc (top: only the upper half, for domes and arches).
  function disc(ctx, x, y, r, top) {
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
  function poly(ctx, pts) { polyRows(pts, (x, y, w) => ctx.fillRect(x, y, w, 1)); }
  // Clip to a polygon made of whole-pixel rows (caller saves and restores).
  function clipPoly(ctx, pts) { ctx.beginPath(); polyRows(pts, (x, y, w) => ctx.rect(x, y, w, 1)); ctx.clip(); }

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
  const LIGHT_STEP = 0.2;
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
  function lightOf(V) {
    if (!V.chapterId) return null;   // the title screen keeps its own look
    const L = LOOKS[V.chapterId] || {}, room = V.roomId || 'farm';
    if (L.light === false || !ROOM_LIGHT[room]) return null;   // indoors the sky's light doesn't reach
    let S = L.light || (L.day ? (room === 'dalsgaard' ? 'dayR' : 'day') : L.night ? 'moon' : ROOM_LIGHT[room]);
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
  // Ramp step of a surface with normal (nx, ny, nz): 0..5, 3 for a wall
  // facing us in the default light. Used to pick how far a face moves.
  function lightStep(LT, nx, ny, nz) {
    const d = Math.max(0, nx * LT.v[0] + ny * LT.v[1] + nz * LT.v[2]);
    return Math.max(0, Math.min(5, Math.round((0.25 + 0.75 * d) * 5)));
  }
  // Record a horizontal run of pixels to move `amt` steps along their ramps
  // (negative = into shadow, positive = into light).
  function lightSpan(V, y, x0, x1, amt) {
    const LT = V.lit;
    if (LT && amt && x1 > x0) LT.ops.push(y | 0, Math.round(x0), Math.round(x1), amt);
  }
  // A shadow that lands on the roof: only where there is roof at that row.
  function roofSpan(V, y, x0, x1, amt) {
    const F = V.lit && V.lit.roof;
    if (!F || y < F.yTop || y >= F.yTop + F.RH) return;
    const half = roofHalf(F.shape, y - F.yTop, F.RH, F.full);
    lightSpan(V, y, Math.max(x0, F.cx - half + 1), Math.min(x1, F.cx + half - 1), amt);
  }
  function lightRect(V, x, y, w, h, amt) { for (let r = 0; r < h; r++) lightSpan(V, y + r, x, x + w, amt); }
  function lightPass(ctx, V) {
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
  function sky(ctx, V, colors) {
    const bot = V.horizon + 4;
    const steps = Math.max(colors.length, Math.min(90, Math.floor(bot / 8)));
    const seg = (colors.length - 1) / steps;
    const bh = bot / steps;
    for (let i = 0; i < steps; i++) {
      const t = i * seg, k = Math.min(colors.length - 2, Math.floor(t));
      band(ctx, 0, Math.floor(i * bh), V.w, Math.ceil(bh) + 1, hexLerp(colors[k], colors[k + 1], t - k));
    }
  }

  function stars(ctx, V, count, seed, maxY, color, dim) {
    for (let i = 0; i < count; i++) {
      const n1 = V.noise(seed + i * 3.1), n2 = V.noise(seed + i * 7.7);
      const x = Math.floor(n1 * V.w), y = Math.floor(n2 * maxY);
      const tw = (Math.sin(V.t * 2 + i * 1.7) + 1) / 2;
      ctx.fillStyle = dim && tw < 0.5 ? color : '#fff6dc';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function clouds(ctx, V, seed, y0, y1, color, speed, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
    for (let i = 0; i < 6; i++) {
      const n1 = V.noise(seed + i * 5.3), n2 = V.noise(seed + i * 2.9);
      const cx = Math.floor(((n1 * (V.w + 120)) - V.cam * speed - V.t * 3) % (V.w + 120)) - 60;
      const cy = Math.floor(y0 + n2 * (y1 - y0));
      const cw = 26 + Math.floor(V.noise(seed + i * 11.1) * 30);
      for (let r = 0; r < 4; r++) {
        const rr = [10, 14, 12, 7][r];
        ctx.fillRect(cx + (r % 2) * 4, cy + r * 2, cw - (r % 2) * 8, 2);
        ctx.fillRect(cx + 6, cy - 1 + r, 10, 2);
      }
    }
    ctx.restore();
  }

  function hills(ctx, V, color, height, seed, parallax) {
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
  function ground(ctx, V, top, base, dark, pathColor, pathY) {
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
  function townFar(ctx, V, T) {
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
  function furrows(ctx, V, yTop, yBot, c, gap) {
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

  function grassTufts(ctx, V, seed, color1, color2, yTop, yBot) {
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
  function pixelTextWidth(str) {
    let w = 0;
    for (const ch of String(str).toUpperCase()) w += (GLYPHS[ch] || GLYPHS[' '])[0].length + 1;
    return Math.max(0, w - 1);
  }
  function pixelText(ctx, str, x, y, color) {
    ctx.fillStyle = color;
    for (const ch of String(str).toUpperCase()) {
      const g = GLYPHS[ch] || GLYPHS[' '];
      for (let r = 0; r < g.length; r++) for (let c = 0; c < g[r].length; c++) if (g[r][c] === '#') ctx.fillRect(x + c, y + r, 1, 1);
      x += g[0].length + 1;
    }
  }

  /* ---------- buildings / big structures ---------- */

  function lampPost(ctx, V, wx, lit) {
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
  function roofHalf(shape, r, RH, full) {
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
  function roofRow(ctx, V, R, x0, y, w, r, RH, seed) {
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
  function paintWall(ctx, V, x, y, w, h, Wl, seed) {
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
  function plinth(ctx, V, x, wl, w, B, seed) {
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
  function houseWindow(ctx, V, x, y, w, h, o) {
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
  function houseDoor(ctx, V, cx, base, o) {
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
  function houseChimney(ctx, V, x, base, h, o, lit, seed) {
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
  function grown(P) {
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
  function house(ctx, V, wx, P0) {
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
  function rainBarrel(ctx, x, wl) {
    band(ctx, x, wl - 10, 8, 10, '#5a4030'); band(ctx, x, wl - 9, 8, 1, '#2a2420'); band(ctx, x, wl - 3, 8, 1, '#2a2420');
    band(ctx, x + 1, wl - 10, 6, 1, '#3a5a6a'); band(ctx, x + 2, wl - 10, 1, 10, '#6a5040');
  }
  function clogs(ctx, x, wl) {   // træsko left by the door
    band(ctx, x, wl - 2, 4, 2, '#a8865a'); band(ctx, x + 5, wl - 2, 4, 2, '#9a7a50'); band(ctx, x, wl - 2, 1, 1, '#6a5038'); band(ctx, x + 5, wl - 2, 1, 1, '#6a5038');
  }
  function bucket(ctx, x, wl) {
    band(ctx, x, wl - 6, 6, 6, '#7a5a3a'); band(ctx, x, wl - 5, 6, 1, '#3a3632'); band(ctx, x, wl - 2, 6, 1, '#3a3632');
    band(ctx, x + 1, wl - 8, 1, 2, '#3a3632'); band(ctx, x + 4, wl - 8, 1, 2, '#3a3632'); band(ctx, x + 2, wl - 9, 2, 1, '#3a3632');
  }
  function bench(ctx, x, wl, w) {
    band(ctx, x, wl - 6, w, 2, '#7a5a3a'); band(ctx, x + 1, wl - 4, 1, 4, '#4a3a2a'); band(ctx, x + w - 2, wl - 4, 1, 4, '#4a3a2a');
  }
  function hollyhocks(ctx, V, x, wl, n, seed) {   // stokroser along the wall
    for (let i = 0; i < n; i++) {
      const sx = x + i * 3, hgt = 14 + Math.floor(V.noise(seed + i * 3.1) * 8), sw = Math.round(Math.sin(V.t * 1.1 + i) * 0.6);
      band(ctx, sx, wl - hgt, 1, hgt, '#4e6a3a');
      for (let k = 3; k < hgt - 2; k += 3) band(ctx, sx - 1 + sw, wl - hgt + k, 3, 2, ['#d86a8a', '#e8a0b8', '#b83a5a', '#f0e0e8'][(i + k) & 3]);
      band(ctx, sx - 1, wl - 4, 3, 2, '#3e5a30');
    }
  }
  function churnStand(ctx, x, wl) {   // mælkebukken by the lane, with milk churns
    band(ctx, x, wl - 12, 22, 2, '#7a5a3a'); band(ctx, x + 1, wl - 10, 2, 10, '#4a3a2a'); band(ctx, x + 19, wl - 10, 2, 10, '#4a3a2a');
    [2, 9, 15].forEach((c) => {
      band(ctx, x + c, wl - 21, 6, 9, '#b8bcc4'); band(ctx, x + c + 1, wl - 23, 4, 2, '#9a9ea8'); band(ctx, x + c, wl - 18, 6, 1, '#8a8e98');
      band(ctx, x + c + 1, wl - 21, 1, 9, '#d8dce4');
    });
  }
  function breadOven(ctx, x, wl, c, d) {   // a bread oven bulging out of the gable
    for (let r = 0; r < 12; r++) { const half = Math.round(Math.sqrt(Math.max(0, 144 - (12 - r) * (12 - r))) * 0.7); band(ctx, x, wl - 12 + r, half, 1, r < 2 ? d : c); }
    band(ctx, x, wl - 3, 8, 3, '#5a5048');
  }
  function storkNest(ctx, V, x, y) {   // a stork on its nest on the ridge (summer)
    band(ctx, x - 6, y - 3, 13, 3, '#5a4630'); band(ctx, x - 7, y - 2, 15, 1, '#6a5640');
    for (let i = 0; i < 6; i++) band(ctx, x - 6 + i * 2, y - 4 + (i & 1), 2, 1, '#7a6040');
    const bob = Math.sin(V.t * 1.3) > 0.7 ? 1 : 0;
    band(ctx, x - 2, y - 9, 6, 5, '#f4f4f0'); band(ctx, x - 2, y - 6, 6, 2, '#1a1a1e');   // body, black flight feathers
    band(ctx, x + 2, y - 13 + bob, 1, 4, '#f4f4f0'); band(ctx, x + 2, y - 14 + bob, 2, 2, '#f4f4f0');
    band(ctx, x + 4, y - 13 + bob, 3, 1, '#d84a2a');
    band(ctx, x, y - 4, 1, 1, '#d84a2a'); band(ctx, x + 2, y - 4, 1, 1, '#d84a2a');
  }
  function fishLine(ctx, V, x, wl, w) {   // flatfish drying on a line between two posts
    band(ctx, x, wl - 22, 1, 22, '#4a3a2a'); band(ctx, x + w, wl - 22, 1, 22, '#4a3a2a'); band(ctx, x, wl - 21, w, 1, '#8a7c60');
    for (let c = 3; c < w - 2; c += 4) { const s = Math.round(Math.sin(V.t * 1.6 + c) * 0.5); band(ctx, x + c + s, wl - 20, 3, 5, '#a89a80'); band(ctx, x + c + 1 + s, wl - 15, 1, 2, '#8a7c60'); }
  }
  function woodpile(ctx, x, wl, w, rows) {
    for (let r = 0; r < rows; r++) for (let c = (r & 1); c < w - 2; c += 3) { band(ctx, x + c, wl - 3 - r * 3, 3, 3, '#6a4a30'); band(ctx, x + c + 1, wl - 2 - r * 3, 1, 1, '#c8a47a'); }
  }

  /* ---------- the buildings of each chapter ---------- */
  // Doors keep the x their door hotspots expect (wx + door.x).
  const WHITE_FR = '#f0ece0';
  const B = {
    // Nybøl 1930: a yellow-washed farmhouse under a half-hipped red tile roof,
    // a brick frontkvist over the door, woodshed lean-to and rain barrel.
    nybolHouse: {
      yard: { g1: '#5a4a2e', g2: '#7a6a40' },
      w: 112, h: 40, lit: true,
      wall: { kind: 'lime', c: '#d8b060', d: '#b8904a', dentil: true },
      plinth: { kind: 'brick', c: '#7a3a2e', d: '#5a2a22', h: 5 },
      roof: { kind: 'tile', shape: 'halfhip', h: 30, c: '#8a3a30', d: '#6a2a24', l: '#a8503e', ridge: '#5a2420' },
      winStyle: { frame: WHITE_FR, cols: 3, rows: 2 },
      win: [{ x: 8, y: 13, w: 12, h: 13 }, { x: 26, y: 13, w: 12, h: 13 }, { x: 78, y: 13, w: 12, h: 13 }, { x: 95, y: 13, w: 12, h: 13 }],
      door: { x: 57, w: 12, h: 23, kind: 'panel', c: '#3e5a4a', l: '#4e6e5a', orn: '#d8d0bc', frame: WHITE_FR, fan: true, steps: 1 },
      dormers: [{ kind: 'front', x: 57, w: 24, h: 14, wall: { kind: 'brick', c: '#9a4a3a', d: '#7a3628' }, gable: '#d8b060', edge: '#6a2a24' }],
      chim: [{ x: 18, kind: 'brick', c: '#8a4434', d: '#6a3024', h: 9 }, { x: 88, kind: 'brick', c: '#8a4434', d: '#6a3024', h: 9 }],
      lean: { side: 'L', w: 22, h: 24, open: true, stuff: 'wood', roof: { c: '#7a3a2e', d: '#5a2420' } },
      front(ctx, V, x, wallY, wl) { rainBarrel(ctx, x + 104, wl); clogs(ctx, x + 66, wl); }
    },
    // Nybøl: the barn — black half-timbering with red brick, a big hipped
    // thatch, the gate standing open ("En port står åben") and a hay hoist.
    nybolBarn: {
      yard: { g1: '#5a4a2e', g2: '#7a6a40' },
      w: 92, h: 30,
      wall: { kind: 'brick', c: '#9a4a3a', d: '#7a3628', l: '#a85a48', timber: '#2a2420', post: 13, rail: 12 },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'thatch', shape: 'hip', h: 34, c: '#8a7448', d: '#6a5634', l: '#b09a68', ridge: '#4a3e28', over: 7, sink: 3 },
      winStyle: { frame: '#2a2420', glass: '#1e1a16', cols: 2, rows: 1 },
      win: [{ x: 6, y: 14, w: 8, h: 6, arch: true }, { x: 78, y: 14, w: 8, h: 6, arch: true }],
      door: { x: 45, w: 30, h: 28, kind: 'gate', c: '#5a3e28', l: '#6a4c34', d: '#3a2818', frame: '#2a2420', ajar: true },
      dormers: [{ kind: 'hoist', x: 45, w: 16, h: 12, c: '#4a3426' }],
      smoke: false,
      front(ctx, V, x, wallY, wl) {   // a ladder against the wall (until Johannes carries it off)
        if (V.hide && V.hide.barnLadder) return;
        const lx = x + 82;
        band(ctx, lx, wl - 34, 1, 34, '#7a5a3a'); band(ctx, lx + 6, wl - 34, 1, 34, '#7a5a3a');
        for (let y = wl - 31; y < wl; y += 5) band(ctx, lx, y, 7, 1, '#8a6a44');
      }
    },
    // Egernsund 1932, a winter night: a narrow yellow-brick house with its
    // gable to the street, snow on the roof, a woodshed against the side.
    egernHome: {
      yard: { snow: true },
      w: 80, h: 34, lit: true,
      wall: { kind: 'brick', c: '#8a7a58', d: '#6a5c40', l: '#9a8a66' },
      plinth: { kind: 'tar', h: 4 },
      roof: { kind: 'tile', shape: 'gableEnd', h: 38, c: '#4a3a40', d: '#2e2430', l: '#5a4a50', over: 4, edge: 4, snow: true, dentil: true },
      winStyle: { frame: '#d8d0c0', cols: 2, rows: 3, snow: true, curtain: '#a84a4a' },
      win: [{ x: 13, y: 9, w: 13, h: 15 }, { x: 33, y: 9, w: 11, h: 15, lit: false, curtain: null }],
      door: { x: 58, w: 12, h: 23, kind: 'panel', c: '#3a2e24', l: '#4a3a2e', frame: '#d8d0c0', fan: true, steps: 1, canopy: '#2e2430' },
      chim: [{ x: 37, kind: 'brick', c: '#6a4a3a', d: '#4a3028', h: 6 }],
      lean: { side: 'R', w: 20, h: 20, open: true, stuff: 'wood', roof: { c: '#3a3038', d: '#2a2228', snow: true } },
      gable(ctx, V, cx, yTop, RH) {
        houseWindow(ctx, V, cx - 5, yTop + 16, 10, 11, { frame: '#d8d0c0', lit: true, cols: 2, rows: 2, snow: true });
        band(ctx, cx - 1, yTop + 9, 3, 3, '#1e1a1a');
      }
    },
    // Egernsund: the register office — plastered, quoined, a slate mansard
    // roof with dormers, tall arched windows, steps and a lamp at the door.
    egernOffice: {
      yard: { snow: true },
      w: 90, h: 44, lit: true,
      wall: { kind: 'lime', c: '#6e6e78', d: '#62626c', quoins: '#82828c' },
      plinth: { kind: 'granite', h: 5 },
      roof: { kind: 'slate', shape: 'mansard', h: 26, c: '#3e4450', d: '#2e323c', l: '#5a6270', over: 4, snow: true },
      winStyle: { frame: '#c8c8cc', cols: 2, rows: 3, snow: true, lit: true },
      win: [{ x: 8, y: 14, w: 10, h: 17, arch: true }, { x: 24, y: 14, w: 10, h: 17, arch: true }, { x: 56, y: 14, w: 10, h: 17, arch: true }, { x: 72, y: 14, w: 10, h: 17, arch: true }],
      door: { x: 44, w: 14, h: 25, kind: 'panel', c: '#3a3028', l: '#4a3e32', frame: '#c8c8cc', fan: true, steps: 3, lamp: true },
      dormers: [{ kind: 'box', x: 22, w: 12, h: 10, y: 11, c: '#6e6e78' }, { kind: 'box', x: 68, w: 12, h: 10, y: 11, c: '#6e6e78' }],
      chim: [{ x: 8, kind: 'brick', c: '#5a4a48', d: '#3e3232', h: 6 }, { x: 76, kind: 'brick', c: '#5a4a48', d: '#3e3232', h: 6 }],
      front(ctx, V, x, wallY) {
        band(ctx, x - 2, wallY, 94, 2, '#82828c');   // cornice
        const t = 'REGISTER', tw = pixelTextWidth(t) + 6, sx = x + 45 - (tw >> 1);
        band(ctx, sx, wallY + 3, tw, 8, '#2a2a34'); band(ctx, sx + 1, wallY + 4, tw - 2, 6, '#c8b070');
        pixelText(ctx, t, sx + 3, wallY + 5, '#2a2018');
      }
    },
    // Snogbæk 1932: a fisherman's house with its tarred-board gable to the
    // sea, a mossy red tile roof, a boat shed and flatfish drying on a line.
    snogbaek: {
      w: 84, h: 30,
      wall: { kind: 'boards', c: '#4a3a2e', d: '#3a2c22', l: '#5a4a3a' },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'tile', shape: 'gableEnd', h: 34, c: '#8a4a3a', d: '#6a3428', l: '#a05a44', moss: '#5a7a4a', over: 5, edge: 5 },
      winStyle: { frame: WHITE_FR, cols: 2, rows: 2 },
      win: [{ x: 6, y: 8, w: 11, h: 11 }, { x: 68, y: 8, w: 11, h: 11 }],
      door: { x: 50, w: 12, h: 24, kind: 'dutch', c: '#3a5a7a', l: '#4a6a8a', d: '#2a4060', frame: WHITE_FR },
      chim: [{ x: 39, c: '#e8e4dc', d: '#c8c4bc', cap: '#2a2420', h: 6 }],
      lean: { side: 'R', w: 28, h: 22, open: true, stuff: 'boat', roof: { c: '#2a2622', d: '#1a1814' } },
      smoke: false,
      gable(ctx, V, cx, yTop) {   // the net-loft hatch
        band(ctx, cx - 5, yTop + 14, 10, 12, WHITE_FR); band(ctx, cx - 4, yTop + 15, 8, 10, '#3a5a7a');
        band(ctx, cx, yTop + 15, 1, 10, '#2a4060'); band(ctx, cx - 1, yTop + 9, 2, 3, '#1a1410');
      },
      front(ctx, V, x, wallY, wl) {
        // the court notice pinned beside the door
        band(ctx, x + 24, wallY + 9, 9, 11, '#e8e0cc'); band(ctx, x + 25, wallY + 11, 7, 1, '#6a6050'); band(ctx, x + 25, wallY + 13, 6, 1, '#6a6050');
        band(ctx, x + 25, wallY + 15, 7, 1, '#6a6050'); band(ctx, x + 28, wallY + 9, 1, 1, '#a83a30');
        fishLine(ctx, V, x + 116, wl, 22);
      }
    },
    // Tønsberg 1790: the byfoged's office, a two-storey Norwegian timber
    // town house — oxblood-painted panelling with white corner boards and
    // frames, a steep tile roof, and worn steps up to the door (x 240).
    tonsbergTrek: {
      w: 92, h: 52,
      wall: { kind: 'boards', c: '#7a3a2e', d: '#5e2c22', l: '#8e4838' },
      plinth: { kind: 'granite', h: 6 },
      roof: { kind: 'tile', shape: 'gable', h: 26, c: '#5a3a30', d: '#422a22', l: '#6e4a3c', moss: '#5a6a4a', over: 4 },
      winStyle: { frame: WHITE_FR, cols: 2, rows: 3 },
      win: [{ x: 8, y: 8, w: 10, h: 13 }, { x: 22, y: 8, w: 10, h: 13 }, { x: 41, y: 8, w: 10, h: 11 }, { x: 60, y: 8, w: 10, h: 13 }, { x: 74, y: 8, w: 10, h: 13 },
        { x: 8, y: 28, w: 10, h: 11 }, { x: 22, y: 28, w: 10, h: 11 }, { x: 60, y: 28, w: 10, h: 11 }, { x: 74, y: 28, w: 10, h: 11 }],
      door: { x: 44, w: 12, h: 28, kind: 'panel', c: '#2e4a5a', l: '#3e5e6e', frame: WHITE_FR, steps: 3 },
      chim: [{ x: 30, kind: 'brick', c: '#6a4a3c', d: '#4c3428', h: 7 }, { x: 64, kind: 'brick', c: '#6a4a3c', d: '#4c3428', h: 7 }],
      smoke: false,
      front(ctx, V, x, wallY) {
        band(ctx, x, wallY, 3, 52, WHITE_FR); band(ctx, x + 89, wallY, 3, 52, WHITE_FR);   // corner boards
        band(ctx, x, wallY + 24, 37, 2, WHITE_FR); band(ctx, x + 51, wallY + 24, 41, 2, WHITE_FR);   // storey band, broken by the door
        band(ctx, x, wallY, 92, 2, '#e8e2d2');       // eaves board
        band(ctx, x + 39, wallY + 21, 14, 2, '#e8e2d2'); band(ctx, x + 44, wallY + 20, 5, 1, '#c8a040');   // crowned door pediment
      }
    },
    // Langø: a limewashed longhouse under a hipped thatch with an eyebrow
    // window, a tarred plinth, hollyhocks, a lower half-timbered dairy wing
    // and the milk churns on their stand by the lane.
    lango: {
      w: 96, h: 32,
      wall: { kind: 'lime', c: '#ece6d6', d: '#d8d0be' },
      plinth: { kind: 'tar', h: 5 },
      roof: { kind: 'thatch', shape: 'hip', h: 32, c: '#9a8450', d: '#7a663c', l: '#c0a870', ridge: '#5a4a2e' },
      winStyle: { frame: WHITE_FR, cols: 3, rows: 2, glass: '#4a5a6a' },
      win: [{ x: 40, y: 8, w: 12, h: 11 }, { x: 58, y: 8, w: 12, h: 11 }, { x: 76, y: 8, w: 12, h: 11 }],
      door: { x: 26, w: 12, h: 24, kind: 'dutch', c: '#3e5a4a', l: '#4e6a5a', frame: WHITE_FR },
      dormers: [{ kind: 'eyebrow', x: 64, w: 16 }],
      chim: [{ x: 50, c: '#ece6d6', d: '#c8c0b0', cap: '#2a2420', h: 7 }],
      lean: { side: 'R', w: 30, h: 24, wall: { kind: 'lime', c: '#d8b870', d: '#c0a058', timber: '#5a4030' }, roof: { c: '#8a3a30', d: '#6a2a24' }, win: true, frame: WHITE_FR },
      front(ctx, V, x, wallY, wl) { hollyhocks(ctx, V, x + 4, wl, 3, 1); hollyhocks(ctx, V, x + 90, wl, 2, 5); churnStand(ctx, x + 130, wl); }
    },
    // Fredmose 1870s: a husmand's cottage — black half-timbering, low eaves,
    // a mossy thatch with a turf ridge and peat stacked in a lean-to.
    fredmose: {
      yard: { g1: '#5a6a3e', g2: '#7a7a4a' },
      w: 80, h: 28, lit: true,
      wall: { kind: 'lime', c: '#e4dccb', d: '#cfc6b2', timber: '#3a3028', post: 13, rail: 11 },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'thatch', shape: 'hip', h: 28, c: '#7e6c46', d: '#5e4e30', l: '#9a8a5a', ridge: '#4a5a34', moss: '#5a6a3a', sink: 4 },
      winStyle: { frame: '#d8d0bc', cols: 2, rows: 2 },
      win: [{ x: 18, y: 12, w: 9, h: 8 }, { x: 56, y: 12, w: 9, h: 8 }],
      door: { x: 40, w: 11, h: 21, kind: 'dutch', c: '#5a4632', l: '#6e5a44', frame: '#3a3028' },
      chim: [{ x: 14, c: '#e4dccb', d: '#c4bca8', cap: '#3a3028', h: 6, w: 7 }],
      lean: { side: 'L', w: 18, h: 18, open: true, stuff: 'peat', roof: { c: '#6e5c3a', d: '#4e3e24' } },
      front(ctx, V, x, wallY, wl) { clogs(ctx, x + 48, wl); bucket(ctx, x + 66, wl); }
    },
    // Fredmose: the neighbour — ochre limewash with oxblood timbers, a
    // half-hipped thatch, a bench by the door, a bread oven on the gable
    // and a woodpile.
    fredmose2: {
      yard: { g1: '#5a6a3e', g2: '#7a7a4a' },
      w: 90, h: 30, lit: true,
      wall: { kind: 'lime', c: '#d8b468', d: '#c09a50', timber: '#6a3e28', post: 15, rail: 12 },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'thatch', shape: 'halfhip', h: 28, c: '#8a7448', d: '#6a5634', l: '#a89060', ridge: '#4a3e28' },
      winStyle: { frame: WHITE_FR, cols: 3, rows: 2 },
      win: [{ x: 6, y: 11, w: 11, h: 10 }, { x: 22, y: 11, w: 11, h: 10 }, { x: 62, y: 11, w: 11, h: 10 }, { x: 76, y: 11, w: 11, h: 10 }],
      door: { x: 47, w: 11, h: 23, kind: 'plank', c: '#4a5a6a', l: '#5a6a7a', frame: '#6a3e28' },
      chim: [{ x: 32, kind: 'brick', c: '#8a4434', d: '#6a3024', h: 7 }],
      front(ctx, V, x, wallY, wl) { bench(ctx, x + 60, wl, 12); bucket(ctx, x + 36, wl); breadOven(ctx, x + 90, wl, '#d8b468', '#a8884a'); woodpile(ctx, x + 102, wl, 14, 4); }
    },
    // Dalsgård 1895: the barn wing in red brick under a big thatch, an
    // arched carriage gate, a hay hoist — and a stork on the ridge.
    dalsBarn: {
      yard: { g1: '#6e7e3c', g2: '#a8a858' },
      w: 90, h: 32,
      wall: { kind: 'brick', c: '#a8483a', d: '#8a3a2e', l: '#b85a48' },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'thatch', shape: 'hip', h: 34, c: '#a08850', d: '#7e6a3c', l: '#c8b078', ridge: '#5e4c2c', over: 7, sink: 3 },
      winStyle: { frame: WHITE_FR, glass: '#2a2a2e', cols: 3, rows: 1 },
      win: [{ x: 8, y: 14, w: 10, h: 6, arch: true }, { x: 22, y: 14, w: 10, h: 6, arch: true }, { x: 72, y: 14, w: 10, h: 6, arch: true }],
      door: { x: 52, w: 20, h: 24, kind: 'gate', c: '#3e5a3a', l: '#4e6a4a', d: '#2a3e28', frame: WHITE_FR, arch: WHITE_FR },
      dormers: [{ kind: 'hoist', x: 52, w: 16, h: 12, c: '#7a3a2e' }],
      smoke: false,
      front(ctx, V, x, wallY, wl, yTop) { storkNest(ctx, V, x + 70, yTop + 1); }
    },
    // Dalsgård: the farmhouse — red brick with a saw-tooth cornice, thatch,
    // a frontkvist with a white gable, the painted Sønderjysk door with its
    // fanlight, geraniums in the windows and a bench in the sun.
    dalsHouse: {
      yard: { g1: '#6e7e3c', g2: '#a8a858' },
      w: 110, h: 36,
      wall: { kind: 'brick', c: '#a8483a', d: '#8a3a2e', l: '#b85a48', dentil: true },
      plinth: { kind: 'tar', h: 5 },
      roof: { kind: 'thatch', shape: 'hip', h: 32, c: '#a08850', d: '#7e6a3c', l: '#c8b078', ridge: '#5e4c2c' },
      winStyle: { frame: WHITE_FR, cols: 3, rows: 2, pots: '#d83a3a' },
      win: [{ x: 8, y: 11, w: 12, h: 13 }, { x: 24, y: 11, w: 12, h: 13 }, { x: 74, y: 11, w: 12, h: 13 }, { x: 90, y: 11, w: 12, h: 13 }],
      door: { x: 56, w: 13, h: 24, kind: 'panel', c: '#2e5a4a', l: '#3e6e5a', orn: WHITE_FR, frame: WHITE_FR, fan: true, steps: 2 },
      dormers: [{ kind: 'front', x: 56, w: 26, h: 16, wall: { kind: 'brick', c: '#a8483a', d: '#8a3a2e' }, gable: WHITE_FR, edge: '#7e6a3c', vent: true }],
      chim: [{ x: 30, kind: 'brick', c: '#9a4434', d: '#7a3024', h: 8 }, { x: 80, kind: 'brick', c: '#9a4434', d: '#7a3024', h: 8 }],
      front(ctx, V, x, wallY, wl) { bench(ctx, x + 72, wl, 12); hollyhocks(ctx, V, x + 104, wl, 2, 9); }
    },
    // Vosnæsgaard 1792: the tenant's stuehus — low half-timbering under a
    // mossy thatch, a bread oven bulging out of one gable and a bench by
    // the door. Doors and windows small, the way the 1790s built them.
    vosnaesStue: {
      yard: { g1: '#5a5a36', g2: '#7a7a48' },
      w: 88, h: 28, lit: true,
      wall: { kind: 'lime', c: '#e2d8c0', d: '#cec4a8', timber: '#4a3c2c', post: 14, rail: 10 },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'thatch', shape: 'hip', h: 28, c: '#9a8450', d: '#7a663c', l: '#b8a068', ridge: '#5a4a2e', moss: '#6a7a44', sink: 3 },
      winStyle: { frame: '#c8bca0', cols: 2, rows: 2 },
      win: [{ x: 16, y: 10, w: 9, h: 9 }, { x: 72, y: 10, w: 9, h: 9 }],
      door: { x: 57, w: 11, h: 20, kind: 'plank', c: '#4a3a2a', l: '#5e4c38', frame: '#4a3c2c' },
      chim: [{ x: 12, c: '#e2d8c0', d: '#c4bca8', cap: '#3a3028', h: 7, w: 7 }],
      front(ctx, V, x, wallY, wl) { breadOven(ctx, x + 84, wl, '#c8b088', '#8a7448'); bench(ctx, x + 30, wl, 10); }
    },
    // Vosnæsgaard: the tenant's barn — black timber posts over clay-red
    // brick, a mossy thatch and the threshing gate under its brick arch.
    vosnaesBarn: {
      yard: { g1: '#5a5a36', g2: '#7a7a48' },
      w: 96, h: 28,
      wall: { kind: 'brick', c: '#8a4a3a', d: '#6e3a2c', l: '#9a5a48', timber: '#2e2820', post: 14, rail: 10 },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'thatch', shape: 'hip', h: 30, c: '#8a7448', d: '#6a5634', l: '#a8905c', ridge: '#4a3e28', over: 7, sink: 3 },
      winStyle: { frame: '#2e2820', glass: '#1e1a16', cols: 2, rows: 1 },
      win: [{ x: 10, y: 13, w: 8, h: 6, arch: true }, { x: 78, y: 13, w: 8, h: 6, arch: true }],
      door: { x: 48, w: 26, h: 26, kind: 'gate', c: '#4a3626', l: '#5e4a34', d: '#322518', frame: '#2e2820', arch: '#8a5a44' },
      dormers: [{ kind: 'hoist', x: 48, w: 14, h: 11, c: '#4a3626' }],
      smoke: false,
      front(ctx, V, x, wallY, wl) { woodpile(ctx, x + 100, wl, 14, 3); }
    },
    // Fuglslev 1755-1922: the Visbeholm farmhouse — yellow Djursland brick
    // under a red tile half-hip, a white frontkvist over the door and
    // hollyhocks along both gables.
    fuglslevHouse: {
      yard: { g1: '#6e7a44', g2: '#8a9a52' },
      w: 104, h: 36, lit: true,
      wall: { kind: 'brick', c: '#c2a45c', d: '#9a8040', l: '#d4b870', dentil: true },
      plinth: { kind: 'brick', c: '#7a3a2e', d: '#5e2e24', h: 5 },
      roof: { kind: 'tile', shape: 'halfhip', h: 28, c: '#8a3a30', d: '#6a2a24', l: '#a8503e', ridge: '#5a2420' },
      winStyle: { frame: WHITE_FR, cols: 3, rows: 2 },
      win: [{ x: 10, y: 12, w: 11, h: 13 }, { x: 27, y: 12, w: 11, h: 13 }, { x: 66, y: 12, w: 11, h: 13 }, { x: 83, y: 12, w: 11, h: 13 }],
      door: { x: 52, w: 12, h: 22, kind: 'panel', c: '#3e5a4a', l: '#4e6e5a', orn: WHITE_FR, frame: WHITE_FR, fan: true, steps: 1 },
      dormers: [{ kind: 'front', x: 52, w: 22, h: 13, wall: { kind: 'brick', c: '#b89850', d: '#94783a' }, gable: WHITE_FR, edge: '#6a2a24' }],
      chim: [{ x: 14, kind: 'brick', c: '#9a4a3a', d: '#7a3628', h: 8 }, { x: 84, kind: 'brick', c: '#9a4a3a', d: '#7a3628', h: 8 }],
      front(ctx, V, x, wallY, wl) { hollyhocks(ctx, V, x + 2, wl, 3, 2); hollyhocks(ctx, V, x + 98, wl, 2, 7); }
    },
    // Fuglslev: the Visbeholm smithy — tarred timber under a low felt
    // roof, the forge window glowing, the work gate ajar and the tall
    // slender chimney pulling the smoke off the forge.
    fuglslevSmithy: {
      yard: { g1: '#6e7a44', g2: '#8a9a52' },
      w: 68, h: 24,
      wall: { kind: 'boards', c: '#3a322a', d: '#2c2620', l: '#4a4236' },
      plinth: { kind: 'stone', h: 4 },
      roof: { kind: 'felt', shape: 'halfhip', h: 18, c: '#4a4440', d: '#36322e', l: '#5a544e', over: 5 },
      winStyle: { frame: '#2c2620', cols: 2, rows: 1 },
      win: [{ x: 8, y: 7, w: 10, h: 8, lit: true }, { x: 48, y: 7, w: 8, h: 8 }],
      door: { x: 34, w: 24, h: 22, kind: 'gate', c: '#2e2820', l: '#3e362c', d: '#1e1a14', frame: '#2c2620', ajar: true },
      chim: [{ x: 58, kind: 'brick', c: '#8a4434', d: '#6a3024', h: 14, w: 5 }],
      smoke: true,
      front(ctx, V, x, wallY, wl) { woodpile(ctx, x + 72, wl, 12, 3); }
    },
    // Herlufmagle 1755-1843: a half-timbered stuehus in the manor park —
    // pale lime fields between dark posts, red tile, small-paned windows
    // and a bench in the sun by the dutch door.
    herlufmagleStue: {
      yard: { g1: '#5e6e3c', g2: '#7e8a4c' },
      w: 92, h: 30, lit: true,
      wall: { kind: 'lime', c: '#e6dcc4', d: '#d4c8ac', timber: '#4a3a2c', post: 12, rail: 11 },
      plinth: { kind: 'brick', c: '#6a3a2e', d: '#523024', h: 4 },
      roof: { kind: 'tile', shape: 'halfhip', h: 26, c: '#8a3a30', d: '#6a2a24', l: '#a8503e', ridge: '#5a2420' },
      winStyle: { frame: WHITE_FR, cols: 3, rows: 2 },
      win: [{ x: 16, y: 10, w: 10, h: 11 }, { x: 34, y: 10, w: 10, h: 11 }, { x: 66, y: 10, w: 10, h: 11 }],
      door: { x: 52, w: 11, h: 21, kind: 'dutch', c: '#4a5a3a', l: '#5e6e4c', d: '#34422a', frame: WHITE_FR },
      chim: [{ x: 78, kind: 'brick', c: '#8a4a3a', d: '#6a3024', h: 7 }],
      front(ctx, V, x, wallY, wl) { bench(ctx, x + 20, wl, 11); hollyhocks(ctx, V, x + 88, wl, 2, 4); }
    },
    // Herlufmagle: the farmyard længe — a long low wing under a heavy
    // thatch, half-timbered over fieldstone, straw gate standing open.
    herlufmagleLaenge: {
      yard: { g1: '#5e6e3c', g2: '#7e8a4c' },
      w: 100, h: 26,
      wall: { kind: 'lime', c: '#ded2b6', d: '#c8bca0', timber: '#3e3226', post: 13, rail: 10 },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'thatch', shape: 'hip', h: 28, c: '#8a7448', d: '#6a5634', l: '#a8905c', ridge: '#4a3e28', over: 7, sink: 3 },
      winStyle: { frame: '#3e3226', glass: '#2a2620', cols: 2, rows: 1 },
      win: [{ x: 12, y: 11, w: 8, h: 6, arch: true }, { x: 80, y: 11, w: 8, h: 6, arch: true }],
      door: { x: 50, w: 24, h: 24, kind: 'gate', c: '#4a3a28', l: '#5e4e38', d: '#362a1c', frame: '#3e3226', ajar: true },
      dormers: [{ kind: 'hoist', x: 50, w: 14, h: 11, c: '#4a3a28' }],
      smoke: false
    },
    // Tyrstinggaard 1875: the tenant's stuehus in late autumn — grey wash
    // and grey thatch kept low against the wind, shutters on the north
    // windows, a winter's firewood already stacked against the gable.
    tyrstingStue: {
      yard: { g1: '#5e5236', g2: '#7e6e46' },
      w: 86, h: 28, lit: true,
      wall: { kind: 'lime', c: '#d6ccb2', d: '#c2b89e', timber: '#463a2c', post: 13, rail: 10 },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'thatch', shape: 'hip', h: 28, c: '#8a7a54', d: '#6e6242', l: '#a4946a', ridge: '#4e442e', sink: 3 },
      winStyle: { frame: '#d0c6ac', cols: 2, rows: 2, shut: '#5a4a36' },
      win: [{ x: 18, y: 10, w: 10, h: 10 }, { x: 62, y: 10, w: 10, h: 10, shut: null }],
      door: { x: 42, w: 11, h: 21, kind: 'dutch', c: '#4e3e2c', l: '#62503a', frame: '#463a2c' },
      chim: [{ x: 70, c: '#d6ccb2', d: '#b2a68c', cap: '#3a3028', h: 7, w: 7 }],
      front(ctx, V, x, wallY, wl) { woodpile(ctx, x + 90, wl, 16, 4); }
    },
    // Tyrstinggaard: the barn — black timber on clay-red brick, a big
    // hipped thatch with kragtræer along the ridge, the loading door open.
    tyrstingBarn: {
      yard: { g1: '#5e5236', g2: '#7e6e46' },
      w: 98, h: 28,
      wall: { kind: 'brick', c: '#7a4434', d: '#5e3428', l: '#8a5442', timber: '#26201a', post: 14, rail: 11 },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'thatch', shape: 'hip', h: 32, c: '#8a7448', d: '#6a5634', l: '#a8905c', ridge: '#4a3e28', over: 7, sink: 3 },
      winStyle: { frame: '#26201a', glass: '#1a1614', cols: 2, rows: 1 },
      win: [{ x: 10, y: 13, w: 8, h: 6, arch: true }, { x: 80, y: 13, w: 8, h: 6, arch: true }],
      door: { x: 49, w: 26, h: 26, kind: 'gate', c: '#3a2c20', l: '#4a3a2c', d: '#2a2016', frame: '#26201a', ajar: true },
      dormers: [{ kind: 'hoist', x: 49, w: 15, h: 12, c: '#3a2c20' }],
      smoke: false
    },
    // Hoven 1834-1931: the heath farm's stuehus — lime on fieldstone, a
    // mossy thatch hugging the walls, turves stacked under the lean-to.
    hovenStue: {
      yard: { g1: '#5e6a42', g2: '#7e8a52' },
      w: 84, h: 28, lit: true,
      wall: { kind: 'lime', c: '#e4dcca', d: '#d0c6ae', timber: '#4a3e30', post: 14, rail: 10 },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'thatch', shape: 'hip', h: 26, c: '#7e6c46', d: '#5e4e30', l: '#9a8a5a', ridge: '#4a5a34', moss: '#5a6a3a', sink: 4 },
      winStyle: { frame: '#d8d0bc', cols: 2, rows: 2 },
      win: [{ x: 16, y: 10, w: 9, h: 10 }, { x: 56, y: 10, w: 9, h: 10 }],
      door: { x: 38, w: 11, h: 21, kind: 'plank', c: '#4e4030', l: '#62523e', frame: '#4a3e30' },
      chim: [{ x: 66, c: '#e4dcca', d: '#c4bca8', cap: '#3a3028', h: 6, w: 7 }],
      lean: { side: 'L', w: 20, h: 20, open: true, stuff: 'peat', roof: { c: '#6a5c3e', d: '#4e4430' } },
      smoke: true
    },
    // Helsingør 1778-1843: the captain's house — plastered pale yellow with
    // quoins, its gable to the street, a green oak door under a fanlight.
    helsingorStue: {
      yard: { snow: true },
      w: 74, h: 34, lit: true,
      wall: { kind: 'lime', c: '#d2c29c', d: '#c0b088', quoins: '#e4d6b2' },
      plinth: { kind: 'granite', h: 4 },
      roof: { kind: 'tile', shape: 'gableEnd', h: 34, c: '#7a4438', d: '#5e342a', l: '#8e5444', over: 4, edge: 4, snow: true, dentil: true },
      winStyle: { frame: '#e8e2d2', cols: 2, rows: 3, snow: true },
      win: [{ x: 12, y: 9, w: 12, h: 15 }, { x: 30, y: 9, w: 10, h: 15, lit: false, curtain: null, shut: '#4a6e5a' }],
      door: { x: 56, w: 12, h: 22, kind: 'panel', c: '#2e5a4a', l: '#3e6e5a', orn: '#e8e2d2', frame: '#e8e2d2', fan: true, steps: 2 },
      chim: [{ x: 36, kind: 'brick', c: '#7a4a3c', d: '#5c362c', h: 6 }],
      gable(ctx, V, cx, yTop, RH) {
        houseWindow(ctx, V, cx - 5, yTop + 14, 10, 10, { frame: '#e8e2d2', lit: true, cols: 2, rows: 2, snow: true });
        band(ctx, cx - 1, yTop + 8, 3, 3, '#2a2622');
      }
    },
    // Helsingør: the pakhus by the harbour — tarred timber, a hipped tile
    // roof, the loading hatch with its hoist beam facing the sound.
    helsingorPakhus: {
      yard: { snow: true },
      w: 88, h: 32,
      wall: { kind: 'boards', c: '#4e4436', d: '#3c342a', l: '#5e5444' },
      plinth: { kind: 'granite', h: 5 },
      roof: { kind: 'tile', shape: 'hip', h: 26, c: '#6a3e34', d: '#52302a', l: '#7e4e42', over: 5, snow: true },
      winStyle: { frame: '#2e2a24', glass: '#26303a', cols: 2, rows: 1 },
      win: [{ x: 10, y: 12, w: 9, h: 8 }, { x: 68, y: 12, w: 9, h: 8 }],
      door: { x: 44, w: 26, h: 26, kind: 'gate', c: '#3a3228', l: '#4a4234', d: '#2a241c', frame: '#2e2a24' },
      dormers: [{ kind: 'hoist', x: 44, w: 16, h: 12, c: '#3c342a' }],
      smoke: false
    },
    // Fredrikstad 1 February 1801: gård nr. 18 — ochre timber with white
    // frames, its gable to the garrison street, snow on the tiles and a
    // lit gable window (the census household is up and counting).
    fredrikstadGaar: {
      yard: { snow: true },
      w: 76, h: 32, lit: true,
      wall: { kind: 'boards', c: '#c2a06a', d: '#a8874e', l: '#d4b87c' },
      plinth: { kind: 'stone', h: 5 },
      roof: { kind: 'tile', shape: 'gableEnd', h: 32, c: '#7a4438', d: '#5e342a', l: '#8e5444', over: 4, edge: 4, snow: true },
      winStyle: { frame: WHITE_FR, cols: 2, rows: 3, snow: true },
      win: [{ x: 12, y: 9, w: 12, h: 14 }, { x: 34, y: 9, w: 10, h: 14, lit: false, curtain: null }],
      door: { x: 58, w: 11, h: 21, kind: 'panel', c: '#3e5a4a', l: '#4e6e5a', frame: WHITE_FR, fan: true, steps: 1 },
      chim: [{ x: 38, kind: 'brick', c: '#7a4a3c', d: '#5c362c', h: 6 }],
      gable(ctx, V, cx, yTop, RH) {
        houseWindow(ctx, V, cx - 5, yTop + 13, 10, 10, { frame: WHITE_FR, lit: true, cols: 2, rows: 2, snow: true });
      }
    },
    // Fredrikstad: the garrison block by the gate — pale plaster over a
    // granite base, arched windows, a slate hipped roof and the Dannebrog
    // on its pole in the yard.
    fredrikstadExer: {
      yard: { snow: true },
      w: 92, h: 42, lit: true,
      wall: { kind: 'lime', c: '#c2a96a', d: '#b2985a', quoins: '#d4bc80' },
      plinth: { kind: 'granite', h: 5 },
      roof: { kind: 'slate', shape: 'hip', h: 24, c: '#3e4450', d: '#2e323c', l: '#5a6270', over: 4, snow: true },
      winStyle: { frame: '#c8c8cc', cols: 2, rows: 3, snow: true },
      win: [{ x: 9, y: 13, w: 10, h: 16, arch: true, lit: true }, { x: 25, y: 13, w: 10, h: 16, arch: true, lit: true }, { x: 57, y: 13, w: 10, h: 16, arch: true, lit: true }, { x: 73, y: 13, w: 10, h: 16, arch: true, lit: true }],
      door: { x: 45, w: 13, h: 24, kind: 'panel', c: '#3a3028', l: '#4a3e32', frame: '#c8c8cc', fan: true, steps: 3 },
      chim: [{ x: 10, kind: 'brick', c: '#5a4a48', d: '#3e3232', h: 6 }, { x: 74, kind: 'brick', c: '#5a4a48', d: '#3e3232', h: 6 }],
      front(ctx, V, x, wallY, wl) {
        band(ctx, x - 2, wallY, 96, 2, '#d4bc80');   // cornice
        // the flag pole: Dannebrog with its white cross
        band(ctx, x + 100, wl - 40, 1, 40, '#4a3a2e'); band(ctx, x + 100, wl - 40, 1, 7, '#c2a06a');
        band(ctx, x + 101, wl - 40, 6, 4, '#a83a30'); band(ctx, x + 102, wl - 40, 1, 4, '#e8e4da'); band(ctx, x + 101, wl - 39, 6, 1, '#e8e4da');
      }
    }
  };
  // Egernsund's brickworks far behind the street: kiln chimneys and sheds.
  function brickworks(ctx, V, wx, par) {
    const x = Math.round(wx - V.cam * par), b = V.horizon + 1;
    if (x < -90 || x > V.w + 90) return;
    band(ctx, x, b - 10, 60, 10, '#262a40');
    for (let r = 0; r < 4; r++) band(ctx, x - 2 + (3 - r) * 3, b - 14 + r, 64 - (3 - r) * 6, 1, '#1e2236');   // roof, eaves at the bottom
    [[10, 34], [44, 26]].forEach(([o, h]) => { band(ctx, x + o, b - h, 4, h, '#22263a'); band(ctx, x + o - 1, b - h, 6, 2, '#1a1e30'); });
    band(ctx, x + 16, b - 6, 3, 2, '#c8a060'); band(ctx, x + 30, b - 6, 3, 2, '#c8a060');
    ctx.save(); ctx.globalAlpha = 0.25;
    for (let i = 0; i < 4; i++) { const p = mod(V.t * 0.12 + i / 4, 1); band(ctx, x + 11 + Math.round(p * 18), b - 38 - Math.round(p * 14), 3 + Math.round(p * 4), 2, '#5a5a7a'); }
    ctx.restore();
  }

  // A village church far off on the hill: white nave, red roof, tower with a
  // stepped gable — drawn small and with parallax, as background.
  function churchFar(ctx, V, wx, par) {
    const x = Math.round(wx - V.cam * par), b = V.horizon - 3;
    if (x < -60 || x > V.w + 60) return;
    band(ctx, x, b - 9, 30, 9, '#e4e0d6');          // nave
    for (let r = 0; r < 6; r++) band(ctx, x - 1 + (5 - r) * 2, b - 15 + r, 32 - (5 - r) * 4, 1, r < 1 ? '#6a2a24' : '#9a4a38');
    band(ctx, x - 12, b - 22, 12, 22, '#ece8de');     // tower
    for (let s = 0; s < 3; s++) band(ctx, x - 12 + s * 2, b - 25 - s * 2, 12 - s * 4, 2, '#ece8de');  // steps
    band(ctx, x - 7, b - 31, 2, 3, '#ece8de');
    band(ctx, x - 7, b - 17, 2, 4, '#3a3440');         // belfry slit
    band(ctx, x + 8, b - 6, 2, 3, '#3a3440'); band(ctx, x + 18, b - 6, 2, 3, '#3a3440');
    band(ctx, x - 14, b - 1, 46, 1, '#6a7a5a');       // churchyard wall
  }

  // Trees on a far shore or in the background (round crowns on a trunk).
  function treeRow(ctx, V, wx0, wx1, y, par, c1, c2, seed) {
    for (let wx = wx0; wx < wx1; wx += 9) {
      const n = V.noise(seed + wx * 0.37), x = Math.round(wx - V.cam * par), r = 4 + Math.floor(n * 4);
      if (x < -12 || x > V.w + 12) continue;
      band(ctx, x, y - 3, 1, 3, c2);
      ctx.fillStyle = n > 0.5 ? c1 : c2;
      disc(ctx, x, y - 3 - r, r);
    }
  }

  // Land seen a kilometre or more away across water: a low strip hazed
  // toward the sky, patchwork fields, small tree clumps, white farms with
  // red roofs and a church tower, all tiny and moving slowly.
  function farShore(ctx, V, y, par, haze, seed) {
    const off = V.cam * par, g = hexLerp('#6a8a5a', haze, 0.45), gd = hexLerp('#4e6a4a', haze, 0.4);
    band(ctx, 0, y - 3, V.w, 4, g);
    for (let i = Math.floor(off / 23) - 1; i < (off + V.w) / 23 + 1; i++) {
      const n = V.noise(seed + i * 3.71), x = Math.round(i * 23 - off);
      band(ctx, x, y - 2, 13 + Math.floor(n * 9), 1, n > 0.5 ? hexLerp('#b0a868', haze, 0.4) : hexLerp('#7a9a5a', haze, 0.4));
      if (n > 0.35) { ctx.fillStyle = gd; disc(ctx, x + 6, y - 5, 2 + (n > 0.7 ? 1 : 0)); disc(ctx, x + 10, y - 4, 2); }
      if (V.noise(seed + i * 5.9) > 0.7) {   // a farm: white walls, red roof
        band(ctx, x + 14, y - 4, 5, 2, hexLerp('#f0ece0', haze, 0.25)); band(ctx, x + 14, y - 5, 5, 1, hexLerp('#a8503a', haze, 0.35));
      }
      if (V.noise(seed + i * 8.3) > 0.95) {  // a village church
        band(ctx, x + 2, y - 5, 7, 3, hexLerp('#f0ece0', haze, 0.25)); band(ctx, x + 2, y - 6, 7, 1, hexLerp('#a8503a', haze, 0.35));
        band(ctx, x + 8, y - 9, 3, 7, hexLerp('#f0ece0', haze, 0.25)); band(ctx, x + 8, y - 10, 3, 1, hexLerp('#a8503a', haze, 0.35));
      }
    }
  }

  /* ---------- prop painters ---------- */

  const PROPS = {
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

  /* ---------- chapter looks: per-chapter scene identity ----------
     The shared painters (farm, street, coast...) keep their structure but
     consult LOOKS[V.chapterId] for sky/ground/hill colours and a landmark
     pass, so St. Croix reads tropical, Kimberley reads like diggings and
     Copenhagen 1807 reads like a bombarded night city. Entries without a
     chapter keep the painter's own default (Nybøl, Egernsund, Snogbæk...). */
  // The high sun of a day scene, up on the left where the day light comes from.
  function daySun(ctx, V, force) {
    const L = LOOKS[V.chapterId] || {};
    if ((!L.day && !force) || L.noSun || (!force && !L.sky)) return;   // a day look on the default dusk sky keeps that sky as it is
    const x = Math.round(V.w * 0.16 - V.cam * 0.03), y = Math.round(V.horizon * 0.24);
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = L.sunGlow || '#fff4c8'; disc(ctx, x, y, 11); ctx.restore();
    ctx.fillStyle = L.sun || '#fffaf0'; disc(ctx, x, y, 6);
  }
  // Ground shadows for the people and animals: a dark spot under the feet and
  // a short shadow trailing away from the light. list: [{x, w, h}] in screen x.
  function footShadows(ctx, V, list) {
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
  function litFigure(ctx, V, X, Y, W, H, d) {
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
  function lampPass(ctx, V) {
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
  function lum(d, k) { return 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]; }
  function separateFigure(ctx, V, X, Y, W, H, m) {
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
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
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
  function critterSize(type) {
    const C = CRIT[type];
    if (!C) return { w: 8, h: 6 };
    const rows = C.frames[Object.keys(C.frames)[0]];
    return { w: rows[0].length, h: rows.length };
  }
  // A dormer stands out of the roof: its ridge runs back from the top of its
  // gable into the main roof, so its shadow is a wedge that starts at that
  // point and widens down to the eaves, beside the dormer's far side.
  function dormerShade(V, cx, w, y0, y1) {
    const LT = V.lit, sd = LT.v[0] < 0 ? 1 : -1;
    const k = Math.abs(LT.v[0]) / (LT.v[1] + LT.v[2]), hw = (w >> 1) + 2;
    for (let y = y0; y < y1; y++) {
      const r = y - y0, edge = Math.min(r + 1, hw), len = Math.min(16, Math.round(r * k * 0.8));
      if (len <= 0) continue;
      const a = cx + sd * edge, b = a + sd * len;
      roofSpan(V, y, Math.min(a, b), Math.max(a, b), -2);
    }
  }
  const LOOKS = {
    ch08: { // Vosnæsgaard 1792: manor fields behind a stone gate avenue
      day: true, sky: ['#5e86b0', '#7c9ec0', '#a0bcd0', '#c8d8de', '#e8e8dc'], cloud: '#f6f6f0', ground: ['#8a7a4e', '#7a6c42', '#5e5232'], path: '#a89870',
      hillC: '#5e6a48', marks: ['manorFar', 'stoneGate'],
      stueB: 'vosnaesStue', barnB: 'vosnaesBarn' },
    ch03: { // 1932: the three dates fall in spring and summer — no snow
      weather: 'none' },
    ch10: { // St. Croix 1918: hard Caribbean midday over the cane fields
      day: true, noHouse: true,
      sky: ['#2a8ab8', '#55a8c8', '#8ac4dc', '#c4e0e8', '#e8f0ec'],
      sea: true, seaC: '#1e7a98', seaHi: '#9adce0', foam: '#eaf8f4',
      ground: ['#c2a262', '#b2924e', '#8f7040'], path: '#d8c488',
      hillC: '#3e7a52', cloud: '#f8faf8', marks: ['palms', 'sugarMill', 'fieldWall'],
      office: { walls: { wall: '#d8ceba', wallD: '#c8bca4', beam: '#5e4632', panel: '#4e6a52', panelD: '#3e5a44', floor: '#8a6a48', floorD: '#7a5c40', base: '#3a3028', stripe: 12 },
        winKind: 'louvred', door: '#3e5a50', board: true, fan: true, palmPot: true, deskTop: '#5e4632', sheet: '#e8e2d0' } },
    ch11: { // Eldorado 1923: red earth, yerba rows and an araucaria
      day: true, noHouses: true,
      sky: ['#4a7aa8', '#6e9abc', '#98bcd0', '#c4d8dc', '#e2e6d4'],
      ground: ['#a06a3e', '#8e5c36', '#6e4428'], path: '#b88a5a',
      hillC: '#4e6a42', cloud: '#f4f0e2', marks: ['yerbaRows', 'araucaria', 'missionFar'],
      office: { walls: { wall: '#c8b090', wallD: '#b8a07e', beam: '#54402c', panel: '#6e5438', panelD: '#5e442c', floor: '#8a6a48', floorD: '#7a5c40', base: '#3a3028', stripe: 14 },
        winKind: 'louvred', door: '#5e442c', board: true, bales: true } },
    ch12: { // Kimberley 1934: red dust, iron shacks, a headframe on the rim
      day: true, noHouses: true, noSnow: true, noStars: true,
      sky: ['#8a6a4a', '#a8865e', '#c2a478', '#d8c098', '#e8d6b4'],
      ground: ['#b8845a', '#a4724a', '#825a38'], path: '#c89868',
      hillC: '#6e5a44', cloud: '#d8c8b0', marks: ['headframe', 'shackRow', 'mullock'] },
    ch13: { // Copenhagen 1807: the night after the bombardment
      night: true, sky: ['#0e1424', '#1c2238', '#2e3450', '#4a4a64', '#6a5a6a'],
      noSnow: true, ground: ['#4a4452', '#3e3a48', '#2e2c38'], path: '#5a5260',
      hillC: '#262c44', cloud: '#3a3a52', marks: ['burntGables', 'rampartCannon', 'smokeNight'],
      office: { walls: { wall: '#3e4a44', wallD: '#34403a', beam: '#1e2620', panel: '#2a3430', panelD: '#202824', floor: '#3e3428', floorD: '#342c22', base: '#241e18', stripe: 18 },
        winKind: 'night', door: '#2a2622', board: true, baize: true, deskTop: '#4e3a28' } },
    ch15: { // Fredrikstad 1740-1829: fortress town above the river
      sky: ['#5a7a9a', '#7a98b4', '#a0b8cc', '#c8d8e0', '#e4e4da'],
      sea: true, seaC: '#3e6a86', seaHi: '#a8cede', foam: '#e8f0f0',
      ground: ['#8a8a76', '#7a7a68', '#5e5e50'], path: '#a8a088',
      hillC: '#4e6a52', cloud: '#f2f4f2', marks: ['bastion', 'fortressTower', 'galeas'],
      noHouse: true,
      office: { walls: { wall: '#8a94a0', wallD: '#7a8490', beam: '#2e343e', panel: '#4e5662', panelD: '#3e4650', floor: '#5e5a4c', floorD: '#524e42', base: '#34302a', stripe: 16 },
        winKind: 'grey', door: '#3e4450', board: true, mapRack: true, mapSheet: true } },
    ch16: { // Copenhagen 1886: gas lamps, brick gables, the print shop
      night: true, noSnow: true, noLamps: true, weather: 'snow',
      sky: ['#1a2036', '#28304c', '#3e4460', '#5a5876', '#8a6a76'],
      ground: ['#5a5462', '#4c4856', '#383440'], path: '#6a6472',
      hillC: '#2a3048', cloud: '#3e4258', marks: ['brickGables', 'printshop', 'gasLamps', 'nightWindows'],
      office: { walls: { wall: '#6e5a44', wallD: '#5e4c38', beam: '#2e241a', panel: '#4a3a2a', panelD: '#3a2e20', floor: '#5e4632', floorD: '#523c2a', base: '#2e261e', stripe: 0 },
        winKind: 'night', door: '#3a2e20', board: true, typeRack: true, deskTop: '#4e3a28' } },
    ch17: { // Fuglslev 1755-1922: yellow-brick farm by the Djursland coast
      day: true,
      sky: ['#6a8aac', '#8aa2ba', '#aac2d0', '#cee0e2', '#eceded'],
      sea: true, seaC: '#3a6a8a', seaHi: '#a8cede',
      ground: ['#9a9a54', '#8a8c48', '#6c7038'], path: '#c2b28a',
      hillC: '#5e7a52', cloud: '#f6f8f6', marks: ['thatchBarn', 'hawthorn', 'churchFar'],
      stueB: 'fuglslevHouse', barnB: 'fuglslevSmithy' },
    ch18: { // Hoven-Silkeborg 1834-1931: heath, the mill and the paper town
      day: true,
      sky: ['#5a809a', '#7a9ab2', '#a2c0ce', '#cadade', '#e6e6dc'],
      ground: ['#8a7a5a', '#7a6c50', '#5c5238'], path: '#a8986e',
      hillC: '#6e6a4e', cloud: '#f0f2f0', marks: ['heathMounds', 'peatStack', 'waterMill', 'factoryHall'],
      stueB: 'hovenStue', barnB: 'vosnaesBarn' },
    ch20: { // Helsingør 1778-1843: Kronborg above the sound
      weather: 'snow', noWorks: true, noLamps: true,
      homeB: 'helsingorStue', officeB: 'helsingorPakhus',
      sky: ['#4a6a92', '#6a8aac', '#92b0c4', '#bcd0da', '#e0e6e2'],
      sea: true, seaC: '#2e6284', seaHi: '#9cc8dc',
      ground: ['#8a846c', '#7c7662', '#605c4c'], path: '#a89e7e',
      hillC: '#4c6a56', cloud: '#f4f6f4', marks: ['fortressTowerFar', 'bastion', 'galeas'], town: { c: '#8a8e8c' } },
    ch22: { // Fredrikstad 1801: census day 1 February in the garrison street
      weather: 'snow', noWorks: true, noLamps: true,
      homeB: 'fredrikstadGaar', officeB: 'fredrikstadExer',
      sky: ['#6a8aaa', '#8aa4bc', '#aebfd0', '#d2dde2', '#e8e8e0'],
      sea: true, seaC: '#3e6a86', seaHi: '#b0d2e0',
      ground: ['#90907c', '#82826e', '#666656'], path: '#b0a88e',
      hillC: '#526e58', cloud: '#f4f6f4', marks: ['bastion', 'fortressTowerFar'], town: { c: '#8e9088' } },
    ch23: { // Herlufmagle 1755-1843: the manor park and its avenues
      day: true,
      sky: ['#5e88ac', '#80a2bc', '#a6c2d0', '#cce0e0', '#eceeec'],
      ground: ['#7a8a48', '#6e7e42', '#566432'], path: '#b2a274',
      hillC: '#587a4e', cloud: '#f6f8f6', marks: ['manorFar', 'avenue', 'grainField'],
      stueB: 'herlufmagleStue', barnB: 'herlufmagleLaenge' },
    ch25: { // Bangkok 1900-1931: tropical street under power lines, the Chao Phraya at the end
      day: true, noSnow: true, noStars: true, noHouses: true, noWorks: true,
      sea: true, seaC: '#3e7282', seaHi: '#7ab0b8', foam: '#e8f0ec',
      sky: ['#4a8ab0', '#6ea2c0', '#96bcd2', '#c2d8e0', '#e6e8da'],
      ground: ['#8a7a5e', '#7a6a50', '#5e523e'], path: '#a8987a',
      hillC: '#4e6a52', cloud: '#f4f6ee',
      marks: ['palms', 'powerLines', 'tramway', 'riverBarge'],
      office: { walls: { wall: '#c2c2ac', wallD: '#b2b29c', beam: '#4e4632', panel: '#4a5a50', panelD: '#3c4c42', floor: '#8a7a56', floorD: '#7a6c48', base: '#3a3028', stripe: 12 },
        winKind: 'louvred', door: '#4a5a50', board: true, fan: true, palmPot: true, deskTop: '#4e4632', sheet: '#f2ecd8' } },
    ch26: { // Møn 1657: spring over the sound, the chalk cliff and a galeas at anchor
      day: true, noSnow: true, noStars: true, noHouses: true, noWorks: true,
      sea: true, seaC: '#3e6a8a', seaHi: '#a8cede', foam: '#e8f0f0',
      sky: ['#5e86a8', '#7a9abc', '#9cb4cc', '#c6d4da', '#e2e6dc'],
      ground: ['#8a8272', '#7a7264', '#5e584c'], path: '#a89e8c',
      hillC: '#4e6a52', cloud: '#f4f6f0', marks: ['brickGables', 'chalkCliff', 'galeas', 'hawthorn'] },
    ch27: { // Tyrstinggaard 1875: an East Jutland tenant farm in late autumn
      day: true, noSnow: true,
      sky: ['#7e7e88', '#92868c', '#a89896', '#c2ae9c', '#d8c4b0'],
      ground: ['#8a6a4a', '#7a5c40', '#5e4630'], path: '#a88a68',
      hillC: '#5e6a4a', cloud: '#e4d8c8', marks: ['thatchBarn', 'hawthorn'],
      stueB: 'tyrstingStue', barnB: 'tyrstingBarn' },
    ch29: { // Magleby 1665-1719: thatch cottages along the village street, the church by the fields
      day: true, noSnow: true, noStars: true, noHouses: true, noWorks: true,
      sky: ['#6e8ea8', '#8aa2b8', '#a8bcd0', '#c8d6dc', '#e2e6dc'],
      ground: ['#7e8a5e', '#6e7a50', '#565e3c'], path: '#a89870',
      hillC: '#4e6a4a', cloud: '#f0f2ea', marks: ['thatchRow', 'churchFar', 'fieldWall'] },
    ch30: { // Nybøl 5 November 1940: a grey census morning, bare elms and the hen run
      day: true, noSnow: true, tuftC: '#5e5638', tuftC2: '#6e6a44',
      sky: ['#6e6e7a', '#7e7e8a', '#92929c', '#a8a8b0', '#c2c2c4'],
      ground: ['#6e5a44', '#5e4c3a', '#463828'], path: '#8a7c68',
      hillC: '#5e5a4e', cloud: '#d8d8da', marks: ['henhouse', 'bareTrees', 'thatchBarn'] },
    ch31: { // Herlufmagle januar 1893: Viborggaard under frost, bare elms and the manor park
      day: true, noSnow: true,
      sky: ['#5e6a7a', '#7a8698', '#9aa6b8', '#c2ccd8', '#e2e6ea'],
      ground: ['#6e6a5e', '#5e5c50', '#4a483e'], path: '#8a8272',
      hillC: '#4a524a', cloud: '#d8d8d8', marks: ['manorFar', 'avenue', 'bareTrees'],
      stueB: 'herlufmagleStue', barnB: 'herlufmagleLaenge' },
    ch32: { // Fuglslev sommer 1803: ripening grain, the yellow-brick farm and its smoking smithy
      day: true,
      sky: ['#5e86a8', '#80a2bc', '#a6c2d0', '#cee0e2', '#eceded'],
      ground: ['#8a8a48', '#7a7e42', '#5e6434'], path: '#c2b28a',
      hillC: '#5e7a52', cloud: '#f6f8f6', marks: ['thatchBarn', 'hawthorn', 'churchFar', 'grainField'],
      stueB: 'fuglslevHouse', barnB: 'fuglslevSmithy' },
    ch33: { // Tønsberg efterår 1790: a Norwegian harbour town under a still, grey sky
      day: true, noSnow: true,
      sky: ['#4e6a7e', '#6e8696', '#8ea2ae', '#b2c2c8', '#d8dede'],
      sea: true, seaC: '#3a5a70', seaHi: '#9ab4bc', foam: '#e2e8e6',
      ground: ['#6e6a60', '#5e5c52', '#4a4a42'], path: '#8a8272',
      hillC: '#4a5248', cloud: '#e2e4e4', marks: ['galeas', 'bareTrees', 'hawthorn'],
      coastB: 'tonsbergTrek', coastX: 196, town: { c: '#7a7c7a' } }
  };
  // Far manor wing for the manor chapters (Vosnæsgaard, Herlufmagle).
  function manorFar(ctx, V) {
    if (!inView(V, -80, 240)) return;
    const x = X(V, 90), y = V.horizon - 26, w = 150;
    band(ctx, x, y, w, 22, '#e4dcc4');
    band(ctx, x, y, w, 3, '#f2ecda'); band(ctx, x, y + 19, w, 3, '#c8bca0');
    for (let i = 0; i < 7; i++) band(ctx, x + 10 + i * 20, y + 6, 5, 9, '#8a8474');
    band(ctx, x - 3, y - 6, w + 6, 6, '#a8503e'); band(ctx, x - 3, y - 6, w + 6, 2, '#c4604e');
    band(ctx, x - 3, y - 1, w + 6, 1, '#6e3a2c');
  }
  function stoneGate(ctx, V) {
    const x = X(V, 605);
    if (x > V.w + 10 || x < -10) return;
    const y = V.wl - 10;
    band(ctx, x, y - 12, 5, 12, '#9a9488'); band(ctx, x, y - 12, 5, 2, '#b2aca0');
    band(ctx, x + 22, y - 12, 5, 12, '#9a9488'); band(ctx, x + 22, y - 12, 5, 2, '#b2aca0');
    band(ctx, x, y - 13, 5, 2, '#8a8478'); band(ctx, x + 22, y - 13, 5, 2, '#8a8478');
    for (let i = 0; i < 4; i++) band(ctx, x + 5, y - 11 + i * 2, 17, 1, '#8a7a5a');
  }
  // palms with curved trunks and ragged fronds
  function palm(ctx, V, wx, h, lean, seed) {
    const x = X(V, wx); if (x < -30 || x > V.w + 30) return;
    const yb = V.wl - 2;
    for (let i = 0; i < h; i++) {
      const t = i / h, xx = Math.round(x + lean * t * t);
      band(ctx, xx, yb - 1 - i, 2, 1, '#7a6248');
      if (i % 5 === 2) band(ctx, xx - 1, yb - 1 - i, 1, 1, '#5e4a34');
    }
    const tx = Math.round(x + lean), ty = yb - h;
    for (let a = 0; a < 6; a++) {
      const dx = a < 3 ? -1 : 1, len = 7 + (a % 3) * 2;
      for (let i = 0; i < len; i++) {
        const fx = tx + dx * i * 2, fy = ty + Math.round((i * i) / len) - (i > len - 3 ? 1 : 0);
        band(ctx, fx, fy - 1, 2, 1, a % 2 ? '#3e6a3e' : '#4e7a46');
        if (i === len - 2) band(ctx, fx + dx, fy, 2, 1, '#3e5e38');
      }
    }
    band(ctx, tx - 2, ty + 1, 4, 2, '#6a5a3a');  // coconut cluster
    band(ctx, tx - 1, ty + 2, 1, 1, '#8a744e');
  }
  function palms(ctx, V) {
    palm(ctx, V, 150, 30, 6, 1); palm(ctx, V, 200, 24, -5, 2);
    palm(ctx, V, 520, 32, 7, 3); palm(ctx, V, 555, 22, -6, 4);
    palm(ctx, V, V.ww - 40, 26, 5, 5);
  }
  // the ruined windmill tower of the sugar estate
  function sugarMill(ctx, V) {
    const x = X(V, 640); if (x < -60 || x > V.w + 60) return;
    const yb = V.horizon + 2;
    for (let i = 0; i < 34; i++) {
      const w = 30 - Math.round(i * 0.28);
      band(ctx, x - w / 2, yb - i, w, 1, i > 24 ? '#b0a488' : '#9a8e72');
      band(ctx, x - w / 2, yb - i, 1, 1, '#7a7060'); band(ctx, x + w / 2 - 1, yb - i, 1, 1, '#7a7060');
    }
    // broken rim
    for (let k = -12; k <= 12; k += 3) band(ctx, x + k, yb - 34 - (Math.abs(k) % 5), 2, 2, '#8a8068');
    band(ctx, x - 4, yb - 22, 8, 8, '#2a2418');  // dark opening
  }
  function fieldWall(ctx, V) {
    const y = V.wl - 6, x0 = X(V, 300), x1 = X(V, 690);
    if (x1 < 0 || x0 > V.w) return;
    for (let x = Math.max(0, x0); x < Math.min(V.w, x1); x += 1) {
      band(ctx, x, y, 1, 6, (x % 9 < 5) ? '#a8a094' : '#948c80');
      if (x % 12 === 0) band(ctx, x, y - 1, 4, 1, '#b4ac9e');
    }
    for (let wx = Math.max(x0, 0) + 2; wx < Math.min(V.w, x1) - 2; wx += 7)
      if (V.noise(wx * 1.3) > 0.72) band(ctx, wx, y - 3, 1, 3, '#4e7a42');  // cane tufts
  }
  function yerbaRows(ctx, V) {
    for (let r = 0; r < 3; r++) {
      const y = V.wl - 4 - r * 7, y0 = V.horizon + 4 + r * 9;
      for (let wx = 40 + r * 12; wx < V.ww - 20; wx += 11) {
        const x = Math.round(wx - V.cam * (0.75 + r * 0.08));
        if (x < -4 || x > V.w + 4) continue;
        const h = 4 + (V.noise(wx * 2.1 + r) > 0.5 ? 1 : 0);
        band(ctx, x, y0 - h, 6, h, r % 2 ? '#3e6a3e' : '#4a7a46');
        band(ctx, x + 1, y0 - h - 1, 3, 1, '#5e8a54');
      }
    }
  }
  function araucaria(ctx, V) {
    const x = X(V, 430); if (x < -20 || x > V.w + 20) return;
    const yb = V.horizon + 4;
    band(ctx, x, yb - 26, 2, 26, '#6a5a3e');
    for (let i = 0; i < 6; i++) {
      const w = 12 + i * 3, y = yb - 24 + i * 4;
      band(ctx, x + 1 - w / 2, y, w, 2, '#2e5e38');
      band(ctx, x + 1 - w / 2, y, w, 1, '#3e7248');
    }
    band(ctx, x - 1, yb - 28, 4, 3, '#3e7248');
  }
  function missionFar(ctx, V) {
    if (!inView(V, 700, 60)) return;
    const x = X(V, 700), y = V.horizon - 14;
    band(ctx, x, y, 26, 14, '#d8d0bc'); band(ctx, x - 2, y - 4, 30, 4, '#c2b8a0');
    band(ctx, x + 10, y - 9, 5, 9, '#d8d0bc'); band(ctx, x + 9, y - 11, 7, 2, '#8a8068');
    band(ctx, x + 12, y - 8, 1, 6, '#2e2a22');
  }
  function headframe(ctx, V) {
    const x = X(V, 560); if (x < -50 || x > V.w + 50) return;
    const yb = V.wl - 2;
    // trestle legs
    for (let i = 0; i < 3; i++) {
      band(ctx, x - 14 + i * 12, yb - 26 - i * 6, 2, 10 + i * 6, '#5e4a34');
      band(ctx, x + 13 - i * 12, yb - 26 - i * 6, 2, 10 + i * 6, '#4e3e2c');
    }
    band(ctx, x - 16, yb - 26, 32, 2, '#6e5840');
    // the wheel above the shaft
    band(ctx, x - 5, yb - 40, 10, 12, '#3a3228');
    band(ctx, x - 4, yb - 39, 8, 10, '#2a241e');
    for (let r = 0; r < 10; r += 3) { band(ctx, x - 4 + (r % 2) * 6, yb - 39 + r, 2, 1, '#5a5248'); band(ctx, x - 4, yb - 39 + r, 8, 1, r % 2 ? '#443c34' : '#2a241e'); }
    band(ctx, x - 6, yb - 42, 12, 2, '#1a1614');
    // cable down the shaft
    band(ctx, x, yb - 30, 1, 16, '#26221e');
    band(ctx, x - 10, yb - 2, 20, 2, '#3a342c');  // shaft mouth
  }
  function shackRow(ctx, V) {
    for (let i = 0; i < 3; i++) {
      const x = X(V, 120 + i * 150), yb = V.wl - 2;
      if (x < -70 || x > V.w + 70) continue;
      const w = 56 + (i % 2) * 10, h = 30 - (i % 2) * 3;
      band(ctx, x, yb - h, w, h, i % 2 ? '#8a8878' : '#7a7468');
      for (let c = 0; c < w; c += 5) band(ctx, x + c, yb - h, 1, h, '#6a6458');   // corrugated
      band(ctx, x - 3, yb - h - 5, w + 6, 5, '#5e584c'); band(ctx, x - 3, yb - h - 5, w + 6, 1, '#767062');
      band(ctx, x + 8, yb - 26, 10, 26, '#2e2824');                              // doorway
      band(ctx, x + w - 16, yb - h + 6, 6, 6, '#3e3a34'); band(ctx, x + w - 16, yb - h + 6, 6, 1, '#5e584c');
    }
  }
  function mullock(ctx, V) {
    const x = X(V, 420);
    if (x < -80 || x > V.w + 80) return;
    const yb = V.wl - 2;
    for (let i = 0; i < 3; i++) {
      const mx = x + (i - 1) * 40, w = 34 + i * 8;
      for (let r = 0; r < 9; r++) band(ctx, mx - w / 2 + (8 - r) * 2, yb - 9 + r, w - (8 - r) * 4, 1, r % 2 ? '#8a8074' : '#7a7268');
    }
    // the open pit: a grey bowl cut into red ground
    const px = x + 8, pw = 46;
    for (let r = 0; r < 12; r++) {
      const w = pw - r * 3;
      band(ctx, px - w / 2, yb - 12 + r, w, 1, r < 4 ? '#9a8e80' : '#6e6458');
    }
    band(ctx, px - pw / 2, yb - 13, pw, 1, '#b0a494');
  }
  // Copenhagen after the bombardment: three roofless gables with the fires
  // still burning inside. Backlit by the glow of the fires behind them, with
  // ember-lit ragged tops and burning window mouths, so they read against the
  // night instead of sinking into it.
  function burntGables(ctx, V) {
    const x0 = X(V, 250);
    if (x0 > V.w || x0 < -260) return;
    const yb = V.wl - 2, fl = flicker(V, 7);
    // the glow of the fires behind the row: stepped bands rising off the ground
    const glowC = ['#33222e', '#46262c', '#5e2e28'], gw = 78 * 3 + 10;
    for (let c = 0; c < gw; c += 2) {   // a ragged plume of firelight, highest where the fires are
      const u = c / gw, hgt = Math.round((34 + 26 * Math.sin(u * Math.PI)) * (0.85 + 0.15 * Math.sin(c * 0.31 + V.t * 1.3)) + V.noise(c * 1.7) * 6);
      for (let b = 0; b < 3; b++) { const hh = Math.round(hgt * [1, 0.72, 0.48][b]); band(ctx, x0 - 14 + c, yb - hh, 2, hh, glowC[b]); }
    }
    for (let i = 0; i < 3; i++) {
      const x = x0 + i * 78, w = 58, h = 44 - (i % 2) * 6;
      const wall = i === 1 ? '#3e322c' : '#4a3c32', dark = '#2a221e';
      band(ctx, x, yb - h, w, h, wall);
      for (let r = 2; r < h; r += 3) band(ctx, x, yb - h + r, w, 1, dark);   // brick courses
      // roofless ragged gable, its broken top edge lit by the fire behind
      for (let c = 0; c <= w / 2; c++) {
        const t = yb - h - Math.max(0, 10 - c * 2) - (V.noise(i * 31 + c) > 0.7 ? 1 : 0);
        band(ctx, x + c, t, 1, yb - h - t + 2, wall); band(ctx, x + w - 1 - c, t, 1, yb - h - t + 2, wall);
        const ember = V.noise(i * 17 + c * 3) > 0.45 ? '#e07a3a' : '#a8482a';
        band(ctx, x + c, t, 1, 1, ember); band(ctx, x + w - 1 - c, t, 1, 1, V.noise(i * 13 + c) > 0.5 ? '#e07a3a' : '#a8482a');
      }
      // window mouths with the fire still in them
      [[4, 8, 3, 6], [w - 12, 10, 4, 7], [w / 2 - 2, 14, 4, 8]].forEach(([dx, dy, ww, hh], k) => {
        band(ctx, x + dx - 1, yb - h + dy - 1, ww + 2, hh + 2, '#1a1412');
        band(ctx, x + dx, yb - h + dy + (hh >> 1), ww, hh - (hh >> 1), fl > 0.5 ? '#e88a3a' : '#c8642e');
        band(ctx, x + dx, yb - h + dy, ww, hh >> 1, '#6a2a20');
      });
      for (let k = 0; k < 6; k++) band(ctx, x + 6 + V.noise(i * 9 + k) * (w - 12), yb - h + 2 + k * 3, 2, 1, '#221a14');   // soot
      // embers glowing in the rubble at its foot
      for (let k = 0; k < 5; k++) band(ctx, x + 4 + Math.floor(V.noise(i * 7 + k) * (w - 8)), yb - 1, 2, 1, (k + Math.floor(V.t * 3)) % 3 ? '#a8482a' : '#f0a040');
      if (V.lamps) V.lamps.push({ x: x + w / 2, y: yb, r: 0, pool: w / 2 + 8, up: 8 });   // the embers light the street in front
    }
    // smoke still rising, lit from below
    for (let k = 0; k < 5; k++) {
      const sx = x0 + 78 + 20 + Math.sin(V.t * 0.6 + k) * 3, sy = V.wl - 54 - k * 9;
      band(ctx, sx, sy, 3, 3, k % 2 ? '#4a3e44' : '#5a4a4e');
      band(ctx, sx, sy + 2, 3, 1, '#7a4a3a');
    }
  }
  function rampartCannon(ctx, V) {
    const x = X(V, 660); if (x < -60 || x > V.w + 60) return;
    const yb = V.wl - 4;
    // earthen bank with stone face
    for (let r = 0; r < 12; r++) band(ctx, x - 40 + r * 2, yb - r, 80 - r * 4, 1, r < 5 ? '#5e6a3e' : '#6e6252');
    band(ctx, x - 36, yb, 72, 2, '#8a7c68');
    // gun on the crest
    band(ctx, x - 10, yb - 15, 20, 3, '#2e2a28'); band(ctx, x + 6, yb - 17, 8, 3, '#1e1c1a');
    band(ctx, x - 8, yb - 12, 3, 3, '#3a352e'); band(ctx, x + 5, yb - 12, 3, 3, '#3a352e');
    band(ctx, x - 12, yb - 14, 4, 2, '#4a443c');
  }
  function smokeNight(ctx, V) {
    for (let k = 0; k < 7; k++) {
      const sx = Math.round(340 + k * 60 + Math.sin(V.t * 0.4 + k * 2) * 6 - V.cam * 0.85);
      const sy = Math.round(V.horizon * 0.35 + k * 5);
      band(ctx, sx, sy, 3, 2, k % 2 ? '#3c3a4a' : '#464454');
      band(ctx, sx + 2, sy - 2, 2, 2, '#3c3a4a');
    }
    // ember glow low over the ruins
    ctx.save(); ctx.globalAlpha = 0.10 + 0.05 * flicker(V, 3);
    ctx.fillStyle = '#d86a3a';
    ctx.fillRect(0, V.horizon - 8, V.w, 8);
    ctx.restore();
  }
  function bastion(ctx, V) {
    const x = X(V, 480); if (x < -120 || x > V.w + 120) return;
    const yb = V.wl - 2;
    band(ctx, x - 70, yb - 20, 140, 20, '#6e6a5c');
    for (let r = 0; r < 6; r++) band(ctx, x - 70, yb - 18 + r * 3, 140, 1, '#5e5a4e');
    band(ctx, x - 74, yb - 22, 148, 4, '#7e7a6c');  // turf cap
    band(ctx, x - 74, yb - 22, 148, 1, '#8ea06a');
    // gun embrasure + fence
    band(ctx, x - 8, yb - 14, 14, 8, '#26241f');
    for (let i = 0; i < 8; i++) band(ctx, x - 60 + i * 15, yb - 24, 1, 4, '#4a4438');
  }
  function fortressTowerFar(ctx, V) {
    const x = X(V, 640); if (x < -70 || x > V.w + 70) return;
    fortressTowerAt(ctx, V, x);
  }
  function fortressTowerAt(ctx, V, x) {
    const yb = V.wl - 2;
    // sandstone tower with corner bastion
    for (let r = 0; r < 52; r++) {
      const w = 46 - Math.round(r * 0.18);
      band(ctx, x - w / 2, yb - r, w, 1, '#b0a88e');
      band(ctx, x - w / 2, yb - r, 2, 1, '#8e8872');
    }
    for (let r = 0; r < 52; r += 6) band(ctx, x - 18, yb - r, 36, 1, '#9a927a');
    // windows
    for (let r = 8; r < 46; r += 12) { band(ctx, x - 3, yb - r - 6, 5, 7, '#2a2620'); band(ctx, x + 8, yb - r - 6, 5, 7, '#2a2620'); }
    // copper spire with the weather vane
    for (let r = 0; r < 14; r++) band(ctx, x - (8 - r / 2), yb - 52 - r, 16 - r, 1, r < 7 ? '#4e6a5e' : '#3e5a50');
    band(ctx, x, yb - 70, 1, 6, '#1e1c1a'); band(ctx, x - 3, yb - 68, 6, 1, '#1e1c1a');
    band(ctx, x - 2, yb - 56, 4, 4, '#5a7268');
  }
  function fortressTower(ctx, V) {
    const x = X(V, 130); if (x < -70 || x > V.w + 70) return;
    fortressTowerAt(ctx, V, x);
  }
  function galeas(ctx, V) {
    const x = Math.round(560 - V.cam * 0.82); if (x < -60 || x > V.w + 60) return;
    const y = V.horizon + 6;
    band(ctx, x - 22, y, 44, 4, '#4a3628'); band(ctx, x - 22, y + 4, 44, 2, '#382a20');
    band(ctx, x + 16, y - 2, 8, 2, '#4a3628');                    // bow
    band(ctx, x, y - 34, 1, 34, '#38302a'); band(ctx, x - 12, y - 26, 1, 26, '#38302a'); // masts
    band(ctx, x - 6, y - 30, 6, 12, '#d8d4c4'); band(ctx, x + 1, y - 26, 5, 10, '#c8c4b4');
    band(ctx, x - 17, y - 22, 5, 8, '#c8c4b4');
    band(ctx, x - 12, y - 30, 12, 1, '#3a322c');                  // yard
    for (let i = 0; i < 4; i++) band(ctx, x + 2 + i * 3, y - 32 + i, 1, 3 + i, '#2e2a26');
  }
  function brickGables(ctx, V) {
    const x0 = X(V, 210);
    if (x0 > V.w || x0 < -300) return;
    for (let i = 0; i < 4; i++) {
      const x = x0 + i * 72, yb = V.wl - 2, w = 54, h = 58 - (i % 2) * 10;
      const wc = i % 2 ? '#8a5a3c' : '#9a6a48';
      band(ctx, x, yb - h, w, h, wc);
      for (let r = 0; r < h; r += 3) band(ctx, x, yb - h + r + (r / 3) % 2, w, 1, '#7a4e32');
      // stepped gable
      for (let c = 0; c <= w / 2; c += 2) band(ctx, x + c, yb - h - Math.max(0, 14 - c * 1.4), 2, 2, wc);
      for (let c = 0; c <= w / 2; c += 2) band(ctx, x + w - 2 - c, yb - h - Math.max(0, 14 - c * 1.4), 2, 2, wc);
      band(ctx, x + 6, yb - h + 10, 8, 10, '#2e2824'); band(ctx, x + w - 14, yb - h + 12, 8, 10, '#2e2824');
      band(ctx, x + w / 2 - 4, yb - h - 6, 8, 6, '#c8b8a0');   // hoist beam loft
    }
  }
  function printshop(ctx, V) {
    const x = X(V, 430); if (x < -80 || x > V.w + 80) return;
    const yb = V.wl - 2;
    band(ctx, x, yb - 40, 64, 40, '#b8a878'); band(ctx, x, yb - 40, 64, 3, '#d0c290');
    band(ctx, x + 26, yb - 28, 12, 28, '#3a3228');                // the workshop door
    band(ctx, x + 26, yb - 28, 12, 1, '#c8b070');
    band(ctx, x + 8, yb - 30, 10, 12, '#f2d88a'); band(ctx, x + 46, yb - 30, 10, 12, '#f2d88a');
    band(ctx, x + 8, yb - 30, 10, 1, '#6a5a3a'); band(ctx, x + 46, yb - 30, 10, 1, '#6a5a3a');
    // the wrought-iron sign bracket with a blank plate
    band(ctx, x + 32, yb - 44, 1, 6, '#26241e'); band(ctx, x + 32, yb - 44, 14, 1, '#26241e');
    band(ctx, x + 38, yb - 43, 1, 5, '#26241e');
    band(ctx, x + 36, yb - 40, 10, 7, '#e8e0cc'); band(ctx, x + 36, yb - 40, 10, 1, '#c8c0a8');
    // warm light on the pavement
    ctx.save(); ctx.globalAlpha = 0.14;
    ctx.fillStyle = '#f2d88a'; ctx.fillRect(x - 4, yb - 2, 74, 4);
    ctx.restore();
  }
  function gasLamps(ctx, V) {
    lampPost(ctx, V, 140, true); lampPost(ctx, V, 330, true); lampPost(ctx, V, 560, false);
  }
  function nightWindows(ctx, V) {
    // a couple of lit windows high in the dark gables
    for (let i = 0; i < 4; i++) {
      const x = Math.round(120 + i * 90 - V.cam);
      if (x < -10 || x > V.w + 10) continue;
      band(ctx, x, V.wl - 40 + (i % 2) * 8, 6, 7, '#f2c86a');
      band(ctx, x, V.wl - 40 + (i % 2) * 8, 6, 1, '#d8a850');
    }
  }
  function thatchBarn(ctx, V) {
    const x = X(V, 620); if (x < -80 || x > V.w + 80) return;
    const yb = V.wl - 2;
    band(ctx, x, yb - 28, 58, 20, '#d8c878');
    for (let r = 0; r < 28; r += 2) band(ctx, x, yb - 28 + r, 58, 1, '#c2b060');
    for (let r = 0; r < 12; r++) {
      const w = 58 + r * 2;
      band(ctx, x - r, yb - 40 + r, w, 1, r % 2 ? '#c8a85a' : '#b8984e');
    }
    band(ctx, x - 2, yb - 41, 62, 1, '#8a7440');
    band(ctx, x + 10, yb - 27, 12, 27, '#5e4a34');  // barn door
    band(ctx, x, yb, 58, 3, '#8a8478');            // stone plinth
  }
  function hawthorn(ctx, V) {
    const x = X(V, 380); if (x < -20 || x > V.w + 20) return;
    const yb = V.wl - 2;
    band(ctx, x, yb - 10, 2, 10, '#5e4a38');
    // wind-bent crown
    for (let i = 0; i < 8; i++) {
      const cx = x + i * 2 - 2, cy = yb - 12 - Math.round(Math.sin(i * 0.8) * 3) - (i > 4 ? 3 : 0);
      band(ctx, cx, cy, 3, 2, i % 2 ? '#4e6a3e' : '#5e7a4a');
    }
    band(ctx, x + 4, yb - 14, 4, 2, '#6a8a54');
  }
  function heathMounds(ctx, V) {
    for (let i = 0; i < 10; i++) {
      const wx = 30 + i * 65, x = Math.round(wx - V.cam * 0.9);
      if (x < -30 || x > V.w + 30) continue;
      const y = V.horizon + 6 + (i % 3) * 8, w = 30 + (i % 3) * 10;
      for (let r = 0; r < 5; r++) band(ctx, x + (4 - r) * 3, y + r, w - (4 - r) * 6, 1, r % 2 ? '#6e5e6a' : '#7e6e76');
      band(ctx, x + 12, y, w - 24, 1, '#8e7e86');   // grass-grown crown
    }
  }
  function peatStack(ctx, V) {
    const x = X(V, 470); if (x < -40 || x > V.w + 40) return;
    const yb = V.wl - 2;
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 6 - r; c++)
        band(ctx, x + c * 6, yb - 4 - r * 4, 5, 3, '#3a3028');
    band(ctx, x - 1, yb - 18, 1, 14, '#6a5e46'); band(ctx, x + 29, yb - 18, 1, 14, '#6a5e46');
  }
  function waterMill(ctx, V) {
    const x = X(V, 250); if (x < -90 || x > V.w + 90) return;
    const yb = V.wl - 2;
    band(ctx, x - 34, yb - 34, 68, 34, '#5e4634');
    for (let c = 0; c < 68; c += 6) band(ctx, x - 34 + c, yb - 34, 1, 34, '#4e3a2a');
    for (let r = 0; r < 14; r++) {
      const w = 50 + r * 2;   // the roof widens down to its eaves
      band(ctx, x - w / 2, yb - 48 + r, w, 1, r % 2 ? '#8a4434' : '#7a3828');
    }
    band(ctx, x - 12, yb - 27, 10, 27, '#3a2c22');  // mill door
    band(ctx, x + 18, yb - 26, 8, 9, '#f2d88a'); band(ctx, x + 18, yb - 26, 8, 1, '#4a3a2a');
    // the undershot wheel in the river band
    const wy = yb + 4;
    for (let a = 0; a < 8; a++) {
      const px = x + 46 + Math.round(Math.cos(a * Math.PI / 4 + V.t * 0.8) * 12);
      const py = wy - 10 + Math.round(Math.sin(a * Math.PI / 4 + V.t * 0.8) * 10);
      band(ctx, px, py, 2, 2, '#3a3028');
    }
    band(ctx, x + 44, wy - 11, 6, 1, '#2a241e');
  }
  function factoryHall(ctx, V) {
    const x = X(V, 640); if (x < -120 || x > V.w + 120) return;
    const yb = V.horizon + 3;
    band(ctx, x - 70, yb - 34, 140, 34, '#a8503e');
    for (let r = 0; r < 34; r += 3) band(ctx, x - 70, yb - 34 + r + (r / 3) % 2, 140, 1, '#8e4234');
    for (let c = 0; c < 8; c++) band(ctx, x - 60 + c * 16, yb - 26, 6, 14, '#e8dcbe');
    band(ctx, x - 72, yb - 36, 144, 2, '#6e3028');
    // saw-tooth roofline
    for (let c = 0; c < 140; c += 10) band(ctx, x - 70 + c, yb - 38 - (c % 20 < 10 ? 0 : 2), 10, 2, '#5e3a30');
    // chimney with faint smoke
    band(ctx, x + 52, yb - 62, 10, 28, '#8e4a3a'); band(ctx, x + 52, yb - 62, 10, 2, '#6e382c');
    for (let k = 0; k < 4; k++) band(ctx, x + 55 + Math.sin(V.t * 0.5 + k) * 2, yb - 70 - k * 6, 4, 3, k % 2 ? '#a8a4a0' : '#b8b4b0');
  }
  function avenue(ctx, V) {
    for (let i = 0; i < 5; i++) treeRow(ctx, V, 90 + i * 130, 110 + i * 130, V.horizon + 2, 0.9, '#4e6a3e', '#3e5a34', i * 3);
  }
  function grainField(ctx, V) {
    const y = V.wl - 30;
    for (let wx = Math.floor(V.cam * 0.88 / 2) * 2; wx < V.cam * 0.88 + V.w; wx += 2) {
      const x = Math.round(wx - V.cam * 0.88);
      const sw = Math.round(Math.sin(V.t * 1.2 + wx * 0.09));
      band(ctx, x + sw, y, 1, 6 + (wx % 3), V.noise(wx * 0.4) > 0.5 ? '#c8a852' : '#b89848');
    }
  }

  /* ---- landmarks for chapters 25-30: Bangkok, Møn, Magleby, Nybøl 1940 ---- */
  // Bangkok 1912: creosoted poles with a crossarm; two sagging wires between them
  function powerLines(ctx, V) {
    const yb = V.wl - 2;
    for (let i = 0; i < 3; i++) {
      const x = X(V, 150 + i * 210);
      if (x < -40 || x > V.w + 40) continue;
      const top = yb - 52;
      band(ctx, x, top, 3, 52, '#4e3e30'); band(ctx, x, top, 3, 2, '#3e3024');
      band(ctx, x - 9, top + 3, 21, 2, '#4e3e30');        // crossarm
      band(ctx, x - 8, top + 5, 2, 2, '#3e3024'); band(ctx, x + 6, top + 5, 2, 2, '#3e3024');
      band(ctx, x + 9, top + 6, 1, 10, '#26221e');        // drop wire toward a roof
    }
    for (let i = 0; i < 2; i++) {
      const x1 = X(V, 150 + i * 210), x2 = X(V, 360 + i * 210);
      if (x1 < -40 || x2 < 0 || x2 > V.w + 40 || x2 <= x1) continue;
      for (let t = 0; t <= 24; t++) {
        const px = Math.round(x1 + (x2 - x1) * t / 24);
        const sag = Math.round(Math.sin(Math.PI * t / 24) * 5);
        band(ctx, px, V.wl - 50 + sag + (i ? 1 : 0), 2, 1, '#26221e');
      }
    }
  }
  // Bangkok: a Siamese Tramway wagon far down the street, trolley pole up
  function tramway(ctx, V) {
    const x = X(V, 470); if (x < -80 || x > V.w + 80) return;
    const y = V.horizon + 2;
    band(ctx, x - 26, y - 12, 52, 12, '#5a6a5e');
    band(ctx, x - 26, y - 12, 52, 2, '#6a7a6e');
    band(ctx, x - 26, y, 52, 1, '#2e2824');
    for (let i = 0; i < 4; i++) band(ctx, x - 20 + i * 11, y - 8, 6, 5, '#c8d8dc');
    band(ctx, x - 26, y - 16, 2, 5, '#3a322a'); band(ctx, x - 24, y - 22, 1, 7, '#3a322a');
  }
  // Bangkok: a rice barge with mast and a small steam launch on the river band
  function riverBarge(ctx, V) {
    const x = X(V, 90);
    if (x < -70 || x > V.w + 70) return;
    const y = V.horizon - 1;
    band(ctx, x - 18, y, 36, 3, '#4a3628');
    band(ctx, x - 12, y - 3, 22, 3, '#5e4a36');
    band(ctx, x + 4, y - 14, 1, 14, '#3a322a');
    band(ctx, x - 2, y - 9, 6, 4, '#d8d0bc');
    const lx = X(V, 620);
    if (lx < V.w + 60 && lx > -60) {
      band(ctx, lx - 8, y, 16, 2, '#3e4440');
      band(ctx, lx + 2, y - 6, 2, 6, '#26221e');
      for (let k = 0; k < 3; k++) band(ctx, lx + 3 + Math.round(Math.sin(V.t * 0.6 + k) * 2), y - 9 - k * 3, 3, 2, k % 2 ? '#a8a4a0' : '#b8b4b0');
    }
  }
  // Møn: the white chalk cliff — one solid mass along the horizon with a
  // green cap, vertical striations and a debris fan meeting the sea band
  function chalkCliff(ctx, V) {
    const x0 = X(V, 240);
    if (x0 > V.w + 320 || x0 < -320) return;
    const base = V.horizon, W = 300;
    for (let c = 0; c < W; c++) {
      const t = c / W;
      const h = Math.round(10 + 14 * Math.sin(Math.PI * t));
      const x = x0 + c;
      band(ctx, x, base - h, 1, h + 2, c % 7 < 5 ? '#ecead8' : '#dcd8c4');
      band(ctx, x, base - h, 1, 3, '#5e7a4a');
      if (c % 23 === 0) band(ctx, x, base - h + 4, 1, Math.max(2, h - 8), '#c8c2b2');
    }
    band(ctx, x0, base, W, 2, '#c8c2b2');
  }
  // Magleby 1665-1719: a row of low thatched cottages along the village street
  function thatchRow(ctx, V) {
    const x0 = X(V, 160);
    if (x0 > V.w || x0 < -280) return;
    for (let i = 0; i < 3; i++) {
      const x = x0 + i * 92, yb = V.wl - 2, w = 64, h = 32 + (i % 2) * 4;
      band(ctx, x, yb - h, w, h, i % 2 ? '#c2b088' : '#d8c898');
      for (let r = 0; r < 12; r++) {
        const rw = w + r * 2;
        band(ctx, x - r, yb - h - 12 + r, rw, 1, r % 2 ? '#c8a85a' : '#b8984e');
      }
      band(ctx, x - 2, yb - h - 13, w + 4, 1, '#8a7440');
      band(ctx, x + 8, yb - 27, 10, 27, '#4e3a28');
      band(ctx, x + 40, yb - 14, 9, 9, '#f2e2b8'); band(ctx, x + 40, yb - 14, 9, 1, '#5e4a34');
      band(ctx, x, yb, w, 2, '#8a8478');
    }
  }
  // Nybøl 1940: a board henhouse with nest-box window and a wire run
  function henhouse(ctx, V) {
    const x = X(V, 600); if (x < -60 || x > V.w + 60) return;
    const yb = V.wl - 2;
    band(ctx, x, yb - 16, 34, 16, '#5e4632');
    for (let r = 0; r < 10; r++) band(ctx, x - 2 - r, yb - 26 + r, 38 + r * 2, 1, r % 2 ? '#8a7448' : '#7a6440');
    band(ctx, x - 3, yb - 27, 42, 1, '#4a3e28');
    band(ctx, x + 4, yb - 10, 8, 10, '#26221e');            // the dark doorway
    band(ctx, x + 20, yb - 11, 7, 6, '#f2e2b8');            // the nest-box window
    for (let i = 0; i < 5; i++) band(ctx, x + 40 + i * 12, yb - 9, 1, 9, '#4e4438');
    for (let i = 0; i < 4; i++) band(ctx, x + 40, yb - 7, 48, 1, '#6e685c');
    for (let i = 0; i < 4; i++) band(ctx, x + 40, yb - 3, 48, 1, '#6e685c');
  }
  // Nybøl in November: dark trunks with a low lattice of bare branches
  function bareTrees(ctx, V) {
    for (let i = 0; i < 4; i++) {
      const x = X(V, 200 + i * 130);
      if (x < -20 || x > V.w + 20) continue;
      const yb = V.wl - 2, h = 30 + (i % 2) * 8;
      band(ctx, x, yb - h, 3, h, '#4e4034');
      for (let b = 0; b < 5; b++) {
        const by = yb - h + 4 + b * 5, w = h - b * 6;
        band(ctx, x - Math.round(w / 4), by, Math.round(w / 2), 1, '#4e4034');
        band(ctx, x + Math.round(w / 4), by - 2, 1, 3, '#3e3228');
        band(ctx, x - Math.round(w / 4) - 1, by - 2, 1, 3, '#3e3228');
      }
    }
  }

  const LMARK = { manorFar, stoneGate, palms, sugarMill, fieldWall, yerbaRows,
    araucaria, missionFar, headframe, shackRow, mullock, burntGables,
    rampartCannon, smokeNight, bastion, fortressTower, fortressTowerFar, galeas, brickGables,
    printshop, gasLamps, nightWindows, thatchBarn, hawthorn,
    powerLines, tramway, riverBarge, chalkCliff, thatchRow, henhouse, bareTrees,
    churchFar: (ctx, V) => churchFar(ctx, V, 540, 0.5),
    heathMounds, peatStack, waterMill, factoryHall, avenue, grainField };

  /* ---------- room painters ---------- */

  const ROOMS = {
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

  /* ---------- interiors ---------- */
  // Interiors are painted in world coordinates like the outdoor rooms; V.ww is
  // the room's width. A room narrower than the view is centred by the camera
  // (negative V.cam) and roomEnds() paints the darkness beyond its walls.
  function X(V, wx) { return Math.round(wx - V.cam); }
  function inView(V, x, w) { return x + w > -4 && x < V.w + 4; }
  function mod(a, m) { return ((a % m) + m) % m; }
  function glow(ctx, x, y, r, color, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color;
    disc(ctx, x, y, r); ctx.restore();
  }
  function flicker(V, seed) { return 0.5 + 0.5 * Math.sin(V.t * 9 + seed) * Math.sin(V.t * 5.3 + seed * 2); }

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
  function rug(ctx, V, wx, w, cols) {   // a rag rug (kludetæppe) on the floor
    const x = X(V, wx) - (w >> 1);
    if (!inView(V, x, w)) return;
    for (let c = 0; c < w; c += 3) band(ctx, x + c, V.wl + 1, 3, V.h - V.wl - 2, cols[(c / 3 | 0) % cols.length]);
    for (let c = 0; c < w; c += 2) band(ctx, x + c, V.h - 1, 1, 1, '#d8d0bc');
  }
  function basket(ctx, V, wx, fill) {   // a wicker basket on the floor
    const x = X(V, wx) - 6, wl = V.wl;
    band(ctx, x, wl - 7, 12, 7, '#a8864e'); for (let r = 1; r < 7; r += 2) band(ctx, x, wl - 7 + r, 12, 1, '#866638');
    band(ctx, x + 1, wl - 9, 10, 2, fill || '#c8c0b0'); band(ctx, x + 2, wl - 12, 1, 3, '#866638'); band(ctx, x + 9, wl - 12, 1, 3, '#866638'); band(ctx, x + 2, wl - 12, 8, 1, '#866638');
    band(ctx, x, wl, 12, 1, '#00000050');
  }
  function pail(ctx, V, wx, milk) {
    const x = X(V, wx) - 4, wl = V.wl;
    band(ctx, x, wl - 8, 8, 8, '#8a6a44'); band(ctx, x, wl - 7, 8, 1, '#4a4a52'); band(ctx, x, wl - 3, 8, 1, '#4a4a52');
    band(ctx, x + 1, wl - 8, 6, 1, milk ? '#f4efd8' : '#2a2018'); band(ctx, x + 1, wl - 8, 1, 8, '#9a7a50'); band(ctx, x, wl, 8, 1, '#00000050');
  }
  function shoes(ctx, V, wx, c) {
    const x = X(V, wx), wl = V.wl;
    band(ctx, x, wl - 2, 4, 2, c); band(ctx, x + 5, wl - 2, 4, 2, c); band(ctx, x, wl - 2, 1, 1, '#1a1410'); band(ctx, x + 5, wl - 2, 1, 1, '#1a1410');
  }
  function hook(ctx, V, wx, y, what) {   // things hanging on a peg: coat, harness, lantern
    const x = X(V, wx), wl = V.wl;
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
  function wallShelf(ctx, V, wx, y, w, items) {   // a shelf with bowls, jars or books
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
  function vase(ctx, x, y, col) {   // flowers on a sill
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

  const INTERIORS = {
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
  const CUT = {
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
  function inRoom(ctx, V, fn) {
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
  function cutaway(key, paint) {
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
  for (const k of Object.keys(INTERIORS)) ROOMS[k] = CUT[k] ? cutaway(k, INTERIORS[k]) : INTERIORS[k];

  /* ---------- critters (pixel maps facing right; bottom row on the ground) ---------- */
  const CRIT = {
    hen: {
      pal: { w: '#e8e0d0', W: '#b8ac98', r: '#c83a2a', k: '#1a1410', y: '#e0a030' },
      frames: {
        idle: ['.....r..', '....wwky', 'w...wwr.', 'wW.wwww.', '.WWwwww.', '..WWWW..', '..y..y..'],
        walk: ['.....r..', '....wwky', 'w...wwr.', 'wW.wwww.', '.WWwwww.', '..WWWW..', '.y....y.'],
        peck: ['........', '........', 'w.......', 'wW.wwww.', '.WWwwwwr', '..WWWwwk', '..y..y.y']
      }
    },
    cat: {
      pal: { k: '#2a2430', K: '#3e3646', e: '#a8d04a' },
      frames: {
        sit: ['.......k.k.', '.......kkk.', '.......kek.', '.k.....KKk.', 'kk..KKKKkk.', '.kKKKKKKkk.', '..kk.k.kk..'],
        flick: ['.......k.k.', '.k.....kkk.', 'kk.....kek.', 'k......KKk.', '...KKKKKkk.', '..KKKKKKkk.', '..kk.k.kk..'],
        walk: ['...........', '........k.k', '.k......kkk', 'k.......kek', '.kKKKKKKKk.', '..kkkkkkk..', '..k.k..k.k.'],
        walk2: ['...........', '........k.k', '.k......kkk', 'k.......kek', '.kKKKKKKKk.', '..kkkkkkk..', '.k..k.k..k.']
      }
    },
    dog: {
      pal: { b: '#8a5e3a', B: '#5e3e24', k: '#1a1410', l: '#a87848' },
      frames: {
        idle: ['B..............', '.B.......bbbbk.', '..B......bkbb..', '.B.....bbbbbb..', '.Bbbbbbbbbbbb..', '.Blbbbbbbbbbb..', '..bbbbbbbbbb...', '..bB.....bB....', '..bB.....bB....', '..B.......B....'],
        wag: ['.B.............', 'B.........bbbbk', '..B......bkbb..', '.B.....bbbbbb..', '.Bbbbbbbbbbbb..', '.Blbbbbbbbbbb..', '..bbbbbbbbbb...', '..bB.....bB....', '..bB.....bB....', '..B.......B....'],
        walk: ['B..............', '.B.......bbbbk.', '..B......bkbb..', '.B.....bbbbbb..', '.Bbbbbbbbbbbb..', '.Blbbbbbbbbbb..', '..bbbbbbbbbb...', '...bB....bB....', '...bB....bB....', '...B......B....']
      }
    },
    cow: {
      pal: { w: '#a85a3c', W: '#84442e', b: '#7a3a26', p: '#d89a8a', k: '#141010', h: '#e4dcc4' },  // red Danish dairy cow
      frames: {
        idle: ['.......................hh...hh', '........................bbbbb.', '.......................bbbbbb.', '...wwwwwwwwwwwwwwwwww.bbbbkbb.', '.wwwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbpppp', 'W.wwwwwwwwwwwwwwwwwbbbbbb.pppp', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbb.......', 'W.wwwwwwwwwwwwwwwwwwwww.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'k..WW.ww......ppppWW.ww.......', 'k..WW.ww......ppppWW.ww.......', '...WW.ww......p..pWW.ww.......', '...WW.ww..........WW.ww.......', '...WW.ww..........WW.ww.......', '...kk.kk..........kk.kk.......'],
        walk: ['.......................hh...hh', '........................bbbbb.', '.......................bbbbbb.', '...wwwwwwwwwwwwwwwwww.bbbbkbb.', '.wwwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbpppp', 'W.wwwwwwwwwwwwwwwwwbbbbbb.pppp', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbb.......', 'W.wwwwwwwwwwwwwwwwwwwww.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'k..WW.ww......ppppWW.ww.......', 'k..WW.ww......ppppWW.ww.......', '..WW...ww.....p..WW...ww......', '..WW...ww........WW...ww......', '..WW...ww........WW...ww......', '..kk...kk........kk...kk......'],
        graze: ['..............................', '..............................', '..............................', '...wwwwwwwwwwwwwwwwww.........', '.wwwwwwwwwwwwwwwwwwbbbb.......', 'W.wwwwwwwwwwwwwwwwwbbbb.......', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwwwwhhb.....', 'W.WWWWWWWWWWWWWWWWWWWWbbbbbb..', 'W.WWWWWWWWWWWWWWWWWWWWWbkbbb..', 'k..WW.ww......ppppWW.wwbbbbb..', 'k..WW.ww......ppppWW.wwbbbbb..', '...WW.ww......p..pWW.wwbbbbb..', '...WW.ww..........WW.ww..ppp..', '...WW.ww..........WW.ww..ppp..', '...kk.kk..........kk.kk.......'],
        chew: ['.......................hh...hh', '........................bbbbb.', '.......................bbbbbb.', '...wwwwwwwwwwwwwwwwww.bbbbkbb.', '.wwwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbpppp', 'W.wwwwwwwwwwwwwwwwwbbbbbb.bbbb', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbb.......', 'W.wwwwwwwwwwwwwwwwwwwww.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'k..WW.ww......ppppWW.ww.......', 'k..WW.ww......ppppWW.ww.......', '...WW.ww......p..pWW.ww.......', '...WW.ww..........WW.ww.......', '...WW.ww..........WW.ww.......', '...kk.kk..........kk.kk.......']
      }
    },
    sheep: {
      pal: { w: '#e8e2d0', W: '#c8c0a8', f: '#2e2824', k: '#0e0c0a' },
      frames: {
        idle: ['..................', '..WwwWwwWwwWwffff.', '.wwwwwwwwwwwwwfkf.', 'wwwwwwwwwwwwwwffff', 'wwwwwwwwwwwwwwfff.', 'wwwwwwwwwwwwww....', '.wwwwwwwwwwwww....', '.WWWWWWWWWWWWW....', '...f.f....f.f.....', '...f.f....f.f.....', '...k.k....k.k.....'],
        walk: ['..................', '..WwwWwwWwwWwffff.', '.wwwwwwwwwwwwwfkf.', 'wwwwwwwwwwwwwwffff', 'wwwwwwwwwwwwwwfff.', 'wwwwwwwwwwwwww....', '.wwwwwwwwwwwww....', '.WWWWWWWWWWWWW....', '...f.f....f.f.....', '..f...f....f......', '..k...k....k......'],
        graze: ['..................', '..WwwWwwWwwWw.....', '.wwwwwwwwwwwww....', 'wwwwwwwwwwwwwww...', 'wwwwwwwwwwwwwfff..', 'wwwwwwwwwwwwwfff..', '.wwwwwwwwwwwwfff..', '.WWWWWWWWWWWWWfff.', '...f.f....f.f.fkf.', '...f.f....f.f.fff.', '...k.k....k.k.....']
      }
    },
    goose: {
      pal: { w: '#f4f2ea', W: '#c8c4b8', o: '#e8902a', k: '#141010' },
      frames: {
        idle: ['.....ww...', '.....ww...', '.....wko..', 'w....ww...', 'wW..www...', '.Wwwwwww..', '.WWwwwww..', '..WWWWW...', '...o.o....'],
        walk: ['.....ww...', '.....ww...', '.....wko..', 'w....ww...', 'wW..www...', '.Wwwwwww..', '.WWwwwww..', '..WWWWW...', '..o...o...'],
        hiss: ['..........', '..........', '..........', '..........', 'w....wwwwk', 'wW..wwww.o', '.Wwwwwww..', '..WWWWW...', '...o.o....']
      }
    },
    horse: {
      pal: { h: '#7a4a30', H: '#4e2e1e', m: '#2a1a12', k: '#0e0a08' },
      frames: {
        idle: ['.......................hh.....', '......................mhhhhh..', '....................mmhhhkhh..', '....................mmhhhhhh..', '....................mmhhhhhhhh', '....................mmhh.hhhhh', '....................mmhh.hhhHH', '....hhhhhhhhhhhhhhhhmmhh......', '.mmhhhhhhhhhhhhhhhhhmmhh......', '.mmhhhhhhhhhhhhhhhhhmmhh......', 'mm.hhhhhhhhhhhhhhhhhmmhh......', 'mm.hhhhhhhhhhhhhhhhhhhhh......', 'mm.hhhhhhhhhhhhhhhhhhhh.......', 'mm.hhhhhhhhhhhhhhhhhhhh.......', 'mm.HHHHHHHHHHHHHHHHHHHH.......', 'mm.HHHHHHHHHHHHHHHHHHHH.......', 'mm..HH.hh.........HH.hh.......', 'mm..HH.hh.........HH.hh.......', '....HH.hh.........HH.hh.......', '....HH.hh.........HH.hh.......', '....HH.hh.........HH.hh.......', '....HH.hh.........HH.hh.......', '....HH.hh.........HH.hh.......', '....kk.kk.........kk.kk.......'],
        down: ['..............................', '..............................', '..............................', '..............................', '..............................', '..............................', '..............................', '....hhhhhhhhhhhhhhhhh.........', '.mmhhhhhhhhhhhhhhhhhhmmm......', '.mmhhhhhhhhhhhhhhhhhhhmmh.....', 'mm.hhhhhhhhhhhhhhhhhhhmmh.....', 'mm.hhhhhhhhhhhhhhhhhhhmmh.....', 'mm.hhhhhhhhhhhhhhhhhhhmmh.....', 'mm.hhhhhhhhhhhhhhhhhhhhhhhh...', 'mm.HHHHHHHHHHHHHHHHHHHHhhhh...', 'mm.HHHHHHHHHHHHHHHHHHHHhhhh...', 'mm..HH.hh.........HH.hhhhhh...', 'mm..HH.hh.........HH.hhhhhh...', '....HH.hh.........HH.hh.hhhhh.', '....HH.hh.........HH.hh.hkhhh.', '....HH.hh.........HH.hh.hhhhh.', '....HH.hh.........HH.hh.hhhHH.', '....HH.hh.........HH.hh....HH.', '....kk.kk.........kk.kk.......']
      }
    }
  };
  function pix(ctx, rows, pal, x, y, flip) {
    const w = rows[0].length;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < w; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        ctx.fillStyle = pal[ch];
        ctx.fillRect(x + (flip ? w - 1 - c : c), y + r, 1, 1);
      }
    }
  }
  // Draw a critter centred on screen x, standing on screen y (its ground row).
  function critter(ctx, type, frameName, x, y, flip) {
    const C = CRIT[type];
    if (!C) return;
    const rows = C.frames[frameName] || C.frames[Object.keys(C.frames)[0]];
    pix(ctx, rows, C.pal, Math.round(x - (rows[0].length >> 1)), Math.round(y - rows.length + 1), flip);
  }

  /* ---------- foreground effects, drawn over the characters ---------- */
  const FX = {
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

  function paintTitle(ctx, V) {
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

  window.SPOR_ROOMS = { painters: ROOMS, props: PROPS, title: paintTitle, fx: FX, critter: critter, critters: CRIT, house: house, grown: grown, buildings: B, footShadows: footShadows, critterSize: critterSize, litFigure: litFigure, lightOf: lightOf, lampPass: lampPass, separateFigure: separateFigure, kit: { wall: paintWall, window: houseWindow, door: houseDoor, roofRow: roofRow, plinth: plinth } };
})();
