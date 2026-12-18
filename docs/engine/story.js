import { S, showToast, tr } from './state.js';
import { say } from './dialog.js';
import { objectiveText } from './journal.js';
import { openPuzzle } from './puzzles.js';
import { persist } from './save.js';
import { gotoScene } from './scenes.js';

/* ================= actions ================= */
// Actions run in order: say, puzzle, note, goto (last), noise (last — an
// overheard reaction), and the adventure verbs give/take (carried objects),
// flag (story state), climb (to a level of the scene, e.g. a hay loft),
// fx (a short world effect), wear/unwear (work clothes, coats),
// hand_over (an object given away FOR GOOD — the journal keeps the fact),
// and set_tod / set_weather (the diegetic clock and the sky).
export function runActions(list, i) {
  i = i || 0;
  if (!list || i >= list.length) { S.game.acting = false; checkGoal(); return; }
  const a = list[i], next = () => runActions(list, i + 1);
  if (a.say) { say(a.say.who, a.say.lines || [a.say.text], next); }
  else if (a.puzzle) { openPuzzle(a.puzzle, next); }
  else if (a.note) { if (!S.save.notes.includes(a.note)) { S.save.notes.push(a.note); persist(); } resetStuck(); next(); }
  else if (a.goto) { S.game.acting = false; gotoScene(a.goto, a.x); }
  else if (a.give) { give(a.give); resetStuck(); next(); }
  else if (a.take) { S.game.inv = S.game.inv.filter(id => id !== a.take); resetStuck(); next(); }
  else if (a.flag) { S.game.flags[a.flag] = true; resetStuck(); next(); }
  else if (a.climb) { if (a.x != null) S.game.player.x = S.game.player.tx = a.x; climbTo(a.climb, next); }
  else if (a.fx) { startFx(a); next(); }
  else if (a.wear) { if (S.game.worn.indexOf(a.wear) < 0) S.game.worn.push(a.wear); showToast(tr('wearToast', { item: itemDef(a.wear).name }), 2000); resetStuck(); next(); }
  else if (a.unwear) { S.game.worn = S.game.worn.filter(x => x !== a.unwear); next(); }
  else if (a.hand_over) {
    const ho = a.hand_over;
    S.game.inv = S.game.inv.filter(x => x !== ho.item);
    if (ho.flag) S.game.flags[ho.flag] = true;
    if (ho.note && !S.save.notes.includes(ho.note)) { S.save.notes.push(ho.note); persist(); }
    showToast(tr('handOverToast', { item: itemDef(ho.item).name }), 2200);
    resetStuck(); next();
  }
  else if (a.set_tod) { S.game.tod = a.set_tod; next(); }
  else if (a.set_weather) { S.game.weather = a.set_weather; next(); }
  else if (a.use_up) {
    // an item that wears out: uses ticks down each time the world spends
    // it, consumed_on_use empties it at once — the pocket never carries
    // dead weight (§47)
    const id = typeof a.use_up === 'string' ? a.use_up : a.use_up.item;
    if (has(id)) {
      const d = itemDef(id);
      if (d.consumed_on_use) {
        S.game.inv = S.game.inv.filter(x => x !== id);
        showToast(tr('spentToast', { item: d.name }), 2200);
      } else {
        const left = (S.game.uses[id] != null ? S.game.uses[id] : (d.uses || 1)) - 1;
        S.game.uses[id] = left;
        if (left <= 0) {
          S.game.inv = S.game.inv.filter(x => x !== id);
          showToast(tr('spentToast', { item: d.name }), 2200);
        } else showToast(tr('usesLeft', { item: d.name, n: left }), 2200);
      }
      resetStuck();
    }
    next();
  }
  else if (a.noise) {
    // A diegetic sound event: one hear-handler in the scene answers it once,
    // spoken as an overheard line; its own actions may chain on (a flag, an fx).
    const spec = typeof a.noise === 'string' ? { id: a.noise } : a.noise;
    S.game.noise = { id: spec.id, x: spec.at != null ? spec.at : S.game.player.x, t: S.T };
    resetStuck();
    const spot = S.game.spots.find(s => s.type === 'npc' && s.npc.hear && s.npc.hear.on_noise === spec.id && !S.game.heard[s.id + '#noise']);
    if (spot) {
      S.game.heard[spot.id + '#noise'] = true;
      const h = spot.npc.hear;
      say(h.who || spot.npc.name, h.lines || ['…'], () => runActions((h.actions || []).slice(), 0));
      return;
    }
    next();
  }
  else next();
}
// Progress resets the hint clock (WP-7): any flag, object or note counts.
function resetStuck() { if (S.game && S.game.stuck) { S.game.stuck.idle = 0; S.game.stuck.trans = 0; S.game.stuck.fired = {}; } }

/* ================= carried objects & story state ================= */
// The brass button is always in Johannes' pocket, in every chapter; other
// objects are picked up and used within a chapter (ch.items describes them).
export const KNAP = { name: tr('buttonName'), desc: [tr('buttonDesc')] };
export function itemDef(id) { return id === 'knap' ? KNAP : ((S.game.ch.items || {})[id] || { name: id, desc: [id] }); }
export function has(id) { return id === 'knap' || S.game.inv.includes(id); }
export function give(id) {
  if (S.game.inv.includes(id)) return;
  S.game.inv.push(id);
  showToast(tr('pocketToast', { item: itemDef(id).name.toUpperCase() }), 2200);
}
// A condition: every key given must hold. has/lacks (objects), flag/noflag,
// solved/unsolved (puzzles), met (an NPC whose first talk is heard),
// worn/not_worn (clothes actually worn), tod/weather (the diegetic clock
// and sky), scene/not_scene (current sub-scene), empty_hands (pocket empty),
// and present/absent/witness — NPCs near the spot being examined (§69, §70).
export function cond(c, spot) {
  if (!c) return true;
  const L = v => (v == null ? [] : [].concat(v));
  if (c.present != null || c.absent != null || c.witness != null) {
    const cx = spot ? spot.x : S.game.player.x;
    const near = id => S.game.spots.some(s => s.type === 'npc' && s.id === id && Math.abs(s.x - cx) < 64);
    const crowd = S.game.spots.filter(s => s.type === 'npc' && Math.abs(s.x - cx) < 80).length;
    if (!L(c.present).every(near)) return false;
    if (L(c.absent).some(near)) return false;
    if (c.witness != null && crowd < c.witness) return false;
  }
  return L(c.has).every(has) && L(c.lacks).every(i => !has(i)) &&
    L(c.flag).every(f => S.game.flags[f]) && L(c.noflag).every(f => !S.game.flags[f]) &&
    L(c.solved).every(k => S.game.puzzleDone[k]) && L(c.unsolved).every(k => !S.game.puzzleDone[k]) &&
    L(c.met).every(n => S.game.heard[n]) &&
    L(c.worn).every(w => S.game.worn.indexOf(w) >= 0) && L(c.not_worn).every(w => S.game.worn.indexOf(w) < 0) &&
    L(c.tod).every(t => S.game.tod === t) && L(c.weather).every(w => S.game.weather === w) &&
    L(c.scene).every(sc => S.game.scene === sc) && L(c.not_scene).every(sc => S.game.scene !== sc) &&
    (c.empty_hands ? S.game.inv.length === 0 : true);
}
// A hotspot's active state: its first "when" entry whose "if" holds, else itself.
export function spotState(s) {
  const W = s.hs && s.hs.when;
  if (W) for (let i = 0; i < W.length; i++) if (cond(W[i].if, s)) return { i, st: W[i] };
  return { i: -1, st: s.hs || {} };
}
export function spotPrompt(s) {
  if (s.type !== 'spot') return s.prompt || s.label;
  const st = spotState(s).st;
  return st.prompt || s.prompt || s.label;
}
export function levelDy(lvl) {
  if (!lvl || lvl === 'ground') return 0;
  const L = (S.game.sc.levels || {})[lvl];
  return L ? L.dy : 0;
}
export function spotShown(s) {
  if (s.type === 'spot' && s.hs.show && !cond(s.hs.show, s)) return false;
  return (s.level || 'ground') === S.game.player.lvl;
}
export function pendingReact(npc, spot) {
  const R = npc.react || [];
  for (let i = 0; i < R.length; i++) if ((R[i].repeat || !S.game.heard[npc.id + '#' + i]) && cond(R[i].if, spot)) return i;
  return -1;
}
// Johannes climbs the ladder he is standing at, to a level of the scene
// ({"levels": {"loft": {"dy": -52, "min": 112, "max": 296}}}) or back down.
function climbTo(lvl, then) {
  const p = S.game.player;
  S.game.climb = { from: p.y, to: levelDy(lvl), t: 0, lvl, then };
  S.game.climb.dur = Math.max(0.35, Math.abs(S.game.climb.to - S.game.climb.from) / 60);
}
function startFx(a) {
  const p = S.game.player;
  if (a.fx === 'gust') S.game.fx.push({ kind: 'paper', x0: p.x + p.face * 6, y0: -14, x1: a.to, y1: a.dy || -40, t: 0, dur: a.t || 1.9 });
  else if (a.fx === 'bell') S.game.fx.push({ kind: 'ring', x: a.to != null ? a.to : p.x, t: 0, dur: a.t || 1.2 });
  else if (a.fx === 'splash') S.game.fx.push({ kind: 'splash', x: a.to != null ? a.to : p.x, t: 0, dur: a.t || 0.9 });
}
export function checkGoal() {
  const t = objectiveText();
  if (t && t !== S.game.goal) { S.game.goal = t; S.game.goalPending = t; }
}
export function lookAt(id) {
  if (S.game.acting || S.dlg || S.pz || S.menuOpen || S.journalOpen || S.game.fade || S.game.climb) return;
  // Two carried objects that belong together combine on tap (§33):
  // itemA.combine[partnerB] fires, consumes both, gives the result.
  if (id !== 'knap' && itemDef(id).combine) {
    for (const partner of Object.keys(itemDef(id).combine)) {
      if (S.game.inv.indexOf(partner) >= 0) {
        const R = itemDef(id).combine[partner];
        S.game.acting = true;
        S.game.inv = S.game.inv.filter(x => x !== id && x !== partner);
        if (R.result) give(R.result);
        if (R.flag) S.game.flags[R.flag] = true;
        if (R.note && !S.save.notes.includes(R.note)) { S.save.notes.push(R.note); persist(); }
        resetStuck();
        say('Johannes', (R.say || [tr('combineToast')]).slice(), () => { S.game.acting = false; checkGoal(); });
        return;
      }
    }
  }
  S.game.acting = true;
  const lines = id === 'knap' ? (S.game.ch.button || KNAP.desc) : (itemDef(id).desc || [itemDef(id).name]);
  say('Johannes', [].concat(lines), () => { S.game.acting = false; });
}

// Small pixel pictures of carried objects: in the pocket bar and, where a
// hotspot "draw"s one, lying in the world.
const ICONS = {
  knap: { pal: { o: '#6a4a1a', Y: '#c89a30', y: '#e8c050', s: '#fff4c0' },
    rows: ['..ooo..', '.oyyyo.', 'oyYsYYo', 'oYsssYo', 'oYYsYYo', '.oYYYo.', '..ooo..'] },
  stige: { pal: { w: '#8a6a44', d: '#5a4028' },
    rows: ['w....w', 'wddddw', 'w....w', 'w....w', 'wddddw', 'w....w', 'w....w', 'wddddw', 'w....w', 'w....w', 'wddddw', 'w....w'] },
  ark: { pal: { p: '#ece4cc', k: '#5a5040', P: '#b8ae94' },
    rows: ['pppppp..', 'pkkkkpp.', 'ppppppPp', 'pkkkpppP', 'pppppppP', 'pkkkkkpP', 'pppppppP', 'pkkppppP', 'pPPPPPPP'] },
  sten: { pal: { l: '#9a948a', g: '#7a766c', d: '#4a4640' },
    rows: ['..lll..', '.lggll.', 'lggglgg', 'gggggdd', '.ddddd.'] },
  aeg: { pal: { e: '#e8dcc4', E: '#fffaf0', h: '#c8a84a', H: '#9a7e34' },
    rows: ['.e...e...e.', 'eEe.eEe.eEe', 'eee.eee.eee', 'hhhhhhhhhhh', '.H.HH.H.HH.'] },
  traad: { pal: { c: '#a8a4b0', d: '#6a6674' },
    rows: ['.cccc.', 'c....c', 'c.dd.c', 'c.dd.c', 'c....c', '.cccc.'] }
};
export function drawIcon(c, id, x, y) {
  const I = ICONS[id];
  if (!I) { c.fillStyle = '#c9a227'; c.fillRect(x, y, 5, 5); return; }
  I.rows.forEach((r, yy) => { for (let xx = 0; xx < r.length; xx++) { const k = I.pal[r[xx]]; if (k) { c.fillStyle = k; c.fillRect(x + xx, y + yy, 1, 1); } } });
}
export function iconSize(id) { const I = ICONS[id]; return I ? { w: I.rows[0].length, h: I.rows.length } : { w: 5, h: 5 }; }
