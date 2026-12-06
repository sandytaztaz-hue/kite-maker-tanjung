// dialogue.js — lines, speakers and memory flags. NPCs remember finished orders.
import { ORDERS } from './puzzles.js';

export const LINES = {
  intro: { speaker: 'Pak Darma', text: 'Nara! Five kites by nightfall, or the festival flies without us. Talk to each customer — the kite must fit the person, not just the sky.' },
  darma0: { speaker: 'Pak Darma', text: 'Start with the cloth on the bench, child. A kite begins as paper and patience.' },
  darma1: { speaker: 'Pak Darma', text: 'One kite on the line already. The wind likes a maker who finishes what she starts.' },
  darma3: { speaker: 'Pak Darma', text: 'Three kites! Look at that line — the whole village will see your work tonight.' },
  darma5: { speaker: 'Pak Darma', text: 'Five kites, every one flown true. I taught you the craft, Nara — tonight you teach the sky.' },
  jonoAsk: { speaker: 'Old Man Jono', text: 'My boat is named the Gold Fish, so my kite must be sea-blue and gold — the colours of the fish that feeds us. Dye the cloth sea-blue, then gold.' },
  jonoRefuse: { speaker: 'Old Man Jono', text: 'That is not my Gold Fish. Sea-blue AND gold, child — the sea first, then the gold of the fish.' },
  jonoDone: { speaker: 'Old Man Jono', text: 'The Gold Fish flies! My boat will have luck all season. You remembered, Nara — a kite must fit its person.' },
  sariAsk: { speaker: 'Sari', text: 'I dance the rice dance, light as a leaf. My kite must be leaf-green and light — it must fly in the calmest wind, or it will tear my dance apart.' },
  sariRefuse: { speaker: 'Sari', text: 'Too heavy, too loud. Leaf-green, and test it in calm wind only — my dance is gentle.' },
  sariDone: { speaker: 'Sari', text: 'It floats like a leaf on still air! Tonight I will dance beneath it. Thank you, Nara.' },
  bimaAsk: { speaker: 'Captain Bima', text: 'I sail storms, girl. My kite needs charcoal cloth and the strongest bamboo frame — and it must be tested in strong wind, or it is a toy, not a sailor\u2019s kite.' },
  bimaRefuse: { speaker: 'Captain Bima', text: 'That frame would snap in the first squall. Strong bamboo, charcoal cloth, strong wind test. A sailor does not guess.' },
  bimaDone: { speaker: 'Captain Bima', text: 'It held in the gale! That is a sailor\u2019s kite. The sea respects a maker who tests her work.' },
  lestariAsk: { speaker: 'Ibu Lestari', text: 'My granddaughter turns seven at the festival. Her kite must be red — bright as her laugh — and fly in any wind, so she can chase it all evening.' },
  lestariRefuse: { speaker: 'Ibu Lestari', text: 'Not red, not hers. Red as a festival lantern, child — she will know it at once.' },
  lestariDone: { speaker: 'Ibu Lestari', text: 'Red as her laugh! She will chase it all night. You have made a grandmother very proud.' },
  darmaKiteAsk: { speaker: 'Pak Darma', text: 'The last kite is mine — the ceremonial one. Indigo and gold, the colours of dusk over Tanjung. Make it last, so the festival opens under our own colours.' },
  darmaKiteDone: { speaker: 'Pak Darma', text: 'Indigo and gold, dusk itself. That is the kite I dreamed of when I was your age, Nara.' },
  rain: { speaker: 'Nara', text: 'Rain over the terrace! The dyes will run if I am slow — best finish the dyeing and get back under cover.' },
  windCalm: { speaker: 'Nara', text: 'The wind has gone calm. Perfect for a light kite — a dancer\u2019s kite.' },
  windStrong: { speaker: 'Nara', text: 'The wind is strong now! A storm kite can be tested — hold on tight.' },
  clothTaken: { speaker: 'Nara', text: 'Fresh cloth, smooth as still water. Now the dye terrace — the colour must match the customer.' },
  dyed: { speaker: 'Nara', text: 'The cloth drinks the colour. That is the shade they asked for — now the bench, bamboo and string.' },
  assembled: { speaker: 'Nara', text: 'Frame, cloth, string — a kite! Now the clifftop, to see if the wind agrees.' },
  tested: { speaker: 'Nara', text: 'It flies true! The wind took it and held it. Time to carry it to its owner.' },
  testFail: { speaker: 'Nara', text: 'The wind is wrong for this kite — it wobbles and dips. Wait for the wind to change, then try again.' },
  needCloth: { speaker: 'Nara', text: 'I need cloth first — there is a fresh roll on the workbench.' },
  needDye: { speaker: 'Nara', text: 'This cloth is still plain. The dye terrace will give it its colour.' },
  needFrame: { speaker: 'Nara', text: 'The bench needs more than cloth — bamboo strips for the frame, and string for the tether. Bamboo lies on the bench; the string coil hangs by the window.' },
  talkFirst: { speaker: 'Nara', text: 'I should talk to the customer first — a kite must fit the person who flies it.' },
  caller: { speaker: 'Festival Caller', text: 'People of Tanjung! Five kites, five stories, one sky! The Layang-Layang Festival is open — look up!' },
  festival: { speaker: 'Pak Darma', text: 'Look at them, Nara. Five kites over Tanjung, and every one of them yours.' },
};

export function lineFor(key, state) {
  if (key === 'darma') {
    const n = state ? state.festivalLine : 0;
    if (n >= 5) return LINES.darma5;
    if (n >= 1 && state) {
      // Revision: Darma used to praise a bare count ("One kite on the
      // line already"), which read as generic filler. He now names the
      // kites actually finished, so his memory of the player's work is
      // visible in the line itself.
      const done = ORDERS.filter((o) => state.orders[o.id] && state.orders[o.id].done);
      const names = done.map((o) => o.title).join(', ');
      const left = 5 - n;
      if (n === 1) return { speaker: 'Pak Darma', text: names + ' already hangs on the line — ' + done[0].customer + ' will see it tonight. ' + left + ' more to fly, child.' };
      return { speaker: 'Pak Darma', text: 'Look at that line — ' + names + ' already fly, and the whole village will see your work tonight. ' + left + ' more to go.' };
    }
    if (n >= 1) return LINES.darma1;
    return LINES.darma0;
  }
  return LINES[key] || LINES.intro;
}

export function orderAskLine(orderId) {
  const map = { jono: 'jonoAsk', sari: 'sariAsk', bima: 'bimaAsk', lestari: 'lestariAsk', ceremonial: 'darmaKiteAsk' };
  return LINES[map[orderId]] || LINES.intro;
}
export function orderDoneLine(orderId) {
  const map = { jono: 'jonoDone', sari: 'sariDone', bima: 'bimaDone', lestari: 'lestariDone', ceremonial: 'darmaKiteDone' };
  return LINES[map[orderId]] || LINES.festival;
}
export function orderRefuseLine(orderId) {
  const map = { jono: 'jonoRefuse', sari: 'sariRefuse', bima: 'bimaRefuse', lestari: 'lestariRefuse', ceremonial: 'darmaKiteDone' };
  return LINES[map[orderId]] || LINES.talkFirst;
}

// Memory rule: Darma's praise line is chosen from how many orders are
// finished, so his dialogue visibly remembers the player's progress.
export const SPEAKERS = ['Pak Darma', 'Nara', 'Old Man Jono', 'Sari', 'Captain Bima', 'Ibu Lestari', 'Festival Caller'];
