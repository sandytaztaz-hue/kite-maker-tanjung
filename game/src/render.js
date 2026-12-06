// render.js — frame assembly: room painter + characters + HUD + dialogue + inventory.
import { drawWorkshop } from './art-workshop.js';
import { drawTerrace } from './art-terrace.js';
import { drawGrove } from './art-grove.js';
import { drawCliff } from './art-cliff.js';
import { drawNight } from './art-night.js';
import { drawCharacter } from './characters.js';
import { hotspotsFor, npcsFor, NAV, cursorFor } from './rooms.js';
import { hotspotRing, roundRect, glow, drawKite } from './art.js';
import { drawItemIcon, itemLabel } from './inventory.js';
import { gradeFor } from './puzzles.js';
import { isMuted } from './audio.js';

const PAINTERS = { workshop: drawWorkshop, terrace: drawTerrace, grove: drawGrove, cliff: drawCliff, night: drawNight };

export function drawRoom(ctx, state, t) {
  const painter = PAINTERS[state.room] || drawWorkshop;
  painter(ctx, state, t);
}

export function drawCharacters(ctx, state, t) {
  // NPCs first (behind), Nara last (in front).
  for (const npc of npcsFor(state.room)) {
    drawCharacter(ctx, npc.id, npc.x, npc.y, { t, facing: npc.x < state.nara.x ? 1 : -1 });
  }
  if (state.screen === 'play') {
    drawCharacter(ctx, 'nara', state.nara.x, state.nara.y, {
      t, walkPhase: state.nara.walkPhase, moving: state.nara.moving,
      facing: state.nara.facing, holdingCloth: state.inventory.slots.includes('cloth') || state.inventory.slots.includes('dyedCloth'),
    });
  }
}

export function drawHotspots(ctx, state, t) {
  for (const h of hotspotsFor(state.room)) {
    const hovered = state.hover && state.hover.id === h.id;
    hotspotRing(ctx, h.x, h.y, h.r * 0.55, t, hovered);
    // No label here: the cursor hint next to the mouse (drawHUD) already
    // names the hovered hotspot. A second anchored label printed the same
    // text twice in every frame and collided with character name tags.
    if (!hovered && (h.kind === 'talk' || h.kind === 'use')) {
      // Small pulsing dot marks usable hotspots even without hovering.
      ctx.save(); ctx.fillStyle = 'rgba(255,214,120,0.95)';
      ctx.beginPath(); ctx.arc(h.x, h.y - h.r * 0.55 - 4, 4 + Math.sin(t * 3) * 1.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
}

export function drawHUD(ctx, state, t) {
  // Top navigation strip — always visible so the journey reads in every frame.
  ctx.fillStyle = 'rgba(16,12,10,0.82)'; ctx.fillRect(0, 0, 1280, 48);
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('The Kite-Maker of Tanjung', 16, 30);
  NAV.forEach((n, i) => {
    const x = 330 + i * 124;
    const active = state.room === n.id;
    ctx.fillStyle = active ? '#f2b705' : 'rgba(255,233,176,0.22)';
    roundRect(ctx, x, 9, 116, 30, 15); ctx.fill();
    ctx.fillStyle = active ? '#2b1c0c' : '#ffe9b0';
    ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(n.label, x + 58, 29);
  });
  // Save + mute buttons.
  ctx.fillStyle = 'rgba(255,233,176,0.22)'; roundRect(ctx, 1130, 9, 70, 30, 8); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center'; ctx.fillText('Save', 1165, 29);
  ctx.fillStyle = 'rgba(255,233,176,0.22)'; roundRect(ctx, 1210, 9, 58, 30, 8); ctx.fill();
  ctx.fillText(isMuted() ? 'Muted' : 'Sound', 1239, 29);
  // Festival line progress: five kite hooks, filled as orders finish.
  ctx.fillStyle = 'rgba(16,12,10,0.6)'; roundRect(ctx, 16, 56, 250, 30, 15); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('Festival line: ' + state.festivalLine + '/5', 28, 76);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < state.festivalLine ? '#f2b705' : 'rgba(255,233,176,0.35)';
    ctx.beginPath(); ctx.arc(168 + i * 18, 71, 6, 0, Math.PI * 2); ctx.fill();
  }
  // Wind indicator.
  const w = state.wind;
  ctx.fillStyle = 'rgba(16,12,10,0.6)'; roundRect(ctx, 1010, 56, 254, 30, 15); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('Wind: ' + (w.label || 'Breeze'), 1022, 76);
  // Objective line.
  ctx.fillStyle = 'rgba(16,12,10,0.6)'; roundRect(ctx, 280, 56, 700, 30, 15); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'italic 14px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('Objective: ' + state.objective, 630, 76);
  // Cursor hint near the mouse.
  if (state.hover) {
    ctx.fillStyle = 'rgba(16,12,10,0.8)';
    const txt = cursorFor(state.hover.kind) + ' — ' + state.hover.label;
    ctx.font = '13px Georgia'; const wdt = ctx.measureText(txt).width + 16;
    roundRect(ctx, state.mouse.x + 14, state.mouse.y - 12, wdt, 24, 12); ctx.fill();
    ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'left'; ctx.fillText(txt, state.mouse.x + 22, state.mouse.y + 5);
  }
}

export function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const y = 720 - 118 - 86 - 6;
  ctx.fillStyle = 'rgba(16,12,10,0.88)'; roundRect(ctx, 90, y, 1100, 104, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,120,0.6)'; ctx.lineWidth = 2; roundRect(ctx, 90, y, 1100, 104, 16); ctx.stroke();
  ctx.fillStyle = '#f2b705'; ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(state.dialogue.speaker, 116, y + 28);
  ctx.fillStyle = '#ffe9b0'; ctx.font = '17px Georgia';
  wrapText(ctx, state.dialogue.text, 116, y + 54, 1050, 24);
  ctx.fillStyle = 'rgba(255,233,176,0.6)'; ctx.font = 'italic 12px Georgia'; ctx.textAlign = 'right';
  ctx.fillText('click to continue', 1170, y + 88);
}

export function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = ''; let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = word; yy += lh; }
    else line = test;
  }
  ctx.fillText(line, x, yy);
}

export function drawInventory(ctx, state) {
  const y = 720 - 86;
  ctx.fillStyle = 'rgba(16,12,10,0.88)'; ctx.fillRect(0, y, 1280, 86);
  ctx.fillStyle = '#f2b705'; ctx.fillRect(0, y, 1280, 3);
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('Inventory — click an item, then a hotspot to use it', 16, y + 26);
  ctx.font = '13px Georgia'; ctx.fillStyle = 'rgba(255,233,176,0.7)';
  ctx.fillText('Click to walk · Arrows/WASD walk · Esc menu · M mute', 16, y + 62);
  const slots = state.inventory.slots;
  slots.forEach((id, i) => {
    const x = 470 + i * 74;
    const sel = state.inventory.selected === id;
    ctx.fillStyle = sel ? '#f2b705' : 'rgba(255,233,176,0.16)';
    roundRect(ctx, x, y + 10, 64, 64, 10); ctx.fill();
    if (sel) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; roundRect(ctx, x, y + 10, 64, 64, 10); ctx.stroke(); }
    drawItemIcon(ctx, id, x + 32, y + 36, 34, state.inventory);
    ctx.fillStyle = sel ? '#2b1c0c' : '#ffe9b0'; ctx.font = '11px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(itemLabel(id, state.inventory).slice(0, 14), x + 32, y + 66);
  });
  // Empty-slot outlines so the strip always reads as a strip.
  for (let i = slots.length; i < 6; i++) {
    const x = 470 + i * 74;
    ctx.strokeStyle = 'rgba(255,233,176,0.25)'; ctx.lineWidth = 1.5;
    roundRect(ctx, x, y + 10, 64, 64, 10); ctx.stroke();
  }
}

export function drawTitle(ctx, state, t) {
  // Title screen: painted dusk sky, giant kites, title, start + save slots.
  drawCliff(ctx, state, t);
  ctx.fillStyle = 'rgba(10,10,30,0.55)'; ctx.fillRect(0, 0, 1280, 720);
  glow(ctx, 640, 220, 320, '#ffcf7a', 0.5);
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('The Kite-Maker of Tanjung', 640, 190);
  ctx.fillStyle = '#f2b705'; ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('4 rooms · 5 kite orders · 3 wind puzzles · 6 dyes · 4 named souls · 1 festival night', 640, 232);
  ctx.fillStyle = '#fff'; ctx.font = '17px Georgia';
  ctx.fillText('Tomorrow is the Layang-Layang Festival. Five kites must fly by nightfall —', 640, 280);
  ctx.fillText('and every kite must fit the person who flies it.', 640, 306);
  // Start button.
  ctx.fillStyle = '#f2b705'; roundRect(ctx, 490, 480, 300, 60, 14); ctx.fill();
  ctx.fillStyle = '#2b1c0c'; ctx.font = 'bold 24px Georgia'; ctx.fillText('Start the day', 640, 518);
  // Save slots.
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 15px Georgia';
  ctx.fillText('Continue — save slots', 640, 552);
  for (let i = 0; i < 3; i++) {
    const x = 430 + i * 140;
    ctx.fillStyle = 'rgba(255,233,176,0.2)'; roundRect(ctx, x, 560, 120, 50, 10); ctx.fill();
    ctx.fillStyle = '#ffe9b0'; ctx.font = '14px Georgia';
    ctx.fillText('Slot ' + (i + 1), x + 60, 590);
  }
  ctx.fillStyle = 'rgba(255,233,176,0.75)'; ctx.font = '13px Georgia';
  ctx.fillText('A point-and-click adventure · original art, music and story · no downloads', 640, 650);
}

export function drawResults(ctx, state, t) {
  drawNight(ctx, state, t);
  const g = gradeFor(state);
  // Lighter dim than before (0.72 hid the glowing festival kites behind
  // the panel); the night sky now reads through around the ledger.
  ctx.fillStyle = 'rgba(10,10,30,0.5)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(16,12,10,0.92)'; roundRect(ctx, 240, 70, 800, 540, 18); ctx.fill();
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 3; roundRect(ctx, 240, 70, 800, 540, 18); ctx.stroke();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('Festival Night — Results Ledger', 640, 120);
  ctx.fillStyle = '#f2b705'; ctx.font = 'bold 24px Georgia';
  ctx.fillText(g.grade, 640, 160);
  ctx.fillStyle = '#ffe9b0'; ctx.font = '17px Georgia';
  ctx.fillText(g.finished + ' of 5 kites flown · average score ' + g.average, 640, 190);
  // Per-order score graph.
  g.scores.forEach((s, i) => {
    const y = 220 + i * 62;
    ctx.fillStyle = '#ffe9b0'; ctx.font = '15px Georgia'; ctx.textAlign = 'left';
    ctx.fillText(s.title + ' — ' + s.customer, 280, y + 6);
    ctx.fillStyle = 'rgba(255,233,176,0.2)'; roundRect(ctx, 560, y - 8, 300, 20, 10); ctx.fill();
    ctx.fillStyle = s.done ? '#3fa34d' : '#5a5a7a';
    roundRect(ctx, 560, y - 8, Math.max(4, 300 * (s.score / 100)), 20, 10); ctx.fill();
    ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'left';
    ctx.fillText(s.done ? String(s.score) : '— not flown', 872, y + 6);
  });
  // The five finished kites, hung in a row across the foot of the ledger —
  // the empty gap under the last score bar now shows the festival line full.
  // No tails: a tailed kite dangles ~100 px and crossed the footer line.
  const kiteCols = [['#d7263d', '#f2b705'], ['#1b9aaa', '#f2b705'], ['#3fa34d', '#ffe9a0'], ['#3d3d4d', '#f2b705'], ['#2b3a8f', '#f2b705']];
  g.scores.forEach((s, i) => {
    const x = 480 + i * 80;
    if (s.done) { glow(ctx, x, 535, 44, kiteCols[i][0], 0.45); drawKite(ctx, x, 535, 22, kiteCols[i][0], kiteCols[i][1], false); }
    else { ctx.save(); ctx.globalAlpha = 0.35; drawKite(ctx, x, 535, 22, '#5a5a7a', '#8a8aa0', false); ctx.restore(); }
  });
  ctx.fillStyle = '#f2b705'; roundRect(ctx, 490, 620 - 0, 300, 48, 12); ctx.fill();
  ctx.fillStyle = '#2b1c0c'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('Play again', 640, 650);
  ctx.fillStyle = 'rgba(255,233,176,0.8)'; ctx.font = 'italic 14px Georgia';
  ctx.fillText('Five kites, five stories, one sky over Tanjung.', 640, 596);
}

// Render order is fixed: room, characters, hotspots, HUD, dialogue, inventory
// — so the HUD and dialogue always sit on top of the painted scene.
export function renderFrame(ctx, state, t) {
  if (state.screen === 'title') { drawTitle(ctx, state, t); return; }
  if (state.screen === 'results') { drawResults(ctx, state, t); return; }
  drawRoom(ctx, state, t);
  drawCharacters(ctx, state, t);
  drawHotspots(ctx, state, t);
  drawHUD(ctx, state, t);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
}
