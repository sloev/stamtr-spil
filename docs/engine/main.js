/* SPOR engine — fullscreen pixel-art adventure.
   A zoomed world canvas for the scene, a pixel UI canvas and a hi-res text
   canvas, all integer-scaled to cover the screen. Controlled only by the
   on-screen buttons (or keyboard). No DOM UI.
   This module runs the frame loop, exposes SPOR_DEBUG for tests and boots. */

import { CHAPTERS, S } from './state.js';
import { beginPlay } from './chapters.js';
import { clamp } from './draw.js';
import { AT } from './figures.js';
import { interactNearest, leaveTitle, nearestSpot } from './input.js';
import { objectiveText } from './journal.js';
import { drawPlay } from './play.js';
import { enterScene, walkline } from './scenes.js';
import { resize, ui, worldCv } from './screen.js';
import { drawBoot, drawCard, drawSelect, drawTitle } from './screens.js';
import { give, lookAt } from './story.js';
import { update } from './update.js';
import * as ambience from '../audio/ambience.js';

/* ================= main loop ================= */
function draw() {
  S.buttons = [];
  const wv = S.mode === 'play' ? 'visible' : 'hidden';
  if (worldCv.style.visibility !== wv) worldCv.style.visibility = wv;
  ui.clearRect(0, 0, S.LOGW, S.LOGH);
  if (S.mode === 'boot') drawBoot();
  else if (S.mode === 'title') drawTitle();
  else if (S.mode === 'select') drawSelect();
  else if (S.mode === 'card' || S.mode === 'epilogue') drawCard();
  else if (S.mode === 'play') drawPlay();
  else if (S.mode === 'ending') drawCard();
  else drawBoot();
}
function frame(ts) {
  const dt = Math.min(0.05, (ts - S.lastTs) / 1000 || 0.016);
  S.lastTs = ts;
  update(dt);
  ambience.update(dt);
  draw();
  requestAnimationFrame(frame);
}

/* ================= boot ================= */
// Minimal debug/test hook (used by automated click-through tests; safe in production).
window.SPOR_DEBUG = {
  mode: () => S.mode,
  dialogIndex: () => (S.dlg ? S.dlg.i : null),
  puzzle: () => (S.pz ? { id: S.pz.id, sel: S.pz.sel, matched: Object.keys(S.pz.matched || {}), round: S.pz.round, step: S.pz.step, slots: (S.pz.slots || []).length } : null),
  save: () => S.save,
  buttonCount: () => S.buttons.length,
  player: () => (S.game ? { x: Math.round(S.game.player.x), cam: Math.round(S.game.cam), face: S.game.player.face } : null),
  scene: () => (S.game ? S.game.scene : null),
  goto: (id, x) => (S.game ? enterScene(id, x) : false),
  use: () => interactNearest(),
  near: () => { const s = nearestSpot(); return s ? s.id : null; },
  // Kept for older test scripts: orientation is always landscape now, so
  // this only steps past the title screen.
  orient: () => { if (S.mode === 'title') leaveTitle(); },
  actors: () => (S.game ? S.game.spots.filter(s => s.type === 'npc').map(s => ({ id: s.id, x: Math.round(s.x), face: s.actor.face, moving: s.actor.moving })) : []),
  critters: () => (S.game ? S.game.critters.map(c => ({ type: c.type, x: Math.round(c.x) })) : []),
  enter: (i) => { if (CHAPTERS[i]) beginPlay(CHAPTERS[i]); },
  warp: (x) => { if (S.game) { S.game.player.x = clamp(x, 24, S.game.ww - 24); S.game.player.tx = S.game.player.x; } },
  atlas: () => ({ ready: AT.ready, n: AT.n, fw: AT.fw, fh: AT.fh }),
  view: () => ({ w: S.LOGW, h: S.LOGH, scale: S.SCALE, wl: walkline(), touch: S.TOUCH, ws: S.WS, ww: S.WW, wh: S.WH, ctrl: S.CTRL, rot: S.ROT, portrait: false }),
  spots: () => (S.game ? S.game.spots.map(s => ({ id: s.id, type: s.type, kind: s.kind, x: Math.round(s.x), seen: !!S.game.seen[s.id] })) : []),
  buttons: () => S.buttons.map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h, hold: b.hold || null })),
  dialog: () => (S.dlg ? { who: S.dlg.who, i: S.dlg.i, n: S.dlg.lines.length } : null),
  toast: () => (S.toast && S.T <= S.toastUntil ? S.toast : ''),
  inv: () => (S.game ? ['knap'].concat(S.game.inv) : []),
  flags: () => (S.game ? Object.keys(S.game.flags) : []),
  worn: () => (S.game ? S.game.worn.slice() : []),
  state: () => (S.game ? { tod: S.game.tod, weather: S.game.weather, worn: S.game.worn.slice(), stuck: S.game.stuck } : null),
  collect: () => S.save.collectibles || {},
  meets: () => Object.keys(S.save.met || {}),
  give: (id) => S.game && give(id),
  flag: (f) => { if (S.game) S.game.flags[f] = true; },
  level: () => (S.game ? { lvl: S.game.player.lvl, y: Math.round(S.game.player.y), climbing: !!S.game.climb } : null),
  goal: () => (S.game ? objectiveText() : ''),
  lookAt: (id) => S.game && lookAt(id),
  audio: () => ambience.debug()
};

async function boot() {
  resize();
  try {
    await Promise.race([
      Promise.all([document.fonts.load('14px VT323'), document.fonts.load('8px "Press Start 2P"'), document.fonts.load('10px VT323')]),
      new Promise(r => setTimeout(r, 2200))
    ]);
  } catch (e) {}
  S.mode = 'title';
  requestAnimationFrame(frame);
}
boot();
