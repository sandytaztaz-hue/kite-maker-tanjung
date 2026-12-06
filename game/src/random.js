// random.js — small seeded random generator so staged shots are deterministic.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededScatter(seed, count, x0, y0, x1, y1) {
  const rnd = mulberry32(seed);
  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push({ x: x0 + rnd() * (x1 - x0), y: y0 + rnd() * (y1 - y0), r: 1 + rnd() * 3.2, a: 0.25 + rnd() * 0.55, s: rnd() });
  }
  return pts;
}

export function pickSeeded(seed, arr) {
  const rnd = mulberry32(seed);
  return arr[Math.floor(rnd() * arr.length)];
}

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

// Deterministic helpers are used by the painters so a staged screenshot
// renders identically on every load with the same seed.
export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
