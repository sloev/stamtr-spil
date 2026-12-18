/* SPOR engine — fullscreen pixel-art adventure.
   A zoomed world canvas for the scene, a pixel UI canvas and a hi-res text
   canvas, all integer-scaled to cover the screen. Controlled only by the
   on-screen buttons (or keyboard). No DOM UI. */
(function () {
  'use strict';
  const UI = window.SPOR_UI || {};
  // All interface text lives in docs/chapters/ui.json (-> SPOR_UI); {name} placeholders are filled in here.
  const tr = (k, v) => String(k in UI ? UI[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && n in v ? v[n] : m));
  const CHAPTERS = (window.SPOR_CHAPTERS || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  const SPR = window.SPOR_SPRITES, RM = window.SPOR_ROOMS;

  /* ================= canvas & scaling ================= */
  /* Three stacked canvases in one stage:
       #world  the scene, at its own larger integer zoom (WS device px per world px)
       #game   pixel-art UI — panels, buttons, control bar — at SCALE
       #ui     hi-res text layer at device resolution
     On touch devices the stage is locked to the orientation the player chose;
     where the OS cannot lock it, the stage itself is rotated 90°. */
  const canvas = document.getElementById('game');
  const gctx = canvas.getContext('2d');
  let ctx = gctx;            // current pixel target; the world canvas while the scene is drawn
  const stage = document.getElementById('stage') || document.body;
  function layer(id) {
    let c = document.getElementById(id);
    if (!c) { c = document.createElement('canvas'); c.id = id; }
    return c;
  }
  const worldCv = layer('world'), uiCv = layer('ui');
  stage.insertBefore(worldCv, canvas);
  stage.appendChild(uiCv);
  const wctx = worldCv.getContext('2d', { willReadFrequently: true });
  const ui = uiCv.getContext('2d');
  const safeProbe = document.createElement('div');
  safeProbe.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;' +
    'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  document.body.appendChild(safeProbe);
  let SCALE = 1, LOGW = 320, LOGH = 180, CSS_S = 1;
  let WS = 1, WW = 320, WH = 150, PORTRAIT = false;   // world zoom and world view size (world px)
  let CTRL = 30, SAFE = { l: 0, r: 0, b: 0 };          // control bar height (UI px) incl. safe area
  let ROT = false, OFF_X = 0, OFF_Y = 0;
  function place(cv, w, h) {
    cv.style.position = 'absolute';
    cv.style.left = OFF_X + 'px'; cv.style.top = OFF_Y + 'px';
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
  }
  function resize() {
    const DPR = Math.min(window.devicePixelRatio || 1, 3);
    const iw = window.innerWidth, ih = window.innerHeight;
    const want = TOUCH ? settings.orient : null;
    ROT = !!want && (want === 'landscape') !== (iw >= ih);
    const sw = ROT ? ih : iw, sh = ROT ? iw : ih;
    stage.style.width = sw + 'px'; stage.style.height = sh + 'px';
    stage.style.transform = ROT ? 'translate(' + iw + 'px,0) rotate(90deg)' : '';
    const ps = getComputedStyle(safeProbe), inset = (k) => parseFloat(ps[k]) || 0;
    // Rotated clockwise, the stage's left edge is the screen's top and its bottom the screen's left.
    const ins = ROT ? { l: inset('paddingTop'), r: inset('paddingBottom'), b: inset('paddingLeft') }
      : { l: inset('paddingLeft'), r: inset('paddingRight'), b: inset('paddingBottom') };
    const vwD = Math.max(240, Math.round(sw * DPR));
    const vhD = Math.max(180, Math.round(sh * DPR));
    PORTRAIT = vhD > vwD;
    SCALE = Math.max(1, Math.min(Math.floor(vwD / (PORTRAIT ? 240 : 320)), Math.floor(vhD / 180)));
    LOGW = Math.max(240, Math.floor(vwD / SCALE));
    LOGH = Math.max(180, Math.floor(vhD / SCALE));
    CSS_S = SCALE / DPR;
    SAFE = { l: Math.ceil(ins.l / CSS_S), r: Math.ceil(ins.r / CSS_S), b: Math.ceil(ins.b / CSS_S) };
    CTRL = 30 + SAFE.b;
    // The scene is zoomed in past the UI scale so characters read clearly:
    // landscape keeps >= 116 world px above the control bar (ground 12 px up,
    // so a farmhouse with its chimney, ~102 px tall, still fits under the top
    // bar); portrait aims at ~190 px of width; never narrower than 200 / 180 px.
    const playDev = (LOGH - CTRL) * SCALE;
    // Inside a cutaway house, landscape zooms out to >= 134 px so the whole
    // house (chimney tops up to 119 px above the floor, floor and
    // foundation 15 px below) fits.
    const cut = game && game.sc && INTERIORS[game.sc.room];
    WS = Math.max(SCALE, PORTRAIT ? Math.floor(vwD / 190) : Math.floor(playDev / (cut ? 134 : 116)));
    while (WS > SCALE && vwD / WS < (PORTRAIT ? 180 : 200)) WS--;
    WW = Math.ceil(LOGW * SCALE / WS);
    WH = Math.ceil(playDev / WS);
    OFF_X = Math.max(0, Math.floor((sw - LOGW * CSS_S) / 2));
    OFF_Y = Math.max(0, Math.floor((sh - LOGH * CSS_S) / 2));
    canvas.width = LOGW; canvas.height = LOGH;
    worldCv.width = WW; worldCv.height = WH;
    uiCv.width = LOGW * SCALE; uiCv.height = LOGH * SCALE;
    place(canvas, LOGW * CSS_S, LOGH * CSS_S);
    place(uiCv, LOGW * CSS_S, LOGH * CSS_S);
    place(worldCv, WW * WS / DPR, WH * WS / DPR);
    ui.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ui.textBaseline = 'top';
    gctx.imageSmoothingEnabled = false; wctx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 150));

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
    if (font.indexOf('Press Start') >= 0 && /[Åå]/.test(str)) ringA(String(str), x, y, font, align);
  }
  // Press Start 2P has no ring on Å, so draw one above each Å by hand.
  function ringA(str, x, y, font) {
    const align = arguments[4] || 'left';
    const u = (parseFloat(font) || 8) / 8, full = ui.measureText(str).width;
    const x0 = Math.round(x) - (align === 'center' ? full / 2 : align === 'right' ? full : 0);
    const y0 = Math.round(y);
    for (let i = 0; i < str.length; i++) {
      if (str[i] !== 'Å' && str[i] !== 'å') continue;
      const px = x0 + ui.measureText(str.slice(0, i)).width;
      ui.fillRect(px + 3 * u, y0 - 3 * u, 2 * u, u);
      ui.fillRect(px + 2 * u, y0 - 2 * u, u, u); ui.fillRect(px + 5 * u, y0 - 2 * u, u, u);
      ui.fillRect(px + 3 * u, y0 - u, 2 * u, u);
    }
  }
  // Pixel-art frames: a black outline with notched corners, a gold rule
  // with a darker inner rule, small brass rivets in the corners and a
  // lit top edge. The text area inside is left untouched for readability.
  function panel(x, y, w, h, bg, border) {
    const b = border || '#c9a227', dark = border && border !== '#c9a227' ? '#1a1724' : '#6e5a1c';
    ctx.fillStyle = '#000000';
    ctx.fillRect(x - 1, y - 2, w + 2, h + 4); ctx.fillRect(x - 2, y - 1, w + 4, h + 2);
    ctx.fillStyle = bg || '#14121e'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = b;
    ctx.fillRect(x + 1, y, w - 2, 1); ctx.fillRect(x + 1, y + h - 1, w - 2, 1);
    ctx.fillRect(x, y + 1, 1, h - 2); ctx.fillRect(x + w - 1, y + 1, 1, h - 2);
    ctx.fillStyle = dark;   // inner rule, and the shaded bottom/right of the gold
    ctx.fillRect(x + 1, y + h - 2, w - 2, 1); ctx.fillRect(x + w - 2, y + 1, 1, h - 2);
    ctx.fillStyle = '#3a3648'; ctx.fillRect(x + 2, y + 1, w - 4, 1);
    if (w > 24 && h > 14) {   // corner rivets
      ctx.fillStyle = b;
      for (const [cx, cy] of [[x + 3, y + 3], [x + w - 4, y + 3], [x + 3, y + h - 4], [x + w - 4, y + h - 4]]) ctx.fillRect(cx, cy, 1, 1);
    }
  }
  function button(x, y, w, h, label, active) {
    ctx.fillStyle = '#000'; ctx.fillRect(x, y - 1, w, h + 3); ctx.fillRect(x - 1, y, w + 2, h + 1);
    ctx.fillStyle = active ? '#c9a227' : '#1e1a2e'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = active ? '#f4d67c' : '#3a3450';
    ctx.fillRect(x + 1, y, w - 2, 1); ctx.fillRect(x, y + 1, 1, h - 2);   // lit top and left
    ctx.fillStyle = active ? '#8a6a14' : '#2a2640';
    ctx.fillRect(x + 1, y + h - 1, w - 2, 1); ctx.fillRect(x + w - 1, y + 1, 1, h - 2);   // shaded bottom and right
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
    try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 2) { s.met = s.met || {}; s.collectibles = s.collectibles || {}; return s; } } catch (e) {}
    return { v: 2, done: {}, items: [], notes: [], shownEpilogue: [], met: {}, collectibles: {} };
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
  // Draw a figure, then draw it again on a scratch canvas to learn its
  // outline: its edge is made to stand apart from the background, and the
  // scene's light catches one side of it (rooms.js).
  const figCv = document.createElement('canvas'); figCv.width = 64; figCv.height = 64;
  const fctx = figCv.getContext('2d', { willReadFrequently: true });
  function drawLit(V, x, y, w, h, draw) {
    x = Math.round(x); y = Math.round(y);
    draw(x, y);
    if (!RM.separateFigure) return;
    const keep = ctx, M = 3;
    ctx = fctx; fctx.clearRect(0, 0, 64, 64);
    draw(M, M);
    ctx = keep;
    const W = Math.min(64, w + M * 2), H = Math.min(64, h + M * 2), mask = fctx.getImageData(0, 0, W, H).data;
    RM.separateFigure(ctx, V, x - M, y - M, W, H, mask);   // keep every figure readable against its background
    if (RM.lightOf(V)) RM.litFigure(ctx, V, x - M, y - M, W, H, mask);
  }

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
  let pointer = { x: -99, y: -99, active: false };
  let menuOpen = false, journalOpen = false, journalTab = 0, resetArmed = false;
  const SET_KEY = 'spor-settings';   // device settings (orientation), kept apart from the save game
  let settings = (function () { try { return JSON.parse(localStorage.getItem(SET_KEY)) || {}; } catch (e) { return {}; } })();
  function saveSettings() { try { localStorage.setItem(SET_KEY, JSON.stringify(settings)); } catch (e) {} }
  const holds = {};   // pointerId -> 'L' | 'R' while a walk button is held down
  function held(d) { for (const k in holds) if (holds[k] === d) return true; return false; }
  let TOUCH = (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);
  let NOFS = false;  // ?nofs: never request fullscreen (automated tests)
  try { const q = new URLSearchParams(location.search); if (q.has('touch')) TOUCH = true; NOFS = q.has('nofs'); } catch (e) {}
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
      ch, scene: 'main', sc: ch, ww: ch.worldWidth || 640,
      player: { x: 48, tx: 48, face: 1, moving: false, reachUntil: 0, walkDist: 0, y: 0, lvl: 'ground' },
      cam: 0, puzzleDone: {}, seen: {}, acting: false, fade: null, spots: [], critters: [],
      inv: [], flags: {}, heard: {}, chat: {}, climb: null, fx: [], goal: '', goalPending: '',
      // WP-6 diegetic clock & weather (set only by story actions, never a timer)
      // and WP-7 hint bookkeeping (idle time, scene transitions, fired hints).
      worn: [], tod: (ch.clock && ch.clock.start) || null, weather: (ch.weather && ch.weather.start) || null,
      uses: {},
      stuck: { idle: 0, trans: 0, fired: {} }
    };
    enterScene('main', 48);
    mode = 'play'; menuOpen = false; journalOpen = false;
    game.goal = objectiveText();
    showToast(tr('goalToast', { goal: ch.objective || game.goal || tr('defaultObjective') }), 3400);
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
      title: tr('chapterDone', { n: pad(ch.order) }),
      sub: ch.title,
      lines: (ch.epilogue || []).concat(isLast ? ['——', tr('finalText')] : []),
      btn: tr('toStories'),
      onBtn: () => { mode = 'select'; card = null; game = null; }
    };
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ================= actions ================= */
  // Actions run in order: say, puzzle, note, goto (last), noise (last — an
  // overheard reaction), and the adventure verbs give/take (carried objects),
  // flag (story state), climb (to a level of the scene, e.g. a hay loft),
  // fx (a short world effect), wear/unwear (work clothes, coats),
  // hand_over (an object given away FOR GOOD — the journal keeps the fact),
  // and set_tod / set_weather (the diegetic clock and the sky).
  function runActions(list, i) {
    i = i || 0;
    if (!list || i >= list.length) { game.acting = false; checkGoal(); return; }
    const a = list[i], next = () => runActions(list, i + 1);
    if (a.say) { say(a.say.who, a.say.lines || [a.say.text], next); }
    else if (a.puzzle) { openPuzzle(a.puzzle, next); }
    else if (a.note) { if (!save.notes.includes(a.note)) { save.notes.push(a.note); persist(); } resetStuck(); next(); }
    else if (a.goto) { game.acting = false; gotoScene(a.goto, a.x); }
    else if (a.give) { give(a.give); resetStuck(); next(); }
    else if (a.take) { game.inv = game.inv.filter(id => id !== a.take); resetStuck(); next(); }
    else if (a.flag) { game.flags[a.flag] = true; resetStuck(); next(); }
    else if (a.climb) { if (a.x != null) game.player.x = game.player.tx = a.x; climbTo(a.climb, next); }
    else if (a.fx) { startFx(a); next(); }
    else if (a.wear) { if (game.worn.indexOf(a.wear) < 0) game.worn.push(a.wear); showToast(tr('wearToast', { item: itemDef(a.wear).name }), 2000); resetStuck(); next(); }
    else if (a.unwear) { game.worn = game.worn.filter(x => x !== a.unwear); next(); }
    else if (a.hand_over) {
      const ho = a.hand_over;
      game.inv = game.inv.filter(x => x !== ho.item);
      if (ho.flag) game.flags[ho.flag] = true;
      if (ho.note && !save.notes.includes(ho.note)) { save.notes.push(ho.note); persist(); }
      showToast(tr('handOverToast', { item: itemDef(ho.item).name }), 2200);
      resetStuck(); next();
    }
    else if (a.set_tod) { game.tod = a.set_tod; next(); }
    else if (a.set_weather) { game.weather = a.set_weather; next(); }
    else if (a.use_up) {
      // an item that wears out: uses ticks down each time the world spends
      // it, consumed_on_use empties it at once — the pocket never carries
      // dead weight (§47)
      const id = typeof a.use_up === 'string' ? a.use_up : a.use_up.item;
      if (has(id)) {
        const d = itemDef(id);
        if (d.consumed_on_use) {
          game.inv = game.inv.filter(x => x !== id);
          showToast(tr('spentToast', { item: d.name }), 2200);
        } else {
          const left = (game.uses[id] != null ? game.uses[id] : (d.uses || 1)) - 1;
          game.uses[id] = left;
          if (left <= 0) {
            game.inv = game.inv.filter(x => x !== id);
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
      game.noise = { id: spec.id, x: spec.at != null ? spec.at : game.player.x, t: T };
      resetStuck();
      const spot = game.spots.find(s => s.type === 'npc' && s.npc.hear && s.npc.hear.on_noise === spec.id && !game.heard[s.id + '#noise']);
      if (spot) {
        game.heard[spot.id + '#noise'] = true;
        const h = spot.npc.hear;
        say(h.who || spot.npc.name, h.lines || ['…'], () => runActions((h.actions || []).slice(), 0));
        return;
      }
      next();
    }
    else next();
  }
  // Progress resets the hint clock (WP-7): any flag, object or note counts.
  function resetStuck() { if (game && game.stuck) { game.stuck.idle = 0; game.stuck.trans = 0; game.stuck.fired = {}; } }

  /* ================= carried objects & story state ================= */
  // The brass button is always in Johannes' pocket, in every chapter; other
  // objects are picked up and used within a chapter (ch.items describes them).
  const KNAP = { name: tr('buttonName'), desc: [tr('buttonDesc')] };
  function itemDef(id) { return id === 'knap' ? KNAP : ((game.ch.items || {})[id] || { name: id, desc: [id] }); }
  function has(id) { return id === 'knap' || game.inv.includes(id); }
  function give(id) {
    if (game.inv.includes(id)) return;
    game.inv.push(id);
    showToast(tr('pocketToast', { item: itemDef(id).name.toUpperCase() }), 2200);
  }
  // A condition: every key given must hold. has/lacks (objects), flag/noflag,
  // solved/unsolved (puzzles), met (an NPC whose first talk is heard),
  // worn/not_worn (clothes actually worn), tod/weather (the diegetic clock
  // and sky), scene/not_scene (current sub-scene), empty_hands (pocket empty),
  // and present/absent/witness — NPCs near the spot being examined (§69, §70).
  function cond(c, spot) {
    if (!c) return true;
    const L = v => (v == null ? [] : [].concat(v));
    if (c.present != null || c.absent != null || c.witness != null) {
      const cx = spot ? spot.x : game.player.x;
      const near = id => game.spots.some(s => s.type === 'npc' && s.id === id && Math.abs(s.x - cx) < 64);
      const crowd = game.spots.filter(s => s.type === 'npc' && Math.abs(s.x - cx) < 80).length;
      if (!L(c.present).every(near)) return false;
      if (L(c.absent).some(near)) return false;
      if (c.witness != null && crowd < c.witness) return false;
    }
    return L(c.has).every(has) && L(c.lacks).every(i => !has(i)) &&
      L(c.flag).every(f => game.flags[f]) && L(c.noflag).every(f => !game.flags[f]) &&
      L(c.solved).every(k => game.puzzleDone[k]) && L(c.unsolved).every(k => !game.puzzleDone[k]) &&
      L(c.met).every(n => game.heard[n]) &&
      L(c.worn).every(w => game.worn.indexOf(w) >= 0) && L(c.not_worn).every(w => game.worn.indexOf(w) < 0) &&
      L(c.tod).every(t => game.tod === t) && L(c.weather).every(w => game.weather === w) &&
      L(c.scene).every(sc => game.scene === sc) && L(c.not_scene).every(sc => game.scene !== sc) &&
      (c.empty_hands ? game.inv.length === 0 : true);
  }
  // A hotspot's active state: its first "when" entry whose "if" holds, else itself.
  function spotState(s) {
    const W = s.hs && s.hs.when;
    if (W) for (let i = 0; i < W.length; i++) if (cond(W[i].if, s)) return { i, st: W[i] };
    return { i: -1, st: s.hs || {} };
  }
  function spotPrompt(s) {
    if (s.type !== 'spot') return s.prompt || s.label;
    const st = spotState(s).st;
    return st.prompt || s.prompt || s.label;
  }
  function levelDy(lvl) {
    if (!lvl || lvl === 'ground') return 0;
    const L = (game.sc.levels || {})[lvl];
    return L ? L.dy : 0;
  }
  function spotShown(s) {
    if (s.type === 'spot' && s.hs.show && !cond(s.hs.show, s)) return false;
    return (s.level || 'ground') === game.player.lvl;
  }
  function pendingReact(npc, spot) {
    const R = npc.react || [];
    for (let i = 0; i < R.length; i++) if ((R[i].repeat || !game.heard[npc.id + '#' + i]) && cond(R[i].if, spot)) return i;
    return -1;
  }
  // Johannes climbs the ladder he is standing at, to a level of the scene
  // ({"levels": {"loft": {"dy": -52, "min": 112, "max": 296}}}) or back down.
  function climbTo(lvl, then) {
    const p = game.player;
    game.climb = { from: p.y, to: levelDy(lvl), t: 0, lvl, then };
    game.climb.dur = Math.max(0.35, Math.abs(game.climb.to - game.climb.from) / 60);
  }
  function startFx(a) {
    const p = game.player;
    if (a.fx === 'gust') game.fx.push({ kind: 'paper', x0: p.x + p.face * 6, y0: -14, x1: a.to, y1: a.dy || -40, t: 0, dur: a.t || 1.9 });
    else if (a.fx === 'bell') game.fx.push({ kind: 'ring', x: a.to != null ? a.to : p.x, t: 0, dur: a.t || 1.2 });
    else if (a.fx === 'splash') game.fx.push({ kind: 'splash', x: a.to != null ? a.to : p.x, t: 0, dur: a.t || 0.9 });
  }
  function checkGoal() {
    const t = objectiveText();
    if (t && t !== game.goal) { game.goal = t; game.goalPending = t; }
  }
  function lookAt(id) {
    if (game.acting || dlg || pz || menuOpen || journalOpen || game.fade || game.climb) return;
    // Two carried objects that belong together combine on tap (§33):
    // itemA.combine[partnerB] fires, consumes both, gives the result.
    if (id !== 'knap' && itemDef(id).combine) {
      for (const partner of Object.keys(itemDef(id).combine)) {
        if (game.inv.indexOf(partner) >= 0) {
          const R = itemDef(id).combine[partner];
          game.acting = true;
          game.inv = game.inv.filter(x => x !== id && x !== partner);
          if (R.result) give(R.result);
          if (R.flag) game.flags[R.flag] = true;
          if (R.note && !save.notes.includes(R.note)) { save.notes.push(R.note); persist(); }
          resetStuck();
          say('Johannes', (R.say || [tr('combineToast')]).slice(), () => { game.acting = false; checkGoal(); });
          return;
        }
      }
    }
    game.acting = true;
    const lines = id === 'knap' ? (game.ch.button || KNAP.desc) : (itemDef(id).desc || [itemDef(id).name]);
    say('Johannes', [].concat(lines), () => { game.acting = false; });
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
  function drawIcon(c, id, x, y) {
    const I = ICONS[id];
    if (!I) { c.fillStyle = '#c9a227'; c.fillRect(x, y, 5, 5); return; }
    I.rows.forEach((r, yy) => { for (let xx = 0; xx < r.length; xx++) { const k = I.pal[r[xx]]; if (k) { c.fillStyle = k; c.fillRect(x + xx, y + yy, 1, 1); } } });
  }
  function iconSize(id) { const I = ICONS[id]; return I ? { w: I.rows[0].length, h: I.rows.length } : { w: 5, h: 5 }; }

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
    if (game.puzzleDone[id]) { say('Johannes', [tr('alreadySeen')], () => { if (then) then(); }); return; }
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
      showToast(tr('notedToast'), 2200);
      if (then) then(); else game.acting = false;
    };
    say(conf.successWho || 'Johannes', conf.success || [tr('defaultSuccess')], finish);
  }

  /* ================= input ================= */
  // Only the on-screen buttons and the keyboard control the game; tapping the
  // scene never walks. Walk buttons are held per pointer, so walking with one
  // thumb and pressing BRUG with the other works.
  function toLogical(e) {
    let u = e.clientX, v = e.clientY;
    if (ROT) { u = e.clientY; v = window.innerWidth - e.clientX; }
    return { x: (u - OFF_X) / CSS_S, y: (v - OFF_Y) / CSS_S };
  }
  window.addEventListener('pointermove', e => {
    const p = toLogical(e); pointer.x = p.x; pointer.y = p.y; pointer.active = e.pointerType !== 'touch';
  });
  window.addEventListener('pointerdown', e => {
    if (e.cancelable) e.preventDefault();
    if (e.pointerType === 'touch' && !TOUCH) { TOUCH = true; resize(); }
    goFullscreen();
    const p = toLogical(e); pointer.x = p.x; pointer.y = p.y;
    if (mode === 'play') {
      const b = hitButton(buttons, p.x, p.y);
      if (b && b.hold) { holds[e.pointerId] = b.hold; return; }
    }
    onTap(p.x, p.y);
  }, { passive: false });
  function releaseHold(e) { delete holds[e.pointerId]; }
  window.addEventListener('pointerup', releaseHold);
  window.addEventListener('pointercancel', releaseHold);
  window.addEventListener('blur', () => { for (const k in holds) delete holds[k]; for (const k in keys) keys[k] = false; });

  /* ---- fullscreen, always; orientation locked to the player's choice ---- */
  function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  const CAN_FS = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  function lockOrientation() {
    if (!TOUCH || !settings.orient) return;
    try { const o = screen.orientation; if (o && o.lock) o.lock(settings.orient).catch(() => {}); } catch (e) {}
  }
  function goFullscreen() {
    if (NOFS || isFull() || !CAN_FS) return;
    const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
    try { const pr = req.call(el, { navigationUI: 'hide' }); if (pr && pr.then) pr.then(lockOrientation, () => {}); } catch (e) {}
  }
  function chooseOrient(o) {
    settings.orient = o; saveSettings();
    resize(); lockOrientation();
    mode = 'select';
  }
  function leaveTitle() { mode = (TOUCH && !settings.orient) ? 'orient' : 'select'; }

  const keys = {};
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'a', 'd', 'e', 'j', 'enter', 'escape'].includes(k)) e.preventDefault();
    if (keys[k]) return;
    keys[k] = true;
    if (k !== 'escape') goFullscreen();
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
      leaveTitle();
    } else if (mode === 'orient') {
      if (k === 'enter' || k === ' ' || k === 'e') chooseOrient('landscape');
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
    if (mode === 'title') { leaveTitle(); return; }
    if (mode === 'card' || mode === 'epilogue') {
      if (cardReady()) card.onTap();
      return;
    }
    if (mode === 'select' || mode === 'orient') {
      const b = hitButton(buttons, x, y);
      if (b && b.fn) b.fn();
      return;
    }
    if (mode === 'ending') { mode = 'select'; return; }
    if (mode !== 'play') return;
    const b = hitButton(buttons, x, y);
    if (b) { b.fn && b.fn(); return; }
    if (menuOpen) return;            // menu taps go through its buttons above
    if (journalOpen) { tapJournal(x, y); return; }
    if (pz) return;                  // puzzle taps go through its chips/buttons above
    if (dlg) { advanceDialog(); return; }
    // the scene itself is not a control
  }

  const REACH = 22;  // how close Johannes must stand to use something
  function nearestSpot() {
    if (!game || game.fade || game.climb) return null;
    const p = game.player;
    let best = null, bd = REACH;
    for (const s of game.spots) {
      if (!spotShown(s)) continue;
      const d = Math.abs(p.x - s.x);
      if (d < bd) { bd = d; best = s; }
    }
    return best;
  }
  function interactNearest() {
    const s = nearestSpot();
    if (!s) return;
    if (Math.abs(s.x - game.player.x) > 1) game.player.face = s.x > game.player.x ? 1 : -1;
    doInteract(s);
  }
  function doInteract(s) {
    if (game.acting || dlg || pz || menuOpen || journalOpen || game.fade || game.climb) return;
    game.acting = true;
    game.seen[s.id] = true;
    game.player.reachUntil = T + 0.7;
    const ch = game.ch;
    if (s.type === 'npc') {
      // An NPC answers what Johannes carries or has done first (react), then
      // introduces themself (dialog), says goodbye once the chapter's
      // puzzles are solved (after), and otherwise makes small talk (chatter).
      // A crowd NPC has only bark lines (§29); an exposition NPC leaves after
      // their first dialog (§89); a vouched-for NPC greets by held item (§85).
      const npc = s.npc, H = game.heard;
      const allDone = Object.keys(ch.puzzles || {}).every(k => game.puzzleDone[k]);
      const done = () => { game.acting = false; checkGoal(); };
      const ri = pendingReact(npc, s);
      if (ri >= 0) {
        const r = npc.react[ri];
        H[npc.id + '#' + ri] = true;
        if (r.bark_only) {
          // a single-fire world reaction: a bark over the yard, no dialog (§105)
          showToast((r.who || npc.name).toUpperCase() + ': ' + [].concat(r.lines).join(' '), 3800);
          game.acting = false;
          checkGoal();
          return;
        }
        say(r.who || npc.name, r.lines || ['…'], () => runActions((r.actions || []).slice(), 0));
        return;
      }
      // Refusals teach (§36): carrying something addressed to someone else,
      // the wrong listener says so — the item stays in the pocket until it
      // reaches the person it is meant for.
      const wrongId = game.inv.find(id => {
        const g = itemDef(id).give_only_to;
        if (!g) return false;
        const to = typeof g === 'string' ? g : g.npc;
        return to && to !== npc.id;
      });
      if (wrongId) {
        const d = itemDef(wrongId);
        const lines = d.give_only_to.lines ? [].concat(d.give_only_to.lines) : [tr('refuseItem', { item: d.name })];
        say(npc.name, lines, done);
        return;
      }
      let lines;
      const first = !H[npc.id];
      if (first) {
        H[npc.id] = true;
        // journal: people met get a portrait silhouette + one line (§136)
        if (!save.met) save.met = {};
        const mk = ch.id + ':' + npc.id;
        if (!save.met[mk]) {
          save.met[mk] = { name: npc.name, look: npc.look || {}, line: (npc.dialog && npc.dialog[0]) || ([].concat(npc.bark || [''])[0]) || '', ch: ch.id, place: ch.place };
          persist();
        }
        if (npc.greeting_by_item && has(npc.greeting_by_item.item)) {
          lines = [].concat(npc.greeting_by_item.lines || [], npc.dialog || []);
        } else lines = npc.dialog || null;
        if (lines == null) {
          // a bark-only crowd: one line, turns away — real dialogue is found
          // by examining things, not by talking (§29)
          const n = game.chat[npc.id + '#bark'] || 0;
          game.chat[npc.id + '#bark'] = n + 1;
          const bark = [].concat(npc.bark || ['…']);
          say(npc.name, [bark[n % bark.length]], done);
          return;
        }
      } else if (allDone && npc.after && npc.after.length && !H[npc.id + '#after']) { H[npc.id + '#after'] = true; lines = npc.after; }
      else if (npc.chatter && npc.chatter.length) {
        const n = game.chat[npc.id] || 0;
        game.chat[npc.id] = n + 1;
        lines = [].concat(npc.chatter[n % npc.chatter.length]);
      } else lines = (allDone && npc.after && npc.after.length) ? npc.after : (npc.dialog || ['…']);
      say(npc.name, lines, () => {
        if (first && npc.leave_after) {
          // the exposition NPC moves on once their context is delivered (§89)
          game.spots = game.spots.filter(x => x !== s);
          showToast(tr('npcLeft'), 1800);
        }
        done();
      });
    } else if (s.type === 'final') {
      const need = (ch.final.requires || []).filter(k => !game.puzzleDone[k] && !game.seen[k] && !game.heard[k]);
      if (need.length) { say('Johannes', ch.final.lockedSay || [tr('defaultLocked')], () => { game.acting = false; }); return; }
      say(ch.final.sayWho || 'Johannes', ch.final.say || [tr('defaultFinal')], () => { game.acting = false; completeChapter(); });
    } else {
      const S = spotState(s);
      game.seen[s.id + ':' + S.i] = true;
      // a collectible: found, counted, kept — no function, pure reward (§131)
      if ((S.st && S.st.collectible) || s.hs.collectible) {
        if (!save.collectibles) save.collectibles = {};
        const cl = save.collectibles[ch.id] || (save.collectibles[ch.id] = []);
        if (cl.indexOf(s.id) < 0) {
          cl.push(s.id);
          persist();
          showToast(tr('collectToast', { n: cl.length }), 2400);
        }
      }
      // a deep examine: three stages of looking, then the prop is known (§133)
      const stages = (S.st && S.st.look_stages) || s.hs.look_stages;
      if (stages && stages.length) {
        const st = game.seen[s.id + '#stage'] || 0;
        if (st < stages.length) {
          game.seen[s.id + '#stage'] = st + 1;
          say('Johannes', [].concat(stages[st]), () => { game.acting = false; checkGoal(); });
          return;
        }
      }
      const acts = S.st.actions || [];
      if (!acts.length) { game.acting = false; return; }
      runActions(acts.slice(), 0);
    }
  }

  /* ================= scenes ================= */
  // A chapter's main location is the chapter itself; ch.scenes holds its
  // interiors. A hotspot action {"goto": id, "x": n} moves between them.
  function sceneOf(id) { return id === 'main' ? game.ch : (game.ch.scenes || {})[id]; }
  function enterScene(id, x) {
    const sc = sceneOf(id);
    if (!sc) return false;
    const ch = game.ch;
    game.scene = id; game.sc = sc; game.ww = sc.worldWidth || 640;
    const p = game.player;
    p.x = p.tx = clamp(x == null ? 48 : x, 24, game.ww - 24);
    p.moving = false; p.walkDist = 0; p.y = 0; p.lvl = 'ground';
    game.spots = []; game.critters = []; game.fx = []; game.climb = null;
    for (const n of (sc.npcs || [])) {
      game.spots.push({ type: 'npc', id: n.id, npc: n, actor: mkActor(n), x: n.x, label: n.name, prompt: tr('talkTo', { name: n.name.split(' ')[0] }) });
    }
    for (const h of (sc.hotspots || [])) {
      const door = (h.actions || []).some(a => a.goto);
      game.spots.push({ type: 'spot', id: h.id, hs: h, x: h.x, level: h.level || 'ground', label: h.label, prompt: h.prompt || h.label, kind: h.kind || (door ? 'door' : 'clue') });
    }
    if (id === 'main' && ch.final) game.spots.push({ type: 'final', id: 'final', x: ch.final.x, label: ch.final.label, prompt: ch.final.prompt || ch.final.label });
    for (const c of (sc.critters || [])) game.critters.push(mkCritter(c));
    resize();   // cutaway houses use their own zoom
    game.cam = camTarget();
    return true;
  }
  const FADE = 0.22;  // seconds to black, then the same back in
  function gotoScene(id, x) {
    if (game && !game.fade && sceneOf(id)) {
      game.fade = { t: 0, id, x, swapped: false };
      if (game.stuck) game.stuck.trans++;   // wander counting for the hint system
    }
  }
  function updateFade(dt) {
    const f = game.fade;
    if (!f) return;
    f.t += dt;
    if (!f.swapped && f.t >= FADE) {
      f.swapped = true;
      if (enterScene(f.id, f.x)) showToast((f.id === 'main' ? game.ch.place : game.sc.title).toUpperCase(), 1500);
    }
    if (f.t >= FADE * 2) game.fade = null;
  }
  function camTarget() {
    // A cutaway house shows its outer walls too, so it gets 10 px of margin.
    const m = INTERIORS[game.sc.room] ? 10 : 0;
    if (game.ww + 2 * m <= WW) return -Math.floor((WW - game.ww) / 2);   // narrow room: centred
    return clamp(game.player.x - WW * 0.42, -m, game.ww - WW + m);
  }

  /* ================= people: NPC life ================= */
  // NPCs breathe, blink, turn towards Johannes when he comes close, talk with
  // their mouths while their line types out, and follow small routines
  // (npc.routine: walk / wait / anim / face steps). Without a routine they
  // shuffle a few steps around their spot now and then.
  const NPC_SPEED = 24;
  function shade(hex, f) {
    const v = parseInt(String(hex).slice(1, 7), 16) || 0;
    return '#' + [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(c => Math.round(c * f).toString(16).padStart(2, '0')).join('');
  }
  function npcColors(n) {
    const lk = n.look || {};
    const c = { h: lk.hair || '#3a2c20', s: lk.skin || '#e0b090', e: '#1a1410', c: lk.cloth || '#5a5a6a', a: lk.accent || '#8a3a30', b: lk.boot || '#3a3228', w: '#e8f0f4' };
    c.C = lk.clothDark || shade(c.c, 0.78);
    c.d = shade(c.C, 0.72);
    return c;
  }
  function mkActor(n) {
    return {
      n, x: n.x, home: n.x, face: n.face || -1, moving: false, talk: false, walkDist: 0,
      anim: null, step: -1, until: T + 1 + Math.random() * 2, target: null,
      blinkAt: T + 1 + Math.random() * 3, seed: Math.random() * 6, cols: npcColors(n)
    };
  }
  function nextStep(a) {
    a.anim = null;
    const R = a.n.routine;
    if (R && R.length) {
      a.step = (a.step + 1) % R.length;
      const st = R[a.step];
      if (st.walk != null) a.target = clamp(st.walk, 24, game.ww - 24);
      else if (st.anim) { a.anim = st.anim; a.until = T + (st.t || 3); if (st.face) a.face = st.face; }
      else if (st.face) { a.face = st.face; a.until = T + (st.t || 0.5); }
      else a.until = T + (st.wait || 2);
      return;
    }
    a.step++;
    if (a.step % 2 === 0) a.until = T + 3 + noise(a.seed + a.step) * 4;
    else if (Math.abs(a.x - a.home) > 2) a.target = a.home;
    else a.target = clamp(a.home + (noise(a.seed * 3 + a.step) > 0.5 ? 1 : -1) * (6 + Math.floor(noise(a.step + a.seed) * 8)), 24, game.ww - 24);
  }
  function updateActors(dt) {
    const p = game.player;
    for (const s of game.spots) {
      if (s.type !== 'npc') continue;
      const a = s.actor;
      a.talk = !!(dlg && dlg.who === a.n.name);
      // follows Johannes while a specific object is carried (§100)
      if (a.n.follow_if_item && has(a.n.follow_if_item) && !dlg) {
        if (Math.abs(p.x - a.x) > 26) {
          a.target = clamp(p.x - Math.sign(p.x - a.x) * 20, 24, game.ww - 24);
        } else {
          a.target = null; a.moving = false;
          a.until = Math.max(a.until, T + 1.2);
          if (Math.abs(p.x - a.x) > 1) a.face = p.x > a.x ? 1 : -1;
        }
      }
      if (a.talk || Math.abs(p.x - a.x) < 34) {
        // stop for Johannes and look at him
        a.moving = false; a.anim = null; a.walkDist = 0;
        if (Math.abs(p.x - a.x) > 1) a.face = p.x > a.x ? 1 : -1;
        a.until = Math.max(a.until, T + 1.5);
      } else if (a.target != null) {
        const dx = a.target - a.x, st = Math.sign(dx) * Math.min(Math.abs(dx), NPC_SPEED * dt);
        if (dx) a.face = dx > 0 ? 1 : -1;
        a.x += st; a.walkDist += Math.abs(st); a.moving = true;
        if (Math.abs(a.target - a.x) < 0.5) { a.x = a.target; a.target = null; a.moving = false; a.walkDist = 0; a.until = T + 0.6; }
      } else if (T >= a.until) nextStep(a);
      s.x = a.x;
    }
  }
  function actorFrame(a) {
    const I = SPR.actorIdx;
    if (a.moving) return I.walk[Math.floor(a.walkDist / WALK_STEP) % I.walk.length];
    if (a.talk) return (dlg && dlg.chars < dlgCap()) ? [I.talk[0], I.idle, I.talk[0], I.talk[1]][Math.floor(T * 8) % 4] : I.idle;
    if (a.anim === 'work') return I.work[Math.floor(T * 2.5 + a.seed) % 2];
    if (a.anim === 'write') return I.write[Math.floor(T * 3 + a.seed) % 2];
    if (a.anim === 'reach') return I.reach;
    if (T > a.blinkAt) {
      if (T < a.blinkAt + 0.14) return I.blink;
      a.blinkAt = T + 2.5 + noise(T) * 3;
    }
    return Math.sin(T * 1.7 + a.seed) > 0.4 ? I.breathe : I.idle;
  }

  /* ================= animals ================= */
  // Hens peck and scatter, cats keep their distance, dogs trot after
  // Johannes, a horse looks out over its stall.
  function mkCritter(c) {
    return { type: c.type, x: c.x, home: c.x, range: c.range || 30, face: c.face || 1, st: 'idle', until: T + Math.random() * 2, target: null, speed: 14, dist: 0, flee: false, seed: Math.random() * 9, dy: c.dy || 0 };
  }
  function updateCritters(dt) {
    const p = game.player, lo = 10, hi = game.ww - 10;
    for (const c of game.critters) {
      if (c.type === 'horse') continue;
      const d = p.x - c.x, ad = Math.abs(d);
      if (c.type === 'dog' && ad > 44 && ad < 150) { c.target = clamp(p.x - Math.sign(d) * 26, lo, hi); c.speed = 36; }
      if (!c.flee && ((c.type === 'hen' && ad < 18) || (c.type === 'cat' && ad < 26) || (c.type === 'sheep' && ad < 16))) {
        c.target = clamp(c.x - (d >= 0 ? 1 : -1) * (c.type === 'cat' ? 44 : 26), lo, hi);
        c.speed = c.type === 'cat' ? 40 : (c.type === 'sheep' ? 26 : 34); c.flee = true;
      }
      // a goose comes at you with its neck out, then loses interest
      if (c.type === 'goose' && c.target == null && ad > 14 && ad < 46 && T >= c.until && noise(c.seed + Math.floor(T * 2)) > 0.6) { c.target = clamp(p.x - Math.sign(d) * 12, lo, hi); c.speed = 22; c.st = 'hiss'; }
      if (c.target != null) {
        const dx = c.target - c.x, st = Math.sign(dx) * Math.min(Math.abs(dx), c.speed * dt);
        if (dx) c.face = dx > 0 ? 1 : -1;
        c.x += st; c.dist += Math.abs(st);
        if (Math.abs(c.target - c.x) < 0.5) { c.target = null; c.flee = false; c.st = 'idle'; c.until = T + 1 + noise(c.seed + T) * 2; }
      } else if (T >= c.until) {
        const r = noise(c.seed + Math.floor(T * 10)), r2 = noise(c.seed * 2 + Math.floor(T * 7));
        if (c.type === 'hen') {
          if (r < 0.5) { c.st = 'peck'; c.until = T + 0.8 + r * 2; }
          else { c.st = 'idle'; c.target = clamp(c.home + (r2 - 0.5) * 2 * c.range, lo, hi); c.speed = 14; }
        } else if (c.type === 'cat') {
          c.st = r < 0.5 ? 'flick' : 'sit'; c.until = T + 1 + r * 2;
          if (r > 0.8 && Math.abs(c.x - c.home) > 8 && ad > 40) { c.target = c.home; c.speed = 18; }
        } else if (c.type === 'cow' || c.type === 'sheep') {
          if (r < 0.65) { c.st = r < 0.3 ? 'chew' : 'graze'; c.until = T + 2 + r * 3; }
          else { c.st = 'idle'; c.target = clamp(c.home + (r2 - 0.5) * 2 * c.range, lo, hi); c.speed = c.type === 'cow' ? 6 : 10; }
        } else if (c.type === 'goose') {
          c.st = r < 0.4 ? 'hiss' : 'idle'; c.until = T + 2.5 + r * 2;
          if (c.st === 'idle' && Math.abs(c.x - c.home) > c.range) { c.target = c.home; c.speed = 12; }
        } else if (c.type === 'dog') {
          c.st = 'idle'; c.until = T + 1.5;
          if (Math.abs(c.x - c.home) > c.range && ad >= 150) { c.target = c.home; c.speed = 24; }
        }
      }
    }
  }
  function critterFrame(c) {
    const moving = c.target != null, step = Math.floor(c.dist / 3) % 2;
    if (c.type === 'hen') return moving ? (step ? 'walk' : 'idle') : (c.st === 'peck' && Math.floor(T * 6) % 2 ? 'peck' : 'idle');
    if (c.type === 'cat') return moving ? (step ? 'walk' : 'walk2') : (c.st === 'flick' && Math.floor(T * 3) % 2 ? 'flick' : 'sit');
    if (c.type === 'dog') return moving ? (step ? 'walk' : 'idle') : (Math.abs(game.player.x - c.x) < 60 && Math.floor(T * 6) % 2 ? 'wag' : 'idle');
    if (c.type === 'cow') return moving ? (step ? 'walk' : 'idle') : (c.st === 'chew' ? (Math.floor(T * 2) % 2 ? 'chew' : 'graze') : (c.st === 'graze' ? 'graze' : 'idle'));
    if (c.type === 'sheep') return moving ? (step ? 'walk' : 'idle') : (c.st === 'idle' ? 'idle' : 'graze');
    if (c.type === 'goose') return moving ? (step ? 'walk' : 'idle') : (c.st === 'hiss' && Math.abs(game.player.x - c.x) < 50 ? 'hiss' : 'idle');
    return Math.sin(T * 0.5 + c.seed) > 0.6 ? 'down' : 'idle';
  }

  /* ================= journal & menu ================= */
  function toggleJournal() { if (mode !== 'play') return; journalOpen = !journalOpen; if (journalOpen) menuOpen = false; }
  function toggleMenu() {
    if (mode !== 'play') return;
    if (journalOpen) { journalOpen = false; return; }
    menuOpen = !menuOpen;
    if (!menuOpen) { card = null; return; }
    const mb = [
      { label: tr('resume'), fn: () => { menuOpen = false; card = null; } }
    ];
    if (TOUCH) {
      const toP = settings.orient !== 'portrait';
      mb.push({ label: toP ? tr('toPortrait') : tr('toLandscape'), fn: () => {
        settings.orient = toP ? 'portrait' : 'landscape'; saveSettings();
        resize(); lockOrientation(); menuOpen = false; card = null;
      } });
    }
    mb.push({ label: tr('toStories'), fn: () => { menuOpen = false; card = null; mode = 'select'; game = null; toast = ''; } });
    mb.push({ label: resetArmed ? tr('resetConfirm') : tr('reset'), fn: () => {
        if (!resetArmed) { resetArmed = true; return; }
        localStorage.removeItem(SAVE_KEY); save = loadSave(); menuOpen = false; card = null; mode = 'select'; game = null; resetArmed = false;
      } });
    card = {
      title: 'SPOR', sub: game ? game.ch.title : '',
      lines: [tr('goalToast', { goal: game ? (objectiveText() || '…') : '' })],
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
    if (ids.length && ids.every(k => game.puzzleDone[k])) return ch.final ? tr('followOnTo', { label: ch.final.label.toLowerCase() }) : tr('followOn');
    for (const g of (ch.goals || [])) if (cond(g.if)) return g.text;
    const remaining = ids.filter(k => !game.puzzleDone[k]);
    if (remaining.length) {
      const c = ch.puzzles[remaining[0]];
      return c.objective || c.title || tr('defaultPuzzleObjective');
    }
    return ch.objective || tr('defaultObjective');
  }

  /* ================= layout helpers ================= */
  const INTERIORS = { parlour: 1, barn: 1, birthroom: 1, office: 1, fishhouse: 1, langohouse: 1, husmandshus: 1, storstue: 1 };  // cutaway houses
  function walkline() {
    // World px. Landscape: the ground sits 12 px above the control bar.
    // Portrait: outdoors a little below the middle, with the foreground
    // underneath; a cutaway house (chimney tops up to 119 px above the
    // floor, foundation 15 px below) is centred in the view.
    if (!PORTRAIT) return WH - 12;
    const room = game && game.sc && game.sc.room;
    if (room === 'archive') return Math.floor(WH * 0.72);
    return INTERIORS[room] ? Math.floor(WH / 2 + 52) : Math.floor(WH * 0.62);
  }
  function titleLine() {
    const base = LOGH - 20;
    return base - Math.max(0, Math.floor((base - 200) * 0.4));
  }

  /* ================= update ================= */
  function update(dt) {
    T += dt;
    if (dlg) dlg.chars = Math.min(dlgCap(), dlg.chars + dt * 45);
    // A toast is hidden while a dialog or puzzle covers the top of the screen;
    // pause its clock so it is still seen once that closes.
    if (mode === 'play' && (dlg || pz || journalOpen || menuOpen) && toast && T <= toastUntil) toastUntil += dt;
    if (mode !== 'play' || !game) return;
    updateFade(dt);
    const p = game.player;
    if (game.goalPending && !(toast && T <= toastUntil) && !dlg && !pz) { showToast(tr('goalToast', { goal: game.goalPending }), 3200); game.goalPending = ''; }
    // Hint escalation (§114–119): quiet nudges that never punish — a bystander
    // line first, an explicit hint much later, and a wander note. All timers
    // pause whenever anything else is happening; progress resets everything.
    if (game.stuck) {
      const calm = !dlg && !pz && !journalOpen && !menuOpen && !game.fade && !game.climb && !game.acting;
      if (calm) game.stuck.idle += dt;
      const hint = game.ch.hint || {};
      const nudgeS = hint.nudge_s != null ? hint.nudge_s : 90;
      const helpS = hint.help_s != null ? hint.help_s : 180;
      if (calm && !game.stuck.fired.nudge && game.stuck.idle >= nudgeS) {
        game.stuck.fired.nudge = true; game.stuck.idle = 0;
        if (hint.nudge && hint.nudge.length) say('Johannes', hint.nudge.slice());
        else showToast(tr('hintNudge'), 3200);
      } else if (calm && !game.stuck.fired.help && game.stuck.idle >= helpS) {
        game.stuck.fired.help = true; game.stuck.idle = 0;
        say('Johannes', (hint.help && hint.help.length ? hint.help : [tr('hintHelp')]).slice());
      }
      if (game.stuck.trans >= 40 && !game.stuck.fired.wander) {
        game.stuck.fired.wander = true;
        showToast(tr('hintWander'), 3400);
      }
    }
    for (const f of game.fx) f.t += dt;
    game.fx = game.fx.filter(f => f.t < f.dur);
    const cl = game.climb;
    if (cl) {
      cl.t += dt;
      const u = Math.min(1, cl.t / cl.dur);
      p.y = cl.from + (cl.to - cl.from) * u;
      if (u >= 1) { p.y = cl.to; p.lvl = cl.lvl; game.climb = null; cl.then && cl.then(); }
    }
    let dir = 0;
    if (!dlg && !pz && !journalOpen && !menuOpen && !game.fade && !game.climb) {
      if (held('L') || keys['arrowleft'] || keys['a']) dir -= 1;
      if (held('R') || keys['arrowright'] || keys['d']) dir += 1;
    }
    if (dir) p.face = dir;
    const LV = p.lvl !== 'ground' && (game.sc.levels || {})[p.lvl];
    const nx = clamp(p.x + dir * 74 * dt, LV ? LV.min : 24, LV ? LV.max : game.ww - 24);
    p.moving = nx !== p.x;
    if (p.moving) { p.walkDist += Math.abs(nx - p.x); p.x = p.tx = nx; } else p.walkDist = 0;
    updateActors(dt);
    updateCritters(dt);
    const target = camTarget();
    game.cam += (target - game.cam) * Math.min(1, dt * 6);
    if (Math.abs(target - game.cam) < 0.6) game.cam = target;
  }

  /* ================= draw: shared chrome ================= */
  function drawCursor() {
    if (TOUCH || !pointer.active || pointer.x < 0) return;
    const x = Math.round(pointer.x), y = Math.round(pointer.y);
    const over = hitButton(buttons, x, y);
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

  /* ================= control bar (always shown in play) ================= */
  function padBtn(x, y, w, h, label, active, fn, hold) {
    ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = active ? '#c9a227' : '#16131f';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = active ? '#f4d67c' : 'rgba(201,162,39,0.9)';
    ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
    text(label, x + w / 2, y + Math.floor(h / 2 - 5), FONT_SMALL, active ? '#241c08' : '#f2e4b8', 'center');
    buttons.push({ x, y, w, h, fn, hold });
  }
  function drawControls() {
    const top = LOGH - CTRL, bh = 22, gy = top + 4, bw = 40;
    const x0 = 6 + SAFE.l, x1 = LOGW - 6 - SAFE.r;
    ctx.fillStyle = '#0b0a12'; ctx.fillRect(0, top, LOGW, CTRL);
    ctx.fillStyle = '#2e2a3c'; ctx.fillRect(0, top, LOGW, 1);
    let hint;
    if (dlg) {
      padBtn(x1 - 62, gy, 62, bh, '▶', false, () => advanceDialog());
      hint = tr('keysDialog');
    } else {
      padBtn(x0, gy, bw, bh, '◀', held('L'), null, 'L');
      padBtn(x0 + bw + 4, gy, bw, bh, '▶', held('R'), null, 'R');
      const near = nearestSpot();
      padBtn(x1 - 62, gy, 62, bh, tr('use'), !!near && Math.sin(T * 5) > -0.6, () => interactNearest());
      hint = tr('keysPlay');
    }
    // the pocket: what Johannes carries, between the walk buttons and BRUG;
    // tapping an object makes him look at it
    const pl = x0 + bw * 2 + 10, pr = x1 - 66;
    let used = 0;
    if (game && !dlg) {
      const inv = ['knap'].concat(game.inv);
      const sw = clamp(Math.floor((pr - pl + 2) / inv.length) - 2, 13, 18);   // slots shrink on narrow phones
      const n = Math.min(inv.length, Math.floor((pr - pl + 2) / (sw + 2)));
      const sx0 = Math.round((pl + pr) / 2 - (n * (sw + 2) - 2) / 2);
      for (let i = 0; i < n; i++) {
        const id = inv[i], x = sx0 + i * (sw + 2), z = iconSize(id);
        ctx.fillStyle = '#000'; ctx.fillRect(x - 1, gy - 1, sw + 2, bh + 2);
        ctx.fillStyle = '#16141f'; ctx.fillRect(x, gy, sw, bh);
        ctx.fillStyle = game.worn && game.worn.indexOf(id) >= 0 ? '#5a7a4a' : (i === inv.length - 1 && T < toastUntil && /^I LOMMEN/.test(toast) ? '#c9a227' : '#3a3450');
        ctx.fillRect(x, gy, sw, 1); ctx.fillRect(x, gy + bh - 1, sw, 1); ctx.fillRect(x, gy, 1, bh); ctx.fillRect(x + sw - 1, gy, 1, bh);
        drawIcon(ctx, id, x + Math.floor((sw - z.w) / 2), gy + Math.floor((bh - z.h) / 2));
        buttons.push({ x, y: gy, w: sw, h: bh, fn: (function (id) { return function () { lookAt(id); }; })(id) });
      }
      used = n ? n * (sw + 2) + 4 : 0;
    }
    if (!TOUCH && !used) {
      setFont(FONT_SMALL);
      if (ui.measureText(hint).width < pr - pl) text(hint, (pl + pr) / 2, gy + 6, FONT_SMALL, '#6a6478', 'center');
    }
  }

  /* ================= orientation choice (touch, first start) ================= */
  function drawOrient() {
    ctx.fillStyle = '#0d0b14'; ctx.fillRect(0, 0, LOGW, LOGH);
    diamond(Math.round(LOGW / 2), 16, 3, '#c9a227');
    text(tr('orientTitle'), LOGW / 2, 26, FONT_HEAD, '#f4d67c', 'center');
    text(tr('orientHint'), LOGW / 2, 40, FONT_SMALL, '#9a92a8', 'center');
    buttons = [];
    const bw = Math.min(110, Math.floor((LOGW - 36) / 2)), bh = 92;
    const y = Math.max(56, Math.round(LOGH / 2 - bh / 2));
    [['landscape', tr('landscape'), 44, 26], ['portrait', tr('portrait'), 26, 44]].forEach(([o, label, pw, ph], i) => {
      const x = i === 0 ? Math.round(LOGW / 2 - bw - 6) : Math.round(LOGW / 2 + 6);
      panel(x, y, bw, bh, '#181426', '#c9a227');
      const px = Math.round(x + bw / 2 - pw / 2), py = Math.round(y + 8 + (48 - ph) / 2);
      ctx.fillStyle = '#d8d0c0'; ctx.fillRect(px, py, pw, ph);
      ctx.fillStyle = '#2a3a5a'; ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
      ctx.fillStyle = '#f4d67c'; ctx.fillRect(px + Math.floor(pw / 2) - 2, py + ph - 8, 4, 4);
      text(label, x + bw / 2, y + bh - 20, FONT_HEAD, '#f2ead4', 'center');
      buttons.push({ x, y, w: bw, h: bh, fn: () => chooseOrient(o) });
    });
    drawVignette();
  }

  /* ================= draw: screens ================= */
  function drawBoot() {
    ctx.fillStyle = '#050508'; ctx.fillRect(0, 0, LOGW, LOGH);
    text('SPOR', LOGW / 2, LOGH / 2 - 6, FONT_HEAD, '#c9a227', 'center');
  }

  function drawTitle() {
    const V = { w: LOGW, h: LOGH, wl: titleLine(), horizon: Math.max(60, titleLine() - 80), cam: 0, t: T, noise };
    RM.title(ctx, V);
    // logo
    text('SPOR', LOGW / 2 + 1, LOGH * 0.2 + 2, '22px "Press Start 2P", monospace', '#000000', 'center');
    text('SPOR', LOGW / 2, LOGH * 0.2, '22px "Press Start 2P", monospace', '#f4d67c', 'center');
    text(tr('subtitle'), LOGW / 2, LOGH * 0.2 + 30, FONT_SMALL, '#d8c8a8', 'center');
    // star mark
    diamond(Math.round(LOGW / 2), Math.round(LOGH * 0.2 - 16), 3, '#f4d67c');
    if (Math.sin(T * 2.4) > -0.2) text(tr('start'), LOGW / 2, LOGH - 34, FONT_HEAD, '#fff2cc', 'center');
    text(tr('basedOn'), LOGW / 2, LOGH - 16, '8px VT323, monospace', '#8a8298', 'center');
    // iPhone Safari has no fullscreen API for pages: point to the home-screen app instead
    const standalone = navigator.standalone || (typeof matchMedia === 'function' && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches);
    if (TOUCH && !CAN_FS && !standalone) text(tr('iosTip'), LOGW / 2, LOGH - 50, FONT_SMALL, '#b8b0c8', 'center');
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
    text(tr('select'), LOGW / 2, 24, FONT_HEAD, '#f4d67c', 'center');
    text(tr('selectHint'), LOGW / 2, 40, FONT_SMALL, '#9a92a8', 'center');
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
      if (st === 'done') text(tr('done'), x + w - 8, y + 4, '8px "Press Start 2P", monospace', '#7ab06a', 'right');
      else if (st === 'locked') text(tr('locked'), x + w - 8, y + 4, '8px "Press Start 2P", monospace', '#4a4658', 'right');
      else text(tr('play'), x + w - 8, y + 4, '8px "Press Start 2P", monospace', '#f4d67c', 'right');
      buttons.push({ x, y, w, h, fn: (function (idx) { return function () { selectChapter(idx); }; })(i) });
    }
    // reset
    const ry = topY + CHAPTERS.length * rowH + 2;
    button(LOGW / 2 - 48, ry, 96, 13, resetArmed ? tr('resetConfirm') : tr('reset'), resetArmed);
    buttons.push({ x: LOGW / 2 - 48, y: ry, w: 96, h: 13, fn: () => {
      if (!resetArmed) { resetArmed = true; showToast(tr('resetAgainToast'), 2000); }
      else { localStorage.removeItem(SAVE_KEY); save = loadSave(); resetArmed = false; showToast(tr('resetDoneToast'), 2000); }
    } });
    drawVignette(); drawToast();
  }

  function selectChapter(i) {
    if (chapterStatus(i) === 'locked') { showToast(tr('lockedToast'), 2200); return; }
    const ch = CHAPTERS[i];
    mode = 'card';
    card = {
      title: tr('chapterCard', { n: pad(ch.order) }), sub: ch.title,
      meta: ch.place.toUpperCase() + ' · ' + ch.date.toUpperCase(),
      lines: ch.intro || [],
      btn: tr('enter'),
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
      if (Math.sin(T * 2.4) > -0.2 || last) button(bx, by, bw, 15, last ? (card.btn || tr('cont')) : tr('more'), true);
      if (!last) text((card._page + 1) + '/' + totalPages, LOGW / 2, py + ph + 1, FONT_SMALL, '#6a6478', 'center');
    }
    drawVignette();
  }

  /* ================= draw: play ================= */
  function worldView() {
    const wl = walkline();
    // "hide": {"part": condition} lets a chapter take a painted part away,
    // e.g. the ladder Johannes carried off.
    const hide = {};
    for (const k in (game.sc.hide || {})) if (cond(game.sc.hide[k])) hide[k] = true;
    return { w: WW, h: WH, wl, horizon: Math.max(14, wl - 78), cam: Math.round(game.cam), ww: game.ww, t: T, noise, hide, lamps: [],
             chapterId: game.ch ? game.ch.id : '', roomId: (game.sc && game.sc.room) || '' };
  }
  function drawPlay() {
    gctx.clearRect(0, 0, LOGW, LOGH);
    const V = worldView(), wl = V.wl, cam = V.cam, room = game.sc.room || 'farm';
    const p = game.player;
    const calm = !dlg && !pz && !journalOpen && !menuOpen && !game.fade;
    // ---- the scene, on the zoomed world canvas ----
    ctx = wctx;
    (RM.painters[room] || RM.painters.farm)(ctx, V);
    for (const pr of (game.sc.props || [])) {
      const paint = RM.props[pr.type];
      if (paint) paint(ctx, V, pr.x, pr.text);
    }
    if (RM.footShadows) {   // everyone standing on the ground casts a shadow away from the scene's light
      const fs = [];
      for (const c of game.critters) if (!c.dy) { const z = RM.critterSize(c.type); fs.push({ x: c.x - cam, w: z.w, h: z.h }); }
      for (const s of game.spots) if (s.type === 'npc') fs.push({ x: s.actor.x - cam, w: 8, h: 20 });
      if (!p.y && !game.climb) fs.push({ x: p.x - cam, w: 8, h: 20 });
      RM.footShadows(ctx, V, fs);
    }
    for (const c of game.critters) {
      const z = RM.critterSize ? RM.critterSize(c.type) : { w: 12, h: 12 }, fr = critterFrame(c);
      drawLit(V, c.x - cam - (z.w >> 1) - 2, wl - 1 + c.dy - z.h - 3, z.w + 4, z.h + 6,
        (ax, ay) => RM.critter(ctx, c.type, fr, ax + (z.w >> 1) + 2, ay + z.h + 3, c.face < 0));
    }
    // objects lying in the world: a hotspot's "draw": {"icon", "dx", "dy", "if", "flutter"}
    for (const s of game.spots) {
      const D = s.type === 'spot' && s.hs.draw;
      if (!D || (s.hs.show && !cond(s.hs.show)) || !cond(D.if)) continue;
      const z = iconSize(D.icon), fl = D.flutter ? Math.round(Math.sin(T * 2.3 + s.x) * 0.8) : 0;
      drawIcon(ctx, D.icon, Math.round(s.x - cam + (D.dx || 0) - z.w / 2), wl + levelDy(s.level) + (D.dy || 0) - z.h + fl);
    }
    for (const f of game.fx) {   // world effects: a paper in the wind, a bell ring, a splash
      const u = f.t / f.dur;
      if (f.kind === 'ring') {
        // a ring of whole pixels, fading as it spreads
        const rr = 4 + u * 26, n = Math.max(12, Math.round(rr * 6)), rx = Math.round(f.x - cam);
        ctx.fillStyle = 'rgba(244,214,124,' + (0.8 * (1 - u)).toFixed(3) + ')';
        const done = new Set();
        for (let i = 0; i < n; i++) {
          const an = i * Math.PI * 2 / n, qx = Math.round(rx + Math.cos(an) * rr), qy = Math.round(wl - 14 + Math.sin(an) * rr), k = qx * 4096 + qy;
          if (!done.has(k)) { done.add(k); ctx.fillRect(qx, qy, 1, 1); }
        }
        continue;
      }
      if (f.kind === 'splash') {
        ctx.fillStyle = 'rgba(200,225,245,' + (0.7 * (1 - u)).toFixed(3) + ')';
        for (let i = 0; i < 5; i++) {
          const a2 = Math.PI + (i / 4) * Math.PI;
          ctx.fillRect(Math.round(f.x - cam + Math.cos(a2) * (3 + u * 10)), Math.round(wl - 2 - Math.sin(a2) * (2 + u * 7) - u * 6), 1, 2);
        }
        continue;
      }
      const e = u * u * (3 - 2 * u);
      const fx = f.x0 + (f.x1 - f.x0) * e - cam, fy = wl + f.y0 + (f.y1 - f.y0) * e - Math.sin(Math.PI * u) * 26 + Math.sin(u * 22) * 3;
      const flip = Math.floor(f.t * 9) % 3;
      ctx.fillStyle = '#ece4cc';
      if (flip === 0) ctx.fillRect(Math.round(fx) - 2, Math.round(fy), 5, 3);
      else if (flip === 1) ctx.fillRect(Math.round(fx) - 1, Math.round(fy) - 1, 3, 4);
      else ctx.fillRect(Math.round(fx) - 2, Math.round(fy), 5, 1);
      ctx.fillStyle = '#b8ae94'; ctx.fillRect(Math.round(fx), Math.round(fy) + 1, 1, 1);
    }
    for (const s of game.spots) {
      if (s.type !== 'npc') continue;
      const a = s.actor, base = SPR.bases[a.n.base] || SPR.bases.man, f = actorFrame(a);
      drawLit(V, a.x - cam - 6, wl - 20, 12, 20, (ax, ay) => drawSpriteMap(base.frames[f], a.cols, f, ax, ay, a.face < 0));
    }
    // player — sprite-sheet atlas first, compiled pixel maps as fallback
    const IX = johannes.idx || { idle: 0, blink: 6, reach: 5, walk: SPR.johannes.walkFrames };
    let frame = IX.idle;
    if (game.climb) frame = Math.floor(T * 7) % 2 ? IX.reach : IX.idle;
    else if (T < p.reachUntil) frame = IX.reach;
    // one walk frame per WALK_STEP px travelled, so the feet don't slide
    else if (p.moving) frame = IX.walk[Math.floor(p.walkDist / WALK_STEP) % IX.walk.length];
    else frame = (Math.sin(T * 1.4) > 0.92) ? IX.blink : IX.idle;
    const px = Math.round(p.x - cam - 6), py = wl - 20 + Math.round(p.y), flip = p.face < 0;
    drawLit(V, px, py, Math.max(12, AT.fw || 12), Math.max(20, AT.fh || 20), (ax, ay) => {
      if (!drawAtlasFrame(frame, ax, ay, flip)) drawSpriteMap(johannes.frames[frame], johannes.colors, frame, ax, ay, flip);
    });
    if (RM.lampPass) RM.lampPass(ctx, V);   // lamps and lit windows light the ground and passers-by
    if (RM.fx[room]) RM.fx[room](ctx, V);
    drawAtmosphere(ctx, V);   // diegetic weather / time-of-day tint (WP-6)
    // markers: gold = clue or person, pale blue = something to look at, arrow = a door;
    // hidden exits and secrets carry no marker at all — proximity is the reveal (§134)
    if (calm) {
      for (const s of game.spots) {
        const sx = Math.round(s.x - cam);
        if (sx < -10 || sx > WW + 10 || !spotShown(s) || s.kind === 'secret' || s.kind === 'hidden' || spotDone(s)) continue;
        const my = wl - 31 + levelDy(s.level) + Math.round(Math.sin(T * 3 + s.x) * 1.5);
        if (s.kind === 'door') {
          ctx.fillStyle = '#000'; ctx.fillRect(sx - 3, my - 2, 7, 5);
          ctx.fillStyle = '#e8e0d0';
          ctx.fillRect(sx, my - 1, 1, 1); ctx.fillRect(sx - 1, my, 3, 1); ctx.fillRect(sx - 2, my + 1, 5, 1); ctx.fillRect(sx, my + 2, 1, 2);
        } else diamond(sx, my, 2, (s.kind === 'ambience' || s.kind === 'vista' || s.kind === 'overhear') ? '#a8c8e8' : '#e8b84a');
      }
    }
    ctx = gctx;

    // ---- label for what BRUG would use (UI layer, mapped from world px) ----
    const near = calm ? nearestSpot() : null;
    if (near) {
      const k = WS / SCALE;
      const label = spotPrompt(near).toUpperCase();
      setFont(FONT_SMALL);
      const lw = Math.round(ui.measureText(label).width + 10);
      const lx = clamp(Math.round((near.x - cam) * k - lw / 2), 4, LOGW - lw - 4);
      const ly = Math.max(19, Math.round((wl - 34 + levelDy(near.level)) * k) - 14);
      ctx.fillStyle = '#000'; ctx.fillRect(lx - 1, ly - 1, lw + 2, 12);
      ctx.fillStyle = '#2a2410'; ctx.fillRect(lx, ly, lw, 10);
      text(label, lx + lw / 2, ly + 1, FONT_SMALL, '#f4d67c', 'center');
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
    let barTitle = tr('barTitle', { n: pad(game.ch.order) }) + ' · ' + (game.scene === 'main' ? game.ch.place : game.sc.title).toUpperCase();
    setFont(FONT_HEAD);
    if (ui.measureText(barTitle).width > LOGW - 104 - 18) barTitle = tr('barTitle', { n: pad(game.ch.order) });
    text(barTitle, 14, 4, FONT_HEAD, '#c9a227');
    button(LOGW - 104, 2, 62, 13, tr('journal'), false);
    buttons.push({ x: LOGW - 104, y: 2, w: 62, h: 13, fn: toggleJournal });
    button(LOGW - 36, 2, 32, 13, tr('menu'), false);
    buttons.push({ x: LOGW - 36, y: 2, w: 32, h: 13, fn: toggleMenu });
    if (game.fade) {
      const f = game.fade.t;
      ctx.save(); ctx.globalAlpha = clamp(f < FADE ? f / FADE : 2 - f / FADE, 0, 1);
      ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, LOGW, LOGH - CTRL); ctx.restore();
    }
    if (!pz && !journalOpen && !menuOpen) drawControls();
    drawToast();
    drawVignette();
    drawCursor();
  }

  function spotDone(s) {
    if (s.type === 'final' || s.kind === 'door') return false;
    if (s.type === 'npc') return !!game.heard[s.id] && pendingReact(s.npc, s) < 0;
    const S = spotState(s);
    const pzA = (S.st.actions || []).find(a => a.puzzle);
    if (pzA) return !!game.puzzleDone[pzA.puzzle];
    return !!game.seen[s.id + ':' + S.i];
  }

  /* ================= atmosphere (WP-6) ================= */
  // The diegetic clock and sky get one visual preset each, chosen by the
  // chapter's clock.styles / weather.styles. Set only by story actions.
  function drawAtmosphere(ctx, V) {
    if (!game) return;
    const ws = (game.ch.weather && game.ch.weather.styles) || {};
    const ts = (game.ch.clock && game.ch.clock.styles) || {};
    const st = ws[game.weather] || ts[game.tod] || null;
    if (!st) return;
    if (st.kind === 'tint' && st.color) { ctx.fillStyle = st.color; ctx.fillRect(0, 0, V.w, V.h); }
    else if (st.kind === 'rain') {
      if (st.color) { ctx.fillStyle = st.color; ctx.fillRect(0, 0, V.w, V.h); }
      ctx.fillStyle = 'rgba(205,225,255,0.30)';
      const span = V.w + 60;
      for (let i = 0; i < 30; i++) {
        const sp = 120 + noise(i * 3.1) * 90;
        let x = (noise(i * 7.7 + Math.floor(V.t * 2)) * span - V.cam * 0.4 + V.t * 14) % span;
        if (x < 0) x += span;
        const y = (noise(i * 11.3) * V.h + V.t * sp) % V.h;
        ctx.fillRect(Math.round(x), Math.round(y), 1, 5);
      }
    }
  }

  function drawDialog() {
    // Drawn at the top, under the top bar, so the speaker and Johannes stay
    // visible on the walkline below. Height adapts to the space above heads.
    const px = 8, pw = LOGW - 16, py = 20;
    const room = Math.floor((walkline() - 24) * WS / SCALE) - 4 - py;  // keep the speakers' heads visible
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
        if (!pz.sel) { pz.feedback = tr('matchPickFirst'); return; }
        if (pz.matched[pz.sel]) { pz.feedback = tr('matchAlreadyUsed'); return; }
        if (item.id === pz.sel) { pz.feedback = tr('matchSameSide'); return; }
        const pair = conf.solution.find(p => p[0] === pz.sel);
        if (pair && pair[1] === item.id) {
          pz.matched[pz.sel] = item.id; pz.sel = null; pz.feedback = '';
          if (Object.keys(pz.matched).length === conf.solution.length) puzzleSolved();
        } else {
          pz.feedback = conf.wrongFeedback || tr('matchWrong');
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
    text(tr('orderRound', { n: pz.round + 1, total: conf.rounds.length }), px + pw - 10, py + 8, FONT_SMALL, '#6a6478', 'right');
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
      if (pz.slots.length !== n || pz.slots.some(s => !s)) { pz.feedback = tr('orderFillFirst'); return; }
      const ok = pz.slots.every((s, i) => s.id === round.solution[i]);
      if (ok) {
        pz.solvedRounds[pz.round] = true;
        if (pz.round < conf.rounds.length - 1) {
          pz.round++; pz.feedback = '';
          pz.slots = conf.rounds[pz.round].solution.map(() => null);
        } else puzzleSolved();
      } else {
        pz.feedback = round.wrongFeedback || tr('orderWrong');
      }
    } });
    button(bx, by, bw, 14, tr('check'), true);
    if (!pz.feedback && pz.slots.every(s => !s)) pz.feedback = tr('orderHint');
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
    text(tr('slotHint'), x0, yy, FONT_SMALL, '#8a8298');
    const bw = 66, bx = px + pw - 12 - bw, by = py + ph - 20;
    buttons.push({ x: bx, y: by, w: bw, h: 14, fn: () => {
      const ok = pz.slots.every((s, i) => s.opts[s.i] === conf.blanks[i].correct);
      if (ok) puzzleSolved();
      else pz.feedback = conf.wrongFeedback || tr('slotWrong');
    } });
    button(bx, by, bw, 14, tr('check'), true);
    pzFeedback(px, py, ph, '#c8b090', pw - bw - 36, 2, py + ph - 23);
  }

  function drawPzRoute(px, py, pw, ph) {
    const conf = pz.conf;
    const step = conf.steps[pz.step];
    text(tr('routeStep', { n: pz.step + 1, total: conf.steps.length }), px + pw - 10, py + 8, FONT_SMALL, '#6a6478', 'right');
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
          pz.feedback = captured.outcome || tr('routeEmpty');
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
      button(bx, by, bw, 14, tr('cont'), true);
      pzFeedback(px, py, ph, '#8ab08a', pw - bw - 36, maxLines, y0);
    } else {
      pzFeedback(px, py, ph, '#c8b090', pw - 24, maxLines, y0);
    }
  }

  /* ================= journal draw ================= */
  // Note styling per fact class (§147): documented / interpreted / open
  // question are visually distinct and never merged.
  function noteColor(s) {
    const t = String(s);
    if (t.indexOf('ÅBENT') === 0 || t.indexOf('ÅBEN') === 0) return '#e8a08a';
    if (t.indexOf('DOKUMENTERET') >= 0 || t.indexOf('[SØGEPLAN') === 0) return '#c9a227';
    if (t.indexOf('FORTOLKNING') === 0 || t.indexOf('FAMILIEOPLYSNING') === 0) return '#a8c8e8';
    return '#c8c0a8';
  }
  function drawJournal() {
    const pw = LOGW - 20, px = 10, py = 20, ph = Math.min(LOGH - py - 8, 560);
    panel(px, py, pw, ph, '#14121e');
    text(tr('journalTitle'), LOGW / 2, py + 6, FONT_HEAD, '#f4d67c', 'center');
    buttons = [];
    const tabY = py + 18;
    const keep = [tr('buttonKeep', { name: KNAP.name })].concat(save.items.map(i => i.name));
    button(px + 8, tabY, 76, 12, tr('itemsTab'), journalTab === 0);
    buttons.push({ x: px + 8, y: tabY, w: 76, h: 12, fn: () => { journalTab = 0; } });
    button(px + 88, tabY, 58, 12, tr('notesTab'), journalTab === 1);
    buttons.push({ x: px + 88, y: tabY, w: 58, h: 12, fn: () => { journalTab = 1; } });
    button(px + 150, tabY, 58, 12, tr('meetsTab'), journalTab === 2);
    buttons.push({ x: px + 150, y: tabY, w: 58, h: 12, fn: () => { journalTab = 2; } });
    button(px + pw - 42, tabY, 34, 12, tr('close'), false);
    buttons.push({ x: px + pw - 42, y: tabY, w: 34, h: 12, fn: () => { journalOpen = false; } });
    let yy = tabY + 18;
    const bottom = py + ph - 10;
    if (journalTab === 0) {
      // the pocket: what Johannes carries right now, each with where it was
      // found (§46, §146); keepsakes below; collectibles counted (§131)
      let any = false;
      if (game) {
        for (const id of game.inv) {
          const d = itemDef(id);
          let label = d.name + (d.found_at ? ' — ' + d.found_at : '');
          if ((game.worn || []).indexOf(id) >= 0) label += ' · ' + tr('wornTag');
          else if (d.wearable) label += ' · ' + tr('wearableTag');
          if (d.uses > 1) { const left = game.uses[id] != null ? game.uses[id] : d.uses; label += ' · ' + tr('usesCount', { n: left }); }
          for (const l of wrap('• ' + label, pw - 24, FONT_SMALL).slice(0, 2)) { text(l, px + 10, yy, FONT_SMALL, '#f2ead4'); yy += 11; }
          yy += 2; any = true;
        }
        const col = (save.collectibles || {})[game.ch.id];
        if (col && col.length) { text(tr('collectCount', { n: col.length }), px + 10, yy, FONT_SMALL, '#a8c8e8'); yy += 14; any = true; }
        if (any) yy += 4;
      }
      if (!any && !keep.length) text(tr('noItems'), px + 12, yy + 4, FONT_BODY, '#6a6478');
      for (const item of keep.slice(-Math.max(0, Math.floor((bottom - yy) / 13)))) {
        for (const l of wrap('• ' + item, pw - 24, FONT_SMALL).slice(0, 2)) { text(l, px + 10, yy, FONT_SMALL, '#c8c0a8'); yy += 11; }
        yy += 2;
      }
    } else if (journalTab === 1) {
      // unfinished business in Johannes' own voice (§119), then the notes,
      // each styled by its fact class
      const goal = game ? objectiveText() : '';
      if (goal) {
        for (const l of wrap('▸ ' + goal, pw - 24, FONT_SMALL).slice(0, 2)) { text(l, px + 10, yy, FONT_SMALL, '#f4d67c'); yy += 11; }
        yy += 4;
      }
      const list = save.notes.slice(-Math.max(0, Math.floor((bottom - yy) / 13)));
      if (!list.length && !goal) text(tr('noNotes'), px + 12, yy + 4, FONT_BODY, '#6a6478');
      for (const item of list) {
        const c = noteColor(item);
        for (const l of wrap('• ' + item, pw - 24, FONT_SMALL).slice(0, 2)) { text(l, px + 10, yy, FONT_SMALL, c); yy += 11; }
        yy += 2;
      }
    } else {
      // people met (§136): a colour swatch from their look, their name, one line
      const all = Object.values(save.met || {});
      const list = game ? all.filter(m => m.ch === game.ch.id) : all;
      if (!list.length) text(tr('noMeets'), px + 12, yy + 4, FONT_BODY, '#6a6478');
      for (const m of list.slice(-Math.max(0, Math.floor((bottom - yy) / 16)))) {
        ctx.fillStyle = '#000'; ctx.fillRect(px + 10, yy - 1, 9, 14);
        ctx.fillStyle = m.look.hair || '#3a2c20'; ctx.fillRect(px + 11, yy, 7, 5);
        ctx.fillStyle = m.look.cloth || '#5a5a6a'; ctx.fillRect(px + 11, yy + 5, 7, 6);
        text(m.name, px + 24, yy, FONT_SMALL, '#f2ead4');
        yy += 9;
        if (m.line) {
          for (const l of wrap(m.line, pw - 44, FONT_SMALL).slice(0, 1)) { text(l, px + 24, yy, FONT_SMALL, '#8a8298'); yy += 10; }
        }
        yy += 4;
      }
    }
  }

  /* ================= main loop ================= */
  function draw() {
    buttons = [];
    const wv = mode === 'play' ? 'visible' : 'hidden';
    if (worldCv.style.visibility !== wv) worldCv.style.visibility = wv;
    ui.clearRect(0, 0, LOGW, LOGH);
    if (mode === 'boot') drawBoot();
    else if (mode === 'title') drawTitle();
    else if (mode === 'select') drawSelect();
    else if (mode === 'orient') drawOrient();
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
    player: () => (game ? { x: Math.round(game.player.x), cam: Math.round(game.cam), face: game.player.face } : null),
    scene: () => (game ? game.scene : null),
    goto: (id, x) => (game ? enterScene(id, x) : false),
    use: () => interactNearest(),
    near: () => { const s = nearestSpot(); return s ? s.id : null; },
    orient: (o) => chooseOrient(o),
    actors: () => (game ? game.spots.filter(s => s.type === 'npc').map(s => ({ id: s.id, x: Math.round(s.x), face: s.actor.face, moving: s.actor.moving })) : []),
    critters: () => (game ? game.critters.map(c => ({ type: c.type, x: Math.round(c.x) })) : []),
    enter: (i) => { if (CHAPTERS[i]) beginPlay(CHAPTERS[i]); },
    warp: (x) => { if (game) { game.player.x = clamp(x, 24, game.ww - 24); game.player.tx = game.player.x; } },
    atlas: () => ({ ready: AT.ready, n: AT.n, fw: AT.fw, fh: AT.fh }),
    view: () => ({ w: LOGW, h: LOGH, scale: SCALE, wl: walkline(), touch: TOUCH, ws: WS, ww: WW, wh: WH, ctrl: CTRL, rot: ROT, portrait: PORTRAIT }),
    spots: () => (game ? game.spots.map(s => ({ id: s.id, type: s.type, kind: s.kind, x: Math.round(s.x), seen: !!game.seen[s.id] })) : []),
    buttons: () => buttons.map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h, hold: b.hold || null })),
    dialog: () => (dlg ? { who: dlg.who, i: dlg.i, n: dlg.lines.length } : null),
    toast: () => (toast && T <= toastUntil ? toast : ''),
    inv: () => (game ? ['knap'].concat(game.inv) : []),
    flags: () => (game ? Object.keys(game.flags) : []),
    worn: () => (game ? game.worn.slice() : []),
    state: () => (game ? { tod: game.tod, weather: game.weather, worn: game.worn.slice(), stuck: game.stuck } : null),
    collect: () => save.collectibles || {},
    meets: () => Object.keys(save.met || {}),
    give: (id) => game && give(id),
    flag: (f) => { if (game) game.flags[f] = true; },
    level: () => (game ? { lvl: game.player.lvl, y: Math.round(game.player.y), climbing: !!game.climb } : null),
    goal: () => (game ? objectiveText() : ''),
    lookAt: (id) => game && lookAt(id)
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
