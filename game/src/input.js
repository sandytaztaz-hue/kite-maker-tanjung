// input.js — mouse/keyboard, cursor shapes, click handling.
// Clicks answer at once: Nara walks to the clicked spot immediately and
// hotspot actions fire on the click, never after a long walk.
import { hotspotAt, NAV } from './rooms.js';
import { clamp } from './random.js';
import { TUNING } from './config.js';

export function toStage(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = (clientX - rect.left) * (1280 / rect.width);
  const sy = (clientY - rect.top) * (720 / rect.height);
  return { x: clamp(sx, 0, 1280), y: clamp(sy, 0, 720) };
}

export function createInput() {
  return { keys: {}, mouse: { x: 640, y: 360 }, hover: null, lastClick: null };
}

export function navHit(x, y) {
  if (y < 8 || y > 46) return null;
  // Five nav pills across the top.
  for (let i = 0; i < NAV.length; i++) {
    const px = 330 + i * 124;
    if (x >= px && x <= px + 116) return NAV[i].id;
  }
  return null;
}

export function inventoryHit(x, y, slots) {
  if (y < 626 || y > 712) return null;
  const startX = 470;
  for (let i = 0; i < slots.length; i++) {
    const sx = startX + i * 74;
    if (x >= sx && x <= sx + 64) return slots[i];
  }
  return null;
}

export function muteHit(x, y) { return x >= 1210 && x <= 1270 && y >= 8 && y <= 42; }
export function saveHit(x, y) { return x >= 1130 && x <= 1200 && y >= 8 && y <= 42; }

export function titleHit(x, y, state) {
  // Start button centre, save slots below it.
  if (x >= 490 && x <= 790 && y >= 480 && y <= 540) return 'start';
  for (let i = 0; i < 3; i++) {
    const sx = 430 + i * 140;
    if (x >= sx && x <= sx + 120 && y >= 560 && y <= 610) return 'load' + i;
  }
  return null;
}

export function resultsHit(x, y) {
  if (x >= 490 && x <= 790 && y >= 620 && y <= 668) return 'again';
  return null;
}

export function keyWalk(state, keys, dt) {
  const sp = TUNING.walkSpeed * dt;
  let dx = 0, dy = 0;
  if (keys['arrowleft'] || keys['a']) dx -= sp;
  if (keys['arrowright'] || keys['d']) dx += sp;
  if (keys['arrowup'] || keys['w']) dy -= sp;
  if (keys['arrowdown'] || keys['s']) dy += sp;
  if (dx || dy) {
    state.nara.tx = clamp(state.nara.x + dx, 60, 1220);
    state.nara.ty = clamp(state.nara.y + dy, 180, 600);
    state.nara.x = state.nara.tx; state.nara.y = state.nara.ty;
    state.nara.moving = true;
    if (dx < 0) state.nara.facing = -1; else if (dx > 0) state.nara.facing = 1;
    return true;
  }
  return false;
}

export function updateNaraWalk(state, dt) {
  const n = state.nara;
  const dx = n.tx - n.x, dy = n.ty - n.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) { n.x = n.tx; n.y = n.ty; n.moving = false; return; }
  const step = TUNING.walkSpeed * dt;
  const k = Math.min(1, step / d);
  n.x += dx * k; n.y += dy * k;
  n.moving = true; n.walkPhase += dt;
  if (dx < -1) n.facing = -1; else if (dx > 1) n.facing = 1;
}

export function hoverHotspot(room, x, y) {
  return hotspotAt(room, x, y);
}

// Keyboard: arrows/WASD walk, Esc opens the menu (title), M mutes.
export const KEY_HELP = 'Click to walk · Click a hotspot to use it · Arrows/WASD walk · Esc menu · M mute';
