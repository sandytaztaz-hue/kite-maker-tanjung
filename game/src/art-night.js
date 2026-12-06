// art-night.js — Festival Night finale (deep blue, glowing kites as lanterns).
import { skyGradient, glow, grain, vignette, drawKite } from './art.js';
import { seededScatter } from './random.js';

export function drawNight(ctx, state, t) {
  const W = 1280, H = 720;
  skyGradient(ctx, W, H, ['#0b1035', '#1b2a6b', '#3a1c71']);
  // Stars.
  const stars = seededScatter(101, 90, 0, 50, W, 320);
  ctx.save(); ctx.fillStyle = '#ffffff';
  for (const s of stars) { ctx.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(t * 0.8 + s.s * 9)); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  // Moon.
  ctx.fillStyle = '#f5eeda'; ctx.beginPath(); ctx.arc(1120, 110, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8cfae'; ctx.beginPath(); ctx.arc(1106, 100, 9, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(1132, 122, 7, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 1120, 110, 130, '#f5eeda', 0.4);
  // Glowing kites as lanterns overhead — the festival line, full.
  const kiteCols = [['#d7263d', '#f2b705'], ['#1b9aaa', '#f2b705'], ['#3fa34d', '#ffe9a0'], ['#3d3d4d', '#f2b705'], ['#2b3a8f', '#f2b705']];
  const done = state.festivalLine || 0;
  kiteCols.forEach((c, i) => {
    const x = 150 + i * 240; const y = 170 + (i % 2) * 46 + Math.sin(t + i * 1.4) * 8;
    if (i < done) { glow(ctx, x, y, 110, c[0], 0.5); drawKite(ctx, x, y, 56, c[0], c[1], true); }
    else { ctx.save(); ctx.globalAlpha = 0.35; drawKite(ctx, x, y, 56, '#5a5a7a', '#8a8aa0', false); ctx.restore(); }
  });
  // Strings of festival lanterns across the sky.
  ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 300); ctx.quadraticCurveTo(640, 340, 1280, 296); ctx.stroke();
  for (let i = 0; i < 14; i++) {
    const x = 40 + i * 90; const y = 300 + Math.sin(i * 0.5) * 12 + 8;
    const col = ['#ff9a4d', '#ffd166', '#ff5a5a', '#7fd4d1'][i % 4];
    glow(ctx, x, y, 30, col, 0.55);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, 11, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Village rooftops and warm windows below.
  ctx.fillStyle = '#141a33';
  for (let i = 0; i < 8; i++) { const x = i * 170 - 20; ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x + 85, 490); ctx.lineTo(x + 170, 560); ctx.closePath(); ctx.fill(); ctx.fillRect(x + 10, 560, 150, 90); }
  for (let i = 0; i < 10; i++) { const x = 60 + i * 125; glow(ctx, x, 600, 34, '#ffb347', 0.7); ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 12, 588, 24, 24); }
  // Bonfire glow at the centre of the square.
  glow(ctx, 640, 640, 180, '#ff7a2a', 0.65);
  ctx.fillStyle = '#ff9a4d';
  ctx.beginPath(); ctx.moveTo(610, 660); ctx.quadraticCurveTo(640, 580 + Math.sin(t * 6) * 12, 670, 660); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(622, 660); ctx.quadraticCurveTo(640, 606 + Math.sin(t * 7) * 8, 658, 660); ctx.closePath(); ctx.fill();
  // Crowd silhouettes dancing around the fire.
  const crowd = seededScatter(202, 26, 120, 600, 1160, 680);
  for (const p of crowd) {
    ctx.fillStyle = '#0d0d1e';
    ctx.beginPath(); ctx.arc(p.x, p.y - 26, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(p.x - 9, p.y - 18, 18, 34);
    ctx.strokeStyle = '#0d0d1e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(p.x - 8, p.y - 8); ctx.lineTo(p.x - 18, p.y - 26 + Math.sin(t * 3 + p.s * 8) * 6); ctx.stroke();
  }
  // Ground.
  ctx.fillStyle = '#1c2340'; ctx.fillRect(0, 640, W, 80);
  grain(ctx, W, H, 55, 240);
  vignette(ctx, W, H);
}

// Night focal point is the row of glowing festival kites overhead.
export const NIGHT_FOCAL = { x: 640, y: 200, label: 'the glowing kites' };
