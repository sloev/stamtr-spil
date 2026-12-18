import { CHAPTERS, S, showToast, tr } from './state.js';
import { objectiveText } from './journal.js';
import { persist } from './save.js';
import { enterScene } from './scenes.js';

/* ================= chapter lifecycle ================= */
export function chapterStatus(i) {
  const ch = CHAPTERS[i];
  if (S.save.done[ch.id]) return 'done';
  if (S.ALL_OPEN || i === 0 || S.save.done[CHAPTERS[i - 1].id]) return 'open';
  return 'locked';
}

export function beginPlay(ch) {
  S.game = {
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
  S.mode = 'play'; S.menuOpen = false; S.journalOpen = false;
  S.game.goal = objectiveText();
  showToast(tr('goalToast', { goal: ch.objective || S.game.goal || tr('defaultObjective') }), 3400);
}

export function completeChapter() {
  const ch = S.game.ch;
  if (!S.save.done[ch.id]) {
    S.save.done[ch.id] = true;
    if (ch.keepsake) S.save.items.push({ id: ch.keepsake.id, name: ch.keepsake.name, ch: ch.id });
    for (const n of (ch.notes || [])) S.save.notes.push(n);
    if (ch.conclusion) S.save.notes.push(ch.conclusion);
    persist();
  }
  const isLast = CHAPTERS[CHAPTERS.length - 1].id === ch.id;
  S.mode = 'epilogue'; S.toast = '';
  S.card = {
    title: tr('chapterDone', { n: pad(ch.order) }),
    sub: ch.title,
    lines: (ch.epilogue || []).concat(isLast ? ['——', tr('finalText')] : []),
    btn: tr('toStories'),
    onBtn: () => { S.mode = 'select'; S.card = null; S.game = null; }
  };
}
export function pad(n) { return n < 10 ? '0' + n : '' + n; }
