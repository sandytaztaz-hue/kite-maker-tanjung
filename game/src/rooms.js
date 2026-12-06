// rooms.js — room definitions, hotspots and navigation.
// Hotspot kinds: look (eye), take (hand), talk (speech), use (hand), walk (feet).
export const HOTSPOTS = {
  workshop: [
    { id: 'bench', x: 350, y: 430, r: 90, kind: 'use', label: 'Workbench — assemble kite' },
    { id: 'dyePot', x: 705, y: 470, r: 55, kind: 'take', label: 'Dye pot' },
    { id: 'window', x: 1040, y: 210, r: 95, kind: 'look', label: 'Window — dusk over the sea' },
    { id: 'cloth', x: 330, y: 405, r: 55, kind: 'take', label: 'Fresh cloth' },
    { id: 'bambooPile', x: 470, y: 415, r: 40, kind: 'take', label: 'Bamboo strips' },
    { id: 'string', x: 1150, y: 650, r: 40, kind: 'take', label: 'Kite string' },
    { id: 'darma', x: 210, y: 500, r: 70, kind: 'talk', label: 'Talk to Pak Darma' },
    { id: 'lestari', x: 880, y: 495, r: 65, kind: 'talk', label: 'Talk to Ibu Lestari' },
    { id: 'shelf', x: 200, y: 300, r: 70, kind: 'look', label: 'Shelves of dyes and kites' },
  ],
  terrace: [
    { id: 'vat-sea', x: 200, y: 275, r: 62, kind: 'use', label: 'Sea-blue vat — dip cloth' },
    { id: 'vat-indigo', x: 430, y: 315, r: 74, kind: 'use', label: 'Indigo vat — dip cloth' },
    { id: 'vat-gold', x: 660, y: 355, r: 88, kind: 'use', label: 'Gold vat — dip cloth' },
    { id: 'vat-leaf', x: 900, y: 405, r: 104, kind: 'use', label: 'Leaf-green vat — dip cloth' },
    { id: 'vat-red', x: 1120, y: 465, r: 118, kind: 'use', label: 'Red vat — dip cloth' },
    { id: 'vat-charcoal', x: 520, y: 545, r: 58, kind: 'use', label: 'Charcoal vat — dip cloth' },
    { id: 'washing', x: 640, y: 150, r: 70, kind: 'look', label: 'Washing lines — drying cloth' },
    { id: 'sock', x: 1180, y: 180, r: 50, kind: 'look', label: 'Wind sock — read the wind' },
  ],
  grove: [
    { id: 'bambooCut', x: 220, y: 610, r: 80, kind: 'take', label: 'Cut bamboo — take a frame pole' },
    { id: 'chimes', x: 660, y: 220, r: 70, kind: 'look', label: 'Wind chimes — listen' },
    { id: 'tallBamboo', x: 900, y: 300, r: 80, kind: 'look', label: 'Tallest bamboo' },
    { id: 'shrine', x: 1045, y: 520, r: 70, kind: 'look', label: 'Stone shrine' },
    { id: 'jono', x: 950, y: 500, r: 70, kind: 'talk', label: 'Talk to Old Man Jono' },
    { id: 'sari', x: 480, y: 500, r: 65, kind: 'talk', label: 'Talk to Sari' },
  ],
  cliff: [
    { id: 'giantKite', x: 430, y: 220, r: 110, kind: 'look', label: 'Giant kite in the sky' },
    { id: 'testFlight', x: 640, y: 480, r: 90, kind: 'use', label: 'Test flight — fly the kite here' },
    { id: 'sock1', x: 180, y: 480, r: 50, kind: 'look', label: 'Wind sock — read the wind' },
    { id: 'sock2', x: 1080, y: 480, r: 50, kind: 'look', label: 'Wind sock — read the wind' },
    { id: 'bima', x: 820, y: 500, r: 70, kind: 'talk', label: 'Talk to Captain Bima' },
    { id: 'sea', x: 300, y: 500, r: 80, kind: 'look', label: 'The sea below' },
  ],
  night: [
    { id: 'ledger', x: 640, y: 430, r: 120, kind: 'look', label: 'Results ledger' },
    { id: 'bonfire', x: 640, y: 630, r: 70, kind: 'look', label: 'Bonfire' },
    { id: 'caller', x: 300, y: 500, r: 70, kind: 'talk', label: 'Festival Caller' },
    { id: 'kites', x: 640, y: 200, r: 110, kind: 'look', label: 'Glowing festival kites' },
  ],
};

export function hotspotsFor(room) { return HOTSPOTS[room] || []; }

export function hotspotAt(room, x, y) {
  let best = null; let bestD = 1e9;
  for (const h of hotspotsFor(room)) {
    const d = Math.hypot(h.x - x, h.y - y);
    if (d <= h.r + 14 && d < bestD) { best = h; bestD = d; }
  }
  return best;
}

export const NAV = [
  { id: 'workshop', label: 'Workshop' },
  { id: 'terrace', label: 'Terrace' },
  { id: 'grove', label: 'Grove' },
  { id: 'cliff', label: 'Clifftop' },
  { id: 'night', label: 'Festival' },
];

export const NPC_POSITIONS = {
  workshop: [{ id: 'darma', x: 210, y: 500 }, { id: 'lestari', x: 880, y: 495 }],
  terrace: [],
  grove: [{ id: 'jono', x: 950, y: 500 }, { id: 'sari', x: 480, y: 500 }],
  cliff: [{ id: 'bima', x: 820, y: 500 }],
  night: [{ id: 'caller', x: 300, y: 500 }, { id: 'darma', x: 940, y: 500 }],
};

export function npcsFor(room) { return NPC_POSITIONS[room] || []; }
export function cursorFor(kind) {
  return { look: 'LOOK', take: 'TAKE', talk: 'TALK', use: 'USE', walk: 'WALK' }[kind] || 'WALK';
}

// No emoji anywhere in the game: cursors are text labels, all art is drawn
// shapes on canvas.
export const ROOM_ORDER = ['workshop', 'terrace', 'grove', 'cliff', 'night'];
