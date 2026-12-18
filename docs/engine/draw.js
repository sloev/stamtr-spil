import { S } from './state.js';
import { ui } from './screen.js';

/* ================= helpers ================= */
export function noise(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export const FONT_BODY = '14px VT323, monospace';
export const FONT_SMALL = '10px VT323, monospace';
export const FONT_HEAD = '8px "Press Start 2P", monospace';
export function setFont(f) { ui.font = f; }
export function wrap(text, maxW, font) {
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
export function text(str, x, y, font, color, align) {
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
export function panel(x, y, w, h, bg, border) {
  const b = border || '#c9a227', dark = border && border !== '#c9a227' ? '#1a1724' : '#6e5a1c';
  S.ctx.fillStyle = '#000000';
  S.ctx.fillRect(x - 1, y - 2, w + 2, h + 4); S.ctx.fillRect(x - 2, y - 1, w + 4, h + 2);
  S.ctx.fillStyle = bg || '#14121e'; S.ctx.fillRect(x, y, w, h);
  S.ctx.fillStyle = b;
  S.ctx.fillRect(x + 1, y, w - 2, 1); S.ctx.fillRect(x + 1, y + h - 1, w - 2, 1);
  S.ctx.fillRect(x, y + 1, 1, h - 2); S.ctx.fillRect(x + w - 1, y + 1, 1, h - 2);
  S.ctx.fillStyle = dark;   // inner rule, and the shaded bottom/right of the gold
  S.ctx.fillRect(x + 1, y + h - 2, w - 2, 1); S.ctx.fillRect(x + w - 2, y + 1, 1, h - 2);
  S.ctx.fillStyle = '#3a3648'; S.ctx.fillRect(x + 2, y + 1, w - 4, 1);
  if (w > 24 && h > 14) {   // corner rivets
    S.ctx.fillStyle = b;
    for (const [cx, cy] of [[x + 3, y + 3], [x + w - 4, y + 3], [x + 3, y + h - 4], [x + w - 4, y + h - 4]]) S.ctx.fillRect(cx, cy, 1, 1);
  }
}
export function button(x, y, w, h, label, active) {
  S.ctx.fillStyle = '#000'; S.ctx.fillRect(x, y - 1, w, h + 3); S.ctx.fillRect(x - 1, y, w + 2, h + 1);
  S.ctx.fillStyle = active ? '#c9a227' : '#1e1a2e'; S.ctx.fillRect(x, y, w, h);
  S.ctx.fillStyle = active ? '#f4d67c' : '#3a3450';
  S.ctx.fillRect(x + 1, y, w - 2, 1); S.ctx.fillRect(x, y + 1, 1, h - 2);   // lit top and left
  S.ctx.fillStyle = active ? '#8a6a14' : '#2a2640';
  S.ctx.fillRect(x + 1, y + h - 1, w - 2, 1); S.ctx.fillRect(x + w - 1, y + 1, 1, h - 2);   // shaded bottom and right
  text(label, x + w / 2, y + Math.floor(h / 2 - 3), FONT_SMALL, active ? '#241c08' : '#e8dfc8', 'center');
  return { x, y, w, h };
}
export function diamond(x, y, size, color) {
  S.ctx.fillStyle = color;
  for (let i = 0; i < size; i++) { S.ctx.fillRect(x - i, y + i, i * 2 + 1, 1); }
  for (let i = size - 2; i >= 0; i--) { S.ctx.fillRect(x - i, y + 2 * size - 2 - i, i * 2 + 1, 1); }
}
