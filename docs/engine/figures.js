import { RM, S, SPR } from './state.js';

/* ================= sprites ================= */
export function drawSpriteMap(map, colors, frame, x, y, flip, scale) {
  if (!map.__id) map.__id = Math.random().toString(36).slice(2);
  if (!colors.__key) colors.__key = JSON.stringify(colors);
  const k = map.__id + colors.__key + frame;
  let cv = spriteCache[k];
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = map.w; cv.height = map.h;
    const c2 = cv.getContext('2d');
    for (const [px, py, ch] of map.px) {
      c2.fillStyle = colors[ch] || '#f0f';
      c2.fillRect(px, py, 1, 1);
    }
    spriteCache[k] = cv;
  }
  const s = scale || 1;
  x = Math.round(x); y = Math.round(y);
  if (flip) { S.ctx.save(); S.ctx.translate(x + map.w * s, y); S.ctx.scale(-1, 1); S.ctx.drawImage(cv, 0, 0, map.w * s, map.h * s); S.ctx.restore(); }
  else S.ctx.drawImage(cv, x, y, map.w * s, map.h * s);
}
const spriteCache = {};
export const johannes = SPR.johannes;
// Draw a figure, then draw it again on a scratch canvas to learn its
// outline: its edge is made to stand apart from the background, and the
// scene's light catches one side of it (rooms.js).
const figCv = document.createElement('canvas'); figCv.width = 64; figCv.height = 64;
const fctx = figCv.getContext('2d', { willReadFrequently: true });
// A figure's alpha mask depends only on what is drawn (sprite, frame, flip),
// so it is cached by a key from the caller instead of being redrawn and read
// back every frame.
const MASKS = new Map();
export function drawLit(V, x, y, w, h, draw, key) {
  x = Math.round(x); y = Math.round(y);
  draw(x, y);
  if (!RM.separateFigure) return;
  const M = 3, W = Math.min(64, w + M * 2), H = Math.min(64, h + M * 2);
  let mask = key && MASKS.get(key);
  if (!mask) {
    const keep = S.ctx;
    S.ctx = fctx; fctx.clearRect(0, 0, 64, 64);
    draw(M, M);
    S.ctx = keep;
    mask = fctx.getImageData(0, 0, W, H).data;
    if (key) { if (MASKS.size > 400) MASKS.clear(); MASKS.set(key, mask); }
  }
  RM.separateFigure(S.ctx, V, x - M, y - M, W, H, mask);   // keep every figure readable against its background
  if (RM.lightOf(V)) RM.litFigure(S.ctx, V, x - M, y - M, W, H, mask);
}

/* ==== character atlas: real sprite sheet (atlas.png + atlas.json) ==== */
/* The sheet is used when it loads; otherwise rendering falls back to the
   compiled pixel maps in sprites.js, so the game never breaks offline. */
export const AT = { ready: false, sheet: null, fw: 16, fh: 24, n: 0 };   // figure frame size; NPC bases share it
(function loadAtlas() {
  function paintFromMaps(j) {
    try {
      const cv = document.createElement('canvas');
      cv.width = j.meta.size.w; cv.height = j.meta.size.h;
      const c2 = cv.getContext('2d');
      for (const f of j.frames) {
        (f.map || []).forEach((row, y) => {
          for (let x = 0; x < row.length; x++) {
            const col = j.palette[row[x]];
            if (col) { c2.fillStyle = col; c2.fillRect(f.x + x, f.y + y, 1, 1); }
          }
        });
      }
      AT.sheet = cv; AT.ready = true;
    } catch (e) {}
  }
  if (typeof fetch !== 'function') return;
  fetch('atlas.json').then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j || !j.meta) return;
    AT.fw = j.meta.frameW || 16; AT.fh = j.meta.frameH || 24; AT.n = j.frames.length;
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth !== j.meta.size.w || img.naturalHeight !== j.meta.size.h) return paintFromMaps(j);
      const cv = document.createElement('canvas');
      cv.width = j.meta.size.w; cv.height = j.meta.size.h;
      cv.getContext('2d').drawImage(img, 0, 0);
      AT.sheet = cv; AT.ready = true;
    };
    img.onerror = () => paintFromMaps(j);
    img.src = j.meta.image || 'atlas.png';
  }).catch(() => {});
})();
export function drawAtlasFrame(i, x, y, flip) {
  if (!AT.ready || i < 0 || i >= AT.n) return false;
  x = Math.round(x); y = Math.round(y);
  if (flip) { S.ctx.save(); S.ctx.translate(x + AT.fw, y); S.ctx.scale(-1, 1); S.ctx.drawImage(AT.sheet, i * AT.fw, 0, AT.fw, AT.fh, 0, 0, AT.fw, AT.fh); S.ctx.restore(); }
  else S.ctx.drawImage(AT.sheet, i * AT.fw, 0, AT.fw, AT.fh, x, y, AT.fw, AT.fh);
  return true;
}
