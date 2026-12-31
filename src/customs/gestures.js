// The gestures behind the customs. draw(c, o): the drawing for the country c (see cast() in
// custom-scenes.js), 480 by 300; o: what this custom adds.
// move(g, p, c, o): how it looks at p, 0 to 1. t: seconds on the cards. near: a close view of the
// table. bg: home, cafe, street, night, front (the front of a café, seen from outside).
import {
  P,
  F,
  L,
  O,
  INK,
  N,
  q,
  ON,
  cup,
  steam,
  mirror,
  COFFEE,
  clamp,
  smooth,
  lerp,
  mix,
  TY,
  pt,
  at,
  line,
  paw,
  fit,
  potOn,
  jug,
  STEEL,
  spoon,
  spooned,
  who,
  table,
  bar,
  bubble,
  mark,
  coin,
  clock,
  flame,
  heldPot,
  pour,
  lift,
  span,
  blip,
  words,
  icon,
  setActs,
} from './custom-scenes.js';
import { awning } from './home-rooms.js';
import { bite, BITE } from '../art/snacks.js';
import * as Pieces from '../history/cutouts.js';
import * as Signs from '../art/emblems.js';
import { grit, heap } from '../art/coffee-heaps.js';
import { card } from '../farm/ripeness-tags.js';

const H = { b: 38, d: 40, m: 62, g: 74, h: 60, p: 80, w: 46, e: 48, t: 58, c: 42, o: 34 },
  MILK = '#c79a6b',
  WHITE = '#fffaf0',
  GOLD = '#d3a04a',
  WOOD = '#8f5d37';
const sm = (c) => (/[bdco]/.test(c.own) ? c.own : 'd'),
  big = (c) => (/[gmpew]/.test(c.own) ? c.own : 'm');
// the cup that is filled again: a small one stays small, only nearer
const lot = (c) => (/[bh]/.test(c.own) ? [c.own, 2.1] : [big(c), 1.7]);
const U = (c, k = c.own, o = {}) =>
  cup(k, k === c.own ? c.ware : k === 'e' ? '#eef0ea' : '#fbf6ea', { band: c.band, ...o });
const wob = (p, n) => Math.sin(p * Math.PI * 2 * n);
const tag = (n, x, y, t, c = '#fffaf0') => {
  const w = [...t].length * 9.5 + 20;
  return pt(
    n,
    x,
    y,
    P(`M${-w / 2} -14H${w / 2}Q${w / 2 + 8} 0 ${w / 2} 14H${-w / 2}Q${-w / 2 - 8} 0 ${-w / 2} -14Z`, c, 1.8) +
      words(0, 6, t, 17),
    0,
    1,
    0,
  );
};
const drop = (n, x, y, c = COFFEE, k = 1) => pt(n, x, y, P('M0 -9C5 -2 6 2 0 6C-6 2 -5 -2 0 -9Z', c, 1.1), 0, k, 0);
const plate = (r = 46) => O(0, 2, r, '#f8f2e3', 1.9, r * 0.24) + O(0, 0, r * 0.7, '#efe4cb', 1, r * 0.14);
const basin = (w = 84) => [
  P(`M${-w} -34Q0 ${-34 - w * 0.42} ${w} -34Q0 ${-34 + w * 0.42} ${-w} -34Z`, '#d9e4e0', 1.9) +
    F(`M${-w * 0.86} -34Q0 ${-34 - w * 0.32} ${w * 0.86} -34Q0 ${-34 + w * 0.34} ${-w * 0.86} -34Z`, '#8fb8c0'),
  P(
    `M${-w} -34Q0 ${-34 + w * 0.42} ${w} -34Q${w * 0.9} 2 ${w * 0.4} 12H${-w * 0.4}Q${-w * 0.9} 2 ${-w} -34Z`,
    '#c9b08a',
    1.9,
  ) + L(`M${-w * 0.9} -16Q0 ${w * 0.36} ${w * 0.9} -16`, 1.4, 0.5),
];
const paper = (w = 90, h = 110) => {
  const n = Math.round(w / 14),
    s = w / n;
  return P(`M${-w / 2} ${-h}H${w / 2}V0${N(n, () => `l${q(-s / 2)} -6 ${q(-s / 2)} 6`)}Z`, '#fffaf0', 1.8);
};
const bag = (c, w = 70, h = 92) =>
  P(`M${-w / 2} 0L${-w / 2 + 3} ${-h}H${w / 2 - 3}L${w / 2} 0Z`, '#d0a56a', 1.9) +
  (Signs.hasBorder(c.iso)
    ? `<g transform="translate(${-w / 2 + 2} ${-h * 0.34})">${Signs.strip(c.iso, w - 4, 15)}</g>`
    : F(`M${-w / 2 + 2} ${-h * 0.34}h${w - 4}v13h${4 - w}z`, c.A[0])) +
  O(0, -h * 0.62, 15, '#fbf1d8', 1.5) +
  `<g transform="translate(0 ${-h * 0.62})">${icon('bean', '#6b3a1c', 0.72)}</g>`;
// coffee that runs from a scoop
const crumbs = (n, x, y) => N(n, (i) => pt('b' + i, x, y, grit(0, 0, 9, 7, 7, '#6b3a1c', 3.4, 1), i * 47, 1, 0));
const BED = 'M-72 -9Q0 -25 72 -9Q0 7 -72 -9Z' /* the coffee in the pan, seen from the side */,
  TWIG = [
    [294, 146],
    [248, 180],
    [316, 192],
  ] /* where the three ripe bunches hang */,
  leaves = (i) =>
    [
      [-10, 0, 200],
      [6, -4, -22],
      [0, 6, 92],
    ]
      .map(
        ([x, y, a], j) =>
          `<g transform="translate(${x} ${y}) rotate(${a + i * 14})">${P('M0 0C7 -10 26 -11 38 0C26 10 7 10 0 0Z', j % 2 ? '#6f9654' : '#4f7a47', 1.5) + L('M3 0H33', 1, 0.5)}</g>`,
      )
      .join(''); // the twig that the hand picks from
// what stands on the table once the coffee is put away: beer, wine, the bitter orange drink before
// dinner
const GLASS = {
  beer:
    P('M-18 0L-21 -56H21L18 0Z', '#e2a53a', 1.9) +
    F('M-14 -5L-16 -48H-9L-8 -5Z', '#fbe1a0', 0.65) +
    P(
      'M-23 -54Q-27 -66 -15 -67Q-8 -76 2 -70Q13 -76 18 -66Q28 -65 23 -54Q12 -48 0 -53Q-12 -48 -23 -54Z',
      '#fffaf0',
      1.8,
    ),
  wine:
    P('M-16 -72Q-21 -37 0 -34Q21 -37 16 -72Z', '#f3efe4', 1.7) +
    F('M-17.5 -57Q-16 -38 0 -36Q16 -38 17.5 -57Q0 -52 -17.5 -57Z', '#8a2330') +
    L('M0 -34V-3', 3.2, 1) +
    O(0, -1, 14, '#f3efe4', 1.6, 4),
  apero:
    O(17, -68, 10, '#f0a63a', 1.5) +
    O(17, -68, 6, '#f8cf7c', 0.8) +
    P('M-19 -68Q-28 -32 0 -28Q28 -32 19 -68Z', '#f3efe4', 1.7) +
    F('M-22 -55Q-22 -32 0 -30Q22 -32 22 -55Q0 -50 -22 -55Z', '#e5762a') +
    P('M-9 -52l11 -3 4 9 -11 4z', '#fbe6c8', 1) +
    L('M0 -28V-3', 3.2, 1) +
    O(0, -1, 14, '#f3efe4', 1.6, 4),
};
const WINE =
  P('M-13 0V-50Q-13 -60 -6 -67V-92H6V-67Q13 -60 13 -50V0Z', '#46603f', 1.9) +
  P('M-13 -14H13V-38H-13Z', '#fbf1d8', 1.3) +
  L('M-7 -29H7M-7 -22H4', 1.5, 0.6) +
  P('M-6.5 -92H6.5V-82H-6.5Z', '#a5382b', 1.5);
const FLASK =
  P('M-19 34V-26Q-19 -37 -10 -39H10Q19 -37 19 -26V34Q0 41 -19 34Z', '#3f7480', 2) +
  P('M-19 14V24Q0 31 19 24V14Q0 21 -19 14Z', '#2c5560', 1.3) +
  F('M-14 30V-26H-8V32Z', '#ffffff', 0.3) +
  P('M-10 -39V-49H10V-39Z', '#d5dad8', 1.7);
const ROCK =
  P('M-10 250Q60 230 150 240T330 236Q420 226 490 242V310H-10Z', '#b9b3a4', 2.2) +
  F('M-10 262Q120 250 250 256T490 254V310H-10Z', '#a29b8b', 0.8) +
  L('M60 252l26 12 -8 16M392 246l-20 14 14 18', 1.5, 0.5) +
  F('M8 243Q34 232 66 238Q50 248 20 249Z', '#7f9a63');
const TIN = (c, t = '') =>
  P('M-24 0V-56H24V0Q0 9 -24 0Z', c, 1.9) +
  O(0, -56, 24, '#cfd4d2', 1.7, 7) +
  F('M-23 -40H23V-14Q0 -8 -23 -14Z', '#fbf1d8', 0.95) +
  words(0, -22, t, 11);

// ---- three ways to stage a scene that many customs share
// the host's open hand brings the cup, the guest's hand takes it
const GIVE = {
  draw: (c, k = sm(c), x = '') => {
    const [a, b] = fit(c, k);
    return (
      table(c) +
      pt('host', 206, 192, paw(c, 'palm', 0), 0, 1.5) +
      pt('gb', 212, 190, a, 0, 1.5) +
      pt('cup', 212, 190, U(c, k) + steam(0, -H[k] - 6, 2, 0.7), 0, 1.5) +
      pt('gf', 212, 190, b, 0, 1.5) +
      x
    );
  },
  move(g, p) {
    const a = span(p, 0, 0.28),
      b = span(p, 0.3, 0.56),
      d = span(p, 0.64, 0.95),
      X = lerp(-330, 0, a);
    g('host', { x: X - 200 * d, y: 26 * d });
    g('cup', { x: X + 74 * d, y: -26 * d });
    for (const n of ['gb', 'gf']) g(n, { x: lerp(330, 0, b) + 74 * d, y: lerp(70, 0, b) - 26 * d });
  },
};
// a cup as large as it is beside a person: on an open hand, or taken by the hand around it
const SERVED = (c) => at(3, 3, 0.33, U(c, sm(c), { saucer: 1 }) + steam(0, -H[sm(c)] - 6, 2, 0.8)),
  TAKE = (c, k = sm(c)) => ({ form: k, size: 0.6, thing: at(0, 0, 0.6, U(c, k)) }),
  ONTABLE = (k) => (/[mgpt]/.test(k) ? 0.58 : 0.72); // and on the table in front of them
// a camera, seen from the side of the person who takes the picture
const CAMERA =
  P('M13 -17H21V-5H13Z', '#4a4744', 1.3) +
  O(21, -11, 2.4, '#8fb8c4', 1.2, 6) +
  P('M-6 -21H9L11 -25H4L2 -28H-3L-4 -25H-6Z', '#c9ccca', 1.2) +
  P('M-7 -21Q-7 -23 -5 -23H12Q14 -23 14 -21V-1Q14 1 12 1H-5Q-7 1 -7 -1Z', '#3a3634', 1.4) +
  F('M-6.4 -16H13.4V-5H-6.4Z', '#7a5232') +
  L('M-6 -16H13M-6 -5H13', 0.8, 0.8) +
  F('M-4 -21.4H11V-20H-4Z', '#ffffff', 0.35);
// a cart with an awning in a street; the host stands behind it. mid: what is on its top
const CART = (c, mid = '', arm = 40) => {
  const k = paperOr(c);
  return (
    L('M22 60V290M262 60V290', 9, 1) +
    L('M22 60V290M262 60V290', 5.5, 1, '#8f5d37') +
    who(c, 0, 112, { n: 'host', y: 214, k: 1.08, arm }) +
    P('M2 212H284V228H2Z', '#a8713f', 2.2) +
    F('M3 213H283V218H3Z', '#ffe9c0', 0.35) +
    P('M10 228H276V292H10Z', '#c08a58', 2.2) +
    F('M11 229H275V236H11Z', '#2a160b', 0.28) +
    (Signs.hasBorder(c.iso) ? `<g transform="translate(12 242)">${Signs.strip(c.iso, 262, 20)}</g>` : '') +
    O(58, 292, 21, '#5b3a22', 2.2) +
    O(58, 292, 6, GOLD, 1.3) +
    O(226, 292, 21, '#5b3a22', 2.2) +
    O(226, 292, 6, GOLD, 1.3) +
    Pieces.awning(4, 14, 276, 46, c.A[0], '#fbf1d8', 8) +
    P('M-2 8H286V19H-2Z', '#6b4a2f', 2) +
    [32, 51, 70].map((x) => at(x, 213, 0.44, U(c, k, { empty: 1 }))).join('') +
    mid
  );
};
const paperOr = (c) => (/[pebgct]/.test(c.own) ? c.own : 'p');
// two people at the table; the guest sits in front, larger
const PAIR = (c, o = {}) =>
  who(c, 0, o.x0 ?? 146, {
    n: 'host',
    arm: o.bar && o.a0 ? Math.min(o.a0, 28) : o.a0, // the counter is higher than a table
    thing: o.t0,
    set: o.set,
    bend: o.b0,
  }) +
  (o.bar ? bar(c) : table(c)) +
  (o.mid || '') +
  who(c, 1, o.x1 ?? 372, {
    n: 'guest',
    flip: 1,
    k: 1.56,
    y: 272,
    arm: o.a1,
    hand: o.f1,
    thing: o.t1,
    grip: o.g1,
    take: o.k1,
    set: o.set,
    old: 0,
    bend: o.b1,
    rest: -4,
  });
const rim = (c, k, x, base, K) => [x, base - H[k] * K * 0.3, base - H[k] * K]; // where a stream goes: into this vessel
const say = (g, n, p, a, b) => {
  const e = blip(p, a, b, 0.05);
  g(n, { s: 0.6 + 0.4 * e, o: e });
};
// pouring into a cup that is cut open, so that the level shows
const FILL = (c, k, x, y, K, o = {}) =>
  table(c) +
  line('st', 5, o.c || COFFEE) +
  pt('cup', x, y, cup(k, k === c.own ? c.ware : '#fbf6ea', { cut: 1, fill: 0, saucer: o.saucer, drink: o.c }), 0, K) +
  pt('pot', 62, 122, heldPot(c, 1.7, o.kind));

// The way of the smoke: from the pan round a bend to its end. x, y at first, straight up, and x, y when
// the guest has swept it over, to the nose
const SMOKE = [
  [231, 160],
  [231, 116, 262, 92],
  [228, 66, 350, 117],
];

export const ACT = {
  // ---- arriving
  greet: {
    t: 5,
    still: 0.5,
    draw: (c, o) =>
      PAIR(c, { a1: 34, a0: 40 }) +
      bubble('gs', 352, 76, o.w || c.say.hi || '*wave', -1) +
      bubble('hs', 116, 96, o.hw || '*smile', -1),
    move(g, p) {
      g('guest', { x: lerp(190, 0, span(p, 0, 0.25)) });
      const w = blip(p, 0.28, 0.72, 0.08);
      g('guestA', { r: -96 * w + wob(p, 7) * 9 * w });
      say(g, 'gs', p, 0.32, 0.7);
      const h = blip(p, 0.66, 0.98, 0.08);
      g('hostA', { r: -100 * h + wob(p, 7) * 9 * h });
      say(g, 'hs', p, 0.7, 1.1);
    },
  },
  gift: {
    t: 5,
    still: 0.55,
    near: 1,
    draw: (c) =>
      table(c) +
      pt('host', 186, 206, paw(c, 'palm', 0), 0, 1.5) +
      pt('guest', 292, 190, paw(c, 'palm', 1), 0, 1.5) +
      pt(
        'box',
        288,
        194,
        P('M-42 0V-52H42V0Z', c.A[0], 2) +
          P('M-46 -52H46V-66H-46Z', mix(c.A[0], '#ffffff', 0.18), 2) +
          F('M-7 0V-66H7V0Z', GOLD) +
          P('M0 -66C-26 -92 -34 -66 0 -66C34 -66 26 -92 0 -66Z', GOLD, 1.7) +
          `<g transform="translate(24 -26)">${icon('bean', '#6b3a1c', 0.7)}</g>`,
      ) +
      bubble('ht', 150, 84, '*heart', 1),
    move(g, p) {
      const a = span(p, 0, 0.3),
        b = span(p, 0.2, 0.45),
        d = span(p, 0.5, 0.78);
      g('guest', { x: lerp(300, 0, a) - 40 * d + 200 * span(p, 0.8, 1), y: 0 });
      g('box', { x: lerp(300, 0, a) - 98 * d, y: 14 * d });
      g('host', { x: lerp(-260, 0, b) });
      say(g, 'ht', p, 0.74, 1.1);
    },
  },
  ask: {
    t: 5.5,
    still: 0.5,
    draw: (c, o) =>
      PAIR(c, { a0: 44, a1: 30, g1: o.cam === 0 ? undefined : CAMERA }) +
      bubble('q', 352, 76, '*ask', -1) +
      bubble('y', 176, 96, '*yes', 1, '#3f7a4a') +
      (o.cam === 0
        ? ''
        : pt(
            'fr',
            146,
            120,
            `<rect x="-78" y="-86" width="156" height="150" fill="none" stroke="#fffaf0" stroke-width="9"/><rect x="-78" y="-86" width="156" height="150" fill="none" stroke="${INK}" stroke-width="2"/>`,
            -3,
            1,
            0,
          )),
    move(g, p, c, o) {
      say(g, 'q', p, 0.1, 0.4);
      g('host', { r: wob(p, 3) * 3 * blip(p, 0.42, 0.66) });
      say(g, 'y', p, 0.44, 0.72);
      g('guestA', { r: -34 * span(p, 0.7, 0.82) });
      g('fr', { s: 1.15 - 0.15 * span(p, 0.8, 0.9), o: span(p, 0.8, 0.86) });
    },
  },
  dress: {
    t: 5,
    still: 0.8,
    draw: (c) => {
      const p = { ...c.P[1], old: 0, two: 1 },
        b = { ...p, spec: { ...p.spec, l: 'sarong', d: c.A[0], q: 'print', n: 'L' } };
      return (
        who({ ...c, P: [p, p] }, 0, 250, { n: 'a', full: 1, k: 1.12 }) +
        pt('b', 0, 0, who({ ...c, P: [b, b] }, 0, 250, { n: 'b2', full: 1, k: 1.12 }), 0, 1, 0) +
        pt(
          'cloth',
          330,
          200,
          P('M-52 -26H52V18H-52Z', c.A[0], 2) +
            N(8, (i) => O(-42 + i * 12, -4 + (i % 2) * 8, 4, GOLD, 1)) +
            P('M-52 18H52V30H-52Z', mix(c.A[0], '#2a1a12', 0.2), 1.7),
        )
      );
    },
    move(g, p) {
      const a = span(p, 0.15, 0.5),
        b = span(p, 0.5, 0.62);
      g('cloth', { x: lerp(190, -80, a), y: lerp(0, 6, a), w: 1 - 0.45 * b, h: 1 + 0.6 * b, o: 1 - b });
      g('b', { o: b });
    },
  },
  wash: {
    t: 5,
    near: 1,
    draw: (c) => {
      const [a, b] = basin(110);
      return (
        table(c) +
        `<g transform="translate(290 262)">${a}</g>` +
        line('st', 9, '#bfe0e6') +
        pt('l', 214, 196, mirror(paw(c, 'offer', 1)), 0, 1.2) +
        pt('r', 366, 196, paw(c, 'offer', 1), 0, 1.2) +
        `<g transform="translate(290 262)">${b}</g>` +
        drop('d1', 262, 220, '#bfe0e6') +
        drop('d2', 312, 224, '#bfe0e6') +
        pt('pot', 86, 84, heldPot(c, 1.6, 'kettle'))
      );
    },
    move(g, p, c) {
      const e = blip(p, 0.1, 0.8, 0.12);
      pour(g, 'pot', c, e, [290, 200, 158], { K: 1.6, kind: 'kettle', lift: 14, gap: 10 });
      const r = wob(p, 5) * 9 * e;
      g('l', { x: r, y: r * 0.3 });
      g('r', { x: -r, y: -r * 0.3 });
      for (const [n, s] of [
        ['d1', 0],
        ['d2', 0.5],
      ]) {
        const u = (p * 6 + s) % 1;
        g(n, { y: u * 34, o: e * (1 - u) });
      }
    },
  },
  seat: {
    t: 5,
    still: 0.8,
    bg: 'cafe',
    draw: (c) =>
      [66, 230, 376].map((x) => at(x - 42, 122, 1.2, Pieces.chair(c.A[1])[2])).join('') +
      pt('me', 230, TY, who(c, 1, 0, { n: 'guest', y: 0 })) +
      who(c, 0, 66, { n: 'host', arm: 26 }) +
      who(c, 2, 376, { n: 'b', flip: 1 }) +
      table(c) +
      [66, 230, 376]
        .map((x, i) =>
          pt(
            'c' + i,
            x + (i === 1 ? 0 : i ? -26 : 34),
            262,
            U(c, c.own, { saucer: /[bdg]/.test(c.own) }) + steam(0, -H[c.own] - 4, 1, 0.7),
            0,
            ONTABLE(c.own),
            i === 1 ? 0 : 1,
          ),
        )
        .join(''),
    move(g, p) {
      g('hostA', { r: -30 * blip(p, 0.08, 0.4, 0.1) + wob(p, 4) * 5 * blip(p, 0.1, 0.38) });
      const a = span(p, 0.2, 0.55),
        b = span(p, 0.55, 0.68);
      g('me', { x: lerp(226, 0, a), y: lerp(-26, 0, b) });
      g('c1', { y: -20 * (1 - span(p, 0.72, 0.86)), o: span(p, 0.72, 0.82) });
    },
  },
  queue: {
    t: 5,
    still: 0.56,
    bg: 'street',
    draw: (c) =>
      at(-34, 60, 0.72, CART(c)) +
      // the first one, served, who turns around and walks off behind the others
      who(c, 2, 200, { n: 'go', full: 1, k: 0.84, y: 285, bend: 1, rest: -8, thing: at(0, 0, 0.66, U(c, sm(c))) }) +
      [0, 1, 2].map((i) => who(c, i + 2, 200 + i * 62, { n: 'q' + i, full: 1, k: 0.84, y: 288, flip: 1 })).join('') +
      who(c, 1, 392, { n: 'me', full: 1, k: 0.92, y: 292, flip: 1 }) +
      bubble('ok', 398, 108, '*smile', -1),
    move(g, p) {
      const u = span(p, 0.54, 0.92),
        out = p > 0.5;
      g('me', { x: lerp(150, 0, span(p, 0, 0.4)) - 62 * span(p, 0.74, 0.9) });
      g('go', { x: 330 * u, y: -3 * Math.abs(Math.sin(u * 15)), o: out ? 1 : 0 });
      g('q0', { o: out ? 0 : 1 });
      g('q1', { x: -62 * span(p, 0.62, 0.78) });
      g('q2', { x: -62 * span(p, 0.68, 0.84) });
      say(g, 'ok', p, 0.42, 0.66);
    },
  },

  // ---- ordering
  order: {
    t: 5,
    still: 0.4,
    bg: 'cafe',
    draw: (c, o) =>
      PAIR(c, { bar: 1, a0: 46, ...(o.palm ? { a1: 30, f1: 'flat!' } : { a1: 9, f1: 'flat' }) }) +
      pt(
        'cup',
        174,
        216,
        U(c, c.own, { saucer: /[bdg]/.test(c.own) }) + steam(0, -H[c.own] - 4, 2, 0.7),
        0,
        ONTABLE(c.own),
        0,
      ) +
      (o.hw ? bubble('h0', 176, 96, o.hw, 1) : '') +
      bubble('gs', 352, 76, o.palm ? '*cup' : o.w || c.say.order || '*cup', -1) +
      (o.w2 ? bubble('g2', 352, 76, o.w2, -1) : '') +
      bubble('hs', 176, 96, '*yes', 1, '#3f7a4a'),
    move(g, p, c, o) {
      if (o.hw) {
        say(g, 'h0', p, 0.02, 0.26);
        say(g, 'gs', p, 0.28, 0.54);
      } else if (o.w2) {
        say(g, 'gs', p, 0.04, 0.28);
        say(g, 'g2', p, 0.3, 0.54);
      } else say(g, 'gs', p, 0.08, 0.52);
      if (o.palm) {
        const w = blip(p, 0.1, 0.5, 0.06);
        g('guestA', { r: -58 * w + 16 * wob(p, 6) * w });
      }
      g('host', { r: wob(p, 3) * 2.5 * blip(p, 0.4, 0.6) });
      say(g, 'hs', p, 0.56, 0.74);
      const a = span(p, 0.66, 0.74),
        b = span(p, 0.74, 0.95);
      g('hostA', { r: -22 * a });
      g('cup', { x: 86 * b, o: a });
    },
  },
  sweet: {
    t: 5,
    still: 0.85,
    near: 1,
    bg: 'cafe',
    draw: (c, o) =>
      table(c) +
      [0, 1, 2, 3]
        .map((i) =>
          pt(
            'c' + i,
            84 + i * 104,
            258,
            U(c, sm(c), { saucer: 1 }) +
              at(
                0,
                -H[sm(c)] - 24,
                1,
                i
                  ? N(
                      i,
                      (j) =>
                        P(`M${(j - (i - 1) / 2) * 20 - 8} 0V-15H${(j - (i - 1) / 2) * 20 + 8}V0Z`, '#fffdf5', 1.5) +
                        F(`M${(j - (i - 1) / 2) * 20 + 3} 0V-15h5V0Z`, INK, 0.1),
                    )
                  : L('M-11 -7H11', 4, 0.8, '#a5382b'),
              ),
            0,
            1.25,
          ),
        )
        .join('') +
      pt('ring', 84, 258, `<ellipse cx="0" cy="2" rx="60" ry="15" fill="none" stroke="#d3a04a" stroke-width="6"/>`) +
      bubble('gs', 300, 108, o.w || (o.n === 0 && c.say.nosugar) || '*yes', 1),
    move(g, p, c, o) {
      const n = o.n ?? 1,
        L1 = [0, 1, 2, 3, n],
        u = clamp(p / 0.62) * (L1.length - 1),
        i = Math.min(L1.length - 2, Math.floor(u)),
        f = smooth(0.35, 1, u - i),
        x = lerp(L1[i], L1[i + 1], f);
      g('ring', { x: x * 104 });
      [0, 1, 2, 3].forEach((k) => {
        const on = 1 - clamp(Math.abs(x - k));
        g('c' + k, { y: -16 * on, s: 1 + 0.08 * on, o: 0.45 + 0.55 * on });
      });
      say(g, 'gs', p, 0.66, 1.1);
    },
  },
  sizes: {
    t: 5,
    still: 0.8,
    near: 1,
    bg: 'cafe',
    draw: (c) => {
      const k = /[mgpe]/.test(c.own) ? c.own : 'd';
      return (
        table(c) +
        [
          [92, 1],
          [224, 1.45],
          [372, 1.95],
        ]
          .map(([x, K], i) => pt('c' + i, x, 262, U(c, k, { saucer: k === 'd' }) + steam(0, -H[k] - 5, 1, 0.8), 0, K))
          .join('') +
        pt('ring', 92, 262, '<ellipse cx="0" cy="3" rx="50" ry="14" fill="none" stroke="#d3a04a" stroke-width="6"/>') +
        [92, 224, 372]
          .map((x, i) => at(x, 288, 1, P('M-17 -11H17V11H-17Z', WHITE, 1.5) + words(0, 6, 'SML'[i], 16)))
          .join('') +
        bubble('ok', 252, 116, '*yes', 1, '#3f7a4a')
      );
    },
    move(g, p) {
      const X = [0, 132, 280],
        T = [1, 2, 0, 1],
        u = clamp(p / 0.66) * 3,
        i = Math.min(2, Math.floor(u)),
        f = smooth(0.3, 1, u - i),
        x = lerp(T[i], T[i + 1], f),
        px = x < 1 ? lerp(X[0], X[1], x) : lerp(X[1], X[2], x - 1);
      g('ring', { x: px, s: 1 + 0.42 * x });
      [0, 1, 2].forEach((k) => {
        const on = 1 - clamp(Math.abs(x - k));
        g('c' + k, { y: -12 * on, o: 0.55 + 0.45 * on });
      });
      say(g, 'ok', p, 0.7, 1.1);
    },
  },
  counter: {
    t: 5,
    still: 0.5,
    bg: 'cafe',
    draw: (c) =>
      who(c, 0, 130, { n: 'host', arm: 24 }) +
      at(238, 214, 0.78, ON.espresso(c.A[0], 2005)[1]) +
      bar(c) +
      pt('cup', 158, 220, U(c, sm(c), { saucer: 1 }) + steam(0, -H[sm(c)] - 4, 1, 0.7), 0, ONTABLE(sm(c))) +
      who(c, 1, 392, { n: 'guest', flip: 1, k: 1.56, y: 272, bend: 1, rest: -8, thing: at(0, 0, 0.66, U(c, sm(c))) }) +
      pt('coin', 300, 224, coin(0, 0, 11) + coin(9, -4, 10), 0, 1, 0),
    move(g, p) {
      const a = span(p, 0.05, 0.26),
        b = span(p, 0.37, 0.5),
        d = span(p, 0.62, 0.74);
      g('hostA', { r: -10 * a });
      g('cup', { x: 140 * a, o: 1 - span(p, 0.35, 0.37) + span(p, 0.74, 0.76) });
      lift(g, 'guest', b * (1 - d), { o: span(p, 0.35, 0.37) - span(p, 0.74, 0.76) });
      g('coin', { y: -26 * (1 - span(p, 0.84, 0.94)), o: span(p, 0.84, 0.88) });
    },
  },
  togo: {
    t: 5,
    still: 0.6,
    near: 1,
    bg: 'street',
    draw: (c, o) =>
      o.bag
        ? table(c) +
          at(212, 262, 1.5, U(c, 'g', { fill: 0 })) +
          pt(
            'bag',
            212,
            254,
            F('M-34 -84L-40 -8Q0 10 40 -8L34 -84Z', '#e4efea', 0.7) +
              F('M-38 -56L-40 -8Q0 10 40 -8L38 -56Z', '#6b3a20', 0.92) +
              N(5, (i) => P(`M${-24 + i * 11} ${-34 - (i % 2) * 14}l12 3 -3 12 -12 -3z`, '#eaf4f4', 1)) +
              P('M-34 -84L-40 -8Q0 10 40 -8L34 -84Z', 'none', 1.9) +
              L('M-30 -84Q0 -96 30 -84', 7, 1, c.A[0]) +
              L('M10 -30L22 -128', 7, 1) +
              L('M10 -30L22 -128', 4, 1, '#fbf1d8'),
          ) +
          pt('gb', 216, 168, paw(c, 'tip', 1), 0, 1.4)
        : table(c) +
          pt(
            'cup',
            226,
            262,
            U(c, 'p', { band: c.A[0] }) +
              (o.name ? `<g transform="translate(0 -36)">${icon('heart', '#fffaf0', 0.9)}</g>` : ''),
            0,
            1.7,
          ) +
          pt(
            'lid',
            226,
            126,
            P('M-30 0Q0 9 30 0L26 -10Q0 -3 -26 -10Z', '#5d3820', 1.8) +
              P('M-24 -9Q0 -2 24 -9L22 -14Q0 -8 -22 -14Z', '#6f472a', 1.5),
            0,
            1.7,
          ) +
          pt('gf', 226, 262, fit(c, 'p').join(''), 0, 1.7),
    move(g, p, c, o) {
      const b = span(p, 0.4, 0.62),
        d = span(p, 0.7, 1),
        X = 250 * d,
        Y = -36 * Math.sin(d * 2.6);
      if (o.bag) {
        g('gb', { x: lerp(300, 0, b) + X, y: Y - 34 });
        g('bag', { x: X, y: Y - 26 * span(p, 0.62, 0.72), r: wob(p, 3) * 5 * d });
        return;
      }
      g('lid', { y: lerp(-74, 0, span(p, 0.08, 0.32)), x: X });
      g('lid', { x: X, y: lerp(-74, 0, span(p, 0.08, 0.32)) + Y });
      g('cup', { x: X, y: Y });
      g('gf', { x: lerp(330, 0, b) + X, y: lerp(60, 0, b) + Y });
    },
  },
  owncup: {
    t: 5,
    near: 1,
    bg: 'cafe',
    draw: (c, o) =>
      table(c) +
      at(392, 262, 1.15, U(c, 'p', { band: '#c9b08a' })) +
      mark('no', 392, 210, 'no') +
      line('st', 6, COFFEE) +
      pt(
        'cup',
        268,
        264,
        P('M-27 0V-86Q-27 -100 -18 -104H18Q27 -100 27 -86V0Q0 9 -27 0Z', c.A[1], 2) +
          F('M-20 -4V-84H-13V-3Z', '#ffffff', 0.35) +
          O(0, -104, 18, '#4a2412', 1.8, 5) +
          `<g transform="translate(4 -52)">${icon('heart', '#fbf1d8', 1)}</g>`,
        0,
        1.25,
      ) +
      pt('cap', 268, 118, P('M-20 8Q0 14 20 8V-10Q0 -4 -20 -10Z', '#3a3634', 1.9), 0, 1.25) +
      pt('pot', 60, 116, heldPot(c, 1.7)) +
      mark('yes', 330, 150, 'yes'),
    move(g, p, c) {
      g('no', { s: span(p, 0.05, 0.15), o: span(p, 0.05, 0.12) });
      const e = blip(p, 0.16, 0.66, 0.12);
      pour(g, 'pot', c, e, [268, 140, 134], { lift: 20, gap: 8 });
      const b = span(p, 0.7, 0.82);
      g('cap', { x: 60 * (1 - b), y: -70 * (1 - b) + 12, r: 30 * (1 - b), o: span(p, 0.66, 0.72) });
      g('yes', { s: span(p, 0.84, 0.92), o: span(p, 0.84, 0.9) });
    },
  },
  buy: {
    t: 5,
    near: 1,
    bg: 'cafe',
    draw: (c) =>
      table(c) +
      `<g transform="translate(196 264)">${P('M-58 0H58L48 -14H-48Z', '#5b5450', 1.9) + O(0, -20, 60, '#cfd4d2', 1.9, 10)}</g>` +
      pt('bag', 196, 246, bag(c, 84, 96), 0, 1.05) +
      crumbs(9, 196, 140) +
      pt(
        'sc',
        262,
        122,
        paw(
          c,
          'grip',
          1,
          at(
            -6,
            0,
            1,
            P('M24 -6H-30V6H24Z', WOOD, 1.7) +
              heap(-56, -16, 30, 15, '#6b3a1c', 1.5) +
              P('M-28 -18H-84Q-98 6 -76 22H-28Z', '#cfd4d2', 1.9),
          ),
        ),
        0,
        1.25,
      ) +
      pt('nd', 196, 262, L('M0 0V-11', 3, 1, '#a5382b')),
    move(g, p) {
      const e = blip(p, 0.16, 0.7, 0.14);
      g('sc', { x: lerp(200, 0, span(p, 0, 0.16)) + 160 * span(p, 0.84, 1) + 34 * e, y: -48 * e, r: -38 * e });
      for (let i = 0; i < 9; i++) {
        const u = (p * 7 + i / 9) % 1;
        g('b' + i, { x: -4 + (i % 4) * 5 - u * 2, y: -16 + u * 24, r: u * 200, o: e * (u < 0.9 ? 1 : 0) });
      }
      g('nd', { r: -50 + 100 * span(p, 0.2, 0.72) });
      g('bag', { h: 1 + 0.05 * span(p, 0.2, 0.7), s: 1 + 0.03 * wob(p, 6) * e });
    },
  },
  cash: {
    t: 4.5,
    near: 1,
    bg: 'cafe',
    draw: (c) =>
      table(c) +
      pt('host', 172, 208, paw(c, 'palm', 0), 0, 1.5) +
      pt(
        'note',
        292,
        160,
        `<g transform="rotate(-8)">${P('M-62 -28H48V26H-62Z', mix(c.A[1], '#f3e3bf', 0.55), 2) + (Signs.hasBorder(c.iso) ? `<g transform="translate(-58 -24)">${Signs.strip(c.iso, 102, 12)}</g>` : '') + O(-8, 4, 14, '#fbf1d8', 1.5) + `<g transform="translate(-8 4)">${icon('bean', '#6b3a1c', 0.62)}</g>` + L('M-52 18H-28M16 18H40', 2.4, 0.5)}</g>`,
      ) +
      pt('guest', 334, 154, paw(c, 'tip', 1), 0, 1.4) +
      [0, 1, 2].map((i) => pt('co' + i, 156 + i * 17, 204, coin(0, 0, 13), 0, 1, 0)).join(''),
    move(g, p) {
      const a = span(p, 0, 0.24),
        b = span(p, 0.3, 0.56),
        d = span(p, 0.6, 0.74);
      g('host', { x: lerp(-240, 0, span(p, 0.08, 0.3)) });
      const X = lerp(300, 0, a) - 112 * b,
        Y = 34 * b;
      g('note', { x: X, y: Y });
      g('guest', { x: X + 190 * d, y: Y + 30 * d });
      [0, 1, 2].forEach((i) =>
        g('co' + i, {
          y: -46 * (1 - span(p, 0.72 + i * 0.06, 0.84 + i * 0.06)),
          o: span(p, 0.72 + i * 0.06, 0.76 + i * 0.06),
        }),
      );
    },
  },
  card: {
    t: 4.5,
    near: 1,
    bg: 'cafe',
    draw: (c, o) =>
      table(c) +
      (o.qr
        ? `<g transform="translate(150 262)">${
            P('M-52 0L-40 -126H40L52 0Z', '#fbf6ea', 2) +
            N(49, (i) => {
              const x = i % 7,
                y = Math.floor(i / 7),
                k =
                  (x < 3 && y < 3) || (x > 3 && y < 3) || (x < 3 && y > 3)
                    ? x % 4 === 1 && y % 4 === 1
                      ? 1
                      : x % 4 === 3 || y % 4 === 3
                        ? 0
                        : 1
                    : (i * 7) % 5 < 2;
              return k ? F(`M${-31 + x * 9} ${-112 + y * 9}h8v8h-8z`, INK) : '';
            }) +
            words(0, -20, 'QR', 17)
          }</g>`
        : `<g transform="translate(150 262)">${P('M-46 0L-36 -104Q0 -114 36 -104L46 0Q0 10 -46 0Z', '#4a4f55', 2) + P('M-26 -92H26V-58H-26Z', '#bfe0d8', 1.5) + N(9, (i) => P(`M${-24 + (i % 3) * 18} ${-46 + Math.floor(i / 3) * 13}h12v8h-12z`, '#d9d5c8', 0.9))}</g>`) +
      [0, 1, 2]
        .map((i) =>
          pt(
            'w' + i,
            196,
            150,
            L(`M${8 + i * 11} ${-12 - i * 7}Q${20 + i * 14} 0 ${8 + i * 11} ${12 + i * 7}`, 4, 1, '#3f7a4a'),
            0,
            1,
            0,
          ),
        )
        .join('') +
      pt(
        'guest',
        300,
        176,
        o.phone || o.qr
          ? paw(
              c,
              'glass',
              1,
              P('M-29 -54Q-29 -58 -25 -58H22Q26 -58 26 -54V36Q26 40 22 40H-25Q-29 40 -29 36Z', '#23262b', 2) +
                F('M-24 -50H21V32H-24Z', '#8fb8c4') +
                F('M-24 -50H4L-24 6Z', '#ffffff', 0.18) +
                `<g transform="translate(-3 -16)">${icon('cup', '#23262b', 0.8)}</g>`,
            )
          : at(
              34,
              0,
              1,
              paw(
                c,
                'tip',
                1,
                at(
                  -34,
                  4,
                  1,
                  P('M-44 -26H40V24H-44Z', c.A[1], 1.9) +
                    F('M-44 -16H40V-6H-44Z', INK, 0.8) +
                    P('M-36 2H-20V14H-36Z', GOLD, 1.2),
                ),
              ),
            ),
        0,
        1.35,
      ) +
      mark('yes', 150, 118, 'yes'),
    move(g, p, c, o) {
      const a = span(p, 0.05, 0.36),
        d = span(p, 0.8, 1);
      g('guest', { x: lerp(260, o.qr ? -14 : -44, a) + 200 * d, y: lerp(40, 0, a) });
      [0, 1, 2].forEach((i) => g('w' + i, { o: Math.max(0, Math.sin(clamp((p - 0.38 - i * 0.05) / 0.3) * Math.PI)) }));
      g('yes', { s: span(p, 0.62, 0.72), o: span(p, 0.62, 0.68) });
    },
  },

  // ---- waiting and watching
  brew: {
    t: 6,
    still: 0.55,
    near: 1,
    draw: (c, o) =>
      table(c) +
      (kindOf(c, o) === 'press' ? '' : pt('fl', 142, 276, flame(0, 0, 0.92))) +
      (o.sand
        ? P('M34 238H250L238 268H46Z', '#b5622a', 2.2) +
          O(142, 238, 108, '#c9793a', 2.2, 15) +
          O(142, 239, 99, '#e6c88e', 1.2, 11.5) +
          N(26, (i) => `<circle cx="${54 + ((i * 53) % 176)}" cy="${232 + ((i * 31) % 13)}" r="1.3" fill="#a8844a"/>`)
        : '') +
      steam(150, 120, 3, 1.2) +
      line('st', 5, o.cone || o.glass ? '#dfeef0' : COFFEE) +
      line('s2', 3, COFFEE) +
      (o.glass
        ? pt('cup', 352, 264, cup('g', '', { cut: 1, fill: 0.1 }), 0, 1.35)
        : pt('cup', 352, 262, U(c, sm(c), { saucer: 1, cut: 1, fill: 0 }), 0, 1.5)) +
      (o.cone
        ? at(
            352,
            262 - H[sm(c)] * 1.5,
            1.35,
            P('M-32 -40H32L9 -6H-9Z', '#fbf6ea', 1.8) +
              F('M-27 -37H27L17 -23H-17Z', '#6b3a1c') +
              L('M-18 -38L-6 -8M0 -38V-8M18 -38L6 -8', 1, 0.4) +
              P('M-22 -6H22V0H-22Z', '#fbf6ea', 1.7) +
              L('M31 -36Q46 -34 36 -20Q30 -14 20 -20', 4, 1),
          )
        : '') +
      pt('pot', POUR0(kindOf(c, o))[0], POUR0(kindOf(c, o))[1], heldPot(c, 1.7, kindOf(c, o))),
    move(g, p, c, o) {
      const K = kindOf(c, o),
        b = span(p, 0.55, 0.72),
        e = b * (1 - span(p, 0.9, 0.98)),
        j = K === 'press' ? 0 : blip(p, 0.1, 0.55) * wob(p, 11) * 1.2,
        R = 262 - H[sm(c)] * 1.5;
      g('fl', { h: 1 + 0.14 * wob(p, 6), s: 1 - 0.35 * b });
      g('plg', { y: 26 * span(p, 0.08, 0.52) });
      pour(g, 'pot', c, e, o.glass ? [352, 214, 164] : o.cone ? [352, R - 42, R - 54] : rim(c, sm(c), 352, 262, 1.5), {
        y: j,
        kind: K,
      });
      g.stream('s2', o.cone && p > 0.76 && p < 0.97 ? [352, R, 352, R + 42] : null);
      g.level('cup', o.glass ? 0.1 + 0.78 * span(p, 0.72, 0.93) : 0.84 * span(p, 0.72, 0.93));
    },
  },
  roast: {
    t: 5,
    near: 1,
    draw: (c, o) =>
      table(c) +
      flame(214, 282, 1) +
      steam(214, 176, 3, 1.3) +
      pt(
        'pan',
        214,
        226,
        P('M-92 -10Q0 -34 92 -10Q70 22 0 22T-92 -10Z', '#3a3634', 2.2) +
          F('M-80 -9Q0 -28 80 -9Q0 8 -80 -9Z', '#55504a') +
          pt(
            'bn',
            0,
            0,
            P(BED, '#6b3a1c', 1.5) +
              grit(0, -9, 62, 8, 60, '#3a1d0d', 2.6, 0.6) +
              grit(4, -10, 58, 7, 24, '#a8703a', 2, 0.7),
          ) +
          pt(
            'gr',
            0,
            0,
            P(BED, '#a9b178', 1.5) +
              grit(0, -9, 62, 8, 60, '#6f7a48', 2.6, 0.7) +
              grit(4, -10, 58, 7, 24, '#d3d8a6', 2, 0.8),
          ) +
          (o.butter
            ? pt(
                'bu',
                -8,
                -14,
                P('M-20 -12L6 -17L20 -8V4L-6 9L-20 -1Z', '#f3d777', 1.7) + L('M-20 -12L-6 -3L20 -8M-6 -3V9', 1.5, 0.8),
              )
            : '') +
          P('M88 -8L176 -34L180 -22L92 6Z', WOOD, 1.9) +
          at(134, -19, 1.2, paw(c, 'grip', 1), -14),
      ),
    move(g, p, c, o) {
      if (o.butter) g('bu', { s: lerp(1, 0.12, span(p, 0.06, 0.62)), o: 1 - span(p, 0.58, 0.64) });
      const w = wob(p, 6) * blip(p, 0.05, 0.95);
      g('pan', { x: w * 12, r: w * 2 });
      g('bn', { x: -w * 8 });
      g('gr', { x: -w * 8, o: 1 - span(p, 0.15, 0.75) });
    },
  },
  smoke: {
    t: 5,
    still: 0.5,
    draw: (c, o) =>
      who(c, 0, 128, {
        n: 'host',
        arm: 22,
        thing: o.burner
          ? P('M-14 0H14L9 -9H-9Z', GOLD, 1.5) +
            P('M-13 -9Q-16 -26 0 -27T13 -9Z', GOLD, 1.5) +
            O(0, -27, 5, '#e2703a', 1, 2)
          : P('M-30 -4Q0 -12 30 -4Q20 8 0 8T-30 -4Z', '#3a3634', 1.7) + heap(0, -5, 22, 7, '#6b3a1c', 1.2, 10),
      }) +
      table(c) +
      N(7, (i) =>
        pt(
          's' + i,
          SMOKE[0][0],
          SMOKE[0][1],
          `<path d="M-3 16C-15 6 11 -4 -1 -16C-8 -24 6 -30 2 -38" fill="none" stroke="#fffaf0" stroke-width="${8 - (i % 3)}" stroke-linecap="round" opacity=".85"/>`,
          0,
          1,
          0,
        ),
      ) +
      who(c, 1, 384, { n: 'guest', flip: 1, k: 1.56, y: 272, arm: 30, hand: 'flat!' }) +
      bubble('ok', 350, 100, '*heart', -1),
    move(g, p) {
      const w = blip(p, 0.28, 0.82, 0.1);
      g('hostA', { r: -10 * span(p, 0, 0.2) });
      g('guestA', { r: -44 * w + wob(p, 7) * 17 * w });
      const k = span(p, 0.25, 0.5),
        [A, B, C] = SMOKE.map(([x, y, x2 = x, y2 = y]) => [lerp(x, x2, k), lerp(y, y2, k)]);
      for (let i = 0; i < 7; i++) {
        const u = (p * 2.4 + i / 7) % 1,
          v = 1 - u,
          on = (n) => v * v * A[n] + 2 * v * u * B[n] + u * u * C[n] - A[n],
          to = (n) => v * (B[n] - A[n]) + u * (C[n] - B[n]);
        g('s' + i, {
          x: on(0),
          y: on(1),
          r: Math.atan2(to(0), -to(1)) * 57.3,
          s: 0.4 + 0.34 * Math.sin(u * Math.PI),
          o: 0.9 * Math.min(1, u * 9, v * 3),
        });
      }
      say(g, 'ok', p, 0.8, 1.1);
    },
  },
  wait: {
    t: 6,
    still: 0.5,
    near: 1,
    draw: (c, o) =>
      c.rite === 'phin'
        ? table(c) +
          clock('k', 396, 96, 38) +
          at(214, 264, 1.7, U(c, 'g', {})) +
          '' +
          line('st', 3, COFFEE) +
          pt('cup', 214, 264, cup('g', '', { cut: 1, fill: 0 }), 0, 1.7) +
          at(
            214,
            136,
            1.5,
            P('M-34 0H34V6H-34Z', '#cfd4d2', 1.7) +
              P('M-20 0V-32H20V0Z', '#dfe3df', 1.7) +
              P('M-23 -32H23V-38H-23Z', '#cfd4d2', 1.6) +
              O(0, -41, 4, '#8a8d8c', 1.2),
          )
        : table(c) +
          clock('k', 396, 96, 38) +
          line('st', 4.5, COFFEE) +
          pt('cup', 304, 264, cup(sm(c), c.ware, { cut: 1, fill: 0, saucer: 1 }), 0, 1.6) +
          pt('pot', 66, 122, heldPot(c, 1.7)),
    move(g, p, c) {
      g('kh', { r: 30 + 34 * p });
      g('km', { r: 360 * p });
      if (c.rite === 'phin') {
        const u = (p * 12) % 1;
        g.stream('st', p > 0.06 && p < 0.9 && u < 0.5 ? [214, 144 + u * 60, 214, 158 + u * 90] : null);
        g.level('cup', 0.5 * span(p, 0.06, 0.95));
        return;
      }
      const e = blip(p, 0.4, 0.86, 0.1);
      pour(g, 'pot', c, e, rim(c, sm(c), 304, 264, 1.6));
      g.level('cup', 0.8 * span(p, 0.48, 0.8));
    },
  },
  first: {
    t: 5,
    still: 0.4,
    draw: (c) =>
      PAIR(c, { b0: 1, b1: 1, t0: at(0, 0, 0.6, U(c, sm(c))), t1: at(0, 0, 0.6, U(c, sm(c))) }) +
      tag('n1', 146, 43, '1') +
      tag('n2', 372, 52, '2'),
    move(g, p) {
      const a = blip(p, 0.1, 0.46, 0.1),
        b = blip(p, 0.55, 0.94, 0.1);
      lift(g, 'host', a);
      lift(g, 'guest', b);
      g('n1', { s: span(p, 0.1, 0.18), o: span(p, 0.1, 0.16) });
      g('n2', { s: span(p, 0.55, 0.63), o: span(p, 0.55, 0.61) });
    },
  },

  // ---- being served
  accept: { t: 4.5, still: 0.6, near: 1, draw: (c) => GIVE.draw(c), move: (g, p) => GIVE.move(g, p) },
  right: {
    t: 5.5,
    still: 0.56,
    near: 1,
    draw: (c) =>
      GIVE.draw(
        c,
        sm(c),
        pt('left', 372, 282, paw(c, 'refuse', 1), 0, 1.3) + mark('no', 300, 236, 'no') + mark('yes', 300, 92, 'yes'),
      ),
    move(g, p, c) {
      const l = span(p, 0.06, 0.2) * (1 - span(p, 0.32, 0.42));
      g('left', { y: lerp(130, -40, l), o: 1 - 0.4 * span(p, 0.24, 0.34) });
      g('no', { s: blip(p, 0.2, 0.4), o: blip(p, 0.2, 0.4) });
      GIVE.move(g, clamp((p - 0.16) / 0.84));
      g('yes', { s: span(p, 0.62, 0.7), o: span(p, 0.62, 0.68) });
    },
  },
  both: {
    t: 5,
    still: 0.7,
    near: 1,
    draw: (c) => {
      const k = sm(c),
        R = fit(c, k),
        l = fit(c, k === 'd' ? 'b' : k).map((s) => s && mirror(s));
      return (
        table(c) +
        pt('lb', 240, 246, l[0], 0, 1.5) +
        pt('rb', 240, 246, R[0], 0, 1.5) +
        pt('cup', 240, 246, U(c, k) + steam(0, -H[k] - 6, 2, 0.7), 0, 1.5) +
        pt('rf', 240, 246, R[1], 0, 1.5) +
        pt('lf', 240, 246, l[1], 0, 1.5) +
        mark('yes', 240, 70, 'yes')
      );
    },
    move(g, p) {
      const a = span(p, 0.08, 0.4),
        b = span(p, 0.46, 0.8),
        y = -52 * b + 8 * wob(clamp((p - 0.8) / 0.2), 0.5);
      for (const n of ['lb', 'lf']) g(n, { x: lerp(-300, 0, a), y });
      for (const n of ['rb', 'rf']) g(n, { x: lerp(300, 0, a), y });
      g('cup', { y });
      g('yes', { s: span(p, 0.82, 0.9), o: span(p, 0.82, 0.88) });
    },
  },
  third: {
    t: 5,
    still: 0.8,
    near: 1,
    draw: (c, o) => {
      const f = o.f || 0.33,
        k = sm(c),
        y = 262 - (H[k] - 5 - (H[k] - 12) * (1 - f)) * 2.3;
      return (
        FILL(c, k, 318, 262, 2.3) +
        `<path d="M232 ${q(y)}H404" stroke="#a5382b" stroke-width="3" stroke-dasharray="8 7"/>` +
        words(428, y + 7, f > 0.4 ? '½' : f < 0.3 ? '¼' : '⅓', 26, '#a5382b') +
        mark('yes', 424, 110, 'yes')
      );
    },
    move(g, p, c, o) {
      const f = o.f || 0.33;
      pour(g, 'pot', c, blip(p, 0.06, 0.68, 0.16), rim(c, sm(c), 318, 262, 2.3));
      g.level('cup', f * span(p, 0.24, 0.56));
      g('yes', { s: span(p, 0.76, 0.86), o: span(p, 0.76, 0.83) });
    },
  },
  full: {
    t: 5,
    still: 0.85,
    near: 1,
    draw: (c) =>
      FILL(c, sm(c), 318, 262, 2.2, { saucer: 1 }) +
      pt('dome', 318, 262 - H[sm(c)] * 2.2, O(0, 0, 48, '#6b3a20', 0, 13), 0, 1, 0) +
      drop('d1', 268, 184, COFFEE, 1.3) +
      drop('d2', 370, 188, COFFEE, 1.3),
    move(g, p, c) {
      pour(g, 'pot', c, blip(p, 0.06, 0.74, 0.15), rim(c, sm(c), 318, 262, 2.2));
      g.level('cup', span(p, 0.2, 0.62));
      g('dome', { y: 2 - 4 * span(p, 0.6, 0.7), o: span(p, 0.58, 0.64) });
      for (const [n, a] of [
        ['d1', 0.7],
        ['d2', 0.8],
      ]) {
        const u = clamp((p - a) / 0.2);
        g(n, { y: u * 72, o: u > 0 && u < 0.95 ? 1 : 0 });
      }
    },
  },
  water: {
    t: 5.5,
    still: 0.35,
    near: 1,
    draw: (c, o) => {
      const k = sm(c),
        [a, b] = fit(c, 'g');
      return (
        table(c) +
        pt('cup', 150, 262, U(c, k, { saucer: 1 }) + steam(0, -H[k] - 6, 2, 0.7), 0, 1.6) +
        pt('gb', 306, 262, a, 0, 1.4) +
        pt('gl', 306, 262, cup('g', '', { drink: '#cfe6ea', crema: '#e6f3f4', fill: 0.8 }), 0, 1.4) +
        pt('gf', 306, 262, b, 0, 1.4) +
        tag('n1', o.after ? 150 : 306, 128, '1') +
        tag('n2', o.after ? 306 : 150, 128, '2')
      );
    },
    move(g, p, c, o) {
      const s = o.after ? 0.4 : 0,
        a = span(p, 0.06 + s, 0.22 + s),
        e = blip(p, 0.26 + s, 0.6 + s, 0.1),
        X = lerp(320, 0, a) + 300 * span(p, 0.66 + s, 0.84 + s);
      for (const n of ['gb', 'gf']) g(n, { x: X, y: -52 * e, r: -16 * e });
      g('gl', { y: -52 * e, r: -16 * e });
      g.level('gl', lerp(0.8, 0.3, span(p, 0.34 + s, 0.54 + s)));
      const k = o.after ? blip(p, 0.06, 0.4) : span(p, 0.8, 0.9);
      g('cup', { y: -14 * k, s: 1 + 0.06 * k });
      g('n1', { s: span(p, 0.04, 0.12), o: span(p, 0.04, 0.1) });
      g('n2', {
        s: span(p, o.after ? 0.44 : 0.76, o.after ? 0.52 : 0.84),
        o: span(p, o.after ? 0.44 : 0.76, o.after ? 0.5 : 0.82),
      });
    },
  },
  bite: {
    t: 5,
    still: 0.6,
    near: 1,
    draw: (c, o) => {
      const k = o.k || 'date';
      return (
        table(c) +
        at(150, 262, 1.6, plate(48)) +
        at(150, 258, 1.7, bite(k)) +
        at(330, 264, 1.5, U(c, sm(c), { saucer: 1 }) + steam(0, -H[sm(c)] - 6, 2, 0.7)) +
        pt('it', 162, 236, k === 'date' ? at(9, -4, 1.15, bite('one')) : at(0, 6, 0.8, bite(k)), 0, 1.15, 0) +
        pt('hd', 168, 236, paw(c, 'pinch', 1), 0, 1.4)
      );
    },
    move(g, p) {
      const a = span(p, 0.05, 0.34),
        b = span(p, 0.42, 0.78),
        X = lerp(300, 0, a) + 126 * b,
        Y = lerp(-60, 0, a) - 128 * b;
      g('hd', { x: X, y: Y });
      g('it', { x: X, y: Y, o: span(p, 0.36, 0.4) });
    },
  },
  cake: {
    t: 5.5,
    still: 0.55,
    near: 1,
    draw: (c, o) => {
      const k = o.k || 'bun',
        u = big(c);
      return (
        table(c) +
        at(356, 264, 1.25, U(c, c.own, { saucer: /[bdg]/.test(c.own) }) + steam(0, -H[c.own] - 6, 2, 0.8)) +
        pt('pl', 172, 262, plate(54) + at(0, -3, 1.45, bite(k)), 0, 1.5) +
        pt('it', 200, 214, at(0, 8, 0.62, bite(k)), 0, 1.1, 0) +
        pt('hd', 204, 210, paw(c, 'pinch', 1), 0, 1.4)
      );
    },
    move(g, p) {
      g('pl', { x: lerp(-330, 0, span(p, 0, 0.3)) });
      const a = span(p, 0.3, 0.52),
        b = span(p, 0.58, 0.9),
        X = lerp(330, 0, a) + 60 * b,
        Y = lerp(-40, 0, a) - 104 * b;
      g('hd', { x: X, y: Y });
      g('it', { x: X, y: Y, o: span(p, 0.54, 0.57) });
    },
  },
  dip: {
    t: 5,
    still: 0.5,
    near: 1,
    draw: (c, o) => {
      const k = c.own === 'w' ? 'w' : 'm';
      return (
        table(c) +
        at(120, 264, 1.3, plate(46) + at(0, -3, 1.3, bite(o.k || 'bread'))) +
        pt(
          'it',
          290,
          116,
          at(
            0,
            26,
            1.25,
            o.k === 'chocbar'
              ? P('M-13 -34H13V34H-13Z', '#5a3220', 1.8) + L('M-13 -12H13M-13 10H13', 1.5, 0.6)
              : BITE[o.k] && o.k !== 'bread'
                ? at(0, 12, 0.9, bite(o.k), 62)
                : P('M-15 -36Q0 -46 15 -36L17 26Q0 38 -17 26Z', '#d9a45c', 1.8) +
                  F('M-9 -30L-10 22Q0 28 10 22L9 -30Z', '#f4dcaa'),
          ),
        ) +
        `<clipPath id="dp${c.iso}"><path d="M0 0H480V${264 - H[k] * 1.9 + 6}H0Z"/></clipPath>` +
        pt('cup', 290, 264, U(c, k, { drink: o.milk ? '#f3e8d2' : COFFEE }), 0, 1.9) +
        pt('fr', 290, 264, '', 0, 1) +
        pt('hd', 294, 100, paw(c, 'pinch', 1), 0, 1.4) +
        drop('d', 290, 158, COFFEE, 1.3)
      );
    },
    move(g, p, c, o) {
      if (o.k === 'chocbar') {
        const a = span(p, 0, 0.2),
          X = lerp(260, 0, a),
          Y = lerp(-70, 0, a) + 44 * span(p, 0.24, 0.42),
          z = span(p, 0.46, 0.6);
        g('it', { x: X, y: Y + 110 * span(p, 0.5, 0.86) });
        g('hd', { x: X + 260 * z, y: Y - 60 * z });
        return;
      }
      const k = c.own === 'w' ? 'w' : 'm',
        a = span(p, 0, 0.2),
        b = blip(p, 0.28, 0.66, 0.14),
        Y = lerp(-70, 0, a) + 44 * b - 40 * span(p, 0.78, 0.95),
        X = lerp(260, 0, a);
      g('hd', { x: X, y: Y });
      g('it', { x: X, y: Y });
      const u = clamp((p - 0.66) / 0.16);
      g('d', { y: -20 + u * 26, o: u > 0 && u < 1 ? 1 : 0 });
    },
  },
  elder: {
    t: 6,
    still: 0.7,
    draw: (c) =>
      who(c, 0, 62, { n: 'host', arm: 26, hold: 'none' }) +
      who(c, 2, 204, { n: 'e', old: 1, hat: 1 }) +
      who(c, 3, 316, { n: 'm' }) +
      who(c, 4, 424, { n: 'y', k: 1.18 }) +
      table(c) +
      [204, 316, 424]
        .map((x, i) =>
          pt('c' + i, x + 6, 260, U(c, sm(c), { saucer: 1 }) + steam(0, -H[sm(c)] - 4, 1, 0.7), 0, ONTABLE(sm(c)), 0),
        )
        .join('') +
      [204, 316, 424]
        .map((x, i) => tag('n' + i, x, 34 + (i === 2 ? 8 : 0), String(i + 1), i ? '#fffaf0' : '#f3cf6a'))
        .join(''),
    move(g, p) {
      g('hostA', { r: -14 * Math.max(...[0.06, 0.36, 0.66].map((a) => blip(p, a, a + 0.24, 0.08))) });
      [204, 316, 424].forEach((x, i) => {
        const a = 0.08 + i * 0.3,
          e = span(p, a, a + 0.2);
        g('c' + i, { x: lerp(150 - x, 0, e), y: -46 * Math.sin(e * Math.PI) - 26 * (1 - e), o: span(p, a, a + 0.04) });
        g('n' + i, { s: span(p, a + 0.18, a + 0.25), o: span(p, a + 0.18, a + 0.23) });
      });
    },
  },
  taarof: {
    t: 6,
    still: 0.85,
    draw: (c) =>
      PAIR(c, { a0: 40, a1: 44, t0: SERVED(c), k1: TAKE(c) }) +
      ['no', 'no', 'yes'].map((k, i) => mark('m' + i, 190 + i * 50, 40, k)).join(''),
    move(g, p) {
      const a = Math.max(blip(p, 0.04, 0.28, 0.09), blip(p, 0.34, 0.58, 0.09)),
        b = Math.max(blip(p, 0.12, 0.3, 0.06), blip(p, 0.42, 0.6, 0.06)),
        d = span(p, 0.62, 0.72),
        e = span(p, 0.7, 0.8),
        z = span(p, 0.85, 0.96),
        has = p > 0.82;
      g('hostA', { r: -18 * Math.max(a, d) * (1 - z) });
      g('hostAT', { o: has ? 0 : 1 });
      g('guestA', { r: -104 * b + wob(p, 14) * 8 * b - 58 * e + 40 * z, has });
      [0.16, 0.46, 0.8].forEach((t, i) => g('m' + i, { s: span(p, t, t + 0.08), o: span(p, t, t + 0.06) }));
    },
  },
  wedding: {
    t: 5.5,
    still: 0.7,
    draw: (c) => {
      const S = [c.P.find((p) => p.lady) || c.P[0], c.P.find((p) => !p.lady) || c.P[1]],
        cup1 = at(0, 0, 0.33, U(c, 'd', { saucer: 1 }) + steam(0, -46, 1, 0.7));
      return (
        PAIR(c, {
          set: S,
          a0: 36,
          a1: 44,
          t0: P('M-24 0H32L28 5H-20Z', GOLD, 1.2) + at(-10, 0, 1, cup1) + pt('mine', 17, 0, cup1),
          k1: TAKE(c, 'd'),
        }) +
        pt(
          'salt',
          262,
          142,
          P('M-9 18L-6 -10H6L9 18Z', '#eef4f2', 1.7) +
            P('M-6 -10H6L4 -18H-4Z', '#8a8d8c', 1.4) +
            N(3, (i) => O(-2 + i * 2, 12, 1.6, '#ffffff', 0.6)),
          180,
          0.8,
        ) +
        N(8, (i) => pt('g' + i, 258 + (i % 3) * 5, 160, O(0, 0, 1.9, '#ffffff', 0.8), 0, 1, 0)) +
        bubble('ht', 352, 76, '*heart', -1)
      );
    },
    move(g, p) {
      const e = blip(p, 0.1, 0.42),
        a = span(p, 0.5, 0.64),
        z = span(p, 0.74, 0.88),
        has = p > 0.7;
      g('salt', {
        r: wob(p, 12) * 16 * e,
        y: -60 * (1 - span(p, 0.02, 0.12)) - 90 * span(p, 0.44, 0.56),
        o: 1 - span(p, 0.5, 0.56),
      });
      for (let i = 0; i < 8; i++) {
        const u = (p * 9 + i / 8) % 1;
        g('g' + i, { y: u * 26, x: -u * 5, o: e * (1 - u) });
      }
      g('hostA', { r: -14 * a * (1 - z) });
      g('mine', { o: has ? 0 : 1 });
      g('guestA', { r: -56 * a + 38 * z, has });
      say(g, 'ht', p, 0.8, 1.1);
    },
  },
  mourn: {
    t: 6.5,
    still: 0.6,
    near: 1,
    draw: (c) =>
      table(c) +
      `<rect width="480" height="300" fill="#2f2a3a" opacity=".30"/>` +
      at(92, 262, 1.3, P('M-14 0H14L10 -8H-10Z', GOLD, 1.6) + P('M-7 -8V-52H7V-8Z', '#fbf3df', 1.6)) +
      pt('fl', 92, 194, F('M0 0C-9 -6 -7 -16 0 -26C7 -16 9 -6 0 0Z', '#f3b04a')) +
      at(236, 266, 1.5, P('M-74 -4H74L64 6H-64Z', '#b98b52', 1.9)) +
      pt('gb', 296, 258, fit(c, sm(c))[0], 0, 1.25) +
      [0, 1, 2].map((i) => pt('c' + i, 176 + i * 60, 258, U(c, sm(c), { saucer: 0 }), 0, 1.25)).join('') +
      pt('gf', 296, 258, fit(c, sm(c))[1], 0, 1.25),
    move(g, p) {
      g('fl', { w: 1 + 0.12 * wob(p, 7), h: 1 + 0.08 * wob(p, 11) });
      const a = span(p, 0.15, 0.5),
        b = span(p, 0.6, 0.95),
        X = lerp(290, 0, a) + 20 * b,
        Y = lerp(50, 0, a) - 60 * b;
      g('gb', { x: X, y: Y });
      g('gf', { x: X, y: Y });
      g('c2', { x: 20 * b, y: -60 * b });
    },
  },

  // ---- drinking
  sip: {
    t: 5.5,
    still: 0.25,
    draw: (c) =>
      who(c, 1, 226, { n: 'guest', k: 2.1, y: 312, bend: 1, rest: 6, thing: at(0, 0, 0.6, U(c, sm(c))) }) +
      table(c, { y: 262 }) +
      bubble('ok', 300, 96, '*smile', 1),
    move(g, p) {
      lift(g, 'guest', Math.max(blip(p, 0.06, 0.38, 0.1), blip(p, 0.46, 0.78, 0.1)));
      say(g, 'ok', p, 0.8, 1.1);
    },
  },
  stir: {
    t: 5,
    still: 0.5,
    near: 1,
    draw: (c, o) => {
      const k = o.glass || c.own === 'g' ? 'g' : big(c);
      return (
        table(c) +
        (k === 'g'
          ? pt(
              'ly',
              240,
              264,
              cup('g', '', { cut: 1, fill: 0.84, drink: '#5a2f1a' }) +
                F('M-19 -26L-16.5 -2Q0 3 16.5 -2L19 -26Q0 -20 -19 -26Z', '#f1dfbd'),
              0,
              2.1,
            ) + pt('mx', 240, 264, cup('g', '', { cut: 1, fill: 0.84, drink: '#a8744a' }), 0, 2.1, 0)
          : pt('ly', 240, 262, U(c, k), 0, 2.1) +
            pt(
              'sw',
              240,
              262 - H[k] * 2.1 + 5,
              `<path d="M-26 0Q-14 -9 4 -6T22 2Q8 9 -8 6T-14 -1" fill="none" stroke="#c79a6b" stroke-width="4" stroke-linecap="round"/>`,
            )) +
        pt(
          'sp',
          246,
          264 - H[k] * 2.1 + 2,
          at(
            44,
            -60,
            1.25,
            paw(
              c,
              'spoon',
              1,
              at(0, 0, 0.8, at(-44, 60, 1, L('M-6 40L52 -76', 9, 1) + L('M-6 40L52 -76', 5.5, 1, '#cfd4d2'))),
              -24,
            ),
          ),
          0,
          1.05,
        )
      );
    },
    move(g, p) {
      const a = p * Math.PI * 2 * 4,
        e = blip(p, 0.04, 0.96);
      g('sp', { x: Math.cos(a) * 24 * e, y: Math.sin(a) * 6 * e, r: Math.cos(a) * 7 * e });
      g('mx', { o: span(p, 0.2, 0.75) });
      g('sw', { r: 0, w: Math.cos(a), s: 1 });
    },
  },
  sugar: {
    t: 5,
    still: 0.55,
    near: 1,
    draw: (c, o) => {
      const k = sm(c),
        W = o.what || 'sugar',
        col =
          {
            panela: '#c9853a',
            piloncillo: '#b06f30',
            papelón: '#c9853a',
            jaggery: '#bd7a35',
            syrup: '#c47a2c',
            máchica: '#dcb878',
            cocoa: '#5a3018',
          }[W] || '#fffdf5',
        n = Math.min(4, o.n || 2),
        dose =
          STEEL('M-2.4 -30H2.4L2 1H-2Z', 1.4) +
          O(0, 7, 9, '#cfd4d2', 1.5, 8) +
          P('M-9.5 7Q-8 -3 0 -2Q8 -3 9.5 7Q5 13 0 13T-9.5 7Z', col, 1.4);
      return (
        table(c) +
        (W === 'milk'
          ? at(126, 264, 1.35, TIN(c.A[0], 'MILK'))
          : `<g transform="translate(126 264) scale(1.5)">${
              P('M-32 -34H32Q36 -6 18 0H-18Q-36 -6 -32 -34Z', '#eef0ea', 1.9) +
              F('M-28 -34Q-14 -52 0 -42Q16 -54 28 -34Z', col) +
              L('M-28 -34Q-14 -52 0 -42Q16 -54 28 -34', 1.5, 0.8) +
              (W === 'sugar'
                ? ''
                : / /.test(W)
                  ? W.split(' ')
                      .map((w, i) => words(0, -18 + i * 11, w, 11))
                      .join('')
                  : words(0, -13, W, W.length > 6 ? 11 : 14))
            }</g>`) +
        pt('cup', 318, 264, U(c, k, { saucer: 1 }) + steam(0, -H[k] - 6, 2, 0.7), 0, 1.7) +
        N(8, (i) => pt('g' + i, 300 + (i % 4) * 8, 150, O(0, 0, 2.4, col, 0.9), 0, 1, 0)) +
        pt(
          'sp',
          140,
          178,
          spooned(
            c,
            pt(
              'hp',
              -6,
              0,
              F('M-10 0Q-6 -10 0 -8Q8 -11 9 1Q0 5 -10 0Z', col) + L('M-10 0Q-6 -10 0 -8Q8 -11 9 1', 1.3, 0.8),
            ),
          ),
          0,
          1.25,
        ) +
        // how many: a slip of paper with one spoon for each
        P(`M20 30H${36 + n * 27}L${34 + n * 27} 92L${24 + n * 14} 89L20 93Z`, '#fffaf0', 1.8) +
        O(28 + n * 13.5, 34, 3.4, '#a5382b', 1.2) +
        N(
          n,
          (i) => `<g opacity=".26">${at(41 + i * 27, 74, 1, dose)}</g>${pt('n' + i, 41 + i * 27, 74, dose, 0, 1, 0)}`,
        )
      );
    },
    move(g, p, c, o) {
      const n = Math.min(4, o.n || 2),
        u = clamp(p / 0.92) * n,
        i = Math.min(n - 1, Math.floor(u)),
        f = u - i,
        a = smooth(0.06, 0.4, f),
        t = smooth(0.44, 0.58, f),
        b = smooth(0.72, 0.98, f),
        X = lerp(0, 176, a) * (1 - b);
      g('sp', {
        x: X,
        y: -46 * Math.sin(a * Math.PI) * (b ? 0 : 1) - 34 * Math.sin(b * Math.PI) - 24 * a * (1 - b) + 14 * (1 - a),
        r: -34 * t * (1 - b),
      });
      g('hp', { o: t < 0.7 && !b ? 1 : 0 });
      for (let j = 0; j < 8; j++) {
        const v = clamp((f - 0.5 - j * 0.012) / 0.16);
        g('g' + j, { y: v * 40, o: v > 0 && v < 1 ? 1 : 0 });
      }
      for (let j = 0; j < 4; j++)
        g('n' + j, { s: j < i || (j === i && f > 0.62) ? 1 : 0, o: j < i || (j === i && f > 0.62) ? 1 : 0 });
    },
  },
  milk: {
    t: 5,
    still: 0.6,
    near: 1,
    draw: (c, o) => {
      const k = o.flask ? 'e' : big(c);
      return (
        (o.flask ? ROCK : table(c)) +
        line('st', o.flask ? 5 : 7, o.flask ? COFFEE : o.water ? '#dfeef0' : WHITE) +
        pt(
          'cup',
          316,
          264,
          cup(k, o.flask ? '#eef0ea' : k === c.own ? c.ware : '#fbf6ea', {
            cut: 1,
            fill: o.flask ? 0 : 0.42,
            saucer: 0,
          }),
          0,
          1.8,
        ) +
        pt(
          'jug',
          150,
          120,
          o.flask
            ? FLASK + at(-3, 4, 1, paw(c, 'wrap', 0), 34)
            : o.tin
              ? at(0, 34, 1.25, TIN(c.A[0], 'MILK')) + at(-2, 6, 1, paw(c, 'wrap', 0), 24)
              : o.coco
                ? P('M-34 10A34 34 0 0034 10Z', '#6b4a2c', 2) +
                  F('M-28 11A28 28 0 0028 11Z', WHITE) +
                  P('M-34 10Q0 22 34 10Q0 0 -34 10Z', '#fffaf0', 1.6) +
                  at(-30, 14, 1, paw(c, 'bowl', 0))
                : at(-27, 6, 1, paw(c, 'mug', 0, at(-12, 0, 1, mirror(jug(o.water ? '#cfe6ea' : '#fffaf0'))))),
          0,
          1.2,
        ) +
        bubble('ht', 366, 122, '*smile', 1)
      );
    },
    move(g, p, c, o) {
      const e = blip(p, 0.1, 0.74, 0.13),
        a = (o.flask ? 66 : 44) * e,
        r = (a * Math.PI) / 180,
        [x0, y0] = o.flask ? [9, 49] : [34, 25],
        X = 150 + (x0 * Math.cos(r) + y0 * Math.sin(r)) * 1.2,
        Y = 120 + (x0 * Math.sin(r) - y0 * Math.cos(r)) * 1.2;
      g('jug', { x: 34 * e, r: a });
      g.stream('st', e > 0.8 ? [X + 34, Y, 316, 226] : null);
      const f = span(p, 0.24, 0.64);
      g.level(
        'cup',
        o.flask ? 0.84 * f : lerp(0.42, 0.86, f),
        o.flask ? COFFEE : o.water ? mix('#1d0f08', '#6b3a1c', f) : mix(COFFEE, '#d9b083', f),
      );
      say(g, 'ht', p, 0.8, 1.1);
    },
  },
  ice: {
    t: 5,
    still: 0.8,
    near: 1,
    draw: (c, o) =>
      table(c) +
      line('st', 5, COFFEE) +
      pt('cup', 304, 266, cup('g', '', { cut: 1, fill: 0.1 }), 0, 2.1) +
      [0, 1, 2, 3]
        .map((i) =>
          pt(
            'i' + i,
            290 + (i % 2) * 26,
            244 - i * 25,
            P('M-13 -9L6 -14L15 4L-4 11Z', '#eaf4f4', 1.6) + F('M-9 -7L4 -10L6 -6L-7 -2Z', '#ffffff'),
            i * 24,
            1.05,
            0,
          ),
        )
        .join('') +
      pt('str', 318, 230, L('M0 0L26 -120', 9, 1) + L('M0 0L26 -120', 6, 1, c.A[0]), 0, 1, 0) +
      pt('pot', 62, 104, heldPot(c, 1.6)) +
      at(424, 74, 1.3, icon('sun', '#d98a2e', 1.3)),
    move(g, p, c) {
      [0, 1, 2, 3].forEach((i) => {
        const e = clamp((p - 0.04 - i * 0.08) / 0.14);
        g('i' + i, {
          y: -190 * (1 - e * e) - 14 * Math.sin(clamp((p - 0.18 - i * 0.08) / 0.1) * Math.PI) * 0.4,
          r: 60 * (1 - e),
          o: e > 0 ? 1 : 0,
        });
      });
      pour(g, 'pot', c, blip(p, 0.38, 0.84, 0.13), rim(c, 'g', 304, 266, 2.1), { K: 1.6, lift: 22 });
      g.level('cup', lerp(0.02, 0.84, span(p, 0.5, 0.76)));
      g('str', { y: -80 * (1 - span(p, 0.84, 0.94)), o: span(p, 0.84, 0.88) });
    },
  },
  noblow: {
    t: 5.5,
    still: 0.35,
    near: 1,
    draw: (c) => {
      const k = sm(c);
      return (
        table(c) +
        pt('st', 210, 262 - H[k] * 2.2 - 8, steam(0, 0, 3, 1.5)) +
        at(210, 264, 2.2, U(c, k, { saucer: 1 })) +
        pt(
          'pf',
          330,
          138,
          L('M96 -10Q40 -30 0 -4M100 6Q50 -6 6 12M92 22Q50 18 22 26', 11, 1) +
            L('M96 -10Q40 -30 0 -4M100 6Q50 -6 6 12M92 22Q50 18 22 26', 7, 1, '#dcecee'),
          0,
          1,
          0,
        ) +
        mark('no', 364, 146, 'no') +
        clock('k', 398, 230, 27, 'stand')
      );
    },
    move(g, p) {
      g('pf', { x: 40 * (1 - span(p, 0.08, 0.24)), o: blip(p, 0.08, 0.5) });
      g('no', { s: 1.5 * blip(p, 0.26, 0.52), o: blip(p, 0.26, 0.52) });
      g('km', { r: 360 * span(p, 0.5, 0.95) });
      g('kh', { r: 40 + 30 * span(p, 0.5, 0.95) });
      g('st', { h: 1 - 0.7 * span(p, 0.55, 0.95), o: 1 - 0.7 * span(p, 0.55, 0.95) });
    },
  },
  saucer: {
    t: 5.5,
    still: 0.5,
    near: 1,
    draw: (c) => {
      const k = 'd',
        [a, b] = fit(c, k);
      return (
        table(c) +
        pt(
          'ds',
          190,
          262,
          O(0, 0, 74, '#f8f2e3', 2, 19) +
            O(0, 1, 52, '#efe4cb', 1.2, 11) +
            pt('pl', 0, 1, O(0, 0, 50, COFFEE, 0, 10.5) + F('M-30 -3Q0 -9 28 -4Q0 -3 -30 -3Z', '#a8703c', 0.7), 0, 1),
        ) +
        line('s2', 6, COFFEE) +
        pt('cup', 262, 176, at(0, 22, 1, a + U(c, k) + b), 0, 1.5) +
        pt('stm', 190, 240, steam(0, 0, 3, 1.1))
      );
    },
    move(g, p) {
      const a = span(p, 0, 0.18),
        e = blip(p, 0.24, 0.7, 0.14),
        d = span(p, 0.78, 1);
      g('cup', { x: lerp(290, 0, a) + 220 * d, y: -14 * e, r: -52 * e });
      g.path('s2', e > 0.8 ? 'M219 176Q196 190 192 256' : null);
      g('pl', { s: Math.max(0.01, span(p, 0.34, 0.68)) });
      g('ds', { y: -26 * span(p, 0.8, 0.96) });
      g('stm', { y: -26 * span(p, 0.8, 0.96), o: 1 - span(p, 0.7, 0.98) });
    },
  },
  grounds: {
    t: 5.5,
    still: 0.75,
    near: 1,
    draw: (c) => {
      const k = sm(c),
        K = 3;
      return (
        table(c) +
        pt(
          'cup',
          232,
          264,
          cup(k, c.ware, { cut: 1, fill: 0.84, saucer: 1 }) +
            F(k === 'd' ? 'M-15 -9Q0 -13 15 -9L12 -3H-12Z' : 'M-14 -9Q0 -13 14 -9L9 -3H-9Z', '#1d0f08') +
            N(9, (i) => O(-10 + i * 2.5, -8 - (i % 3), 1.3, '#3a2214', 0)),
          0,
          K,
        ) +
        `<path d="M130 226H334" stroke="#a5382b" stroke-width="3.4" stroke-dasharray="9 7"/>` +
        mark('no', 372, 226, 'no') +
        mark('yes', 372, 160, 'yes')
      );
    },
    move(g, p) {
      const s = [0.06, 0.3, 0.54].reduce((a, t) => a + span(p, t, t + 0.16), 0) / 3;
      g.level('cup', lerp(0.84, 0.16, s));
      g('cup', { r: 0, y: -5 * Math.max(...[0.06, 0.3, 0.54].map((t) => blip(p, t, t + 0.18, 0.06))) });
      g('yes', { s: span(p, 0.06, 0.14) * (1 - span(p, 0.66, 0.72)), o: 1 - span(p, 0.66, 0.72) });
      g('no', { s: 1.25 * span(p, 0.72, 0.82), o: span(p, 0.72, 0.78) });
    },
  },
  instant: {
    t: 5.5,
    still: 0.75,
    near: 1,
    draw: (c) =>
      table(c) +
      `<g transform="translate(118 264) scale(1.4)">${P('M-26 0V-46Q-26 -54 -18 -56H18Q26 -54 26 -46V0Z', '#e4efea', 1.9) + F('M-23 -2V-34Q0 -28 23 -34V-2Z', '#5a3018') + P('M-20 -56H20V-66H-20Z', c.A[0], 1.7) + P('M-20 -30H20V-10H-20Z', '#fbf1d8', 1.3) + `<g transform="translate(0 -20)">${icon('bean', '#6b3a1c', 0.55)}</g>`}</g>` +
      line('st', 7, '#dfeef0') +
      pt('cup', 316, 264, cup(/[emg]/.test(c.own) ? c.own : 'm', '#fbf6ea', { cut: 1, fill: 0 }), 0, 1.9) +
      N(9, (i) => pt('g' + i, 306 + (i % 4) * 7, 158, O(0, 0, 2.6, '#5a3018', 0.8), 0, 1, 0)) +
      pt('sp', 150, 150, spooned(c, pt('hp', -6, 0, F('M-10 0Q0 -11 9 1Q0 5 -10 0Z', '#5a3018'))), 0, 1.2) +
      pt('pot', 88, 90, heldPot(c, 1.7, 'kettle'), 0, 1, 0),
    move(g, p, c) {
      const a = span(p, 0.02, 0.18),
        t = span(p, 0.2, 0.28),
        d = span(p, 0.32, 0.46);
      g('sp', { x: 152 * a + 230 * d, y: -30 * Math.sin(a * Math.PI) - 10 * a - 60 * d, r: -36 * t });
      g('hp', { o: t < 0.6 ? 1 : 0 });
      for (let i = 0; i < 9; i++) {
        const v = clamp((p - 0.22 - i * 0.008) / 0.1);
        g('g' + i, { y: v * 74, o: v > 0 && v < 1 ? 1 : 0 });
      }
      const e = blip(p, 0.5, 0.9, 0.09);
      pour(g, 'pot', c, e, rim(c, /[emg]/.test(c.own) ? c.own : 'm', 316, 264, 1.9), { kind: 'kettle', x: -240 });
      g.o('pot', span(p, 0.4, 0.44));
      g.level('cup', 0.82 * span(p, 0.58, 0.86));
    },
  },
  tea: {
    t: 5.5,
    still: 0.6,
    near: 1,
    draw: (c, o) =>
      o.mate
        ? table(c) +
          line('st', 5, '#dfeef0') +
          pt(
            'cup',
            306,
            262,
            P('M-30 -62C-46 -44 -48 0 0 0S46 -44 30 -62Z', '#8a5a34', 2) +
              O(0, -62, 30, '#cfd4d2', 1.8, 8) +
              O(0, -62, 24, '#8c9a4a', 1.3, 6) +
              L('M6 -60L36 -112L46 -114', 7, 1) +
              L('M6 -60L36 -112L46 -114', 4, 1, '#d9dcda'),
            0,
            1.35,
          ) +
          pt('pot', 80, 90, heldPot(c, 1.7, 'kettle')) +
          at(420, 262, 0.9, U(c, sm(c), { saucer: 1 }))
        : o.kava
          ? table(c) +
            at(
              200,
              268,
              1.25,
              P('M-96 -44H96Q92 -4 40 0H-40Q-92 -4 -96 -44Z', '#8a5a34', 2.2) +
                O(0, -44, 96, '#b98a5a', 2, 17) +
                O(0, -43, 84, '#c9ab7e', 1.3, 13) +
                L('M-60 -4L-66 14M60 -4L66 14M-20 0L-22 16M20 0L22 16', 7, 1, '#5d3820'),
            ) +
            pt(
              'cup',
              252,
              178,
              at(0, 20, 1, fit(c, 'o')[0] + cup('o', '#6b4a2c', { drink: '#b9a07a' }) + fit(c, 'o')[1]),
              0,
              1.35,
            )
          : table(c) +
            line('st', 5, o.cocoa ? '#6b3f26' : o.clear ? '#dfeef0' : '#b5622a') +
            pt(
              'cup',
              316,
              262,
              o.cocoa
                ? cup('m', c.ware, { band: c.band, cut: 1, fill: 0, drink: '#7a4a2c' })
                : cup(
                    o.clear
                      ? 'd'
                      : c.sub === 'med' || /IR|AZ|TR|IQ/.test(c.iso)
                        ? 'h'
                        : /Asia/.test(c.d.region)
                          ? 'c'
                          : 'd',
                    '#f3ead6',
                    { cut: 1, fill: 0, drink: o.clear ? '#dfe9d6' : o.milk ? '#c98f5e' : '#b5622a', saucer: 1 },
                  ),
              0,
              1.8,
            ) +
            (o.clear
              ? [
                  [418, 254, 1.25],
                  [446, 262, 0.95],
                  [212, 262, 1.05],
                ]
                  .map(([x, y, z]) =>
                    at(
                      x,
                      y,
                      z,
                      P('M2 2Q14 -8 26 2Q14 8 2 2Z', '#7f9a55', 1.2) +
                        N(
                          5,
                          (i) =>
                            `<g transform="rotate(${i * 72})">${P('M0 0Q-6 -9 0 -15Q6 -9 0 0Z', '#fffaf0', 1.3)}</g>`,
                        ) +
                        O(0, 0, 3.2, '#e9b44a', 1),
                    ),
                  )
                  .join('')
              : at(424, 262, 1, U(c, sm(c), { saucer: 1 }))) +
            pt('pot', 80, 96, heldPot(c, 1.7, 'kettle')),
    move(g, p, c, o) {
      if (o.kava) {
        const a = span(p, 0.05, 0.25),
          d = blip(p, 0.3, 0.52, 0.1),
          u = span(p, 0.6, 0.9);
        g('cup', { x: lerp(260, 0, a) + 60 * u, y: 30 * d - 60 * u, r: -16 * d });
        return;
      }
      pour(g, 'pot', c, blip(p, 0.06, 0.78, 0.15), o.mate ? [300, 190, 180] : [316, 236, 262 - 42 * 1.8], {
        kind: 'kettle',
      });
      g.level(
        'cup',
        0.84 * span(p, 0.24, 0.66),
        o.cocoa ? '#7a4a2c' : o.clear ? '#dfe9d6' : o.milk ? '#c98f5e' : '#b5622a',
      );
      if (o.mate) g('cup', { y: -30 * span(p, 0.82, 0.96) });
    },
  },
  spirit: {
    t: 5,
    still: 0.75,
    near: 1,
    draw: (c, o) => {
      const k = sm(c);
      return (
        table(c) +
        at(o.into ? 330 : 176, 264, 1.7, U(c, k, { saucer: 1 }) + steam(0, -H[k] - 6, 2, 0.7)) +
        line('st', 4, o.dark ? '#3a2015' : '#d99a3a') +
        (o.into ? '' : pt('gl', 322, 264, cup('t', '#e4efea', { cut: 1, fill: 0, drink: '#d99a3a' }), 0, 1.05)) +
        pt(
          'bt',
          176,
          92,
          `<g transform="rotate(38)">${P('M-20 86V20Q-20 6 -8 0V-30H8V0Q20 6 20 20V86Z', o.dark ? '#4a3a30' : '#5f7d6a', 2) + P('M-17 34H17V66H-17Z', '#fbf1d8', 1.4)}</g>` +
            at(-26, 40, 1, paw(c, 'wrap', 0), 14),
          0,
          1.25,
        )
      );
    },
    move(g, p, c, o) {
      const e = blip(p, 0.12, 0.7, 0.14),
        a = 62 * e,
        r = ((38 + a) * Math.PI) / 180,
        X = 176 + 30 * Math.sin(r) * 1.25 + 40 * e,
        Y = 92 - 30 * Math.cos(r) * 1.25;
      g('bt', { x: 40 * e + (o.into ? 20 : 0), r: a });
      g.stream('st', e > 0.85 ? [X + (o.into ? 20 : 0) + 4, Y, o.into ? 326 : 322, o.into ? 206 : 238] : null);
      g.level('gl', 0.8 * span(p, 0.28, 0.6), '#d99a3a');
      g('gl', { y: -30 * span(p, 0.82, 0.94) });
    },
  },

  // ---- together
  talk: {
    t: 6,
    still: 0.2,
    bg: 'cafe',
    draw: (c, o) => {
      const f = c.folk(o.only),
        S = { ...c, P: f },
        V = GLASS[o.on];
      return (
        [96, 236, 372]
          .map((x, i) =>
            who(S, i, x, {
              n: 'p' + i,
              flip: i === 2,
              old: o.old && i === 0 ? 1 : f[i % f.length].old,
              bend: i === 1 && !o.games,
              thing: V ? at(0, 0, 0.6, V) : at(0, 0, 0.6, U(c, sm(c))),
              form: V && 'g',
            }),
          )
          .join('') +
        table(c) +
        (o.games
          ? at(236, 264, 1.35, ON.games()[1])
          : V
            ? [118, 356].map((x) => at(x, 262, 0.78, V)).join('')
            : [118, 356]
                .map((x) =>
                  at(
                    x,
                    260,
                    ONTABLE(c.own),
                    U(c, c.own, { saucer: /[bdg]/.test(c.own) }) + steam(0, -H[c.own] - 4, 1, 0.7),
                  ),
                )
                .join('')) +
        bubble('b0', 128, 92, o.w || (V ? '*note' : '*cup'), 1) +
        bubble('b1', 210, 92, '*smile', -1) +
        bubble('b2', 340, 92, '*heart', -1) +
        bubble('b3', 128, 92, '*news', 1)
      );
    },
    move(g, p) {
      [
        ['b0', 0.04, 0.32],
        ['b2', 0.3, 0.55],
        ['b1', 0.58, 0.78],
        ['b3', 0.76, 1.02],
      ].forEach(([n, a, b]) => say(g, n, p, a, b));
      if (g.el('p1F')) lift(g, 'p1', blip(p, 0.1, 0.5, 0.1));
      [0, 2, 1, 0].forEach((i, k) => {
        const e = blip(p, [0.04, 0.3, 0.52, 0.74][k], [0.32, 0.55, 0.76, 1][k]);
        if (e > 0) g('p' + i, { r: wob(p, 5) * 1.6 * e, y: -2 * e });
        else if (k < 3) g('p' + i, {});
      });
    },
  },
  linger: {
    t: 7,
    still: 0.6,
    bg: 'cafe',
    draw: (c) =>
      clock('k', 254, 62, 28, 'hang') +
      who(c, 1, 122, { n: 'a', bend: 1, thing: at(0, 0, 0.6, U(c, sm(c))) }) +
      who(c, 2, 356, { n: 'b', flip: 1, bend: 1, thing: at(0, 0, 0.6, U(c, sm(c))) }) +
      table(c) +
      pt('lt', 0, 0, F('M60 228L210 228L300 272L120 272Z', '#fff2c4', 0.75)) +
      (c.seed % 2 ? at(240, 264, 0.8, ON.newspaper(c.A[0], 2005)[1]) : '') +
      bubble('sm', 148, 96, '*smile', 1),
    move(g, p) {
      g('km', { r: 720 * p });
      g('kh', { r: 40 + 60 * p });
      g('lt', { x: 210 * p, o: 0.9 - 0.5 * p });
      g('a', { r: wob(p, 1.5) * 1.2 });
      lift(g, 'a', Math.max(blip(p, 0.06, 0.28, 0.07), blip(p, 0.72, 0.94, 0.07)));
      lift(g, 'b', blip(p, 0.34, 0.6, 0.07));
      say(g, 'sm', p, 0.4, 0.72);
    },
  },
  // bell: it rings and all sit still; phone: its screen goes dark; w: people work here for hours and
  // nothing is closed; else a laptop is put away
  quiet: {
    t: 5,
    still: 0.42,
    bg: 'cafe',
    draw: (c, o) =>
      who(c, 1, 170, { n: 'a' }) +
      who(c, 2, 384, { n: 'b', flip: 1 }) +
      table(c) +
      (o.bell
        ? pt(
            'bell',
            292,
            62,
            L('M0 -40V0', 4, 1) + P('M-22 34Q-24 -4 0 -6T22 34Q0 42 -22 34Z', GOLD, 2) + O(0, 40, 6, '#a97a2c', 1.5),
          ) + at(180, 262, ONTABLE(c.own), U(c, c.own, { saucer: /[bdg]/.test(c.own) }))
        : o.phone
          ? pt('glow', 200, 246, '<ellipse rx="128" ry="92" fill="url(#rm-glow)"/>') +
            P('M166 263L173 246H226L235 263Z', '#33343b', 1.9) +
            pt(
              'scr',
              200,
              254.5,
              F('M-28 6L-23 -6.5H22.5L29.5 6Z', '#f2fbff') + L('M-17 -2.5H8M-19 1.5H14', 1.8, 0.7, '#6d8fae'),
            ) +
            pt(
              'cup',
              330,
              262,
              U(c, c.own, { saucer: /[bdg]/.test(c.own) }) + steam(0, -H[c.own] - 4, 1, 0.8),
              0,
              ONTABLE(c.own),
            )
          : pt('lap', 196, 262, P('M-52 0L-46 -7H46L52 0Z', '#b9bcba', 1.8), 0, 0.86) +
            pt(
              'lid',
              196,
              256,
              P('M-46 0L-42 -62H42L46 0Z', '#55595c', 2) +
                P('M-38 -6L-35 -56H35L38 -6Z', '#dfeef0', 1.3) +
                L('M-26 -44H10M-26 -32H20M-26 -20H2', 3, 0.7, '#41658a'),
              0,
              0.86,
            ) +
            pt(
              'cup',
              330,
              262,
              U(c, c.own, { saucer: /[bdg]/.test(c.own) }) + steam(0, -H[c.own] - 4, 1, 0.8),
              0,
              ONTABLE(c.own),
            )) +
      [0, 1]
        .map((i) =>
          pt(
            'n' + i,
            o.bell ? 252 + i * 84 : 250 + i * 34,
            96 + i * 12,
            icon('note', o.bg === 'night' ? '#f0cf7c' : '#7a5232', 1.2),
            0,
            1,
            0,
          ),
        )
        .join('') +
      bubble('sh', 200, 92, o.w || (o.bell ? '*dots' : 'shh…'), 1),
    move(g, p, c, o) {
      const q0 = 1 - span(p, 0.3, 0.45);
      [0, 1].forEach((i) =>
        g('n' + i, {
          x: 10 * wob(p + i * 0.3, 3),
          y: -20 * ((p * 3 + i * 0.5) % 1),
          o: q0 * Math.sin(((p * 3 + i * 0.5) % 1) * Math.PI),
        }),
      );
      g('bell', { r: 24 * wob(p, 6) * (1 - span(p, 0.3, 0.5)) });
      g('lid', { h: o.w ? 1 : Math.max(0.08, 1 - span(p, 0.4, 0.62)) });
      ['glow', 'scr'].forEach((n) => g(n, { o: 1 - span(p, 0.42, 0.56) }));
      g('cup', { x: (o.w ? -58 : o.phone ? 0 : -110) * span(p, 0.7, 0.88) });
      if (o.w) say(g, 'sh', p, 0.24, 0.92);
      else say(g, 'sh', p, o.bell ? 0.5 : 0.2, o.bell ? 0.96 : 0.5);
    },
  },
  street: {
    t: 6,
    still: 0.92,
    bg: 'street',
    draw: (c) => {
      const k = paperOr(c);
      return (
        CART(
          c,
          pt(
            'th',
            172,
            212,
            P('M-15 0V-52Q-15 -60 -8 -62H8Q15 -60 15 -52V0Z', c.A[1], 1.9) +
              P('M-9 -62H9V-72H-9Z', '#d5dad8', 1.7) +
              L('M-15 -48Q-30 -40 -15 -16', 4, 1) +
              F('M-10 -4V-50H-5V-3Z', '#ffffff', 0.35),
            0,
            0.82,
          ) +
            line('st', 3.4, COFFEE) +
            pt('cup', 252, 214, U(c, k) + steam(0, -H[k] - 4, 1, 0.8), 0, 0.5),
        ) +
        who(c, 1, 386, { n: 'guest', flip: 1, k: 1.42, y: 292, arm: 50, take: TAKE(c, k) }) +
        bubble('ok', 366, 96, '*heart', -1)
      );
    },
    move(g, p) {
      const e = blip(p, 0.08, 0.5, 0.12),
        m = smooth(0, 0.6, e),
        a = 78 * smooth(0.4, 1, e),
        r = (a * Math.PI) / 180,
        X = 172 + 22 * m,
        Y = 212 - 34 * m;
      g('hostA', { r: -22 * m });
      g('th', { y: -34 * m, x: 22 * m, r: a });
      g.stream('st', e > 0.85 ? [X + 58 * Math.sin(r), Y - 58 * Math.cos(r), 252, 190] : null);
      const b = span(p, 0.52, 0.66),
        z = span(p, 0.74, 0.9),
        has = p > 0.7;
      g('guestA', { r: -58 * b + 36 * z, has });
      g('cup', { o: has ? 0 : 1 });
      say(g, 'ok', p, 0.84, 1.1);
    },
  },
  night: {
    t: 6.5,
    still: 0.7,
    bg: 'night',
    draw: (c, o) =>
      P('M156 18H328V146H156Z', '#6b4a2f', 2.2) +
      `<clipPath id="nw${c.iso}"><path d="M165 27H319V137H165Z"/></clipPath><g clip-path="url(#nw${c.iso})"><rect x="165" y="27" width="154" height="110" fill="#26325a"/>` +
      N(
        9,
        (i) =>
          `<circle cx="${172 + ((i * 53) % 144)}" cy="${34 + ((i * 31) % 62)}" r="${1 + (i % 2) * 0.6}" fill="#fdf3cf"/>`,
      ) +
      pt(
        'mn',
        242,
        78,
        '<circle r="33" fill="#fdf3cf" opacity=".2"/><circle r="23" fill="#fdf3cf"/><circle cx="-7" cy="-5" r="4" fill="#efe0b0"/><circle cx="8" cy="6" r="6" fill="#efe0b0"/>',
      ) +
      F('M165 137V122Q200 104 236 118T319 112V137Z', '#1a2340') +
      '</g>' +
      L('M242 27V137M165 82H319', 4, 1, '#6b4a2f') +
      [58, 424]
        .map(
          (x) =>
            `<g transform="translate(${x} 0)">${L('M0 0V58', 2.4, 1) + P('M-13 58H13L18 92H-18Z', '#ffd98a', 1.9) + P('M-16 58Q0 40 16 58Z', GOLD, 1.7)}<circle cy="76" r="60" fill="#ffd27a" opacity=".22"/></g>`,
        )
        .join('') +
      who(c, 0, 130, { n: 'a', bend: 1, form: GLASS[o.on] && 'g', thing: at(0, 0, 0.6, GLASS[o.on] || U(c, sm(c))) }) +
      who(c, 1, 354, {
        n: 'b',
        flip: 1,
        bend: 1,
        form: GLASS[o.on] && 'g',
        thing: at(0, 0, 0.6, GLASS[o.on] || U(c, sm(c))),
      }) +
      table(c) +
      (o.on ? at(242, 262, 0.84, WINE) : at(242, 260, 0.96, ON[c.kind](c.A[0], 2005)[1])),
    move(g, p) {
      g('mn', { x: -64 + 128 * p, y: 34 - 46 * Math.sin(p * Math.PI * 0.7) });
      lift(g, 'a', Math.max(blip(p, 0.1, 0.4, 0.08), blip(p, 0.74, 0.98, 0.08)));
      lift(g, 'b', blip(p, 0.42, 0.72, 0.08));
    },
  },
  share: {
    t: 6.5,
    still: 0.5,
    draw: (c, o) =>
      [96, 232, 366]
        .map((x, i) =>
          who(c, i, x, { n: 'p' + i, flip: i === 2, old: 0, bend: 1, form: o.mate && 'b', thing: SHARE(c, o) }),
        )
        .join('') +
      table(c) +
      (o.each ? mark('no', 300, 178, 'no') : pt('cup', 0, 254, SHARE(c, o), 0, 1.12, 0)),
    move(g, p, c, o) {
      if (o.each) {
        [
          [0, 0.04, 0.36],
          [1, 0.34, 0.66],
          [2, 0.64, 0.96],
        ].forEach(([i, a, b]) => lift(g, 'p' + i, blip(p, a, b, 0.1)));
        g('no', { o: 0 });
        return;
      }
      const T = [
          [0.02, 0.28],
          [0.38, 0.62],
          [0.72, 0.98],
        ],
        X = [156, 292, 306];
      [0, 1, 2].forEach((i) =>
        lift(g, 'p' + i, blip(p, ...T[i], 0.09), {
          o: i === (p < 0.3 ? 0 : p > 0.37 && p < 0.64 ? 1 : p > 0.71 ? 2 : 9) ? 1 : 0,
        }),
      );
      const u = p < 0.5 ? span(p, 0.3, 0.37) : span(p, 0.64, 0.71);
      g('cup', {
        x: p < 0.5 ? lerp(X[0], X[1], u) : lerp(X[1], X[2], u),
        y: -10 * Math.sin(u * Math.PI),
        o: (p >= 0.3 && p <= 0.37) || (p >= 0.64 && p <= 0.71) ? 1 : 0,
      });
    },
  },
  rinse: {
    t: 6,
    still: 0.4,
    near: 1,
    draw: (c) => {
      const [a, b] = basin(96),
        k = sm(c),
        h = fit(c, k);
      return (
        table(c) +
        at(76, 262, 1.25, ON[c.kind](c.A[0], 2005)[1]) +
        `<g transform="translate(270 266)">${a}</g>` +
        pt('hd', 280, 150, at(0, H[k] / 2 + 3, 1, h[0] + U(c, k, { empty: 1 }) + h[1]), 0, 1.35) +
        `<g transform="translate(270 266)">${b}</g>` +
        drop('d1', 270, 190, '#bfe0e6', 1.3) +
        drop('d2', 296, 184, '#bfe0e6', 1.3) +
        pt('sp', 270, 224, L('M-60 -8L-78 -30M-30 -16L-38 -42M30 -16L38 -42M60 -8L78 -30', 4, 1, '#8fb8c0'), 0, 1, 0)
      );
    },
    move(g, p) {
      const a = span(p, 0, 0.18),
        d = blip(p, 0.22, 0.62, 0.1),
        w = blip(p, 0.28, 0.58) * wob(p, 9),
        u = span(p, 0.74, 0.96);
      g('hd', { x: lerp(260, 0, a) + w * 16 + 120 * u, y: 78 * d - 10 * u, r: 0 });
      g('sp', { o: 0.9 * Math.abs(w), s: 0.9 + 0.2 * Math.abs(w) });
      [
        ['d1', 0.64],
        ['d2', 0.7],
      ].forEach(([n, t]) => {
        const v = clamp((p - t) / 0.14);
        g(n, { y: v * 60, o: v > 0 && v < 1 ? 1 : 0 });
      });
    },
  },
  rounds: {
    t: 7,
    still: 0.75,
    near: 1,
    draw: (c, o) => {
      const k = sm(c);
      return (
        table(c) +
        [0, 1, 2]
          .map(
            (i) =>
              pt('c' + i, 218 + i * 98, 262, cup(k, c.ware, { cut: 1, fill: 0 }), 0, 1.5) +
              pt('s' + i, 218 + i * 98, 262 - H[k] * 1.5 - 6, steam(0, 0, 1, 1.1), 0, 1, 0),
          )
          .join('') +
        line('st', 4.5, COFFEE) +
        [0, 1, 2].map((i) => tag('n' + i, 218 + i * 98, 176, o.names?.[i] || String(i + 1))).join('') +
        pt('pot', 30, 104, heldPot(c, 1.55))
      );
    },
    move(g, p, c, o) {
      const u = clamp(p / 0.96) * 3,
        i = Math.min(2, Math.floor(u)),
        f = u - i,
        X = lerp(i ? i - 1 : 0, i, smooth(0, 0.25, f)) * 98,
        e = smooth(0.12, 0.42, f) * (1 - smooth(0.78, 0.96, f));
      pour(g, 'pot', c, e, rim(c, sm(c), 218 + i * 98, 262, 1.5), { x: X, K: 1.55, lift: 40 });
      [0, 1, 2].forEach((j) => {
        const v = j < i ? 1 : j > i ? 0 : smooth(0.4, 0.76, f);
        g.level('c' + j, 0.8 * v, o.d?.[j] || undefined);
        g('s' + j, { o: smooth(0.5, 1, v) });
        g('n' + j, { s: j < i ? 1 : j > i ? 0 : smooth(0.6, 0.8, f), o: j < i ? 1 : j > i ? 0 : smooth(0.6, 0.72, f) });
      });
    },
  },
  refill: {
    t: 5,
    still: 0.7,
    near: 1,
    bg: 'cafe',
    draw: (c) => FILL(c, lot(c)[0], 316, 264, lot(c)[1]) + bubble('ok', 372, 128, '*smile', 1),
    move(g, p, c) {
      pour(g, 'pot', c, blip(p, 0.06, 0.78, 0.15), rim(c, lot(c)[0], 316, 264, lot(c)[1]));
      g.level('cup', lerp(0.3, 0.86, span(p, 0.26, 0.66)));
      say(g, 'ok', p, 0.78, 1.1);
    },
  },
  shake: {
    t: 5,
    still: 0.45,
    near: 1,
    draw: (c) => {
      const k = sm(c) === 'd' ? 'b' : sm(c),
        h = fit(c, k);
      return (
        table(c) +
        pt('pot', 40, 120, heldPot(c, 1.7)) +
        pt('hd', 302, 166, at(0, H[k] / 2 + 3, 1, h[0] + cup(k, c.ware, { band: c.band, empty: 1 }) + h[1]), 0, 1.45) +
        [-1, 1]
          .map((s) =>
            pt(
              'w' + s,
              302 + s * 62,
              104,
              L(`M0 0q${s * 18} 24 0 50M${s * 16} -6q${s * 24} 32 0 64`, 5, 1, '#a5382b'),
              0,
              1,
              0,
            ),
          )
          .join('') +
        mark('no', 160, 60, 'no')
      );
    },
    move(g, p) {
      const a = span(p, 0, 0.2),
        w = blip(p, 0.26, 0.66, 0.06),
        d = span(p, 0.62, 0.86);
      g('pot', { x: lerp(-90, 20, a) - 230 * d });
      g('hd', { x: lerp(260, 0, span(p, 0, 0.18)) + wob(p, 11) * 9 * w, r: wob(p, 11) * 15 * w });
      g('w-1', { o: w });
      g('w1', { o: w });
      g('no', { s: blip(p, 0.4, 0.84), o: blip(p, 0.4, 0.84) });
    },
  },
  cover: {
    t: 5,
    still: 0.5,
    near: 1,
    draw: (c) => {
      const k = big(c);
      return (
        table(c) +
        pt('pot', 40, 112, heldPot(c, 1.7)) +
        at(300, 264, 1.6, U(c, k)) +
        pt('hd', 306, 264 - H[k] * 1.6 - 8, paw(c, 'flat', 1), 0, 1.45) +
        bubble('ok', 372, 96, '*heart', 1)
      );
    },
    move(g, p) {
      const b = span(p, 0.24, 0.42);
      g('pot', { x: lerp(-120, 20, span(p, 0, 0.24)) - 230 * span(p, 0.56, 0.84), r: 10 * blip(p, 0.18, 0.5) });
      g('hd', { x: lerp(260, 0, b), y: -60 * (1 - b) });
      say(g, 'ok', p, 0.6, 1.1);
    },
  },
  flip: {
    t: 7,
    still: 0.9,
    near: 1,
    draw: (c) => {
      const k = 'd',
        K = 1.9;
      return (
        table(c) +
        pt('ds', 150, 264, O(0, 0, 45, '#f3ead6', 1.8, 9) + O(0, 0, 30, '#e6dabd', 1, 5), 0, K) +
        pt('cup', 150, 224, `<g transform="translate(0 20)">${cup(k, c.ware, { band: c.band, empty: 1 })}</g>`, 0, K) +
        clock('k', 426, 230, 27, 'stand') +
        pt(
          'in',
          352,
          118,
          O(0, 0, 88, '#fbf6ea', 2.4) +
            O(0, 0, 76, '#efe2c8', 1.6) +
            F(
              'M-60 -20C-70 20 -40 62 0 62C30 62 50 50 58 30C40 44 20 30 6 40C-14 52 -30 30 -26 8C-24 -10 -44 -30 -60 -20Z',
              '#4a2a18',
              0.92,
            ) +
            F(
              'M10 -46C24 -58 34 -40 24 -30C36 -34 46 -18 32 -10C22 -4 12 -14 14 -24C4 -26 2 -40 10 -46Z',
              '#5a3420',
              0.9,
            ) +
            L('M-34 -46Q-26 -58 -18 -46Q-10 -58 -2 -46', 5, 0.9, '#5a3420') +
            L('M-46 34Q-10 20 20 44M-30 50Q0 40 30 52', 3, 0.5, '#d9b083'),
          0,
          1,
          0,
        ) +
        bubble('ht', 262, 62, '*heart', -1)
      );
    },
    move(g, p) {
      const a = span(p, 0.06, 0.34),
        b = span(p, 0.62, 0.74);
      g('cup', { y: -86 * Math.sin(a * Math.PI) + 0 * a - 84 * b, r: 180 * a, x: -30 * b });
      g('km', { r: 360 * span(p, 0.36, 0.62) });
      g('kh', { r: 30 * span(p, 0.36, 0.62) });
      g('in', { s: Math.max(0.01, span(p, 0.72, 0.86)), o: span(p, 0.72, 0.78) });
      say(g, 'ht', p, 0.88, 1.1);
    },
  },

  // ---- leaving
  praise: {
    t: 5,
    still: 0.5,
    draw: (c, o) =>
      PAIR(c, { b1: 1, a0: 44, t1: at(0, 0, 0.6, U(c, sm(c))) }) +
      bubble('gs', 352, 76, o.w || c.say.good || c.say.thanks || '*heart', -1) +
      bubble('hs', 176, 96, o.hw || '*smile', 1),
    move(g, p) {
      lift(g, 'guest', blip(p, 0.05, 0.36, 0.1));
      say(g, 'gs', p, 0.36, 0.72);
      g('host', { r: wob(p, 2) * 2 * blip(p, 0.56, 0.9), y: 5 * blip(p, 0.6, 0.84) });
      say(g, 'hs', p, 0.64, 1.1);
    },
  },
  bill: {
    t: 5.5,
    still: 0.62,
    bg: 'cafe',
    draw: (c, o) =>
      PAIR(c, { a1: 40, a0: 44, f1: 'point!' }) +
      `<path data-a="sc" data-b="0,0,0,1" d="M196 112q10 -16 18 0t18 0t18 0q8 -14 20 -4" fill="none" stroke="#a5382b" stroke-width="5" stroke-linecap="round" stroke-dasharray="110" stroke-dashoffset="110"/>` +
      pt(
        'tr',
        226,
        262,
        O(0, 0, 46, '#cfd4d2', 1.9, 11) +
          at(
            0,
            0,
            0.74,
            paper(74, 88) +
              words(0, -66, 'BILL', 17) +
              L('M-24 -54H10M-24 -42H4M-24 -30H12M18 -54h8M18 -42h8M18 -30h8', 3, 0.6) +
              L('M-26 -20H28', 2, 0.9),
          ),
        0,
        0.86,
        0,
      ) +
      bubble('gs', 352, 76, o.w || c.say.bill || '*news', -1),
    move(g, p, c, o) {
      const w = blip(p, 0.06, 0.36, 0.08);
      g('guestA', { r: -88 * w + wob(p, 9) * 5 * w });
      g.at('sc', 'stroke-dashoffset', (110 * (1 - span(p, 0.12, 0.34))).toFixed(0));
      const W = o.w || c.say.bill;
      g.at('sc', 'opacity', W ? 0 : 1 - span(p, 0.42, 0.5));
      if (W) say(g, 'gs', p, 0.1, 0.48);
      else g.o('gs', 0);
      g('hostA', { r: -20 * span(p, 0.46, 0.6) });
      g('tr', { x: lerp(-70, 0, span(p, 0.5, 0.74)), o: span(p, 0.5, 0.56) });
    },
  },
  treat: {
    t: 5.5,
    still: 0.7,
    near: 1,
    bg: 'cafe',
    draw: (c) =>
      table(c) +
      pt(
        'bl',
        240,
        252,
        O(0, 6, 62, '#cfd4d2', 1.9, 14) +
          at(
            0,
            4,
            0.95,
            paper(80, 92) +
              words(0, -70, 'BILL', 18) +
              L('M-26 -56H12M-26 -44H4M-26 -32H12M18 -56h10M18 -44h10M18 -32h10', 3, 0.6),
          ),
        0,
        1,
      ) +
      pt('l', 138, 200, paw(c, 'tip', 0, coin(-7, 0, 13)), 0, 1.4) +
      pt('r', 306, 246, paw(c, 'flat', 1), 0, 1.4) +
      bubble('ht', 300, 96, '*heart', 1),
    move(g, p) {
      const a = blip(p, 0.08, 0.52, 0.14),
        b = span(p, 0.3, 0.5),
        d = span(p, 0.62, 0.84);
      g('l', { x: lerp(-240, 0, a) + 30 * a, y: lerp(30, 0, a) });
      g('r', { x: lerp(270, 0, b) + 34 * d, y: -24 * (1 - b) });
      g('bl', { x: 40 * d });
      say(g, 'ht', p, 0.66, 1.1);
    },
  },
  tip: {
    t: 4.5,
    still: 0.8,
    near: 1,
    bg: 'cafe',
    draw: (c, o) =>
      table(c) +
      at(160, 264, 1.7, U(c, sm(c), { saucer: 1, empty: 1 })) +
      [0, 1, 2].map((i) => pt('c' + i, 290 + i * 26, 258 - (i % 2) * 7, coin(0, 0, 15), 0, 1.1, 0)).join('') +
      pt('hd', 308, 214, paw(c, 'tip', 1, coin(-8, 0, 13)), 0, 1.4) +
      (o.n ? tag('n', 316, 128, o.n, '#f3cf6a') : ''),
    move(g, p) {
      const u = clamp(p / 0.78) * 3,
        i = Math.min(2, Math.floor(u)),
        f = u - i,
        e = Math.sin(clamp(f / 0.9) * Math.PI);
      g('hd', { x: i * 26 + lerp(i ? 0 : 200, 0, smooth(0, 0.3, f)) + 240 * span(p, 0.8, 1), y: -40 + 56 * e });
      [0, 1, 2].forEach((j) => g('c' + j, { o: j < i || (j === i && f > 0.5) ? 1 : 0 }));
      g('n', { s: span(p, 0.8, 0.9), o: span(p, 0.8, 0.87) });
    },
  },
  notip: {
    t: 5,
    still: 0.5,
    near: 1,
    bg: 'cafe',
    draw: (c) =>
      table(c) +
      pt('l', 122, 214, paw(c, 'refuse', 0), 0, 1.4) +
      pt('r', 274, 186, paw(c, 'tip', 1, coin(-8, 0, 15)), 0, 1.4) +
      bubble('ht', 180, 108, '*smile', 1),
    move(g, p) {
      const a = span(p, 0.05, 0.3),
        h = span(p, 0.28, 0.44),
        d = span(p, 0.6, 0.86);
      g('r', { x: lerp(280, 0, a) + 250 * d, y: lerp(30, 0, a) + 20 * d });
      g('l', { y: lerp(170, 0, h), r: wob(p, 7) * 8 * blip(p, 0.42, 0.66) });
      say(g, 'ht', p, 0.62, 1.1);
    },
  },
  round: {
    t: 5,
    still: 0.85,
    near: 1,
    bg: 'cafe',
    draw: (c) =>
      table(c) +
      at(176, 264, 1.15, paper(126, 140)) +
      pt('a', 176, 186, words(0, 0, '4.60', 38)) +
      pt('ln', 176, 174, L('M-46 4L46 -6', 5, 1, '#a5382b'), 0, 1, 0) +
      pt('b', 176, 236, words(0, 0, '5.00', 42, '#3f7a4a'), 0, 1, 0) +
      [0, 1].map((i) => pt('c' + i, 330 + i * 30, 258 - i * 7, coin(0, 0, 16), 0, 1.15, 0)).join('') +
      pt('hd', 344, 210, paw(c, 'tip', 1, coin(-8, 0, 14)), 0, 1.4),
    move(g, p) {
      g('ln', { w: Math.max(0.01, span(p, 0.2, 0.34)), o: span(p, 0.2, 0.24) });
      g('b', { s: 0.6 + 0.4 * span(p, 0.4, 0.52), o: span(p, 0.4, 0.48) });
      const u = clamp((p - 0.4) / 0.45) * 2,
        i = Math.min(1, Math.floor(u)),
        f = u - i;
      g('hd', {
        x: i * 30 + lerp(i ? 0 : 230, 0, smooth(0, 0.3, f)) + 240 * span(p, 0.86, 1),
        y: -40 + 56 * Math.sin(clamp(f / 0.9) * Math.PI),
      });
      [0, 1].forEach((j) => g('c' + j, { o: j < i || (j === i && f > 0.5) ? 1 : 0 }));
    },
  },
  farewell: {
    t: 5.5,
    still: 0.6,
    draw: (c, o) =>
      PAIR(c, { a0: 40, a1: 40 }) +
      pt(
        'cup',
        214,
        252,
        o.burner
          ? P('M-20 0H20L13 -12H-13Z', GOLD, 1.7) +
              P('M-18 -12Q-22 -36 0 -38T18 -12Z', GOLD, 1.7) +
              O(0, -38, 7, '#e2703a', 1.2, 3) +
              steam(0, -44, 2, 0.9)
          : U(c, sm(c), { saucer: 1 }) + steam(0, -H[sm(c)] - 4, 2, 0.8),
        0,
        ONTABLE(sm(c)),
      ) +
      bubble('hs', 116, 96, '*wave', -1) +
      bubble('gs', 352, 76, '*heart', -1),
    move(g, p) {
      const a = span(p, 0.04, 0.3),
        u = span(p, 0.46, 0.6),
        w = blip(p, 0.6, 0.98, 0.08);
      g('hostA', { r: -16 * blip(p, 0.04, 0.34) - 92 * w + wob(p, 8) * 9 * w });
      g('cup', { x: -80 * (1 - a) });
      g('guest', { y: -30 * u, x: 80 * span(p, 0.84, 1) });
      g('guestA', { r: -92 * w + wob(p + 0.1, 8) * 9 * w });
      say(g, 'gs', p, 0.3, 0.56);
      say(g, 'hs', p, 0.66, 0.98);
    },
  },
  // the plate is eaten up first, then somebody serves the coffee
  meal: {
    t: 6,
    still: 0.84,
    near: 1,
    bg: 'cafe',
    draw: (c) => {
      const lie = (n, x, d) => pt(n, x, 0, at(-55, 0, 1, STEEL(d, 2.2)), 90),
        cloth = mix(c.A[0], '#fffaf0', 0.66);
      return (
        table(c) +
        // a folded napkin
        P('M28 266L46 240H98L86 266Z', cloth, 1.7) +
        L('M34 262L50 243H93M62 241L52 265', 1.4, 0.6, mix(c.A[0], '#2a160b', 0.1)) +
        pt(
          'pl',
          176,
          256,
          `<ellipse cy="6" rx="98" ry="22" fill="#2a160b" opacity=".2"/>` +
            O(0, 0, 100, '#fbf6ea', 2.2, 25) +
            O(0, -1, 73, '#efe4cb', 1.3, 17) +
            F('M-30 3h5v2h-5ZM-8 8h4v2h-4ZM20 4h5v2h-5ZM36 -4h3v2h-3ZM4 -5h4v2h-4Z', '#b98a4e', 0.9) +
            // rice or mash in the middle, vegetables beside it
            pt(
              'e1',
              0,
              0,
              P('M-37 3Q-36 -20 -14 -25Q6 -33 24 -19Q38 -13 37 3Q18 11 0 11T-37 3Z', '#f8ecc9', 1.8) +
                L('M-20 -12q4 -5 9 -4M2 -20q5 -2 9 1M14 -8q5 -2 10 1M-10 0q5 -3 10 0', 1.4, 0.45),
            ) +
            pt(
              'e0',
              -38,
              4,
              [
                [-14, -4],
                [2, -7],
                [-6, 3],
                [12, 2],
              ]
                .map(([x, y]) => O(x, y, 8, '#dd8a3c', 1.5, 6.4) + O(x - 1, y - 1.4, 3.6, '#f0b565', 0.8, 2.4))
                .join(''),
            ) +
            pt(
              'e2',
              38,
              3,
              [
                [-12, 1, -34],
                [-2, -5, 8],
                [10, 1, 46],
                [2, 5, 88],
              ]
                .map(([x, y, r]) =>
                  at(x, y, 1, P('M0 7C-8 2 -7 -8 0 -13C7 -8 8 2 0 7Z', '#7f9c50', 1.5) + L('M0 5V-9', 1, 0.6), r),
                )
                .join(''),
            ) +
            // the cutlery lies in the plane of the plate
            `<g transform="scale(1 .4)">${
              lie(
                'fk',
                -124,
                'M0 -9H24Q34 -9 38 -3.4L108 -5Q115 -4 115 0T108 5L38 3.4Q34 9 24 9H0V5H19V1.8H0V-1.8H19V-5H0Z',
              ) + lie('kn', 124, 'M0 4Q5 -9 24 -9H58V-4.6L108 -6Q115 -5 115 -.6T108 5L58 3.4V4.6Z')
            }</g>`,
        ) +
        pt('cup', 322, 262, U(c, sm(c), { saucer: 1 }) + steam(0, -H[sm(c)] - 6, 2, 0.8), 0, 1.7, 0) +
        pt('hd', 400, 252, paw(c, 'flat', 1), 0, 1.4, 0)
      );
    },
    move(g, p) {
      [0, 1, 2].forEach((i) => {
        const k = span(p, 0.06 + i * 0.13, 0.15 + i * 0.13);
        g('e' + i, { s: Math.max(0.01, 1 - k), o: k < 1 ? 1 : 0 });
      });
      const done = span(p, 0.42, 0.52),
        b = span(p, 0.5, 0.64),
        d = span(p, 0.54, 0.8),
        off = span(p, 0.87, 1);
      g('fk', { x: 118 * done, y: -18 * done, r: -68 * done });
      g('kn', { x: -112 * done, y: 26 * done, r: -68 * done });
      g('pl', { x: -72 * b });
      g('cup', { x: lerp(236, 0, d), o: span(p, 0.53, 0.56) });
      g('hd', { x: lerp(236, 0, d) + 180 * off, y: -10 * Math.sin(off * Math.PI), o: d > 0 ? 1 : 0 });
    },
  },

  // ---- where and when
  region: {
    t: 5,
    still: 0.85,
    near: 1,
    draw: (c) => {
      const m = c.map,
        z = m && Math.min(300 / m.box[2], 214 / m.box[3]),
        T =
          m &&
          `translate(240 146) scale(${z.toFixed(2)}) translate(${(-m.box[0] - m.box[2] / 2).toFixed(2)} ${(-m.box[1] - m.box[3] / 2).toFixed(2)})`;
      return (
        P('M16 18Q120 8 240 18T464 16V282Q360 292 240 282T16 284Z', '#f1dfb4', 2.2) +
        L('M176 16V284M320 18V284', 1.5, 0.25) +
        (m
          ? `<g transform="${T}"><path d="${m.s}" fill="#d9c08a" stroke="${INK}" stroke-width="${(5 / z).toFixed(3)}" stroke-linejoin="round" opacity=".28" transform="translate(${(4 / z).toFixed(2)} ${(6 / z).toFixed(2)})"/><path d="${m.s}" fill="${mix(c.A[1], '#f3e3bf', 0.55)}" stroke="${INK}" stroke-width="${(2.2 / z).toFixed(3)}" stroke-linejoin="round" fill-rule="evenodd"/></g>`
          : '') +
        SPOTS(c)
          .map(
            ([x, y], i) =>
              pt(
                'p' + i,
                x,
                y,
                P(
                  'M0 0C-20 -26 -15 -46 0 -46S20 -26 0 0Z',
                  i ? (c.A[1] === c.A[0] ? '#41658a' : '#41658a') : '#a5382b',
                  2,
                ) + O(0, -31, 7, '#fbf1d8', 1.5),
                0,
                1,
                0,
              ) +
              pt(
                'c' + i,
                x + (i ? 44 : -44),
                y + 4,
                U(c, i ? big(c) : sm(c), { saucer: 1 }) + steam(0, -H[i ? big(c) : sm(c)] - 4, 1, 0.8),
                0,
                0.85,
                0,
              ),
          )
          .join('')
      );
    },
    move(g, p) {
      [0, 1].forEach((i) => {
        const e = span(p, 0.08 + i * 0.36, 0.24 + i * 0.36),
          b = span(p, 0.24 + i * 0.36, 0.38 + i * 0.36);
        g('p' + i, { y: -90 * (1 - e) - 8 * Math.sin(clamp((p - 0.24 - i * 0.36) / 0.1) * Math.PI), o: e });
        g('c' + i, { s: Math.max(0.01, b), o: b });
      });
    },
  },
  day: {
    t: 6.5,
    still: 0.5,
    near: 1,
    draw: (c) => {
      const X = [96, 240, 384];
      return (
        pt('dk', 0, 0, `<rect width="480" height="230" fill="#26325a"/>`, 0, 1, 0) +
        `<path d="M40 214Q240 -60 440 214" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="3 9" opacity=".5"/>` +
        table(c) +
        pt(
          'sun',
          0,
          0,
          `<circle r="25" fill="#f6c14a" stroke="${INK}" stroke-width="2"/>` +
            L(
              N(8, (i) => {
                const a = (i * Math.PI) / 4;
                return `M${q(Math.cos(a) * 31)} ${q(Math.sin(a) * 31)}L${q(Math.cos(a) * 40)} ${q(Math.sin(a) * 40)}`;
              }),
              5,
              1,
              '#d98a2e',
            ),
        ) +
        X.map((x, i) =>
          pt(
            'c' + i,
            x,
            262,
            U(c, i === 0 ? big(c) : sm(c), { saucer: 1 }) + steam(0, -H[i === 0 ? big(c) : sm(c)] - 4, 1, 0.8),
            0,
            1.25,
            0.4,
          ),
        ).join('') +
        X.map((x, i) =>
          at(
            x,
            285,
            1,
            P('M-37 -11H37V11H-37Z', '#fffaf0', 1.5) + words(0, 5, ['morning', 'midday', 'evening'][i], 14),
          ),
        ).join('')
      );
    },
    move(g, p) {
      const u = span(p, 0, 0.95),
        t = 0.08 + u * 0.84,
        x = (1 - t) * (1 - t) * 40 + 2 * t * (1 - t) * 240 + t * t * 440,
        y = (1 - t) * (1 - t) * 214 + 2 * t * (1 - t) * -60 + t * t * 214;
      g('sun', { x, y });
      g('dk', { o: 0.42 * smooth(0.72, 1, u) });
      [96, 240, 384].forEach((X, i) => {
        const on = clamp(1.3 - Math.abs(x - X) / 74);
        g('c' + i, { y: -12 * clamp(on), s: 1 + 0.1 * clamp(on), o: 0.42 + 0.58 * clamp(on) });
      });
    },
  },
  // the café closes. h: at that hour; day: on that day of the week; dusk: it gets dark meanwhile
  shut: {
    t: 5.5,
    still: 0.95,
    bg: 'front',
    draw: (c, o) => {
      const col = ['#8a5636', '#5f6f56', '#4f6473', '#8f4d3a'][c.seed % 4],
        page = (d, n) =>
          P('M-38 0H38V72H-38Z', '#fffaf0', 1.9) +
          P('M-38 0H38V17H-38Z', c.A[0], 1.9) +
          words(0, 53, d, 27, n ? '#a5382b' : INK);
      return (
        at(
          284,
          283,
          1,
          P('M-72 0V-226H72V0Z', mix(col, '#2a160b', 0.32), 2.2) +
            P('M-61 -2V-215H61V-2Z', col, 1.9) +
            F('M-61 -2V-215H-54V-2Z', '#ffe9c0', 0.22) +
            P('M-46 -94V-201H46V-94Z', '#f8dc98', 1.9) +
            F('M-20 -201H2L-24 -94H-46Z', '#fffaf0', 0.4) +
            P('M-46 -17V-79H46V-17Z', mix(col, '#2a160b', 0.18), 1.6) +
            P('M-36 -27V-69H36V-27Z', mix(col, '#ffe9c0', 0.08), 1.2) +
            P('M49 -106H57V-72H49Z', '#c99a4a', 1.2) +
            O(53, -82, 4.6, GOLD, 1.5),
        ) +
        pt('wn', 0, 0, F('M32 94H188V212H32ZM238 82H330V189H238Z', '#26304a', 0.8), 0, 1, 0) +
        L('M32 126H188M110 94V212', 5.4, 0.9) +
        L('M32 126H188M110 94V212', 3.4, 1, '#f3e7cb') +
        at(0, 0, 0.5, awning(c)) +
        // the evening leaves the two lit panes free
        (o.dusk
          ? pt(
              'dk',
              0,
              0,
              '<path d="M0 0H480V300H0ZM32 101V212H188V101ZM238 82V189H330V82Z" fill="#1b2546" fill-rule="evenodd"/>',
              0,
              1,
              0,
            )
          : '') +
        (o.day
          ? at(418, 58, 1, F('M-34 4H44V80H-34Z', '#2a160b', 0.16)) +
            at(418, 56, 1, page(o.day, 1)) +
            pt('d1', 418, 56, page(o.d1 || 'SAT')) +
            pt('d0', 418, 56, page(o.d0 || 'FRI')) +
            at(418, 56, 1, P('M-42 -9H42V3H-42Z', '#8a5636', 1.8) + O(0, -13, 3.6, GOLD, 1.3))
          : F('M388 104A34 34 0 0 0 458 104V112A36 36 0 0 1 388 112Z', '#2a160b', 0.16) + clock('k', 418, 98, 34)) +
        pt(
          'sg',
          284,
          90,
          L('M-38 30L0 0L38 30', 2.4, 1) +
            O(0, 0, 3, GOLD, 1.2) +
            pt('op', 0, 46, P('M-50 -18H50V18H-50Z', '#fbf1d8', 2) + words(0, 7.5, 'OPEN', 21, '#3f7a4a')) +
            pt('cl', 0, 46, P('M-50 -18H50V18H-50Z', '#a5382b', 2) + words(0, 7, 'CLOSED', 19, '#fbf1d8'), 0, 1, 0),
        )
      );
    },
    move(g, p, c, o) {
      const h = o.h ?? 21,
        u = span(p, 0, 0.6);
      g('km', { r: 720 * u });
      g('kh', { r: 30 * (h - 2 + 2 * u) });
      [
        ['d0', 0.06, 0.3],
        ['d1', 0.34, 0.58],
      ].forEach(([n, a, b]) => {
        const k = span(p, a, b);
        g(n, { r: 30 * k, x: 26 * k, y: 200 * k * k, o: 1 - span(p, b - 0.07, b) });
      });
      g('dk', { o: 0.5 * u });
      const a = span(p, 0.6, 0.68),
        b = span(p, 0.68, 0.76);
      g('op', { w: Math.max(0.01, 1 - a), o: a < 1 ? 1 : 0 });
      g('cl', { w: Math.max(0.01, b), o: a >= 1 ? 1 : 0 });
      g('sg', { r: wob(p, 5) * 6 * blip(p, 0.64, 0.98) });
      g('wn', { o: span(p, 0.78, 0.92) });
    },
  },
  farm: {
    t: 6,
    still: 0.6,
    bg: 'street',
    draw: (c) =>
      F('M-10 246Q120 226 240 242T490 236V310H-10Z', '#7f8f4a') +
      L('M-10 246Q120 226 240 242T490 236', 2, 0.7) +
      at(-14, 68, 1.06, Pieces.coffeeTree(c.seed)[2]) +
      at(182, 86, 1, Pieces.coffeeTree(c.seed + 3)[2]) +
      O(402, 249, 50, '#5a3420', 1.9, 8) +
      TWIG.map(([x, y], i) => pt('k' + i, x, y, leaves(i), 0, 1)).join('') +
      TWIG.map(([x, y], i) => pt('t' + i, x, y, card('red', 'translate(0 24) scale(1.350)'), 0, 1)).join(
        '',
      ) /* the red paper tags of the farm; the basket's front hides their lower half later */ +
      at(
        402,
        288,
        1.5,
        P('M-34 -26A34 5.4 0 0 0 34 -26L26 4H-26Z', '#c79a5e', 1.9) +
          L('M-31 -13Q0 -8 31 -13M-28.5 -4Q0 0 28.5 -4M-16 -21.5L-12 4M0 -20.6V4M16 -21.5L12 4', 1.3, 0.55),
      ) +
      pt('hd', 300, 150, paw(c, 'tip', 1), 0, 1.3),
    move(g, p) {
      const u = clamp(p / 0.94) * 3,
        i = Math.min(2, Math.floor(u)),
        f = u - i,
        a = smooth(0, 0.34, f),
        b = smooth(0.46, 0.8, f),
        at = [
          [0, 0],
          [-46, 34],
          [22, 46],
        ],
        S = at[i],
        T0 = i ? at[i - 1] : [160, -40],
        x = lerp(i ? 92 : T0[0], S[0], a),
        y = lerp(i ? 74 : T0[1], S[1], a),
        X = lerp(x, 92, b),
        Y = lerp(y, 74, b) - 40 * Math.sin(b * Math.PI);
      g('hd', { x: X, y: Y });
      const tug = clamp((f - 0.3) / 0.5),
        wob = 16 * Math.sin(tug * Math.PI * 4) * (1 - tug);
      TWIG.forEach(([tx, ty], j) => {
        g('k' + j, { r: j === i ? wob : 0 });
        const R = [
            [382, 224, -10],
            [402, 221, 3],
            [422, 225, 12],
          ][j],
          d = j < i ? 1 : j > i ? 0 : smooth(0.8, 0.97, f),
          held = j === i && b > 0;
        g('t' + j, {
          x: lerp(held ? X - S[0] : 0, R[0] - tx, d),
          y: lerp(held ? Y - S[1] : 0, R[1] - ty, d),
          r: lerp(j === i ? wob * 0.7 : 0, R[2], d),
        });
      });
    },
  },

  // ---- once only, or nearly
  chew: {
    t: 5,
    still: 0.7,
    near: 1,
    draw: (c, o) =>
      table(c) +
      at(
        178,
        264,
        1.7,
        P('M-50 -26H50Q46 0 18 4H-18Q-46 0 -50 -26Z', '#a8683a', 2) +
          heap(0, -26, 46, 20, o.raw ? '#7a3a28' : '#6b3a1c', 1.5, 22),
      ) +
      pt('it', 186, 196, grit(0, 2, 9, 6, 9, o.raw ? '#7a3a28' : '#6b3a1c', 5, 1), 0, 1, 0) +
      pt('hd', 194, 194, paw(c, 'tip', 1), 0, 1.4),
    move(g, p) {
      const a = span(p, 0.05, 0.35),
        b = span(p, 0.46, 0.84),
        X = lerp(300, 0, a) + 110 * b,
        Y = lerp(-50, 6, a) - 100 * b;
      g('hd', { x: X, y: Y });
      g('it', { x: X, y: Y, o: span(p, 0.4, 0.44) });
    },
  },
  clink: {
    t: 5.5,
    still: 0.75,
    near: 1,
    bg: 'cafe',
    draw: (c) =>
      table(c) +
      line('st', 7, WHITE) +
      pt('cup', 268, 264, cup('g', '', { cut: 1, fill: 0.3 }), 0, 1.7) +
      [0, 1, 2]
        .map((i) =>
          pt(
            'r' + i,
            316,
            168,
            L(`M${10 + i * 12} ${-14 - i * 8}q${10 + i * 4} ${14 + i * 8} 0 ${28 + i * 16}`, 4, 1, '#a5382b'),
            0,
            1,
            0,
          ),
        )
        .join('') +
      pt('sp', 326, 172, spooned(c), 0, 1.25) +
      pt('pot', 88, 84, heldPot(c, 1.7, 'kettle'), 0, 1, 0),
    move(g, p, c) {
      const w = blip(p, 0.06, 0.46, 0.05),
        k = Math.max(0, wob(p, 9)) * w;
      g('sp', { x: -20 * k + 260 * span(p, 0.5, 0.66), r: -8 * k });
      [0, 1, 2].forEach((i) => g('r' + i, { x: 10, o: w * Math.max(0, wob(p - 0.01 - i * 0.012, 9)) }));
      g.o('pot', span(p, 0.42, 0.48));
      pour(g, 'pot', c, blip(p, 0.46, 0.96, 0.13), rim(c, 'g', 268, 264, 1.7), { kind: 'kettle', x: -220, lift: 46 });
      const f = span(p, 0.62, 0.88);
      g.level('cup', lerp(0.3, 0.86, f), mix(COFFEE, '#d9b083', f));
    },
  },
  buzz: {
    t: 5,
    still: 0.3,
    near: 1,
    bg: 'cafe',
    draw: (c) => {
      return (
        table(c) +
        pt(
          'bz',
          220,
          236,
          P('M-56 6V-6Q-56 -20 0 -20T56 -6V6Q56 22 0 22T-56 6Z', '#2f2c2b', 2) +
            O(0, -6, 52, '#4a4645', 1.6, 14) +
            N(10, (i) => {
              const a = (i / 10) * 6.283;
              return `<circle cx="${q(Math.cos(a) * 40)}" cy="${q(-6 + Math.sin(a) * 10)}" r="4" fill="${i % 2 ? '#ff6a4a' : '#ffd27a'}"/>`;
            }) +
            words(0, 0, '27', 18, '#fbf1d8'),
          0,
          1.3,
        ) +
        [-1, 1]
          .map((s) =>
            pt(
              'w' + s,
              220 + s * 92,
              230,
              L(`M0 -22q${s * 14} 22 0 44M${s * 16} -30q${s * 20} 30 0 60`, 5, 1, '#a5382b'),
              0,
              1,
              0,
            ),
          )
          .join('') +
        pt('cup', 330, 262, U(c, 'p', { band: c.A[0] }), 0, 1.5, 0) +
        pt('gf', 330, 262, fit(c, 'p').join(''), 0, 1.5, 0)
      );
    },
    move(g, p) {
      const w = blip(p, 0.05, 0.5, 0.05);
      g('bz', { x: wob(p, 26) * 5 * w - 330 * span(p, 0.54, 0.7), r: wob(p, 26) * 2.5 * w });
      g('w-1', { o: w * (0.5 + 0.5 * wob(p, 13)) });
      g('w1', { o: w * (0.5 + 0.5 * wob(p, 13)) });
      g('cup', { y: -30 * (1 - span(p, 0.64, 0.76)), o: span(p, 0.64, 0.7) });
      const a = span(p, 0.74, 0.94);
      g('gf', { x: lerp(260, 0, a), y: lerp(40, 0, a), o: span(p, 0.72, 0.76) });
    },
  },
  stamp: {
    t: 6,
    still: 0.85,
    near: 1,
    bg: 'cafe',
    draw: (c, o) =>
      table(c) +
      `<g transform="translate(206 176) rotate(-4)">${
        P('M-150 -84H150V84H-150Z', '#fbf1d8', 2.2) +
        (Signs.hasBorder(c.iso) ? `<g transform="translate(-144 -78)">${Signs.strip(c.iso, 288, 18)}</g>` : '') +
        N(10, (i) => {
          const x = -112 + (i % 5) * 56,
            y = -18 + Math.floor(i / 5) * 58;
          return (
            O(x, y, 22, '#efe2c4', 1.5) +
            (i < 8
              ? o.lids
                ? O(x, y, 20, ['#8fb8c4', '#d9a45c', '#a9c08a', '#d98a7a'][i % 4], 1.5) +
                  `<g transform="translate(${x} ${y})">${icon(['cup', 'sun', 'home', 'heart', 'bean', 'smile', 'note', 'cup'][i], '#5a3420', 0.72)}</g>`
                : `<g transform="translate(${x} ${y}) rotate(${((i * 37) % 30) - 15})">${icon('bean', '#a5382b', 1)}</g>`
              : '')
          );
        })
      }</g>` +
      [0, 1]
        .map((i) =>
          pt(
            'm' + i,
            268 + i * 56,
            216 - i * 4,
            o.lids
              ? O(0, 0, 20, ['#c9a0b4', '#8fa6c4'][i], 1.5) + icon(i ? 'home' : 'cup', '#5a3420', 0.72)
              : icon('bean', '#a5382b', 1),
            0,
            1,
            0,
          ),
        )
        .join('') +
      pt(
        'hd',
        268,
        190,
        o.lids
          ? paw(c, 'tip', 1, O(-14, 2, 20, '#c9a0b4', 1.6))
          : at(
              0,
              -28,
              1,
              paw(
                c,
                'mug',
                1,
                P('M-7 34H7V-34Q7 -44 0 -44T-7 -34Z', WOOD, 1.7) + P('M-20 34H20V46H-20Z', '#3a3634', 1.7),
              ),
            ),
        0,
        1.25,
      ),
    move(g, p) {
      const u = clamp(p / 0.84) * 2,
        i = Math.min(1, Math.floor(u)),
        f = u - i,
        X = i * 56 + lerp(i ? -56 : 220, 0, smooth(0, 0.36, f)) + 260 * span(p, 0.86, 1),
        d = Math.sin(clamp((f - 0.36) / 0.4) * Math.PI);
      g('hd', { x: X, y: -26 + 24 * d });
      [0, 1].forEach((j) => g('m' + j, { o: j < i || (j === i && f > 0.56) ? 1 : 0 }));
    },
  },
  pull: {
    t: 5.5,
    still: 0.27,
    near: 1,
    draw: (c, o) => {
      const col = o.c || '#8a5230',
        J =
          L('M22 -16C46 -20 46 20 22 16', 8, 1) +
          L('M22 -16C46 -20 46 20 22 16', 4.6, 1, '#c3cac8') +
          STEEL('M-26 24Q-34 -4 -24 -26H24Q34 -4 26 24Q0 32 -26 24Z') +
          O(0, -26, 24, col, 1.8, 6),
        S = at(30, -1, 1, paw(c, 'mug', 1, at(-30, 1, 1, J)));
      return (
        line('st', 7, col) +
        pt('lo', 196, 250, mirror(S), 0, 1.15) +
        pt('hi', 300, 200, S, 0, 1.15) +
        table(c, { y: 282 })
      );
    },
    move(g, p) {
      const e = Math.max(blip(p, 0.06, 0.46, 0.12), blip(p, 0.54, 0.94, 0.12)),
        Y = -128 * e,
        a = -72 * smooth(0.35, 0.8, e);
      g('hi', { x: -10 * e, y: Y, r: a });
      g('lo', { x: 10 * e, y: 0 });
      const r = (a * Math.PI) / 180,
        x = 300 - 10 * e + (-24 * Math.cos(r) + 28 * Math.sin(r)) * 1.15,
        y = 200 + Y + (-24 * Math.sin(r) - 28 * Math.cos(r)) * 1.15;
      g.path('st', e > 0.82 ? `M${q(x)} ${q(y)}Q${q(x - 14)} ${q(y + 40)} 208 224` : null);
    },
  },
};
const SHARE = (c, o) =>
  at(
    0,
    0,
    0.62,
    o.mate
      ? P('M-15 -46C-15 -20 -9 -4 5 0C14 -10 15 -26 15 -46Z', '#6b4a2c', 1.8) +
          O(0, -46, 15, '#cfd4d2', 1.5, 4.5) +
          O(0, -46, 11, '#8c9a4a', 1, 3.2) +
          L('M5 -46L15 -78', 5, 1) +
          L('M5 -46L15 -78', 2.8, 1, '#d9dcda')
      : U(c, sm(c)),
  );
const kindOf = (c, o) => o.pot || (o.cone || o.glass ? 'kettle' : c.kind),
  POUR0 = (k) => (k === 'cezve' ? [66, 178] : k === 'press' ? [84, 204] : potOn(142, 236, 1.7, k) || [98, 186]);
const SPOTS = (c) => {
  const p = c.d.region ? c.seed : 1,
    f = (a, b) => [240 + a * 104, 150 + b * 56];
  return p % 3 === 0
    ? [f(-0.55, 0.5), f(0.6, -0.1)]
    : p % 3 === 1
      ? [f(-0.6, -0.05), f(0.5, 0.7)]
      : [f(-0.35, 0.75), f(0.55, 0.1)];
};
setActs(ACT);
