import { S, showToast, tr } from './state.js';
import { mkActor, mkCritter } from './actors.js';
import { clamp } from './draw.js';
import { resize } from './screen.js';

/* ================= scenes ================= */
// A chapter's main location is the chapter itself; ch.scenes holds its
// interiors. A hotspot action {"goto": id, "x": n} moves between them.
function sceneOf(id) { return id === 'main' ? S.game.ch : (S.game.ch.scenes || {})[id]; }
export function enterScene(id, x) {
  const sc = sceneOf(id);
  if (!sc) return false;
  const ch = S.game.ch;
  S.game.scene = id; S.game.sc = sc; S.game.ww = sc.worldWidth || 640;
  const p = S.game.player;
  p.x = p.tx = clamp(x == null ? 48 : x, 24, S.game.ww - 24);
  p.moving = false; p.walkDist = 0; p.y = 0; p.lvl = 'ground';
  S.game.spots = []; S.game.critters = []; S.game.fx = []; S.game.climb = null;
  for (const n of (sc.npcs || [])) {
    S.game.spots.push({ type: 'npc', id: n.id, npc: n, actor: mkActor(n), x: n.x, label: n.name, prompt: tr('talkTo', { name: n.name.split(' ')[0] }) });
  }
  for (const h of (sc.hotspots || [])) {
    const door = (h.actions || []).some(a => a.goto);
    S.game.spots.push({ type: 'spot', id: h.id, hs: h, x: h.x, level: h.level || 'ground', label: h.label, prompt: h.prompt || h.label, kind: h.kind || (door ? 'door' : 'clue') });
  }
  if (id === 'main' && ch.final) S.game.spots.push({ type: 'final', id: 'final', x: ch.final.x, label: ch.final.label, prompt: ch.final.prompt || ch.final.label });
  for (const c of (sc.critters || [])) S.game.critters.push(mkCritter(c));
  resize();   // cutaway houses use their own zoom
  S.game.cam = camTarget();
  return true;
}
export const FADE = 0.22;  // seconds to black, then the same back in
export function gotoScene(id, x) {
  if (S.game && !S.game.fade && sceneOf(id)) {
    S.game.fade = { t: 0, id, x, swapped: false };
    if (S.game.stuck) S.game.stuck.trans++;   // wander counting for the hint system
  }
}
export function updateFade(dt) {
  const f = S.game.fade;
  if (!f) return;
  f.t += dt;
  if (!f.swapped && f.t >= FADE) {
    f.swapped = true;
    if (enterScene(f.id, f.x)) showToast((f.id === 'main' ? S.game.ch.place : S.game.sc.title).toUpperCase(), 1500);
  }
  if (f.t >= FADE * 2) S.game.fade = null;
}
export function camTarget() {
  // A cutaway house shows its outer walls too, so it gets 10 px of margin.
  const m = INTERIORS[S.game.sc.room] ? 10 : 0;
  if (S.game.ww + 2 * m <= S.WW) return -Math.floor((S.WW - S.game.ww) / 2);   // narrow room: centred
  return clamp(S.game.player.x - S.WW * 0.42, -m, S.game.ww - S.WW + m);
}

/* ================= layout helpers ================= */
// cutaway houses, with the world px each needs on screen: roof, room, floor and foundation
export const INTERIORS = { parlour: 104, barn: 134, birthroom: 104, office: 110, fishhouse: 104, langohouse: 104, husmandshus: 104, storstue: 104 };
export function walkline() {
  // World px. The ground sits 12 px above the control bar.
  return S.WH - 12;
}
export function titleLine() {
  const base = S.LOGH - 20;
  return base - Math.max(0, Math.floor((base - 200) * 0.4));
}
