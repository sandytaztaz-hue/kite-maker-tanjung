// main.js — boot, game loop, title/results screens, click actions.
// Every hotspot answers at once; walking never blocks using an object.
import { createState, refreshObjective, saveGame, loadGame, logEvent } from './state.js';
import { renderFrame, drawTitle } from './render.js';
import { toStage, navHit, inventoryHit, muteHit, saveHit, titleHit, resultsHit, keyWalk, updateNaraWalk, hoverHotspot } from './input.js';
import { hotspotAt, hotspotsFor } from './rooms.js';
import { lineFor, orderAskLine, orderDoneLine, orderRefuseLine, LINES } from './dialogue.js';
import { dyeCloth, assembleKite, testFlight, deliverKite, orderById, finishedCount } from './puzzles.js';
import { addItem, removeItem, selectItem, hasItem } from './inventory.js';
import { updateWind, windState, setWind } from './wind.js';
import { sfx, startMusic, toggleMute, primeAudioOnGesture, isMuted } from './audio.js';
import { applyShot, shotFromUrl } from './shots.js';

const state = createState();
window.__game = state; // playtest + debug handle
window.__kite = { state, applyShot, setWind };

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let last = performance.now();
let time = 0;
let shotMode = null;

function say(speaker, text) {
  state.dialogue = { speaker, text };
}

function sayLine(line) { say(line.speaker, line.text); }

function talkTo(npcId) {
  sfx('click');
  if (npcId === 'darma') {
    if (state.orders.ceremonial.asked && !state.orders.ceremonial.done && state.inventory.slots.includes('kite')) {
      const r = deliverKite(state, 'ceremonial');
      if (r.ok) { sayLine(orderDoneLine('ceremonial')); sfx('success'); }
      else sayLine(LINES.testFail);
    } else if (!state.orders.ceremonial.asked && finishedCount(state) >= 4) {
      state.orders.ceremonial.asked = true;
      sayLine(orderAskLine('ceremonial'));
    } else {
      sayLine(lineFor('darma', state));
    }
  } else if (npcId === 'lestari') {
    handleCustomer('lestari');
  } else if (npcId === 'jono') {
    handleCustomer('jono');
  } else if (npcId === 'sari') {
    handleCustomer('sari');
  } else if (npcId === 'bima') {
    handleCustomer('bima');
  } else if (npcId === 'caller') {
    sayLine(LINES.caller);
    if (finishedCount(state) >= 5) state.screen = 'results';
  }
  refreshObjective(state);
  logEvent(state, 'talk ' + npcId);
}

function handleCustomer(id) {
  const ord = orderById(id);
  const st = state.orders[id];
  // Delivering a finished kite?
  if (state.inventory.slots.includes('kite') && state.inventory.kiteFor === id) {
    const r = deliverKite(state, id);
    if (r.ok) { sayLine(orderDoneLine(id)); sfx('success'); }
    else if (r.line === 'testFail') sayLine(LINES.testFail);
    else sayLine(orderRefuseLine(id));
    refreshObjective(state);
    if (finishedCount(state) >= 5) { state.objective = 'All five kites fly! Go to the Festival Night.'; }
    return;
  }
  if (state.inventory.slots.includes('kite')) {
    // Wrong kite in hand.
    sayLine(orderRefuseLine(id));
    sfx('error');
    return;
  }
  if (!st.asked) {
    st.asked = true;
    sayLine(orderAskLine(id));
    refreshObjective(state);
    return;
  }
  if (st.done) { sayLine(orderDoneLine(id)); return; }
  // Reminder of what is still needed.
  sayLine(orderAskLine(id));
}

function useHotspot(h) {
  const id = h.id;
  // Take actions.
  if (id === 'cloth') {
    if (hasItem(state.inventory, 'cloth') || hasItem(state.inventory, 'dyedCloth')) { say('Nara', 'I already have cloth. The dye terrace is next.'); return; }
    addItem(state.inventory, 'cloth'); sayLine(LINES.clothTaken); sfx('take');
  } else if (id === 'bambooPile') {
    addItem(state.inventory, 'bamboo'); say('Nara', 'A straight bamboo pole — strong enough for a storm kite.'); sfx('take');
  } else if (id === 'bambooCut') {
    addItem(state.inventory, 'bamboo'); say('Nara', 'Fresh-cut bamboo from the grove. Light, strong, just right.'); sfx('take');
  } else if (id === 'string') {
    addItem(state.inventory, 'string'); say('Nara', 'Kite string, wound tight. Every kite needs its tether.'); sfx('take');
  } else if (id === 'dyePot') {
    say('Nara', 'The dye pot travels with me — but the colour lives in the terrace vats.'); sfx('click');
  } else if (id === 'bench') {
    const r = assembleKite(state);
    if (r.ok) { sayLine(LINES.assembled); sfx('success'); }
    else sayLine(LINES[r.line] || LINES.needFrame);
    if (!r.ok) sfx('error');
  } else if (id.startsWith('vat-')) {
    const dyeId = id.slice(4);
    const r = dyeCloth(state, dyeId);
    if (r.ok) { sayLine(LINES.dyed); sfx('splash'); }
    else sayLine(LINES[r.line] || LINES.needCloth);
  } else if (id === 'testFlight') {
    const r = testFlight(state);
    if (r.ok) { sayLine(LINES.tested); sfx('whoosh'); }
    else { sayLine(LINES[r.line] || LINES.testFail); sfx('error'); }
  } else if (id === 'darma' || id === 'jono' || id === 'sari' || id === 'bima' || id === 'lestari' || id === 'caller') {
    talkTo(id);
  } else if (id === 'window') {
    say('Nara', 'Dusk over the sea — the festival sky will be full of kites by nightfall.');
  } else if (id === 'shelf') {
    say('Nara', 'Jars of dye, rolls of paper, kites waiting for wind. Darma keeps fifty years of craft on these shelves.');
  } else if (id === 'washing') {
    say('Nara', 'Cloth drying in the wind — red, gold, blue. The whole village wears the festival already.');
  } else if (id === 'sock' || id === 'sock1' || id === 'sock2') {
    say('Nara', 'Wind now: ' + state.wind.label + '. ' + (windState(state.wind).id === 'calm' ? 'Calm — a dancer\u2019s kite could fly.' : windState(state.wind).id === 'strong' ? 'Strong — a sailor\u2019s kite could fly.' : 'A breeze — most kites fly in this.'));
  } else if (id === 'chimes') {
    say('Nara', 'The wind chimes sing when the wind turns. Listen — the grove always tells you first.');
    sfx('whoosh');
  } else if (id === 'tallBamboo') {
    say('Nara', 'The tallest bamboo in the grove — Darma says it has seen forty festivals.');
  } else if (id === 'shrine') {
    say('Nara', 'An offering for the sea and the wind. Jono leaves a gold fish here before every festival.');
  } else if (id === 'giantKite') {
    say('Nara', 'The giant kite — Darma flew it the year I was born. Tonight it flies again.');
  } else if (id === 'sea') {
    say('Nara', 'The sea below, gold in the sunset. Jono\u2019s boat is down there, waiting for its kite.');
  } else if (id === 'ledger') {
    state.screen = 'results';
  } else if (id === 'bonfire') {
    say('Festival Caller', 'The bonfire is lit! Dance, Tanjung — the kites are already dancing above us!');
  } else if (id === 'kites') {
    say('Pak Darma', 'Five kites over Tanjung, and every one of them Nara\u2019s. Look at them glow.');
  } else {
    say('Nara', 'Nothing to do here yet — the festival waits for its kites.');
  }
  refreshObjective(state);
  logEvent(state, 'use ' + id);
}

function onClick(clientX, clientY) {
  primeAudioOnGesture();
  const p = toStage(canvas, clientX, clientY);
  state.mouse = p;
  if (state.screen === 'title') {
    const hit = titleHit(p.x, p.y, state);
    if (hit === 'start') {
      state.screen = 'play';
      sayLine(LINES.intro);
      sfx('success'); startMusic();
    } else if (hit && hit.startsWith('load')) {
      const slot = parseInt(hit.slice(4), 10);
      if (loadGame(state, slot)) { say('Nara', 'Welcome back — the kites are waiting.'); sfx('success'); }
      else say('Nara', 'That slot is empty — start a new day instead.');
    }
    return;
  }
  if (state.screen === 'results') {
    if (resultsHit(p.x, p.y)) {
      const fresh = createState();
      Object.assign(state, fresh);
      state.screen = 'title';
    }
    return;
  }
  // Dismiss dialogue first if showing and click is on the dialogue box.
  if (state.dialogue && p.y > 500 && p.y < 630) { state.dialogue = null; return; }
  if (muteHit(p.x, p.y)) { toggleMute(); state.muted = isMuted(); return; }
  if (saveHit(p.x, p.y)) { saveGame(state, 0); say('Nara', 'Saved to slot 1. The festival will wait.'); sfx('take'); return; }
  const nav = navHit(p.x, p.y);
  if (nav) {
    if (nav === 'night' && finishedCount(state) < 5) { say('Nara', 'Not yet — the festival opens when all five kites fly. ' + finishedCount(state) + ' of 5 so far.'); return; }
    state.room = nav; state.dialogue = null; sfx('click');
    state.nara.x = 640; state.nara.y = 560; state.nara.tx = 640; state.nara.ty = 560;
    refreshObjective(state);
    return;
  }
  const inv = inventoryHit(p.x, p.y, state.inventory.slots);
  if (inv) { selectItem(state.inventory, inv); sfx('click'); return; }
  const h = hotspotAt(state.room, p.x, p.y);
  if (h) {
    // Walk toward it, then act at once (no waiting: act on the click).
    state.nara.tx = h.x; state.nara.ty = Math.min(h.y + 60, 600);
    useHotspot(h);
    return;
  }
  // Walk to the clicked spot.
  state.nara.tx = Math.max(60, Math.min(1220, p.x));
  state.nara.ty = Math.max(180, Math.min(600, p.y));
  sfx('step');
}

canvas.addEventListener('click', (e) => onClick(e.clientX, e.clientY));
canvas.addEventListener('mousemove', (e) => {
  const p = toStage(canvas, e.clientX, e.clientY);
  state.mouse = p;
  if (state.screen === 'play') {
    state.hover = hoverHotspot(state.room, p.x, p.y);
    state.cursorKind = state.hover ? state.hover.kind : 'walk';
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  }
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'm') { toggleMute(); state.muted = isMuted(); return; }
  if (k === 'escape') { if (state.screen === 'play') state.screen = 'title'; else if (state.screen === 'title') state.screen = 'play'; return; }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
});

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  state.time = time;
  if (state.screen === 'play') {
    updateNaraWalk(state, dt);
    updateWind(state.wind, dt, (st) => {
      if (st.id === 'calm') sayLine(LINES.windCalm);
      else if (st.id === 'strong') sayLine(LINES.windStrong);
    });
    // Rain shower passes over the terrace periodically.
    state.rainTimer += dt;
    if (state.room === 'terrace') {
      const cycle = state.rainTimer % 55;
      const wasRaining = state.raining;
      state.raining = cycle < 9 && state.rainTimer > 20;
      if (state.raining && !wasRaining) sayLine(LINES.rain);
    } else state.raining = false;
    if (finishedCount(state) >= 5 && state.room !== 'night') {
      state.objective = 'All five kites fly! Go to the Festival Night.';
    }
  }
  // Scale canvas to logical stage.
  ctx.setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0);
  renderFrame(ctx, state, time);
  requestAnimationFrame(frame);
}

function boot() {
  const { shot, seed } = shotFromUrl();
  if (shot) {
    shotMode = shot;
    applyShot(state, shot, seed);
    // Freeze wind/rain timers in shot mode so the frame is deterministic.
    state.wind.timer = 0;
    document.title = 'Kite-Maker — shot ' + shot;
  }
  canvas.width = 1280; canvas.height = 720;
  requestAnimationFrame(frame);
}
boot();

// Playtest automation handle: click a hotspot by id, go to a room, read state.
window.__playtest = {
  clickHotspot(id) {
    const list = hotspotsFor(state.room);
    const h = list.find((x) => x.id === id);
    if (!h) return { ok: false, error: 'no hotspot ' + id + ' in room ' + state.room };
    state.nara.tx = h.x; state.nara.ty = Math.min(h.y + 60, 600);
    useHotspot(h);
    return { ok: true, room: state.room, dialogue: state.dialogue, inventory: state.inventory.slots.slice(), festivalLine: state.festivalLine };
  },
  goRoom(room) {
    state.room = room; state.dialogue = null;
    state.nara.x = 640; state.nara.y = 560; state.nara.tx = 640; state.nara.ty = 560;
    refreshObjective(state);
    return { ok: true, room };
  },
  start() { state.screen = 'play'; sayLine(LINES.intro); return { ok: true }; },
  setWind(id) { setWind(state.wind, id); return { ok: true, wind: state.wind.label }; },
  state() {
    return { screen: state.screen, room: state.room, inventory: state.inventory.slots.slice(), orders: JSON.parse(JSON.stringify(state.orders)), festivalLine: state.festivalLine, objective: state.objective, dialogue: state.dialogue };
  },
};
