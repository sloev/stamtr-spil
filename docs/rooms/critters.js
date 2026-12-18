/* ---------- critters (pixel maps facing right; bottom row on the ground) ---------- */
export const CRIT = {
  hen: {
    pal: { w: '#e8e0d0', W: '#b8ac98', r: '#c83a2a', k: '#1a1410', y: '#e0a030' },
    frames: {
      idle: ['.....rr...', '....rww...', '....wwk...', '....wwy...', 'w...ww....', 'wW.wwwww..', '.Wwwwwwww.', '.WWwwwwww.', '..WWWWWw..', '...y..y...'],
      walk: ['.....rr...', '....rww...', '....wwk...', '....wwy...', 'w...ww....', 'wW.wwwww..', '.Wwwwwwww.', '.WWwwwwww.', '..WWWWWw..', '..y....y..'],
      peck: ['..........', '..........', '..........', 'w.....ww..', 'wW...wwww.', '.Wwwwwwwww', '.WWwwwwww.', '..WWWWww..', '...y..wwk.', '...y..wwy.']
    }
  },
  cat: {
    pal: { k: '#2a2430', K: '#3e3646', e: '#a8d04a' },
    frames: {
      sit: ['.......kk.k.', '.......kkkkk', '.......kekkk', '.k.....KKkk.', 'kk...KKKKkk.', 'kk.KKKKKKkk.', '.kKKKKKKkk..', '..kkkkkkk...', '..k.k..k.k..'],
      flick: ['.......kk.k.', '.k.....kkkkk', 'kk.....kekkk', 'kk....KKkk..', '.k..KKKKkk..', '...KKKKKkk..', '..KKKKKkk...', '..kkkkkkk...', '..k.k..k.k..'],
      walk: ['...........k.', '..........kkk', '.k........kek', '.kk.....KKkkk', '..kkKKKKKKkk.', '..KKKKKKKKk..', '..kkkkkkkk...', '..k.k..k.k...', '..k.k..k.k...'],
      walk2: ['...........k.', '..........kkk', '.k........kek', '.kk.....KKkkk', '..kkKKKKKKkk.', '..KKKKKKKKk..', '..kkkkkkkk...', '.k.k..k.k....', '.k..k..k..k..']
    }
  },
  dog: {
    pal: { b: '#8a5e3a', B: '#5e3e24', k: '#1a1410', l: '#a87848' },
    frames: {
      idle: ['B..............', '.B.......bbbbk.', '..B......bkbb..', '.B.....bbbbbb..', '.Bbbbbbbbbbbb..', '.Blbbbbbbbbbb..', '..bbbbbbbbbb...', '..bB.....bB....', '..bB.....bB....', '..B.......B....'],
      wag: ['.B.............', 'B.........bbbbk', '..B......bkbb..', '.B.....bbbbbb..', '.Bbbbbbbbbbbb..', '.Blbbbbbbbbbb..', '..bbbbbbbbbb...', '..bB.....bB....', '..bB.....bB....', '..B.......B....'],
      walk: ['B..............', '.B.......bbbbk.', '..B......bkbb..', '.B.....bbbbbb..', '.Bbbbbbbbbbbb..', '.Blbbbbbbbbbb..', '..bbbbbbbbbb...', '...bB....bB....', '...bB....bB....', '...B......B....']
    }
  },
  cow: {
    pal: { w: '#a85a3c', W: '#84442e', b: '#7a3a26', p: '#d89a8a', k: '#141010', h: '#e4dcc4' },  // red Danish dairy cow
    frames: {
      idle: ['...............hh...', '..............hbb...', '..............bbkb..', 'w.............bbb...', 'w.............bppp..', 'w..wwwwwwwwwbbb.....', 'wwbbwwwwwwwbbww.....', 'wwwbwwwwppwwwww.....', '.wwwwwwwppwwwww.....', '.wwwwwwwwwwwww......', '..ww.........ww.....', '..kk.........kk.....'],
      walk: ['...............hh...', '..............hbb...', '..............bbkb..', 'w.............bbb...', 'w.............bppp..', 'w..wwwwwwwwwbbb.....', 'wwbbwwwwwwwbbww.....', 'wwwbwwwwppwwwww.....', '.wwwwwwwppwwwww.....', '.wwwwwwwwwwwww......', '..ww.......ww.......', '...kk.......kk......'],
      graze: ['....................', '....................', '....................', 'w...................', 'w..wwwwwwwwwbb......', 'wwbbwwwwwwwbbww.....', 'wwwbwwwwppwwwbbb....', '.wwwwwwwppwwwbwk....', '.wwwwwwwwwwwwbbp....', '.wwwwwwwwwwwwwpp....', '..ww.........ww.....', '..kk.........kk.....'],
      chew: ['...............hh...', '..............hbb...', '..............bbkb..', 'w.............bbb...', 'w..............bpp..', 'w..wwwwwwwwwbbb.....', 'wwbbwwwwwwwbbww.....', 'wwwbwwwwppwwwww.....', '.wwwwwwwppwwwww.....', '.wwwwwwwwwwwww......', '..ww.........ww.....', '..kk.........kk.....']
    }
  },
  sheep: {
    pal: { w: '#e8e2d0', W: '#c8c0a8', f: '#2e2824', k: '#0e0c0a' },
    frames: {
      idle: ['..........ff..', '.wwwwwww..fkf.', 'wwwwwwwwwwwfff', 'wWwwwwwwwwwwf.', '.WWWWWWWWWW...', '..ff.....ff...', '..ff.....ff...'],
      walk: ['..........ff..', '.wwwwwww..fkf.', 'wwwwwwwwwwwfff', 'wWwwwwwwwwwwf.', '.WWWWWWWWWW...', '...ff...ff....', '..ff......ff..'],
      graze: ['..............', '.wwwwwww......', 'wwwwwwwwwwwf..', 'wWwwwwwwwwwwf.', '.WWWWWWWWWWfkf', '..ff.....ff.f.', '..ff.....ff...']
    }
  },
  goose: {
    pal: { w: '#f4f2ea', W: '#c8c4b8', o: '#e8902a', k: '#141010' },
    frames: {
      idle: ['.....ww...', '.....ww...', '.....wko..', 'w....ww...', 'wW..www...', '.Wwwwwww..', '.WWwwwww..', '..WWWWW...', '...o.o....'],
      walk: ['.....ww...', '.....ww...', '.....wko..', 'w....ww...', 'wW..www...', '.Wwwwwww..', '.WWwwwww..', '..WWWWW...', '..o...o...'],
      hiss: ['..........', '..........', '..........', '..........', 'w....wwwwk', 'wW..wwww.o', '.Wwwwwww..', '..WWWWW...', '...o.o....']
    }
  },
  horse: {
    pal: { h: '#7a4a30', H: '#4e2e1e', m: '#2a1a12', k: '#0e0a08' },
    frames: {
      idle: ['...........mm...', '..........mhhh..', 'H.........mhhhh.', 'H........mmhkhh.', 'H........mhhhhhh', 'H.......mhhhhhh.', 'HH..hhhhhhhhhh..', 'HHhhhhhhhhhhh...', '.Hhhhhhhhhhhh...', '..hhhhhhhhhh....', '..hh.......hh...', '..kk.......kk...'],
      down: ['................', '................', 'H...............', 'H...............', 'HH....hhhhh.....', '.HHhhhhhhhhhh...', '.Hhhhhhhhhhhh...', '..hhhhhhhhhhhh..', '..hhhhhhhhhhhh..', '..hhhhhhhhhhhh..', '..hh.......hhhh.', '..kk.......hkkk.']
    }
  }
};
function pix(ctx, rows, pal, x, y, flip) {
  const w = rows[0].length;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < w; c++) {
      const ch = row[c];
      if (ch === '.') continue;
      ctx.fillStyle = pal[ch];
      ctx.fillRect(x + (flip ? w - 1 - c : c), y + r, 1, 1);
    }
  }
}
// Draw a critter centred on screen x, standing on screen y (its ground row).
export function critter(ctx, type, frameName, x, y, flip) {
  const C = CRIT[type];
  if (!C) return;
  const rows = C.frames[frameName] || C.frames[Object.keys(C.frames)[0]];
  pix(ctx, rows, C.pal, Math.round(x - (rows[0].length >> 1)), Math.round(y - rows.length + 1), flip);
}

export function critterSize(type) {
  const C = CRIT[type];
  if (!C) return { w: 8, h: 6 };
  const rows = C.frames[Object.keys(C.frames)[0]];
  return { w: rows[0].length, h: rows.length };
}
// A dormer stands out of the roof: its ridge runs back from the top of its
// gable into the main roof, so its shadow is a wedge that starts at that
// point and widens down to the eaves, beside the dormer's far side.
