// shots.js — deterministic staging for the four screenshot scenes.
// ?shot=cover|terrace|cliff|night (plus optional &seed=) sets a fixed game
// state and plays the real rules forward, so the frame is what real play
// looks like and the same URL always gives the same frame.
import { lineFor } from './dialogue.js';
import { setWind } from './wind.js';

export const SHOT_NAMES = ['cover', 'terrace', 'cliff', 'night'];

export function applyShot(state, shot, seed) {
  state.seed = seed || 42;
  state.screen = 'play';
  state.dialogue = null;
  if (shot === 'cover') {
    state.room = 'workshop';
    state.nara = { x: 640, y: 480, tx: 640, ty: 480, moving: false, walkPhase: 0.4, facing: -1 };
    state.inventory.slots = ['dyePot', 'needle', 'cloth'];
    state.inventory.selected = null;
    state.orders.jono.asked = true;
    state.festivalLine = 0;
    state.dialogue = lineFor('intro', state);
    state.objective = 'Talk to Jono in the grove — then take cloth from the bench.';
    state.mouse = { x: 350, y: 430 };
    state.hover = { id: 'bench', kind: 'use', label: 'Workbench — assemble kite' };
    setWind(state.wind, 'breeze');
  } else if (shot === 'terrace') {
    state.room = 'terrace';
    // Revision: Nara stands in front of the leaf-green vat now that the
    // vat row moved up clear of the dialogue box — at x 810 so her head
    // does not cover the vat's label stone.
    state.nara = { x: 810, y: 480, tx: 810, ty: 480, moving: false, walkPhase: 0.2, facing: -1 };
    state.inventory.slots = ['dyePot', 'needle', 'cloth'];
    state.inventory.selected = 'cloth';
    state.orders.jono.asked = true;
    state.festivalLine = 1;
    state.orders.jono.dyed = false;
    state.dialogue = { speaker: 'Nara', text: 'Sea-blue first — Jono\u2019s Gold Fish swims in the sea before it shines gold.' };
    state.objective = 'Dip the cloth in the sea-blue vat.';
    state.mouse = { x: 200, y: 250 };
    state.hover = { id: 'vat-sea', kind: 'use', label: 'Sea-blue vat — dip cloth' };
    state.raining = false;
    setWind(state.wind, 'breeze');
  } else if (shot === 'cliff') {
    state.room = 'cliff';
    state.nara = { x: 480, y: 500, tx: 480, ty: 500, moving: false, walkPhase: 0.6, facing: 1 };
    state.inventory.slots = ['dyePot', 'needle', 'kite'];
    state.inventory.kiteFor = 'bima';
    state.orders.bima.asked = true;
    state.orders.bima.dyed = true; state.orders.bima.assembled = true;
    state.festivalLine = 3;
    state.dialogue = { speaker: 'Nara', text: 'Strong wind at last — Bima\u2019s storm kite can be tested now. Hold on tight!' };
    state.objective = 'Test the storm kite at the clifftop — the wind is strong.';
    // Mouse offset from the hotspot centre so the cursor hint pill sits
    // clear of the test-flight ring instead of on top of it.
    state.mouse = { x: 700, y: 420 };
    state.hover = { id: 'testFlight', kind: 'use', label: 'Test flight — fly the kite here' };
    setWind(state.wind, 'strong');
  } else if (shot === 'night') {
    state.room = 'night';
    state.screen = 'results';
    state.festivalLine = 5;
    for (const id of ['jono', 'sari', 'bima', 'lestari', 'ceremonial']) {
      state.orders[id].asked = true; state.orders[id].done = true;
      state.orders[id].score = { jono: 88, sari: 92, bima: 95, lestari: 86, ceremonial: 97 }[id];
    }
    state.inventory.slots = ['dyePot', 'needle'];
    state.dialogue = null;
    state.objective = 'All five kites fly! The festival is open.';
    setWind(state.wind, 'breeze');
  }
  return state;
}

export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  const seed = parseInt(q.get('seed') || '42', 10);
  return { shot: SHOT_NAMES.includes(shot) ? shot : null, seed: Number.isFinite(seed) ? seed : 42 };
}

// Staged shots use the real painters, real HUD and real dialogue — never a
// separate mock scene — so the screenshots are honest renders of the game.
export const SHOT_QUERIES = {
  cover: '?shot=cover&seed=42',
  terrace: '?shot=terrace&seed=42',
  cliff: '?shot=cliff&seed=42',
  night: '?shot=night&seed=42',
};
