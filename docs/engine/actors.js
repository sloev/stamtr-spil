import { S, SPR, WALK_STEP } from './state.js';
import { dlgCap } from './dialog.js';
import { clamp, noise } from './draw.js';
import { has } from './story.js';

/* ================= people: NPC life ================= */
// NPCs breathe, blink, turn towards Johannes when he comes close, talk with
// their mouths while their line types out, and follow small routines
// (npc.routine: walk / wait / anim / face steps). Without a routine they
// shuffle a few steps around their spot now and then.
const NPC_SPEED = 24;
function shade(hex, f) {
  const v = parseInt(String(hex).slice(1, 7), 16) || 0;
  return '#' + [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(c => Math.round(c * f).toString(16).padStart(2, '0')).join('');
}
function npcColors(n) {
  const lk = n.look || {};
  const c = { h: lk.hair || '#3a2c20', s: lk.skin || '#e0b090', e: '#1a1410', c: lk.cloth || '#5a5a6a', a: lk.accent || '#8a3a30', b: lk.boot || '#3a3228', w: '#e8f0f4' };
  c.C = lk.clothDark || shade(c.c, 0.78);
  c.d = shade(c.C, 0.72);
  c.m = shade(c.s, 0.82);   // skin shade: ear, mouth
  return c;
}
export function mkActor(n) {
  return {
    n, x: n.x, home: n.x, face: n.face || -1, moving: false, talk: false, walkDist: 0,
    anim: null, step: -1, until: S.T + 1 + Math.random() * 2, target: null,
    blinkAt: S.T + 1 + Math.random() * 3, seed: Math.random() * 6, cols: npcColors(n),
    frames: SPR.dressed ? SPR.dressed(n.base, SPR.wearFor(n)) : null
  };
}
function nextStep(a) {
  a.anim = null;
  const R = a.n.routine;
  if (R && R.length) {
    a.step = (a.step + 1) % R.length;
    const st = R[a.step];
    if (st.walk != null) a.target = clamp(st.walk, 24, S.game.ww - 24);
    else if (st.anim) { a.anim = st.anim; a.until = S.T + (st.t || 3); if (st.face) a.face = st.face; }
    else if (st.face) { a.face = st.face; a.until = S.T + (st.t || 0.5); }
    else a.until = S.T + (st.wait || 2);
    return;
  }
  a.step++;
  if (a.step % 2 === 0) a.until = S.T + 3 + noise(a.seed + a.step) * 4;
  else if (Math.abs(a.x - a.home) > 2) a.target = a.home;
  else a.target = clamp(a.home + (noise(a.seed * 3 + a.step) > 0.5 ? 1 : -1) * (6 + Math.floor(noise(a.step + a.seed) * 8)), 24, S.game.ww - 24);
}
export function updateActors(dt) {
  const p = S.game.player;
  for (const s of S.game.spots) {
    if (s.type !== 'npc') continue;
    const a = s.actor;
    a.talk = !!(S.dlg && S.dlg.who === a.n.name);
    // follows Johannes while a specific object is carried (§100)
    if (a.n.follow_if_item && has(a.n.follow_if_item) && !S.dlg) {
      if (Math.abs(p.x - a.x) > 26) {
        a.target = clamp(p.x - Math.sign(p.x - a.x) * 20, 24, S.game.ww - 24);
      } else {
        a.target = null; a.moving = false;
        a.until = Math.max(a.until, S.T + 1.2);
        if (Math.abs(p.x - a.x) > 1) a.face = p.x > a.x ? 1 : -1;
      }
    }
    if (a.talk || Math.abs(p.x - a.x) < 34) {
      // stop for Johannes and look at him
      a.moving = false; a.anim = null; a.walkDist = 0;
      if (Math.abs(p.x - a.x) > 1) a.face = p.x > a.x ? 1 : -1;
      a.until = Math.max(a.until, S.T + 1.5);
    } else if (a.target != null) {
      const dx = a.target - a.x, st = Math.sign(dx) * Math.min(Math.abs(dx), NPC_SPEED * dt);
      if (dx) a.face = dx > 0 ? 1 : -1;
      a.x += st; a.walkDist += Math.abs(st); a.moving = true;
      if (Math.abs(a.target - a.x) < 0.5) { a.x = a.target; a.target = null; a.moving = false; a.walkDist = 0; a.until = S.T + 0.6; }
    } else if (S.T >= a.until) nextStep(a);
    s.x = a.x;
  }
}
export function actorFrame(a) {
  const I = SPR.actorIdx;
  if (a.moving) return I.walk[Math.floor(a.walkDist / WALK_STEP) % I.walk.length];
  if (a.talk) return (S.dlg && S.dlg.chars < dlgCap()) ? [I.talk[0], I.idle, I.talk[0], I.talk[1]][Math.floor(S.T * 8) % 4] : I.idle;
  if (a.anim === 'work') return I.work[Math.floor(S.T * 2.5 + a.seed) % 2];
  if (a.anim === 'write') return I.write[Math.floor(S.T * 3 + a.seed) % 2];
  if (a.anim === 'reach') return I.reach;
  if (S.T > a.blinkAt) {
    if (S.T < a.blinkAt + 0.14) return I.blink;
    a.blinkAt = S.T + 2.5 + noise(S.T) * 3;
  }
  return Math.sin(S.T * 1.7 + a.seed) > 0.4 ? I.breathe : I.idle;
}

/* ================= animals ================= */
// Hens peck and scatter, cats keep their distance, dogs trot after
// Johannes, a horse looks out over its stall.
export function mkCritter(c) {
  return { type: c.type, x: c.x, home: c.x, range: c.range || 30, face: c.face || 1, st: 'idle', until: S.T + Math.random() * 2, target: null, speed: 14, dist: 0, flee: false, seed: Math.random() * 9, dy: c.dy || 0 };
}
export function updateCritters(dt) {
  const p = S.game.player, lo = 10, hi = S.game.ww - 10;
  for (const c of S.game.critters) {
    if (c.type === 'horse') continue;
    const d = p.x - c.x, ad = Math.abs(d);
    if (c.type === 'dog' && ad > 44 && ad < 150) { c.target = clamp(p.x - Math.sign(d) * 26, lo, hi); c.speed = 36; }
    if (!c.flee && ((c.type === 'hen' && ad < 18) || (c.type === 'cat' && ad < 26) || (c.type === 'sheep' && ad < 16))) {
      c.target = clamp(c.x - (d >= 0 ? 1 : -1) * (c.type === 'cat' ? 44 : 26), lo, hi);
      c.speed = c.type === 'cat' ? 40 : (c.type === 'sheep' ? 26 : 34); c.flee = true;
    }
    // a goose comes at you with its neck out, then loses interest
    if (c.type === 'goose' && c.target == null && ad > 14 && ad < 46 && S.T >= c.until && noise(c.seed + Math.floor(S.T * 2)) > 0.6) { c.target = clamp(p.x - Math.sign(d) * 12, lo, hi); c.speed = 22; c.st = 'hiss'; }
    if (c.target != null) {
      const dx = c.target - c.x, st = Math.sign(dx) * Math.min(Math.abs(dx), c.speed * dt);
      if (dx) c.face = dx > 0 ? 1 : -1;
      c.x += st; c.dist += Math.abs(st);
      if (Math.abs(c.target - c.x) < 0.5) { c.target = null; c.flee = false; c.st = 'idle'; c.until = S.T + 1 + noise(c.seed + S.T) * 2; }
    } else if (S.T >= c.until) {
      const r = noise(c.seed + Math.floor(S.T * 10)), r2 = noise(c.seed * 2 + Math.floor(S.T * 7));
      if (c.type === 'hen') {
        if (r < 0.5) { c.st = 'peck'; c.until = S.T + 0.8 + r * 2; }
        else { c.st = 'idle'; c.target = clamp(c.home + (r2 - 0.5) * 2 * c.range, lo, hi); c.speed = 14; }
      } else if (c.type === 'cat') {
        c.st = r < 0.5 ? 'flick' : 'sit'; c.until = S.T + 1 + r * 2;
        if (r > 0.8 && Math.abs(c.x - c.home) > 8 && ad > 40) { c.target = c.home; c.speed = 18; }
      } else if (c.type === 'cow' || c.type === 'sheep') {
        if (r < 0.65) { c.st = r < 0.3 ? 'chew' : 'graze'; c.until = S.T + 2 + r * 3; }
        else { c.st = 'idle'; c.target = clamp(c.home + (r2 - 0.5) * 2 * c.range, lo, hi); c.speed = c.type === 'cow' ? 6 : 10; }
      } else if (c.type === 'goose') {
        c.st = r < 0.4 ? 'hiss' : 'idle'; c.until = S.T + 2.5 + r * 2;
        if (c.st === 'idle' && Math.abs(c.x - c.home) > c.range) { c.target = c.home; c.speed = 12; }
      } else if (c.type === 'dog') {
        c.st = 'idle'; c.until = S.T + 1.5;
        if (Math.abs(c.x - c.home) > c.range && ad >= 150) { c.target = c.home; c.speed = 24; }
      }
    }
  }
}
export function critterFrame(c) {
  const moving = c.target != null, step = Math.floor(c.dist / 3) % 2;
  if (c.type === 'hen') return moving ? (step ? 'walk' : 'idle') : (c.st === 'peck' && Math.floor(S.T * 6) % 2 ? 'peck' : 'idle');
  if (c.type === 'cat') return moving ? (step ? 'walk' : 'walk2') : (c.st === 'flick' && Math.floor(S.T * 3) % 2 ? 'flick' : 'sit');
  if (c.type === 'dog') return moving ? (step ? 'walk' : 'idle') : (Math.abs(S.game.player.x - c.x) < 60 && Math.floor(S.T * 6) % 2 ? 'wag' : 'idle');
  if (c.type === 'cow') return moving ? (step ? 'walk' : 'idle') : (c.st === 'chew' ? (Math.floor(S.T * 2) % 2 ? 'chew' : 'graze') : (c.st === 'graze' ? 'graze' : 'idle'));
  if (c.type === 'sheep') return moving ? (step ? 'walk' : 'idle') : (c.st === 'idle' ? 'idle' : 'graze');
  if (c.type === 'goose') return moving ? (step ? 'walk' : 'idle') : (c.st === 'hiss' && Math.abs(S.game.player.x - c.x) < 50 ? 'hiss' : 'idle');
  return Math.sin(S.T * 0.5 + c.seed) > 0.6 ? 'down' : 'idle';
}
