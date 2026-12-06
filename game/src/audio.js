// audio.js — WebAudio only, no external files: pentatonic pluck, wind, SFX.
let ctx = null;
let muted = false;
let musicTimer = null;
let windNodes = null;
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
let noteIdx = 0;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; if (windNodes) windNodes.gain.gain.value = muted ? 0 : 0.05; return muted; }

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
  } catch (e) { ctx = null; }
  return ctx;
}

function tone(freq, dur, type, vol, when) {
  if (!ctx || muted) return;
  const t = when || ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type || 'triangle';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

export function sfx(name) {
  ensureAudio();
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  if (name === 'click') tone(660, 0.08, 'sine', 0.08);
  else if (name === 'take') { tone(520, 0.12, 'triangle', 0.1); tone(780, 0.14, 'triangle', 0.08, now + 0.06); }
  else if (name === 'rustle') { tone(300, 0.18, 'sawtooth', 0.03); tone(420, 0.16, 'sawtooth', 0.025, now + 0.05); }
  else if (name === 'splash') { tone(180, 0.3, 'sine', 0.12); tone(120, 0.35, 'sine', 0.08, now + 0.08); }
  else if (name === 'whoosh') { tone(220, 0.5, 'sine', 0.07); tone(440, 0.45, 'sine', 0.05, now + 0.1); }
  else if (name === 'success') { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.11, now + i * 0.09)); }
  else if (name === 'error') tone(160, 0.25, 'square', 0.05);
  else if (name === 'step') tone(200, 0.05, 'sine', 0.03);
}

export function startMusic() {
  ensureAudio();
  if (!ctx || musicTimer) return;
  const melody = [0, 2, 4, 3, 1, 2, 4, 5, 4, 2, 1, 0, 2, 3, 4, 2];
  musicTimer = setInterval(() => {
    if (muted || !ctx) return;
    const deg = melody[noteIdx % melody.length];
    noteIdx++;
    tone(PENTA[deg % PENTA.length], 0.9, 'triangle', 0.05);
    if (noteIdx % 4 === 0) tone(PENTA[0] / 2, 1.6, 'sine', 0.04);
  }, 480);
  startWind();
}

export function startWind() {
  if (!ctx || windNodes) return;
  try {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = muted ? 0 : 0.045;
    src.connect(filt); filt.connect(gain); gain.connect(ctx.destination);
    src.start();
    windNodes = { src, gain };
  } catch (e) { windNodes = null; }
}

export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}

// Audio is lazy: nothing plays until the first click, so the title screen
// stays silent in a fresh browser tab and the staged shots stay quiet.
export function primeAudioOnGesture() { ensureAudio(); startMusic(); }
