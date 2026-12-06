// art.js — shared painted-scene helpers: skies, grain, glow, wood, cloth.
import { seededScatter } from './random.js';

export function skyGradient(ctx, w, h, colors) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, colors[0]); g.addColorStop(0.55, colors[1]); g.addColorStop(1, colors[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

export function grain(ctx, w, h, seed, count) {
  const pts = seededScatter(seed, count || 320, 0, 0, w, h);
  ctx.save();
  for (const p of pts) {
    ctx.globalAlpha = p.a * 0.35;
    ctx.fillStyle = p.s > 0.5 ? '#ffffff' : '#000000';
    ctx.fillRect(p.x, p.y, p.r, p.r);
  }
  ctx.restore();
}

export function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = alpha == null ? 0.55 : alpha;
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

export function plankWall(ctx, x, y, w, h, base, dark) {
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = dark;
  for (let yy = y + 26; yy < y + h; yy += 34) ctx.fillRect(x, yy, w, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let yy = y + 6; yy < y + h; yy += 34) ctx.fillRect(x, yy, w, 2);
}

export function drawKite(ctx, x, y, size, c1, c2, tail) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = c1;
  ctx.beginPath(); ctx.moveTo(0, -size); ctx.lineTo(size * 0.62, 0); ctx.lineTo(0, size * 0.72); ctx.lineTo(-size * 0.62, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,10,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -size); ctx.lineTo(0, size * 0.72); ctx.moveTo(-size * 0.62, 0); ctx.lineTo(size * 0.62, 0); ctx.stroke();
  ctx.fillStyle = c2;
  ctx.beginPath(); ctx.moveTo(0, -size * 0.45); ctx.lineTo(size * 0.3, 0); ctx.lineTo(0, size * 0.35); ctx.lineTo(-size * 0.3, 0); ctx.closePath(); ctx.fill();
  if (tail) {
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, size * 0.72);
    for (let i = 1; i <= 4; i++) ctx.lineTo(Math.sin(i * 1.3) * 14, size * 0.72 + i * 22);
    ctx.stroke();
    ctx.fillStyle = c2;
    for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(Math.sin(i * 1.3) * 14, size * 0.72 + i * 22, 7, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

export function drawBird(ctx, x, y, s, color) {
  ctx.save(); ctx.strokeStyle = color || '#2b2b3a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - s, y); ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.8, x, y);
  ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.8, x + s, y); ctx.stroke(); ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function label(ctx, text, x, y, opts) {
  const o = opts || {};
  ctx.save();
  ctx.font = (o.bold ? 'bold ' : '') + (o.size || 15) + 'px Georgia, serif';
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = o.bg || 'rgba(20,16,12,0.78)';
  roundRect(ctx, x - w / 2, y - 13, w, 26, 13); ctx.fill();
  ctx.strokeStyle = o.border || 'rgba(255,220,150,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = o.color || '#ffe9b0'; ctx.fillText(text, x, y + 1);
  ctx.restore();
}

export function hotspotRing(ctx, x, y, r, t, pulse) {
  const rr = r + Math.sin(t * 3 + x) * 3 * (pulse ? 1 : 0.4);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,214,120,0.95)'; ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]); ctx.lineDashOffset = -t * 22;
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,214,120,0.9)';
  ctx.beginPath(); ctx.arc(x, y - rr - 4, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Every painter shares these helpers so the five rooms feel like one
// village painted by one hand, in five different lights.
export function vignette(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.45, w / 2, h / 2, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
