import { S } from './state.js';

/* ================= dialog ================= */
S.dlg = null;
// A dialog line that wraps to more lines than the box holds is shown in
// pages (dlg.page / dlg.pages, measured by drawDialog) — never truncated.
export function say(who, lines, then) {
  S.dlg = { who, lines: lines.slice(), i: 0, page: 0, pages: 1, pageLen: null, chars: 0, then: then || null };
}
export function dlgCap() { return S.dlg.pageLen != null ? S.dlg.pageLen : (S.dlg.lines[S.dlg.i] || '').length; }
export function advanceDialog() {
  if (!S.dlg) return;
  if (S.dlg.chars < dlgCap()) { S.dlg.chars = dlgCap(); return; }
  if (S.dlg.page < S.dlg.pages - 1) { S.dlg.page++; S.dlg.chars = 0; S.dlg.pageLen = null; return; }
  if (S.dlg.i < S.dlg.lines.length - 1) { S.dlg.i++; S.dlg.page = 0; S.dlg.pages = 1; S.dlg.chars = 0; S.dlg.pageLen = null; return; }
  const then = S.dlg.then; S.dlg = null;
  if (then) then();
}
