/* SPOR rooms — the buildings of each chapter (house kit configs) and a few
   distant structures. */

import { bench, breadOven, bucket, churnStand, clogs, fishLine, hollyhocks, houseWindow, rainBarrel, storkNest, woodpile } from './housekit.js';
import { band, disc, hexLerp, mod } from './pixels.js';
import { pixelText, pixelTextWidth } from './scenery.js';

/* ---------- the buildings of each chapter ---------- */
// Doors keep the x their door hotspots expect (wx + door.x).
const WHITE_FR = '#f0ece0';
export const B = {
  // Nybøl 1930: a yellow-washed farmhouse under a half-hipped red tile roof,
  // a brick frontkvist over the door, woodshed lean-to and rain barrel.
  nybolHouse: {
    yard: { g1: '#5a4a2e', g2: '#7a6a40' },
    w: 112, h: 40, lit: true,
    wall: { kind: 'lime', c: '#d8b060', d: '#b8904a', dentil: true },
    plinth: { kind: 'brick', c: '#7a3a2e', d: '#5a2a22', h: 5 },
    roof: { kind: 'tile', shape: 'halfhip', h: 30, c: '#8a3a30', d: '#6a2a24', l: '#a8503e', ridge: '#5a2420' },
    winStyle: { frame: WHITE_FR, cols: 3, rows: 2 },
    win: [{ x: 8, y: 13, w: 12, h: 13 }, { x: 26, y: 13, w: 12, h: 13 }, { x: 78, y: 13, w: 12, h: 13 }, { x: 95, y: 13, w: 12, h: 13 }],
    door: { x: 57, w: 12, h: 23, kind: 'panel', c: '#3e5a4a', l: '#4e6e5a', orn: '#d8d0bc', frame: WHITE_FR, fan: true, steps: 1 },
    dormers: [{ kind: 'front', x: 57, w: 24, h: 14, wall: { kind: 'brick', c: '#9a4a3a', d: '#7a3628' }, gable: '#d8b060', edge: '#6a2a24' }],
    chim: [{ x: 18, kind: 'brick', c: '#8a4434', d: '#6a3024', h: 9 }, { x: 88, kind: 'brick', c: '#8a4434', d: '#6a3024', h: 9 }],
    lean: { side: 'L', w: 22, h: 24, open: true, stuff: 'wood', roof: { c: '#7a3a2e', d: '#5a2420' } },
    front(ctx, V, x, wallY, wl) { rainBarrel(ctx, x + 104, wl); clogs(ctx, x + 66, wl); }
  },
  // Nybøl: the barn — black half-timbering with red brick, a big hipped
  // thatch, the gate standing open ("En port står åben") and a hay hoist.
  nybolBarn: {
    yard: { g1: '#5a4a2e', g2: '#7a6a40' },
    w: 92, h: 30,
    wall: { kind: 'brick', c: '#9a4a3a', d: '#7a3628', l: '#a85a48', timber: '#2a2420', post: 13, rail: 12 },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'thatch', shape: 'hip', h: 34, c: '#8a7448', d: '#6a5634', l: '#b09a68', ridge: '#4a3e28', over: 7, sink: 3 },
    winStyle: { frame: '#2a2420', glass: '#1e1a16', cols: 2, rows: 1 },
    win: [{ x: 6, y: 14, w: 8, h: 6, arch: true }, { x: 78, y: 14, w: 8, h: 6, arch: true }],
    door: { x: 45, w: 30, h: 28, kind: 'gate', c: '#5a3e28', l: '#6a4c34', d: '#3a2818', frame: '#2a2420', ajar: true },
    dormers: [{ kind: 'hoist', x: 45, w: 16, h: 12, c: '#4a3426' }],
    smoke: false,
    front(ctx, V, x, wallY, wl) {   // a ladder against the wall (until Johannes carries it off)
      if (V.hide && V.hide.barnLadder) return;
      const lx = x + 82;
      band(ctx, lx, wl - 34, 1, 34, '#7a5a3a'); band(ctx, lx + 6, wl - 34, 1, 34, '#7a5a3a');
      for (let y = wl - 31; y < wl; y += 5) band(ctx, lx, y, 7, 1, '#8a6a44');
    }
  },
  // Egernsund 1932, a winter night: a narrow yellow-brick house with its
  // gable to the street, snow on the roof, a woodshed against the side.
  egernHome: {
    yard: { snow: true },
    w: 80, h: 34, lit: true,
    wall: { kind: 'brick', c: '#8a7a58', d: '#6a5c40', l: '#9a8a66' },
    plinth: { kind: 'tar', h: 4 },
    roof: { kind: 'tile', shape: 'gableEnd', h: 38, c: '#4a3a40', d: '#2e2430', l: '#5a4a50', over: 4, edge: 4, snow: true, dentil: true },
    winStyle: { frame: '#d8d0c0', cols: 2, rows: 3, snow: true, curtain: '#a84a4a' },
    win: [{ x: 13, y: 9, w: 13, h: 15 }, { x: 33, y: 9, w: 11, h: 15, lit: false, curtain: null }],
    door: { x: 58, w: 12, h: 23, kind: 'panel', c: '#3a2e24', l: '#4a3a2e', frame: '#d8d0c0', fan: true, steps: 1, canopy: '#2e2430' },
    chim: [{ x: 37, kind: 'brick', c: '#6a4a3a', d: '#4a3028', h: 6 }],
    lean: { side: 'R', w: 20, h: 20, open: true, stuff: 'wood', roof: { c: '#3a3038', d: '#2a2228', snow: true } },
    gable(ctx, V, cx, yTop, RH) {
      houseWindow(ctx, V, cx - 5, yTop + 16, 10, 11, { frame: '#d8d0c0', lit: true, cols: 2, rows: 2, snow: true });
      band(ctx, cx - 1, yTop + 9, 3, 3, '#1e1a1a');
    }
  },
  // Egernsund: the register office — plastered, quoined, a slate mansard
  // roof with dormers, tall arched windows, steps and a lamp at the door.
  egernOffice: {
    yard: { snow: true },
    w: 90, h: 44, lit: true,
    wall: { kind: 'lime', c: '#6e6e78', d: '#62626c', quoins: '#82828c' },
    plinth: { kind: 'granite', h: 5 },
    roof: { kind: 'slate', shape: 'mansard', h: 26, c: '#3e4450', d: '#2e323c', l: '#5a6270', over: 4, snow: true },
    winStyle: { frame: '#c8c8cc', cols: 2, rows: 3, snow: true, lit: true },
    win: [{ x: 8, y: 14, w: 10, h: 17, arch: true }, { x: 24, y: 14, w: 10, h: 17, arch: true }, { x: 56, y: 14, w: 10, h: 17, arch: true }, { x: 72, y: 14, w: 10, h: 17, arch: true }],
    door: { x: 44, w: 14, h: 25, kind: 'panel', c: '#3a3028', l: '#4a3e32', frame: '#c8c8cc', fan: true, steps: 3, lamp: true },
    dormers: [{ kind: 'box', x: 22, w: 12, h: 10, y: 11, c: '#6e6e78' }, { kind: 'box', x: 68, w: 12, h: 10, y: 11, c: '#6e6e78' }],
    chim: [{ x: 8, kind: 'brick', c: '#5a4a48', d: '#3e3232', h: 6 }, { x: 76, kind: 'brick', c: '#5a4a48', d: '#3e3232', h: 6 }],
    front(ctx, V, x, wallY) {
      band(ctx, x - 2, wallY, 94, 2, '#82828c');   // cornice
      const t = 'REGISTER', tw = pixelTextWidth(t) + 6, sx = x + 45 - (tw >> 1);
      band(ctx, sx, wallY + 3, tw, 8, '#2a2a34'); band(ctx, sx + 1, wallY + 4, tw - 2, 6, '#c8b070');
      pixelText(ctx, t, sx + 3, wallY + 5, '#2a2018');
    }
  },
  // Snogbæk 1932: a fisherman's house with its tarred-board gable to the
  // sea, a mossy red tile roof, a boat shed and flatfish drying on a line.
  snogbaek: {
    w: 84, h: 30,
    wall: { kind: 'boards', c: '#4a3a2e', d: '#3a2c22', l: '#5a4a3a' },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'tile', shape: 'gableEnd', h: 34, c: '#8a4a3a', d: '#6a3428', l: '#a05a44', moss: '#5a7a4a', over: 5, edge: 5 },
    winStyle: { frame: WHITE_FR, cols: 2, rows: 2 },
    win: [{ x: 6, y: 8, w: 11, h: 11 }, { x: 68, y: 8, w: 11, h: 11 }],
    door: { x: 50, w: 12, h: 24, kind: 'dutch', c: '#3a5a7a', l: '#4a6a8a', d: '#2a4060', frame: WHITE_FR },
    chim: [{ x: 39, c: '#e8e4dc', d: '#c8c4bc', cap: '#2a2420', h: 6 }],
    lean: { side: 'R', w: 28, h: 22, open: true, stuff: 'boat', roof: { c: '#2a2622', d: '#1a1814' } },
    smoke: false,
    gable(ctx, V, cx, yTop) {   // the net-loft hatch
      band(ctx, cx - 5, yTop + 14, 10, 12, WHITE_FR); band(ctx, cx - 4, yTop + 15, 8, 10, '#3a5a7a');
      band(ctx, cx, yTop + 15, 1, 10, '#2a4060'); band(ctx, cx - 1, yTop + 9, 2, 3, '#1a1410');
    },
    front(ctx, V, x, wallY, wl) {
      // the court notice pinned beside the door
      band(ctx, x + 24, wallY + 9, 9, 11, '#e8e0cc'); band(ctx, x + 25, wallY + 11, 7, 1, '#6a6050'); band(ctx, x + 25, wallY + 13, 6, 1, '#6a6050');
      band(ctx, x + 25, wallY + 15, 7, 1, '#6a6050'); band(ctx, x + 28, wallY + 9, 1, 1, '#a83a30');
      fishLine(ctx, V, x + 116, wl, 22);
    }
  },
  // Tønsberg 1790: the byfoged's office, a two-storey Norwegian timber
  // town house — oxblood-painted panelling with white corner boards and
  // frames, a steep tile roof, and worn steps up to the door (x 240).
  tonsbergTrek: {
    w: 92, h: 52,
    wall: { kind: 'boards', c: '#7a3a2e', d: '#5e2c22', l: '#8e4838' },
    plinth: { kind: 'granite', h: 6 },
    roof: { kind: 'tile', shape: 'gable', h: 26, c: '#5a3a30', d: '#422a22', l: '#6e4a3c', moss: '#5a6a4a', over: 4 },
    winStyle: { frame: WHITE_FR, cols: 2, rows: 3 },
    win: [{ x: 8, y: 8, w: 10, h: 13 }, { x: 22, y: 8, w: 10, h: 13 }, { x: 41, y: 8, w: 10, h: 11 }, { x: 60, y: 8, w: 10, h: 13 }, { x: 74, y: 8, w: 10, h: 13 },
      { x: 8, y: 28, w: 10, h: 11 }, { x: 22, y: 28, w: 10, h: 11 }, { x: 60, y: 28, w: 10, h: 11 }, { x: 74, y: 28, w: 10, h: 11 }],
    door: { x: 44, w: 12, h: 28, kind: 'panel', c: '#2e4a5a', l: '#3e5e6e', frame: WHITE_FR, steps: 3 },
    chim: [{ x: 30, kind: 'brick', c: '#6a4a3c', d: '#4c3428', h: 7 }, { x: 64, kind: 'brick', c: '#6a4a3c', d: '#4c3428', h: 7 }],
    smoke: false,
    front(ctx, V, x, wallY) {
      band(ctx, x, wallY, 3, 52, WHITE_FR); band(ctx, x + 89, wallY, 3, 52, WHITE_FR);   // corner boards
      band(ctx, x, wallY + 24, 37, 2, WHITE_FR); band(ctx, x + 51, wallY + 24, 41, 2, WHITE_FR);   // storey band, broken by the door
      band(ctx, x, wallY, 92, 2, '#e8e2d2');       // eaves board
      band(ctx, x + 39, wallY + 21, 14, 2, '#e8e2d2'); band(ctx, x + 44, wallY + 20, 5, 1, '#c8a040');   // crowned door pediment
    }
  },
  // Langø: a limewashed longhouse under a hipped thatch with an eyebrow
  // window, a tarred plinth, hollyhocks, a lower half-timbered dairy wing
  // and the milk churns on their stand by the lane.
  lango: {
    w: 96, h: 32,
    wall: { kind: 'lime', c: '#ece6d6', d: '#d8d0be' },
    plinth: { kind: 'tar', h: 5 },
    roof: { kind: 'thatch', shape: 'hip', h: 32, c: '#9a8450', d: '#7a663c', l: '#c0a870', ridge: '#5a4a2e' },
    winStyle: { frame: WHITE_FR, cols: 3, rows: 2, glass: '#4a5a6a' },
    win: [{ x: 40, y: 8, w: 12, h: 11 }, { x: 58, y: 8, w: 12, h: 11 }, { x: 76, y: 8, w: 12, h: 11 }],
    door: { x: 26, w: 12, h: 24, kind: 'dutch', c: '#3e5a4a', l: '#4e6a5a', frame: WHITE_FR },
    dormers: [{ kind: 'eyebrow', x: 64, w: 16 }],
    chim: [{ x: 50, c: '#ece6d6', d: '#c8c0b0', cap: '#2a2420', h: 7 }],
    lean: { side: 'R', w: 30, h: 24, wall: { kind: 'lime', c: '#d8b870', d: '#c0a058', timber: '#5a4030' }, roof: { c: '#8a3a30', d: '#6a2a24' }, win: true, frame: WHITE_FR },
    front(ctx, V, x, wallY, wl) { hollyhocks(ctx, V, x + 4, wl, 3, 1); hollyhocks(ctx, V, x + 90, wl, 2, 5); churnStand(ctx, x + 130, wl); }
  },
  // Fredmose 1870s: a husmand's cottage — black half-timbering, low eaves,
  // a mossy thatch with a turf ridge and peat stacked in a lean-to.
  fredmose: {
    yard: { g1: '#5a6a3e', g2: '#7a7a4a' },
    w: 80, h: 28, lit: true,
    wall: { kind: 'lime', c: '#e4dccb', d: '#cfc6b2', timber: '#3a3028', post: 13, rail: 11 },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'thatch', shape: 'hip', h: 28, c: '#7e6c46', d: '#5e4e30', l: '#9a8a5a', ridge: '#4a5a34', moss: '#5a6a3a', sink: 4 },
    winStyle: { frame: '#d8d0bc', cols: 2, rows: 2 },
    win: [{ x: 18, y: 12, w: 9, h: 8 }, { x: 56, y: 12, w: 9, h: 8 }],
    door: { x: 40, w: 11, h: 21, kind: 'dutch', c: '#5a4632', l: '#6e5a44', frame: '#3a3028' },
    chim: [{ x: 14, c: '#e4dccb', d: '#c4bca8', cap: '#3a3028', h: 6, w: 7 }],
    lean: { side: 'L', w: 18, h: 18, open: true, stuff: 'peat', roof: { c: '#6e5c3a', d: '#4e3e24' } },
    front(ctx, V, x, wallY, wl) { clogs(ctx, x + 48, wl); bucket(ctx, x + 66, wl); }
  },
  // Fredmose: the neighbour — ochre limewash with oxblood timbers, a
  // half-hipped thatch, a bench by the door, a bread oven on the gable
  // and a woodpile.
  fredmose2: {
    yard: { g1: '#5a6a3e', g2: '#7a7a4a' },
    w: 90, h: 30, lit: true,
    wall: { kind: 'lime', c: '#d8b468', d: '#c09a50', timber: '#6a3e28', post: 15, rail: 12 },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'thatch', shape: 'halfhip', h: 28, c: '#8a7448', d: '#6a5634', l: '#a89060', ridge: '#4a3e28' },
    winStyle: { frame: WHITE_FR, cols: 3, rows: 2 },
    win: [{ x: 6, y: 11, w: 11, h: 10 }, { x: 22, y: 11, w: 11, h: 10 }, { x: 62, y: 11, w: 11, h: 10 }, { x: 76, y: 11, w: 11, h: 10 }],
    door: { x: 47, w: 11, h: 23, kind: 'plank', c: '#4a5a6a', l: '#5a6a7a', frame: '#6a3e28' },
    chim: [{ x: 32, kind: 'brick', c: '#8a4434', d: '#6a3024', h: 7 }],
    front(ctx, V, x, wallY, wl) { bench(ctx, x + 60, wl, 12); bucket(ctx, x + 36, wl); breadOven(ctx, x + 90, wl, '#d8b468', '#a8884a'); woodpile(ctx, x + 102, wl, 14, 4); }
  },
  // Dalsgård 1895: the barn wing in red brick under a big thatch, an
  // arched carriage gate, a hay hoist — and a stork on the ridge.
  dalsBarn: {
    yard: { g1: '#6e7e3c', g2: '#a8a858' },
    w: 90, h: 32,
    wall: { kind: 'brick', c: '#a8483a', d: '#8a3a2e', l: '#b85a48' },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'thatch', shape: 'hip', h: 34, c: '#a08850', d: '#7e6a3c', l: '#c8b078', ridge: '#5e4c2c', over: 7, sink: 3 },
    winStyle: { frame: WHITE_FR, glass: '#2a2a2e', cols: 3, rows: 1 },
    win: [{ x: 8, y: 14, w: 10, h: 6, arch: true }, { x: 22, y: 14, w: 10, h: 6, arch: true }, { x: 72, y: 14, w: 10, h: 6, arch: true }],
    door: { x: 52, w: 20, h: 24, kind: 'gate', c: '#3e5a3a', l: '#4e6a4a', d: '#2a3e28', frame: WHITE_FR, arch: WHITE_FR },
    dormers: [{ kind: 'hoist', x: 52, w: 16, h: 12, c: '#7a3a2e' }],
    smoke: false,
    front(ctx, V, x, wallY, wl, yTop) { storkNest(ctx, V, x + 70, yTop + 1); }
  },
  // Dalsgård: the farmhouse — red brick with a saw-tooth cornice, thatch,
  // a frontkvist with a white gable, the painted Sønderjysk door with its
  // fanlight, geraniums in the windows and a bench in the sun.
  dalsHouse: {
    yard: { g1: '#6e7e3c', g2: '#a8a858' },
    w: 110, h: 36,
    wall: { kind: 'brick', c: '#a8483a', d: '#8a3a2e', l: '#b85a48', dentil: true },
    plinth: { kind: 'tar', h: 5 },
    roof: { kind: 'thatch', shape: 'hip', h: 32, c: '#a08850', d: '#7e6a3c', l: '#c8b078', ridge: '#5e4c2c' },
    winStyle: { frame: WHITE_FR, cols: 3, rows: 2, pots: '#d83a3a' },
    win: [{ x: 8, y: 11, w: 12, h: 13 }, { x: 24, y: 11, w: 12, h: 13 }, { x: 74, y: 11, w: 12, h: 13 }, { x: 90, y: 11, w: 12, h: 13 }],
    door: { x: 56, w: 13, h: 24, kind: 'panel', c: '#2e5a4a', l: '#3e6e5a', orn: WHITE_FR, frame: WHITE_FR, fan: true, steps: 2 },
    dormers: [{ kind: 'front', x: 56, w: 26, h: 16, wall: { kind: 'brick', c: '#a8483a', d: '#8a3a2e' }, gable: WHITE_FR, edge: '#7e6a3c', vent: true }],
    chim: [{ x: 30, kind: 'brick', c: '#9a4434', d: '#7a3024', h: 8 }, { x: 80, kind: 'brick', c: '#9a4434', d: '#7a3024', h: 8 }],
    front(ctx, V, x, wallY, wl) { bench(ctx, x + 72, wl, 12); hollyhocks(ctx, V, x + 104, wl, 2, 9); }
  },
  // Vosnæsgaard 1792: the tenant's stuehus — low half-timbering under a
  // mossy thatch, a bread oven bulging out of one gable and a bench by
  // the door. Doors and windows small, the way the 1790s built them.
  vosnaesStue: {
    yard: { g1: '#5a5a36', g2: '#7a7a48' },
    w: 88, h: 28, lit: true,
    wall: { kind: 'lime', c: '#e2d8c0', d: '#cec4a8', timber: '#4a3c2c', post: 14, rail: 10 },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'thatch', shape: 'hip', h: 28, c: '#9a8450', d: '#7a663c', l: '#b8a068', ridge: '#5a4a2e', moss: '#6a7a44', sink: 3 },
    winStyle: { frame: '#c8bca0', cols: 2, rows: 2 },
    win: [{ x: 16, y: 10, w: 9, h: 9 }, { x: 72, y: 10, w: 9, h: 9 }],
    door: { x: 57, w: 11, h: 20, kind: 'plank', c: '#4a3a2a', l: '#5e4c38', frame: '#4a3c2c' },
    chim: [{ x: 12, c: '#e2d8c0', d: '#c4bca8', cap: '#3a3028', h: 7, w: 7 }],
    front(ctx, V, x, wallY, wl) { breadOven(ctx, x + 84, wl, '#c8b088', '#8a7448'); bench(ctx, x + 30, wl, 10); }
  },
  // Vosnæsgaard: the tenant's barn — black timber posts over clay-red
  // brick, a mossy thatch and the threshing gate under its brick arch.
  vosnaesBarn: {
    yard: { g1: '#5a5a36', g2: '#7a7a48' },
    w: 96, h: 28,
    wall: { kind: 'brick', c: '#8a4a3a', d: '#6e3a2c', l: '#9a5a48', timber: '#2e2820', post: 14, rail: 10 },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'thatch', shape: 'hip', h: 30, c: '#8a7448', d: '#6a5634', l: '#a8905c', ridge: '#4a3e28', over: 7, sink: 3 },
    winStyle: { frame: '#2e2820', glass: '#1e1a16', cols: 2, rows: 1 },
    win: [{ x: 10, y: 13, w: 8, h: 6, arch: true }, { x: 78, y: 13, w: 8, h: 6, arch: true }],
    door: { x: 48, w: 26, h: 26, kind: 'gate', c: '#4a3626', l: '#5e4a34', d: '#322518', frame: '#2e2820', arch: '#8a5a44' },
    dormers: [{ kind: 'hoist', x: 48, w: 14, h: 11, c: '#4a3626' }],
    smoke: false,
    front(ctx, V, x, wallY, wl) { woodpile(ctx, x + 100, wl, 14, 3); }
  },
  // Fuglslev 1755-1922: the Visbeholm farmhouse — yellow Djursland brick
  // under a red tile half-hip, a white frontkvist over the door and
  // hollyhocks along both gables.
  fuglslevHouse: {
    yard: { g1: '#6e7a44', g2: '#8a9a52' },
    w: 104, h: 36, lit: true,
    wall: { kind: 'brick', c: '#c2a45c', d: '#9a8040', l: '#d4b870', dentil: true },
    plinth: { kind: 'brick', c: '#7a3a2e', d: '#5e2e24', h: 5 },
    roof: { kind: 'tile', shape: 'halfhip', h: 28, c: '#8a3a30', d: '#6a2a24', l: '#a8503e', ridge: '#5a2420' },
    winStyle: { frame: WHITE_FR, cols: 3, rows: 2 },
    win: [{ x: 10, y: 12, w: 11, h: 13 }, { x: 27, y: 12, w: 11, h: 13 }, { x: 66, y: 12, w: 11, h: 13 }, { x: 83, y: 12, w: 11, h: 13 }],
    door: { x: 52, w: 12, h: 22, kind: 'panel', c: '#3e5a4a', l: '#4e6e5a', orn: WHITE_FR, frame: WHITE_FR, fan: true, steps: 1 },
    dormers: [{ kind: 'front', x: 52, w: 22, h: 13, wall: { kind: 'brick', c: '#b89850', d: '#94783a' }, gable: WHITE_FR, edge: '#6a2a24' }],
    chim: [{ x: 14, kind: 'brick', c: '#9a4a3a', d: '#7a3628', h: 8 }, { x: 84, kind: 'brick', c: '#9a4a3a', d: '#7a3628', h: 8 }],
    front(ctx, V, x, wallY, wl) { hollyhocks(ctx, V, x + 2, wl, 3, 2); hollyhocks(ctx, V, x + 98, wl, 2, 7); }
  },
  // Fuglslev: the Visbeholm smithy — tarred timber under a low felt
  // roof, the forge window glowing, the work gate ajar and the tall
  // slender chimney pulling the smoke off the forge.
  fuglslevSmithy: {
    yard: { g1: '#6e7a44', g2: '#8a9a52' },
    w: 68, h: 24,
    wall: { kind: 'boards', c: '#3a322a', d: '#2c2620', l: '#4a4236' },
    plinth: { kind: 'stone', h: 4 },
    roof: { kind: 'felt', shape: 'halfhip', h: 18, c: '#4a4440', d: '#36322e', l: '#5a544e', over: 5 },
    winStyle: { frame: '#2c2620', cols: 2, rows: 1 },
    win: [{ x: 8, y: 7, w: 10, h: 8, lit: true }, { x: 48, y: 7, w: 8, h: 8 }],
    door: { x: 34, w: 24, h: 22, kind: 'gate', c: '#2e2820', l: '#3e362c', d: '#1e1a14', frame: '#2c2620', ajar: true },
    chim: [{ x: 58, kind: 'brick', c: '#8a4434', d: '#6a3024', h: 14, w: 5 }],
    smoke: true,
    front(ctx, V, x, wallY, wl) { woodpile(ctx, x + 72, wl, 12, 3); }
  },
  // Herlufmagle 1755-1843: a half-timbered stuehus in the manor park —
  // pale lime fields between dark posts, red tile, small-paned windows
  // and a bench in the sun by the dutch door.
  herlufmagleStue: {
    yard: { g1: '#5e6e3c', g2: '#7e8a4c' },
    w: 92, h: 30, lit: true,
    wall: { kind: 'lime', c: '#e6dcc4', d: '#d4c8ac', timber: '#4a3a2c', post: 12, rail: 11 },
    plinth: { kind: 'brick', c: '#6a3a2e', d: '#523024', h: 4 },
    roof: { kind: 'tile', shape: 'halfhip', h: 26, c: '#8a3a30', d: '#6a2a24', l: '#a8503e', ridge: '#5a2420' },
    winStyle: { frame: WHITE_FR, cols: 3, rows: 2 },
    win: [{ x: 16, y: 10, w: 10, h: 11 }, { x: 34, y: 10, w: 10, h: 11 }, { x: 66, y: 10, w: 10, h: 11 }],
    door: { x: 52, w: 11, h: 21, kind: 'dutch', c: '#4a5a3a', l: '#5e6e4c', d: '#34422a', frame: WHITE_FR },
    chim: [{ x: 78, kind: 'brick', c: '#8a4a3a', d: '#6a3024', h: 7 }],
    front(ctx, V, x, wallY, wl) { bench(ctx, x + 20, wl, 11); hollyhocks(ctx, V, x + 88, wl, 2, 4); }
  },
  // Herlufmagle: the farmyard længe — a long low wing under a heavy
  // thatch, half-timbered over fieldstone, straw gate standing open.
  herlufmagleLaenge: {
    yard: { g1: '#5e6e3c', g2: '#7e8a4c' },
    w: 100, h: 26,
    wall: { kind: 'lime', c: '#ded2b6', d: '#c8bca0', timber: '#3e3226', post: 13, rail: 10 },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'thatch', shape: 'hip', h: 28, c: '#8a7448', d: '#6a5634', l: '#a8905c', ridge: '#4a3e28', over: 7, sink: 3 },
    winStyle: { frame: '#3e3226', glass: '#2a2620', cols: 2, rows: 1 },
    win: [{ x: 12, y: 11, w: 8, h: 6, arch: true }, { x: 80, y: 11, w: 8, h: 6, arch: true }],
    door: { x: 50, w: 24, h: 24, kind: 'gate', c: '#4a3a28', l: '#5e4e38', d: '#362a1c', frame: '#3e3226', ajar: true },
    dormers: [{ kind: 'hoist', x: 50, w: 14, h: 11, c: '#4a3a28' }],
    smoke: false
  },
  // Tyrstinggaard 1875: the tenant's stuehus in late autumn — grey wash
  // and grey thatch kept low against the wind, shutters on the north
  // windows, a winter's firewood already stacked against the gable.
  tyrstingStue: {
    yard: { g1: '#5e5236', g2: '#7e6e46' },
    w: 86, h: 28, lit: true,
    wall: { kind: 'lime', c: '#d6ccb2', d: '#c2b89e', timber: '#463a2c', post: 13, rail: 10 },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'thatch', shape: 'hip', h: 28, c: '#8a7a54', d: '#6e6242', l: '#a4946a', ridge: '#4e442e', sink: 3 },
    winStyle: { frame: '#d0c6ac', cols: 2, rows: 2, shut: '#5a4a36' },
    win: [{ x: 18, y: 10, w: 10, h: 10 }, { x: 62, y: 10, w: 10, h: 10, shut: null }],
    door: { x: 42, w: 11, h: 21, kind: 'dutch', c: '#4e3e2c', l: '#62503a', frame: '#463a2c' },
    chim: [{ x: 70, c: '#d6ccb2', d: '#b2a68c', cap: '#3a3028', h: 7, w: 7 }],
    front(ctx, V, x, wallY, wl) { woodpile(ctx, x + 90, wl, 16, 4); }
  },
  // Tyrstinggaard: the barn — black timber on clay-red brick, a big
  // hipped thatch with kragtræer along the ridge, the loading door open.
  tyrstingBarn: {
    yard: { g1: '#5e5236', g2: '#7e6e46' },
    w: 98, h: 28,
    wall: { kind: 'brick', c: '#7a4434', d: '#5e3428', l: '#8a5442', timber: '#26201a', post: 14, rail: 11 },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'thatch', shape: 'hip', h: 32, c: '#8a7448', d: '#6a5634', l: '#a8905c', ridge: '#4a3e28', over: 7, sink: 3 },
    winStyle: { frame: '#26201a', glass: '#1a1614', cols: 2, rows: 1 },
    win: [{ x: 10, y: 13, w: 8, h: 6, arch: true }, { x: 80, y: 13, w: 8, h: 6, arch: true }],
    door: { x: 49, w: 26, h: 26, kind: 'gate', c: '#3a2c20', l: '#4a3a2c', d: '#2a2016', frame: '#26201a', ajar: true },
    dormers: [{ kind: 'hoist', x: 49, w: 15, h: 12, c: '#3a2c20' }],
    smoke: false
  },
  // Hoven 1834-1931: the heath farm's stuehus — lime on fieldstone, a
  // mossy thatch hugging the walls, turves stacked under the lean-to.
  hovenStue: {
    yard: { g1: '#5e6a42', g2: '#7e8a52' },
    w: 84, h: 28, lit: true,
    wall: { kind: 'lime', c: '#e4dcca', d: '#d0c6ae', timber: '#4a3e30', post: 14, rail: 10 },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'thatch', shape: 'hip', h: 26, c: '#7e6c46', d: '#5e4e30', l: '#9a8a5a', ridge: '#4a5a34', moss: '#5a6a3a', sink: 4 },
    winStyle: { frame: '#d8d0bc', cols: 2, rows: 2 },
    win: [{ x: 16, y: 10, w: 9, h: 10 }, { x: 56, y: 10, w: 9, h: 10 }],
    door: { x: 38, w: 11, h: 21, kind: 'plank', c: '#4e4030', l: '#62523e', frame: '#4a3e30' },
    chim: [{ x: 66, c: '#e4dcca', d: '#c4bca8', cap: '#3a3028', h: 6, w: 7 }],
    lean: { side: 'L', w: 20, h: 20, open: true, stuff: 'peat', roof: { c: '#6a5c3e', d: '#4e4430' } },
    smoke: true
  },
  // Helsingør 1778-1843: the captain's house — plastered pale yellow with
  // quoins, its gable to the street, a green oak door under a fanlight.
  helsingorStue: {
    yard: { snow: true },
    w: 74, h: 34, lit: true,
    wall: { kind: 'lime', c: '#d2c29c', d: '#c0b088', quoins: '#e4d6b2' },
    plinth: { kind: 'granite', h: 4 },
    roof: { kind: 'tile', shape: 'gableEnd', h: 34, c: '#7a4438', d: '#5e342a', l: '#8e5444', over: 4, edge: 4, snow: true, dentil: true },
    winStyle: { frame: '#e8e2d2', cols: 2, rows: 3, snow: true },
    win: [{ x: 12, y: 9, w: 12, h: 15 }, { x: 30, y: 9, w: 10, h: 15, lit: false, curtain: null, shut: '#4a6e5a' }],
    door: { x: 56, w: 12, h: 22, kind: 'panel', c: '#2e5a4a', l: '#3e6e5a', orn: '#e8e2d2', frame: '#e8e2d2', fan: true, steps: 2 },
    chim: [{ x: 36, kind: 'brick', c: '#7a4a3c', d: '#5c362c', h: 6 }],
    gable(ctx, V, cx, yTop, RH) {
      houseWindow(ctx, V, cx - 5, yTop + 14, 10, 10, { frame: '#e8e2d2', lit: true, cols: 2, rows: 2, snow: true });
      band(ctx, cx - 1, yTop + 8, 3, 3, '#2a2622');
    }
  },
  // Helsingør: the pakhus by the harbour — tarred timber, a hipped tile
  // roof, the loading hatch with its hoist beam facing the sound.
  helsingorPakhus: {
    yard: { snow: true },
    w: 88, h: 32,
    wall: { kind: 'boards', c: '#4e4436', d: '#3c342a', l: '#5e5444' },
    plinth: { kind: 'granite', h: 5 },
    roof: { kind: 'tile', shape: 'hip', h: 26, c: '#6a3e34', d: '#52302a', l: '#7e4e42', over: 5, snow: true },
    winStyle: { frame: '#2e2a24', glass: '#26303a', cols: 2, rows: 1 },
    win: [{ x: 10, y: 12, w: 9, h: 8 }, { x: 68, y: 12, w: 9, h: 8 }],
    door: { x: 44, w: 26, h: 26, kind: 'gate', c: '#3a3228', l: '#4a4234', d: '#2a241c', frame: '#2e2a24' },
    dormers: [{ kind: 'hoist', x: 44, w: 16, h: 12, c: '#3c342a' }],
    smoke: false
  },
  // Fredrikstad 1 February 1801: gård nr. 18 — ochre timber with white
  // frames, its gable to the garrison street, snow on the tiles and a
  // lit gable window (the census household is up and counting).
  fredrikstadGaar: {
    yard: { snow: true },
    w: 76, h: 32, lit: true,
    wall: { kind: 'boards', c: '#c2a06a', d: '#a8874e', l: '#d4b87c' },
    plinth: { kind: 'stone', h: 5 },
    roof: { kind: 'tile', shape: 'gableEnd', h: 32, c: '#7a4438', d: '#5e342a', l: '#8e5444', over: 4, edge: 4, snow: true },
    winStyle: { frame: WHITE_FR, cols: 2, rows: 3, snow: true },
    win: [{ x: 12, y: 9, w: 12, h: 14 }, { x: 34, y: 9, w: 10, h: 14, lit: false, curtain: null }],
    door: { x: 58, w: 11, h: 21, kind: 'panel', c: '#3e5a4a', l: '#4e6e5a', frame: WHITE_FR, fan: true, steps: 1 },
    chim: [{ x: 38, kind: 'brick', c: '#7a4a3c', d: '#5c362c', h: 6 }],
    gable(ctx, V, cx, yTop, RH) {
      houseWindow(ctx, V, cx - 5, yTop + 13, 10, 10, { frame: WHITE_FR, lit: true, cols: 2, rows: 2, snow: true });
    }
  },
  // Fredrikstad: the garrison block by the gate — pale plaster over a
  // granite base, arched windows, a slate hipped roof and the Dannebrog
  // on its pole in the yard.
  fredrikstadExer: {
    yard: { snow: true },
    w: 92, h: 42, lit: true,
    wall: { kind: 'lime', c: '#c2a96a', d: '#b2985a', quoins: '#d4bc80' },
    plinth: { kind: 'granite', h: 5 },
    roof: { kind: 'slate', shape: 'hip', h: 24, c: '#3e4450', d: '#2e323c', l: '#5a6270', over: 4, snow: true },
    winStyle: { frame: '#c8c8cc', cols: 2, rows: 3, snow: true },
    win: [{ x: 9, y: 13, w: 10, h: 16, arch: true, lit: true }, { x: 25, y: 13, w: 10, h: 16, arch: true, lit: true }, { x: 57, y: 13, w: 10, h: 16, arch: true, lit: true }, { x: 73, y: 13, w: 10, h: 16, arch: true, lit: true }],
    door: { x: 45, w: 13, h: 24, kind: 'panel', c: '#3a3028', l: '#4a3e32', frame: '#c8c8cc', fan: true, steps: 3 },
    chim: [{ x: 10, kind: 'brick', c: '#5a4a48', d: '#3e3232', h: 6 }, { x: 74, kind: 'brick', c: '#5a4a48', d: '#3e3232', h: 6 }],
    front(ctx, V, x, wallY, wl) {
      band(ctx, x - 2, wallY, 96, 2, '#d4bc80');   // cornice
      // the flag pole: Dannebrog with its white cross
      band(ctx, x + 100, wl - 40, 1, 40, '#4a3a2e'); band(ctx, x + 100, wl - 40, 1, 7, '#c2a06a');
      band(ctx, x + 101, wl - 40, 6, 4, '#a83a30'); band(ctx, x + 102, wl - 40, 1, 4, '#e8e4da'); band(ctx, x + 101, wl - 39, 6, 1, '#e8e4da');
    }
  }
};
// Egernsund's brickworks far behind the street: kiln chimneys and sheds.
export function brickworks(ctx, V, wx, par) {
  const x = Math.round(wx - V.cam * par), b = V.horizon + 1;
  if (x < -90 || x > V.w + 90) return;
  band(ctx, x, b - 10, 60, 10, '#262a40');
  for (let r = 0; r < 4; r++) band(ctx, x - 2 + (3 - r) * 3, b - 14 + r, 64 - (3 - r) * 6, 1, '#1e2236');   // roof, eaves at the bottom
  [[10, 34], [44, 26]].forEach(([o, h]) => { band(ctx, x + o, b - h, 4, h, '#22263a'); band(ctx, x + o - 1, b - h, 6, 2, '#1a1e30'); });
  band(ctx, x + 16, b - 6, 3, 2, '#c8a060'); band(ctx, x + 30, b - 6, 3, 2, '#c8a060');
  ctx.save(); ctx.globalAlpha = 0.25;
  for (let i = 0; i < 4; i++) { const p = mod(V.t * 0.12 + i / 4, 1); band(ctx, x + 11 + Math.round(p * 18), b - 38 - Math.round(p * 14), 3 + Math.round(p * 4), 2, '#5a5a7a'); }
  ctx.restore();
}

// A village church far off on the hill: white nave, red roof, tower with a
// stepped gable — drawn small and with parallax, as background.
export function churchFar(ctx, V, wx, par) {
  const x = Math.round(wx - V.cam * par), b = V.horizon - 3;
  if (x < -60 || x > V.w + 60) return;
  band(ctx, x, b - 9, 30, 9, '#e4e0d6');          // nave
  for (let r = 0; r < 6; r++) band(ctx, x - 1 + (5 - r) * 2, b - 15 + r, 32 - (5 - r) * 4, 1, r < 1 ? '#6a2a24' : '#9a4a38');
  band(ctx, x - 12, b - 22, 12, 22, '#ece8de');     // tower
  for (let s = 0; s < 3; s++) band(ctx, x - 12 + s * 2, b - 25 - s * 2, 12 - s * 4, 2, '#ece8de');  // steps
  band(ctx, x - 7, b - 31, 2, 3, '#ece8de');
  band(ctx, x - 7, b - 17, 2, 4, '#3a3440');         // belfry slit
  band(ctx, x + 8, b - 6, 2, 3, '#3a3440'); band(ctx, x + 18, b - 6, 2, 3, '#3a3440');
  band(ctx, x - 14, b - 1, 46, 1, '#6a7a5a');       // churchyard wall
}

// Trees on a far shore or in the background (round crowns on a trunk).
export function treeRow(ctx, V, wx0, wx1, y, par, c1, c2, seed) {
  for (let wx = wx0; wx < wx1; wx += 9) {
    const n = V.noise(seed + wx * 0.37), x = Math.round(wx - V.cam * par), r = 4 + Math.floor(n * 4);
    if (x < -12 || x > V.w + 12) continue;
    band(ctx, x, y - 3, 1, 3, c2);
    ctx.fillStyle = n > 0.5 ? c1 : c2;
    disc(ctx, x, y - 3 - r, r);
  }
}

// Land seen a kilometre or more away across water: a low strip hazed
// toward the sky, patchwork fields, small tree clumps, white farms with
// red roofs and a church tower, all tiny and moving slowly.
export function farShore(ctx, V, y, par, haze, seed) {
  const off = V.cam * par, g = hexLerp('#6a8a5a', haze, 0.45), gd = hexLerp('#4e6a4a', haze, 0.4);
  band(ctx, 0, y - 3, V.w, 4, g);
  for (let i = Math.floor(off / 23) - 1; i < (off + V.w) / 23 + 1; i++) {
    const n = V.noise(seed + i * 3.71), x = Math.round(i * 23 - off);
    band(ctx, x, y - 2, 13 + Math.floor(n * 9), 1, n > 0.5 ? hexLerp('#b0a868', haze, 0.4) : hexLerp('#7a9a5a', haze, 0.4));
    if (n > 0.35) { ctx.fillStyle = gd; disc(ctx, x + 6, y - 5, 2 + (n > 0.7 ? 1 : 0)); disc(ctx, x + 10, y - 4, 2); }
    if (V.noise(seed + i * 5.9) > 0.7) {   // a farm: white walls, red roof
      band(ctx, x + 14, y - 4, 5, 2, hexLerp('#f0ece0', haze, 0.25)); band(ctx, x + 14, y - 5, 5, 1, hexLerp('#a8503a', haze, 0.35));
    }
    if (V.noise(seed + i * 8.3) > 0.95) {  // a village church
      band(ctx, x + 2, y - 5, 7, 3, hexLerp('#f0ece0', haze, 0.25)); band(ctx, x + 2, y - 6, 7, 1, hexLerp('#a8503a', haze, 0.35));
      band(ctx, x + 8, y - 9, 3, 7, hexLerp('#f0ece0', haze, 0.25)); band(ctx, x + 8, y - 10, 3, 1, hexLerp('#a8503a', haze, 0.35));
    }
  }
}
