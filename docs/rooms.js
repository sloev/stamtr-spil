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

  window.SPOR_ROOMS = { painters: ROOMS, props: PROPS, title: paintTitle };
})();
