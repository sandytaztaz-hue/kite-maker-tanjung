// config.js — stage size, palettes, tuning and room table for the kite game.
export const STAGE_W = 1280;
export const STAGE_H = 720;
export const HUD_TOP = 0;
export const NAV_H = 44;
export const INV_H = 86;
export const DIALOG_H = 118;
export const PLAY_TOP = 52;
export const PLAY_BOTTOM = 720 - INV_H - 8;

export const PALETTES = {
  workshop: { sky: ['#f7b733', '#e2703a', '#8a3b2e'], floor: '#6b4226', accent: '#ffb347', glow: '#ffd98a' },
  terrace: { sky: ['#7fd4d1', '#2e7f9e', '#1d4e6b'], floor: '#3a6b5f', accent: '#35c4b5', glow: '#aef2e8' },
  grove: { sky: ['#bfe8a0', '#5da85a', '#2c6b3a'], floor: '#4a7a3d', accent: '#8fd14f', glow: '#e2ffb0' },
  cliff: { sky: ['#ff9a5c', '#e2543e', '#5b2a6e'], floor: '#7a5a44', accent: '#ff7a59', glow: '#ffe08a' },
  night: { sky: ['#0b1035', '#1b2a6b', '#3a1c71'], floor: '#1c2340', accent: '#ffd166', glow: '#ffe9a8' },
};

export const ROOMS = [
  { id: 'workshop', name: 'Workshop', label: '1 Workshop' },
  { id: 'terrace', name: 'Dye Terrace', label: '2 Terrace' },
  { id: 'grove', name: 'Bamboo Grove', label: '3 Grove' },
  { id: 'cliff', name: 'Clifftop', label: '4 Clifftop' },
  { id: 'night', name: 'Festival Night', label: '5 Festival' },
];

export const DYES = [
  { id: 'red', name: 'Red', color: '#d7263d' },
  { id: 'indigo', name: 'Indigo', color: '#2b3a8f' },
  { id: 'gold', name: 'Gold', color: '#f2b705' },
  { id: 'leaf', name: 'Leaf-green', color: '#3fa34d' },
  { id: 'sea', name: 'Sea-blue', color: '#1b9aaa' },
  { id: 'charcoal', name: 'Charcoal', color: '#3d3d4d' },
];

export const TUNING = {
  walkSpeed: 340,
  windCycleSeconds: 24,
  rainEverySeconds: 55,
  rainDurationSeconds: 9,
  musicTempo: 92,
  grainDots: 420,
};

export function roomName(id) {
  const r = ROOMS.find((x) => x.id === id);
  return r ? r.name : id;
}
export function dyeById(id) {
  return DYES.find((d) => d.id === id) || DYES[0];
}

// Tuning note: walk speed is deliberately brisk so clicks answer at once;
// 340 px/s crosses the 1280-wide stage in under 4 seconds, and hotspot
// actions already fire on the click itself, never after the walk. Wind
// cycles slowly enough to read, fast enough to feel alive.
export const VERSION = '1.0.0-kite-maker';
export const TITLE = 'The Kite-Maker of Tanjung';
