/* SPOR engine — shared state. Everything that changes while the game runs
   and is used by more than one module lives on S (S.mode, S.game, S.T ...);
   screen sizes are set in screen.js, the save in save.js, the dialog and
   puzzle in dialog.js / puzzles.js. */
import RM from '../rooms/index.js';

export const S = {};

const UI = window.SPOR_UI || {};
// All interface text lives in docs/chapters/ui.json (-> SPOR_UI); {name} placeholders are filled in here.
export const tr = (k, v) => String(k in UI ? UI[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && n in v ? v[n] : m));
export const CHAPTERS = (window.SPOR_CHAPTERS || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
export const SPR = window.SPOR_SPRITES;
export { RM };

/* ================= game state ================= */
S.mode = 'boot'; // boot,title,select,card,play,epilogue,ending
S.T = 0; S.lastTs = 0;
S.card = null;      // overlay card data {title,sub,lines,btn,onBtn,style}
S.game = null;      // active chapter play state
S.toast = ''; S.toastUntil = 0;
S.buttons = [];     // ui buttons for current screen (hit boxes)
S.pointer = { x: -99, y: -99, active: false };
S.menuOpen = false; S.journalOpen = false; S.journalTab = 0; S.resetArmed = false;
export const holds = {};   // pointerId -> 'L' | 'R' while a walk button is held down
export function held(d) { for (const k in holds) if (holds[k] === d) return true; return false; }
S.TOUCH = (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);
S.NOFS = false;         // ?nofs: never request fullscreen (automated tests)
S.ALL_OPEN = false;     // ?all_completed: secret test key — every chapter selectable
try { const q = new URLSearchParams(location.search); if (q.has('touch')) S.TOUCH = true; S.NOFS = q.has('nofs'); S.ALL_OPEN = q.has('all_completed'); } catch (e) {}
export const WALK_STEP = 5;   // px walked per walk-cycle frame (8 frames = one stride pair)

// T counts seconds; durations are given in milliseconds.
export function showToast(msg, ms) { S.toast = msg; S.toastUntil = S.T + (ms || 2600) / 1000; }

