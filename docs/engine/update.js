import { S, held, showToast, tr } from './state.js';
import { updateActors, updateCritters } from './actors.js';
import { dlgCap, say } from './dialog.js';
import { clamp } from './draw.js';
import { keys } from './input.js';
import { camTarget, updateFade } from './scenes.js';

/* ================= update ================= */
export function update(dt) {
  S.T += dt;
  if (S.dlg) S.dlg.chars = Math.min(dlgCap(), S.dlg.chars + dt * 45);
  // A toast is hidden while a dialog or puzzle covers the top of the screen;
  // pause its clock so it is still seen once that closes.
  if (S.mode === 'play' && (S.dlg || S.pz || S.journalOpen || S.menuOpen) && S.toast && S.T <= S.toastUntil) S.toastUntil += dt;
  if (S.mode !== 'play' || !S.game) return;
  updateFade(dt);
  const p = S.game.player;
  if (S.game.goalPending && !(S.toast && S.T <= S.toastUntil) && !S.dlg && !S.pz) { showToast(tr('goalToast', { goal: S.game.goalPending }), 3200); S.game.goalPending = ''; }
  // Hint escalation (§114–119): quiet nudges that never punish — a bystander
  // line first, an explicit hint much later, and a wander note. All timers
  // pause whenever anything else is happening; progress resets everything.
  if (S.game.stuck) {
    const calm = !S.dlg && !S.pz && !S.journalOpen && !S.menuOpen && !S.game.fade && !S.game.climb && !S.game.acting;
    if (calm) S.game.stuck.idle += dt;
    const hint = S.game.ch.hint || {};
    const nudgeS = hint.nudge_s != null ? hint.nudge_s : 90;
    const helpS = hint.help_s != null ? hint.help_s : 180;
    if (calm && !S.game.stuck.fired.nudge && S.game.stuck.idle >= nudgeS) {
      S.game.stuck.fired.nudge = true; S.game.stuck.idle = 0;
      if (hint.nudge && hint.nudge.length) say('Johannes', hint.nudge.slice());
      else showToast(tr('hintNudge'), 3200);
    } else if (calm && !S.game.stuck.fired.help && S.game.stuck.idle >= helpS) {
      S.game.stuck.fired.help = true; S.game.stuck.idle = 0;
      say('Johannes', (hint.help && hint.help.length ? hint.help : [tr('hintHelp')]).slice());
    }
    if (S.game.stuck.trans >= 40 && !S.game.stuck.fired.wander) {
      S.game.stuck.fired.wander = true;
      showToast(tr('hintWander'), 3400);
    }
  }
  for (const f of S.game.fx) f.t += dt;
  S.game.fx = S.game.fx.filter(f => f.t < f.dur);
  const cl = S.game.climb;
  if (cl) {
    cl.t += dt;
    const u = Math.min(1, cl.t / cl.dur);
    p.y = cl.from + (cl.to - cl.from) * u;
    if (u >= 1) { p.y = cl.to; p.lvl = cl.lvl; S.game.climb = null; cl.then && cl.then(); }
  }
  let dir = 0;
  if (!S.dlg && !S.pz && !S.journalOpen && !S.menuOpen && !S.game.fade && !S.game.climb) {
    if (held('L') || keys['arrowleft'] || keys['a']) dir -= 1;
    if (held('R') || keys['arrowright'] || keys['d']) dir += 1;
  }
  if (dir) p.face = dir;
  const LV = p.lvl !== 'ground' && (S.game.sc.levels || {})[p.lvl];
  const nx = clamp(p.x + dir * 74 * dt, LV ? LV.min : 24, LV ? LV.max : S.game.ww - 24);
  p.moving = nx !== p.x;
  if (p.moving) { p.walkDist += Math.abs(nx - p.x); p.x = p.tx = nx; } else p.walkDist = 0;
  updateActors(dt);
  updateCritters(dt);
  const target = camTarget();
  S.game.cam += (target - S.game.cam) * Math.min(1, dt * 6);
  if (Math.abs(target - S.game.cam) < 0.6) S.game.cam = target;
}
