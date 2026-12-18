import { S, tr } from './state.js';
import { advanceDialog } from './dialog.js';
import { FONT_BODY, FONT_HEAD, FONT_SMALL, button, panel, text, wrap } from './draw.js';
import { hitButton } from './input.js';
import { SAVE_KEY, loadSave, persist } from './save.js';
import { KNAP, cond, itemDef } from './story.js';

/* ================= journal & menu ================= */
export function toggleJournal() { if (S.mode !== 'play') return; S.journalOpen = !S.journalOpen; if (S.journalOpen) S.menuOpen = false; }
export function toggleMenu() {
  if (S.mode !== 'play') return;
  if (S.journalOpen) { S.journalOpen = false; return; }
  S.menuOpen = !S.menuOpen;
  if (!S.menuOpen) { S.card = null; return; }
  const mb = [
    { label: tr('resume'), fn: () => { S.menuOpen = false; S.card = null; } }
  ];
  mb.push({ label: S.save.sound === false ? tr('soundOff') : tr('soundOn'), fn: () => {
      S.save.sound = S.save.sound === false;   // toggles; absent means on
      persist(); S.menuOpen = false; toggleMenu();   // rebuild the card with the new label
    } });
  mb.push({ label: tr('toStories'), fn: () => { S.menuOpen = false; S.card = null; S.mode = 'select'; S.game = null; S.toast = ''; } });
  mb.push({ label: S.resetArmed ? tr('resetConfirm') : tr('reset'), fn: () => {
      if (!S.resetArmed) { S.resetArmed = true; return; }
      localStorage.removeItem(SAVE_KEY); S.save = loadSave(); S.menuOpen = false; S.card = null; S.mode = 'select'; S.game = null; S.resetArmed = false;
    } });
  S.card = {
    title: 'SPOR', sub: S.game ? S.game.ch.title : '',
    lines: [tr('goalToast', { goal: S.game ? (objectiveText() || '…') : '' })],
    buttons: mb
  };
}
export function tapDialogOrPuzzle() {
  if (S.dlg) advanceDialog();
}
export function tapJournal(x, y) {
  // tabs & close are registered as buttons during draw; fall back: any tap outside panel closes
  const b = hitButton(S.buttons, x, y);
  if (b) { b.fn && b.fn(); return; }
  S.journalOpen = false;
}

export function objectiveText() {
  if (!S.game) return '';
  const ch = S.game.ch;
  const ids = Object.keys(ch.puzzles || {});
  if (ids.length && ids.every(k => S.game.puzzleDone[k])) return ch.final ? tr('followOnTo', { label: ch.final.label.toLowerCase() }) : tr('followOn');
  for (const g of (ch.goals || [])) if (cond(g.if)) return g.text;
  const remaining = ids.filter(k => !S.game.puzzleDone[k]);
  if (remaining.length) {
    const c = ch.puzzles[remaining[0]];
    return c.objective || c.title || tr('defaultPuzzleObjective');
  }
  return ch.objective || tr('defaultObjective');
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
export function drawJournal() {
  const pw = S.LOGW - 20, px = 10, py = 20, ph = Math.min(S.LOGH - py - 8, 560);
  panel(px, py, pw, ph, '#14121e');
  text(tr('journalTitle'), S.LOGW / 2, py + 6, FONT_HEAD, '#f4d67c', 'center');
  S.buttons = [];
  const tabY = py + 18;
  const keep = [tr('buttonKeep', { name: KNAP.name })].concat(S.save.items.map(i => i.name));
  button(px + 8, tabY, 76, 12, tr('itemsTab'), S.journalTab === 0);
  S.buttons.push({ x: px + 8, y: tabY, w: 76, h: 12, fn: () => { S.journalTab = 0; } });
  button(px + 88, tabY, 58, 12, tr('notesTab'), S.journalTab === 1);
  S.buttons.push({ x: px + 88, y: tabY, w: 58, h: 12, fn: () => { S.journalTab = 1; } });
  button(px + 150, tabY, 58, 12, tr('meetsTab'), S.journalTab === 2);
  S.buttons.push({ x: px + 150, y: tabY, w: 58, h: 12, fn: () => { S.journalTab = 2; } });
  button(px + pw - 42, tabY, 34, 12, tr('close'), false);
  S.buttons.push({ x: px + pw - 42, y: tabY, w: 34, h: 12, fn: () => { S.journalOpen = false; } });
  let yy = tabY + 18;
  const bottom = py + ph - 10;
  if (S.journalTab === 0) {
    // the pocket: what Johannes carries right now, each with where it was
    // found (§46, §146); keepsakes below; collectibles counted (§131)
    let any = false;
    if (S.game) {
      for (const id of S.game.inv) {
        const d = itemDef(id);
        let label = d.name + (d.found_at ? ' — ' + d.found_at : '');
        if ((S.game.worn || []).indexOf(id) >= 0) label += ' · ' + tr('wornTag');
        else if (d.wearable) label += ' · ' + tr('wearableTag');
        if (d.uses > 1) { const left = S.game.uses[id] != null ? S.game.uses[id] : d.uses; label += ' · ' + tr('usesCount', { n: left }); }
        for (const l of wrap('• ' + label, pw - 24, FONT_SMALL).slice(0, 2)) { text(l, px + 10, yy, FONT_SMALL, '#f2ead4'); yy += 11; }
        yy += 2; any = true;
      }
      const col = (S.save.collectibles || {})[S.game.ch.id];
      if (col && col.length) { text(tr('collectCount', { n: col.length }), px + 10, yy, FONT_SMALL, '#a8c8e8'); yy += 14; any = true; }
      if (any) yy += 4;
    }
    if (!any && !keep.length) text(tr('noItems'), px + 12, yy + 4, FONT_BODY, '#6a6478');
    for (const item of keep.slice(-Math.max(0, Math.floor((bottom - yy) / 13)))) {
      for (const l of wrap('• ' + item, pw - 24, FONT_SMALL).slice(0, 2)) { text(l, px + 10, yy, FONT_SMALL, '#c8c0a8'); yy += 11; }
      yy += 2;
    }
  } else if (S.journalTab === 1) {
    // unfinished business in Johannes' own voice (§119), then the notes,
    // each styled by its fact class
    const goal = S.game ? objectiveText() : '';
    if (goal) {
      for (const l of wrap('▸ ' + goal, pw - 24, FONT_SMALL).slice(0, 2)) { text(l, px + 10, yy, FONT_SMALL, '#f4d67c'); yy += 11; }
      yy += 4;
    }
    const list = S.save.notes.slice(-Math.max(0, Math.floor((bottom - yy) / 13)));
    if (!list.length && !goal) text(tr('noNotes'), px + 12, yy + 4, FONT_BODY, '#6a6478');
    for (const item of list) {
      const c = noteColor(item);
      for (const l of wrap('• ' + item, pw - 24, FONT_SMALL).slice(0, 2)) { text(l, px + 10, yy, FONT_SMALL, c); yy += 11; }
      yy += 2;
    }
  } else {
    // people met (§136): a colour swatch from their look, their name, one line
    const all = Object.values(S.save.met || {});
    const list = S.game ? all.filter(m => m.ch === S.game.ch.id) : all;
    if (!list.length) text(tr('noMeets'), px + 12, yy + 4, FONT_BODY, '#6a6478');
    for (const m of list.slice(-Math.max(0, Math.floor((bottom - yy) / 16)))) {
      S.ctx.fillStyle = '#000'; S.ctx.fillRect(px + 10, yy - 1, 9, 14);
      S.ctx.fillStyle = m.look.hair || '#3a2c20'; S.ctx.fillRect(px + 11, yy, 7, 5);
      S.ctx.fillStyle = m.look.cloth || '#5a5a6a'; S.ctx.fillRect(px + 11, yy + 5, 7, 6);
      text(m.name, px + 24, yy, FONT_SMALL, '#f2ead4');
      yy += 9;
      if (m.line) {
        for (const l of wrap(m.line, pw - 44, FONT_SMALL).slice(0, 1)) { text(l, px + 24, yy, FONT_SMALL, '#8a8298'); yy += 10; }
      }
      yy += 4;
    }
  }
}
