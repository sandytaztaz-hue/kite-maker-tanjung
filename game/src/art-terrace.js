// art-terrace.js — Dye Terrace, HIGH angle looking down the vat row (cool indigo).
import { skyGradient, glow, grain, vignette, drawBird } from './art.js';
import { seededScatter } from './random.js';
import { DYES } from './config.js';

export function drawTerrace(ctx, state, t) {
  const W = 1280, H = 720;
  skyGradient(ctx, W, H, ['#8fd8d4', '#3d8fa8', '#1d4e6b']);
  // Distant sea band at the top, seen over the terrace wall.
  ctx.fillStyle = '#1b6b8a'; ctx.fillRect(0, 52, W, 74);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { const y = 70 + i * 12; ctx.beginPath(); ctx.moveTo(40 + i * 30, y); ctx.lineTo(240 + i * 40, y); ctx.stroke(); }
  for (const b of [{ x: 300, y: 100 }, { x: 700, y: 96 }, { x: 1020, y: 104 }]) drawBird(ctx, b.x + Math.sin(t * 0.7 + b.x) * 12, b.y, 12, '#20303a');
  // Terrace floor in steep perspective: wide at the bottom, narrow at top.
  const fg = ctx.createLinearGradient(0, 120, 0, H);
  fg.addColorStop(0, '#5a8a7a'); fg.addColorStop(1, '#2c4a3e');
  ctx.fillStyle = fg; ctx.fillRect(0, 120, W, H - 120);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(640 + (i - 3) * 40, 130); ctx.lineTo(640 + (i - 3) * 260, H); ctx.lineTo(640 + (i - 2) * 260, H); ctx.lineTo(640 + (i - 2) * 40, 130); ctx.fill(); }
  // Row of six indigo dye vats receding down the terrace — the focal row.
  // Vat colours match their hotspots exactly: sea, indigo, gold, leaf, red, charcoal.
  // Revision: the row used to run to y 545, so the red and charcoal vats
  // (and their labels) sat behind the dialogue box (top edge y 510) and
  // read as dim smudges. Every vat now ends above y 505 with its label
  // clear of the dialogue box.
  const vats = [
    { x: 200, y: 240, r: 58, dyeId: 'sea' }, { x: 430, y: 272, r: 68, dyeId: 'indigo' },
    { x: 660, y: 306, r: 80, dyeId: 'gold' }, { x: 900, y: 342, r: 94, dyeId: 'leaf' },
    { x: 1120, y: 392, r: 104, dyeId: 'red' }, { x: 520, y: 452, r: 56, dyeId: 'charcoal' },
  ];
  vats.forEach((v) => {
    const dye = DYES.find((d) => d.id === v.dyeId) || DYES[0];
    // Stone rim.
    ctx.fillStyle = '#8a7a62'; ctx.beginPath(); ctx.ellipse(v.x, v.y, v.r + 14, (v.r + 14) * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b5d49'; ctx.beginPath(); ctx.ellipse(v.x, v.y + 8, v.r + 10, (v.r + 10) * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    // Liquid surface, gently rippling.
    ctx.fillStyle = dye.color; ctx.beginPath(); ctx.ellipse(v.x, v.y, v.r, v.r * 0.38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(v.x, v.y, v.r * (0.3 + k * 0.25) + Math.sin(t * 2 + k) * 4, v.r * 0.38 * (0.3 + k * 0.25), 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
    glow(ctx, v.x, v.y, v.r + 30, dye.color, 0.22);
    // Steam curls.
    ctx.save(); ctx.globalAlpha = 0.4; ctx.strokeStyle = '#eaf6f4'; ctx.lineWidth = 3;
    for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(v.x - 26 + s * 26, v.y - 14); ctx.quadraticCurveTo(v.x - 34 + s * 26, v.y - 52 - Math.sin(t + s) * 6, v.x - 22 + s * 26, v.y - 74); ctx.stroke(); }
    ctx.restore();
    // Dye label stone, below the vat so the hotspot ring never crosses it.
    ctx.fillStyle = '#f5e6c8'; ctx.fillRect(v.x - 34, v.y + v.r * 0.58, 68, 20);
    ctx.fillStyle = '#20303a'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center'; ctx.fillText(dye.name, v.x, v.y + v.r * 0.58 + 14);
  });
  // Washing lines overhead, cloths fluttering in the wind.
  ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(40, 128); ctx.quadraticCurveTo(640, 96, 1240, 136); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(80, 178); ctx.quadraticCurveTo(640, 152, 1200, 186); ctx.stroke();
  const clothCols = ['#d7263d', '#f2b705', '#1b9aaa', '#3fa34d', '#f5e6c8', '#2b3a8f'];
  clothCols.forEach((c, i) => {
    const x = 150 + i * 180; const y = 116 + Math.sin(i * 1.7) * 8;
    const sway = Math.sin(t * 2.2 + i) * 6;
    ctx.save(); ctx.translate(x + sway, y); ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(20, 74); ctx.lineTo(-20, 74); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(-26, 0, 52, 6); ctx.restore();
  });
  // Splashed colour puddles and dye buckets crowded along the edges.
  const splashes = seededScatter(55, 18, 60, 480, 1220, 700);
  for (const s of splashes) { ctx.fillStyle = DYES[Math.floor(s.s * 6)].color; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(s.x, s.y, 14 + s.r * 4, 6 + s.r * 2, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  // Buckets sit at y 455 now: they used to stand at y 560, hidden behind
  // the dialogue box whenever a line was showing.
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#7a5a33'; ctx.fillRect(90 + i * 46, 455, 34, 40); ctx.fillStyle = DYES[i].color; ctx.fillRect(94 + i * 46, 451, 26, 8); }
  // Rain shower: scene darkens, streaks fall, steam rises thicker.
  if (state.raining) {
    ctx.fillStyle = 'rgba(20,40,70,0.28)'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(200,225,255,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 70; i++) { const rx = (i * 97 + t * 420) % W; const ry = (i * 173 + t * 900) % H; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 8, ry + 26); ctx.stroke(); }
  }
  // Wind sock on a pole at the terrace edge, streaming with the wind.
  const wx = 1180, wy = 150;
  ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx, 300); ctx.stroke();
  const wdir = state.windDir || 1;
  ctx.save(); ctx.translate(wx, wy + 8);
  ctx.fillStyle = '#ff7a59';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(wdir * (50 + (state.windSpeed || 4) * 7), 6 + Math.sin(t * 3) * 4); ctx.lineTo(wdir * (50 + (state.windSpeed || 4) * 7), 26); ctx.lineTo(0, 22); ctx.closePath(); ctx.fill();
  ctx.restore();
  grain(ctx, W, H, 77, 260);
  vignette(ctx, W, H);
}

// Terrace focal point is the vat row; the high angle makes the dyes read
// as a colour chart even when the frame is shrunk to a thumbnail.
export const TERRACE_FOCAL = { x: 660, y: 320, label: 'the dye vats' };
