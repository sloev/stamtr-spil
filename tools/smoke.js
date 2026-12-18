#!/usr/bin/env node
/* SPOR smoke test — loads the game in headless Chromium, enters every chapter
   and every scene, and fails on any page error. Rendering is made
   deterministic (seeded Math.random, a fixed frame clock), so each scene's
   pixels can be hashed: `--save base.json` records them and `--compare
   base.json` reports every scene whose picture changed. Use it before and
   after a refactor that should not change what the game looks like.

     cd docs && python3 -m http.server 8765 &
     node tools/smoke.js [--url http://localhost:8765/] [--save f.json | --compare f.json] [--shots dir]

   Needs Playwright (pre-installed in the cloud sandbox; else `npm i playwright`). */
const { chromium } = require('playwright');
const fs = require('fs');
const crypto = require('crypto');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:8765/');
const SAVE = arg('--save'), CMP = arg('--compare'), SHOTS = arg('--shots');

// Runs in the page before any game script: a seeded Math.random and a
// manual frame clock (window.__step(n) advances n frames of 1/60 s).
function determinism() {
  let s = 1234567;
  Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let q = [], now = 0;
  window.requestAnimationFrame = cb => { q.push(cb); return q.length; };
  window.__step = n => { for (let i = 0; i < n; i++) { now += 1000 / 60; const run = q; q = []; for (const cb of run) try { cb(now); } catch (e) { (window.__errs = window.__errs || []).push(e.message); } } };
}

// Every game module must be in the service worker's offline list.
function checkOfflineList() {
  const path = require('path'), docs = path.join(__dirname, '..', 'docs');
  const sw = fs.readFileSync(path.join(docs, 'sw.js'), 'utf8'), missing = [];
  const walk = dir => {
    if (!fs.existsSync(path.join(docs, dir))) return;
    for (const f of fs.readdirSync(path.join(docs, dir), { withFileTypes: true })) {
      const rel = `${dir}/${f.name}`;
      if (f.isDirectory()) walk(rel);
      else if (/\.(js|mp3)$/.test(f.name) && !sw.includes(`'./${rel}'`)) missing.push(rel);
    }
  };
  ['engine', 'rooms', 'audio', 'vendor'].forEach(walk);
  return missing.map(f => 'sw.js ASSETS is missing ./' + f);
}

(async () => {
  const offline = checkOfflineList();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = offline.slice();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(determinism);
  await page.goto(URL + '?nofs');
  await page.waitForFunction(() => window.SPOR_DEBUG && window.__step, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__step(5));
  const chapters = await page.evaluate(() => (window.SPOR_CHAPTERS || []).slice()
    .sort((a, b) => (a.order || 0) - (b.order || 0)).map(c => ({ id: c.id, scenes: Object.keys(c.scenes || {}) })));
  const hashes = {};
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  for (let i = 0; i < chapters.length; i++) {
    const ch = chapters[i];
    for (const sc of ['main'].concat(ch.scenes)) {
      const key = ch.id + '/' + sc;
      const url = await page.evaluate(([i, sc]) => {
        const D = window.SPOR_DEBUG;
        if (sc === 'main') D.enter(i); else D.goto(sc, 120);
        window.__step(90);            // through the fade and a little life
        const cv = document.getElementById('world');
        return cv.toDataURL('image/png');
      }, [i, sc]);
      hashes[key] = crypto.createHash('sha1').update(url).digest('hex').slice(0, 12);
      if (SHOTS) fs.writeFileSync(`${SHOTS}/${key.replace('/', '__')}.png`, Buffer.from(url.split(',')[1], 'base64'));
    }
  }
  // Play pass: in every chapter walk to each hotspot, use it, click through
  // dialogs, poke at whatever opens (puzzles, cards) with seeded taps, and
  // open/close the journal and menu. Only page errors count here.
  if (!process.argv.includes('--no-play')) {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const step = n => page.evaluate(n => window.__step(n), n);
    for (let i = 0; i < chapters.length; i++) {
      await page.evaluate(i => window.SPOR_DEBUG.enter(i), i); await step(60);
      const spots = await page.evaluate(() => window.SPOR_DEBUG.spots().filter(s => s.kind !== 'door'));
      for (const sp of spots) {
        await page.evaluate(x => window.SPOR_DEBUG.warp(x), sp.x); await step(2);
        await page.keyboard.press('e'); await step(20);
        for (let k = 0; k < 8; k++) { await page.keyboard.press('Enter'); await step(12); }
        for (let k = 0; k < 6; k++) { await page.mouse.click(Math.floor(rnd() * 1280), Math.floor(rnd() * 720)); await step(8); }
        if (await page.evaluate(() => window.SPOR_DEBUG.mode()) !== 'play') { await page.evaluate(i => window.SPOR_DEBUG.enter(i), i); await step(60); }
      }
      await page.keyboard.down('ArrowRight'); await step(40); await page.keyboard.up('ArrowRight');
      await page.keyboard.press('j'); await step(10); await page.keyboard.press('j'); await step(5);
      await page.keyboard.press('Escape'); await step(10); await page.keyboard.press('Escape'); await step(5);
    }
    console.log('play pass done');
  }
  errors.push(...await page.evaluate(() => window.__errs || []));
  await browser.close();
  const n = Object.keys(hashes).length;
  console.log(`${chapters.length} chapters, ${n} scenes rendered, ${errors.length} page errors`);
  errors.slice(0, 20).forEach(e => console.log('  error:', e));
  let changed = 0;
  if (SAVE) fs.writeFileSync(SAVE, JSON.stringify(hashes, null, 1));
  if (CMP) {
    const base = JSON.parse(fs.readFileSync(CMP, 'utf8'));
    for (const k of new Set(Object.keys(base).concat(Object.keys(hashes))))
      if (base[k] !== hashes[k]) { changed++; console.log('  changed:', k); }
    console.log(changed ? `${changed} scenes differ from ${CMP}` : `all scenes identical to ${CMP}`);
  }
  process.exit(errors.length || changed ? 1 : 0);
})();
