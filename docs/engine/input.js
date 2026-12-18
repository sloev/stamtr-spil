import { CHAPTERS, S, holds, showToast, tr } from './state.js';
import { chapterStatus, completeChapter } from './chapters.js';
import { advanceDialog, say } from './dialog.js';
import { tapDialogOrPuzzle, tapJournal, toggleJournal, toggleMenu } from './journal.js';
import { persist } from './save.js';
import { resize } from './screen.js';
import { cardReady, selectChapter } from './screens.js';
import { checkGoal, has, itemDef, pendingReact, runActions, spotShown, spotState } from './story.js';

/* ================= input ================= */
// Only the on-screen buttons and the keyboard control the game; tapping the
// scene never walks. Walk buttons are held per pointer, so walking with one
// thumb and pressing BRUG with the other works.
function toLogical(e) {
  let u = e.clientX, v = e.clientY;
  if (S.ROT) { u = e.clientY; v = window.innerWidth - e.clientX; }
  return { x: (u - S.OFF_X) / S.CSS_S, y: (v - S.OFF_Y) / S.CSS_S };
}
window.addEventListener('pointermove', e => {
  const p = toLogical(e); S.pointer.x = p.x; S.pointer.y = p.y; S.pointer.active = e.pointerType !== 'touch';
});
window.addEventListener('pointerdown', e => {
  if (e.cancelable) e.preventDefault();
  if (e.pointerType === 'touch' && !S.TOUCH) { S.TOUCH = true; resize(); }
  goFullscreen();
  const p = toLogical(e); S.pointer.x = p.x; S.pointer.y = p.y;
  if (S.mode === 'play') {
    const b = hitButton(S.buttons, p.x, p.y);
    if (b && b.hold) { holds[e.pointerId] = b.hold; return; }
  }
  onTap(p.x, p.y);
}, { passive: false });
function releaseHold(e) { delete holds[e.pointerId]; }
window.addEventListener('pointerup', releaseHold);
window.addEventListener('pointercancel', releaseHold);
window.addEventListener('blur', () => { for (const k in holds) delete holds[k]; for (const k in keys) keys[k] = false; });

/* ---- fullscreen, always; landscape only, locked where the OS allows it ---- */
function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
export const CAN_FS = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
function lockOrientation() {
  if (!S.TOUCH) return;
  try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => {}); } catch (e) {}
}
function goFullscreen() {
  if (S.NOFS || isFull() || !CAN_FS) return;
  const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
  try { const pr = req.call(el, { navigationUI: 'hide' }); if (pr && pr.then) pr.then(lockOrientation, () => {}); } catch (e) {}
}
export function leaveTitle() { S.mode = 'select'; }

export const keys = {};
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'a', 'd', 'e', 'j', 'enter', 'escape'].includes(k)) e.preventDefault();
  if (keys[k]) return;
  keys[k] = true;
  if (k !== 'escape') goFullscreen();
  if (S.mode === 'play') {
    if (k === 'j') { toggleJournal(); return; }
    if (k === 'escape') { toggleMenu(); return; }
    if (S.menuOpen && k === 'enter') { S.card.onBtn && S.card.onBtn(); return; }
    if (S.journalOpen || S.menuOpen) return;
    if (S.dlg || S.pz) {
      if (k === 'e' || k === 'enter' || k === ' ') tapDialogOrPuzzle();
      return;
    }
    if (k === 'e' || k === 'enter') interactNearest();
  } else if (S.mode === 'title') {
    leaveTitle();
  } else if (S.mode === 'select') {
    if (k === 'enter' || k === ' ' || k === 'e') {
      let i = CHAPTERS.findIndex((c, j) => chapterStatus(j) === 'open');
      if (i < 0) i = 0;
      if (CHAPTERS[i]) selectChapter(i);
    }
  } else if (S.card) {
    if ((k === 'enter' || k === ' ' || k === 'e') && cardReady()) S.card.onTap();
  }
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

export function hitButton(list, x, y) {
  for (const b of list) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  return null;
}

function onTap(x, y) {
  if (S.mode === 'boot') { S.mode = 'title'; return; }
  if (S.mode === 'title') { leaveTitle(); return; }
  if (S.mode === 'card' || S.mode === 'epilogue') {
    if (cardReady()) S.card.onTap();
    return;
  }
  if (S.mode === 'select') {
    const b = hitButton(S.buttons, x, y);
    if (b && b.fn) b.fn();
    return;
  }
  if (S.mode === 'ending') { S.mode = 'select'; return; }
  if (S.mode !== 'play') return;
  const b = hitButton(S.buttons, x, y);
  if (b) { b.fn && b.fn(); return; }
  if (S.menuOpen) return;            // menu taps go through its buttons above
  if (S.journalOpen) { tapJournal(x, y); return; }
  if (S.pz) return;                  // puzzle taps go through its chips/buttons above
  if (S.dlg) { advanceDialog(); return; }
  // the scene itself is not a control
}

const REACH = 22;  // how close Johannes must stand to use something
export function nearestSpot() {
  if (!S.game || S.game.fade || S.game.climb) return null;
  const p = S.game.player;
  let best = null, bd = REACH;
  for (const s of S.game.spots) {
    if (!spotShown(s)) continue;
    const d = Math.abs(p.x - s.x);
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}
export function interactNearest() {
  const s = nearestSpot();
  if (!s) return;
  if (Math.abs(s.x - S.game.player.x) > 1) S.game.player.face = s.x > S.game.player.x ? 1 : -1;
  doInteract(s);
}
function doInteract(s) {
  if (S.game.acting || S.dlg || S.pz || S.menuOpen || S.journalOpen || S.game.fade || S.game.climb) return;
  S.game.acting = true;
  S.game.seen[s.id] = true;
  S.game.player.reachUntil = S.T + 0.7;
  const ch = S.game.ch;
  if (s.type === 'npc') {
    // An NPC answers what Johannes carries or has done first (react), then
    // introduces themself (dialog), says goodbye once the chapter's
    // puzzles are solved (after), and otherwise makes small talk (chatter).
    // A crowd NPC has only bark lines (§29); an exposition NPC leaves after
    // their first dialog (§89); a vouched-for NPC greets by held item (§85).
    const npc = s.npc, H = S.game.heard;
    const allDone = Object.keys(ch.puzzles || {}).every(k => S.game.puzzleDone[k]);
    const done = () => { S.game.acting = false; checkGoal(); };
    const ri = pendingReact(npc, s);
    if (ri >= 0) {
      const r = npc.react[ri];
      H[npc.id + '#' + ri] = true;
      if (r.bark_only) {
        // a single-fire world reaction: a bark over the yard, no dialog (§105)
        showToast((r.who || npc.name).toUpperCase() + ': ' + [].concat(r.lines).join(' '), 3800);
        S.game.acting = false;
        checkGoal();
        return;
      }
      say(r.who || npc.name, r.lines || ['…'], () => runActions((r.actions || []).slice(), 0));
      return;
    }
    // Refusals teach (§36): carrying something addressed to someone else,
    // the wrong listener says so — the item stays in the pocket until it
    // reaches the person it is meant for.
    const wrongId = S.game.inv.find(id => {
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
      if (!S.save.met) S.save.met = {};
      const mk = ch.id + ':' + npc.id;
      if (!S.save.met[mk]) {
        S.save.met[mk] = { name: npc.name, look: npc.look || {}, line: (npc.dialog && npc.dialog[0]) || ([].concat(npc.bark || [''])[0]) || '', ch: ch.id, place: ch.place };
        persist();
      }
      if (npc.greeting_by_item && has(npc.greeting_by_item.item)) {
        lines = [].concat(npc.greeting_by_item.lines || [], npc.dialog || []);
      } else lines = npc.dialog || null;
      if (lines == null) {
        // a bark-only crowd: one line, turns away — real dialogue is found
        // by examining things, not by talking (§29)
        const n = S.game.chat[npc.id + '#bark'] || 0;
        S.game.chat[npc.id + '#bark'] = n + 1;
        const bark = [].concat(npc.bark || ['…']);
        say(npc.name, [bark[n % bark.length]], done);
        return;
      }
    } else if (allDone && npc.after && npc.after.length && !H[npc.id + '#after']) { H[npc.id + '#after'] = true; lines = npc.after; }
    else if (npc.chatter && npc.chatter.length) {
      const n = S.game.chat[npc.id] || 0;
      S.game.chat[npc.id] = n + 1;
      lines = [].concat(npc.chatter[n % npc.chatter.length]);
    } else lines = (allDone && npc.after && npc.after.length) ? npc.after : (npc.dialog || ['…']);
    say(npc.name, lines, () => {
      if (first && npc.leave_after) {
        // the exposition NPC moves on once their context is delivered (§89)
        S.game.spots = S.game.spots.filter(x => x !== s);
        showToast(tr('npcLeft'), 1800);
      }
      done();
    });
  } else if (s.type === 'final') {
    const need = (ch.final.requires || []).filter(k => !S.game.puzzleDone[k] && !S.game.seen[k] && !S.game.heard[k]);
    if (need.length) { say('Johannes', ch.final.lockedSay || [tr('defaultLocked')], () => { S.game.acting = false; }); return; }
    say(ch.final.sayWho || 'Johannes', ch.final.say || [tr('defaultFinal')], () => { S.game.acting = false; completeChapter(); });
  } else {
    const ss = spotState(s);
    S.game.seen[s.id + ':' + ss.i] = true;
    // a collectible: found, counted, kept — no function, pure reward (§131)
    if ((ss.st && ss.st.collectible) || s.hs.collectible) {
      if (!S.save.collectibles) S.save.collectibles = {};
      const cl = S.save.collectibles[ch.id] || (S.save.collectibles[ch.id] = []);
      if (cl.indexOf(s.id) < 0) {
        cl.push(s.id);
        persist();
        showToast(tr('collectToast', { n: cl.length }), 2400);
      }
    }
    // a deep examine: three stages of looking, then the prop is known (§133)
    const stages = (ss.st && ss.st.look_stages) || s.hs.look_stages;
    if (stages && stages.length) {
      const st = S.game.seen[s.id + '#stage'] || 0;
      if (st < stages.length) {
        S.game.seen[s.id + '#stage'] = st + 1;
        say('Johannes', [].concat(stages[st]), () => { S.game.acting = false; checkGoal(); });
        return;
      }
    }
    const acts = ss.st.actions || [];
    if (!acts.length) { S.game.acting = false; return; }
    runActions(acts.slice(), 0);
  }
}
