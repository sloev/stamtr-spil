import { RM, S, SPR, WALK_STEP, tr } from './state.js';
import { actorFrame, critterFrame } from './actors.js';
import { pad } from './chapters.js';
import { FONT_BODY, FONT_HEAD, FONT_SMALL, button, clamp, diamond, noise, panel, setFont, text, wrap } from './draw.js';
import { AT, drawAtlasFrame, drawLit, drawSpriteMap, johannes } from './figures.js';
import { drawControls, drawCursor, drawToast, drawVignette } from './hud.js';
import { nearestSpot } from './input.js';
import { drawJournal, toggleJournal, toggleMenu } from './journal.js';
import { drawPuzzle } from './puzzles.js';
import { FADE, walkline } from './scenes.js';
import { gctx, ui, wctx } from './screen.js';
import { drawCard } from './screens.js';
import { cond, drawIcon, iconSize, levelDy, pendingReact, spotPrompt, spotShown, spotState } from './story.js';

/* ================= draw: play ================= */
export function worldView() {
  const wl = walkline();
  // "hide": {"part": condition} lets a chapter take a painted part away,
  // e.g. the ladder Johannes carried off.
  const hide = {};
  for (const k in (S.game.sc.hide || {})) if (cond(S.game.sc.hide[k])) hide[k] = true;
  return { w: S.WW, h: S.WH, wl, horizon: Math.max(14, wl - 78), cam: Math.round(S.game.cam), ww: S.game.ww, t: S.T, noise, hide, lamps: [],
           chapterId: S.game.ch ? S.game.ch.id : '', roomId: (S.game.sc && S.game.sc.room) || '' };
}
export function drawPlay() {
  gctx.clearRect(0, 0, S.LOGW, S.LOGH);
  const V = worldView(), wl = V.wl, cam = V.cam, room = S.game.sc.room || 'farm';
  const p = S.game.player;
  const calm = !S.dlg && !S.pz && !S.journalOpen && !S.menuOpen && !S.game.fade;
  // ---- the scene, on the zoomed world canvas ----
  S.ctx = wctx;
  (RM.painters[room] || RM.painters.farm)(S.ctx, V);
  for (const pr of (S.game.sc.props || [])) {
    const paint = RM.props[pr.type];
    if (paint) paint(S.ctx, V, pr.x, pr.text);
  }
  if (RM.footShadows) {   // everyone standing on the ground casts a shadow away from the scene's light
    const fs = [];
    for (const c of S.game.critters) if (!c.dy) { const z = RM.critterSize(c.type); fs.push({ x: c.x - cam, w: z.w, h: z.h }); }
    for (const s of S.game.spots) if (s.type === 'npc') fs.push({ x: s.actor.x - cam, w: 10, h: AT.fh });
    if (!p.y && !S.game.climb) fs.push({ x: p.x - cam, w: 10, h: AT.fh });
    RM.footShadows(S.ctx, V, fs);
  }
  for (const c of S.game.critters) {
    const z = RM.critterSize ? RM.critterSize(c.type) : { w: 12, h: 12 }, fr = critterFrame(c);
    drawLit(V, c.x - cam - (z.w >> 1) - 2, wl - 1 + c.dy - z.h - 3, z.w + 4, z.h + 6,
      (ax, ay) => RM.critter(S.ctx, c.type, fr, ax + (z.w >> 1) + 2, ay + z.h + 3, c.face < 0), 'c' + c.type + fr + (c.face < 0));
  }
  // objects lying in the world: a hotspot's "draw": {"icon", "dx", "dy", "if", "flutter"}
  for (const s of S.game.spots) {
    const D = s.type === 'spot' && s.hs.draw;
    if (!D || (s.hs.show && !cond(s.hs.show)) || !cond(D.if)) continue;
    const z = iconSize(D.icon), fl = D.flutter ? Math.round(Math.sin(S.T * 2.3 + s.x) * 0.8) : 0;
    drawIcon(S.ctx, D.icon, Math.round(s.x - cam + (D.dx || 0) - z.w / 2), wl + levelDy(s.level) + (D.dy || 0) - z.h + fl);
  }
  for (const f of S.game.fx) {   // world effects: a paper in the wind, a bell ring, a splash
    const u = f.t / f.dur;
    if (f.kind === 'ring') {
      // a ring of whole pixels, fading as it spreads
      const rr = 4 + u * 26, n = Math.max(12, Math.round(rr * 6)), rx = Math.round(f.x - cam);
      S.ctx.fillStyle = 'rgba(244,214,124,' + (0.8 * (1 - u)).toFixed(3) + ')';
      const done = new Set();
      for (let i = 0; i < n; i++) {
        const an = i * Math.PI * 2 / n, qx = Math.round(rx + Math.cos(an) * rr), qy = Math.round(wl - 14 + Math.sin(an) * rr), k = qx * 4096 + qy;
        if (!done.has(k)) { done.add(k); S.ctx.fillRect(qx, qy, 1, 1); }
      }
      continue;
    }
    if (f.kind === 'splash') {
      S.ctx.fillStyle = 'rgba(200,225,245,' + (0.7 * (1 - u)).toFixed(3) + ')';
      for (let i = 0; i < 5; i++) {
        const a2 = Math.PI + (i / 4) * Math.PI;
        S.ctx.fillRect(Math.round(f.x - cam + Math.cos(a2) * (3 + u * 10)), Math.round(wl - 2 - Math.sin(a2) * (2 + u * 7) - u * 6), 1, 2);
      }
      continue;
    }
    const e = u * u * (3 - 2 * u);
    const fx = f.x0 + (f.x1 - f.x0) * e - cam, fy = wl + f.y0 + (f.y1 - f.y0) * e - Math.sin(Math.PI * u) * 26 + Math.sin(u * 22) * 3;
    const flip = Math.floor(f.t * 9) % 3;
    S.ctx.fillStyle = '#ece4cc';
    if (flip === 0) S.ctx.fillRect(Math.round(fx) - 2, Math.round(fy), 5, 3);
    else if (flip === 1) S.ctx.fillRect(Math.round(fx) - 1, Math.round(fy) - 1, 3, 4);
    else S.ctx.fillRect(Math.round(fx) - 2, Math.round(fy), 5, 1);
    S.ctx.fillStyle = '#b8ae94'; S.ctx.fillRect(Math.round(fx), Math.round(fy) + 1, 1, 1);
  }
  for (const s of S.game.spots) {
    if (s.type !== 'npc') continue;
    const a = s.actor, base = SPR.bases[a.n.base] || SPR.bases.man, f = actorFrame(a);
    const frs = a.frames || base.frames, fm = frs[f];
    drawLit(V, a.x - cam - (fm.w >> 1), wl - fm.h, fm.w, fm.h, (ax, ay) => drawSpriteMap(fm, a.cols, f, ax, ay, a.face < 0), 'n' + S.game.ch.id + s.id + f + (a.face < 0));
  }
  // player — sprite-sheet atlas first, compiled pixel maps as fallback
  const IX = johannes.idx || { idle: 0, blink: 6, reach: 5, walk: SPR.johannes.walkFrames };
  let frame = IX.idle;
  if (S.game.climb) frame = Math.floor(S.T * 7) % 2 ? IX.reach : IX.idle;
  else if (S.T < p.reachUntil) frame = IX.reach;
  // one walk frame per WALK_STEP px travelled, so the feet don't slide
  else if (p.moving) frame = IX.walk[Math.floor(p.walkDist / WALK_STEP) % IX.walk.length];
  else frame = (Math.sin(S.T * 1.4) > 0.92) ? IX.blink : IX.idle;
  const px = Math.round(p.x - cam - (AT.fw >> 1)), py = wl - AT.fh + Math.round(p.y), flip = p.face < 0;
  drawLit(V, px, py, AT.fw, AT.fh, (ax, ay) => {
    if (!drawAtlasFrame(frame, ax, ay, flip)) drawSpriteMap(johannes.frames[frame], johannes.colors, frame, ax, ay, flip);
  }, AT.ready ? 'j' + frame + flip : null);
  if (RM.lampPass) RM.lampPass(S.ctx, V);   // lamps and lit windows light the ground and passers-by
  if (RM.fx[room]) RM.fx[room](S.ctx, V);
  drawAtmosphere(S.ctx, V);   // diegetic weather / time-of-day tint (WP-6)
  // markers: gold = clue or person, pale blue = something to look at, arrow = a door;
  // hidden exits and secrets carry no marker at all — proximity is the reveal (§134)
  if (calm) {
    for (const s of S.game.spots) {
      const sx = Math.round(s.x - cam);
      if (sx < -10 || sx > S.WW + 10 || !spotShown(s) || s.kind === 'secret' || s.kind === 'hidden' || spotDone(s)) continue;
      const my = wl - AT.fh - 11 + levelDy(s.level) + Math.round(Math.sin(S.T * 3 + s.x) * 1.5);
      if (s.kind === 'door') {
        S.ctx.fillStyle = '#000'; S.ctx.fillRect(sx - 3, my - 2, 7, 5);
        S.ctx.fillStyle = '#e8e0d0';
        S.ctx.fillRect(sx, my - 1, 1, 1); S.ctx.fillRect(sx - 1, my, 3, 1); S.ctx.fillRect(sx - 2, my + 1, 5, 1); S.ctx.fillRect(sx, my + 2, 1, 2);
      } else diamond(sx, my, 2, (s.kind === 'ambience' || s.kind === 'vista' || s.kind === 'overhear') ? '#a8c8e8' : '#e8b84a');
    }
  }
  S.ctx = gctx;

  // ---- label for what BRUG would use (UI layer, mapped from world px) ----
  const near = calm ? nearestSpot() : null;
  if (near) {
    const k = S.WS / S.SCALE;
    const label = spotPrompt(near).toUpperCase();
    setFont(FONT_SMALL);
    const lw = Math.round(ui.measureText(label).width + 10);
    const lx = clamp(Math.round((near.x - cam) * k - lw / 2), 4, S.LOGW - lw - 4);
    const ly = Math.max(19, Math.round((wl - AT.fh - 14 + levelDy(near.level)) * k) - 14);
    S.ctx.fillStyle = '#000'; S.ctx.fillRect(lx - 1, ly - 1, lw + 2, 12);
    S.ctx.fillStyle = '#2a2410'; S.ctx.fillRect(lx, ly, lw, 10);
    text(label, lx + lw / 2, ly + 1, FONT_SMALL, '#f4d67c', 'center');
  }

  // ---- overlays ----
  if (S.pz) drawPuzzle();
  else if (S.journalOpen) drawJournal();
  else if (S.dlg) drawDialog();
  else if (S.menuOpen && S.card) { drawCard(); return; }

  // top bar
  S.ctx.fillStyle = 'rgba(5,4,10,0.55)';
  S.ctx.fillRect(0, 0, S.LOGW, 16);
  diamond(7, 4, 3, '#c9a227');
  let barTitle = tr('barTitle', { n: pad(S.game.ch.order) }) + ' · ' + (S.game.scene === 'main' ? S.game.ch.place : S.game.sc.title).toUpperCase();
  setFont(FONT_HEAD);
  if (ui.measureText(barTitle).width > S.LOGW - 104 - 18) barTitle = tr('barTitle', { n: pad(S.game.ch.order) });
  text(barTitle, 14, 4, FONT_HEAD, '#c9a227');
  button(S.LOGW - 104, 2, 62, 13, tr('journal'), false);
  S.buttons.push({ x: S.LOGW - 104, y: 2, w: 62, h: 13, fn: toggleJournal });
  button(S.LOGW - 36, 2, 32, 13, tr('menu'), false);
  S.buttons.push({ x: S.LOGW - 36, y: 2, w: 32, h: 13, fn: toggleMenu });
  if (S.game.fade) {
    const f = S.game.fade.t;
    S.ctx.save(); S.ctx.globalAlpha = clamp(f < FADE ? f / FADE : 2 - f / FADE, 0, 1);
    S.ctx.fillStyle = '#05040a'; S.ctx.fillRect(0, 0, S.LOGW, S.LOGH - S.CTRL); S.ctx.restore();
  }
  if (!S.pz && !S.journalOpen && !S.menuOpen) drawControls();
  drawToast();
  drawVignette();
  drawCursor();
}

function spotDone(s) {
  if (s.type === 'final' || s.kind === 'door') return false;
  if (s.type === 'npc') return !!S.game.heard[s.id] && pendingReact(s.npc, s) < 0;
  const ss = spotState(s);
  const pzA = (ss.st.actions || []).find(a => a.puzzle);
  if (pzA) return !!S.game.puzzleDone[pzA.puzzle];
  return !!S.game.seen[s.id + ':' + ss.i];
}

/* ================= atmosphere (WP-6) ================= */
// The diegetic clock and sky get one visual preset each, chosen by the
// chapter's clock.styles / weather.styles. Set only by story actions.
function drawAtmosphere(ctx, V) {
  if (!S.game) return;
  const ws = (S.game.ch.weather && S.game.ch.weather.styles) || {};
  const ts = (S.game.ch.clock && S.game.ch.clock.styles) || {};
  const st = ws[S.game.weather] || ts[S.game.tod] || null;
  if (!st) return;
  if (st.kind === 'tint' && st.color) { ctx.fillStyle = st.color; ctx.fillRect(0, 0, V.w, V.h); }
  else if (st.kind === 'rain') {
    if (st.color) { ctx.fillStyle = st.color; ctx.fillRect(0, 0, V.w, V.h); }
    ctx.fillStyle = 'rgba(205,225,255,0.30)';
    const span = V.w + 60;
    for (let i = 0; i < 30; i++) {
      const sp = 120 + noise(i * 3.1) * 90;
      let x = (noise(i * 7.7 + Math.floor(V.t * 2)) * span - V.cam * 0.4 + V.t * 14) % span;
      if (x < 0) x += span;
      const y = (noise(i * 11.3) * V.h + V.t * sp) % V.h;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 5);
    }
  }
}

function drawDialog() {
  // Drawn at the top, under the top bar, so the speaker and Johannes stay
  // visible on the walkline below. Height adapts to the space above heads.
  const px = 8, pw = S.LOGW - 16, py = 20;
  const room = Math.floor((walkline() - 24) * S.WS / S.SCALE) - 4 - py;  // keep the speakers' heads visible
  const maxPer = clamp(Math.floor((room - 25) / 15), 2, 4);
  if (S.dlg._w !== S.LOGW) {  // box height fits the longest line of this conversation
    S.dlg._w = S.LOGW;
    S.dlg._need = Math.max(1, ...S.dlg.lines.map(l => wrap(l || '', pw - 20, FONT_BODY).length));
  }
  const per = clamp(S.dlg._need, 2, maxPer);
  const ph = 17 + per * 15 + 8;
  panel(px, py, pw, ph, '#14121e');
  text(S.dlg.who.toUpperCase(), px + 8, py + 5, FONT_HEAD, '#c9a227');
  const all = wrap(S.dlg.lines[S.dlg.i] || '', pw - 20, FONT_BODY);
  S.dlg.pages = Math.max(1, Math.ceil(all.length / per));
  if (S.dlg.page > S.dlg.pages - 1) S.dlg.page = S.dlg.pages - 1;
  const pageLines = all.slice(S.dlg.page * per, S.dlg.page * per + per);
  S.dlg.pageLen = pageLines.reduce((n, l) => n + l.length, 0) + Math.max(0, pageLines.length - 1);
  let left = Math.floor(S.dlg.chars), yy = py + 17;
  for (const l of pageLines) {
    if (left <= 0) break;
    text(l.slice(0, left), px + 10, yy, FONT_BODY, '#f2ead4');
    left -= l.length + 1; yy += 15;
  }
  if (S.dlg.chars >= S.dlg.pageLen && Math.sin(S.T * 4) > 0) {
    text(S.dlg.page < S.dlg.pages - 1 ? '▼' : '▶', px + pw - 12, py + ph - 12, FONT_SMALL, '#f4d67c');
  }
  text((S.dlg.i + 1) + '/' + S.dlg.lines.length, px + pw - 8, py + 5, FONT_SMALL, '#6a6478', 'right');
}
