// characters.js — drawn characters (Nara, Darma, Jono, Sari, Bima) + walk animation.
// Every character reads by silhouette: hat, headscarf, cap, sash, beard.
export const CHARACTERS = {
  nara: { name: 'Nara', color: '#d7263d', height: 92, desc: 'red headscarf' },
  darma: { name: 'Pak Darma', color: '#8a6a3a', height: 128, desc: 'wide straw hat, white beard' },
  jono: { name: 'Old Man Jono', color: '#1b6b8a', height: 118, desc: 'fisherman cap, blue sarong' },
  sari: { name: 'Sari', color: '#3fa34d', height: 112, desc: 'dancer, green sash' },
  bima: { name: 'Captain Bima', color: '#3d3d4d', height: 124, desc: 'sailor, striped shirt' },
  lestari: { name: 'Ibu Lestari', color: '#c94f6d', height: 110, desc: 'grandmother, grey bun, pink kebaya' },
  caller: { name: 'Festival Caller', color: '#f2b705', height: 120, desc: 'gold sash, loud voice' },
};

function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y, w, 7, 0, 0, Math.PI * 2); ctx.fill();
}

function legs(ctx, x, y, h, walkPhase, moving, skin, pants) {
  const swing = moving ? Math.sin(walkPhase * 10) * 9 : 0;
  ctx.strokeStyle = pants; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 5, y - h * 0.42); ctx.lineTo(x - 7 + swing, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 5, y - h * 0.42); ctx.lineTo(x + 7 - swing, y); ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(x - 7 + swing, y, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 7 - swing, y, 4, 0, Math.PI * 2); ctx.fill();
}

function body(ctx, x, y, h, color, facing) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x - 13, y - h * 0.42); ctx.quadraticCurveTo(x, y - h * 0.62, x + 13, y - h * 0.42); ctx.lineTo(x + 10, y - h * 0.14); ctx.lineTo(x - 10, y - h * 0.14); ctx.closePath(); ctx.fill();
  // Arms.
  ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 11, y - h * 0.5); ctx.lineTo(x - 18, y - h * 0.28 + (facing || 0)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 11, y - h * 0.5); ctx.lineTo(x + 18, y - h * 0.28 - (facing || 0)); ctx.stroke();
}

function head(ctx, x, y, h, skin) {
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(x, y - h * 0.68, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d1d24';
  ctx.beginPath(); ctx.arc(x - 4.5, y - h * 0.68 - 1, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4.5, y - h * 0.68 - 1, 1.8, 0, Math.PI * 2); ctx.fill();
}

export function drawCharacter(ctx, id, x, y, opts) {
  const o = opts || {};
  const walkPhase = o.walkPhase || 0;
  const moving = !!o.moving;
  const h = CHARACTERS[id] ? CHARACTERS[id].height : 100;
  const skin = '#e8b98a';
  const bob = moving ? Math.abs(Math.sin(walkPhase * 10)) * 3 : Math.sin((o.t || 0) * 2 + x) * 1.2;
  const yy = y - bob;
  shadow(ctx, x, y, 26);
  ctx.save();
  if (o.facing === -1) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
  legs(ctx, x, yy, h, walkPhase, moving, skin, id === 'jono' ? '#1b6b8a' : id === 'sari' ? '#2b3a8f' : '#4a3428');
  body(ctx, x, yy, h, CHARACTERS[id] ? CHARACTERS[id].color : '#888', 0);
  head(ctx, x, yy, h, skin);
  if (id === 'nara') {
    // Red headscarf with a knot and a trailing tail.
    ctx.fillStyle = '#d7263d';
    ctx.beginPath(); ctx.arc(x, yy - h * 0.68 - 2, 15, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 14, yy - h * 0.68); ctx.lineTo(x - 22, yy - h * 0.42); ctx.lineTo(x - 8, yy - h * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2b705'; ctx.beginPath(); ctx.arc(x, yy - h * 0.68 - 14, 3.5, 0, Math.PI * 2); ctx.fill();
    // She holds a roll of cloth when she carries one.
    if (o.holdingCloth) { ctx.fillStyle = '#f5e6c8'; ctx.fillRect(x + 12, yy - h * 0.42, 26, 12); ctx.strokeStyle = '#8a5a33'; ctx.strokeRect(x + 12, yy - h * 0.42, 26, 12); }
  } else if (id === 'darma') {
    // Wide straw hat + white beard.
    ctx.fillStyle = '#e8c878'; ctx.beginPath(); ctx.ellipse(x, yy - h * 0.68 - 10, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8b85a'; ctx.beginPath(); ctx.ellipse(x, yy - h * 0.68 - 15, 16, 9, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f5f5f0'; ctx.beginPath(); ctx.moveTo(x - 9, yy - h * 0.68 + 6); ctx.quadraticCurveTo(x, yy - h * 0.68 + 26, x + 9, yy - h * 0.68 + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 20, yy - h * 0.3); ctx.lineTo(x - 26, yy - h * 0.05); ctx.stroke();
  } else if (id === 'jono') {
    ctx.fillStyle = '#2b3a5a'; ctx.beginPath(); ctx.ellipse(x, yy - h * 0.68 - 8, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e8e8'; ctx.beginPath(); ctx.moveTo(x - 8, yy - h * 0.68 + 5); ctx.quadraticCurveTo(x, yy - h * 0.68 + 18, x + 8, yy - h * 0.68 + 5); ctx.closePath(); ctx.fill();
    // A gold fish charm on a string.
    ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, yy - h * 0.42, 6, 0, Math.PI * 2); ctx.stroke();
  } else if (id === 'sari') {
    // Dancer: hair bun, green sash, flower.
    ctx.fillStyle = '#1d1d24'; ctx.beginPath(); ctx.arc(x, yy - h * 0.68 - 12, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.arc(x + 8, yy - h * 0.68 - 12, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2b705'; ctx.fillRect(x - 13, yy - h * 0.3, 26, 7);
    ctx.strokeStyle = '#3fa34d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 16, yy - h * 0.3); ctx.quadraticCurveTo(x + 30, yy - h * 0.2, x + 26, yy - h * 0.05); ctx.stroke();
  } else if (id === 'bima') {
    ctx.fillStyle = '#f5f5f0'; ctx.fillRect(x - 13, yy - h * 0.55, 26, 8);
    ctx.fillStyle = '#3d3d4d'; ctx.fillRect(x - 13, yy - h * 0.47, 26, 5);
    ctx.fillStyle = '#f5f5f0'; ctx.beginPath(); ctx.ellipse(x, yy - h * 0.68 - 9, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b6b8a'; ctx.fillRect(x - 15, yy - h * 0.68 - 12, 30, 5);
  } else if (id === 'lestari') {
    // Grandmother: grey bun, pink kebaya, a shawl over one shoulder.
    ctx.fillStyle = '#e8e8e8'; ctx.beginPath(); ctx.arc(x, yy - h * 0.68 - 12, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2b705'; ctx.beginPath(); ctx.arc(x + 8, yy - h * 0.68 - 12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a0'; ctx.fillRect(x - 13, yy - h * 0.3, 26, 7);
    ctx.strokeStyle = '#8a3b4d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 14, yy - h * 0.45); ctx.quadraticCurveTo(x - 24, yy - h * 0.2, x - 18, yy - h * 0.05); ctx.stroke();
  } else if (id === 'caller') {
    ctx.fillStyle = '#f2b705'; ctx.fillRect(x - 14, yy - h * 0.32, 28, 8);
    ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.ellipse(x, yy - h * 0.68 - 9, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Name tag.
  if (o.showName !== false) {
    ctx.save(); ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(20,16,12,0.75)';
    const w = ctx.measureText(CHARACTERS[id] ? CHARACTERS[id].name : id).width + 14;
    ctx.beginPath(); ctx.roundRect(x - w / 2, yy - h - 26, w, 20, 10); ctx.fill();
    ctx.fillStyle = '#ffe9b0'; ctx.fillText(CHARACTERS[id] ? CHARACTERS[id].name : id, x, yy - h - 12);
    ctx.restore();
  }
}

// Silhouette rule: even at thumbnail size, Nara's red scarf, Darma's wide
// hat and Jono's cap must each read in one glance.
export function characterNames() { return Object.keys(CHARACTERS); }
