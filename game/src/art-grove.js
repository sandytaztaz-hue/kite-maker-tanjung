// art-grove.js — Bamboo Grove (green shade, wind chimes, cut bamboo).
import { skyGradient, glow, grain, vignette, drawBird } from './art.js';
import { seededScatter } from './random.js';

export function drawGrove(ctx, state, t) {
  const W = 1280, H = 720;
  skyGradient(ctx, W, H, ['#cfeeb0', '#7cc06a', '#2c6b3a']);
  // Sun flecks through the canopy.
  for (const b of [{ x: 240, y: 80 }, { x: 900, y: 70 }]) drawBird(ctx, b.x + Math.sin(t * 0.6 + b.x) * 10, b.y, 11, '#1d3a24');
  // Tallest bamboo — the focal point, centre-right, swaying gently.
  const stalks = seededScatter(31, 26, 40, 60, 1240, 640);
  for (const s of stalks) {
    const h = 380 + s.s * 220; const x = s.x + Math.sin(t * 0.8 + s.s * 8) * (4 + s.s * 8);
    const lean = (s.s - 0.5) * 30;
    ctx.strokeStyle = s.s > 0.6 ? '#4a8a3d' : '#5da85a'; ctx.lineWidth = 7 + s.s * 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 700); ctx.quadraticCurveTo(x + lean * 0.4, 700 - h * 0.6, x + lean, 700 - h); ctx.stroke();
    ctx.strokeStyle = 'rgba(30,60,25,0.5)'; ctx.lineWidth = 2;
    for (let k = 1; k <= 4; k++) { const yy = 700 - (h * k) / 5; ctx.beginPath(); ctx.moveTo(x - 8, yy); ctx.lineTo(x + 8, yy - 3); ctx.stroke(); }
    // Leaves at the top.
    ctx.fillStyle = '#3f8a37';
    for (let l = 0; l < 5; l++) { ctx.save(); ctx.translate(x + lean + (l - 2) * 14, 700 - h + l * 6); ctx.rotate((l - 2) * 0.5); ctx.beginPath(); ctx.ellipse(0, 0, 26, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }
  // Canopy wash across the top.
  ctx.fillStyle = 'rgba(28,90,40,0.35)'; ctx.fillRect(0, 40, W, 90);
  ctx.fillStyle = 'rgba(120,200,90,0.3)';
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(60 + i * 110, 60 + (i % 3) * 14, 90, 26, 0, 0, Math.PI * 2); ctx.fill(); }
  // Mossy floor with ferns and fallen leaves.
  const fg = ctx.createLinearGradient(0, 560, 0, H);
  fg.addColorStop(0, '#5a8a44'); fg.addColorStop(1, '#2c4a24');
  ctx.fillStyle = fg; ctx.fillRect(0, 560, W, 160);
  const leaves = seededScatter(43, 40, 40, 560, 1240, 700);
  for (const l of leaves) { ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.s * 3); ctx.fillStyle = l.s > 0.5 ? '#8fd14f' : '#d8b84a'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  // Ferns.
  ctx.strokeStyle = '#2c6b3a'; ctx.lineWidth = 3;
  for (const fx of [120, 420, 1080, 1220]) {
    for (let f = -2; f <= 2; f++) { ctx.beginPath(); ctx.moveTo(fx, 640); ctx.quadraticCurveTo(fx + f * 16, 600, fx + f * 30, 566); ctx.stroke(); }
  }
  // Cut bamboo stack — the grove's working pile, lower left.
  ctx.fillStyle = '#8a6a3a'; ctx.fillRect(90, 600, 260, 20);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 6 - row; i++) {
      const bx = 110 + i * 38 + row * 18; const by = 596 - row * 26;
      ctx.fillStyle = '#c8a86a'; ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Wind chimes hanging from a low branch, centre.
  ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(560, 150); ctx.lineTo(760, 150); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const cx = 590 + i * 36; const len = 70 + (i % 3) * 22 + Math.sin(t * 2 + i) * 5;
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, 150); ctx.lineTo(cx, 150 + len); ctx.stroke();
    ctx.fillStyle = ['#f2b705', '#d7263d', '#1b9aaa', '#3fa34d', '#f5e6c8'][i];
    ctx.beginPath(); ctx.moveTo(cx, 150 + len); ctx.lineTo(cx - 9, 150 + len + 26); ctx.lineTo(cx + 9, 150 + len + 26); ctx.closePath(); ctx.fill();
    glow(ctx, cx, 150 + len + 12, 26, '#ffe9a0', 0.25);
  }
  // A small stone shrine with offerings, where Jono waits.
  ctx.fillStyle = '#8a8a7a'; ctx.fillRect(980, 520, 130, 90);
  ctx.fillStyle = '#6b6b5a'; ctx.fillRect(1000, 480, 90, 44);
  ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.arc(1045, 470, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2b705'; ctx.fillRect(1010, 540, 70, 10);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#ff9a4d'; ctx.beginPath(); ctx.arc(1024 + i * 22, 528, 5, 0, Math.PI * 2); ctx.fill(); }
  // Fireflies / drifting pollen in the shade.
  const motes = seededScatter(67, 22, 60, 120, 1220, 560);
  ctx.save(); ctx.fillStyle = '#e2ffb0';
  for (const m of motes) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 1.5 + m.s * 10); ctx.beginPath(); ctx.arc(m.x + Math.sin(t + m.s * 7) * 10, m.y, 2.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  grain(ctx, W, H, 41, 280);
  vignette(ctx, W, H);
}

// Grove focal point is the tallest bamboo stand, centre-right.
export const GROVE_FOCAL = { x: 900, y: 300, label: 'the tallest bamboo' };
