// Every recipe as a drink: which cup it comes in, how it is layered, how it is brewed and what goes
// in at the end.
import { hash, C } from '../engine/core.js';
import { layers, reg, th } from '../art/card-pictures.js';
import { RITES } from './steps.js';
import { colours } from '../art/scenery.js';

const WAY = [
  // first match wins
  ['drip', /cold drip|slow-drip|dutch (coffee|drip)|drip towers?/i],
  ['cold', /cold[- ]?brew|cold[- ]extract/i],
  ['jebena', /jebena|j[ae]b[ae]na|buna\b|bun\b.*ceremony|coffee ceremony/i],
  ['touba', /touba|djar|selim/i],
  ['phin', /\bphin\b|vietnamese/i],
  ['kaapi', /kaapi|davara|decoction|south indian/i],
  ['flip', /cuccumella|neapolitan flip|napoletana/i],
  ['siphon', /s[iy]phon|vacuum pot/i],
  ['pull', /\btarik\b|pulled|pour repeatedly|back and forth/i],
  ['shake', /dalgona|whipped coffee|frapp|beaten coffee|phenti|shaken? /i],
  ['cezve', /turkish|cezve|ibri[kq]|ibreeq|briki|d[zž]h?ez(v|v)|rakw|kanaka|\bsand\b|greek coffee|t[uü]rk kahve/i],
  ['dallah', /dallah|gahwa|qahwa|arabic coffee|karak/i],
  ['moka', /\bmoka (pot|express)|stovetop|greca|cafetera/i],
  ['press', /french press|cafeti[eè]re|plunger|press pot/i],
  ['pour', /v60|pour[- ]?over|chemex|aeropress|paper filter/i],
  ['sock', /\bsock\b|chorread|cloth|colador|kopi|oliang|coador|flannel|muslin|bag filter/i],
  [
    'espresso',
    /espresso|latte|capp?uc|macchiato|flat white|ristretto|cortad|americano|lungo|gal[aã]o|bica|mocha|affogato|expresso|caf[eé] cr[eè]me|melange/i,
  ],
  ['glass', /tubruk|in the (glass|cup)|instant|nescaf/i],
  ['pot', /\bolla\b|saucepan|campfire/i],
];
// the words mislead here
const OWN = {
  'CH Kafi Luz': 'pour',
  'WS Coconut-oil coffee': 'pot',
  'GN Café noir': 'moka',
  'MT Traditional stanjata Maltese coffee': 'pot',
  'MT Savina Tal-Istanjata brew': 'pot',
};
const main = (d, r) => r === d.recipes?.find((x) => x.id === d.ritual.recipe);
export function riteOf(d, r) {
  // drinks without coffee are simmered, stirred together cold, or built up in the glass. Beans that
  // are eaten are fried
  const o = r && d.r?.drinks?.[r.id]?.o;
  if (o?.b) return 'fry';
  if (o?.nc) {
    const [what, , cold] = o.nc;
    return cold
      ? what
        ? 'mix'
        : 'build'
      : /cezve|turkish|briki|d[zž]hezv/i.test(`${r.n} ${r.how}`) ||
          (d.ritual.k === 'cezve' && ['fincan', 'finjan', 'demi'].includes(o.v))
        ? 'cezve'
        : 'simmer';
  }
  if (o?.t?.[0] === 'whip') return 'shake';
  if (r && OWN[`${d.iso} ${r.n}`]) return OWN[`${d.iso} ${r.n}`];
  if (!r || main(d, r)) return RITES[d.ritual.k] ? d.ritual.k : 'pot';
  for (const t of [r.n, r.how, r.ing]) {
    const w = WAY.find(([, x]) => x.test(t || ''));
    if (w)
      return w[0] === 'espresso' &&
        d.ritual.k === 'moka' &&
        !/machine|latte|capp|flat white|lungo|ristretto/i.test(`${r.n} ${r.how}`)
        ? 'moka'
        : w[0];
  }
  // plain words such as "drip" or "boil" fit several pots, so the country's own way comes first
  const own = RITES[d.ritual.k] ? d.ritual.k : 'pot',
    t = `${r.n} ${r.how} ${r.ing}`;
  if (/drip|filter|percolat|strain/i.test(t))
    return ['phin', 'sock', 'pour', 'kaapi', 'flip', 'press', 'touba', 'pull', 'siphon'].includes(own) ? own : 'pour';
  if (/boil|simmer|\bpot\b|kettle|heat/i.test(t))
    return ['cezve', 'dallah', 'jebena', 'pot', 'moka'].includes(own) ? own : 'pot';
  return own;
}

// the finished cup, for the 3D drink. Researched drinks bring their own instruction
// (data/research); the rest is read from the recipe
const TINT = ['#f8f1df', '#f5e6c8', '#dfe8df', '#f3d6c4', '#f8f1df', '#ece2c8'];
const pal = (d, r) => {
  const h = hash(r.n + d.iso),
    C = colours(d.iso).filter((c) => c !== '#f7efdb'),
    A = C[h % C.length] || '#a5382b';
  return { A, B: C[(h + 1) % C.length] || A, cup: TINT[h % TINT.length], dish: '#f8f1df' };
};
const ROUND = new Set(['beans', 'cherry', 'berries']);
export function spec(d, r) {
  const h = hash(r.n + d.iso),
    P = pal(d, r),
    own = d.r?.drinks?.[r.id]?.o,
    seed = (h % 997) + 2;
  if (own) {
    const o = { ...own, pal: P, seed, ...(own.x ? { x: own.x.filter((e) => !ROUND.has(e[0])) } : {}) };
    // no beans and no small round fruit on top of the drink
    if (['mug', 'big'].includes(o.v) && !o.c && h % 3) P.cup = P.A;
    return o;
  }
  const D = layers(r),
    t = `${r.n} ${r.ing || ''} ${r.how || ''}`.toLowerCase(),
    w = riteOf(d, r),
    has = (k) => D.L.some((l) => l.k === k),
    rich = D.L.filter((l) => !['coffee', 'foam', 'milk'].includes(l.k)).length;
  const art =
      has('milk') &&
      !D.ice &&
      !rich &&
      /latte|capp?uc|flat white|cortad|macchiato|melange|crem|cr[eè]me|gal[aã]o|steamed|au lait|con leche/.test(t),
    v = D.ice
      ? 'tall'
      : /galão|galao|in a tall glass|tumbler/.test(t) && !art
        ? 'tall'
        : rich
          ? rich > 1
            ? 'glass'
            : 'short'
          : /enamel|campfire|camp |cowboy/.test(t)
            ? 'enamel'
            : art
              ? /cortad|macchiato/.test(t)
                ? 'small'
                : 'big'
              : {
                  cezve: 'fincan',
                  dallah: 'finjan',
                  jebena: 'finjan',
                  touba: 'paper',
                  kaapi: 'davara',
                  phin: 'glass',
                  glass: 'glass',
                  espresso: 'demi',
                  moka: 'demi',
                  flip: 'demi',
                }[w] || (has('milk') ? 'glass' : ['mug', 'cup', 'cup', 'big'][h % 4]);
  const mix = has('milk') && !D.ice ? [['#b58252', 56, 'Coffee with milk']] : null,
    L = [
      ...D.L.filter((l) => !['foam', 'cream', 'egg', 'butter', ...(mix ? ['milk', 'coffee'] : [])].includes(l.k)).map(
        (l) => [l.k === 'coffee' ? '#2a1209' : l.c, l.w, l.n],
      ),
      ...(mix || []),
    ],
    S = { cardamom: '#8fa653', cinnamon: '#a3542a', cocoa: '#4a2415', nutmeg: '#8a5a34' };
  const top = has('egg')
      ? ['egg', '#f3d27a']
      : has('cream')
        ? ['cream', '#fffaf0']
        : has('butter')
          ? ['butter', '#f2c84c']
          : has('foam') || w === 'shake'
            ? /espresso/.test(t)
              ? ['crema', '#c08443', 0.4]
              : ['foam', '#c08a52', 0.6]
            : null,
    dust = [
      ...D.spice.filter((k) => S[k]).map((k) => [k, S[k], k]),
      ...(has('cocoa') && has('cream') ? [['cocoa', S.cocoa, 'Cocoa']] : []),
    ].slice(0, 2),
    x = [
      ...(D.spice.includes('cinnamon') ? [['stick', 'Cinnamon stick']] : []),
      ...(D.fruit ? [['slice', 'Slice', D.fruit === '#ee8a26' ? 'orange' : 'lemon']] : []),
    ];
  return {
    v,
    L,
    ...(top ? { t: top } : {}),
    ...(art ? { a: 1 } : {}),
    ...(D.ice ? { i: 'cubes', ...(h % 3 ? { st: 1 } : {}) } : {}),
    ...(dust.length && top ? { d: dust } : {}),
    ...(x.length ? { x } : {}),
    pal: P,
    seed,
  };
}
export const cup3 = (d, r, c = '') => {
  const k = `d:${d.iso}${hash(r.id || r.n)}`;
  reg(k, () => spec(d, r));
  return th(k, c);
};
// the whole serving: the cup, what stands beside it, the tray
export const wide3 = (d, r, c = '') => {
  const k = `w:${d.iso}${hash(r.id || r.n)}`;
  reg(k, () => spec(d, r));
  return th(k, c, 1040, 624);
};
export const side3 = (d, kind, name, c = '') => th(keyS(d, kind, name), c);
export const keyS = (d, kind, name) => {
  const k = `s:${d.iso}${kind}${hash(name || '')}`;
  reg(k, () => ({ kind, name: name || '', ...pal(d, { n: name || kind }) }));
  return k;
};
export const key3 = (d, r) => {
  const k = `d:${d.iso}${hash(r.id || r.n)}`;
  reg(k, () => spec(d, r));
  return k;
};
export const wayName = (w) =>
  ({
    drip: 'Cold drip tower',
    cold: 'Steeped cold overnight',
    jebena: 'Jebena on the coals',
    cezve: 'Small pot, twice raised',
    dallah: 'Dallah with spice',
    phin: 'Metal phin',
    moka: 'Moka pot',
    espresso: 'Espresso machine',
    sock: 'Cloth filter',
    pull: 'Pulled through the air',
    kaapi: 'Filter and tumbler',
    pour: 'Pour-over',
    press: 'French press',
    pot: 'Boiled in a pot',
    siphon: 'Glass siphon',
    touba: 'Pounded with pepper',
    simmer: 'Simmered in a pot',
    mix: 'Stirred together cold',
    build: 'Built up in the glass',
    fry: 'Fried in butter',
    shake: 'Beaten to a foam',
    glass: 'Straight in the glass',
    flip: 'Flip pot',
  })[w] || 'Boiled in a pot';

// served cold: no steam rises from it
export const isCold = (r, o, way) =>
  !!(o.i || o.j || o.nc?.[2]) ||
  ['cold', 'drip', 'mix', 'build'].includes(way) ||
  /\biced?\b|\bcold\b|frozen|chilled|freddo|frapp|granit|slush|tonic|gelado|helado|glac[eé]|nitro/i.test(r?.n || '');
