/* SPOR audio — a small 3D audio engine on top of Howler.js (vendor/howler*).
   Every sound is a point in space heard through an HRTF panner, which renders
   it binaurally: on headphones it sits left/right, up/down and in front of
   the listener, not just panned between two speakers.

   Coordinates are metres, Web Audio style: x to the right of the screen, y up,
   z out of the screen toward the player. The listener stands at Johannes'
   ears and faces INTO the scene (-z), so what is left on screen is left in
   the ears. World pixels become metres at PX_PER_M (Johannes is 24 px tall,
   about 1.7 m).

   An emitter is one playing loop. Point emitters stay where they were put;
   bed emitters are a ring of four decorrelated copies of one loop (each
   started at a different point in the file) placed around the listener and
   turning slowly, which gives a wide, enveloping ambience. Beds can be
   muffled (low-pass) to sound like outside heard through walls. */
import { SOUNDS } from './sounds.js';

export const PX_PER_M = 14;
export const EAR = 1.6;                 // ear height in metres
const BED_R = 3, BED_H = 2.2;           // the bed ring: radius and height around the listener
const FADE = 1.6;                       // per second: how fast volumes move toward their targets

const ok = typeof window.Howl === 'function' && typeof window.Howler === 'object';
const howls = {};
const emitters = new Set();
let listener = { x: 0, y: EAR, z: 0 }, spin = 0, master = 1, masterTarget = 0;

function howl(name) {
  if (howls[name]) return howls[name];
  const S = SOUNDS[name];
  return (howls[name] = new window.Howl({ src: ['./audio/sfx/' + S.file], loop: true, preload: true, volume: 1 }));
}

const PANNER = { panningModel: 'HRTF', distanceModel: 'inverse', refDistance: 1, rolloffFactor: 1, maxDistance: 80,
  coneInnerAngle: 360, coneOuterAngle: 360, coneOuterGain: 1 };

function start(e) {
  const h = howl(e.name);
  const go = () => {
    if (e.dead || e.id != null) return;
    e.id = h.play();
    h.volume(0, e.id);
    h.pos(e.x, e.y, e.z, e.id);
    h.pannerAttr(Object.assign({}, PANNER, { refDistance: e.ref, rolloffFactor: e.bed ? 0 : 1.1 }), e.id);
    const d = h.duration();
    if (d > 1) h.seek((e.offset * d) % d, e.id);   // decorrelate copies of the same loop
    if (e.muffle != null) route(e, h);
  };
  if (h.state() === 'loaded') go(); else h.once('load', go);
}

// Put a low-pass filter after this sound's gain node, before the master bus.
// (Howler's chain is source -> panner -> gain node -> master.)
function route(e, h) {
  const s = h._soundById(e.id), ctx = window.Howler.ctx;
  if (!s || !s._node || !ctx || e.filter) return;
  e.filter = ctx.createBiquadFilter();
  e.filter.type = 'lowpass'; e.filter.Q.value = 0.5;
  e.filter.frequency.value = 20000;
  s._node.disconnect(); s._node.connect(e.filter); e.filter.connect(window.Howler.masterGain);
}

/* Add a sound. o: {name, x, y, z (metres), gain, bed, muffle (0..1)}.
   Returns the emitter; change e.gain to fade it, call remove(e) to fade out. */
export function add(o) {
  if (!ok || !SOUNDS[o.name]) return null;
  const S = SOUNDS[o.name];
  const base = { name: o.name, gain: (o.gain == null ? 1 : o.gain) * S.gain, ref: S.ref || BED_R, vol: 0,
    muffle: o.muffle == null ? null : o.muffle, dead: false };
  if (S.bed || o.bed) {
    // a ring of four copies around the listener; quieter each so they sum to the bed's level
    const ring = { bed: true, parts: [], get gain() { return this._g; }, set gain(g) { this._g = g; for (const p of this.parts) p.gain = g / 2; } };
    for (let i = 0; i < 4; i++) {
      const p = Object.assign({}, base, { bed: true, angle: Math.PI / 4 + i * Math.PI / 2, offset: 0.13 + i * 0.29, x: 0, y: BED_H, z: 0, gain: base.gain / 2 });
      place(p); emitters.add(p); start(p); ring.parts.push(p);
    }
    ring._g = base.gain;
    ring.muffle = base.muffle;
    return ring;
  }
  const e = Object.assign(base, { x: o.x, y: o.y, z: o.z, offset: (o.x * 0.618 + 0.3) % 1 });   // spread copies of a loop without touching Math.random
  emitters.add(e); start(e);
  return e;
}
export function remove(e) {
  if (!e) return;
  for (const p of (e.parts || [e])) { p.gain = 0; p.dying = true; }
}

function place(p) {
  const a = p.angle + spin;
  p.x = listener.x + Math.cos(a) * BED_R; p.z = listener.z + Math.sin(a) * BED_R; p.y = BED_H;
}

export function setListener(x, y, z) {
  listener = { x, y, z };
  if (ok) window.Howler.pos(x, y, z);
}
export function setMaster(v) { masterTarget = v; }

// The master bus: Howler's master -> a gentle compressor -> make-up gain.
// Field recordings are quiet next to music; this lifts the whole mix by
// about 7 dB and the compressor keeps a close fire from clipping.
let busReady = false;
function bus() {
  const H = window.Howler, ctx = H.ctx;
  if (busReady || !ctx || !H.masterGain) return;
  busReady = true;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.01; comp.release.value = 0.25;
  const makeup = ctx.createGain(); makeup.gain.value = 2.2;
  const lim = ctx.createDynamicsCompressor();   // a brick wall just under full scale
  lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
  H.masterGain.disconnect(); H.masterGain.connect(comp); comp.connect(makeup); makeup.connect(lim); lim.connect(ctx.destination);
  H._sporOut = lim;   // the final output, for tests that record the mix
}

// Once per frame: move volumes toward their targets, turn the beds, drop
// emitters that have faded out.
export function update(dt) {
  if (!ok) return;
  bus();
  const k = Math.min(1, dt * FADE * 2.5);
  master += (masterTarget - master) * k;
  if (Math.abs(master - masterTarget) < 0.002) master = masterTarget;
  window.Howler.volume(master);
  spin += dt * 0.05;   // a slow turn keeps the bed from sounding pinned to the head
  for (const e of emitters) {
    const h = howls[e.name];
    if (e.bed) place(e);
    if (e.id == null) { if (e.dying) { e.dead = true; emitters.delete(e); } continue; }
    const target = e.gain * (e.muffle ? 1 - 0.7 * e.muffle : 1);   // through a wall: duller and quieter
    e.vol += (target - e.vol) * k;
    if (e.dying && e.vol < 0.003) { h.stop(e.id); e.dead = true; emitters.delete(e); continue; }
    h.volume(e.vol, e.id);
    if (e.bed) h.pos(e.x, e.y, e.z, e.id);
    if (e.filter) {
      const m = e.muffle || 0, f = 20000 * Math.pow(500 / 20000, m);   // 0 = open, 1 = heard through a wall
      e.filter.frequency.setTargetAtTime(f, window.Howler.ctx.currentTime, 0.15);
    }
  }
}

export function setMuffle(ring, m) { if (ring) for (const p of (ring.parts || [ring])) p.muffle = m; }
export function muted(m) { if (ok) window.Howler.mute(!!m); }
export const available = ok;
export function stats() {
  let playing = 0;
  const list = [];
  for (const e of emitters) {
    if (e.id != null && !e.dying) playing++;
    list.push({ name: e.name, vol: +e.vol.toFixed(3), muffle: e.muffle, dying: !!e.dying });
  }
  return { emitters: emitters.size, playing, master: +master.toFixed(2), ctx: ok && window.Howler.ctx ? window.Howler.ctx.state : 'none', list };
}
export function gainOf(name) { return SOUNDS[name] ? SOUNDS[name].gain : 1; }
