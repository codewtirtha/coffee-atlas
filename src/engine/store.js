// The player's progress, kept in this browser only.
const TEST = /[?&]test\b/.test(location.search) ? '-test' : ''; // ?test keeps a separate save
const KEY = 'coffee-atlas-1' + TEST;
const blank = () => ({
  at: 'ET',
  km: 0,
  seals: {},
  stamps: {},
  beans: {},
  tools: {},
  brews: {},
  trip: [],
  voyages: {},
  blind: 0,
  xp: 0,
  sound: true,
  started: false,
  visited: ['ET'],
  grams: 200,
  funds: 60,
  lots: [],
  cuppings: {},
  senses: [],
  team: [],
  lotNo: 0,
  sketch: {},
  sketchAt: {},
  cards: {},
  days: {},
});
// Until January 2027 the save lay under another name. Such a save moves here once, so that nobody has to start again.
// It is known by its shape: other pages of the same site may keep things in this storage too.
const moveIn = () => {
  if (localStorage.getItem(KEY)) return;
  const name = new RegExp(`^coffee-\\w+-1${TEST}$`),
    old = Object.keys(localStorage).find((k) => name.test(k) && /"seals":\{/.test(localStorage.getItem(k)));
  if (!old) return;
  localStorage.setItem(KEY, localStorage.getItem(old));
  localStorage.removeItem(old);
};
let s;
try {
  moveIn();
  s = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
} catch {
  s = blank();
}
export const store = s;
const subs = new Set();
export const onChange = (f) => subs.add(f);
export const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // private window: play on without saving
  }
  subs.forEach((f) => f());
};
export const reset = () => {
  const b = blank();
  for (const k in s) delete s[k];
  Object.assign(s, b);
  save();
};
export const SEALS = { bean: 'Bean', place: 'Place', tool: 'Tool', word: 'Word', brew: 'Brew' };
export const seals = (iso) => s.seals[iso] || [];
export const RANKS = [
  [0, 'Green Bean'],
  [60, 'Picker'],
  [180, 'Roaster'],
  [420, 'Grinder'],
  [800, 'Brewer'],
  [1400, 'Host'],
  [2400, 'Master of the Pot'],
  [4200, 'Atlas Keeper'],
];
export const rank = () => {
  let i = 0;
  while (RANKS[i + 1] && s.xp >= RANKS[i + 1][0]) i++;
  const a = RANKS[i],
    b = RANKS[i + 1];
  return { name: a[1], next: b?.[1], left: b ? b[0] - s.xp : 0, k: b ? (s.xp - a[0]) / (b[0] - a[0]) : 1 };
};
export function award(iso, seal) {
  // -> 'seal' | 'stamp' | null
  const l = (s.seals[iso] ||= []);
  if (l.includes(seal)) return null;
  l.push(seal);
  s.xp += seal === 'brew' ? 20 : 10;
  if (l.length === 3 && !s.stamps[iso]) {
    s.stamps[iso] = Date.now();
    s.xp += 25;
    save();
    return 'stamp';
  }
  if (l.length === 5) s.xp += 25;
  save();
  return 'seal';
}
