// state.js — game state, save slots (3, localStorage), festival line.
import { createInventory } from './inventory.js';
import { createOrderState, finishedCount } from './puzzles.js';
import { createWind } from './wind.js';

export const SAVE_KEY = 'kite-maker-tanjung-saves-v1';

export function createState() {
  return {
    screen: 'title', // title | play | night | results
    room: 'workshop',
    nara: { x: 640, y: 560, tx: 640, ty: 560, moving: false, walkPhase: 0, facing: 1 },
    inventory: createInventory(),
    orders: createOrderState(),
    festivalLine: 0,
    wind: createWind(),
    raining: false,
    rainTimer: 0,
    time: 0,
    dialogue: null, // {speaker, text}
    objective: 'Talk to Pak Darma in the workshop.',
    selectedDye: null,
    hover: null,
    mouse: { x: 640, y: 360 },
    cursorKind: 'walk',
    muted: false,
    seed: 42,
    playLog: [],
  };
}

export function objectiveFor(state) {
  refreshObjective(state);
  return state.objective;
}

export function refreshObjective(state) {
  const n = finishedCount(state);
  if (n >= 5) { state.objective = 'All five kites fly! Go to the Festival Night.'; return; }
  if (state.inventory.slots.includes('kite')) {
    const ord = state.orders[state.inventory.kiteFor];
    if (ord && ord.tested) state.objective = 'Carry the finished kite to its owner.';
    else state.objective = 'Test the kite at the Clifftop — watch the wind socks.';
    return;
  }
  // Active order: find first asked-but-unfinished order.
  const ids = ['jono', 'sari', 'bima', 'lestari', 'ceremonial'];
  for (const id of ids) {
    const o = state.orders[id];
    if (o.asked && !o.done) {
      if (!state.inventory.slots.includes('cloth') && !state.inventory.slots.includes('dyedCloth')) { state.objective = 'Take fresh cloth from the workbench.'; return; }
      if (!o.dyed) { state.objective = 'Dye the cloth at the terrace vats.'; return; }
      state.objective = 'Assemble the kite at the workbench (needs bamboo + string).';
      return;
    }
  }
  state.objective = 'Talk to a customer — Jono and Sari wait in the grove, Bima on the clifftop.';
}

export function logEvent(state, msg) {
  state.playLog.push({ t: Math.round(state.time * 10) / 10, msg });
  if (state.playLog.length > 200) state.playLog.shift();
}

export function saveSlots() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '[]'); } catch (e) { return []; }
}

export function saveGame(state, slot) {
  const slots = saveSlots();
  const snap = {
    room: state.room, nara: state.nara, inventory: state.inventory,
    orders: state.orders, festivalLine: state.festivalLine,
    time: state.time, savedAt: new Date().toISOString(),
  };
  slots[slot] = snap;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(slots)); } catch (e) { /* storage unavailable */ }
  return slots;
}

export function loadGame(state, slot) {
  const slots = saveSlots();
  const snap = slots[slot];
  if (!snap) return false;
  state.room = snap.room; state.nara = snap.nara; state.inventory = snap.inventory;
  state.orders = snap.orders; state.festivalLine = snap.festivalLine; state.time = snap.time || 0;
  state.screen = 'play';
  refreshObjective(state);
  return true;
}

export function hasSave(slot) { return !!saveSlots()[slot]; }

// Three save slots on the title screen, persisted in localStorage.
export const SAVE_SLOTS = [0, 1, 2];
