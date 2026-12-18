import { S, held, tr } from './state.js';
import { advanceDialog } from './dialog.js';
import { FONT_SMALL, clamp, panel, setFont, text, wrap } from './draw.js';
import { hitButton, interactNearest, nearestSpot } from './input.js';
import { ui } from './screen.js';
import { drawIcon, iconSize, lookAt } from './story.js';

/* ================= draw: shared chrome ================= */
export function drawCursor() {
  if (S.TOUCH || !S.pointer.active || S.pointer.x < 0) return;
  const x = Math.round(S.pointer.x), y = Math.round(S.pointer.y);
  const over = hitButton(S.buttons, x, y);
  ui.fillStyle = over ? '#f4d67c' : '#e8e0d0';
  if (over) { ui.fillRect(x - 3, y - 3, 7, 7); ui.fillStyle = '#241c08'; ui.fillRect(x - 1, y - 1, 3, 3); }
  else { ui.fillRect(x, y, 5, 3); ui.fillRect(x, y, 3, 5); ui.fillRect(x + 1, y + 1, 1, 1); }
}

export function drawToast() {
  if (!S.toast || S.T > S.toastUntil) return;
  if (S.mode === 'play' && (S.dlg || S.pz || S.journalOpen || S.menuOpen)) return;
  const lines = wrap(S.toast, S.LOGW - 44, FONT_SMALL);
  let tw = 0;
  for (const l of lines) tw = Math.max(tw, ui.measureText(l).width);
  tw = Math.min(S.LOGW - 20, tw + 26);
  const th = lines.length * 11 + 7;
  const x = Math.round((S.LOGW - tw) / 2), y = 18;
  panel(x, y, Math.round(tw), th, '#14121e');
  let yy = y + 4;
  for (const l of lines) { text(l, S.LOGW / 2, yy, FONT_SMALL, '#f4d67c', 'center'); yy += 11; }
}

export function drawVignette() {
  S.ctx.fillStyle = 'rgba(5,4,10,0.5)';
  S.ctx.fillRect(0, 0, S.LOGW, 2); S.ctx.fillRect(0, S.LOGH - 2, S.LOGW, 2);
  S.ctx.fillRect(0, 0, 2, S.LOGH); S.ctx.fillRect(S.LOGW - 2, 0, 2, S.LOGH);
}

/* ================= control bar (always shown in play) ================= */
function padBtn(x, y, w, h, label, active, fn, hold) {
  S.ctx.fillStyle = '#000'; S.ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  S.ctx.fillStyle = active ? '#c9a227' : '#16131f';
  S.ctx.fillRect(x, y, w, h);
  S.ctx.fillStyle = active ? '#f4d67c' : 'rgba(201,162,39,0.9)';
  S.ctx.fillRect(x, y, w, 1); S.ctx.fillRect(x, y + h - 1, w, 1); S.ctx.fillRect(x, y, 1, h); S.ctx.fillRect(x + w - 1, y, 1, h);
  text(label, x + w / 2, y + Math.floor(h / 2 - 5), FONT_SMALL, active ? '#241c08' : '#f2e4b8', 'center');
  S.buttons.push({ x, y, w, h, fn, hold });
}
export function drawControls() {
  const top = S.LOGH - S.CTRL, bh = 22, gy = top + 4, bw = 40;
  const x0 = 6 + S.SAFE.l, x1 = S.LOGW - 6 - S.SAFE.r;
  S.ctx.fillStyle = '#0b0a12'; S.ctx.fillRect(0, top, S.LOGW, S.CTRL);
  S.ctx.fillStyle = '#2e2a3c'; S.ctx.fillRect(0, top, S.LOGW, 1);
  let hint;
  if (S.dlg) {
    padBtn(x1 - 62, gy, 62, bh, '▶', false, () => advanceDialog());
    hint = tr('keysDialog');
  } else {
    padBtn(x0, gy, bw, bh, '◀', held('L'), null, 'L');
    padBtn(x0 + bw + 4, gy, bw, bh, '▶', held('R'), null, 'R');
    const near = nearestSpot();
    padBtn(x1 - 62, gy, 62, bh, tr('use'), !!near && Math.sin(S.T * 5) > -0.6, () => interactNearest());
    hint = tr('keysPlay');
  }
  // the pocket: what Johannes carries, between the walk buttons and BRUG;
  // tapping an object makes him look at it
  const pl = x0 + bw * 2 + 10, pr = x1 - 66;
  let used = 0;
  if (S.game && !S.dlg) {
    const inv = ['knap'].concat(S.game.inv);
    const sw = clamp(Math.floor((pr - pl + 2) / inv.length) - 2, 13, 18);   // slots shrink on narrow phones
    const n = Math.min(inv.length, Math.floor((pr - pl + 2) / (sw + 2)));
    const sx0 = Math.round((pl + pr) / 2 - (n * (sw + 2) - 2) / 2);
    for (let i = 0; i < n; i++) {
      const id = inv[i], x = sx0 + i * (sw + 2), z = iconSize(id);
      S.ctx.fillStyle = '#000'; S.ctx.fillRect(x - 1, gy - 1, sw + 2, bh + 2);
      S.ctx.fillStyle = '#16141f'; S.ctx.fillRect(x, gy, sw, bh);
      S.ctx.fillStyle = S.game.worn && S.game.worn.indexOf(id) >= 0 ? '#5a7a4a' : (i === inv.length - 1 && S.T < S.toastUntil && /^I LOMMEN/.test(S.toast) ? '#c9a227' : '#3a3450');
      S.ctx.fillRect(x, gy, sw, 1); S.ctx.fillRect(x, gy + bh - 1, sw, 1); S.ctx.fillRect(x, gy, 1, bh); S.ctx.fillRect(x + sw - 1, gy, 1, bh);
      drawIcon(S.ctx, id, x + Math.floor((sw - z.w) / 2), gy + Math.floor((bh - z.h) / 2));
      S.buttons.push({ x, y: gy, w: sw, h: bh, fn: (function (id) { return function () { lookAt(id); }; })(id) });
    }
    used = n ? n * (sw + 2) + 4 : 0;
  }
  if (!S.TOUCH && !used) {
    setFont(FONT_SMALL);
    if (ui.measureText(hint).width < pr - pl) text(hint, (pl + pr) / 2, gy + 6, FONT_SMALL, '#6a6478', 'center');
  }
}
