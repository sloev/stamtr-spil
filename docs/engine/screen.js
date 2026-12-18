import { S } from './state.js';
import { INTERIORS } from './scenes.js';

/* ================= canvas & scaling ================= */
/* Three stacked canvases in one stage:
     #world  the scene, at its own larger integer zoom (WS device px per world px)
     #game   pixel-art UI — panels, buttons, control bar — at SCALE
     #ui     hi-res text layer at device resolution
   On touch devices the stage is locked to landscape; where the OS cannot
   lock it, the stage itself is rotated 90°. */
const canvas = document.getElementById('game');
export const gctx = canvas.getContext('2d');
S.ctx = gctx;            // current pixel target; the world canvas while the scene is drawn
const stage = document.getElementById('stage') || document.body;
function layer(id) {
  let c = document.getElementById(id);
  if (!c) { c = document.createElement('canvas'); c.id = id; }
  return c;
}
export const worldCv = layer('world'), uiCv = layer('ui');
stage.insertBefore(worldCv, canvas);
stage.appendChild(uiCv);
export const wctx = worldCv.getContext('2d', { willReadFrequently: true });
export const ui = uiCv.getContext('2d');
const safeProbe = document.createElement('div');
safeProbe.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;' +
  'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
document.body.appendChild(safeProbe);
S.SCALE = 1; S.LOGW = 320; S.LOGH = 180; S.CSS_S = 1;
S.WS = 1; S.WW = 320; S.WH = 150;   // world zoom and world view size (world px)
S.CTRL = 30; S.SAFE = { l: 0, r: 0, b: 0 };          // control bar height (UI px) incl. safe area
S.ROT = false; S.OFF_X = 0; S.OFF_Y = 0;
function place(cv, w, h) {
  cv.style.position = 'absolute';
  cv.style.left = S.OFF_X + 'px'; cv.style.top = S.OFF_Y + 'px';
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
}
export function resize() {
  const DPR = Math.min(window.devicePixelRatio || 1, 3);
  const iw = window.innerWidth, ih = window.innerHeight;
  // Landscape only: on touch devices held portrait the stage itself is
  // rotated 90° where the OS cannot lock the orientation.
  S.ROT = S.TOUCH && iw < ih;
  const sw = S.ROT ? ih : iw, sh = S.ROT ? iw : ih;
  stage.style.width = sw + 'px'; stage.style.height = sh + 'px';
  stage.style.transform = S.ROT ? 'translate(' + iw + 'px,0) rotate(90deg)' : '';
  const ps = getComputedStyle(safeProbe), inset = (k) => parseFloat(ps[k]) || 0;
  // Rotated clockwise, the stage's left edge is the screen's top and its bottom the screen's left.
  const ins = S.ROT ? { l: inset('paddingTop'), r: inset('paddingBottom'), b: inset('paddingLeft') }
    : { l: inset('paddingLeft'), r: inset('paddingRight'), b: inset('paddingBottom') };
  const vwD = Math.max(240, Math.round(sw * DPR));
  const vhD = Math.max(180, Math.round(sh * DPR));
  S.SCALE = Math.max(1, Math.min(Math.floor(vwD / 320), Math.floor(vhD / 180)));
  S.LOGW = Math.max(240, Math.floor(vwD / S.SCALE));
  S.LOGH = Math.max(180, Math.floor(vhD / S.SCALE));
  S.CSS_S = S.SCALE / DPR;
  S.SAFE = { l: Math.ceil(ins.l / S.CSS_S), r: Math.ceil(ins.r / S.CSS_S), b: Math.ceil(ins.b / S.CSS_S) };
  S.CTRL = 30 + S.SAFE.b;
  // The scene is zoomed in past the UI scale so characters read clearly:
  // >= 116 world px above the control bar (ground 12 px up, so a farmhouse
  // with its chimney, ~102 px tall, still fits under the top bar); never
  // narrower than 200 px.
  const playDev = (S.LOGH - S.CTRL) * S.SCALE;
  // Inside a cutaway house, the zoom fits the whole house: 134 px for
  // the barn with its hay loft, 104-110 px for the low dwellings.
  const cut = S.game && S.game.sc && INTERIORS[S.game.sc.room];
  S.WS = Math.max(S.SCALE, Math.floor(playDev / Math.max(cut || 0, 116)));   // never closer than outdoors
  while (S.WS > S.SCALE && vwD / S.WS < 200) S.WS--;
  S.WW = Math.ceil(S.LOGW * S.SCALE / S.WS);
  S.WH = Math.ceil(playDev / S.WS);
  S.OFF_X = Math.max(0, Math.floor((sw - S.LOGW * S.CSS_S) / 2));
  S.OFF_Y = Math.max(0, Math.floor((sh - S.LOGH * S.CSS_S) / 2));
  canvas.width = S.LOGW; canvas.height = S.LOGH;
  worldCv.width = S.WW; worldCv.height = S.WH;
  uiCv.width = S.LOGW * S.SCALE; uiCv.height = S.LOGH * S.SCALE;
  place(canvas, S.LOGW * S.CSS_S, S.LOGH * S.CSS_S);
  place(uiCv, S.LOGW * S.CSS_S, S.LOGH * S.CSS_S);
  place(worldCv, S.WW * S.WS / DPR, S.WH * S.WS / DPR);
  ui.setTransform(S.SCALE, 0, 0, S.SCALE, 0, 0);
  ui.textBaseline = 'top';
  gctx.imageSmoothingEnabled = false; wctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 150));
