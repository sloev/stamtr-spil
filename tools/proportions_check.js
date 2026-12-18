/* SPOR proportions check: people are 24 px tall (16x24 frames, about
   13.7 px per metre). Flags building parts and animals that no longer fit
   that scale. Reads the building configs (as house() grows them) and the
   animal maps straight from docs/rooms/critters.js in the running game.

   Usage (docs/ served on a port):
     node tools/proportions_check.js http://localhost:8765/
   Exits 1 when anything is flagged. */
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8765/';
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(base + '?nofs');
  await page.waitForFunction(() => window.SPOR_ROOMS && window.SPOR_DEBUG);
  const out = await page.evaluate(() => {
    const R = window.SPOR_ROOMS, FIG = 24, flags = [];
    for (const [k, P0] of Object.entries(R.buildings)) {
      const P = R.grown(P0), H = P.h, pl = (P.plinth && P.plinth.h) || 0, D = P.door;
      if (D && D.h < FIG + 4) flags.push(`${k}: door ${D.h} px, people need ${FIG + 4}`);
      const wins = (P.win || []).map(w => ({ x: w.x, y: w.y, w: w.w || 10, h: w.h || 10 }));
      for (const w of wins) {
        const sill = H - (w.y + w.h);
        if (w.y < 2) flags.push(`${k}: window at x ${w.x} touches the eaves`);
        if (sill < pl + 6 && sill < 10) flags.push(`${k}: window at x ${w.x} sill ${sill} px above ground (plinth ${pl})`);
        if (D) {
          const dl = D.x - (D.w >> 1), dr = dl + D.w, dt = H - D.h;
          if (w.x < dr && w.x + w.w > dl && w.y + w.h > dt) flags.push(`${k}: window at x ${w.x} overlaps the door`);
        }
      }
      for (const a of wins) for (const b of wins) {   // storeys: windows in one column must not crowd each other
        if (a === b || b.y <= a.y || a.x >= b.x + b.w || b.x >= a.x + a.w) continue;
        if (b.y - (a.y + a.h) < 5) flags.push(`${k}: windows at x ${a.x} rows ${a.y}/${b.y} only ${b.y - (a.y + a.h)} px apart`);
      }
    }
    // animals: expected height in px for a 24 px (1.75 m) person
    const want = { hen: [4, 7], cat: [4, 7], dog: [7, 11], cow: [17, 23], sheep: [10, 14], goose: [7, 11], horse: [22, 30] };
    const crit = {};
    for (const k of Object.keys(R.critters)) {
      const s = R.critterSize(k); crit[k] = s;
      const w = want[k];
      if (w && (s.h < w[0] || s.h > w[1])) flags.push(`critter ${k}: ${s.w}x${s.h} px, a ${k} should be ${w[0]}-${w[1]} px tall`);
    }
    return { flags, crit };
  });
  console.log('animals:', JSON.stringify(out.crit));
  console.log(out.flags.length ? out.flags.join('\n') : 'no proportion problems');
  process.exitCode = out.flags.length ? 1 : 0;
  await browser.close();
})();
