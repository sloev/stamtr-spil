/* ---------- critters (pixel maps facing right; bottom row on the ground) ---------- */
export const CRIT = {
  hen: {
    pal: { w: '#e8e0d0', W: '#b8ac98', r: '#c83a2a', k: '#1a1410', y: '#e0a030' },
    frames: {
      idle: ['.....r..', '....wwky', 'w...wwr.', 'wW.wwww.', '.WWwwww.', '..WWWW..', '..y..y..'],
      walk: ['.....r..', '....wwky', 'w...wwr.', 'wW.wwww.', '.WWwwww.', '..WWWW..', '.y....y.'],
      peck: ['........', '........', 'w.......', 'wW.wwww.', '.WWwwwwr', '..WWWwwk', '..y..y.y']
    }
  },
  cat: {
    pal: { k: '#2a2430', K: '#3e3646', e: '#a8d04a' },
    frames: {
      sit: ['.......k.k.', '.......kkk.', '.......kek.', '.k.....KKk.', 'kk..KKKKkk.', '.kKKKKKKkk.', '..kk.k.kk..'],
      flick: ['.......k.k.', '.k.....kkk.', 'kk.....kek.', 'k......KKk.', '...KKKKKkk.', '..KKKKKKkk.', '..kk.k.kk..'],
      walk: ['...........', '........k.k', '.k......kkk', 'k.......kek', '.kKKKKKKKk.', '..kkkkkkk..', '..k.k..k.k.'],
      walk2: ['...........', '........k.k', '.k......kkk', 'k.......kek', '.kKKKKKKKk.', '..kkkkkkk..', '.k..k.k..k.']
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
      idle: ['.......................hh...hh', '........................bbbbb.', '.......................bbbbbb.', '...wwwwwwwwwwwwwwwwww.bbbbkbb.', '.wwwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbpppp', 'W.wwwwwwwwwwwwwwwwwbbbbbb.pppp', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbb.......', 'W.wwwwwwwwwwwwwwwwwwwww.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'k..WW.ww......ppppWW.ww.......', 'k..WW.ww......ppppWW.ww.......', '...WW.ww......p..pWW.ww.......', '...WW.ww..........WW.ww.......', '...WW.ww..........WW.ww.......', '...kk.kk..........kk.kk.......'],
      walk: ['.......................hh...hh', '........................bbbbb.', '.......................bbbbbb.', '...wwwwwwwwwwwwwwwwww.bbbbkbb.', '.wwwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbpppp', 'W.wwwwwwwwwwwwwwwwwbbbbbb.pppp', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbb.......', 'W.wwwwwwwwwwwwwwwwwwwww.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'k..WW.ww......ppppWW.ww.......', 'k..WW.ww......ppppWW.ww.......', '..WW...ww.....p..WW...ww......', '..WW...ww........WW...ww......', '..WW...ww........WW...ww......', '..kk...kk........kk...kk......'],
      graze: ['..............................', '..............................', '..............................', '...wwwwwwwwwwwwwwwwww.........', '.wwwwwwwwwwwwwwwwwwbbbb.......', 'W.wwwwwwwwwwwwwwwwwbbbb.......', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwwwwhhb.....', 'W.WWWWWWWWWWWWWWWWWWWWbbbbbb..', 'W.WWWWWWWWWWWWWWWWWWWWWbkbbb..', 'k..WW.ww......ppppWW.wwbbbbb..', 'k..WW.ww......ppppWW.wwbbbbb..', '...WW.ww......p..pWW.wwbbbbb..', '...WW.ww..........WW.ww..ppp..', '...WW.ww..........WW.ww..ppp..', '...kk.kk..........kk.kk.......'],
      chew: ['.......................hh...hh', '........................bbbbb.', '.......................bbbbbb.', '...wwwwwwwwwwwwwwwwww.bbbbkbb.', '.wwwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbbbb.', 'W.wwwwwwwwwwwwwwwwwbbbbbbbpppp', 'W.wwwwwwwwwwwwwwwwwbbbbbb.bbbb', 'W.wwwwwwwwwwwwwwwwwbbbbbb.....', 'W.wwwwwwwwwwwwwwwwwbbbb.......', 'W.wwwwwwwwwwwwwwwwwwwww.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'W.WWWWWWWWWWWWWWWWWWWWW.......', 'k..WW.ww......ppppWW.ww.......', 'k..WW.ww......ppppWW.ww.......', '...WW.ww......p..pWW.ww.......', '...WW.ww..........WW.ww.......', '...WW.ww..........WW.ww.......', '...kk.kk..........kk.kk.......']
    }
  },
  sheep: {
    pal: { w: '#e8e2d0', W: '#c8c0a8', f: '#2e2824', k: '#0e0c0a' },
    frames: {
      idle: ['..................', '..WwwWwwWwwWwffff.', '.wwwwwwwwwwwwwfkf.', 'wwwwwwwwwwwwwwffff', 'wwwwwwwwwwwwwwfff.', 'wwwwwwwwwwwwww....', '.wwwwwwwwwwwww....', '.WWWWWWWWWWWWW....', '...f.f....f.f.....', '...f.f....f.f.....', '...k.k....k.k.....'],
      walk: ['..................', '..WwwWwwWwwWwffff.', '.wwwwwwwwwwwwwfkf.', 'wwwwwwwwwwwwwwffff', 'wwwwwwwwwwwwwwfff.', 'wwwwwwwwwwwwww....', '.wwwwwwwwwwwww....', '.WWWWWWWWWWWWW....', '...f.f....f.f.....', '..f...f....f......', '..k...k....k......'],
      graze: ['..................', '..WwwWwwWwwWw.....', '.wwwwwwwwwwwww....', 'wwwwwwwwwwwwwww...', 'wwwwwwwwwwwwwfff..', 'wwwwwwwwwwwwwfff..', '.wwwwwwwwwwwwfff..', '.WWWWWWWWWWWWWfff.', '...f.f....f.f.fkf.', '...f.f....f.f.fff.', '...k.k....k.k.....']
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
      idle: ['.......................hh.....', '......................mhhhhh..', '....................mmhhhkhh..', '....................mmhhhhhh..', '....................mmhhhhhhhh', '....................mmhh.hhhhh', '....................mmhh.hhhHH', '....hhhhhhhhhhhhhhhhmmhh......', '.mmhhhhhhhhhhhhhhhhhmmhh......', '.mmhhhhhhhhhhhhhhhhhmmhh......', 'mm.hhhhhhhhhhhhhhhhhmmhh......', 'mm.hhhhhhhhhhhhhhhhhhhhh......', 'mm.hhhhhhhhhhhhhhhhhhhh.......', 'mm.hhhhhhhhhhhhhhhhhhhh.......', 'mm.HHHHHHHHHHHHHHHHHHHH.......', 'mm.HHHHHHHHHHHHHHHHHHHH.......', 'mm..HH.hh.........HH.hh.......', 'mm..HH.hh.........HH.hh.......', '....HH.hh.........HH.hh.......', '....HH.hh.........HH.hh.......', '....HH.hh.........HH.hh.......', '....HH.hh.........HH.hh.......', '....HH.hh.........HH.hh.......', '....kk.kk.........kk.kk.......'],
      down: ['..............................', '..............................', '..............................', '..............................', '..............................', '..............................', '..............................', '....hhhhhhhhhhhhhhhhh.........', '.mmhhhhhhhhhhhhhhhhhhmmm......', '.mmhhhhhhhhhhhhhhhhhhhmmh.....', 'mm.hhhhhhhhhhhhhhhhhhhmmh.....', 'mm.hhhhhhhhhhhhhhhhhhhmmh.....', 'mm.hhhhhhhhhhhhhhhhhhhmmh.....', 'mm.hhhhhhhhhhhhhhhhhhhhhhhh...', 'mm.HHHHHHHHHHHHHHHHHHHHhhhh...', 'mm.HHHHHHHHHHHHHHHHHHHHhhhh...', 'mm..HH.hh.........HH.hhhhhh...', 'mm..HH.hh.........HH.hhhhhh...', '....HH.hh.........HH.hh.hhhhh.', '....HH.hh.........HH.hh.hkhhh.', '....HH.hh.........HH.hh.hhhhh.', '....HH.hh.........HH.hh.hhhHH.', '....HH.hh.........HH.hh....HH.', '....kk.kk.........kk.kk.......']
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
