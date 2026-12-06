// puzzles.js — the five kite orders, dye mixing and story checks.
// Puzzles are solved from the story (who the kite is for), never by
// combining everything with everything.
import { windFits } from './wind.js';

export const ORDERS = [
  { id: 'jono', customer: 'Old Man Jono', room: 'grove', colors: ['sea-blue', 'gold'], dye: 'sea-blue', wind: 'any', bamboo: 'light', score: 88, title: 'The Gold Fish' },
  { id: 'sari', customer: 'Sari', room: 'grove', colors: ['leaf-green'], dye: 'leaf-green', wind: 'calm', bamboo: 'light', score: 92, title: 'Leaf Dance' },
  { id: 'bima', customer: 'Captain Bima', room: 'cliff', colors: ['charcoal'], dye: 'charcoal', wind: 'strong', bamboo: 'strong', score: 95, title: 'Storm Sail' },
  { id: 'lestari', customer: 'Ibu Lestari', room: 'workshop', colors: ['red'], dye: 'red', wind: 'any', bamboo: 'light', score: 86, title: 'Red Laugh' },
  { id: 'ceremonial', customer: 'Pak Darma', room: 'workshop', colors: ['indigo', 'gold'], dye: 'indigo', wind: 'any', bamboo: 'strong', score: 97, title: 'Dusk Ceremony' },
];

export function createOrderState() {
  const o = {};
  for (const ord of ORDERS) o[ord.id] = { asked: false, dyed: false, assembled: false, tested: false, done: false, score: 0 };
  return o;
}

export function orderById(id) { return ORDERS.find((o) => o.id === id); }
export function activeOrder(state) {
  return ORDERS.find((o) => state.orders[o.id].asked && !state.orders[o.id].done) || null;
}
export function finishedCount(state) {
  return ORDERS.filter((o) => state.orders[o.id].done).length;
}

// Dye mixing: the cloth takes the vat's colour; a second dip adds the
// accent colour for two-colour orders (sea-blue then gold, indigo then gold).
export function dyeCloth(state, dyeId) {
  const inv = state.inventory;
  if (!inv.slots.includes('cloth') && !inv.slots.includes('dyedCloth')) return { ok: false, line: 'needCloth' };
  const dyeName = dyeNameFor(dyeId);
  if (inv.slots.includes('cloth')) {
    inv.slots = inv.slots.filter((s) => s !== 'cloth');
    if (!inv.slots.includes('dyedCloth')) inv.slots.push('dyedCloth');
    inv.dyedColor = dyeName;
    inv.dyedColors = [dyeName];
  } else {
    if (!inv.dyedColors) inv.dyedColors = [inv.dyedColor];
    if (!inv.dyedColors.includes(dyeName)) inv.dyedColors.push(dyeName);
    inv.dyedColor = inv.dyedColors.join(' + ');
  }
  const act = activeOrder(state);
  if (act) {
    const st = state.orders[act.id];
    if (act.colors.every((c) => (inv.dyedColors || []).includes(c))) st.dyed = true;
    else if (act.colors.includes(dyeName)) st.dyed = false; // partial: needs the second colour too
  }
  return { ok: true, line: 'dyed', dye: dyeName };
}

export function dyeNameFor(id) {
  const map = { red: 'red', indigo: 'indigo', gold: 'gold', leaf: 'leaf-green', sea: 'sea-blue', charcoal: 'charcoal' };
  return map[id] || id;
}

export function canAssemble(state) {
  const inv = state.inventory;
  const act = activeOrder(state);
  if (!act) return { ok: false, line: 'talkFirst' };
  if (!inv.slots.includes('dyedCloth')) return { ok: false, line: 'needDye' };
  if (!state.orders[act.id].dyed) return { ok: false, line: 'needDye' };
  if (!inv.slots.includes('bamboo') || !inv.slots.includes('string')) return { ok: false, line: 'needFrame' };
  return { ok: true, order: act };
}

export function assembleKite(state) {
  const check = canAssemble(state);
  if (!check.ok) return check;
  const inv = state.inventory;
  inv.slots = inv.slots.filter((s) => s !== 'dyedCloth' && s !== 'bamboo' && s !== 'string');
  if (!inv.slots.includes('kite')) inv.slots.push('kite');
  inv.kiteFor = check.order.id;
  inv.dyedColor = null; inv.dyedColors = null;
  state.orders[check.order.id].assembled = true;
  return { ok: true, line: 'assembled', order: check.order };
}

export function testFlight(state) {
  const inv = state.inventory;
  if (!inv.slots.includes('kite')) return { ok: false, line: 'needFrame' };
  const ord = orderById(inv.kiteFor);
  if (!ord) return { ok: false, line: 'talkFirst' };
  if (!windFits(ord, state.wind)) return { ok: false, line: 'testFail', order: ord };
  state.orders[ord.id].tested = true;
  return { ok: true, line: 'tested', order: ord };
}

export function deliverKite(state, customerId) {
  const inv = state.inventory;
  if (!inv.slots.includes('kite')) return { ok: false, line: 'talkFirst' };
  const ord = orderById(inv.kiteFor);
  if (!ord) return { ok: false, line: 'talkFirst' };
  if (ord.id !== customerId) return { ok: false, line: 'refuse', order: ord, want: customerId };
  if (!state.orders[ord.id].tested) return { ok: false, line: 'testFail', order: ord };
  inv.slots = inv.slots.filter((s) => s !== 'kite');
  inv.kiteFor = null;
  state.orders[ord.id].done = true;
  state.orders[ord.id].score = ord.score;
  state.festivalLine = finishedCount(state);
  return { ok: true, line: 'done', order: ord };
}

export function gradeFor(state) {
  const n = finishedCount(state);
  const total = ORDERS.reduce((s, o) => s + (state.orders[o.id].score || 0), 0);
  const avg = n ? Math.round(total / n) : 0;
  const grade = n === 5 ? (avg >= 92 ? 'S — Master Kite-Maker' : 'A — Festival Star') : n >= 3 ? 'B — Rising Maker' : n >= 1 ? 'C — Apprentice' : 'D — Keep Practising';
  return { finished: n, total: 5, average: avg, grade, scores: ORDERS.map((o) => ({ title: o.title, customer: o.customer, score: state.orders[o.id].done ? o.score : 0, done: state.orders[o.id].done })) };
}

// Wrong-kite delivery is a refusal with a hint, never a dead end: the
// player keeps the kite and can carry it to the right customer.
export function wrongKiteHint(order) { return order ? 'That kite belongs to ' + order.customer + '.' : ''; }
