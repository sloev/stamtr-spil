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
    ctx.beginPath();
    ctx.moveTo(0, V.h);
    for (let x = 0; x <= V.w; x += 4) {
      const wx = x - off;
      const y = V.horizon - height - Math.round(Math.sin(wx * 0.021 + seed) * 7 + Math.sin(wx * 0.043 + seed * 2) * 4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(V.w, V.h);
    ctx.closePath(); ctx.fill();
  }

  function ground(ctx, V, top, base, dark, pathColor, pathY) {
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
    'Å': ['.#.', '...', '.#.', '#.#', '###'], ' ': ['..', '..', '..', '..', '..']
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

  function farmhouse(ctx, V, wx, palette) {
    const x = Math.round(wx - V.cam), wl = V.wl;
    if (x > V.w + 130 || x + 130 < -130) return;
    const W = 112, HH = 58; // wall height
    const wallY = wl - HH;
    // wall
    band(ctx, x, wallY, W, HH, palette.wall);
    // plaster texture
    for (let i = 0; i < 130; i++) {
      const n1 = V.noise(i * 5.1 + wx), n2 = V.noise(i * 3.7 + wx);
      ctx.fillStyle = palette.wallDark;
      ctx.fillRect(x + Math.floor(n1 * W), wallY + Math.floor(n2 * HH), 1, 1);
    }
    // roof — gable triangle: apex at the top, widening downward over the walls
    const RH = 26, OVER = 8, CX = x + (W >> 1);
    const half0 = 7, half1 = (W >> 1) + OVER;
    for (let r = 0; r < RH; r++) {
      const half = half0 + Math.round(r * (half1 - half0) / (RH - 1));
      band(ctx, CX - half, wallY - RH + r, half * 2, 1,
        (r < 2 || r === RH - 1) ? palette.roofDark : palette.roof);
    }
    // shadow line where the roof meets the wall
    band(ctx, x, wallY, W, 1, palette.roofDark);
    // chimney rising out of the left roof slope
    band(ctx, x + 14, wallY - 44, 10, 40, palette.roofDark);
    band(ctx, x + 13, wallY - 46, 12, 3, palette.roof);
    const puff = (Math.floor(V.t / 3) % 3);
    ctx.save(); ctx.globalAlpha = 0.5;
    band(ctx, x + 16 + puff, wallY - 52 - puff * 3, 6 - puff, 4 + puff, '#c8c4cc');
    ctx.restore();
    // door
    band(ctx, x + 50, wl - 26, 14, 26, palette.door);
    band(ctx, x + 51, wl - 25, 12, 24, palette.doorLight);
    band(ctx, x + 60, wl - 14, 2, 3, '#f2d060');
    // windows (warm glow)
    [[8, wallY + 10], [26, wallY + 10], [84, wallY + 10], [8, wallY + 32], [84, wallY + 32]].forEach(([ox, oy]) => {
      band(ctx, x + ox, oy, 13, 12, '#2a2018');
      band(ctx, x + ox + 1, oy + 1, 11, 10, palette.windowLit ? '#f2c76a' : '#4a5568');
      band(ctx, x + ox + 2, oy + 2, 4, 4, palette.windowLit ? '#ffe8a8' : '#5a6a80');
      band(ctx, x + ox + 6, oy + 1, 1, 10, '#2a2018');
      band(ctx, x + ox + 1, oy + 6, 11, 1, '#2a2018');
    });
    // foundation
    band(ctx, x - 2, wl - 6, W + 4, 6, '#4a4038');
  }

  function barn(ctx, V, wx, palette) {
    const x = Math.round(wx - V.cam), wl = V.wl;
    if (x > V.w + 120 || x + 90 < -120) return;
    const W = 92, HH = 50;
    const wallY = wl - HH;
    band(ctx, x, wallY, W, HH, palette.barn);
    for (let i = 0; i < 90; i++) {
      const n1 = V.noise(i * 6.3 + wx), n2 = V.noise(i * 4.4 + wx);
      ctx.fillStyle = palette.barnDark;
      ctx.fillRect(x + Math.floor(n1 * W), wallY + Math.floor(n2 * HH), 1, 1);
    }
    // white trim crossbeams
    ctx.fillStyle = palette.trim;
    for (let i = 0; i < 16; i++) { ctx.fillRect(x + 8 + i, wallY + 8 + i, 2, 2); ctx.fillRect(x + W - 10 - i, wallY + 8 + i, 2, 2); }
    band(ctx, x, wallY, W, 3, palette.trim);
    // roof — gable triangle widening downward
    const RH = 20, OVER = 7, CX = x + (W >> 1);
    const half0 = 6, half1 = (W >> 1) + OVER;
    for (let r = 0; r < RH; r++) {
      const half = half0 + Math.round(r * (half1 - half0) / (RH - 1));
      band(ctx, CX - half, wallY - RH + r, half * 2, 1,
        (r < 2 || r === RH - 1) ? palette.roofDark : palette.roof);
    }
    // big sliding door
    band(ctx, x + 30, wl - 34, 30, 34, palette.barnDark);
    band(ctx, x + 32, wl - 32, 26, 32, palette.barn);
    band(ctx, x + 32, wl - 32, 26, 3, palette.trim);
    band(ctx, x + 44, wl - 32, 2, 32, palette.barnDark);
    band(ctx, x + 43, wl - 18, 3, 3, '#f2d060');
  }

  function lampPost(ctx, V, wx, lit) {
    const x = Math.round(wx - V.cam);
    if (x < -20 || x > V.w + 20) return;
    const wl = V.wl;
    band(ctx, x, wl - 46, 2, 46, '#2a2630');
    band(ctx, x - 2, wl - 48, 6, 3, '#2a2630');
    band(ctx, x - 3, wl - 56, 8, 9, '#2a2630');
    band(ctx, x - 2, wl - 55, 6, 7, lit ? '#f8d878' : '#3a3a48');
    if (lit) {
      ctx.save(); ctx.globalAlpha = 0.18 + 0.03 * Math.sin(V.t * 1.7);
      ctx.fillStyle = '#f8d878';
      ctx.beginPath(); ctx.arc(x, wl - 50, 16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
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
      ctx.beginPath(); ctx.arc(px - 10, wl - 4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a4a34';
      ctx.beginPath(); ctx.arc(px - 10, wl - 4, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a3226';
      ctx.beginPath(); ctx.arc(px + 11, wl - 4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a4a34';
      ctx.beginPath(); ctx.arc(px + 11, wl - 4, 2, 0, Math.PI * 2); ctx.fill();
    },
    table(ctx, V, x) {
      const px = Math.round(x - V.cam), wl = V.wl;
      if (px < -30 || px > V.w + 30) return;
      band(ctx, px - 12, wl - 14, 24, 3, '#7a5a3a');
      band(ctx, px - 11, wl - 11, 2, 11, '#5a4030');
      band(ctx, px + 9, wl - 11, 2, 11, '#5a4030');
      // papers
      band(ctx, px - 8, wl - 16, 9, 3, '#e8e0cc');
      band(ctx, px + 1, wl - 16, 8, 3, '#ded4bc');
      band(ctx, px - 7, wl - 15, 7, 1, '#8a7a5a');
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
      ctx.beginPath(); ctx.arc(px, wl - 12, 13, 0, Math.PI * 2); ctx.fill();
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
      ctx.beginPath(); ctx.arc(px, wl - 4, 7, Math.PI, 0); ctx.fill();
      ctx.fillStyle = c2;
      ctx.fillRect(px - 4, wl - 8, 3, 3); ctx.fillRect(px + 2, wl - 6, 2, 2);
    }
  };

  /* ---------- room painters ---------- */

  const FARM_P = {
    wall: '#d8b060', wallDark: '#b8904a', roof: '#8a3a30', roofDark: '#6a2a24',
    door: '#4a3222', doorLight: '#5f422c', windowLit: true, barn: '#7a2e28',
    barnDark: '#5e2420', trim: '#e8dcc8'
  };

  const ROOMS = {
    farm: function (ctx, V) {
      sky(ctx, V, ['#241a38', '#3c2350', '#6b2f4a', '#a8453f', '#d87a4a', '#f2b25c']);
      stars(ctx, V, 40, 11, Math.floor(V.horizon * 0.55), '#e8d8c0', true);
      clouds(ctx, V, 21, Math.floor(V.horizon * 0.2), Math.floor(V.horizon * 0.75), '#4a2c50', 0.15, 0.55);
      // low sun
      const sunX = Math.round(80 - V.cam * 0.2), sunY = V.horizon - 10;
      ctx.fillStyle = '#ffdf8a';
      ctx.beginPath(); ctx.arc(sunX, sunY, 12, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.arc(sunX, sunY, 20, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      hills(ctx, V, '#3a2438', 12, 3, 0.3);
      hills(ctx, V, '#2e1c30', 6, 8, 0.45);
      ground(ctx, V, '#7a5c40', '#6b4a34', '#54381f', '#8a6a48', V.wl - 2);
      grassTufts(ctx, V, 31, '#4a3a28', '#5c4a34', V.horizon + 6, V.wl - 12);
      farmhouse(ctx, V, 330, FARM_P);
      barn(ctx, V, 470, FARM_P);
      // crows
      for (let i = 0; i < 3; i++) {
        const cx = Math.round((40 + i * 90 + Math.sin(V.t * 0.7 + i * 2) * 14 - V.cam * 0.5));
        const cy = Math.round(V.horizon * 0.4 + Math.sin(V.t + i) * 3);
        ctx.fillStyle = '#1a1420';
        ctx.fillRect(cx, cy, 2, 1); ctx.fillRect(cx - 2, cy - 1, 2, 1); ctx.fillRect(cx + 2, cy - 1, 2, 1);
      }
    },

    street: function (ctx, V) {
      sky(ctx, V, ['#10182e', '#1c2642', '#334066', '#5a5a7e', '#9a6a7e', '#d88a7a']);
      stars(ctx, V, 34, 17, Math.floor(V.horizon * 0.5), '#c8d0e8', true);
      // sea sliver
      band(ctx, 0, V.horizon - 2, V.w, 4, '#2a3a5a');
      hills(ctx, V, '#232c48', 8, 5, 0.3);
      ground(ctx, V, '#b8b6c4', '#9a98ac', '#7e7c92', '#c8c4d0', V.wl - 2);
      // snow patches
      for (let i = 0; i < 26; i++) {
        const n1 = V.noise(i * 3.9 + 21), n2 = V.noise(i * 7.1 + 9);
        ctx.fillStyle = '#d8d8e4';
        ctx.fillRect(Math.floor(n1 * V.w), V.horizon + 4 + Math.floor(n2 * (V.wl - V.horizon - 6)), 3 + Math.floor(n2 * 4), 2);
      }
      // house (warm window — the birth room)
      farmhouse(ctx, V, 120, {
        wall: '#5a4a3c', wallDark: '#46382c', roof: '#3a3040', roofDark: '#2a2230',
        door: '#32281e', doorLight: '#4a3a2a', windowLit: true, barn: '#4a3a30', barnDark: '#3a2e26', trim: '#8a7c6a'
      });
      // register office
      const ox = 400, wl = V.wl;
      const offX = Math.round(ox - V.cam);
      if (offX > -120 && offX < V.w + 120) {
        band(ctx, offX, wl - 52, 90, 52, '#6a6a74');
        for (let i = 0; i < 80; i++) {
          const n1 = V.noise(i * 5.7 + 33), n2 = V.noise(i * 4.1 + 41);
          ctx.fillStyle = '#5a5a64';
          ctx.fillRect(offX + Math.floor(n1 * 90), wl - 52 + Math.floor(n2 * 52), 1, 1);
        }
        for (let r = 0; r < 16; r++) {
          const half = 7 + 3 * r;
          band(ctx, offX + 45 - half, wl - 52 - 16 + r, half * 2, 1,
            (r < 2 || r === 15) ? '#3a3a44' : '#4a4a56');
        }
        band(ctx, offX + 36, wl - 24, 16, 24, '#3a3028');
        band(ctx, offX + 37, wl - 23, 14, 22, '#52443a');
        band(ctx, offX + 8, wl - 40, 18, 14, '#2a2a36');
        band(ctx, offX + 9, wl - 39, 16, 12, '#f2d888');
        band(ctx, offX + 16, wl - 39, 1, 12, '#2a2a36');
        band(ctx, offX + 9, wl - 34, 16, 1, '#2a2a36');
        band(ctx, offX + 66, wl - 40, 16, 14, '#2a2a36');
        band(ctx, offX + 67, wl - 39, 14, 12, '#f2d888');
        band(ctx, offX + 66, wl - 40, 16, 2, '#3a3a44');
        pixelText(ctx, 'REGISTER', offX + 45 - (pixelTextWidth('REGISTER') >> 1), wl - 49, '#1e1e28');
      }
      lampPost(ctx, V, 300, true);
      lampPost(ctx, V, 560, false);
    },

    coast: function (ctx, V) {
      sky(ctx, V, ['#3a6a9a', '#5585ac', '#7aa3c0', '#9cbcd0', '#c2d8e0']);
      clouds(ctx, V, 45, Math.floor(V.horizon * 0.2), Math.floor(V.horizon * 0.7), '#e8f0f4', 0.1, 0.8);
      // sea
      band(ctx, 0, V.horizon - 8, V.w, 10, '#3a6a8a');
      band(ctx, 0, V.horizon - 4, V.w, 6, '#4a7a98');
      for (let i = 0; i < 18; i++) {
        const n1 = V.noise(i * 5.3 + 3);
        const x = Math.floor(n1 * V.w), y = V.horizon - 7 + (i % 3);
        ctx.fillStyle = Math.sin(V.t * 3 + i * 2) > 0 ? '#d8eef4' : '#7aa3c0';
        ctx.fillRect(x, y, 3, 1);
      }
      hills(ctx, V, '#3e5a46', 7, 9, 0.3);
      ground(ctx, V, '#5e7a4a', '#527044', '#3e5a36', '#8a7c60', V.wl - 2);
      grassTufts(ctx, V, 61, '#4e6a3e', '#6a8a54', V.horizon + 4, V.wl - 10);
      // small fishing house (its door, x 470, carries the court notice)
      farmhouse(ctx, V, 420, {
        wall: '#8a7c68', wallDark: '#6e6252', roof: '#4a4250', roofDark: '#342e3c',
        door: '#3a2e22', doorLight: '#52402e', windowLit: false, barn: '#6a5a48', barnDark: '#544438', trim: '#d8d0c0'
      });
      // gulls
      for (let i = 0; i < 2; i++) {
        const cx = Math.round(90 + i * 150 + Math.sin(V.t * 0.9 + i * 3) * 20 - V.cam * 0.4);
        const cy = Math.round(V.horizon * 0.5 + Math.sin(V.t * 1.3 + i) * 4);
        ctx.fillStyle = '#f4f4f0';
        ctx.fillRect(cx, cy, 2, 1); ctx.fillRect(cx - 2, cy - 1, 2, 1); ctx.fillRect(cx + 2, cy - 1, 2, 1);
      }
    },

    archive: function (ctx, V) {
      // interior: warm wooden reading room
      band(ctx, 0, 0, V.w, V.wl, '#4a3830');
      // wall panels
      for (let x = 0; x < V.w; x += 44) {
        band(ctx, x + (Math.floor(-V.cam * 0.9) % 44 + 44) % 44 - 44, 8, 40, V.wl - 8, '#563f34');
      }
      // high window with daylight
      // high window with daylight — placed relative to the floor, below the HUD bar
      const winX = Math.round(90 - V.cam * 0.8), winY = Math.max(22, V.wl - 136);
      if (winX > -80 && winX < V.w + 80) {
        band(ctx, winX, winY, 46, 34, '#2a201c');
        band(ctx, winX + 2, winY + 2, 42, 30, '#c2d8e0');
        band(ctx, winX + 2, winY + 2, 42, 10, '#d8e8ec');
        band(ctx, winX + 22, winY + 2, 2, 30, '#2a201c');
        band(ctx, winX + 2, winY + 16, 42, 2, '#2a201c');
      }
      // shelf rows (binders) on back wall
      const shX = Math.round(220 - V.cam);
      if (shX > -180 && shX < V.w + 60) {
        band(ctx, shX, V.wl - 96, 150, 8, '#3a2c24');
        for (let s = 0; s < 3; s++) {
          const sy = V.wl - 88 + s * 30;
          band(ctx, shX, sy, 150, 4, '#3a2c24');
          for (let b = 0; b < 30; b++) {
            const n = V.noise(s * 97 + b * 7.3);
            const bh = 16 + Math.floor(V.noise(s * 31 + b * 13.7) * 5);
            const cols = ['#6a5442', '#5a4a58', '#4a5a50', '#6a5a3e', '#54505e', '#6e4a3c'];
            band(ctx, shX + 4 + b * 5, sy - bh, 4, bh, cols[Math.floor(n * cols.length) % cols.length]);
          }
        }
        band(ctx, shX - 3, V.wl - 2, 156, 2, '#2e241e');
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
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function flicker(V, seed) { return 0.5 + 0.5 * Math.sin(V.t * 9 + seed) * Math.sin(V.t * 5.3 + seed * 2); }

  function walls(ctx, V, P) {
    band(ctx, 0, 0, V.w, V.wl, P.wall);
    const st = P.stripe || 12;
    for (let wx = Math.floor(V.cam / st) * st; wx < V.cam + V.w + st; wx += st) {
      band(ctx, X(V, wx), 0, 1, V.wl, P.wallD);
      if (P.dots) for (let y = 12 + ((wx / st) & 1) * 6; y < V.wl - 26; y += 12) band(ctx, X(V, wx + (st >> 1)), y, 1, 1, P.dots);
    }
    band(ctx, 0, 0, V.w, 6, P.beam); band(ctx, 0, 6, V.w, 1, '#1a1410');
    if (P.panel) {
      band(ctx, 0, V.wl - 22, V.w, 22, P.panel); band(ctx, 0, V.wl - 23, V.w, 1, P.panelD);
      for (let wx = Math.floor(V.cam / 24) * 24; wx < V.cam + V.w + 24; wx += 24) band(ctx, X(V, wx), V.wl - 22, 1, 22, P.panelD);
    }
    band(ctx, 0, V.wl, V.w, V.h - V.wl, P.floor);
    for (let y = V.wl + 3, gap = 3; y < V.h; gap++, y += gap) band(ctx, 0, y, V.w, 1, P.floorD);
    for (let wx = Math.floor(V.cam / 5) * 5; wx < V.cam + V.w; wx += 5) {
      const n = V.noise(wx * 1.7 + 3);
      if (n > 0.55) band(ctx, X(V, wx), V.wl + 2 + Math.floor(V.noise(wx * 2.3) * Math.max(1, V.h - V.wl - 3)), 2, 1, P.floorD);
    }
    band(ctx, 0, V.wl - 2, V.w, 3, P.base);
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
    ctx.beginPath(); ctx.moveTo(x, wl); ctx.lineTo(x + 18, wl); ctx.lineTo(x + 30, V.h); ctx.lineTo(x - 6, V.h); ctx.fill();
    ctx.restore();
  }
  function windowAt(ctx, V, wx, y, w, h, kind) {
    const x = X(V, wx) - (w >> 1);
    if (!inView(V, x - 3, w + 6)) return;
    const skies = { dusk: ['#6b2f4a', '#e89a5a'], snow: ['#1c2642', '#4a5272'], sea: ['#8ab0c8', '#c2d8e0'] };
    const c = skies[kind] || skies.sea;
    band(ctx, x - 2, y - 2, w + 4, h + 4, '#2a2018');
    band(ctx, x, y, w, h >> 1, c[0]); band(ctx, x, y + (h >> 1), w, h - (h >> 1), c[1]);
    if (kind === 'sea') {
      band(ctx, x, y + h - 6, w, 6, '#3a6a8a');
      for (let i = 0; i < 3; i++) if (Math.sin(V.t * 3 + i * 2) > 0) band(ctx, x + 2 + i * 6, y + h - 5 + (i & 1), 3, 1, '#d8eef4');
    } else if (kind === 'dusk') {
      band(ctx, x, y + h - 4, w, 4, '#3a2438');
    } else if (kind === 'snow') {
      band(ctx, x, y + h - 3, w, 3, '#c8c8d8');
      for (let i = 0; i < 7; i++) {
        const fx = Math.floor(mod(V.noise(i * 3.1) * w + Math.sin(V.t + i) * 2, w));
        const fy = Math.floor(mod(V.noise(i * 7.3) * h + V.t * 6, h - 3));
        band(ctx, x + fx, y + fy, 1, 1, '#f0f0f8');
      }
    }
    band(ctx, x + (w >> 1), y, 1, h, '#2a2018'); band(ctx, x, y + (h >> 1), w, 1, '#2a2018');
    band(ctx, x - 3, y + h + 2, w + 6, 2, '#5a4434');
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
    band(ctx, x + 6, 6, 6, wl - 50, '#2a2420');
    band(ctx, x, wl - 46, 18, 46, '#d8d4c4');
    for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) band(ctx, x + 1 + c * 6, wl - 45 + r * 7, 5, 6, (r + c) & 1 ? '#5a8a7a' : '#6a9a8a');
    band(ctx, x - 1, wl - 48, 20, 3, '#bab6a6');
    band(ctx, x + 5, wl - 14, 8, 7, '#1a1410');
    const f = flicker(V, 1.3);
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
    band(ctx, x + 4, wl - 20, 8, 6, f > 0.45 ? '#f2a03a' : '#c8582a');
    glow(ctx, x + 8, wl - 16, 14 + f * 2, '#f29a4a', 0.12);
  }
  function oilLamp(ctx, V, x, y, seed) {
    const f = flicker(V, seed);
    band(ctx, x - 2, y, 5, 3, '#a88a3a'); band(ctx, x - 1, y - 6, 3, 6, '#e8e0c8');
    band(ctx, x, y - 4 - (f > 0.6 ? 1 : 0), 1, 2, '#ffd870');
    glow(ctx, x, y - 4, 20 + f * 3, '#ffd080', 0.13);
  }
  function table(ctx, V, wx, w, top) {
    const x = X(V, wx) - (w >> 1), wl = V.wl;
    if (!inView(V, x, w)) return x;
    band(ctx, x, wl - top, w, 3, '#6a4630'); band(ctx, x, wl - top + 3, w, 1, '#4a3020');
    band(ctx, x + 2, wl - top + 3, 2, top - 3, '#4a3020'); band(ctx, x + w - 4, wl - top + 3, 2, top - 3, '#4a3020');
    return x;
  }
  function frame(ctx, V, wx, y, w, h, inner) {
    const x = X(V, wx) - (w >> 1);
    if (!inView(V, x, w)) return;
    band(ctx, x, y, w, h, '#a88a3a'); band(ctx, x + 1, y + 1, w - 2, h - 2, inner);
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
      windowAt(ctx, V, 80, wl - 64, 22, 20, 'dusk');
      frame(ctx, V, 122, wl - 60, 12, 14, '#4a3a30');
      band(ctx, X(V, 122) - 2, wl - 56, 4, 5, '#c8a888');
      tileStove(ctx, V, 160);
      const tx = table(ctx, V, 220, 34, 14);
      band(ctx, tx + 4, wl - 15, 8, 1, '#f0e8d4'); band(ctx, tx + 6, wl - 16, 7, 1, '#e8e0c8');
      oilLamp(ctx, V, tx + 24, wl - 17, 2.2);
      const cx = X(V, 248);
      band(ctx, cx, wl - 22, 2, 22, '#4a3020'); band(ctx, cx, wl - 10, 9, 2, '#6a4630'); band(ctx, cx + 7, wl - 10, 2, 10, '#4a3020');
      wallClock(ctx, V, 275, wl - 66);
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
      band(ctx, ladX, wl - 56, 1, 56, '#7a5a3a'); band(ctx, ladX + 7, wl - 56, 1, 56, '#7a5a3a');
      for (let y = wl - 52; y < wl; y += 7) band(ctx, ladX, y, 8, 1, '#8a6a44');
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
      ctx.fillStyle = '#c8a84a'; ctx.beginPath(); ctx.arc(hx, wl, 13, Math.PI, 0); ctx.fill();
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
      frame(ctx, V, 78, wl - 52, 10, 14, '#8a98a8');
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
      const lx = table(ctx, V, 228, 14, 18);
      oilLamp(ctx, V, lx + 7, wl - 19, 0.7);
      windowAt(ctx, V, 256, wl - 62, 20, 22, 'snow');
      ctx.save(); ctx.globalAlpha = 0.07 + 0.02 * flicker(V, 0.7); ctx.fillStyle = '#ffb860'; ctx.fillRect(0, 0, V.w, V.h); ctx.restore();
      roomEnds(ctx, V);
    },
    office(ctx, V) {
      walls(ctx, V, { wall: '#8a8a78', wallD: '#7a7a6a', beam: '#3a3a34', panel: '#5a4a3a', panelD: '#45382c', floor: '#6a5a44', floorD: '#584a38', base: '#3a3028', stripe: 16 });
      const wl = V.wl;
      doorway(ctx, V, 30, '#5a5a7e');
      ironStove(ctx, V, 72);
      wallClock(ctx, V, 108, wl - 66);
      // wall calendar
      const kw = pixelTextWidth('JANUAR') + 6, kx = X(V, 140) - (kw >> 1);
      if (inView(V, kx, kw)) {
        band(ctx, kx, wl - 64, kw, 26, '#e8e0cc'); band(ctx, kx, wl - 64, kw, 8, '#a83a30');
        pixelText(ctx, 'JANUAR', kx + 3, wl - 63, '#f4ead4');
        for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) band(ctx, kx + 3 + c * 4, wl - 53 + r * 4, 3, 2, r === 1 && c === 3 ? '#a83a30' : '#8a8274');
      }
      // standing desk where the register lies open
      const dx = X(V, 178);
      if (inView(V, dx - 12, 26)) {
        band(ctx, dx - 12, wl - 22, 24, 4, '#6a4630'); band(ctx, dx - 12, wl - 18, 24, 1, '#4a3020');
        band(ctx, dx - 10, wl - 18, 3, 18, '#4a3020'); band(ctx, dx + 7, wl - 18, 3, 18, '#4a3020');
        band(ctx, dx - 9, wl - 24, 18, 2, '#f0e8d4'); band(ctx, dx, wl - 24, 1, 2, '#8a7a5a');
        band(ctx, dx + 8, wl - 27, 1, 4, '#1a1410');
      }
      ledgers(ctx, V, 218, wl - 74, 72, 3, 9);
      windowAt(ctx, V, 300, wl - 64, 20, 22, 'snow');
      roomEnds(ctx, V);
    },
    fishhouse(ctx, V) {
      walls(ctx, V, { wall: '#6a5a48', wallD: '#584a3a', beam: '#3a2e24', floor: '#5a4a3a', floorD: '#4a3c2e', base: '#342a20', stripe: 7 });
      const wl = V.wl;
      doorway(ctx, V, 30, '#c2d8e0');
      windowAt(ctx, V, 84, wl - 60, 22, 18, 'sea');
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
        band(ctx, ox - 4, wl - 64, 26, 2, '#3a2e24');
        band(ctx, ox, wl - 62, 9, 24, '#d8b030'); band(ctx, ox + 1, wl - 62, 7, 2, '#b89020');
        band(ctx, ox + 13, wl - 62, 8, 5, '#d8b030'); band(ctx, ox + 12, wl - 58, 10, 1, '#b89020');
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
  // it, the outer walls, floor beam, foundation and gable roof drawn in the
  // building's own outdoor colours, and an attic visible under the roof.
  // The room painter draws into a clipped box ROOM_H px tall whose floor is
  // the walk line, so painters keep working in their own coordinates.
  const ROOM_H = 80, ROOF_H = 26, WALL_T = 4;
  const CUT = {
    parlour:   { wall: '#d8b060', wallD: '#b8904a', roof: '#8a3a30', roofD: '#6a2a24', attic: '#3a2a20', atticD: '#2a1e16', loft: 'farm' },
    barn:      { wall: '#7a2e28', wallD: '#5e2420', roof: '#8a3a30', roofD: '#6a2a24', attic: '#2e2018', atticD: '#20160e', loft: 'hay', trim: '#e8dcc8' },
    birthroom: { wall: '#5a4a3c', wallD: '#46382c', roof: '#3a3040', roofD: '#2a2230', attic: '#2e2620', atticD: '#201a16', loft: 'laundry' },
    office:    { wall: '#6a6a74', wallD: '#5a5a64', roof: '#4a4a56', roofD: '#3a3a44', attic: '#2a2a30', atticD: '#1e1e24', loft: 'files' },
    fishhouse: { wall: '#8a7c68', wallD: '#6e6252', roof: '#4a4250', roofD: '#342e3c', attic: '#2e2a26', atticD: '#201e1a', loft: 'nets' }
  };
  function roomBox(V) {
    const top = V.wl - ROOM_H;
    return { top, L: X(V, 0), R: X(V, V.ww) };
  }
  // Run fn with the canvas clipped to the room and shifted so the room's
  // ceiling is y = 0; fn gets a view whose walk line is the room height.
  function inRoom(ctx, V, fn) {
    const b = roomBox(V);
    ctx.save();
    ctx.beginPath(); ctx.rect(b.L, b.top, b.R - b.L, ROOM_H + 3); ctx.clip();
    ctx.translate(0, b.top);
    fn(Object.assign({}, V, { wl: ROOM_H, h: ROOM_H + 3, horizon: 0 }));
    ctx.restore();
  }
  function loftContents(ctx, V, C, b, base) {
    const ww = V.ww, cx = X(V, ww >> 1);
    const sway = Math.sin(V.t * 0.9);
    if (C.loft === 'farm') {
      // round gable vent, a trunk and a straw mattress
      band(ctx, cx - 4, base - 15, 8, 8, '#1a120c'); band(ctx, cx - 3, base - 14, 6, 6, '#6b2f4a');
      band(ctx, cx, base - 14, 1, 6, '#1a120c'); band(ctx, cx - 3, base - 11, 6, 1, '#1a120c');
      const t = X(V, Math.round(ww * 0.3));
      band(ctx, t, base - 7, 14, 7, '#6a4630'); band(ctx, t, base - 7, 14, 2, '#4a3020'); band(ctx, t + 6, base - 5, 2, 2, '#c9a227');
      const m = X(V, Math.round(ww * 0.62));
      band(ctx, m, base - 3, 26, 3, '#c8b070'); band(ctx, m + 1, base - 5, 7, 2, '#e8e0d0');
    } else if (C.loft === 'hay') {
      for (let wx = 20; wx < ww - 20; wx += 9) {
        const hx = X(V, wx), d = Math.abs(wx - (ww >> 1)) / (ww >> 1);
        const hh = Math.max(3, Math.round((1 - d) * 14) - (V.noise(wx) > 0.5 ? 2 : 0));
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
      const nx = X(V, Math.round(ww * 0.25));
      for (let i = 0; i < 70; i += 3) for (let y = base - 12; y < base; y += 3) ctx.fillRect(nx + i + ((y / 3) & 1) + Math.round(sway), y, 1, 1);
      for (let i = 0; i < 4; i++) band(ctx, X(V, Math.round(ww * 0.62)) + i * 8, base - 5, 5, 5, i & 1 ? '#5a9a7a' : '#c85a3a');
    }
  }
  function cutaway(key, paint) {
    const C = CUT[key];
    return function (ctx, V) {
      band(ctx, 0, 0, V.w, V.h, '#07060b');
      const b = roomBox(V), wl = V.wl, L = b.L, R = b.R, top = b.top;
      // roof: a gable over the whole house, with the attic inside it
      const beamY = top - 5, cx = (L + R) / 2;
      const halfMax = (R - L) / 2 + WALL_T + 7, halfMin = 6;
      for (let r = 0; r < ROOF_H; r++) {
        const y = beamY - ROOF_H + r;
        const half = Math.round(halfMin + r * (halfMax - halfMin) / (ROOF_H - 1));
        band(ctx, Math.round(cx - half), y, half * 2, 1, (r < 2 || r === ROOF_H - 1) ? C.roofD : C.roof);
        const inner = half - 8;
        if (r > 3 && inner > 0) band(ctx, Math.round(cx - inner), y, inner * 2, 1, (r & 3) === 0 ? C.atticD : C.attic);
      }
      // rafters seen from inside, then what is stored up there
      for (let i = 1; i < 6; i++) {
        const fx = L + Math.round((R - L) * i / 6);
        const d = Math.abs(fx - cx) / halfMax, y0 = beamY - Math.round(ROOF_H * (1 - d)) + 5;
        if (y0 < beamY) band(ctx, fx, y0, 2, beamY - y0, C.atticD);
      }
      loftContents(ctx, V, C, b, beamY);
      // ceiling beam, outer walls, floor beam and foundation
      band(ctx, L - WALL_T, beamY, R - L + WALL_T * 2, 5, C.wallD);
      band(ctx, L - WALL_T, beamY, R - L + WALL_T * 2, 1, C.wall);
      for (let x = L + 10; x < R - 4; x += 24) band(ctx, x, beamY + 2, 2, 2, '#1a1410');
      band(ctx, L - WALL_T, beamY, WALL_T, wl + 3 - beamY, C.wall);
      band(ctx, R, beamY, WALL_T, wl + 3 - beamY, C.wall);
      band(ctx, L - 1, beamY + 5, 1, wl - beamY - 2, C.wallD);
      band(ctx, R, beamY + 5, 1, wl - beamY - 2, C.wallD);
      if (C.trim) { band(ctx, L - WALL_T, beamY + 5, 1, wl - beamY - 2, C.trim); band(ctx, R + WALL_T - 1, beamY + 5, 1, wl - beamY - 2, C.trim); }
      inRoom(ctx, V, (RV) => paint(ctx, RV));
      band(ctx, L - WALL_T, wl + 3, R - L + WALL_T * 2, 5, C.wallD);
      band(ctx, L - WALL_T, wl + 3, R - L + WALL_T * 2, 1, '#1a1410');
      band(ctx, L - WALL_T - 2, wl + 8, R - L + WALL_T * 2 + 4, 5, '#4a4038');
      for (let x = L - WALL_T; x < R + WALL_T; x += 7) band(ctx, x, wl + 8 + ((x >> 3) & 1) * 2, 1, 2, '#2e2822');
    };
  }
  for (const k of Object.keys(INTERIORS)) ROOMS[k] = CUT[k] ? cutaway(k, INTERIORS[k]) : INTERIORS[k];

  /* ---------- critters (pixel maps facing right; bottom row on the ground) ---------- */
  const CRIT = {
    hen: {
      pal: { w: '#e8e0d0', W: '#b8ac98', r: '#c83a2a', k: '#1a1410', y: '#e0a030' },
      frames: {
        idle: ['.....r..', '....wwy.', 'w...wk..', 'Ww.wwww.', '.Wwwwww.', '..WWWW..', '...y.y..'],
        walk: ['.....r..', '....wwy.', 'w...wk..', 'Ww.wwww.', '.Wwwwww.', '..WWWW..', '..y...y.'],
        peck: ['........', '........', 'w.......', 'Ww.www..', '.Wwwwwr.', '..WWWwky', '...y.y..']
      }
    },
    cat: {
      pal: { k: '#2a2430', K: '#3e3646', e: '#a8d04a' },
      frames: {
        sit: ['.......k.k', '.......kkk', '.......kek', 'k...KKkkk.', 'k..KKKKkk.', '.kKKKKKkk.', '..kk.kk.k.'],
        flick: ['.......k.k', '.......kkk', '.k.....kek', 'k...KKkkk.', '...KKKKkk.', '..KKKKKkk.', '..kk.kk.k.'],
        walk: ['..........', '.......k.k', 'k......kkk', '.k.....kek', '..kkkkkkk.', '..KKKKKKk.', '..k.k.k.k.'],
        walk2: ['..........', '.......k.k', 'k......kkk', '.k.....kek', '..kkkkkkk.', '..KKKKKKk.', '.k..k..kk.']
      }
    },
    dog: {
      pal: { b: '#8a5e3a', B: '#5e3e24', k: '#1a1410' },
      frames: {
        idle: ['........B...', '.......bbbbk', '.......bkbb.', 'B.....bbbb..', '.BbbbbbbbB..', '..bbbbbbbB..', '..bB...bB...', '..B....B....'],
        wag: ['B.......B...', '.B.....bbbbk', '.......bkbb.', '......bbbb..', '.BbbbbbbbB..', '..bbbbbbbB..', '..bB...bB...', '..B....B....'],
        walk: ['........B...', '.......bbbbk', '.......bkbb.', 'B.....bbbb..', '.BbbbbbbbB..', '..bbbbbbbB..', '...bB.bB....', '...B..B.....']
      }
    },
    horse: {
      pal: { h: '#7a4a30', H: '#4e2e1e', m: '#2a1a12', k: '#0e0a08' },
      frames: {
        idle: ['...m.m....', '...mhhh...', '..mhhhhh..', '.mmhkhhhh.', '.mmhhhhhhh', 'mmHh..hhhh', 'mmH....hhk', 'mmH.......', 'mHH.......', 'HHH.......'],
        down: ['..........', '..m.m.....', '..mhhh....', '.mhhhhh...', 'mmhkhhhh..', 'mmhhhhhhh.', 'mHh...hhhh', 'mH......hk', 'HH........', 'HH........']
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
    street(ctx, V) {  // falling snow, January 1932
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
    ctx.beginPath(); ctx.arc(sunX, sunY, 14, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.22;
    ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    hills(ctx, V, '#2e1c34', 14, 3, 0.12);
    hills(ctx, V, '#241528', 8, 8, 0.2);
    ground(ctx, V, '#5c422c', '#4a3424', '#3a2818', '#6a5138', V.wl - 2);
    const savedCam = V.cam; V.cam = Math.round(savedCam * 0.65 + 40);
    farmhouse(ctx, V, 300, FARM_P);
    barn(ctx, V, 430, FARM_P);
    V.cam = savedCam;
    // fence silhouette foreground
    for (let x = 0; x < V.w; x += 26) band(ctx, x, V.wl - 18, 2, 18, '#17101c');
    band(ctx, 0, V.wl - 15, V.w, 2, '#17101c');
    band(ctx, 0, V.wl - 8, V.w, 2, '#17101c');
  }

  window.SPOR_ROOMS = { painters: ROOMS, props: PROPS, title: paintTitle, fx: FX, critter: critter, critters: CRIT };
})();
