// Customs as small moving scenes. Every custom of the 197 countries is one of about seventy
// gestures (the field acts in data/research says which);
// this file sets the stage for a country: its room, its people in what they wear today, its cup,
// its pot and its craft border.
// A gesture (gestures.js) is a drawing plus move(g, p): p runs from 0 to 1. On the cards time
// drives p, in "Be the guest" the player does.
import { rng, hash, clamp, smooth, lerp, calm } from '../engine/core.js';
import { colours, biome } from '../art/scenery.js';
import { people, mix, apart, sleeveOf as armOf } from '../history/people.js';
import * as Folk from '../art/folk.js';
import * as Art from '../country/paintings.js';
import { ON } from '../history/props.js';
import { home } from '../history/houses.js';
import * as Rooms from '../history/rooms.js';
import * as Home from './home-rooms.js';
import * as Signs from '../art/emblems.js';
import { spec } from '../brewing/drinks.js';
import { hand, holds, pourer, potHand, cup, vessel, steam, mirror, COFFEE } from '../art/hands.js';
import { P, F, L, O, INK, N, q } from '../art/engraving-kit.js';
import { rows, treeFor } from '../history/cutouts.js';
export { P, F, L, O, INK, N, q, ON, hand, holds, pourer, cup, vessel, steam, mirror, COFFEE, clamp, smooth, lerp, mix };

export const TY = 226; // where the back edge of the table is
const SKY = {
  dry: ['#c9a878', '#f8e8c0'],
  sav: ['#a8b39a', '#f8e2ae'],
  trop: ['#84b2a6', '#f3e6ba'],
  nor: ['#90a9b6', '#eee6d0'],
  med: ['#8fb2ba', '#f5e2ba'],
  step: ['#a3b3ac', '#f3e4bc'],
  temp: ['#92b0ac', '#f2e6c2'],
};
const HILL = {
  dry: ['#e6c88e', '#d5a566', '#bd8449'],
  sav: ['#dcc98a', '#c2ac58', '#94904a'],
  med: ['#c3ca9a', '#a0ac68', '#7a8c50'],
  step: ['#cdcba0', '#b0b278', '#8c985c'],
  nor: ['#aec4b8', '#84a593', '#587e6a'],
  trop: ['#a9c79e', '#74a374', '#4a7f55'],
  temp: ['#b9c9a0', '#8dab78', '#648a5a'],
};
const FORM = {
  finjan: 'b',
  fincan: 'd',
  istikan: 'h',
  cup: 'd',
  demi: 'd',
  small: 'd',
  short: 'g',
  handled: 'd',
  tall: 'g',
  glass: 'g',
  mug: 'm',
  big: 'd',
  rocks: 'g',
  highball: 'g',
  paper: 'p',
  togo: 'p',
  disp: 'p',
  plastic: 'p',
  enamel: 'e',
  tin: 't',
  steel: 't',
  davara: 't',
  bol: 'w',
  clay: 'c',
  kulhad: 'c',
  gourd: 'o',
  shell: 'o',
  holder: 'h',
};
const WARE = { h: 'b', g: 'g', m: 'm', t: 'e', w: 'o', p: 'p', c: 'd' };
// where a drawn pot is held and where it pours, in the units of props.js. A minus in front: it is
// drawn the other way round. The others are painted (hands.js)
const POT = {
  cezve: [-1, 44, -43, -18, -36],
  jebena: [1, -24, -34, 38, -64],
  dallah: [1, -28, -34, 48, -63],
  moka: [-1, 28, -36, -25, -61],
  kettle: [1, -4, -58, 48, -35],
  pot: [1, -25, -26, 32, -53],
  press: [1, -35, -34, 26, -58],
};
const RITE = {
  cezve: 'cezve',
  dallah: 'dallah',
  jebena: 'jebena',
  moka: 'moka',
  pot: 'pot',
  sock: 'pot',
  pour: 'kettle',
  press: 'press',
  glass: 'kettle',
  shake: 'kettle',
  touba: 'kettle',
  pull: 'kettle',
  phin: 'kettle',
};
const json = (u) =>
  fetch(u)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
const MOD = {
  w: { g: 'blouse', c: '#b9573f', l: 'skirt', d: '#4a5a6a', n: 'M', s: 'l', r: 'long', f: 'shoe' },
  m: { g: 'shirt', c: '#6f8fa8', l: 'trouser', d: '#3d4a5c', s: 'l', r: 'short', f: 'shoe' },
};

let kept = null;
export function cast(d) {
  return kept?.iso === d.iso ? kept.p : (kept = { iso: d.iso, p: make(d) }).p;
}
async function make(d) {
  const iso = d.iso,
    [a, g] = await Promise.all([json(`data/ages/${iso}.json`), json(`data/relief/${iso}.json`), Signs.load()]);
  const G = a?.ages || {},
    Y = Object.keys(G)
      .map(Number)
      .sort((x, y) => x - y),
    get = (k, from) => {
      let v = null;
      for (const y of Y) if (y >= from && G[y][k]) v = G[y][k];
      return v;
    };
  const C0 = colours(iso).filter((x) => x !== '#f7efdb' && x !== '#2a2220'),
    A = [C0[0] || '#a5382b', C0[1] || C0[0] || '#567f4d', C0[2] || '#d7a548'],
    look = { w: get('w', 1950), m: get('m', 1950) };
  if (!look.w)
    look.w =
      iso === 'AE'
        ? { g: 'gown', c: '#2f2b30', n: 'L', l: 'trouser', d: '#2f2b30', h: 'hijab', e: '#2f2b30', m: 1, f: 'sandal' }
        : { ...MOD.w, c: A[0] };
  if (!look.m) look.m = { ...MOD.m }; // today's clothes, never those of the 1920s
  for (const k of ['w', 'm']) if (look[k].h === 'knit') look[k] = { ...look[k], h: undefined, e: undefined };
  if (look.w.h === 'straw' && look.w.g === 'gown') look.w = { ...look.w, h: 'hijab', e: '#2f2d33' }; // no winter cap indoors, no field hat in the café
  if (iso === 'IR' && look.w.h === 'kerchief') look.w = { ...look.w, h: 'veil' }; // draped loosely, as it is worn there
  if (/^(hijab|veil)$/.test(look.w.h || '')) look.w = { ...look.w, s: 'l' }; // a covered head goes with covered arms
  const rec = d.recipes?.find((r) => r.id === d.ritual?.recipe) || d.recipes?.[0],
    o = rec ? spec(d, rec) : {},
    t = get('t', 1700),
    sub = d.sub || '',
    med = /Western Asia|Northern Africa/.test(sub);
  const col = /^#[0-9a-f]{6}$/i.test(o.c || '') ? o.c : t && /^#[0-9a-f]{6}$/i.test(t[2] || '') ? t[2] : '#fbf6ea',
    c = {
      d,
      iso,
      A,
      look,
      b: biome(iso, d.lat ?? 10),
      rec,
      own: FORM[o.v] || (t && WARE[t[1]]) || 'd',
      ware: col,
      h: get('h', 1700) || get('s', 1700),
      s: get('s', 1850) || get('h', 1850),
      sub: med ? 'med' : /Eastern Asia/.test(sub) && !/South/.test(sub) ? 'east' : d.region === 'Europe' ? 'west' : '',
      kind: RITE[d.ritual?.k] || 'pot',
      rite: d.ritual?.k,
      map: outline(g),
      band: A[0],
      seed: hash(iso) % 997,
      low: /^(ET|ER|DJ|SO|SD|TD|NE|MR|ML|SA|OM|YE|AE|QA|KW|BH|JO|AF|SN)$/.test(iso),
      casts: {},
      lang: d.lang,
      say: d.r?.say || {},
      ride: get('l', 1960),
    };
  c.r = rng(c.seed + 11);
  c.folk = (only) =>
    (c.casts[only || 'a'] ||= vary(
      people(d, 2016, 6, rng(c.seed + (only === 'm' ? 5 : 3)), { look, only: only && look[only] ? only : undefined }),
      rng(c.seed + 77),
    ));
  c.P = c.folk();
  return c;
}
// the researched outfit is worn by the first woman and the first man, the others have the same
// clothes in other everyday colours
const DYE = [
    '#b9573f',
    '#6f8fa8',
    '#6a8a5a',
    '#c99a4a',
    '#7a5a7c',
    '#4f7d80',
    '#eae0c8',
    '#a05a48',
    '#50719a',
    '#d9b98a',
  ],
  COAT = ['#3d4a5c', '#6b4a2f', '#4f5a44', '#7a5a4a', '#5a4a5c', '#2f3d4c'];
function vary(L, r) {
  const had = {};
  return L.map((p) => {
    const k = p.lady ? 1 : 0,
      dye = (A, not) => {
        const B = A.filter((x) => x !== not);
        return B[Math.floor(r() * B.length)];
      };
    if (!had[k]) {
      had[k] = p.spec.c;
      return p;
    }
    const s = { ...p.spec, x: (p.spec.x || []).map((e) => [...e]) };
    if (/^(tee|blouse|shirt|jumper|polo|tunic|dress)$/.test(s.g)) s.c = apart((had[k] = dye(DYE, had[k])), p.skin);
    for (const e of s.x) if (/^(jacket|cardigan)$/.test(e[0])) e[1] = apart(dye(COAT, e[1]), p.skin, 10);
    return { ...p, spec: s };
  });
}
function outline(g) {
  if (!g) return null;
  let s = '',
    x0 = 9,
    x1 = -9,
    y0 = 9,
    y1 = -9;
  for (const c of g.c)
    for (const rg of c.rings)
      for (const z of Array.isArray(rg[0]) ? rg : [rg]) {
        for (let i = 0; i < z.length; i += 2) {
          const x = z[i] / 1000 + (c.ox || 0),
            y = -(z[i + 1] / 1000 + (c.oy || 0));
          s += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
        s += 'Z';
      }
  return { s, box: [x0, y0, x1 - x0, y1 - y0] };
}

// ---- parts that move. A part turns about its own 0,0; move() adds to where it stands
export const pt = (n, x, y, s, r = 0, k = 1, o) =>
  `<g data-a="${n}" data-b="${q(x)},${q(y)},${r},${k}" transform="translate(${q(x)} ${q(y)}) rotate(${r}) scale(${k})"${o != null ? ` opacity="${o}"` : ''}>${s}</g>`;
export const at = (x, y, k, s, r = 0) => `<g transform="translate(${q(x)} ${q(y)}) rotate(${r}) scale(${k})">${s}</g>`;
export const line = (n, w, c, o = 1) =>
  `<path data-a="${n}" data-b="0,0,0,1" d="M0 0" fill="none" stroke="${INK}" stroke-width="${w + 2.4}" stroke-linecap="round" opacity="0"/><path data-a="${n}2" data-b="0,0,0,1" d="M0 0" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="0" data-o="${o}"/>`;
// the colour of the sleeve at the wrist, '' for a bare arm. After it: w a wide opening, p a plain
// one, nothing a cuff with a button
export const sleeveOf = (p) => {
  const s = p.spec,
    [c, l, w] = armOf(p, s);
  return !c || l === 's' || l === 'n'
    ? ''
    : c +
        (w === 2
          ? ' w'
          : /^(shirt|blouse|polo)$/.test(s.g) || (s.x || []).some((e) => /^(jacket|frock)$/.test(e[0]))
            ? ''
            : ' p');
};
// a hand of somebody in the scene: who 0 host, 1 guest. The guest's comes from the right, the
// host's from the left
export const paw = (c, kind, who = 1, thing = '', turn = 0) => {
  const p = c.P[who % c.P.length],
    [a, b] = hand(kind, p.skin, sleeveOf(p), turn),
    s = a + (who === 0 ? mirror(thing) : thing) + b;
  return who === 0 ? mirror(s) : s;
};
// the hand around a cup k that stands on 0,0: [what lies behind the cup, what lies in front of it]
export const fit = (c, k, who = 1) => {
  const p = c.P[who % c.P.length],
    h = holds(k, p.skin, sleeveOf(p));
  return who === 0 ? h.map((s) => s && mirror(s)) : h;
};
// steel things have the light and shade of the cups
export const STEEL = (d, w = 2, c = '#d5dad8') =>
  P(d, c, w) + `<path d="${d}" fill="url(#cv-side)"/><path d="${d}" fill="url(#cv-foot)"/>`;
// a small steel jug, held by its handle at 0,0; it pours to the left from -73,-31
export const jug = (milk = '#fffaf0') =>
  L('M-20 -20C2 -26 6 22 -20 18', 8.5, 1) +
  L('M-20 -20C2 -26 6 22 -20 18', 5, 1, '#c3cac8') +
  STEEL('M-66 38C-72 18 -70 -2 -63 -16L-73 -31L-58 -28H-20C-16 -8 -15 16 -20 38Q-43 46 -66 38Z') +
  P('M-73 -31L-58 -28Q-40 -34 -20 -28Q-24 -18 -42 -18Q-58 -18 -73 -31Z', '#eef1ef', 1.7) +
  F('M-64 -27Q-44 -31 -25 -27Q-30 -20 -43 -20Q-56 -21 -64 -27Z', milk);
// a spoon in the hand of the guest: its bowl is at 0,0
export const spooned = (c, thing = '', turn = 0) =>
  at(46, -36, 1, paw(c, 'spoon', 1, at(-46, 36, 1, spoon() + thing), turn));
export const spoon = (c = '#cfd4d2') => P('M-3 -4L70 -58Q76 -60 75 -53L1 2Z', c, 1.5) + O(-6, 2, 11, c, 1.6, 7);
// the cup of a drinking person at e: 0 in front of the chest, 1 at the mouth. o.o: can it be seen
export function lift(g, n, e, o = {}) {
  Folk.raise(g.el(n + 'F'), e);
  if ('o' in o) g.o(n + 'C', o.o);
}
// somebody standing behind the table, seen to the waist; or o.full: standing on the ground.
// arm: the angle of the arm that moves (see POSE in art/folk.js), with thing or hold in the hand;
// bend: the person holds thing, a cup, and can drink. form, size: its letter in art/hands.js and its
// scale. wear: more layers over the clothes, [[name, colour]]
export function who(c, i, x, o = {}) {
  const S = o.set || c.P,
    p = S[i % S.length],
    k = o.k || (o.full ? 1.06 : 1.3),
    n = o.n || 'p' + i,
    turn = o.arm ?? (o.grip || (o.hold && o.hold !== 'none') ? 40 : null),
    f = {
      ...p,
      c: c.A[0],
      two: turn == null && !o.bend,
      low: o.full ? 1 : 0,
      old: o.old ?? 0,
      spec: o.spec || o.wear ? { ...p.spec, ...o.spec, x: [...(p.spec.x || []), ...(o.wear || [])] } : p.spec,
      hat: o.hat ?? p.hat,
    };
  const body = Folk.person(f, k),
    arm =
      turn != null
        ? Folk.arm(f, k, turn, n, o)
        : o.bend
          ? Folk.cupArm(f, k, n, {
              thing: o.thing,
              form: o.form || (/[bdco]/.test(c.own) ? c.own : 'd'),
              size: o.size || 0.6,
            })
          : '';
  return pt(
    n,
    x,
    o.y ?? (o.full ? 286 : TY),
    `<g transform="scale(${o.flip ? -k : k} ${k}) translate(-60 ${o.full ? -236 : -(o.cut || 150)})">${body}<g transform="translate(0 22)">${arm}</g></g>`,
  );
}
export const potSize = (c, kind = c.kind) => POT[kind] || POT.pot;
// the country's pot, held by its handle: 0,0 is the hand. K: how large
export function potArt(c, K = 1.7, kind = c.kind) {
  const [f, gx, gy] = potSize(c, kind),
    a = (ON[kind] || ON.pot)(c.A[0], 2005)[1];
  return `<g transform="scale(${f * K} ${K}) translate(${-gx} ${-gy})">${a}</g>`;
}
const PK = 0.7; // a painted pot is that much smaller than a drawn one at the same K
export const spoutOf = (c, K = 1.7, kind = c.kind) => {
  const h = pourer(kind);
  if (h) return h.spout.map((v) => v * K * PK);
  const [f, gx, gy, sx, sy] = potSize(c, kind);
  return [(sx - gx) * f * K, (sy - gy) * K];
};
export const heldPot = (c, K = 1.7, kind = c.kind) => {
  const p = c.P[0];
  return pourer(kind)
    ? `<g transform="scale(${(K * PK).toFixed(3)})">${potHand(kind, p.skin, sleeveOf(p))}</g>`
    : potArt(c, K, kind) + at(0, 0, K * PK, paw(c, kind === 'press' ? 'mug' : 'grip', 0));
};
// where the hand is when the pot stands on x,y
export const potOn = (x, y, K, kind) => {
  const h = pourer(kind);
  return h ? [x - h.foot[0] * K * PK, y - h.foot[1] * K * PK] : null;
};
// the pot n goes over the vessel and tilts about the hand until it pours. e 0..1; at: [x, y inside,
// y of the rim]
export function pour(g, n, c, e, [x, y, rim], o = {}) {
  const K = o.K || 1.7,
    kind = o.kind || c.kind,
    B = g.base(n),
    [sx, sy] = spoutOf(c, K, kind),
    T = o.tilt || pourer(kind)?.tilt || 38,
    end = (a) => {
      const r = (a * Math.PI) / 180;
      return [sx * Math.cos(r) - sy * Math.sin(r), sx * Math.sin(r) + sy * Math.cos(r)];
    };
  const [ex, ey] = end(T),
    m = smooth(0, 0.62, e),
    t = smooth(0.4, 1, e),
    X = lerp(o.x || 0, x - (o.gap ?? 16) - ex - B[0], m),
    Y = lerp(o.y || 0, rim - (o.lift ?? 30) - ey - B[1], m),
    [u, v] = end(T * t);
  g(n, { x: X, y: Y, r: T * t });
  g.stream(o.stream || 'st', t > 0.8 ? [B[0] + X + u, B[1] + Y + v, x, y] : null);
}

// ---- tables, bubbles and small signs
// light and shade that all rooms share stand once in the page
let ready = 0;
function light() {
  if (ready++) return;
  const e = document.createElement('div');
  e.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  e.setAttribute('aria-hidden', 'true');
  const g = (id, L, x = '') =>
    `<linearGradient id="${id}" x2="0" y2="1"${x}>${L.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  e.innerHTML = `<svg width="0" height="0"><defs>${
    g('rm-top', [
      [0, '#1f0f06', 0.42],
      [0.16, '#1f0f06', 0.2],
      [0.6, '#ffe9c0', 0.04],
      [1, '#ffe9c0', 0.24],
    ]) +
    g('rm-front', [
      [0, '#1a0c05', 0.55],
      [0.3, '#1a0c05', 0.12],
      [1, '#1a0c05', 0.3],
    ]) +
    g('rm-air', [
      [0, '#fbedcb', 0.4],
      [0.45, '#fbedcb', 0.16],
      [1, '#2a160b', 0.3],
    ])
  }<radialGradient id="rm-glow"><stop stop-color="#e8f5ff" stop-opacity=".8"/><stop offset=".45" stop-color="#e8f5ff" stop-opacity=".3"/><stop offset="1" stop-color="#e8f5ff" stop-opacity="0"/></radialGradient><radialGradient id="rm-edge" cx=".5" cy=".42" r=".75"><stop offset=".55" stop-color="#2a160b" stop-opacity="0"/><stop offset="1" stop-color="#2a160b" stop-opacity=".34"/></radialGradient></defs></svg>`;
  document.body.prepend(e);
}
// the shade that a thing throws on the table around its foot
const WOOD = [
  ['#a4683c', '#6a4025'],
  ['#8f5732', '#59351f'],
  ['#b57f4e', '#7b5030'],
  ['#96623f', '#5f3b25'],
];
// the grain of a board: long, quiet lines
const grain = (x0, x1, y0, y1, n, seed) =>
  `<path d="${N(n, (i) => {
    const y = y0 + ((y1 - y0) * (i + 0.6)) / n,
      a = x0 + ((seed * 37 + i * 173) % 160),
      z = x1 - ((seed * 53 + i * 97) % 190);
    return `M${q(a)} ${q(y)}Q${q((a + z) / 2)} ${q(y + (i % 2 ? 2.4 : -2))} ${q(z)} ${q(y + 0.6)}`;
  })}" fill="none" stroke="#2a1409" stroke-width=".9" stroke-linecap="round" opacity=".26"/>`;
export const table = (c, o = {}) => {
  light();
  const y = o.y || TY,
    [top, front] = WOOD[c.seed % 4],
    e = y + 44;
  return (
    P(`M-12 ${y}H492V${e}H-12Z`, top, 1.7) +
    grain(-10, 490, y + 3, e - 2, 7, c.seed) +
    F(`M-12 ${y}H492V${e}H-12Z`, 'url(#rm-top)') +
    P(`M-12 ${e}H492V316H-12Z`, front, 1.7) +
    F(`M-12 ${e}H492V316H-12Z`, 'url(#rm-front)') +
    // the rounded edge catches the light
    F(`M-12 ${e - 1}H492V${e + 4.5}H-12Z`, mix(top, '#ffe9c0', 0.34)) +
    L(`M-12 ${e + 5}H492`, 1.5, 0.9) +
    (Signs.hasBorder(c.iso)
      ? F(`M-12 ${e + 8}H492V${e + 31}H-12Z`, '#f3e6c6') +
        `<g transform="translate(-6 ${e + 10})">${Signs.strip(c.iso, 492, 18)}</g>` +
        F(`M-12 ${e + 5}H492V${e + 32}H-12Z`, 'url(#rm-front)') +
        L(`M-10 ${e + 8}H490M-10 ${e + 31}H490`, 1.1, 0.75)
      : '')
  );
};
export const bar = (c, x0 = -12, x1 = 492, y = 212) => {
  light();
  const [top, front] = WOOD[(c.seed + 1) % 4],
    n = Math.max(2, Math.round((x1 - x0) / 84)),
    w = (x1 - x0 - 16) / n;
  return (
    P(`M${x0 + 8} ${y + 14}H${x1 - 8}V316H${x0 + 8}Z`, front, 1.8) +
    // panels between frames
    N(n, (i) =>
      P(
        `M${q(x0 + 16 + i * w)} ${y + 50}H${q(x0 + 8 + (i + 1) * w - 8)}V308H${q(x0 + 16 + i * w)}Z`,
        mix(front, '#1a0c05', 0.16),
        1.1,
      ),
    ) +
    L(
      N(n, (i) => `M${q(x0 + 16 + i * w)} 308V${y + 50}H${q(x0 + (i + 1) * w)}`),
      1.4,
      0.35,
      '#ffe0b0',
    ) +
    F(`M${x0 + 8} ${y + 14}H${x1 - 8}V316H${x0 + 8}Z`, 'url(#rm-front)') +
    (Signs.hasBorder(c.iso)
      ? F(`M${x0 + 8} ${y + 22}H${x1 - 8}V${y + 43}H${x0 + 8}Z`, '#f3e6c6') +
        `<g transform="translate(${x0 + 10} ${y + 24})">${Signs.strip(c.iso, x1 - x0 - 20, 17)}</g>` +
        F(`M${x0 + 8} ${y + 14}H${x1 - 8}V${y + 43}H${x0 + 8}Z`, 'url(#rm-front)') +
        L(`M${x0 + 8} ${y + 22}H${x1 - 8}M${x0 + 8} ${y + 43}H${x1 - 8}`, 1.1, 0.75)
      : '') +
    P(`M${x0} ${y}H${x1}V${y + 14}H${x0}Z`, mix(top, '#ffe9c0', 0.2), 1.8) +
    F(`M${x0} ${y}H${x1}V${y + 6}H${x0}Z`, '#ffe9c0', 0.3) +
    grain(x0, x1, y + 6, y + 14, 2, c.seed)
  );
};
let ruler = null;
const wide = (s) => {
    if (!ruler) {
      ruler = document.createElement('canvas').getContext('2d');
      ruler.font = "700 100px Georgia,'Noto Serif',serif";
    }
    return ruler.measureText(s).width / 100;
  },
  xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const words = (x, y, t, s = 16, c = INK, a = 'middle') =>
  `<text x="${q(x)}" y="${q(y)}" text-anchor="${a}" font-family="Georgia,'Noto Serif',serif" font-weight="700" font-size="${s}" fill="${c}">${xml(t)}</text>`;
const break2 = (t) => {
  const W = t.split(/\s+/);
  if (W.length < 2 || wide(t) < 9.5) return [t];
  let b = 1e9,
    L1 = [t];
  for (let i = 1; i < W.length; i++) {
    const p = W.slice(0, i).join(' '),
      z = W.slice(i).join(' '),
      m = Math.max(wide(p), wide(z));
    if (m < b) {
      b = m;
      L1 = [p, z];
    }
  }
  return L1;
};
const SIGN = {
  wave: '<path d="M-9 4C-14 -4 -8 -10 -4 -4V-15q3 -4 5 0v9-12q3 -4 5 0v12-10q3 -3 5 0v11-7q4 -3 5 1C14 6 10 14 2 14C-4 14 -7 9 -9 4Z"/>',
  heart: '<path d="M0 13C-20 0 -12 -14 0 -5C12 -14 20 0 0 13Z"/>',
  yes: '<path d="M-11 1L-3 9L12 -10" fill="none" stroke-width="5"/>',
  no: '<path d="M-9 -9L9 9M9 -9L-9 9" fill="none" stroke-width="5"/>',
  cup: '<path d="M-12 -7H9L6 9H-9Z"/><path d="M9 -4q9 0 6 7t-8 3" fill="none"/>',
  bean: '<ellipse rx="13" ry="9" transform="rotate(-24)"/><path d="M-10 4Q0 2 10 -5" fill="none"/>',
  ask: '<path d="M-6 -6a7 7 0 1110 6q-4 2 -4 7M0 13v.6" fill="none" stroke-width="4"/>',
  smile: '<circle r="12"/><path d="M-6 3q6 7 12 0M-4 -4v1M4 -4v1" fill="none"/>',
  sun: '<circle r="7"/><path d="M0 -14v3M0 11v3M-14 0h3M11 0h3M-10 -10l2 2M8 8l2 2M10 -10l-2 2M-8 8l-2 2" fill="none"/>',
  note: '<path d="M-6 8V-10L8 -13V5" fill="none"/><circle cx="-9" cy="8" r="4"/><circle cx="5" cy="5" r="4"/>',
  news: '<path d="M-12 -10H12V10H-12Z"/><path d="M-8 -5H8M-8 0H-1M-8 5H-1M3 0h5v5h-5z" fill="none"/>',
  home: '<path d="M-12 1L0 -11L12 1M-8 -1V11H8V-1" fill="none"/>',
  dots: '<circle cx="-8" r="3"/><circle r="3"/><circle cx="8" r="3"/>',
};
export const icon = (k, c = '#a5382b', s = 1) =>
  `<g transform="scale(${s})" fill="${/yes|no|ask|dots/.test(k) ? c : '#fbf1d8'}" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${SIGN[k]}</g>`;
// a speech bubble whose tail points at x,y. t: words, or '*heart' for a small sign. Close to an edge of
// the picture the box slides along, so that no word is cut off
export function bubble(n, x, y, t, side = 1, c = INK) {
  const I = t[0] === '*',
    L2 = I ? [] : break2(t),
    T = L2.length > 1 && y < 104 && wide(t) < 14.2 ? [t] : L2,
    s = I ? 0 : Math.min(19, 210 / Math.max(6, ...T.map(wide)), (y - 36) / (T.length * 1.2)),
    w = I ? 50 : Math.max(46, Math.max(...T.map(wide)) * s + 28),
    h = I ? 42 : T.length * s * 1.2 + 16,
    a = side > 0 ? 14 : -w - 14,
    l = a + Math.min(Math.max(0, 6 - x - a), 474 - x - a - w),
    r = l + w,
    [near, far] = side > 0 ? [l, r] : [r, l],
    foot = side * Math.min(12, side * near + 12), // where the box meets the tail
    b = -16,
    e = b - h;
  return pt(
    n,
    x,
    y,
    P(
      `M0 0Q${side * 12} -6 ${side * 18} ${b}H${q(far - side * 12)}Q${q(far)} ${b} ${q(far)} ${b - 12}V${q(e + 12)}Q${q(far)} ${q(e)} ${q(far - side * 12)} ${q(e)}H${q(near + side * 12)}Q${q(near)} ${q(e)} ${q(near)} ${q(e + 12)}V${b - 12}Q${q(near)} ${b} ${q(foot)} ${b}H${side * 12}Q${side * 6} -8 0 0Z`,
      '#fffaf0',
      1.9,
    ) +
      (I
        ? `<g transform="translate(${q(l + w / 2)} ${q(b - h / 2)})">${icon(t.slice(1), c === INK ? '#a5382b' : c)}</g>`
        : T.map((z, i) => words(l + w / 2, e + 8 + s * (i * 1.2 + 0.92), z, q(s), c)).join('')),
    0,
    1,
    0,
  );
}
export const mark = (n, x, y, k, c) =>
  pt(
    n,
    x,
    y,
    `<circle r="19" fill="#fffaf0" stroke="${INK}" stroke-width="2"/>${icon(k, c || (k === 'no' ? '#a5382b' : '#3f7a4a'), 0.95)}`,
    0,
    1,
    0,
  );
export const coin = (x, y, r = 12) =>
  O(x, y + 3, r, '#a97a2c', 1.3, r * 0.42) +
  O(x, y, r, '#e0b154', 1.5, r * 0.42) +
  O(x, y, r * 0.62, '#f3d58c', 0.9, r * 0.24);
// how: 'hang' from above, 'stand' on a table, or nothing for a clock on a wall
export const clock = (n, x, y, r = 26, how = '') =>
  `<g transform="translate(${x} ${y})">${
    (how === 'hang'
      ? P(`M-2.4 ${-y - 4}H2.4V${-r - 5}H-2.4Z`, '#8a6238', 1.3) +
        P(`M-13 ${-r + 5}Q-9 ${-r - 9} 0 ${-r - 9}T13 ${-r + 5}Z`, '#a97a2c', 1.8)
      : how === 'stand'
        ? P(
            `M${q(-r * 0.62)} ${q(r * 0.6)}L${q(-r * 0.8)} ${r + 7}H${q(-r * 0.46)}L${q(-r * 0.2)} ${q(r * 0.8)}Z`,
            '#a97a2c',
            1.6,
          ) +
          P(
            `M${q(r * 0.62)} ${q(r * 0.6)}L${q(r * 0.8)} ${r + 7}H${q(r * 0.46)}L${q(r * 0.2)} ${q(r * 0.8)}Z`,
            '#a97a2c',
            1.6,
          ) +
          `<circle cy="${-r - 5}" r="5.5" fill="none" stroke="${INK}" stroke-width="4.6"/><circle cy="${-r - 5}" r="5.5" fill="none" stroke="#d3a04a" stroke-width="2"/>`
        : '') +
    O(0, 0, r, '#c99a4a', 2) +
    O(0, 0, r * 0.84, '#fbf3df', 1.4) +
    L(
      N(12, (i) => {
        const a = (i / 6) * Math.PI;
        return `M${q(Math.sin(a) * r * 0.72)} ${q(-Math.cos(a) * r * 0.72)}L${q(Math.sin(a) * r * 0.8)} ${q(-Math.cos(a) * r * 0.8)}`;
      }),
      1.8,
      0.8,
    )
  }</g>` +
  pt(n + 'h', x, y, L(`M0 0V${-r * 0.42}`, 3.4, 1)) +
  pt(n + 'm', x, y, L(`M0 0V${-r * 0.66}`, 2.2, 1)) +
  O(x, y, 2.6, '#a5382b', 0);
export const flame = (x, y, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><g class="ax-fl">${P('M0 0C-22 -2 -24 -20 -12 -32C-12 -24 -6 -24 -4 -28C-6 -40 2 -48 6 -54C6 -42 20 -34 20 -18C20 -6 12 0 0 0Z', '#f0a63a', 1.5) + F('M1 -2C-9 -4 -10 -14 -3 -22C0 -16 10 -14 9 -8C8 -3 5 -2 1 -2Z', '#fbe6a4')}</g>${L('M-26 2L26 -6M-26 -6L26 2', 8, 1) + L('M-26 2L26 -6M-26 -6L26 2', 5, 1, '#8f5d37')}</g>`;

// ---- the places
const url = {},
  blob = (s) => URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })),
  box = (w, h, s) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
const day = (c, h = 200, id = 's') =>
  `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${SKY[c.b][0]}"/><stop offset="1" stop-color="${SKY[c.b][1]}"/></linearGradient></defs><rect width="960" height="${h * 2}" fill="url(#${id})"/>`;
// what stands over a café door: the country's own word for coffee, where the sources give one
const sign = (d) => {
  const short = (x) => x.n.split(/ [(/]/)[0],
    w = d.words?.find((x) => /^coffee(?=[;,.]|$| in [A-Z])/i.test(x.d) && short(x).length <= 12);
  return w ? short(w)[0].toUpperCase() + short(w).slice(1) : 'Café';
};
function place(c, k) {
  const id = c.iso + k;
  if (url[id]) return url[id];
  let s = '';
  if (k === 'street') {
    const S = c.s || c.h,
      H = HILL[c.b],
      a = S ? home(S, c.A[0], c.A[1], S.sh ? sign(c.d) : '', c.seed, 2008) : null,
      b = c.h ? home(c.h, c.A[1], c.A[0], '', c.seed + 4, 2008) : a,
      put = (h, x, y, mx) =>
        h
          ? `<g transform="translate(${x} ${y}) scale(${Math.min(1.5, mx / h[1]).toFixed(3)}) translate(${-h[0] / 2} ${-h[1]})">${h[2]}</g>`
          : '';
    s =
      day(c) +
      `<circle cx="760" cy="110" r="46" fill="#fff4cf" opacity=".85"/>` +
      P('M-10 330Q160 200 360 300T700 262T980 320V640H-10Z', H[0], 2.5) +
      P('M-10 380Q240 300 480 366T980 350V640H-10Z', H[1], 2.5) +
      put(b, 760, 476, 300) +
      put(a, 250, 480, 400) +
      P('M-10 470H970V650H-10Z', '#d9c49a', 3) +
      L('M-10 512H970M120 470L60 640M360 470L330 640M600 470L630 640M840 470L900 640', 2, 0.28);
  } else if (k === 'farm') {
    const b = c.iso === 'US' ? 'trop' : c.b /* the American farms are on Hawaii */,
      H = HILL[b],
      T = (x, y, h, i) => {
        const t = treeFor(b, i),
          z = h / t[1];
        return `<g transform="translate(${q(x - (t[0] * z) / 2)} ${q(y - h)}) scale(${z.toFixed(3)})">${t[2]}</g>`;
      },
      slope = rows(960, 300);
    s =
      day(c) +
      `<circle cx="720" cy="120" r="44" fill="#fff4cf" opacity=".85"/>` +
      P('M-10 360Q120 180 300 270T640 220T980 300V650H-10Z', H[0], 2.5) +
      P('M-10 400Q220 320 460 380T980 350V650H-10Z', H[1], 2.5) +
      T(120, 420, 210, 2) +
      T(860, 410, 240, 4) +
      T(520, 392, 150, 3) +
      `<g transform="translate(0 ${q(640 - 24 - slope[1] * (960 / slope[0]))}) scale(${(960 / slope[0]).toFixed(3)})">${slope[2]}</g>`;
  } else if (k === 'wild') {
    const H = HILL[c.b],
      fir = (x, y, z) =>
        at(
          x,
          y,
          z,
          P('M-5 0V-14H5V0Z', '#6b4a2f', 1.6) +
            P('M0 -96L24 -58H12L34 -12H-34L-12 -58H-24Z', H[2], 2) +
            L('M-14 -40L0 -34L14 -40', 1.5, 0.5),
        );
    s =
      day(c) +
      `<circle cx="640" cy="180" r="40" fill="#fff4cf" opacity=".85"/>` +
      P('M-10 470L90 300L170 372L330 158L452 330L540 250L690 420L820 262L980 430V650H-10Z', H[0], 2.5) +
      P('M330 158L380 229L356 222L336 250L312 216L284 219ZM540 250L574 288L550 284L536 300L516 274Z', '#fbf6ea', 1.6) +
      F('M120 440Q360 404 700 440Q420 470 120 440Z', '#a9c7c9') +
      L('M190 440h60M330 434h90M500 442h70', 1.8, 0.4) +
      P('M-10 452Q150 420 330 446T700 440T980 430V650H-10Z', H[1], 2.5) +
      [
        [150, 458, 0.9],
        [196, 470, 1.15],
        [262, 462, 0.8],
        [560, 462, 0.85],
        [618, 474, 1.2],
        [690, 464, 0.95],
      ]
        .map((f) => fir(...f))
        .join('');
  } else if (k !== 'cafe') {
    s = (Home[k] || Home.kitchen)({ ...c, sky: SKY[c.b], hills: HILL[c.b], word: k === 'front' && sign(c.d) });
  } else {
    s = Rooms.wall({
      kind: 'cafe',
      W: 960,
      y: 2012,
      A: c.A,
      b: c.s || c.h || {},
      sub: c.sub,
      sky: [...SKY[c.b], 0],
      hills: HILL[c.b],
      zone: c.b,
      view: 'town',
      strip: Signs.hasBorder(c.iso) ? (w, h, y) => Signs.strip(c.iso, w, h, { y }) : null,
      words: sign(c.d),
      seed: 20 + (hash(c.iso + k) % 900),
    })[2];
  }
  return (url[id] = blob(box(960, 640, s)));
}
// The room is the café of this country as it was painted for its page. At home the view goes to one
// side of it, so that two scenes of a country do not look alike. Without a painting, or when the
// player prefers drawings, the drawn room stands there.
// Which side has no large people, 0 left to 1 right, and no lamp behind a head
const SIDE = { JP: 0.27, TR: 0, MY: 0, SG: 0, IT: 1, IN: 0, CH: 1 };
const air = (o) =>
  `<rect width="480" height="300" fill="#f3e3bf" opacity="${o}"/><rect width="480" height="300" fill="url(#rm-air)"/><rect width="480" height="300" fill="url(#rm-edge)"/>`;
// their landmark is a tomb or remembers the dead, so no stall, fair or parade stands in front of it
const QUIET = /^(BF|DZ|IQ|MW|PK|UG|ZW)$/;
const painted = (c, k, near) => {
  const slot = /^(home|cafe|night)$/.test(k) ? 'cafe' : k === 'street' ? 'landmark' : k === 'farm' ? 'farm' : '',
    u = slot && !(slot === 'landmark' && QUIET.test(c.iso)) && Art.url(c.d, slot);
  if (!u) return '';
  const img = (x, y, w, h) =>
    `<image href="${u}" x="${q(x)}" y="${q(y)}" width="${q(w)}" height="${q(h)}" preserveAspectRatio="xMidYMid slice"/>`;
  if (slot === 'cafe') {
    const z = near ? 1.9 : k === 'home' ? 1.42 : 1.04,
      right = SIDE[c.iso] ?? c.seed % 2,
      w = 480 * z;
    return (
      `<rect width="480" height="300" fill="#d9bd8a"/>` +
      img((480 - w) * (k === 'cafe' ? 0.5 : right), near ? -46 : k === 'home' ? -34 : -4, w, w * 0.75) +
      air(near ? 0.46 : 0.14)
    );
  }
  if (slot === 'farm') return `<rect width="480" height="300" fill="#b9c79a"/>` + img(-30, -4, 540, 304) + air(0.1);
  // outside: the landmark of the country seen from a terrace
  const z = near ? 1.5 : 1.06,
    y = near ? 178 : 214,
    [top] = WOOD[c.seed % 4],
    stone = mix('#d8c39a', top, 0.14);
  return (
    `<rect width="480" height="300" fill="#e8d9b4"/>` +
    img(240 - 240 * z, near ? -60 : -22, 480 * z, 268 * z) +
    air(near ? 0.3 : 0.12) +
    F(`M-10 ${y + 20}H490V310H-10Z`, mix(stone, '#8a6a42', 0.16)) +
    L(
      `M-10 ${y + 44}H490M-10 ${y + 72}H490M70 ${y + 20}L20 310M170 ${y + 20}L144 310M280 ${y + 20}L300 310M390 ${y + 20}L446 310`,
      1.2,
      0.2,
    ) +
    P(`M-10 ${y + 5}H490V${y + 22}H-10Z`, stone, 1.4) +
    N(9, (i) => L(`M${30 + i * 54} ${y + 6}V${y + 21}`, 1, 0.3)) +
    P(`M-10 ${y}H490V${y + 6}H-10Z`, mix(stone, '#fff6e0', 0.45), 1.4) +
    F(`M-10 ${y + 22}H490V${y + 30}H-10Z`, '#2a160b', 0.18)
  );
};
export const backdrop = (c, k, near = 0) => {
  light();
  const z = near ? 1.55 : 1,
    w = 480 * z,
    h = 320 * z;
  return (
    (painted(c, k, near) ||
      `<image href="${place(c, k === 'night' ? 'home' : k)}" x="${q((480 - w) * (near ? 0.3 : 0.5))}" y="${near ? -86 : 0}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>` +
        (near ? `<rect width="480" height="300" fill="#f3e3bf" opacity=".5"/>` : '')) +
    (k === 'night' ? `<rect width="480" height="300" fill="#1f2a4a" opacity=".56"/>` : '')
  );
};

// ---- playing them
let ACT = null;
export const setActs = (a) => (ACT = a);
export const acts = () => ACT;
// u: this gesture was already shown on another card of the country, so other people do it in
// another room
const OTHER = { home: 'cafe', cafe: 'home', street: 'street', night: 'night' },
  turn = (L, u) => L.map((_, i) => L[(i + 2 * u) % L.length]);
const other = (c, u) => (u ? { ...c, P: turn(c.P, u), folk: (w) => turn(c.folk(w), u), b: c.b } : c);
export const scene = (k, c0, o = {}) => {
  const a = ACT[k] || ACT.talk,
    c = other(c0, o.u),
    bg = a.bg || 'home';
  return `<svg class="act" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" data-act="${ACT[k] ? k : 'talk'}" data-i="0" aria-hidden="true">${backdrop(c0, o.bg || (o.u % 2 ? OTHER[bg] || bg : bg), a.near)}<g class="mv">${a.draw(c, o)}</g></svg>`;
};
export function bind(svg, c0, o = {}) {
  const c = other(c0, o.u); // gives back a function that shows the scene at p
  const a = ACT[svg.dataset.act],
    B = {},
    M = {};
  svg.querySelectorAll('[data-a]').forEach((e) => {
    B[e.dataset.a] = e;
    M[e.dataset.a] = e.dataset.b.split(',').map(Number);
  });
  const g = (n, m = {}) => {
    const e = B[n];
    if (!e) return;
    const [x, y, r, s] = M[n],
      k = s * (m.s ?? 1);
    if (e.dataset.arm) {
      Folk.pose(e, r + (m.r || 0), m.has);
      if ('o' in m) e.setAttribute('opacity', clamp(m.o).toFixed(2));
      return;
    }
    e.setAttribute(
      'transform',
      `translate(${(x + (m.x || 0)).toFixed(1)} ${(y + (m.y || 0)).toFixed(1)}) rotate(${(r + (m.r || 0)).toFixed(1)}) scale(${(k * (m.w ?? 1)).toFixed(3)} ${(k * (m.h ?? 1)).toFixed(3)})`,
    );
    if ('o' in m) e.setAttribute('opacity', clamp(m.o).toFixed(2));
  };
  g.base = (n) => M[n] || [0, 0, 0, 1];
  g.el = (n) => B[n];
  g.o = (n, v) => B[n]?.setAttribute('opacity', clamp(v).toFixed(2));
  g.at = (n, k, v) => B[n]?.setAttribute(k, v);
  g.text = (n, t) => {
    const e = B[n]?.querySelector('text') || B[n];
    if (e && e.textContent !== t) e.textContent = t;
  };
  g.path = (n, d, o = 1) => {
    for (const i of ['', '2']) {
      const e = B[n + i];
      if (e) {
        if (d) e.setAttribute('d', d);
        e.setAttribute('opacity', d ? o : 0);
      }
    }
  };
  g.stream = (n, v) =>
    g.path(
      n,
      v &&
        `M${q(v[0])} ${q(v[1])}Q${q(v[0] + (v[2] - v[0]) * 0.9)} ${q(v[1] + (v[3] - v[1]) * 0.16)} ${q(v[2])} ${q(v[3])}`,
    );
  // the level in a glass or a cup that is cut open: fill 0..1
  g.level = (n, f, col) => {
    const e = B[n];
    if (!e) return;
    const r = e.querySelector('[data-lv]'),
      l = e.querySelector('[data-ls]');
    if (!r) {
      if (col && l) l.setAttribute('fill', col);
      return;
    }
    const k = r.dataset.lv,
      [R, b, H] = LV[k],
      y = -H + 5 + (H - 12) * (1 - f),
      w = R - (R - b) * Math.min(1, (1 - f) * 0.9);
    r.setAttribute('y', y.toFixed(1));
    l.setAttribute('cy', y.toFixed(1));
    l.setAttribute('rx', w.toFixed(1));
    l.setAttribute('ry', (w * 0.21).toFixed(1));
    const v = f > 0.015 ? 1 : 0;
    l.setAttribute('opacity', v);
    r.setAttribute('opacity', v ? 0.93 : 0);
    if (col) {
      r.setAttribute('fill', col);
      l.setAttribute('fill', mix(col, '#ffffff', 0.18));
    }
  };
  const show = (p) => {
    try {
      a.move(g, clamp(p), c, o);
    } catch (e) {
      if (!a.bad) {
        a.bad = 1;
        console.error(svg.dataset.act, e);
      }
    }
  };
  show.g = g;
  return show;
}
const LV = {
  b: [23, 9, 38],
  d: [25, 13, 40],
  m: [27, 25, 62],
  g: [23, 17, 74],
  h: [18, 13, 60],
  p: [27, 18, 80],
  w: [40, 17, 46],
  e: [29, 26, 48],
  t: [21, 17, 58],
  c: [25, 15, 42],
  o: [31, 8, 34],
};
export const span = (p, a, b) => smooth(a, b, p),
  blip = (p, a, b, f = 0.06) => smooth(a, a + f, p) * (1 - smooth(b - f, b, p)); // there from a to b

let live = new Map(),
  raf = 0,
  seen = null;
const tick = (t) => {
  raf = 0;
  for (const [e, s] of live) {
    if (!e.isConnected) {
      live.delete(e);
      seen?.unobserve(e);
      continue;
    }
    if (!s.on) continue;
    s.t0 ||= t - s.lag;
    const D = s.d,
      u = ((t - s.t0) / 1000) % (D + 2),
      mv = s.mv;
    s.f(u / D);
    const o = u < 0.3 ? u / 0.3 : u > D + 1.7 ? (D + 2 - u) / 0.3 : 1;
    if (o !== s.o) mv.style.opacity = s.o = o;
  }
  if ([...live.values()].some((s) => s.on)) raf = requestAnimationFrame(tick);
};
export function watch(root, c, params) {
  // plays every scene inside root while it can be seen
  seen ||= new IntersectionObserver(
    (L) => {
      for (const x of L) {
        const s = live.get(x.target);
        if (s) s.on = x.isIntersecting;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    },
    { rootMargin: '40px' },
  );
  root.querySelectorAll('svg.act').forEach((e, i) => {
    if (live.has(e)) return;
    const k = e.dataset.act,
      a = ACT[k],
      f = bind(e, c, params?.[e.dataset.i] || {});
    if (calm) {
      f(a.still ?? 0.7);
      return;
    }
    f(0);
    live.set(e, { f, d: a.t || 4.5, lag: (i % 3) * 900, on: false, mv: e.querySelector('.mv') });
    seen.observe(e);
  });
}
export const freeze = (root, c, p, params) =>
  root
    .querySelectorAll('svg.act')
    .forEach((e) => bind(e, c, params?.[e.dataset.i] || {})(p ?? ACT[e.dataset.act].still ?? 0.7));
