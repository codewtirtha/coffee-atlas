// The expedition's accounts: green coffee, money, lots waiting for the cupping table, flavours you
// can name, and the people who travel with you.
import { store, save, seals, rank, RANKS } from '../engine/store.js';
import { clamp } from '../engine/core.js';

export const TEAM = {
  picker: ['Master picker', 90, 'Twenty more seconds in every harvest.', 'hat'],
  agronomist: ['Agronomist', 140, 'The ripeness dial reads any tag you point at.', 'glasses'],
  miller: ['Mill keeper', 200, 'Careful drying. Every lot starts two points higher.', 'cap'],
  cupper: ['Head cupper', 260, 'Names one true flavour at the start of each cupping.', 'spoon'],
  trader: ['Green buyer', 340, 'Certified lots sell for a quarter more.', 'tie'],
};
export const has = (k) => store.team.includes(k);
export function hire(k) {
  if (has(k) || store.funds < TEAM[k][1]) return false;
  store.funds -= TEAM[k][1];
  store.team.push(k);
  store.xp += 15;
  save();
  return true;
}

// a harvest becomes a numbered lot
export function addLot(o) {
  const n = ++store.lotNo,
    lot = { id: `${o.iso}-${String(n).padStart(3, '0')}`, t: Date.now(), ...o };
  store.lots.unshift(lot);
  store.lots = store.lots.slice(0, 40);
  store.grams += lot.g;
  save();
  return lot;
}
export const lotOf = (id) => store.lots.find((l) => l.id === id);
export const price = (lot, pts) =>
  Math.round((lot.g / 100) * (pts < 80 ? 3 : 6 + (pts - 80) * 1.6) * (has('trader') ? 1.25 : 1));
export function certify(lot, pts, close) {
  if (lot.sold) return 0;
  const pay = Math.max(1, Math.round(price(lot, pts) * (0.4 + 0.6 * close)));
  lot.sold = pts;
  lot.pay = pay;
  store.grams = Math.max(0, store.grams - lot.g);
  store.funds += pay;
  store.xp += 20 + Math.round(close * 20);
  save();
  return pay;
}

export const level = () => RANKS.findIndex((r) => r[1] === rank().name) + 1;
const avg = (L) => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0);
export const roastStars = () => {
  const L = Object.values(store.brews)
    .sort((a, b) => b - a)
    .slice(0, 8);
  return Math.round((avg(L) / 20) * Math.min(1, 0.4 + L.length * 0.12));
};
export const gearStars = () =>
  clamp(
    Math.round(
      store.team.length * 0.7 + Object.keys(store.tools).length / 14 + (Object.keys(store.tools).length ? 0.5 : 0),
    ),
    0,
    5,
  );
export const noteDrops = () => clamp(Math.ceil(store.senses.length / 3), 0, 5);

// how much of a country has been explored, and what is left to do there
export function progress(iso, c) {
  const s = seals(iso),
    grow = c.g !== 'no' && c.pts?.length,
    farm = store.lots.some((l) => l.iso === iso) || (store.farms || []).some((f) => f.endsWith(c.slug || '\0')),
    cup = !!store.cuppings[iso];
  const L = grow
    ? [
        ['farm', 'Gather a lot of ripe cherries', farm, 'farm'],
        ['cup', 'Cup the lot and log its flavours', cup, 'cup'],
        [
          'brew',
          `Brew ${c.dish ? c.dish.replace(/\s*\(.*$/, '') : 'the local cup'} by hand`,
          s.includes('brew'),
          'brew',
        ],
        ['bean', 'Follow a coffee from branch to roast', s.includes('bean'), 'lab'],
        ['tool', 'Handle a local instrument', s.includes('tool'), 'tools'],
        ['place', 'Look inside three coffee places', s.includes('place'), 'places'],
        ['word', 'Match the local coffee words', s.includes('word'), 'customs'],
      ]
    : [
        [
          'brew',
          `Brew ${c.dish ? c.dish.replace(/\s*\(.*$/, '') : 'the local cup'} by hand`,
          s.includes('brew'),
          'brew',
        ],
        ['place', 'Look inside three coffee places', s.includes('place'), 'places'],
        ['tool', 'Handle a local instrument', s.includes('tool'), 'tools'],
        ['word', 'Match the local coffee words', s.includes('word'), 'customs'],
        ['bean', 'Follow a coffee from branch to roast', s.includes('bean'), 'lab'],
      ];
  return { list: L, k: L.filter((x) => x[2]).length / L.length, grow };
}
