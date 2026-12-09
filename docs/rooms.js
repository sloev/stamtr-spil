/* SPOR rooms — procedural pixel-art painters. Everything is drawn as 1x1 logical
   pixels on the low-res buffer; the engine upscales with nearest-neighbor.
   Each painter gets V = {w,h,wl,horizon,cam,t,noise} and paints the visible strip. */
(function () {
  'use strict';

  function band(ctx, x, y, w, h, color) {
    if (h <= 0 || w <= 0) return;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function sky(ctx, V, stops) {
    const top = 0;
    const bot = V.horizon + 4;
    const h = bot - top;
    for (let i = 0; i < stops.length - 1; i++) {
      const y0 = top + Math.floor(h * i / (stops.length - 1));
      const y1 = top + Math.floor(h * (i + 1) / (stops.length - 1));
      band(ctx, 0, y0, V.w, y1 - y0, stops[i]);
    }
  }

  function stars(ctx, V, count, seed, maxY, color, twinkle) {
    for (let i = 0; i < count; i++) {
      const n1 = V.noise(i * 12.3 + seed), n2 = V.noise(i * 7.7 + seed * 3);
      const x = Math.floor(n1 * V.w), y = Math.floor(n2 * maxY);
      if (twinkle && ((Math.floor(V.t * 2) + i) % 5 === 0)) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function clouds(ctx, V, count, yMin, yMax, color, alpha, speed) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const n1 = V.noise(i * 9.1 + 2), n2 = V.noise(i * 5.3 + 4);
      const baseX = Math.floor(n1 * (V.w + 80) - 40 + V.t * speed * (i % 3 + 1) * 4) % (V.w + 80) - 40;
      const y = yMin + Math.floor(n2 * (yMax - yMin));
      const w = 18 + (i % 5) * 6;
      ctx.fillRect(baseX, y, w, 3);
      ctx.fillRect(baseX + 4, y - 2, w - 6, 2);
      ctx.fillRect(baseX + 6, y + 3, w - 10, 2);
    }
    ctx.restore();
  }

  function hills(ctx, V, color, height, seed, parallax) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, V.horizon + 2);
    for (let x = 0; x <= V.w; x += 4) {
      const wx = x + V.cam * parallax;
      const y = V.horizon - height - Math.round(Math.sin(wx * 0.021 + seed) * 7 + Math.sin(wx * 0.043 + seed * 2) * 4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(V.w, V.horizon + 2);
    ctx.closePath(); ctx.fill();
  }

  function ground(ctx, V, top, base, dark, pathColor, pathY) {
    band(ctx, 0, V.horizon, V.w, V.wl - V.horizon, base);
    for (let i = 0; i < V.w * 1.4; i++) {
      const n1 = V.noise(i * 3.3 + 7), n2 = V.noise(i * 9.1 + 3);
      const x = Math.floor(n1 * V.w), y = V.horizon + Math.floor(n2 * (V.wl - V.horizon));
      ctx.fillStyle = n1 > 0.5 ? dark : top;
      ctx.fillRect(x, y, 1, 1);
    }
    if (pathColor) {
      band(ctx, 0, pathY, V.w, 9, pathColor);
      band(ctx, 0, pathY + 9, V.w, Math.max(0, V.h - (pathY + 9)), dark);
      for (let i = 0; i < V.w * 0.5; i++) {
        const n1 = V.noise(i * 5.7 + 13), n2 = V.noise(i * 3.1 + 29);
        ctx.fillStyle = top;
        ctx.fillRect(Math.floor(n1 * V.w), pathY + 10 + Math.floor(n2 * Math.max(1, V.h - pathY - 11)), 1, 1);
      }
    }
  }

  /* Dirt track that runs toward a building door (world X of door center). */
  function driveway(ctx, V, doorWx, color, edge) {
    const wl = V.wl;
    const door = Math.round(doorWx - V.cam);
    const yTop = V.horizon + 10;
    const yBot = wl - 2;
    if (yBot <= yTop) return;
    for (let y = yTop; y <= yBot; y++) {
      const t = (y - yTop) / (yBot - yTop);
      const half = Math.round(6 + t * 22);
      const cx = Math.round(door * (1 - t * 0.55) + (door - 90) * (t * 0.55));
      const x0 = cx - half, x1 = cx + half;
      if (x1 < 0 || x0 > V.w) continue;
      const a = Math.max(0, x0), b = Math.min(V.w, x1);
      ctx.fillStyle = color;
      ctx.fillRect(a, y, b - a, 1);
      if (edge) {
        ctx.fillStyle = edge;
        if (a > 0) ctx.fillRect(a, y, 1, 1);
        if (b < V.w) ctx.fillRect(b - 1, y, 1, 1);
      }
    }
    for (let i = 0; i < 40; i++) {
      const n1 = V.noise(i * 7.1 + doorWx), n2 = V.noise(i * 3.9 + 11);
      const y = yTop + Math.floor(n2 * (yBot - yTop));
      const t = (y - yTop) / Math.max(1, yBot - yTop);
      const half = Math.round(6 + t * 22);
      const cx = Math.round(door * (1 - t * 0.55) + (door - 90) * (t * 0.55));
      const x = cx - half + 2 + Math.floor(n1 * Math.max(1, half * 2 - 4));
      if (x < 0 || x >= V.w) continue;
      ctx.fillStyle = edge || '#5a4030';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function grassTufts(ctx, V, count, c1, c2, y0, y1) {
    for (let i = 0; i < count; i++) {
      const n1 = V.noise(i * 11.1 + 1), n2 = V.noise(i * 6.3 + 5);
      const x = Math.floor(n1 * V.w);
      const y = y0 + Math.floor(n2 * Math.max(1, y1 - y0));
      ctx.fillStyle = i % 2 ? c1 : c2;
      ctx.fillRect(x, y, 1, 3);
      ctx.fillRect(x - 1, y + 1, 1, 2);
      ctx.fillRect(x + 1, y + 1, 1, 2);
    }
  }

  function farmhouse(ctx, V, wx, palette) {
    const x = Math.round(wx - V.cam), wl = V.wl;
    if (x > V.w + 130 || x + 130 < -130) return;
    const W = 112, HH = 58;
    const wallY = wl - HH;
    band(ctx, x, wallY, W, HH, palette.wall);
    for (let i = 0; i < 130; i++) {
      const n1 = V.noise(i * 5.1 + wx), n2 = V.noise(i * 3.7 + wx);
      ctx.fillStyle = palette.wallDark;
      ctx.fillRect(x + Math.floor(n1 * W), wallY + Math.floor(n2 * HH), 1, 1);
    }
    const RH = 22, OVER = 8, CX = x + (W >> 1);
    const half0 = 8, half1 = (W >> 1) + OVER;
    for (let r = 0; r < RH; r++) {
      const half = half0 + Math.round((half1 - half0) * r / (RH - 1));
      band(ctx, CX - half, wallY - RH + r, half * 2, 1, palette.roof);
    }
    band(ctx, CX - 4, wallY - RH - 3, 8, 4, palette.chimney || palette.roofDark);
    band(ctx, x + 18, wallY + 16, 16, 14, palette.windowLit ? '#f0d080' : '#2a2420');
    band(ctx, x + 76, wallY + 16, 16, 14, palette.windowLit ? '#f0d080' : '#2a2420');
    band(ctx, x + 18, wallY + 22, 16, 1, palette.trim);
    band(ctx, x + 24, wallY + 16, 1, 14, palette.trim);
    band(ctx, x + 76, wallY + 22, 16, 1, palette.trim);
    band(ctx, x + 82, wallY + 16, 1, 14, palette.trim);
    band(ctx, x + 50, wallY + HH - 26, 14, 26, palette.door);
    band(ctx, x + 51, wallY + HH - 25, 12, 24, palette.doorLight);
    ctx.fillStyle = palette.trim;
    ctx.fillRect(x + 60, wallY + HH - 14, 2, 2);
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
    ctx.fillStyle = palette.trim;
    for (let i = 0; i < 16; i++) { ctx.fillRect(x + 8 + i, wallY + 8 + i, 2, 2); ctx.fillRect(x + W - 10 - i, wallY + 8 + i, 2, 2); }
    band(ctx, x, wallY, W, 3, palette.trim);
    const RH = 20, OVER = 7, CX = x + (W >> 1);
    const half0 = 6, half1 = (W >> 1) + OVER;
    for (let r = 0; r < RH; r++) {
      const half = half0 + Math.round((half1 - half0) * r / (RH - 1));
      band(ctx, CX - half, wallY - RH + r, half * 2, 1, palette.roof || '#5a4030');
    }
    band(ctx, x + 30, wl - 34, 30, 34, palette.barnDark);
    band(ctx, x + 32, wl - 32, 26, 32, palette.barn);
    band(ctx, x + 44, wl - 32, 2, 32, palette.barnDark);
  }

  const PROPS = {
    well(ctx, V, wx) {
      const x = Math.round(wx - V.cam), wl = V.wl;
      if (x < -20 || x > V.w + 20) return;
      band(ctx, x - 8, wl - 10, 16, 10, '#6a6a78');
      band(ctx, x - 6, wl - 12, 12, 3, '#8a8a98');
      band(ctx, x - 1, wl - 28, 2, 16, '#4a3a28');
      band(ctx, x - 8, wl - 30, 16, 3, '#5a4a34');
    },
    cart(ctx, V, wx) {
      const x = Math.round(wx - V.cam), wl = V.wl;
      if (x < -30 || x > V.w + 30) return;
      band(ctx, x - 14, wl - 14, 28, 10, '#6a4a30');
      band(ctx, x - 12, wl - 18, 24, 5, '#8a6440');
      ctx.fillStyle = '#2a2420';
      ctx.beginPath(); ctx.arc(x - 10, wl - 4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a5040';
      ctx.beginPath(); ctx.arc(x - 10, wl - 4, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a2420';
      ctx.beginPath(); ctx.arc(x + 11, wl - 4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a5040';
      ctx.beginPath(); ctx.arc(x + 11, wl - 4, 2, 0, Math.PI * 2); ctx.fill();
    },
    fence(ctx, V, wx) {
      const x0 = Math.round(wx - V.cam), wl = V.wl;
      for (let i = 0; i < 8; i++) {
        const x = x0 + i * 14;
        if (x < -10 || x > V.w + 10) continue;
        band(ctx, x, wl - 16, 2, 16, '#6a5a40');
        band(ctx, x - 4, wl - 14, 10, 2, '#8a7a58');
        band(ctx, x - 4, wl - 8, 10, 2, '#8a7a58');
      }
    },
    table(ctx, V, wx) {
      const x = Math.round(wx - V.cam), wl = V.wl;
      if (x < -20 || x > V.w + 20) return;
      band(ctx, x - 12, wl - 12, 24, 3, '#7a5a38');
      band(ctx, x - 10, wl - 10, 2, 10, '#5a4030');
      band(ctx, x + 8, wl - 10, 2, 10, '#5a4030');
    },
    crate(ctx, V, wx) {
      const x = Math.round(wx - V.cam), wl = V.wl;
      if (x < -15 || x > V.w + 15) return;
      band(ctx, x - 6, wl - 12, 12, 12, '#8a6a40');
      band(ctx, x - 6, wl - 12, 12, 1, '#a88858');
      band(ctx, x - 6, wl - 6, 12, 1, '#6a4a28');
    },
    drawers(ctx, V, wx) {
      const x = Math.round(wx - V.cam), wl = V.wl;
      if (x < -20 || x > V.w + 20) return;
      band(ctx, x - 10, wl - 22, 20, 22, '#5a4a38');
      band(ctx, x - 8, wl - 18, 16, 5, '#7a6a50');
      band(ctx, x - 8, wl - 11, 16, 5, '#7a6a50');
      ctx.fillStyle = '#c8b070';
      ctx.fillRect(x - 1, wl - 16, 2, 2);
      ctx.fillRect(x - 1, wl - 9, 2, 2);
    },
    bush(ctx, V, wx) {
      const x = Math.round(wx - V.cam), wl = V.wl;
      if (x < -20 || x > V.w + 20) return;
      ctx.fillStyle = '#3a5a30';
      ctx.beginPath(); ctx.arc(x, wl - 12, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4a6a40';
      ctx.beginPath(); ctx.arc(x - 6, wl - 10, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 6, wl - 10, 7, 0, Math.PI * 2); ctx.fill();
    }
  };

  const FARM_P = {
    wall: '#c8b090', wallDark: '#b09a78', roof: '#6a3a30', roofDark: '#5a3028',
    door: '#4a3222', doorLight: '#5f422c', windowLit: true, barn: '#7a2e28',
    barnDark: '#5e2420', trim: '#e8dcc8', chimney: '#5a4030'
  };

  const ROOMS = {
    farm: function (ctx, V) {
      sky(ctx, V, ['#241a38', '#3c2350', '#6b2f4a', '#a8453f', '#d87a4a', '#f2b25c']);
      stars(ctx, V, 40, 11, Math.floor(V.horizon * 0.55), '#e8d8c0', true);
      clouds(ctx, V, 21, Math.floor(V.horizon * 0.2), Math.floor(V.horizon * 0.75), '#4a2c50', 0.15, 0.55);
      const sunX = Math.round(80 - V.cam * 0.2), sunY = V.horizon - 10;
      ctx.fillStyle = '#ffdf8a';
      ctx.beginPath(); ctx.arc(sunX, sunY, 12, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.arc(sunX, sunY, 20, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      hills(ctx, V, '#3a2438', 12, 3, 0.3);
      hills(ctx, V, '#2e1c30', 6, 8, 0.45);
      ground(ctx, V, '#7a5c40', '#6b4a34', '#54381f', null, 0);
      driveway(ctx, V, 515, '#8a6a48', '#5c4030');
      grassTufts(ctx, V, 31, '#4a3a28', '#5c4a34', V.horizon + 6, V.wl - 12);
      farmhouse(ctx, V, 330, FARM_P);
      barn(ctx, V, 470, FARM_P);
      PROPS.well(ctx, V, 90);
      PROPS.cart(ctx, V, 250);
      PROPS.fence(ctx, V, 560);
      PROPS.table(ctx, V, 170);
      PROPS.crate(ctx, V, 395);
      for (let i = 0; i < 3; i++) {
        const cx = Math.round((40 + i * 90 + Math.sin(V.t * 0.4 + i) * 20) - V.cam * 0.4);
        const cy = Math.round(V.horizon * 0.4 + Math.sin(V.t + i) * 3);
        ctx.fillStyle = '#1a1410';
        ctx.fillRect(cx, cy, 2, 1);
        ctx.fillRect(cx - 1, cy + 1, 1, 1);
        ctx.fillRect(cx + 2, cy + 1, 1, 1);
      }
    },
    harbour: function (ctx, V) {
      sky(ctx, V, ['#1a2038', '#2a3858', '#4a6080', '#6a88a0', '#8aa8b8']);
      stars(ctx, V, 34, 17, Math.floor(V.horizon * 0.5), '#c8d0e8', true);
      clouds(ctx, V, 18, 10, Math.floor(V.horizon * 0.45), '#6a7898', 0.2, 0.3);
      band(ctx, 0, V.horizon - 2, V.w, 4, '#2a3a5a');
      ground(ctx, V, '#b8b6c4', '#9a98ac', '#7e7c92', '#c8c4d0', V.wl - 2);
      for (let i = 0; i < 50; i++) {
        const n1 = V.noise(i * 4.2 + 2), n2 = V.noise(i * 8.1 + 5);
        ctx.fillStyle = '#8a8898';
        ctx.fillRect(Math.floor(n1 * V.w), V.horizon + 4 + Math.floor(n2 * (V.wl - V.horizon - 6)), 3 + Math.floor(n2 * 4), 2);
      }
      farmhouse(ctx, V, 120, {
        wall: '#8a8a98', wallDark: '#6a6a78', roof: '#4a4a58', roofDark: '#3a3a48',
        door: '#32281e', doorLight: '#4a3a2a', windowLit: true, barn: '#4a3a30', barnDark: '#3a2e26', trim: '#8a7c6a'
      });
      PROPS.crate(ctx, V, 280);
      PROPS.crate(ctx, V, 300);
      PROPS.fence(ctx, V, 360);
    },
    marsh: function (ctx, V) {
      sky(ctx, V, ['#2a3830', '#3a5040', '#5a7050', '#7a9060', '#9ab070']);
      clouds(ctx, V, 24, 8, Math.floor(V.horizon * 0.5), '#6a8070', 0.18, 0.25);
      hills(ctx, V, '#2a4030', 10, 2, 0.25);
      ground(ctx, V, '#5e7a4a', '#527044', '#3e5a36', '#8a7c60', V.wl - 2);
      for (let i = 0; i < 40; i++) {
        const n1 = V.noise(i * 6.6 + 3), n2 = V.noise(i * 4.4 + 8);
        const x = Math.floor(n1 * V.w), y = V.horizon + 8 + Math.floor(n2 * (V.wl - V.horizon - 16));
        ctx.fillStyle = '#3a6a8a';
        ctx.fillRect(x, y, 4 + (i % 5), 2);
      }
      grassTufts(ctx, V, 50, '#3a5a30', '#4a6a40', V.horizon + 4, V.wl - 8);
      PROPS.bush(ctx, V, 200);
      PROPS.bush(ctx, V, 420);
      PROPS.fence(ctx, V, 500);
    },
    town: function (ctx, V) {
      sky(ctx, V, ['#d8e8f0', '#c0d8e8', '#a8c8e0', '#90b8d8', '#78a8d0']);
      clouds(ctx, V, 45, Math.floor(V.horizon * 0.2), Math.floor(V.horizon * 0.7), '#e8f0f4', 0.1, 0.8);
      band(ctx, 0, V.horizon - 8, V.w, 10, '#3a6a8a');
      band(ctx, 0, V.horizon - 4, V.w, 6, '#4a7a98');
      ground(ctx, V, '#5e7a4a', '#527044', '#3e5a36', '#8a7c60', V.wl - 2);
      for (let i = 0; i < 30; i++) {
        const n1 = V.noise(i * 5.5 + 1), n2 = V.noise(i * 3.3 + 2);
        const x = Math.floor(n1 * V.w), y = V.horizon - 7 + (i % 3);
        ctx.fillStyle = '#e8f0f8';
        ctx.fillRect(x, y, 2, 1);
      }
      grassTufts(ctx, V, 61, '#4e6a3e', '#6a8a54', V.horizon + 4, V.wl - 10);
      farmhouse(ctx, V, 460, {
        wall: '#d8d0c0', wallDark: '#c0b8a8', roof: '#5a4030', roofDark: '#4a3020',
        door: '#3a2e22', doorLight: '#52402e', windowLit: false, barn: '#6a5a48', barnDark: '#544438', trim: '#d8d0c0'
      });
      PROPS.table(ctx, V, 200);
      PROPS.crate(ctx, V, 320);
      for (let i = 0; i < 4; i++) {
        const cx = Math.round((100 + i * 70 + Math.sin(V.t * 1.1 + i) * 10) - V.cam * 0.3);
        const cy = Math.round(V.horizon * 0.5 + Math.sin(V.t * 1.3 + i) * 4);
        ctx.fillStyle = '#1a2030';
        ctx.fillRect(cx, cy, 2, 1);
        ctx.fillRect(cx - 1, cy + 1, 1, 1);
        ctx.fillRect(cx + 2, cy + 1, 1, 1);
      }
    },
    interior: function (ctx, V) {
      band(ctx, 0, 0, V.w, V.horizon, '#2a2218');
      band(ctx, 0, V.horizon, V.w, V.wl - V.horizon, '#3a3020');
      band(ctx, 0, V.wl, V.w, V.h - V.wl, '#1a1410');
      for (let i = 0; i < 20; i++) {
        band(ctx, i * 18, 0, 2, V.horizon, '#1a1410');
      }
      band(ctx, 40, 20, 30, 24, '#f0d080');
      band(ctx, 42, 22, 26, 20, '#e8c060');
      PROPS.drawers(ctx, V, 430);
      PROPS.table(ctx, V, 200);
      PROPS.crate(ctx, V, 280);
    }
  };

  function paintTitle(ctx, V) {
    sky(ctx, V, ['#1a1020', '#2a1830', '#4a2040', '#6a3050', '#8a4060', '#a85040']);
    stars(ctx, V, 70, 5, Math.floor(V.horizon), '#e8e0d0', false);
    const sunX = Math.round(V.w * 0.62), sunY = V.horizon - 6;
    ctx.fillStyle = '#f0c070';
    ctx.beginPath(); ctx.arc(sunX, sunY, 14, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.2;
    ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    hills(ctx, V, '#2a1830', 14, 3, 0.12);
    hills(ctx, V, '#241528', 8, 8, 0.2);
    ground(ctx, V, '#5c422c', '#4a3424', '#3a2818', null, 0);
    const savedCam = V.cam; V.cam = Math.round(savedCam * 0.65 + 40);
    driveway(ctx, V, 475, '#6a5138', '#3a2818');
    farmhouse(ctx, V, 300, FARM_P);
    barn(ctx, V, 430, FARM_P);
    V.cam = savedCam;
  }

  window.SPOR_ROOMS = { painters: ROOMS, props: PROPS, title: paintTitle };
})();
