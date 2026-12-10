/* SPOR engine — fullscreen pixel-art point-and-click adventure.
   One low-res canvas, integer-scaled to cover the whole viewport on any
   device (portrait phones get extra sky, never letterboxing). No DOM UI. */
(function () {
  'use strict';
  const UI = window.SPOR_UI || {};
  const CHAPTERS = (window.SPOR_CHAPTERS || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  const SPR = window.SPOR_SPRITES, RM = window.SPOR_ROOMS;

  /* ================= canvas & scaling ================= */
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  /* Hi-res text/UI layer: same CSS box as the pixel canvas but backed at
     device resolution. Pixel art stays magnified+pixelated; text rasterizes
     natively so glyphs are never blurred by the integer upscale. */
  let uiCv = document.getElementById('ui');
  if (!uiCv) {
    uiCv = document.createElement('canvas');
    uiCv.id = 'ui';
    document.body.appendChild(uiCv);
  }
  const ui = uiCv.getContext('2d');
  let SCALE = 1, LOGW = 320, LOGH = 180, CSS_S = 1;
  function resize() {
    const DPR = Math.min(window.devicePixelRatio || 1, 3);
    const vwD = Math.max(240, Math.round(window.innerWidth * DPR));
    const vhD = Math.max(180, Math.round(window.innerHeight * DPR));
    // Integer scale that covers the whole screen; the leftover pixels widen
    // or heighten the logical viewport instead of letterboxing it.
    // Portrait screens target a 240px-wide view (instead of 320) so the scene
    // and characters are drawn larger rather than shrunk under a huge sky.
    const minW = vhD > vwD ? 240 : 320;
    SCALE = Math.max(1, Math.min(Math.floor(vwD / minW), Math.floor(vhD / 180)));
    LOGW = Math.max(240, Math.floor(vwD / SCALE));
    LOGH = Math.max(180, Math.floor(vhD / SCALE));
    canvas.width = LOGW; canvas.height = LOGH;
    CSS_S = SCALE / DPR;
    canvas.style.width = (LOGW * CSS_S) + 'px';
    canvas.style.height = (LOGH * CSS_S) + 'px';
    uiCv.width = LOGW * SCALE; uiCv.height = LOGH * SCALE;
    uiCv.style.position = 'fixed';
    uiCv.style.zIndex = '1';
    const r = canvas.getBoundingClientRect();
    uiCv.style.left = Math.round(r.left) + 'px';
    uiCv.style.top = Math.round(r.top) + 'px';
    uiCv.style.width = canvas.style.width;
    uiCv.style.height = canvas.style.height;
    uiCv.style.pointerEvents = 'none';
    uiCv.style.imageRendering = 'auto';
    ui.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ui.textBaseline = 'top';
    ctx.imageSmoothingEnabled = false;
    if (typeof buildButtons === 'function') buildButtons();
  }
  window.addEventListener('resize', resize);

  /* ================= helpers ================= */
  function noise(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const FONT_BODY = '14px VT323, monospace';
  const FONT_SMALL = '10px VT323, monospace';
  const FONT_HEAD = '8px "Press Start 2P", monospace';
  function setFont(f) { ui.font = f; }
  function wrap(text, maxW, font) {
    setFont(font);
    const words = String(text).split(' ');
    const lines = []; let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (ui.measureText(t).width <= maxW) { line = t; continue; }
      if (line) lines.push(line);
      line = w;
      // a single word wider than the box is broken across lines
      while (ui.measureText(line).width > maxW && line.length > 1) {
        let n = line.length - 1;
        while (n > 1 && ui.measureText(line.slice(0, n)).width > maxW) n--;
        lines.push(line.slice(0, n)); line = line.slice(n);
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  function text(str, x, y, font, color, align) {
    setFont(font); ui.fillStyle = color || '#e8e0d0';
    ui.textAlign = align || 'left'; ui.textBaseline = 'top';
    ui.fillText(str, Math.round(x), Math.round(y));
    ui.textAlign = 'left';
  }
  function panel(x, y, w, h, bg, border) {
    ctx.fillStyle = '#000000'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = bg || '#14121e'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = border || '#c9a227'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1);
    ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
    ctx.fillStyle = '#3a3648'; ctx.fillRect(x + 1, y + 1, w - 2, 1);
  }
  function button(x, y, w, h, label, active) {
    ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = active ? '#c9a227' : '#1e1a2e'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = active ? '#f4d67c' : '#3a3450'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1);
    ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
    text(label, x + w / 2, y + Math.floor(h / 2 - 3), FONT_SMALL, active ? '#241c08' : '#e8dfc8', 'center');
    return { x, y, w, h };
  }
  function diamond(x, y, size, color) {
    ctx.fillStyle = color;
    for (let i = 0; i < size; i++) { ctx.fillRect(x - i, y + i, i * 2 + 1, 1); }
    for (let i = size - 2; i >= 0; i--) { ctx.fillRect(x - i, y + 2 * size - 2 - i, i * 2 + 1, 1); }
  }

  /* ================= save ================= */
  const SAVE_KEY = 'spor-adventure-v2';
  let save = loadSave();
  function loadSave() {
    try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 2) return s; } catch (e) {}
    return { v: 2, done: {}, items: [], notes: [], shownEpilogue: [] };
  }
  function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

  /* ================= sprites ================= */
  function drawSpriteMap(map, colors, frame, x, y, flip, scale) {
    if (!map.__id) map.__id = Math.random().toString(36).slice(2);
    if (!colors.__key) colors.__key = JSON.stringify(colors);
    const k = map.__id + colors.__key + frame;
    let cv = spriteCache[k];
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = map.w; cv.height = map.h;
      const c2 = cv.getContext('2d');
      for (const [px, py, ch] of map.px) {
        c2.fillStyle = colors[ch] || '#f0f';
        c2.fillRect(px, py, 1, 1);
      }
      spriteCache[k] = cv;
    }
    const s = scale || 1;
    x = Math.round(x); y = Math.round(y);
    if (flip) { ctx.save(); ctx.translate(x + map.w * s, y); ctx.scale(-1, 1); ctx.drawImage(cv, 0, 0, map.w * s, map.h * s); ctx.restore(); }
    else ctx.drawImage(cv, x, y, map.w * s, map.h * s);
  }
  const spriteCache = {};
  const johannes = SPR.johannes;

  /* ==== character atlas: real sprite sheet (atlas.png + atlas.json) ==== */
  /* The sheet is used when it loads; otherwise rendering falls back to the
     compiled pixel maps in sprites.js, so the game never breaks offline. */
  const AT = { ready: false, sheet: null, fw: 12, fh: 20, n: 0 };
  (function loadAtlas() {
    function paintFromMaps(j) {
      try {
        const cv = document.createElement('canvas');
        cv.width = j.meta.size.w; cv.height = j.meta.size.h;
        const c2 = cv.getContext('2d');
        for (const f of j.frames) {
          (f.map || []).forEach((row, y) => {
            for (let x = 0; x < row.length; x++) {
              const col = j.palette[row[x]];
              if (col) { c2.fillStyle = col; c2.fillRect(f.x + x, f.y + y, 1, 1); }
            }
          });
        }
        AT.sheet = cv; AT.ready = true;
      } catch (e) {}
    }
    if (typeof fetch !== 'function') return;
    fetch('atlas.json').then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (!j || !j.meta) return;
      AT.fw = j.meta.frameW || 12; AT.fh = j.meta.frameH || 20; AT.n = j.frames.length;
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth !== j.meta.size.w || img.naturalHeight !== j.meta.size.h) return paintFromMaps(j);
        const cv = document.createElement('canvas');
        cv.width = j.meta.size.w; cv.height = j.meta.size.h;
        cv.getContext('2d').drawImage(img, 0, 0);
        AT.sheet = cv; AT.ready = true;
      };
      img.onerror = () => paintFromMaps(j);
      img.src = j.meta.image || 'atlas.png';
    }).catch(() => {});
  })();
  function drawAtlasFrame(i, x, y, flip) {
    if (!AT.ready || i < 0 || i >= AT.n) return false;
    x = Math.round(x); y = Math.round(y);
    if (flip) { ctx.save(); ctx.translate(x + AT.fw, y); ctx.scale(-1, 1); ctx.drawImage(AT.sheet, i * AT.fw, 0, AT.fw, AT.fh, 0, 0, AT.fw, AT.fh); ctx.restore(); }
    else ctx.drawImage(AT.sheet, i * AT.fw, 0, AT.fw, AT.fh, x, y, AT.fw, AT.fh);
    return true;
  }

  /* ================= game state ================= */
  let mode = 'boot'; // boot,title,select,card,play,epilogue,ending
  let T = 0, lastTs = 0;
  let card = null;      // overlay card data {title,sub,lines,btn,onBtn,style}
  let game = null;      // active chapter play state
  let selHover = -1;
  let toast = '', toastUntil = 0;
  let buttons = [];     // ui buttons for current screen (hit boxes)
  let hoverHot = null;
  let pointer = { x: -99, y: -99, active: false };
  let menuOpen = false, journalOpen = false, journalTab = 0, resetArmed = false;
  let holdL = false, holdR = false;
  let TOUCH = (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);
  try { if (new URLSearchParams(location.search).has('touch')) TOUCH = true; } catch (e) {}
  const CTRL_STRIP = 48; // reserved opaque control bar at the bottom on touch devices
  const WALK_STEP = 5;   // px walked per walk-cycle frame (8 frames = one stride pair)

  // T counts seconds; durations are given in milliseconds.
  function showToast(msg, ms) { toast = msg; toastUntil = T + (ms || 2600) / 1000; }

  /* ================= buttons ================= */
  function buildButtons() { buttons = []; /* rebuilt each draw */ }

  /* ================= chapter lifecycle ================= */
  function chapterStatus(i) {
    const ch = CHAPTERS[i];
    if (save.done[ch.id]) return 'done';
    if (i === 0 || save.done[CHAPTERS[i - 1].id]) return 'open';
    return 'locked';
  }

  function beginPlay(ch) {
    game = {
      ch, ww: ch.worldWidth || 640,
      player: { x: 48, tx: 48, face: 1, moving: false, reachUntil: 0, walkDist: 0 },
      cam: 0, puzzleDone: {}, acting: false, interact: null
    };
    game.spots = [];
    for (const n of (ch.npcs || [])) {
      game.spots.push({ type: 'npc', id: n.id, npc: n, x: n.x, label: n.name, prompt: 'Tal med ' + n.name.split(' ')[0] });
    }
    for (const h of (ch.hotspots || [])) {
      game.spots.push({ type: 'spot', id: h.id, hs: h, x: h.x, label: h.label, prompt: h.prompt || h.label });
    }
    if (ch.final) game.spots.push({ type: 'final', id: 'final', x: ch.final.x, label: ch.final.label, prompt: ch.final.prompt || ch.final.label });
    mode = 'play'; menuOpen = false; journalOpen = false;
    showToast('MÅL · ' + (ch.objective || 'Undersøg stedet og tal med folk'), 3400);
  }

  function completeChapter() {
    const ch = game.ch;
    if (!save.done[ch.id]) {
      save.done[ch.id] = true;
      if (ch.keepsake) save.items.push({ id: ch.keepsake.id, name: ch.keepsake.name, ch: ch.id });
      for (const n of (ch.notes || [])) save.notes.push(n);
      if (ch.conclusion) save.notes.push(ch.conclusion);
      persist();
    }
    const isLast = CHAPTERS[CHAPTERS.length - 1].id === ch.id;
    mode = 'epilogue'; toast = '';
    card = {
      title: 'KAPITEL ' + pad(ch.order) + ' · GENNEMFØRT',
      sub: ch.title,
      lines: (ch.epilogue || []).concat(isLast ? ['——', UI.finalText || 'Familiens historier fortsætter. Nye kapitler skrives fra kilderne — se docs/chapters.'] : []),
      btn: UI.toStories || 'TIL HISTORIERNE',
      onBtn: () => { mode = 'select'; card = null; game = null; }
    };
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ================= actions ================= */
  function runActions(list, i) {
    i = i || 0;
    if (!list || i >= list.length) { game.acting = false; return; }
    const a = list[i];
    if (a.say) { say(a.say.who, a.say.lines || [a.say.text], () => runActions(list, i + 1)); }
    else if (a.puzzle) { openPuzzle(a.puzzle, () => runActions(list, i + 1)); }
    else if (a.note) { if (!save.notes.includes(a.note)) { save.notes.push(a.note); persist(); } runActions(list, i + 1); }
    else if (a.give) { runActions(list, i + 1); }
    else runActions(list, i + 1);
  }

  /* ================= dialog ================= */
  let dlg = null;
  // A dialog line that wraps to more lines than the box holds is shown in
  // pages (dlg.page / dlg.pages, measured by drawDialog) — never truncated.
  function say(who, lines, then) {
    dlg = { who, lines: lines.slice(), i: 0, page: 0, pages: 1, pageLen: null, chars: 0, then: then || null };
  }
  function dlgCap() { return dlg.pageLen != null ? dlg.pageLen : (dlg.lines[dlg.i] || '').length; }
  function advanceDialog() {
    if (!dlg) return;
    if (dlg.chars < dlgCap()) { dlg.chars = dlgCap(); return; }
    if (dlg.page < dlg.pages - 1) { dlg.page++; dlg.chars = 0; dlg.pageLen = null; return; }
    if (dlg.i < dlg.lines.length - 1) { dlg.i++; dlg.page = 0; dlg.pages = 1; dlg.chars = 0; dlg.pageLen = null; return; }
    const then = dlg.then; dlg = null;
    if (then) then();
  }

  /* ================= puzzles ================= */
  let pz = null;
  function openPuzzle(id, then) {
    const conf = (game.ch.puzzles || {})[id];
    if (!conf) { if (then) then(); return; }
    if (game.puzzleDone[id]) { say('Johannes', ['Det har jeg allerede fået set på.'], () => { if (then) then(); }); return; }
    pz = { id, conf, then: then || null };
    if (conf.type === 'match') {
      pz.sel = null; pz.matched = {}; pz.feedback = conf.brief || '';
    } else if (conf.type === 'order') {
      pz.round = 0; pz.slots = conf.rounds[0].solution.map(() => null); pz.feedback = ''; pz.solvedRounds = {};
    } else if (conf.type === 'slot') {
      pz.slots = conf.blanks.map(b => ({ opts: b.options, i: (b.options.indexOf(b.correct) + 1) % b.options.length }));
      pz.feedback = '';
    } else if (conf.type === 'route') {
      pz.step = 0; pz.feedback = '';
    }
  }
  function puzzleSolved() {
    const conf = pz.conf, id = pz.id, then = pz.then;
    game.puzzleDone[id] = true;
    pz = null;
    const finish = () => {
      if (conf.note && !save.notes.includes(conf.note)) { save.notes.push(conf.note); persist(); }
      showToast('NOTERET I LOMMEBOGEN', 2200);
      if (then) then(); else game.acting = false;
    };
    say(conf.successWho || 'Johannes', conf.success || ['Det giver mening nu.'], finish);
  }

  /* ================= input ================= */
  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / CSS_S, y: (e.clientY - r.top) / CSS_S };
  }
  canvas.addEventListener('pointermove', e => {
    const p = toLogical(e); pointer.x = p.x; pointer.y = p.y; pointer.active = true;
  });
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (e.pointerType === 'touch') TOUCH = true;
    const p = toLogical(e); pointer.x = p.x; pointer.y = p.y; pointer.active = true;
    onTap(p.x, p.y);
  }, { passive: false });
  function releaseHolds() { holdL = false; holdR = false; }
  canvas.addEventListener('pointerup', releaseHolds);
  canvas.addEventListener('pointercancel', releaseHolds);

  const keys = {};
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'a', 'd', 'e', 'j', 'enter', 'escape'].includes(k)) e.preventDefault();
    if (keys[k]) return;
    keys[k] = true;
    if (mode === 'play') {
      if (k === 'j') { toggleJournal(); return; }
      if (k === 'escape') { toggleMenu(); return; }
      if (menuOpen && k === 'enter') { card.onBtn && card.onBtn(); return; }
      if (journalOpen || menuOpen) return;
      if (dlg || pz) {
        if (k === 'e' || k === 'enter' || k === ' ') tapDialogOrPuzzle();
        return;
      }
      if (k === 'e' || k === 'enter') interactNearest();
    } else if (mode === 'title') {
      mode = 'select';
    } else if (mode === 'select') {
      if (k === 'enter' || k === ' ' || k === 'e') {
        let i = CHAPTERS.findIndex((c, j) => chapterStatus(j) === 'open');
        if (i < 0) i = 0;
        if (CHAPTERS[i]) selectChapter(i);
      }
    } else if (card) {
      if ((k === 'enter' || k === ' ' || k === 'e') && cardReady()) card.onTap();
    }
  });
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

  function hitButton(list, x, y) {
    for (const b of list) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
    return null;
  }

  function onTap(x, y) {
    if (mode === 'boot') { mode = 'title'; return; }
    if (mode === 'title') { mode = 'select'; return; }
    if (mode === 'card' || mode === 'epilogue') {
      if (cardReady()) card.onTap();
      return;
    }
    if (mode === 'select') {
      const b = hitButton(buttons, x, y);
      if (b && b.fn) b.fn();
      return;
    }
    if (mode === 'ending') { mode = 'select'; return; }
    if (mode !== 'play') return;
    // screen-level UI first
    const b = hitButton(buttons, x, y);
    if (b) { b.fn && b.fn(); return; }
    if (menuOpen) return;            // menu taps go through its buttons above
    if (journalOpen) { tapJournal(x, y); return; }
    if (pz) return;                  // puzzle taps go through its chips/buttons above
    if (dlg) { advanceDialog(); return; }
    // world
    const spot = spotAt(x, y);
    if (spot) walkToSpot(spot);
    else walkToGround(x);
  }

  function spotAt(x, y) {
    if (!game) return null;
    const wl = walkline();
    let best = null, bd = 1e9;
    for (const s of game.spots) {
      const sx = s.x - game.cam;
      if (Math.abs(x - sx) <= 16 && y > wl - 96 && y <= wl + 6) {
        const d = Math.abs(x - sx);
        if (d < bd) { bd = d; best = s; }
      }
    }
    return best;
  }
  function walkToGround(x) {
    const p = game.player;
    p.tx = clamp(game.cam + x, 24, game.ww - 24);
    p.interact = null;
  }
  function walkToSpot(s) {
    const p = game.player;
    const approach = clamp(s.x + (p.x < s.x ? -14 : 14), 24, game.ww - 24);
    p.tx = approach;
    p.interact = s;
  }
  function interactNearest() {
    const p = game.player;
    let best = null, bd = 1e9;
    for (const s of game.spots) {
      const d = Math.abs(p.x - s.x);
      if (d < 22 && d < bd) { bd = d; best = s; }
    }
    if (best) doInteract(best);
  }
  function doInteract(s) {
    if (game.acting || dlg || pz || menuOpen || journalOpen) return;
    game.acting = true;
    game.player.reachUntil = T + 0.7;
    const ch = game.ch;
    if (s.type === 'npc') {
      const npc = s.npc;
      const allDone = Object.keys(ch.puzzles || {}).every(k => game.puzzleDone[k]);
      const lines = (allDone && npc.after && npc.after.length) ? npc.after : (npc.dialog || ['…']);
      say(npc.name, lines, () => { game.acting = false; });
    } else if (s.type === 'final') {
      const need = (ch.final.requires || []).filter(k => !game.puzzleDone[k]);
      if (need.length) { say('Johannes', ch.final.lockedSay || ['Ikke endnu. Der er mere at finde her.'], () => { game.acting = false; }); return; }
      say(ch.final.sayWho || 'Johannes', ch.final.say || ['Så går rejsen videre.'], () => { game.acting = false; completeChapter(); });
    } else {
      const acts = s.hs.actions || [];
      if (!acts.length) { game.acting = false; return; }
      runActions(acts.slice(), 0);
    }
  }

  /* ================= journal & menu ================= */
  function toggleJournal() { if (mode !== 'play') return; journalOpen = !journalOpen; if (journalOpen) menuOpen = false; }
  function toggleMenu() {
    if (mode !== 'play') return;
    if (journalOpen) { journalOpen = false; return; }
    menuOpen = !menuOpen;
    if (!menuOpen) { card = null; return; }
    const mb = [
      { label: UI.resume || 'FORTSÆT', fn: () => { menuOpen = false; card = null; } }
    ];
    const fsEl = document.documentElement;
    if (fsEl && fsEl.requestFullscreen) {
      mb.push({ label: document.fullscreenElement ? (UI.fsExit || 'FORLAD FULDSKÆRM') : (UI.fsEnter || 'FULDSKÆRM'), fn: () => {
        try { if (document.fullscreenElement) fsEl.ownerDocument.exitFullscreen(); else fsEl.requestFullscreen(); } catch (e) {}
        menuOpen = false; card = null;
      } });
    }
    mb.push({ label: UI.toStories || 'TIL HISTORIERNE', fn: () => { menuOpen = false; card = null; mode = 'select'; game = null; toast = ''; } });
    mb.push({ label: resetArmed ? (UI.resetConfirm || 'SIKKER? TRYK IGEN') : (UI.reset || 'NULSTIL SPIL'), fn: () => {
        if (!resetArmed) { resetArmed = true; return; }
        localStorage.removeItem(SAVE_KEY); save = loadSave(); menuOpen = false; card = null; mode = 'select'; game = null; resetArmed = false;
      } });
    card = {
      title: 'SPOR', sub: game ? game.ch.title : '',
      lines: ['MÅL · ' + (game ? (objectiveText() || '…') : '')],
      buttons: mb
    };
  }
  function tapDialogOrPuzzle() {
    if (dlg) advanceDialog();
  }
  function tapJournal(x, y) {
    // tabs & close are registered as buttons during draw; fall back: any tap outside panel closes
    const b = hitButton(buttons, x, y);
    if (b) { b.fn && b.fn(); return; }
    journalOpen = false;
  }

  function objectiveText() {
    if (!game) return '';
    const ch = game.ch;
    const ids = Object.keys(ch.puzzles || {});
    if (ids.length && ids.every(k => game.puzzleDone[k])) return 'Følg vejen videre' + (ch.final ? ' — ' + ch.final.label.toLowerCase() : '');
    const remaining = ids.filter(k => !game.puzzleDone[k]);
    if (remaining.length) {
      const c = ch.puzzles[remaining[0]];
      return c.objective || c.title || 'Undersøg stedet';
    }
    return ch.objective || 'Undersøg stedet og tal med folk';
  }

  /* ================= layout helpers ================= */
  function walkline() {
    // On tall (portrait) views, lift the scene off the bottom edge so it sits
    // nearer the middle; the room painters fill the foreground below it.
    const base = LOGH - 20 - (TOUCH ? CTRL_STRIP : 0);
    return base - Math.max(0, Math.floor((base - 200) * 0.4));
  }
  function uiTop() { return 0; }

  /* ================= update ================= */
  function update(dt) {
    T += dt;
    if (dlg) dlg.chars = Math.min(dlgCap(), dlg.chars + dt * 45);
    // A toast is hidden while a dialog or puzzle covers the top of the screen;
    // pause its clock so it is still seen once that closes.
    if (mode === 'play' && (dlg || pz || journalOpen || menuOpen) && toast && T <= toastUntil) toastUntil += dt;
    if (mode !== 'play' || !game) return;
    const p = game.player;
    // keyboard walk
    if (!dlg && !pz && !journalOpen && !menuOpen) {
      if (holdL || keys['arrowleft'] || keys['a']) { p.tx = clamp(p.x - 40, 24, game.ww - 24); p.interact = null; }
      if (holdR || keys['arrowright'] || keys['d']) { p.tx = clamp(p.x + 40, 24, game.ww - 24); p.interact = null; }
    }
    const dx = p.tx - p.x;
    p.moving = Math.abs(dx) > 2;
    if (!p.moving) p.walkDist = 0;
    if (p.moving) {
      const sp = 74;
      p.face = dx > 0 ? 1 : -1;
      const step = clamp(dx, -sp * dt, sp * dt);
      p.x += step;
      p.walkDist += Math.abs(step);
    } else if (p.interact && Math.abs(p.x - p.interact.x) < 20) {
      const s = p.interact; p.interact = null;
      p.face = s.x >= p.x ? 1 : -1;
      doInteract(s);
    }
    // camera
    const target = clamp(p.x - LOGW * 0.42, 0, Math.max(0, game.ww - LOGW));
    game.cam += (target - game.cam) * Math.min(1, dt * 6);
    if (Math.abs(target - game.cam) < 0.6) game.cam = target;
  }

  /* ================= draw: shared chrome ================= */
  function drawCursor() {
    if (TOUCH || !pointer.active || pointer.x < 0) return;
    const x = Math.round(pointer.x), y = Math.round(pointer.y);
    const over = hitButton(buttons, x, y) || (mode === 'play' && !dlg && !pz && !journalOpen && !menuOpen && spotAt(x, y));
    ui.fillStyle = over ? '#f4d67c' : '#e8e0d0';
    if (over) { ui.fillRect(x - 3, y - 3, 7, 7); ui.fillStyle = '#241c08'; ui.fillRect(x - 1, y - 1, 3, 3); }
    else { ui.fillRect(x, y, 5, 3); ui.fillRect(x, y, 3, 5); ui.fillRect(x + 1, y + 1, 1, 1); }
  }

  function drawToast() {
    if (!toast || T > toastUntil) return;
    if (mode === 'play' && (dlg || pz || journalOpen || menuOpen)) return;
    const lines = wrap(toast, LOGW - 44, FONT_SMALL);
    let tw = 0;
    for (const l of lines) tw = Math.max(tw, ui.measureText(l).width);
    tw = Math.min(LOGW - 20, tw + 26);
    const th = lines.length * 11 + 7;
    const x = Math.round((LOGW - tw) / 2), y = 18;
    panel(x, y, Math.round(tw), th, '#14121e');
    let yy = y + 4;
    for (const l of lines) { text(l, LOGW / 2, yy, FONT_SMALL, '#f4d67c', 'center'); yy += 11; }
  }

  function drawVignette() {
    ctx.fillStyle = 'rgba(5,4,10,0.5)';
    ctx.fillRect(0, 0, LOGW, 2); ctx.fillRect(0, LOGH - 2, LOGW, 2);
    ctx.fillRect(0, 0, 2, LOGH); ctx.fillRect(LOGW - 2, 0, 2, LOGH);
  }

  /* ================= touch controls ================= */
  function padBtn(x, y, w, h, label, active, fn) {
    ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = active ? '#c9a227' : 'rgba(14,12,22,0.78)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = active ? '#f4d67c' : 'rgba(201,162,39,0.9)';
    ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
    text(label, x + w / 2, y + Math.floor(h / 2 - 5), FONT_SMALL, active ? '#241c08' : '#f2e4b8', 'center');
    buttons.push({ x, y, w, h, fn });
  }
  function drawControls() {
    if (!TOUCH) return;
    const bw = 46, bh = 34, gy = LOGH - bh - 7;
    // Opaque bar so the ground line and scene stay fully visible above the controls.
    ctx.fillStyle = '#0b0a12'; ctx.fillRect(0, LOGH - CTRL_STRIP, LOGW, CTRL_STRIP);
    ctx.fillStyle = '#2e2a3c'; ctx.fillRect(0, LOGH - CTRL_STRIP, LOGW, 1);
    if (!dlg) {
      padBtn(8, gy, bw, bh, '\u25C0', holdL, () => { holdL = true; });
      padBtn(12 + bw, gy, bw, bh, '\u25B6', holdR, () => { holdR = true; });
      padBtn(LOGW - 72, gy, 62, bh, UI.use || 'BRUG', false, () => interactNearest());
    } else {
      padBtn(LOGW - 72, gy, 62, bh, '\u25B6', false, () => advanceDialog());
    }
  }

  /* ================= draw: screens ================= */
  function drawBoot() {
    ctx.fillStyle = '#050508'; ctx.fillRect(0, 0, LOGW, LOGH);
    text('SPOR', LOGW / 2, LOGH / 2 - 6, FONT_HEAD, '#c9a227', 'center');
  }

  function drawTitle() {
    const V = { w: LOGW, h: LOGH, wl: walkline(), horizon: Math.max(60, walkline() - 80), cam: 0, t: T, noise };
    RM.title(ctx, V);
    // logo
    text('SPOR', LOGW / 2 + 1, LOGH * 0.2 + 2, '22px "Press Start 2P", monospace', '#000000', 'center');
    text('SPOR', LOGW / 2, LOGH * 0.2, '22px "Press Start 2P", monospace', '#f4d67c', 'center');
    text(UI.subtitle || 'ET EVENTYR GENNEM FAMILIENS FORTID', LOGW / 2, LOGH * 0.2 + 30, FONT_SMALL, '#d8c8a8', 'center');
    // star mark
    diamond(Math.round(LOGW / 2), Math.round(LOGH * 0.2 - 16), 3, '#f4d67c');
    if (Math.sin(T * 2.4) > -0.2) text(UI.start || 'TRYK FOR AT BEGYNDE', LOGW / 2, LOGH - 34, FONT_HEAD, '#fff2cc', 'center');
    text(UI.basedOn || 'BASERET PÅ FAMILIENS EGNE HISTORIER', LOGW / 2, LOGH - 16, '8px VT323, monospace', '#8a8298', 'center');
    if (LOGH > LOGW) text(UI.rotateTip || 'TIP: VEND TELEFONEN FOR ET STØRRE BILLEDE', LOGW / 2, LOGH - 50, FONT_SMALL, '#b8b0c8', 'center');
    drawVignette();
  }

  function drawSelect() {
    ctx.fillStyle = '#0d0b14'; ctx.fillRect(0, 0, LOGW, LOGH);
    // backdrop pattern
    for (let i = 0; i < 40; i++) {
      const n1 = noise(i * 3.3), n2 = noise(i * 7.7);
      ctx.fillStyle = 'rgba(200,180,140,0.04)';
      ctx.fillRect(Math.floor(n1 * LOGW), Math.floor(n2 * LOGH), 2, 2);
    }
    diamond(Math.round(LOGW / 2), 14, 3, '#c9a227');
    text(UI.select || 'FAMILIENS HISTORIER', LOGW / 2, 24, FONT_HEAD, '#f4d67c', 'center');
    text(UI.selectHint || 'En historie ad gangen. Færdige historier låser de næste op.', LOGW / 2, 40, FONT_SMALL, '#9a92a8', 'center');
    buttons = [];
    const topY = 54;
    const rowH = clamp(Math.floor((LOGH - topY - 22) / Math.max(1, CHAPTERS.length)), 26, 32);
    for (let i = 0; i < CHAPTERS.length; i++) {
      const ch = CHAPTERS[i], st = chapterStatus(i);
      const y = topY + i * rowH;
      const x = 14, w = LOGW - 28, h = 24;
      const active = st !== 'locked';
      panel(x, y, w, h, active ? '#181426' : '#100e18', active ? '#c9a227' : '#2e2a3c');
      // index
      text(pad(ch.order), x + 6, y + 4, FONT_HEAD, active ? '#c9a227' : '#4a4658', 'left');
      // title (wrap 1 line)
      const t1 = ch.title.toUpperCase();
      setFont(FONT_HEAD);
      let t = t1;
      if (ui.measureText(t).width > w - 90) {
        while (t.length > 4 && ui.measureText(t + '...').width > w - 90) t = t.slice(0, -1);
        t = t.trimEnd() + '...';
      }
      text(t, x + 26, y + 5, FONT_HEAD, active ? '#f2ead4' : '#3e3a4c');
      text(ch.place + ' · ' + ch.date, x + 26, y + 14, FONT_SMALL, active ? '#9a92a8' : '#3e3a4c');
      if (st === 'done') text(UI.done || 'FÆRDIG', x + w - 8, y + 4, '8px "Press Start 2P", monospace', '#7ab06a', 'right');
      else if (st === 'locked') text(UI.locked || 'LÅST', x + w - 8, y + 4, '8px "Press Start 2P", monospace', '#4a4658', 'right');
      else text(UI.play || 'SPIL ▶', x + w - 8, y + 4, '8px "Press Start 2P", monospace', '#f4d67c', 'right');
      buttons.push({ x, y, w, h, fn: (function (idx) { return function () { selectChapter(idx); }; })(i) });
    }
    // reset
    const ry = topY + CHAPTERS.length * rowH + 2;
    button(LOGW / 2 - 48, ry, 96, 13, resetArmed ? 'SIKKER? TRYK IGEN' : (UI.reset || 'NULSTIL SPIL'), resetArmed);
    buttons.push({ x: LOGW / 2 - 48, y: ry, w: 96, h: 13, fn: () => {
      if (!resetArmed) { resetArmed = true; showToast('TRYK IGEN FOR AT NULSTILLE', 2000); }
      else { localStorage.removeItem(SAVE_KEY); save = loadSave(); resetArmed = false; showToast('SPILLET ER NULSTILLET', 2000); }
    } });
    drawVignette(); drawToast();
  }

  function selectChapter(i) {
    if (chapterStatus(i) === 'locked') { showToast('FÆRDIGGØR DET FORRIGE KAPITEL FØRST', 2200); return; }
    const ch = CHAPTERS[i];
    mode = 'card';
    card = {
      title: 'KAPITEL ' + pad(ch.order), sub: ch.title,
      meta: ch.place.toUpperCase() + ' · ' + ch.date.toUpperCase(),
      lines: ch.intro || [],
      btn: UI.enter || 'TRÆD IND',
      onBtn: () => beginPlay(ch)
    };
  }

  // Ignore input for a moment after a card appears, so the key press or tap
  // that closed the previous dialog doesn't skip the epilogue/intro unseen.
  function cardReady() { return !!(card && card.onTap && card._shownAt !== undefined && T - card._shownAt > 0.35); }
  function drawCard() {
    if (card._shownAt === undefined) card._shownAt = T;
    ctx.fillStyle = '#0d0b14'; ctx.fillRect(0, 0, LOGW, LOGH);
    const pw = Math.min(LOGW - 16, 300), px = (LOGW - pw) / 2;
    if (!card._wrapped) {
      card._wrapped = [];
      for (const l of (card.lines || [])) {
        if (l === '——') { card._wrapped.push({ gap: true }); continue; }
        for (const wl of wrap(l, pw - 24, FONT_BODY)) card._wrapped.push({ t: wl });
      }
      card._page = 0;
    }
    const subLines = card.sub ? wrap(card.sub, pw - 24, FONT_HEAD) : [];
    const hasButtons = !!card.buttons;
    const headerH = 30 + subLines.length * 12 + (card.meta ? 14 : 0);
    const availH = LOGH - 12 - headerH - (hasButtons ? card.buttons.length * 19 + 12 : 30);
    const perPage = Math.max(4, Math.floor(availH / 15));
    const totalPages = hasButtons ? 1 : Math.max(1, Math.ceil(card._wrapped.length / perPage));
    if (card._page >= totalPages) card._page = totalPages - 1;
    const page = card._wrapped.slice(card._page * perPage, card._page * perPage + perPage);
    let ph = headerH + (hasButtons ? card.buttons.length * 19 + 14 : page.length * 15 + 28);
    ph = Math.min(ph + 2, LOGH - 10);
    const py = Math.max(8, Math.floor((LOGH - ph) / 2));
    panel(px, py, pw, Math.round(ph), '#14121e');
    text(card.title || '', LOGW / 2, py + 8, FONT_HEAD, '#c9a227', 'center');
    let yy = py + 22;
    for (const s of subLines) { text(s, LOGW / 2, yy, FONT_HEAD, '#f2ead4', 'center'); yy += 12; }
    if (card.meta) { text(card.meta, LOGW / 2, yy + 1, FONT_SMALL, '#9a92a8', 'center'); yy += 14; }
    yy += 4;
    for (const w of page) {
      if (w.gap) { yy += 6; continue; }
      text(w.t, px + 12, yy, FONT_BODY, '#e8e0d0'); yy += 15;
    }
    card.onTap = () => {
      if (card._page < totalPages - 1) { card._page++; return; }
      const f = card.onBtn; card = null; f && f();
    };
    if (hasButtons) {
      buttons = [];
      let byy = yy + 6;
      for (const b of card.buttons) {
        const bx2 = (LOGW - 150) / 2;
        button(bx2, byy, 150, 15, b.label, false);
        buttons.push({ x: bx2, y: byy, w: 150, h: 15, fn: b.fn });
        byy += 19;
      }
    } else {
      const last = card._page >= totalPages - 1;
      const bw = 120, bx = (LOGW - bw) / 2, by = py + ph - 22;
      if (Math.sin(T * 2.4) > -0.2 || last) button(bx, by, bw, 15, last ? (card.btn || UI.cont || 'VIDERE') : 'MERE ▼', true);
      if (!last) text((card._page + 1) + '/' + totalPages, LOGW / 2, py + ph + 1, FONT_SMALL, '#6a6478', 'center');
    }
    drawVignette();
  }

  /* ================= draw: play ================= */
  function drawPlay() {
    const wl = walkline();
    const horizon = Math.max(60, wl - 80);
    const V = { w: LOGW, h: LOGH, wl, horizon, cam: Math.round(game.cam), t: T, noise };
    (RM.painters[game.ch.room] || RM.painters.farm)(ctx, V);
    for (const pr of (game.ch.props || [])) {
      const paint = RM.props[pr.type];
      if (paint) paint(ctx, V, pr.x, pr.text);
    }

    // ---- spots markers + npcs + player ----
    // npcs
    for (const s of game.spots) {
      if (s.type !== 'npc') continue;
      const n = s.npc;
      const base = SPR.bases[n.base] || SPR.bases.man;
      const speaking = dlg && dlg.who === n.name;
      const frame = speaking ? 1 : (Math.sin(T * 2 + s.x) > 0.6 ? 1 : 0);
      const lk = n.look || {};
      const cols = { h: '#3a2c20', s: '#e0b090', e: '#1a1410', c: '#5a5a6a', C: '#44444e', a: '#8a3a30', b: '#3a3228', w: '#d8d0c0' };
      if (lk.hair) cols.h = lk.hair;
      if (lk.skin) cols.s = lk.skin;
      if (lk.cloth) cols.c = lk.cloth;
      cols.C = lk.clothDark || cols.C;
      if (lk.accent) cols.a = lk.accent;
      if (lk.boot) cols.b = lk.boot;
      drawSpriteMap(base.frames[frame], cols, frame, Math.round(s.x - game.cam - 6), wl - 20, false);
    }
    // player — sprite-sheet atlas first, compiled pixel maps as fallback
    const p = game.player;
    const IX = johannes.idx || { idle: 0, blink: 6, reach: 5, walk: SPR.johannes.walkFrames };
    let frame = IX.idle;
    if (T < p.reachUntil) frame = IX.reach;
    // one walk frame per WALK_STEP px travelled, so the feet don't slide
    else if (p.moving) frame = IX.walk[Math.floor(p.walkDist / WALK_STEP) % IX.walk.length];
    else frame = (Math.sin(T * 1.4) > 0.92) ? IX.blink : IX.idle;
    const px = Math.round(p.x - game.cam - 6), py = wl - 20, flip = p.face < 0;
    if (!drawAtlasFrame(frame, px, py, flip)) {
      drawSpriteMap(johannes.frames[frame], johannes.colors, frame, px, py, flip);
    }

    // interaction labels & markers
    hoverHot = null;
    if (!dlg && !pz && !journalOpen && !menuOpen) {
      for (const s of game.spots) {
        const sx = Math.round(s.x - game.cam);
        if (sx < -30 || sx > LOGW + 30) continue;
        const done = (s.type === 'spot' && spotDone(s));
        // marker
        if (!done) {
          const bob = Math.round(Math.sin(T * 3 + s.x) * 1.5);
          diamond(sx, wl - 34 + bob, 2, '#e8b84a');
        }
        const near = Math.abs(p.x - s.x) < 26;
        const hovered = pointer.active && Math.abs(pointer.x - sx) <= 16 && pointer.y > wl - 96 && pointer.y <= wl + 6;
        if (hovered) hoverHot = s;
        if (hovered || near) {
          const label = (hovered ? s.prompt : s.label).toUpperCase();
          setFont(FONT_SMALL);
          const lw = ui.measureText(label).width + 10;
          const lx = clamp(Math.round(sx - lw / 2), 4, LOGW - lw - 4);
          const ly = wl - 52;
          ctx.fillStyle = '#000'; ctx.fillRect(lx - 1, ly - 1, lw + 2, 12);
          ctx.fillStyle = hovered ? '#2a2410' : '#14121e'; ctx.fillRect(lx, ly, lw, 10);
          text(label, lx + lw / 2, ly + 1, FONT_SMALL, hovered ? '#f4d67c' : '#c8c0a8', 'center');
        }
      }
    }

    // ---- overlays ----
    if (pz) drawPuzzle();
    else if (journalOpen) drawJournal();
    else if (dlg) drawDialog();
    else if (menuOpen && card) { drawCard(); return; }

    // top bar
    ctx.fillStyle = 'rgba(5,4,10,0.55)';
    ctx.fillRect(0, 0, LOGW, 16);
    diamond(7, 4, 3, '#c9a227');
    let barTitle = 'KAP ' + pad(game.ch.order) + ' · ' + game.ch.place.toUpperCase();
    setFont(FONT_HEAD);
    if (ui.measureText(barTitle).width > LOGW - 104 - 18) barTitle = 'KAP ' + pad(game.ch.order);
    text(barTitle, 14, 4, FONT_HEAD, '#c9a227');
    button(LOGW - 104, 2, 62, 13, UI.journal || 'LOMMEBOG', false);
    buttons.push({ x: LOGW - 104, y: 2, w: 62, h: 13, fn: toggleJournal });
    button(LOGW - 36, 2, 32, 13, UI.menu || 'MENY', false);
    buttons.push({ x: LOGW - 36, y: 2, w: 32, h: 13, fn: toggleMenu });
    if (!pz && !journalOpen && !menuOpen) drawControls();
    drawToast();
    drawVignette();
    drawCursor();
  }

  function spotDone(s) {
    if (s.type !== 'spot') return false;
    const acts = s.hs.actions || [];
    const pzId = acts.find(a => a.puzzle);
    if (pzId && game.puzzleDone[pzId.puzzle]) return true;
    return false;
  }

  function drawDialog() {
    // Drawn at the top, under the top bar, so the speaker and Johannes stay
    // visible on the walkline below. Height adapts to the space above heads.
    const px = 8, pw = LOGW - 16, py = 20;
    const room = (walkline() - 26) - py;
    const maxPer = clamp(Math.floor((room - 25) / 15), 2, 4);
    if (dlg._w !== LOGW) {  // box height fits the longest line of this conversation
      dlg._w = LOGW;
      dlg._need = Math.max(1, ...dlg.lines.map(l => wrap(l || '', pw - 20, FONT_BODY).length));
    }
    const per = clamp(dlg._need, 2, maxPer);
    const ph = 17 + per * 15 + 8;
    panel(px, py, pw, ph, '#14121e');
    text(dlg.who.toUpperCase(), px + 8, py + 5, FONT_HEAD, '#c9a227');
    const all = wrap(dlg.lines[dlg.i] || '', pw - 20, FONT_BODY);
    dlg.pages = Math.max(1, Math.ceil(all.length / per));
    if (dlg.page > dlg.pages - 1) dlg.page = dlg.pages - 1;
    const pageLines = all.slice(dlg.page * per, dlg.page * per + per);
    dlg.pageLen = pageLines.reduce((n, l) => n + l.length, 0) + Math.max(0, pageLines.length - 1);
    let left = Math.floor(dlg.chars), yy = py + 17;
    for (const l of pageLines) {
      if (left <= 0) break;
      text(l.slice(0, left), px + 10, yy, FONT_BODY, '#f2ead4');
      left -= l.length + 1; yy += 15;
    }
    if (dlg.chars >= dlg.pageLen && Math.sin(T * 4) > 0) {
      text(dlg.page < dlg.pages - 1 ? '▼' : '▶', px + pw - 12, py + ph - 12, FONT_SMALL, '#f4d67c');
    }
    text((dlg.i + 1) + '/' + dlg.lines.length, px + pw - 8, py + 5, FONT_SMALL, '#6a6478', 'right');
  }

  /* ================= puzzles draw + tap ================= */
  function drawPuzzle() {
    const conf = pz.conf;
    const pw = LOGW - 14, px = 7;
    const py = 20, ph = Math.min(LOGH - py - 8, 560);
    panel(px, py, pw, ph, '#12101c');
    text(conf.title.toUpperCase(), LOGW / 2, py + 6, FONT_HEAD, '#f4d67c', 'center');
    buttons = [];
    if (conf.type === 'match') drawPzMatch(px, py, pw, ph);
    else if (conf.type === 'order') drawPzOrder(px, py, pw, ph);
    else if (conf.type === 'slot') drawPzSlot(px, py, pw, ph);
    else if (conf.type === 'route') drawPzRoute(px, py, pw, ph);
  }

  function pzFeedback(px, py, ph, color, wrapW, maxLines, y0) {
    if (!pz.feedback) return;
    const lines = wrap(pz.feedback, wrapW || ((LOGW - 14) - 24), FONT_SMALL).slice(0, maxLines || 2);
    let yy = (y0 !== undefined) ? y0 : py + ph - 26;
    for (const l of lines) { text(l, px + 12, yy, FONT_SMALL, color || '#c8c0a8'); yy += 11; }
  }

  function drawPzMatch(px, py, pw, ph) {
    const conf = pz.conf;
    const L = conf.left, R = conf.right;
    const colW = (pw - 36) / 2;
    const rowH = Math.min(30, Math.floor((ph - 66) / Math.max(L.length, R.length)));
    const topY = py + 20;
    // left column
    for (let i = 0; i < L.length; i++) {
      const item = L[i], y = topY + i * (rowH + 6);
      const sel = pz.sel === item.id;
      const done = pz.matched[item.id];
      drawPzChip(px + 12, y, colW, rowH, item.label, done ? '#2e4a2e' : sel ? '#3a2e10' : '#1c1828', done ? '#7ab06a' : sel ? '#f4d67c' : '#4a4460');
      buttons.push({ x: px + 12, y, w: colW, h: rowH, fn: (function (id) { return function () { pz.sel = id; }; })(item.id) });
    }
    // right column
    const rx = px + pw - colW - 12;
    for (let i = 0; i < R.length; i++) {
      const item = R[i], y = topY + i * (rowH + 6);
      const matchedBy = Object.keys(pz.matched).find(k => pz.matched[k] === item.id);
      const done = !!matchedBy;
      drawPzChip(rx, y, colW, rowH, item.label, done ? '#2e4a2e' : '#1c1828', done ? '#7ab06a' : '#4a4460');
      buttons.push({ x: rx, y, w: colW, h: rowH, fn: (function (item) { return function () {
        if (!pz.sel) { pz.feedback = 'Vælg først et navn fra venstre side.'; return; }
        if (pz.matched[pz.sel]) { pz.feedback = 'Det navn er allerede knyttet til et sted.'; return; }
        if (item.id === pz.sel) { pz.feedback = 'De to felter skal matche indhold — ikke bare klik.'; return; }
        const pair = conf.solution.find(p => p[0] === pz.sel);
        if (pair && pair[1] === item.id) {
          pz.matched[pz.sel] = item.id; pz.sel = null; pz.feedback = '';
          if (Object.keys(pz.matched).length === conf.solution.length) puzzleSolved();
        } else {
          pz.feedback = conf.wrongFeedback || 'Passer ikke helt. Læs teksten igen — og prøv omvendt.';
        }
      }; })(item) });
    }
    // connectors
    for (const [lid, rid] of Object.entries(pz.matched)) {
      const li = L.findIndex(x => x.id === lid), ri = R.findIndex(x => x.id === rid);
      const x1 = px + 12 + colW, x2 = rx, y1 = topY + li * (rowH + 6) + rowH / 2, y2 = topY + ri * (rowH + 6) + rowH / 2;
      ctx.strokeStyle = '#7ab06a'; ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo((x1 + x2) / 2, y1); ctx.lineTo((x1 + x2) / 2, y2); ctx.lineTo(x2, y2); ctx.stroke();
    }
    pzFeedback(px, py, ph);
  }
  function drawPzChip(x, y, w, h, label, bg, border, color) {
    ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = border; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
    const LH = 9, maxLines = Math.max(1, Math.floor((h - 2) / LH));
    const all = wrap(label, w - 8, FONT_SMALL);
    const lines = all.slice(0, maxLines);
    if (all.length > maxLines) lines[maxLines - 1] = lines[maxLines - 1].replace(/.$/, '…');
    let yy = y + Math.floor((h - lines.length * LH) / 2) - 1;
    for (const l of lines) { text(l, x + w / 2, yy, FONT_SMALL, color || '#e8e0d0', 'center'); yy += LH; }
  }

  function drawPzOrder(px, py, pw, ph) {
    // Two columns: numbered answer slots on the left, the cards on the right.
    // Cards keep their place (placed ones are dimmed) so nothing jumps around.
    const conf = pz.conf;
    const round = conf.rounds[pz.round];
    const n = round.solution.length;
    text('OMGANG ' + (pz.round + 1) + '/' + conf.rounds.length, px + pw - 10, py + 8, FONT_SMALL, '#6a6478', 'right');
    const prompt = wrap(round.prompt.toUpperCase(), pw - 24, FONT_SMALL).slice(0, 2);
    let yy = py + 19;
    for (const l of prompt) { text(l, LOGW / 2, yy, FONT_SMALL, '#c8c0a8', 'center'); yy += 10; }
    const top = yy + 4, bottom = py + ph - 26;
    const gap = 3;
    const rows = Math.max(n, round.cards.length);
    const rowH = clamp(Math.floor((bottom - top - (rows - 1) * gap) / rows), 12, 30);
    const colW = Math.floor((pw - 24 - 8) / 2);
    const lx = px + 12, rx = px + pw - 12 - colW;
    for (let i = 0; i < n; i++) {
      const y = top + i * (rowH + gap);
      const filled = pz.slots[i];
      drawPzChip(lx, y, colW, rowH, (i + 1) + '. ' + (filled ? filled.label : '…'),
        filled ? '#231e34' : '#100e18', filled ? '#f4d67c' : '#2e2a3c', filled ? '#e8e0d0' : '#6a6478');
      if (filled) buttons.push({ x: lx, y, w: colW, h: rowH, fn: (function (i) { return function () { pz.slots[i] = null; pz.feedback = ''; }; })(i) });
    }
    round.cards.forEach((c, i) => {
      const y = top + i * (rowH + gap);
      const used = pz.slots.includes(c);
      drawPzChip(rx, y, colW, rowH, c.label, used ? '#0e0c16' : '#231e34', used ? '#2e2a3c' : '#5a5470', used ? '#4a4658' : '#e8e0d0');
      if (!used) buttons.push({ x: rx, y, w: colW, h: rowH, fn: (function (c) { return function () {
        const empty = pz.slots.findIndex(s => !s);
        if (empty >= 0) { pz.slots[empty] = c; pz.feedback = ''; }
      }; })(c) });
    });
    const bw = 66, bx = px + pw - 12 - bw, by = py + ph - 20;
    buttons.push({ x: bx, y: by, w: bw, h: 14, fn: () => {
      if (pz.slots.length !== n || pz.slots.some(s => !s)) { pz.feedback = 'Placér alle kortene først — tryk på et kort for at lægge det i næste tomme felt.'; return; }
      const ok = pz.slots.every((s, i) => s.id === round.solution[i]);
      if (ok) {
        pz.solvedRounds[pz.round] = true;
        if (pz.round < conf.rounds.length - 1) {
          pz.round++; pz.feedback = '';
          pz.slots = conf.rounds[pz.round].solution.map(() => null);
        } else puzzleSolved();
      } else {
        pz.feedback = round.wrongFeedback || 'Rækkefølgen passer ikke. Kig på datoerne igen.';
      }
    } });
    button(bx, by, bw, 14, 'TJEK', true);
    if (!pz.feedback && pz.slots.every(s => !s)) pz.feedback = 'Tryk på kortene i rækkefølge. Tryk på et felt til venstre for at fjerne det.';
    pzFeedback(px, py, ph, '#c8c0a8', pw - bw - 36, 2, py + ph - 23);
  }

  function drawPzSlot(px, py, pw, ph) {
    // The facsimile (conf.brief) is shown as a paper card; the template flows
    // as words and tappable fields that wrap together like a sentence.
    const conf = pz.conf;
    const maxX = px + pw - 12, x0 = px + 12;
    let yy = py + 20;
    if (conf.brief) {
      const bl = wrap(conf.brief, pw - 36, FONT_SMALL).slice(0, 4);
      const bh = bl.length * 10 + 6;
      ctx.fillStyle = '#000'; ctx.fillRect(x0 - 1, yy - 1, pw - 22, bh + 2);
      ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x0, yy, pw - 24, bh);
      ctx.fillStyle = '#c8b890'; ctx.fillRect(x0, yy + bh - 1, pw - 24, 1);
      let by0 = yy + 3;
      for (const l of bl) { text(l, x0 + 6, by0, FONT_SMALL, '#3a2c1c'); by0 += 10; }
      yy += bh + 6;
    }
    buttons = [];
    const LH = 17;
    let x = x0;
    const parts = String(conf.template).split(/(\{\d\})/);
    setFont(FONT_BODY);
    const spaceW = ui.measureText(' ').width;
    for (const part of parts) {
      const m = part.match(/^\{(\d)\}$/);
      if (m) {
        const idx = +m[1], slot = pz.slots[idx];
        const label = slot.opts[slot.i];
        setFont(FONT_BODY);
        const w = Math.min(maxX - x0, Math.max(36, Math.ceil(ui.measureText(label).width) + 12));
        if (x > x0 && x + w > maxX) { x = x0; yy += LH; }
        ctx.fillStyle = '#000'; ctx.fillRect(x - 1, yy - 1, w + 2, 17);
        ctx.fillStyle = '#231e34'; ctx.fillRect(x, yy, w, 15);
        ctx.fillStyle = '#f4d67c'; ctx.fillRect(x, yy + 14, w, 1);
        text(label, x + w / 2, yy, FONT_BODY, '#f4d67c', 'center');
        buttons.push({ x, y: yy - 1, w, h: 17, fn: () => {
          const s2 = pz.slots[idx];
          s2.i = (s2.i + 1) % s2.opts.length;
          pz.feedback = '';
        } });
        x += w + spaceW;
      } else if (part.trim()) {
        for (const word of part.trim().split(/\s+/)) {
          setFont(FONT_BODY);
          const w = ui.measureText(word).width;
          if (x > x0 && x + w > maxX) { x = x0; yy += LH; }
          text(word, x, yy, FONT_BODY, '#e8e0d0');
          x += w + spaceW;
        }
      }
    }
    yy += LH + 2;
    text('Tryk på de gule felter for at skifte, til de passer med kortet.', x0, yy, FONT_SMALL, '#8a8298');
    const bw = 66, bx = px + pw - 12 - bw, by = py + ph - 20;
    buttons.push({ x: bx, y: by, w: bw, h: 14, fn: () => {
      const ok = pz.slots.every((s, i) => s.opts[s.i] === conf.blanks[i].correct);
      if (ok) puzzleSolved();
      else pz.feedback = conf.wrongFeedback || 'Næsten — slå facitlisten efter i indførslen igen.';
    } });
    button(bx, by, bw, 14, 'TJEK', true);
    pzFeedback(px, py, ph, '#c8b090', pw - bw - 36, 2, py + ph - 23);
  }

  function drawPzRoute(px, py, pw, ph) {
    const conf = pz.conf;
    const step = conf.steps[pz.step];
    text('TRIN ' + (pz.step + 1) + '/' + conf.steps.length, px + pw - 10, py + 8, FONT_SMALL, '#6a6478', 'right');
    const lines = wrap(step.prompt, pw - 24, FONT_BODY).slice(0, 2);
    let yy = py + 20;
    for (const l of lines) { text(l, px + 12, yy, FONT_BODY, '#e8e0d0'); yy += 13; }
    yy += 4;
    // one-line options get short chips, so the outcome text below has room
    setFont(FONT_SMALL);
    const oneLine = step.options.every(o => ui.measureText(o.label).width <= pw - 32);
    const ch = oneLine ? 16 : 20;
    for (const opt of step.options) {
      const chosen = pz.chosen;
      const bg = chosen === opt.id ? (opt.correct ? '#2e4a2e' : '#4a2418') : '#1c1828';
      drawPzChip(px + 12, yy, pw - 24, ch, opt.label, bg, chosen === opt.id ? (opt.correct ? '#7ab06a' : '#c96a4a') : '#4a4460');
      const captured = opt;
      buttons.push({ x: px + 12, y: yy, w: pw - 24, h: ch, fn: () => {
        pz.chosen = captured.id;
        if (captured.correct) {
          pz.feedback = captured.outcome || '';
          pz.pendingAdvance = true;
        } else {
          pz.feedback = captured.outcome || 'Tomt. Arkivet svarede ikke.';
          pz.pendingAdvance = false;
        }
      } });
      yy += ch + 3;
    }
    const y0 = yy + 2, maxLines = Math.max(2, Math.floor((py + ph - 4 - y0) / 11));
    if (pz.pendingAdvance) {
      const bw = 66, bx = px + pw - 12 - bw, by = py + ph - 20;
      buttons.push({ x: bx, y: by, w: bw, h: 14, fn: () => {
        pz.pendingAdvance = false; pz.chosen = null;
        if (pz.step < conf.steps.length - 1) { pz.step++; pz.feedback = ''; }
        else puzzleSolved();
      } });
      button(bx, by, bw, 14, 'VIDERE', true);
      pzFeedback(px, py, ph, '#8ab08a', pw - bw - 36, maxLines, y0);
    } else {
      pzFeedback(px, py, ph, '#c8b090', pw - 24, maxLines, y0);
    }
  }

  /* ================= journal draw ================= */
  function drawJournal() {
    const pw = LOGW - 20, px = 10, py = 20, ph = Math.min(LOGH - py - 8, 560);
    panel(px, py, pw, ph, '#14121e');
    text(UI.journalTitle || 'LOMMEBOGEN', LOGW / 2, py + 6, FONT_HEAD, '#f4d67c', 'center');
    buttons = [];
    const tabY = py + 18;
    const t1 = button(px + 8, tabY, 90, 12, UI.itemsTab || 'GENSTANDE (' + save.items.length + ')', journalTab === 0);
    buttons.push({ x: px + 8, y: tabY, w: 90, h: 12, fn: () => { journalTab = 0; } });
    const t2 = button(px + 102, tabY, 70, 12, UI.notesTab || 'NOTER (' + save.notes.length + ')', journalTab === 1);
    buttons.push({ x: px + 102, y: tabY, w: 70, h: 12, fn: () => { journalTab = 1; } });
    const closeB = button(px + pw - 42, tabY, 34, 12, UI.close || 'LUK', false);
    buttons.push({ x: px + pw - 42, y: tabY, w: 34, h: 12, fn: () => { journalOpen = false; } });
    let yy = tabY + 18;
    const list = journalTab === 0 ? save.items.map(i => i.name) : save.notes;
    if (!list.length) text(journalTab === 0 ? (UI.noItems || 'Ingen genstande endnu.') : (UI.noNotes || 'Ingen noter endnu.'), px + 12, yy + 4, FONT_BODY, '#6a6478');
    const maxRows = Math.floor((py + ph - yy - 8) / 12);
    const rows = list.slice(-maxRows);
    for (const item of rows) {
      const lines = wrap('• ' + item, pw - 24, FONT_SMALL).slice(0, 2);
      for (const l of lines) { text(l, px + 10, yy, FONT_SMALL, '#c8c0a8'); yy += 11; }
      yy += 2;
    }
  }

  /* ================= main loop ================= */
  function draw() {
    buttons = [];
    ui.clearRect(0, 0, LOGW, LOGH);
    if (mode === 'boot') drawBoot();
    else if (mode === 'title') drawTitle();
    else if (mode === 'select') drawSelect();
    else if (mode === 'card' || mode === 'epilogue') drawCard();
    else if (mode === 'play') drawPlay();
    else if (mode === 'ending') drawCard();
    else drawBoot();
  }
  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  /* ================= boot ================= */
  // Minimal debug/test hook (used by automated click-through tests; safe in production).
  window.SPOR_DEBUG = {
    mode: () => mode,
    dialogIndex: () => (dlg ? dlg.i : null),
    puzzle: () => (pz ? { id: pz.id, sel: pz.sel, matched: Object.keys(pz.matched || {}), round: pz.round, step: pz.step, slots: (pz.slots || []).length } : null),
    save: () => save,
    buttonCount: () => buttons.length,
    player: () => (game ? { x: Math.round(game.player.x), cam: Math.round(game.cam) } : null),
    enter: (i) => { if (CHAPTERS[i]) beginPlay(CHAPTERS[i]); },
    warp: (x) => { if (game) { game.player.x = clamp(x, 24, game.ww - 24); game.player.tx = game.player.x; } },
    atlas: () => ({ ready: AT.ready, n: AT.n, fw: AT.fw, fh: AT.fh }),
    view: () => ({ w: LOGW, h: LOGH, scale: SCALE, wl: walkline(), touch: TOUCH }),
    spots: () => (game ? game.spots.map(s => ({ id: s.id, type: s.type, x: s.x })) : []),
    buttons: () => buttons.map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h })),
    dialog: () => (dlg ? { who: dlg.who, i: dlg.i, n: dlg.lines.length } : null),
    toast: () => (toast && T <= toastUntil ? toast : '')
  };

  async function boot() {
    resize();
    try {
      await Promise.race([
        Promise.all([document.fonts.load('14px VT323'), document.fonts.load('8px "Press Start 2P"'), document.fonts.load('10px VT323')]),
        new Promise(r => setTimeout(r, 2200))
      ]);
    } catch (e) {}
    mode = 'title';
    requestAnimationFrame(frame);
  }
  boot();
})();
