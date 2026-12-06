// art-cliff.js — Clifftop, LOW angle against a big sunset sky (sky-dominant).
import { skyGradient, glow, grain, vignette, drawKite, drawBird } from './art.js';
import { seededScatter } from './random.js';

export function drawCliff(ctx, state, t) {
  const W = 1280, H = 720;
  // Huge sunset sky takes two thirds of the frame.
  skyGradient(ctx, W, H, ['#ffb347', '#ff7a59', '#7a2a6e']);
  // Low sun, big and warm.
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(980, 210, 64, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 980, 210, 260, '#ffcf7a', 0.6);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(140 + i * 220, 130 + (i % 2) * 26, 120, 16, 0, 0, Math.PI * 2); ctx.fill(); }
  // The giant kite dominates the upper frame — the scene's focal point.
  const sway = Math.sin(t * 0.9) * 14;
  drawKite(ctx, 430 + sway, 220, 150, '#d7263d', '#f2b705', true);
  drawKite(ctx, 180 + Math.sin(t * 1.3) * 10, 330, 62, '#1b9aaa', '#ffe9a0', true);
  drawKite(ctx, 760 + Math.cos(t * 0.7) * 12, 130, 52, '#3fa34d', '#f5e6c8', true);
  // Birds crossing the sky.
  for (const b of [{ x: 620, y: 90 }, { x: 880, y: 330 }, { x: 1080, y: 110 }]) drawBird(ctx, b.x + Math.sin(t * 0.8 + b.x) * 16, b.y, 13, '#3a1c2e');
  // Sea far below, with a fishing boat and white caps.
  ctx.fillStyle = '#2e5f8a'; ctx.fillRect(0, 470, W, 90);
  ctx.fillStyle = '#3d7fa8'; ctx.fillRect(0, 470, W, 10);
  // A distant headland on the far shore gives the big sky a horizon to
  // sit on — the first build's sea band met the sky in a flat straight line.
  ctx.fillStyle = '#5b2a6e'; ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(0, 448); ctx.quadraticCurveTo(120, 420, 260, 452); ctx.quadraticCurveTo(320, 464, 340, 470); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a3a8e'; ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(0, 458); ctx.quadraticCurveTo(100, 440, 220, 460); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { const y = 490 + i * 8; ctx.beginPath(); ctx.moveTo(60 + i * 90, y); ctx.lineTo(160 + i * 90, y); ctx.stroke(); }
  ctx.fillStyle = '#5d3a1e'; ctx.beginPath(); ctx.moveTo(880, 520); ctx.lineTo(980, 520); ctx.lineTo(960, 540); ctx.lineTo(900, 540); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f5e6c8'; ctx.beginPath(); ctx.moveTo(930, 520); ctx.lineTo(930, 478); ctx.lineTo(962, 516); ctx.closePath(); ctx.fill();
  // Cliff rock face, low angle: dark mass rising from the bottom.
  ctx.fillStyle = '#4a3428'; ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 560); ctx.lineTo(220, 540); ctx.lineTo(420, 580); ctx.lineTo(640, 545); ctx.lineTo(880, 575); ctx.lineTo(1100, 550); ctx.lineTo(1280, 585); ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d4636';
  ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 640); ctx.lineTo(300, 620); ctx.lineTo(640, 650); ctx.lineTo(980, 620); ctx.lineTo(1280, 650); ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
  // Grass tufts and wildflowers on the edge.
  const tufts = seededScatter(83, 46, 20, 560, 1260, 640);
  for (const p of tufts) { ctx.strokeStyle = p.s > 0.5 ? '#8fd14f' : '#d8b84a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 4, p.y - 12); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 4, p.y - 13); ctx.stroke(); }
  // Wind socks streaming — the wind-reading mechanic, visible and live.
  // Revision: the first build's socks were solid red pennants, which read
  // as flags. Real windsocks are tapered cones with bands, so each sock is
  // now drawn as three tapering bands (orange / cream / orange) that
  // narrow toward the tail and flutter with the wind.
  const socks = [{ x: 180, y: 560 }, { x: 1080, y: 560 }, { x: 640, y: 545 }];
  for (const s of socks) {
    ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x, s.y - 110); ctx.stroke();
    const len = 46 + (state.windSpeed || 4) * 8;
    const dir = state.windDir || 1;
    const flutter = Math.sin(t * 4 + s.x) * 5;
    ctx.save(); ctx.translate(s.x, s.y - 108);
    const bands = ['#ff7a59', '#ffe9a0', '#ff7a59'];
    bands.forEach((c, i) => {
      const x0 = dir * (len * i / 3), x1 = dir * (len * (i + 1) / 3);
      const w0 = 22 - i * 6, w1 = 22 - (i + 1) * 6;
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x1, 4 + flutter * (i + 1) / 3); ctx.lineTo(x1, 4 + w1 + flutter * (i + 1) / 3); ctx.lineTo(x0, w0); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
  }
  // Wind streaks across the sky sell the strong wind the socks report.
  ctx.save(); ctx.strokeStyle = 'rgba(255,240,200,0.4)'; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const sy = 90 + i * 52; const sx = ((i * 317 + t * 90) % 1400) - 60;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 60, sy + 6, sx + 120, sy); ctx.stroke();
  }
  ctx.restore();
  // A kite-testing post with spare string spools at the cliff edge.
  ctx.fillStyle = '#6b4226'; ctx.fillRect(520, 600, 14, 80);
  ctx.fillStyle = '#8a5a33'; ctx.beginPath(); ctx.arc(527, 596, 18, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#d7263d', '#1b9aaa', '#f2b705'][i]; ctx.beginPath(); ctx.arc(580 + i * 34, 660, 14, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(576 + i * 34, 646, 8, 6); }
  grain(ctx, W, H, 13, 260);
  vignette(ctx, W, H);
}

// Cliff focal point is the giant kite in the sky, upper frame.
export const CLIFF_FOCAL = { x: 430, y: 220, label: 'the giant kite' };
