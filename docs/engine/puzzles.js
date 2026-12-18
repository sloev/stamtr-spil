import { S, showToast, tr } from './state.js';
import { say } from './dialog.js';
import { FONT_BODY, FONT_HEAD, FONT_SMALL, button, clamp, panel, setFont, text, wrap } from './draw.js';
import { persist } from './save.js';
import { ui } from './screen.js';

/* ================= puzzles ================= */
S.pz = null;
export function openPuzzle(id, then) {
  const conf = (S.game.ch.puzzles || {})[id];
  if (!conf) { if (then) then(); return; }
  if (S.game.puzzleDone[id]) { say('Johannes', [tr('alreadySeen')], () => { if (then) then(); }); return; }
  S.pz = { id, conf, then: then || null };
  if (conf.type === 'match') {
    S.pz.sel = null; S.pz.matched = {}; S.pz.feedback = conf.brief || '';
  } else if (conf.type === 'order') {
    S.pz.round = 0; S.pz.slots = conf.rounds[0].solution.map(() => null); S.pz.feedback = ''; S.pz.solvedRounds = {};
  } else if (conf.type === 'slot') {
    S.pz.slots = conf.blanks.map(b => ({ opts: b.options, i: (b.options.indexOf(b.correct) + 1) % b.options.length }));
    S.pz.feedback = '';
  } else if (conf.type === 'route') {
    S.pz.step = 0; S.pz.feedback = '';
  }
}
function puzzleSolved() {
  const conf = S.pz.conf, id = S.pz.id, then = S.pz.then;
  S.game.puzzleDone[id] = true;
  S.pz = null;
  const finish = () => {
    if (conf.note && !S.save.notes.includes(conf.note)) { S.save.notes.push(conf.note); persist(); }
    showToast(tr('notedToast'), 2200);
    if (then) then(); else S.game.acting = false;
  };
  say(conf.successWho || 'Johannes', conf.success || [tr('defaultSuccess')], finish);
}

/* ================= puzzles draw + tap ================= */
export function drawPuzzle() {
  const conf = S.pz.conf;
  const pw = S.LOGW - 14, px = 7;
  const py = 20, ph = Math.min(S.LOGH - py - 8, 560);
  panel(px, py, pw, ph, '#12101c');
  text(conf.title.toUpperCase(), S.LOGW / 2, py + 6, FONT_HEAD, '#f4d67c', 'center');
  S.buttons = [];
  if (conf.type === 'match') drawPzMatch(px, py, pw, ph);
  else if (conf.type === 'order') drawPzOrder(px, py, pw, ph);
  else if (conf.type === 'slot') drawPzSlot(px, py, pw, ph);
  else if (conf.type === 'route') drawPzRoute(px, py, pw, ph);
}

function pzFeedback(px, py, ph, color, wrapW, maxLines, y0) {
  if (!S.pz.feedback) return;
  const lines = wrap(S.pz.feedback, wrapW || ((S.LOGW - 14) - 24), FONT_SMALL).slice(0, maxLines || 2);
  let yy = (y0 !== undefined) ? y0 : py + ph - 26;
  for (const l of lines) { text(l, px + 12, yy, FONT_SMALL, color || '#c8c0a8'); yy += 11; }
}

function drawPzMatch(px, py, pw, ph) {
  const conf = S.pz.conf;
  const L = conf.left, R = conf.right;
  const colW = (pw - 36) / 2;
  const rowH = Math.min(30, Math.floor((ph - 66) / Math.max(L.length, R.length)));
  const topY = py + 20;
  // left column
  for (let i = 0; i < L.length; i++) {
    const item = L[i], y = topY + i * (rowH + 6);
    const sel = S.pz.sel === item.id;
    const done = S.pz.matched[item.id];
    drawPzChip(px + 12, y, colW, rowH, item.label, done ? '#2e4a2e' : sel ? '#3a2e10' : '#1c1828', done ? '#7ab06a' : sel ? '#f4d67c' : '#4a4460');
    S.buttons.push({ x: px + 12, y, w: colW, h: rowH, fn: (function (id) { return function () { S.pz.sel = id; }; })(item.id) });
  }
  // right column
  const rx = px + pw - colW - 12;
  for (let i = 0; i < R.length; i++) {
    const item = R[i], y = topY + i * (rowH + 6);
    const matchedBy = Object.keys(S.pz.matched).find(k => S.pz.matched[k] === item.id);
    const done = !!matchedBy;
    drawPzChip(rx, y, colW, rowH, item.label, done ? '#2e4a2e' : '#1c1828', done ? '#7ab06a' : '#4a4460');
    S.buttons.push({ x: rx, y, w: colW, h: rowH, fn: (function (item) { return function () {
      if (!S.pz.sel) { S.pz.feedback = tr('matchPickFirst'); return; }
      if (S.pz.matched[S.pz.sel]) { S.pz.feedback = tr('matchAlreadyUsed'); return; }
      if (item.id === S.pz.sel) { S.pz.feedback = tr('matchSameSide'); return; }
      const pair = conf.solution.find(p => p[0] === S.pz.sel);
      if (pair && pair[1] === item.id) {
        S.pz.matched[S.pz.sel] = item.id; S.pz.sel = null; S.pz.feedback = '';
        if (Object.keys(S.pz.matched).length === conf.solution.length) puzzleSolved();
      } else {
        S.pz.feedback = conf.wrongFeedback || tr('matchWrong');
      }
    }; })(item) });
  }
  // connectors
  for (const [lid, rid] of Object.entries(S.pz.matched)) {
    const li = L.findIndex(x => x.id === lid), ri = R.findIndex(x => x.id === rid);
    const x1 = px + 12 + colW, x2 = rx, y1 = topY + li * (rowH + 6) + rowH / 2, y2 = topY + ri * (rowH + 6) + rowH / 2;
    S.ctx.strokeStyle = '#7ab06a'; S.ctx.beginPath();
    S.ctx.moveTo(x1, y1); S.ctx.lineTo((x1 + x2) / 2, y1); S.ctx.lineTo((x1 + x2) / 2, y2); S.ctx.lineTo(x2, y2); S.ctx.stroke();
  }
  pzFeedback(px, py, ph);
}
function drawPzChip(x, y, w, h, label, bg, border, color) {
  S.ctx.fillStyle = '#000'; S.ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  S.ctx.fillStyle = bg; S.ctx.fillRect(x, y, w, h);
  S.ctx.fillStyle = border; S.ctx.fillRect(x, y, w, 1); S.ctx.fillRect(x, y + h - 1, w, 1); S.ctx.fillRect(x, y, 1, h); S.ctx.fillRect(x + w - 1, y, 1, h);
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
  const conf = S.pz.conf;
  const round = conf.rounds[S.pz.round];
  const n = round.solution.length;
  text(tr('orderRound', { n: S.pz.round + 1, total: conf.rounds.length }), px + pw - 10, py + 8, FONT_SMALL, '#6a6478', 'right');
  const prompt = wrap(round.prompt.toUpperCase(), pw - 24, FONT_SMALL).slice(0, 2);
  let yy = py + 19;
  for (const l of prompt) { text(l, S.LOGW / 2, yy, FONT_SMALL, '#c8c0a8', 'center'); yy += 10; }
  const top = yy + 4, bottom = py + ph - 26;
  const gap = 3;
  const rows = Math.max(n, round.cards.length);
  const rowH = clamp(Math.floor((bottom - top - (rows - 1) * gap) / rows), 12, 30);
  const colW = Math.floor((pw - 24 - 8) / 2);
  const lx = px + 12, rx = px + pw - 12 - colW;
  for (let i = 0; i < n; i++) {
    const y = top + i * (rowH + gap);
    const filled = S.pz.slots[i];
    drawPzChip(lx, y, colW, rowH, (i + 1) + '. ' + (filled ? filled.label : '…'),
      filled ? '#231e34' : '#100e18', filled ? '#f4d67c' : '#2e2a3c', filled ? '#e8e0d0' : '#6a6478');
    if (filled) S.buttons.push({ x: lx, y, w: colW, h: rowH, fn: (function (i) { return function () { S.pz.slots[i] = null; S.pz.feedback = ''; }; })(i) });
  }
  round.cards.forEach((c, i) => {
    const y = top + i * (rowH + gap);
    const used = S.pz.slots.includes(c);
    drawPzChip(rx, y, colW, rowH, c.label, used ? '#0e0c16' : '#231e34', used ? '#2e2a3c' : '#5a5470', used ? '#4a4658' : '#e8e0d0');
    if (!used) S.buttons.push({ x: rx, y, w: colW, h: rowH, fn: (function (c) { return function () {
      const empty = S.pz.slots.findIndex(s => !s);
      if (empty >= 0) { S.pz.slots[empty] = c; S.pz.feedback = ''; }
    }; })(c) });
  });
  const bw = 66, bx = px + pw - 12 - bw, by = py + ph - 20;
  S.buttons.push({ x: bx, y: by, w: bw, h: 14, fn: () => {
    if (S.pz.slots.length !== n || S.pz.slots.some(s => !s)) { S.pz.feedback = tr('orderFillFirst'); return; }
    const ok = S.pz.slots.every((s, i) => s.id === round.solution[i]);
    if (ok) {
      S.pz.solvedRounds[S.pz.round] = true;
      if (S.pz.round < conf.rounds.length - 1) {
        S.pz.round++; S.pz.feedback = '';
        S.pz.slots = conf.rounds[S.pz.round].solution.map(() => null);
      } else puzzleSolved();
    } else {
      S.pz.feedback = round.wrongFeedback || tr('orderWrong');
    }
  } });
  button(bx, by, bw, 14, tr('check'), true);
  if (!S.pz.feedback && S.pz.slots.every(s => !s)) S.pz.feedback = tr('orderHint');
  pzFeedback(px, py, ph, '#c8c0a8', pw - bw - 36, 2, py + ph - 23);
}

function drawPzSlot(px, py, pw, ph) {
  // The facsimile (conf.brief) is shown as a paper card; the template flows
  // as words and tappable fields that wrap together like a sentence.
  const conf = S.pz.conf;
  const maxX = px + pw - 12, x0 = px + 12;
  let yy = py + 20;
  if (conf.brief) {
    const bl = wrap(conf.brief, pw - 36, FONT_SMALL).slice(0, 4);
    const bh = bl.length * 10 + 6;
    S.ctx.fillStyle = '#000'; S.ctx.fillRect(x0 - 1, yy - 1, pw - 22, bh + 2);
    S.ctx.fillStyle = '#e8dcc0'; S.ctx.fillRect(x0, yy, pw - 24, bh);
    S.ctx.fillStyle = '#c8b890'; S.ctx.fillRect(x0, yy + bh - 1, pw - 24, 1);
    let by0 = yy + 3;
    for (const l of bl) { text(l, x0 + 6, by0, FONT_SMALL, '#3a2c1c'); by0 += 10; }
    yy += bh + 6;
  }
  S.buttons = [];
  const LH = 17;
  let x = x0;
  const parts = String(conf.template).split(/(\{\d\})/);
  setFont(FONT_BODY);
  const spaceW = ui.measureText(' ').width;
  for (const part of parts) {
    const m = part.match(/^\{(\d)\}$/);
    if (m) {
      const idx = +m[1], slot = S.pz.slots[idx];
      const label = slot.opts[slot.i];
      setFont(FONT_BODY);
      const w = Math.min(maxX - x0, Math.max(36, Math.ceil(ui.measureText(label).width) + 12));
      if (x > x0 && x + w > maxX) { x = x0; yy += LH; }
      S.ctx.fillStyle = '#000'; S.ctx.fillRect(x - 1, yy - 1, w + 2, 17);
      S.ctx.fillStyle = '#231e34'; S.ctx.fillRect(x, yy, w, 15);
      S.ctx.fillStyle = '#f4d67c'; S.ctx.fillRect(x, yy + 14, w, 1);
      text(label, x + w / 2, yy, FONT_BODY, '#f4d67c', 'center');
      S.buttons.push({ x, y: yy - 1, w, h: 17, fn: () => {
        const s2 = S.pz.slots[idx];
        s2.i = (s2.i + 1) % s2.opts.length;
        S.pz.feedback = '';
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
  S.buttons.push({ x: bx, y: by, w: bw, h: 14, fn: () => {
    const ok = S.pz.slots.every((s, i) => s.opts[s.i] === conf.blanks[i].correct);
    if (ok) puzzleSolved();
    else S.pz.feedback = conf.wrongFeedback || tr('slotWrong');
  } });
  button(bx, by, bw, 14, tr('check'), true);
  pzFeedback(px, py, ph, '#c8b090', pw - bw - 36, 2, py + ph - 23);
}

function drawPzRoute(px, py, pw, ph) {
  const conf = S.pz.conf;
  const step = conf.steps[S.pz.step];
  text(tr('routeStep', { n: S.pz.step + 1, total: conf.steps.length }), px + pw - 10, py + 8, FONT_SMALL, '#6a6478', 'right');
  const lines = wrap(step.prompt, pw - 24, FONT_BODY).slice(0, 2);
  let yy = py + 20;
  for (const l of lines) { text(l, px + 12, yy, FONT_BODY, '#e8e0d0'); yy += 13; }
  yy += 4;
  // one-line options get short chips, so the outcome text below has room
  setFont(FONT_SMALL);
  const oneLine = step.options.every(o => ui.measureText(o.label).width <= pw - 32);
  const ch = oneLine ? 16 : 20;
  for (const opt of step.options) {
    const chosen = S.pz.chosen;
    const bg = chosen === opt.id ? (opt.correct ? '#2e4a2e' : '#4a2418') : '#1c1828';
    drawPzChip(px + 12, yy, pw - 24, ch, opt.label, bg, chosen === opt.id ? (opt.correct ? '#7ab06a' : '#c96a4a') : '#4a4460');
    const captured = opt;
    S.buttons.push({ x: px + 12, y: yy, w: pw - 24, h: ch, fn: () => {
      S.pz.chosen = captured.id;
      if (captured.correct) {
        S.pz.feedback = captured.outcome || '';
        S.pz.pendingAdvance = true;
      } else {
        S.pz.feedback = captured.outcome || tr('routeEmpty');
        S.pz.pendingAdvance = false;
      }
    } });
    yy += ch + 3;
  }
  const y0 = yy + 2, maxLines = Math.max(2, Math.floor((py + ph - 4 - y0) / 11));
  if (S.pz.pendingAdvance) {
    const bw = 66, bx = px + pw - 12 - bw, by = py + ph - 20;
    S.buttons.push({ x: bx, y: by, w: bw, h: 14, fn: () => {
      S.pz.pendingAdvance = false; S.pz.chosen = null;
      if (S.pz.step < conf.steps.length - 1) { S.pz.step++; S.pz.feedback = ''; }
      else puzzleSolved();
    } });
    button(bx, by, bw, 14, tr('cont'), true);
    pzFeedback(px, py, ph, '#8ab08a', pw - bw - 36, maxLines, y0);
  } else {
    pzFeedback(px, py, ph, '#c8b090', pw - 24, maxLines, y0);
  }
}
