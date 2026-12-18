/* SPOR audio — what the player hears in each scene.
   Called once per frame from the engine (engine/main.js). On entering a
   scene it surveys the room painter for sound marks (rooms/sounds.js: stoves,
   fires, clocks) and starts them where they are painted; it chooses the
   ambience beds from the sky and the place (birdsong by day, crickets at
   night, wind on grey or snowy days, the shore by the sea). Indoors the
   outdoor bed carries on, muffled as if heard through the walls.
   The listener follows Johannes. Sound is atmosphere only: nothing in the
   game depends on hearing it. */
import { S, showToast, tr } from '../engine/state.js';
import { persist } from '../engine/save.js';
import RM from '../rooms/index.js';
import { FADE, INTERIORS } from '../engine/scenes.js';
import { worldView } from '../engine/play.js';
import * as A from './engine.js';

const SEA = { coast: 1, lango: 1, fishhouse: 1 };
let tipAt = 0, key = '', chapter = '', points = [], beds = {}, lastOutdoor = null;

// Which beds play in a scene, and how loud: {name: gain}.
function bedsFor(V) {
  const room = V.roomId || 'farm', L = (RM.looks || {})[V.chapterId] || {};
  const indoor = !!INTERIORS[room] || !RM.skyOf(V);
  let sky = RM.skyOf(V);
  if (indoor) sky = lastOutdoor;   // indoors: the weather outside this house
  const snow = L.weather === 'snow' || (room === 'street' && !RM.looks[V.chapterId]);
  const out = {};
  if (sky === 'moon') out.night = 1;
  else if (sky === 'grey' || snow) out.wind = 1;
  else if (sky === 'dusk') { out.day = 0.6; out.wind = 0.35; }
  else if (sky) out.day = 1;
  if (SEA[room] || L.sea) out.shore = indoor ? 0.6 : 1;
  if (snow && out.night) out.wind = 0.6;
  return { beds: out, indoor, sky: indoor ? lastOutdoor : sky };
}

// Paint the whole room once into a scratch canvas with V.sounds set, to find
// every sound mark in it (painters only paint what is in view).
let scratch = null;
function survey(room, V) {
  const w = Math.max(64, Math.min(4096, (S.game.ww || 640) + 64));
  if (!scratch) scratch = document.createElement('canvas');
  if (scratch.width !== w || scratch.height !== V.h) { scratch.width = w; scratch.height = V.h; }
  const ctx = scratch.getContext('2d', { willReadFrequently: true });
  const SV = Object.assign({}, V, { w, cam: -32, sounds: [] });
  try { (RM.painters[room] || RM.painters.farm)(ctx, SV); } catch (e) { return []; }
  const seen = new Set();
  return SV.sounds.filter(m => { const k = m.kind + ':' + Math.round(m.x); if (seen.has(k)) return false; seen.add(k); return true; });
}

function enter(V) {
  for (const e of points) A.remove(e);
  points = [];
  const room = V.roomId || 'farm';
  const M = 1 / A.PX_PER_M;
  for (const m of survey(room, V)) {
    // sources stand a little way into the scene, in front of the listener
    points.push(A.add({ name: m.kind, x: m.x * M, y: m.h * M, z: -1.2, gain: m.gain }));
  }
  const want = bedsFor(V);
  if (!want.indoor && want.sky) lastOutdoor = want.sky;
  for (const n of Object.keys(beds)) if (!want.beds[n]) { A.remove(beds[n]); delete beds[n]; }
  for (const [n, g] of Object.entries(want.beds)) {
    if (!beds[n]) beds[n] = A.add({ name: n, gain: g, muffle: 0 });
    else beds[n].gain = g * A.gainOf(n);
    A.setMuffle(beds[n], want.indoor ? 1 : 0);
  }
}

// For tests (SPOR_DEBUG.audio): what is playing and where.
export function debug() {
  return { available: A.available, points: points.filter(Boolean).map(e => ({ name: e.name, x: +e.x.toFixed(2), y: +e.y.toFixed(2), gain: +e.gain.toFixed(2) })),
    beds: Object.fromEntries(Object.entries(beds).map(([n, b]) => [n, { gain: +b.gain.toFixed(2), muffle: b.parts[0].muffle }])), ...A.stats() };
}

// The engine calls this every frame.
export function update(dt) {
  if (!A.available) return;
  A.muted(S.save && S.save.sound === false);
  const g = S.game;
  if (S.mode !== 'play' || !g) {
    A.setMaster(0);
    if (key) {   // leaving play: let everything fade out and stop
      for (const e of points.concat(Object.values(beds))) A.remove(e);
      points = []; beds = {}; key = '';
    }
    A.update(dt);
    return;
  }
  const k = g.ch.id + '/' + g.scene;
  if (k !== key) {
    if (g.ch.id !== chapter) { chapter = g.ch.id; lastOutdoor = null; }
    key = k; enter(worldView());
  }
  // fade through the scene change with the picture; duck under the journal and menu
  let m = 1;
  if (g.fade) { const t = g.fade.t / FADE; m = Math.max(0, Math.abs(1 - t)); }
  if (S.journalOpen || S.menuOpen) m *= 0.45;
  A.setMaster(m);
  // once per save, a few seconds into the first story: say it is 3D sound
  if (!S.save.tipHeadphones && S.save.sound !== false && A.stats().playing) {
    tipAt += dt;
    if (tipAt > 4 && S.T > S.toastUntil) { S.save.tipHeadphones = true; persist(); showToast(tr('headphonesToast'), 3600); }
  }
  const p = g.player, M = 1 / A.PX_PER_M;
  A.setListener(p.x * M, A.EAR + (p.y ? -p.y * M : 0), 0);
  A.update(dt);
}
