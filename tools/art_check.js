/* SPOR art check: renders every chapter's main scene in the real game and
   writes a colour and a greyscale contact sheet, plus a colour-count report.
   It also counts, for one frame, how many edge pixels of the people and
   animals were too close in value to the background (separateFigure in
   docs/rooms/ corrects those in the game). The greyscale sheet is the readability test: buildings, people and doors
   should still separate from the background with the colour taken away.

   Usage (from the repo root, with docs/ served on a port):
     python3 -m http.server 8765 --directory docs &
     node tools/art_check.js http://localhost:8765/ shots/art-check
   Needs Playwright with Chromium (require('playwright')). */
/* global SPOR_DEBUG, SPOR_CHAPTERS */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const base = process.argv[2] || 'http://localhost:8765/';
const out = process.argv[3] || 'shots/art-check';
fs.mkdirSync(out, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '?nofs');
  await page.waitForFunction(() => window.SPOR_DEBUG && SPOR_DEBUG.mode() === 'title');
  const n = await page.evaluate(() => (window.SPOR_CHAPTERS || []).length);
  const shots = [];
  for (let i = 0; i < n; i++) {
    const info = await page.evaluate(async (i) => {
      const ch = SPOR_CHAPTERS.slice().sort((a, b) => (a.order || 0) - (b.order || 0))[i];
      window.SPOR_SEP = null;
      SPOR_DEBUG.enter(i);
      await new Promise((r) => setTimeout(r, 500));
      SPOR_DEBUG.warp(Math.round((ch.worldWidth || 640) * 0.55));
      await new Promise((r) => setTimeout(r, 600));
      window.SPOR_SEP = {};   // count figure edges that are close in value to their background, for one frame
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const sep = window.SPOR_SEP; window.SPOR_SEP = null;
      // read the world canvas (the scene without the UI on top)
      const cv = document.getElementById('world');
      const ctx = cv.getContext('2d');
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data, seen = new Set();
      let lumMin = 255, lumMax = 0;
      for (let k = 0; k < d.length; k += 4) {
        seen.add(d[k] << 16 | d[k + 1] << 8 | d[k + 2]);
        const l = Math.round(0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]);
        lumMin = Math.min(lumMin, l); lumMax = Math.max(lumMax, l);
      }
      return { id: ch.id, title: ch.title, room: ch.room, colours: seen.size, lowEdge: sep.edges ? Math.round(100 * sep.low / sep.edges) : 0, lumMin, lumMax, png: cv.toDataURL('image/png'), w: cv.width, h: cv.height };
    }, i);
    const file = path.join(out, info.id + '.png');
    fs.writeFileSync(file, Buffer.from(info.png.split(',')[1], 'base64'));
    shots.push(info);
    await page.goto(base + '?nofs');
    await page.waitForFunction(() => window.SPOR_DEBUG && SPOR_DEBUG.mode() === 'title');
  }
  // contact sheets, assembled in the page so no image library is needed
  for (const grey of [false, true]) {
    const sheet = await page.evaluate(async ({ shots, grey }) => {
      const cols = 4, sw = shots[0].w * 2, sh = shots[0].h * 2 + 14, rows = Math.ceil(shots.length / cols);
      const c = document.createElement('canvas'); c.width = cols * sw; c.height = rows * sh;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < shots.length; i++) {
        const im = new Image(); im.src = shots[i].png; await im.decode();
        const px = (i % cols) * sw, py = Math.floor(i / cols) * sh;
        x.filter = grey ? 'grayscale(1)' : 'none';
        x.drawImage(im, px, py + 14, shots[i].w * 2, shots[i].h * 2);
        x.filter = 'none'; x.fillStyle = '#ddd'; x.font = '11px monospace';
        x.fillText(shots[i].id + ' ' + shots[i].room + ' · ' + shots[i].colours + ' colours', px + 4, py + 11);
      }
      return c.toDataURL('image/png');
    }, { shots, grey });
    fs.writeFileSync(path.join(out, grey ? 'sheet-grey.png' : 'sheet.png'), Buffer.from(sheet.split(',')[1], 'base64'));
  }
  const report = shots.map((s) => `${s.id}\t${s.room}\t${s.colours} colours\tluminance ${s.lumMin}-${s.lumMax}\tlow-contrast figure edges ${s.lowEdge}% (fixed in game)\t${s.title}`).join('\n');
  fs.writeFileSync(path.join(out, 'report.txt'), report + '\n');
  console.log(report);
  if (errors.length) { console.log('page errors:\n' + errors.join('\n')); process.exitCode = 1; }
  await browser.close();
})();
