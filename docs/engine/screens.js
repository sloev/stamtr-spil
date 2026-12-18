import { CHAPTERS, RM, S, showToast, tr } from './state.js';
import { beginPlay, chapterStatus, pad } from './chapters.js';
import { FONT_BODY, FONT_HEAD, FONT_SMALL, button, clamp, diamond, noise, panel, setFont, text, wrap } from './draw.js';
import { drawToast, drawVignette } from './hud.js';
import { CAN_FS } from './input.js';
import { SAVE_KEY, loadSave } from './save.js';
import { titleLine } from './scenes.js';
import { ui } from './screen.js';

/* ================= draw: screens ================= */
export function drawBoot() {
  S.ctx.fillStyle = '#050508'; S.ctx.fillRect(0, 0, S.LOGW, S.LOGH);
  text('SPOR', S.LOGW / 2, S.LOGH / 2 - 6, FONT_HEAD, '#c9a227', 'center');
}

export function drawTitle() {
  const V = { w: S.LOGW, h: S.LOGH, wl: titleLine(), horizon: Math.max(60, titleLine() - 80), cam: 0, t: S.T, noise };
  RM.title(S.ctx, V);
  // logo
  text('SPOR', S.LOGW / 2 + 1, S.LOGH * 0.2 + 2, '22px "Press Start 2P", monospace', '#000000', 'center');
  text('SPOR', S.LOGW / 2, S.LOGH * 0.2, '22px "Press Start 2P", monospace', '#f4d67c', 'center');
  text(tr('subtitle'), S.LOGW / 2, S.LOGH * 0.2 + 30, FONT_SMALL, '#d8c8a8', 'center');
  // star mark
  diamond(Math.round(S.LOGW / 2), Math.round(S.LOGH * 0.2 - 16), 3, '#f4d67c');
  if (Math.sin(S.T * 2.4) > -0.2) text(tr('start'), S.LOGW / 2, S.LOGH - 34, FONT_HEAD, '#fff2cc', 'center');
  text(tr('basedOn'), S.LOGW / 2, S.LOGH - 16, '8px VT323, monospace', '#8a8298', 'center');
  // iPhone Safari has no fullscreen API for pages: point to the home-screen app instead
  const standalone = navigator.standalone || (typeof matchMedia === 'function' && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches);
  if (S.TOUCH && !CAN_FS && !standalone) text(tr('iosTip'), S.LOGW / 2, S.LOGH - 50, FONT_SMALL, '#b8b0c8', 'center');
  drawVignette();
}

export function drawSelect() {
  S.ctx.fillStyle = '#0d0b14'; S.ctx.fillRect(0, 0, S.LOGW, S.LOGH);
  // backdrop pattern
  for (let i = 0; i < 40; i++) {
    const n1 = noise(i * 3.3), n2 = noise(i * 7.7);
    S.ctx.fillStyle = 'rgba(200,180,140,0.04)';
    S.ctx.fillRect(Math.floor(n1 * S.LOGW), Math.floor(n2 * S.LOGH), 2, 2);
  }
  diamond(Math.round(S.LOGW / 2), 14, 3, '#c9a227');
  text(tr('select'), S.LOGW / 2, 24, FONT_HEAD, '#f4d67c', 'center');
  text(tr('selectHint'), S.LOGW / 2, 40, FONT_SMALL, '#9a92a8', 'center');
  S.buttons = [];
  const topY = 54;
  const rowH = clamp(Math.floor((S.LOGH - topY - 22) / Math.max(1, CHAPTERS.length)), 26, 32);
  for (let i = 0; i < CHAPTERS.length; i++) {
    const ch = CHAPTERS[i], st = chapterStatus(i);
    const y = topY + i * rowH;
    const x = 14, w = S.LOGW - 28, h = 24;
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
    S.buttons.push({ x, y, w, h, fn: (function (idx) { return function () { selectChapter(idx); }; })(i) });
  }
  // reset
  const ry = topY + CHAPTERS.length * rowH + 2;
  button(S.LOGW / 2 - 48, ry, 96, 13, S.resetArmed ? tr('resetConfirm') : tr('reset'), S.resetArmed);
  S.buttons.push({ x: S.LOGW / 2 - 48, y: ry, w: 96, h: 13, fn: () => {
    if (!S.resetArmed) { S.resetArmed = true; showToast(tr('resetAgainToast'), 2000); }
    else { localStorage.removeItem(SAVE_KEY); S.save = loadSave(); S.resetArmed = false; showToast(tr('resetDoneToast'), 2000); }
  } });
  drawVignette(); drawToast();
}

export function selectChapter(i) {
  if (chapterStatus(i) === 'locked') { showToast(tr('lockedToast'), 2200); return; }
  const ch = CHAPTERS[i];
  S.mode = 'card';
  S.card = {
    title: tr('chapterCard', { n: pad(ch.order) }), sub: ch.title,
    meta: ch.place.toUpperCase() + ' · ' + ch.date.toUpperCase(),
    lines: ch.intro || [],
    btn: tr('enter'),
    onBtn: () => beginPlay(ch)
  };
}

// Ignore input for a moment after a card appears, so the key press or tap
// that closed the previous dialog doesn't skip the epilogue/intro unseen.
export function cardReady() { return !!(S.card && S.card.onTap && S.card._shownAt !== undefined && S.T - S.card._shownAt > 0.35); }
export function drawCard() {
  if (S.card._shownAt === undefined) S.card._shownAt = S.T;
  S.ctx.fillStyle = '#0d0b14'; S.ctx.fillRect(0, 0, S.LOGW, S.LOGH);
  const pw = Math.min(S.LOGW - 16, 300), px = (S.LOGW - pw) / 2;
  if (!S.card._wrapped) {
    S.card._wrapped = [];
    for (const l of (S.card.lines || [])) {
      if (l === '——') { S.card._wrapped.push({ gap: true }); continue; }
      for (const wl of wrap(l, pw - 24, FONT_BODY)) S.card._wrapped.push({ t: wl });
    }
    S.card._page = 0;
  }
  const subLines = S.card.sub ? wrap(S.card.sub, pw - 24, FONT_HEAD) : [];
  const hasButtons = !!S.card.buttons;
  const headerH = 30 + subLines.length * 12 + (S.card.meta ? 14 : 0);
  const availH = S.LOGH - 12 - headerH - (hasButtons ? S.card.buttons.length * 19 + 12 : 30);
  const perPage = Math.max(4, Math.floor(availH / 15));
  const totalPages = hasButtons ? 1 : Math.max(1, Math.ceil(S.card._wrapped.length / perPage));
  if (S.card._page >= totalPages) S.card._page = totalPages - 1;
  const page = S.card._wrapped.slice(S.card._page * perPage, S.card._page * perPage + perPage);
  let ph = headerH + (hasButtons ? page.length * 15 + S.card.buttons.length * 19 + 14 : page.length * 15 + 28);
  ph = Math.min(ph + 2, S.LOGH - 10);
  const py = Math.max(8, Math.floor((S.LOGH - ph) / 2));
  panel(px, py, pw, Math.round(ph), '#14121e');
  text(S.card.title || '', S.LOGW / 2, py + 8, FONT_HEAD, '#c9a227', 'center');
  let yy = py + 22;
  for (const s of subLines) { text(s, S.LOGW / 2, yy, FONT_HEAD, '#f2ead4', 'center'); yy += 12; }
  if (S.card.meta) { text(S.card.meta, S.LOGW / 2, yy + 1, FONT_SMALL, '#9a92a8', 'center'); yy += 14; }
  yy += 4;
  for (const w of page) {
    if (w.gap) { yy += 6; continue; }
    text(w.t, px + 12, yy, FONT_BODY, '#e8e0d0'); yy += 15;
  }
  S.card.onTap = () => {
    if (S.card._page < totalPages - 1) { S.card._page++; return; }
    const f = S.card.onBtn; S.card = null; f && f();
  };
  if (hasButtons) {
    S.buttons = [];
    let byy = yy + 6;
    for (const b of S.card.buttons) {
      const bx2 = (S.LOGW - 150) / 2;
      button(bx2, byy, 150, 15, b.label, false);
      S.buttons.push({ x: bx2, y: byy, w: 150, h: 15, fn: b.fn });
      byy += 19;
    }
  } else {
    const last = S.card._page >= totalPages - 1;
    const bw = 120, bx = (S.LOGW - bw) / 2, by = py + ph - 22;
    if (Math.sin(S.T * 2.4) > -0.2 || last) button(bx, by, bw, 15, last ? (S.card.btn || tr('cont')) : tr('more'), true);
    if (!last) text((S.card._page + 1) + '/' + totalPages, S.LOGW / 2, py + ph + 1, FONT_SMALL, '#6a6478', 'center');
  }
  drawVignette();
}
