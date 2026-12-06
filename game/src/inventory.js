// inventory.js — the inventory strip: slots, selection, use-on-hotspot.
export const ITEMS = {
  cloth: { id: 'cloth', name: 'Cloth', color: '#f5e6c8', icon: 'cloth' },
  dyedCloth: { id: 'dyedCloth', name: 'Dyed cloth', color: '#2b3a8f', icon: 'cloth' },
  bamboo: { id: 'bamboo', name: 'Bamboo', color: '#c8a86a', icon: 'bamboo' },
  needle: { id: 'needle', name: 'Bamboo needle', color: '#c0c8d0', icon: 'needle' },
  string: { id: 'string', name: 'Kite string', color: '#d8b878', icon: 'string' },
  kite: { id: 'kite', name: 'Finished kite', color: '#d7263d', icon: 'kite' },
  dyePot: { id: 'dyePot', name: 'Dye pot', color: '#2b3a8f', icon: 'pot' },
};

export function createInventory() {
  return { slots: ['dyePot', 'needle'], selected: null, dyedColor: null, kiteFor: null };
}

export function addItem(inv, id) {
  if (!inv.slots.includes(id)) inv.slots.push(id);
  return inv;
}
export function removeItem(inv, id) {
  inv.slots = inv.slots.filter((s) => s !== id);
  if (inv.selected === id) inv.selected = null;
  return inv;
}
export function hasItem(inv, id) { return inv.slots.includes(id); }
export function selectItem(inv, id) {
  inv.selected = inv.selected === id ? null : id;
  return inv.selected;
}

export function itemLabel(id, inv) {
  if (id === 'dyedCloth' && inv && inv.dyedColor) return 'Dyed cloth (' + inv.dyedColor + ')';
  if (id === 'kite' && inv && inv.kiteFor) return 'Kite for ' + inv.kiteFor;
  return ITEMS[id] ? ITEMS[id].name : id;
}

export function drawItemIcon(ctx, id, x, y, size, inv) {
  const col = id === 'dyedCloth' && inv && inv.dyedColor ? dyeColorFor(inv.dyedColor) : (ITEMS[id] ? ITEMS[id].color : '#888');
  ctx.save(); ctx.translate(x, y);
  if (id === 'cloth' || id === 'dyedCloth') {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -size * 0.5); ctx.lineTo(size * 0.5, 0); ctx.lineTo(0, size * 0.45); ctx.lineTo(-size * 0.5, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,10,0.6)'; ctx.beginPath(); ctx.moveTo(0, -size * 0.5); ctx.lineTo(0, size * 0.45); ctx.stroke();
  } else if (id === 'bamboo') {
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-size * 0.45, size * 0.4); ctx.lineTo(size * 0.45, -size * 0.4); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,40,10,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(8, -4); ctx.stroke();
  } else if (id === 'needle') {
    ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-size * 0.4, size * 0.35); ctx.lineTo(size * 0.4, -size * 0.35); ctx.stroke();
    ctx.fillStyle = '#f2b705'; ctx.beginPath(); ctx.arc(size * 0.42, -size * 0.38, 3, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'string') {
    ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, size * 0.32, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, size * 0.18, 0, Math.PI * 2); ctx.stroke();
  } else if (id === 'kite') {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -size * 0.5); ctx.lineTo(size * 0.4, 0); ctx.lineTo(0, size * 0.45); ctx.lineTo(-size * 0.4, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2b705'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'dyePot') {
    ctx.fillStyle = '#6b4226'; ctx.fillRect(-size * 0.32, -size * 0.1, size * 0.64, size * 0.42);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -size * 0.1, size * 0.34, size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function dyeColorFor(name) {
  const map = { red: '#d7263d', indigo: '#2b3a8f', gold: '#f2b705', 'leaf-green': '#3fa34d', 'sea-blue': '#1b9aaa', charcoal: '#3d3d4d' };
  return map[name] || '#2b3a8f';
}

// The strip always starts with two objects (dye pot + needle) so every
// screenshot shows a non-empty inventory from the first frame.
export const STARTING_SLOTS = ['dyePot', 'needle'];
