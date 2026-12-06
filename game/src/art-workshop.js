// art-workshop.js — painter for the Workshop interior (warm amber, eye-level).
import { skyGradient, plankWall, glow, grain, drawKite, vignette } from './art.js';
import { seededScatter } from './random.js';

export function drawWorkshop(ctx, state, t) {
  const W = 1280, H = 720;
  // Dusk light through the shutters fills the whole room.
  skyGradient(ctx, W, H, ['#f7b733', '#e2703a', '#7a3524']);
  plankWall(ctx, 0, 40, W, 560, '#8a5a33', '#5d3a1e');
  // Big shuttered window, the room's focal light.
  ctx.fillStyle = '#3a2412'; ctx.fillRect(880, 90, 320, 240);
  const wg = ctx.createLinearGradient(880, 90, 1200, 330);
  wg.addColorStop(0, '#ffe9a0'); wg.addColorStop(1, '#ff9a4d');
  ctx.fillStyle = wg; ctx.fillRect(896, 106, 288, 208);
  glow(ctx, 1040, 210, 180, '#ffd98a', 0.5);
  ctx.fillStyle = '#5d3a1e';
  for (let i = 0; i < 4; i++) ctx.fillRect(896 + i * 74, 106, 12, 208);
  ctx.fillRect(896, 200, 288, 12);
  // Sun disc and distant sea through the glass.
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(1130, 150, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e7f9e'; ctx.fillRect(896, 268, 288, 46);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(920 + i * 60, 282 + i * 8); ctx.lineTo(980 + i * 60, 282 + i * 8); ctx.stroke(); }
  // The bare wall below the window was the cover's emptiest patch: a
  // pinned pattern sheet, a wall peg with coiled string, and a bundle of
  // spare bamboo fill it with workshop craft.
  ctx.fillStyle = '#f5e6c8'; ctx.fillRect(918, 356, 96, 118);
  ctx.fillStyle = '#8a5a33'; ctx.beginPath(); ctx.arc(966, 356, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(966, 380); ctx.lineTo(996, 415); ctx.lineTo(966, 450); ctx.lineTo(936, 415); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(966, 380); ctx.lineTo(966, 450); ctx.moveTo(936, 415); ctx.lineTo(996, 415); ctx.stroke();
  ctx.strokeStyle = '#d7263d'; ctx.beginPath(); ctx.moveTo(966, 450); ctx.quadraticCurveTo(976, 462, 966, 470); ctx.stroke();
  ctx.fillStyle = '#5d3a1e'; ctx.beginPath(); ctx.arc(1140, 372, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1140, 396, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(1140, 396, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#e8d8a0'; ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(838 + i * 7, 470); ctx.lineTo(846 + i * 7, 396); ctx.stroke(); }
  ctx.fillStyle = '#d7263d'; ctx.fillRect(830, 386, 36, 10);
  // Festival line of finished kites across the ceiling beam.
  ctx.fillStyle = '#4a2c14'; ctx.fillRect(0, 52, W, 16);
  ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(60, 68); ctx.lineTo(1220, 68); ctx.stroke();
  const done = state.festivalLine || 0;
  const kiteCols = [['#d7263d', '#f2b705'], ['#1b9aaa', '#f2b705'], ['#3fa34d', '#ffe9a0'], ['#3d3d4d', '#f2b705'], ['#2b3a8f', '#f2b705']];
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 220;
    if (i < done) drawKite(ctx, x, 130, 34, kiteCols[i][0], kiteCols[i][1], true);
    // Empty hook: a dashed ring with a little brass hook below it — no
    // text. The first build stamped "empty hook" five times across the
    // beam, which read as clutter, not craft.
    else {
      ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#e8c890'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, 122, 26, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, 148); ctx.lineTo(x, 162); ctx.arc(x + 5, 162, 5, Math.PI, 0, false); ctx.stroke();
      ctx.restore();
    }
  }
  // Workbench — the focal point, left-centre.
  ctx.fillStyle = '#5d3a1e'; ctx.fillRect(120, 430, 460, 26);
  ctx.fillStyle = '#7a4a26'; ctx.fillRect(110, 456, 480, 18);
  ctx.fillStyle = '#4a2c14'; ctx.fillRect(140, 474, 18, 110); ctx.fillRect(550, 474, 18, 110);
  // Tools crowded on the bench: scissors, spools, brushes, bamboo strips.
  ctx.fillStyle = '#c0c8d0'; ctx.fillRect(160, 408, 52, 8); ctx.fillRect(176, 400, 8, 22);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#d7263d', '#f2b705', '#1b9aaa', '#3fa34d', '#2b3a8f'][i]; ctx.beginPath(); ctx.arc(260 + i * 26, 418, 13, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(256 + i * 26, 404, 8, 6); }
  ctx.strokeStyle = '#e8d8a0'; ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(430 + i * 8, 428); ctx.lineTo(440 + i * 8, 398); ctx.stroke(); }
  // Half-finished kite skin pinned on the bench.
  ctx.fillStyle = '#f5e6c8'; ctx.beginPath(); ctx.moveTo(330, 372); ctx.lineTo(420, 410); ctx.lineTo(330, 448); ctx.lineTo(250, 410); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.beginPath(); ctx.moveTo(330, 372); ctx.lineTo(330, 448); ctx.moveTo(250, 410); ctx.lineTo(420, 410); ctx.stroke();
  // Dye pot (hotspot) steaming on a side table, right of bench.
  ctx.fillStyle = '#6b4226'; ctx.fillRect(640, 470, 130, 90);
  ctx.fillStyle = '#2b3a8f'; ctx.beginPath(); ctx.ellipse(705, 472, 52, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d2a6b'; ctx.fillRect(655, 472, 100, 44);
  ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(t * 2) * 0.1; ctx.strokeStyle = '#dfe9ff'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(680 + i * 24, 468); ctx.quadraticCurveTo(676 + i * 24, 440, 684 + i * 24, 420); ctx.stroke(); }
  ctx.restore();
  glow(ctx, 705, 470, 70, '#7fa0ff', 0.35);
  // Shelves crowded with jars, rolls of paper, finished mini-kites.
  ctx.fillStyle = '#5d3a1e'; ctx.fillRect(60, 330, 300, 14); ctx.fillRect(60, 210, 260, 14);
  for (let i = 0; i < 7; i++) { ctx.fillStyle = ['#d7263d', '#f2b705', '#1b9aaa', '#3fa34d', '#e2703a', '#2b3a8f', '#f5e6c8'][i]; ctx.fillRect(76 + i * 38, 296, 24, 34); }
  for (let i = 0; i < 5; i++) drawKite(ctx, 90 + i * 52, 190, 16, ['#d7263d', '#1b9aaa', '#3fa34d', '#f2b705', '#2b3a8f'][i], '#ffe9a0', false);
  // Hanging lanterns, warm pools of light.
  for (const lx of [420, 760]) {
    ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx, 68); ctx.lineTo(lx, 120); ctx.stroke();
    ctx.fillStyle = '#ff9a4d'; ctx.beginPath(); ctx.ellipse(lx, 150, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.ellipse(lx, 150, 14, 22, 0, 0, Math.PI * 2); ctx.fill();
    glow(ctx, lx, 150, 90, '#ffb347', 0.5);
  }
  // Floor: worn boards, scattered paper scraps and string coils.
  ctx.fillStyle = '#6b4226'; ctx.fillRect(0, 584, W, 136);
  ctx.fillStyle = '#54331c';
  for (let x = 0; x < W; x += 90) ctx.fillRect(x, 584, 3, 136);
  const scraps = seededScatter(7, 14, 60, 600, 1220, 700);
  for (const s of scraps) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.s * 3); ctx.fillStyle = s.s > 0.5 ? '#f5e6c8' : '#e8c890'; ctx.fillRect(-12, -7, 24, 14); ctx.restore(); }
  ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1150, 650, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(1150, 650, 14, 0, Math.PI * 2); ctx.stroke();
  // Dust motes drifting in the light.
  const motes = seededScatter(21, 26, 850, 90, 1220, 330);
  ctx.save(); ctx.fillStyle = '#ffe9a0';
  for (const m of motes) { ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t + m.s * 6); ctx.beginPath(); ctx.arc(m.x + Math.sin(t * 0.5 + m.s * 9) * 8, m.y, 2.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  grain(ctx, W, H, 99, 300);
  vignette(ctx, W, H);
}

// Workshop hotspots live in rooms.js; this painter only paints the room.
export const WORKSHOP_FOCAL = { x: 350, y: 430, label: 'the workbench' };
