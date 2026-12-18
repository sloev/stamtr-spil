import { S } from './state.js';

/* ================= save ================= */
export const SAVE_KEY = 'spor-adventure-v2';
S.save = loadSave();
export function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 2) { s.met = s.met || {}; s.collectibles = s.collectibles || {}; return s; } } catch (e) {}
  return { v: 2, done: {}, items: [], notes: [], shownEpilogue: [], met: {}, collectibles: {} };
}
export function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S.save)); } catch (e) {} }
