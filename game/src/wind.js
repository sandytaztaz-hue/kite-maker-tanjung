// wind.js — wind model, socks, flags and flight windows (signature mechanic).
export const WIND_STATES = [
  { id: 'calm', name: 'Calm', speed: 2, label: 'Calm — dancer\u2019s wind', min: 0, max: 3 },
  { id: 'breeze', name: 'Breeze', speed: 5, label: 'Breeze — easy flying', min: 3, max: 7 },
  { id: 'strong', name: 'Strong', speed: 9, label: 'Strong — sailor\u2019s wind', min: 7, max: 12 },
];

export function createWind() {
  return { index: 1, dir: 1, speed: 5, timer: 0, cycle: 24, label: 'Breeze — easy flying' };
}

export function windState(wind) { return WIND_STATES[wind.index % WIND_STATES.length]; }

export function updateWind(wind, dt, onChange) {
  wind.timer += dt;
  if (wind.timer >= wind.cycle) {
    wind.timer = 0;
    wind.index = (wind.index + 1) % WIND_STATES.length;
    if (wind.index === 2) wind.dir = -wind.dir;
    const st = windState(wind);
    wind.speed = st.speed; wind.label = st.label;
    if (onChange) onChange(st);
  }
  return wind;
}

export function setWind(wind, id) {
  const i = WIND_STATES.findIndex((w) => w.id === id);
  if (i >= 0) { wind.index = i; const st = WIND_STATES[i]; wind.speed = st.speed; wind.label = st.label; wind.timer = 0; }
  return wind;
}

export function windFits(order, wind) {
  if (!order) return false;
  if (order.wind === 'any') return true;
  if (order.wind === 'calm') return windState(wind).id === 'calm';
  if (order.wind === 'strong') return windState(wind).id === 'strong';
  return true;
}

export function windHint(order, wind) {
  if (windFits(order, wind)) return 'Wind is right — fly it now!';
  if (order.wind === 'calm') return 'Wait for calm wind — watch the socks go still.';
  if (order.wind === 'strong') return 'Wait for strong wind — watch the socks stream hard.';
  return 'The wind will turn — watch the socks.';
}

export function drawWindSock(ctx, x, y, wind, t) {
  const st = windState(wind);
  const len = 30 + st.speed * 7;
  ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 84); ctx.stroke();
  ctx.save(); ctx.translate(x, y - 82);
  ctx.fillStyle = '#ff7a59';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(wind.dir * len, 5 + Math.sin(t * 3 + x) * 4); ctx.lineTo(wind.dir * len, 22); ctx.lineTo(0, 20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a0'; ctx.fillRect(wind.dir > 0 ? 6 : -len + 6, 7, 16, 7);
  ctx.restore();
  return st;
}

// Wind cycles calm -> breeze -> strong, so every order's window arrives
// within one cycle and the player is never stuck waiting long.
export function nextWindName(wind) { return WIND_STATES[(wind.index + 1) % WIND_STATES.length].name; }
