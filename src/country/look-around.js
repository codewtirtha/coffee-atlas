// "Look around": two more small scenes in the manner of the customs. A kitchen at home with the
// things that the research names for that country, and somebody at work in the clothes it
// describes. What stands where comes from data/look-around.json.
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
  smooth,
  lerp,
  mix,
  TY,
  pt,
  at,
  who,
  table,
  bar,
  flame,
  lift,
  blip,
  icon,
  potArt,
  acts,
} from '../customs/custom-scenes.js';
import '../customs/gestures.js'; // sets the list of scenes that this file adds to
import { bite } from '../art/snacks.js';
import { HOLD } from '../history/cutouts.js';
import * as Pieces from '../history/cutouts.js';
import * as Signs from '../art/emblems.js';
import { grit } from '../art/coffee-heaps.js';

const STEEL = '#c3c7c6',
  GLASS = '#dfece8',
  DARK = '#2f2c2b',
  WOOD = '#8f5d37',
  CREAM = '#fbf1d8',
  BREW = '#4a2513',
  COPPER = '#b9682f',
  H = { b: 38, d: 40, m: 62, g: 74, h: 60, p: 80, w: 46, e: 48, t: 58, c: 42, o: 34 };
const R = (x, y, w, h, f, r = 2, s = 1.8) =>
  `<rect x="${q(x)}" y="${q(y)}" width="${q(w)}" height="${q(h)}" rx="${r}" fill="${f}" stroke="${INK}" stroke-width="${s}"/>`;
const wob = (p, n) => Math.sin(p * Math.PI * 2 * n);
const own = (c, dish = 1) => cup(c.own, c.ware, { band: c.band, saucer: dish && /[dg]/.test(c.own) });
const sip = (c) => at(0, Math.max(0, H[c.own] - 42) * 0.6, 0.6, own(c, 0)); // a tall glass is held at its middle
const jug = (x, y) =>
  at(
    x,
    y,
    1,
    P('M-15 0L-13 -20H-15L-19 -26H13L15 0Z', GLASS, 1.5) +
      F('M-14 -2L-12.5 -15H12.5L14 -2Z', BREW) +
      L('M14 -20q11 0 9 9t-9 6', 2.4, 1),
  );

// ---- the things of a kitchen: [half its width, how high, drawing], standing on 0,0
const THING = {
  drip: (c) => [
    32,
    86,
    R(-30, -7, 60, 7, DARK, 2) +
      P('M10 -7V-62H30V-7Z', mix(c.A[0], '#fff4df', 0.35), 1.8) +
      P('M-30 -84H26Q30 -84 30 -79V-58H-30Z', mix(c.A[0], '#fff4df', 0.35), 1.9) +
      P('M-24 -58H4L-3 -46H-17Z', DARK, 1.5) +
      jug(-9, -7) +
      L('M-22 -74H8', 2, 0.45) +
      O(20, -48, 2.6, '#d9502f', 0.8),
  ],
  caps: (c) => [
    25,
    68,
    R(-22, -6, 46, 6, DARK, 2) +
      P('M0 -6V-46Q0 -66 16 -66Q25 -66 25 -52V-6Z', c.A[1], 1.9) +
      P('M-16 -46Q-16 -66 4 -66H16V-44H-16Z', mix(c.A[1], '#ffffff', 0.22), 1.8) +
      R(-11, -44, 9, 6, STEEL, 1, 1.2) +
      at(-7, -6, 0.42, own(c)) +
      L('M-10 -57H8', 2, 0.5),
  ],
  auto: (c) => [
    33,
    92,
    R(-32, -86, 64, 86, '#4a4c50', 5, 2) +
      P('M-20 -86L-24 -96H24L20 -86Z', GLASS, 1.6, 'fill-opacity=".85"') +
      F('M-20 -87L-22 -93H22L20 -87Z', '#5a2f18') +
      R(-24, -78, 48, 18, '#8fb8c4', 2, 1.3) +
      O(-12, -69, 3, CREAM, 0.8) +
      O(0, -69, 3, CREAM, 0.8) +
      O(12, -69, 3, CREAM, 0.8) +
      R(-22, -52, 44, 44, '#2a2a2c', 2, 1.3) +
      R(-6, -52, 12, 12, STEEL, 1, 1.2) +
      at(0, -10, 0.5, own(c)),
  ],
  esp: (c) => [
    36,
    74,
    R(-34, -7, 68, 7, DARK, 2) +
      P('M-32 -62H32V-40H-32Z', c.A[0], 1.9) +
      R(-34, -70, 68, 9, STEEL, 3, 1.6) +
      P('M12 -40H32V-7H12Z', mix(c.A[0], '#2a1a12', 0.2), 1.7) +
      R(-20, -42, 20, 8, STEEL, 2, 1.3) +
      P('M-12 -35L-32 -29L-30 -25L-8 -31Z', WOOD, 1.2) +
      at(-10, -7, 0.46, own(c)) +
      O(20, -51, 5, CREAM, 1.1) +
      [-20, -4, 12].map((x) => at(x, -70, 0.3, cup('d', '#fffaf0', {}))).join(''),
  ],
  egr: (c) => [23, 62, `<g transform="scale(.82)">${ON.grinder2(c.A[0], 2005)[1]}</g>`],
  hand: (c) => [24, 60, ON.handmill(c.A[0], 2005)[1]],
  v60: () => [27, 60, ON.filter()[1]],
  press: () => [30, 76, `<g transform="translate(4 0) scale(.82)">${ON.press()[1]}</g>`],
  kettle: (c) => [38, 62, `<g transform="translate(-6 0) scale(.94)">${ON.kettle(c.A[0], 2005)[1]}</g>`],
  goose: () => [
    40,
    62,
    `<g transform="translate(-8 0)">${P('M-22 0L-17 -36H17L22 0Z', STEEL, 1.9) + O(0, -36, 14, '#dfe3df', 1.5, 4) + O(0, -42, 3.6, DARK, 1.1) + L('M20 -10Q34 -12 32 -34Q31 -48 44 -48', 6.4, 1) + L('M20 -10Q34 -12 32 -34Q31 -48 44 -48', 3.6, 1, STEEL) + L('M-16 -32Q-40 -34 -34 -8', 5.6, 1) + L('M-16 -32Q-40 -34 -34 -8', 3, 1, WOOD)}</g>`,
  ],
  jar: (c) => [
    20,
    58,
    P('M-19 0V-34Q-19 -42 -13 -43H13Q19 -42 19 -34V0Z', '#e4efea', 1.8) +
      F('M-17 -1.5V-26Q0 -21 17 -26V-1.5Z', '#5a3018') +
      P('M-15 -43H15V-54H-15Z', c.A[0], 1.6) +
      R(-14, -24, 28, 16, CREAM, 1, 1.1) +
      `<g transform="translate(0 -16)">${icon('bean', '#6b3a1c', 0.42)}</g>`,
  ],
  sticks: (c) => [
    26,
    58,
    [-12, -4, 4, 12]
      .map((x, i) =>
        at(x, -10, 1, P('M-4 0V-44H4V0Z', i % 2 ? c.A[1] : c.A[0], 1.4) + F('M-3 -30H3V-14H-3Z', CREAM), -12 + i * 8),
      )
      .join('') +
      P('M-20 0L-22 -28H22L20 0Z', '#d0a56a', 1.8) +
      `<g transform="translate(0 -14)">${icon('bean', '#6b3a1c', 0.5)}</g>`,
  ],
  sugar: () => [20, 28, ON.sugar()[1]],
  milk: () => [
    19,
    46,
    P('M-14 0Q-20 -16 -12 -30L-17 -40Q-4 -46 13 -40L11 -30Q19 -16 13 0Z', '#fffdf5', 1.8) +
      O(-2, -40, 11, '#fffaf0', 1.2, 3) +
      L('M12 -34q13 0 11 12t-9 9', 2.8, 1),
  ],
  can: () => [
    16,
    42,
    P('M-15 0V-38H15V0Q0 6 -15 0Z', '#3d6fa0', 1.8) +
      O(0, -38, 15, '#cfd4d2', 1.5, 4.5) +
      F('M-14 -28H14V-10Q0 -6 -14 -10Z', CREAM) +
      P('M0 -26C-6 -18 -5 -13 0 -13C5 -13 6 -18 0 -26Z', '#fffdf5', 1.2),
  ],
  mug: (c) => [
    22,
    44,
    `<g transform="scale(.72)">${cup('m', c.own === 'm' ? c.ware : mix(c.A[1], '#fffaf0', 0.55), {})}</g>`,
  ],
  cup: (c) => [/[dg]/.test(c.own) ? 27 : 22, H[c.own] * 0.74, `<g transform="scale(.74)">${own(c)}</g>`],
  glass: () => [17, 50, `<g transform="scale(.68)">${cup('g', '', { fill: 0.8, drink: '#b98a5a' })}</g>`],
  water: () => [17, 50, `<g transform="scale(.66)">${cup('g', '', { fill: 0.8, drink: '#cfe6ea' })}</g>`],
  thermos: (c) => [
    20,
    88,
    P('M-16 0V-62Q-16 -70 -9 -72H9Q16 -70 16 -62V0Q0 5 -16 0Z', c.A[0], 1.9) +
      P('M-16 -16V-8Q0 -2 16 -8V-16Q0 -10 -16 -16ZM-16 -56V-50Q0 -44 16 -50V-56Q0 -50 -16 -56Z', STEEL, 1.2) +
      P('M-10 -72V-86H10V-72Z', STEEL, 1.7) +
      L('M16 -54Q30 -52 28 -32T16 -14', 3.4, 1) +
      F('M-12 -4V-60H-8V-3Z', '#ffffff', 0.35),
  ],
  sock: () => [28, 86, ON.sock()[1]],
  cone: () => [28, 86, ON.sock()[1]],
  phin: () => [
    19,
    76,
    `<g transform="scale(.7)">${cup('g', '', { fill: 0.42 })}</g>` +
      P('M-19 -52H19V-55H-19Z', STEEL, 1.3) +
      P('M-12 -55V-70H12V-55Z', STEEL, 1.7) +
      O(0, -71, 13, '#dfe3df', 1.4, 3.4) +
      O(0, -75, 3, DARK, 1) +
      L('M0 -51V-36', 1.8, 0.9, BREW),
  ],
  inf: () => [
    19,
    72,
    P('M-16 0V-32H16V0Z', STEEL, 1.8) +
      P('M-14 -32V-62H14V-32Z', '#d6d9d6', 1.8) +
      P('M-15 -62Q0 -74 15 -62Z', STEEL, 1.6) +
      O(0, -71, 3, DARK, 1) +
      L('M-16 -26H16M-14 -56H14', 1.3, 0.5) +
      F('M-11 -4V-28H-6V-4Z', '#ffffff', 0.5),
  ],
  mortar: () => [
    28,
    74,
    L('M7 -34L22 -72', 9, 1) +
      L('M7 -34L22 -72', 6, 1, '#a87a4c') +
      P('M-24 -44H24Q25 -20 11 -14L17 0H-17L-11 -14Q-25 -20 -24 -44Z', '#7a4a2a', 1.9) +
      O(0, -44, 24, '#4a2a18', 1.6, 6) +
      F('M-18 -44Q0 -49 18 -44Q0 -39 -18 -44Z', '#5a2f18'),
  ],
  bag: (c) => [
    22,
    60,
    P('M-20 0L-18 -56H18L20 0Z', '#d0a56a', 1.8) +
      P('M-18 -56L-15 -63H15L18 -56Z', '#b98b52', 1.5) +
      (Signs.hasBorder(c.iso)
        ? `<g transform="translate(-18.5 -20)">${Signs.strip(c.iso, 37, 11)}</g>`
        : F('M-18.5 -20h37v10h-37z', c.A[0])) +
      O(0, -37, 10, CREAM, 1.3) +
      `<g transform="translate(0 -37)">${icon('bean', '#6b3a1c', 0.48)}</g>`,
  ],
  bread: () => [
    32,
    30,
    O(0, -1, 32, '#f8f2e3', 1.8, 7) + O(0, -3, 23, '#efe4cb', 1, 4.5) + at(0, -4, 0.9, bite('bun')),
  ],
  scale: () => [28, 11, P('M-27 0L-25 -9H25L27 0Z', '#3a3a3e', 1.7) + R(-10, -7, 20, 5, '#a9d0c2', 1, 0.8)],
  samovar: () => [30, 92, ON.samovar()[1]],
  cezve: () => [36, 46, `<g transform="translate(-12 0) scale(.94)">${ON.cezve()[1]}</g>`],
  moka: () => [24, 72, ON.moka()[1]],
  jebena: () => [32, 72, ON.jebena()[1]],
  dallah: () => [36, 76, ON.dallah()[1]],
  pot: (c) => [30, 62, ON.pot(c.A[0], 2005)[1]],
  books: (c) => [32, 36, ON.book(c.A[0], 2005)[1]],
  beans: () => [
    21,
    58,
    P('M-20 0V-38Q-20 -46 -13 -47H13Q20 -46 20 -38V0Z', '#e4efea', 1.8) +
      F('M-18 -1.5V-33H18V-1.5Z', '#7a4522') +
      grit(0, -17, 16, 14, 46, '#3a1d0d', 1.7, 0.6) +
      L('M-18 -33Q0 -36 18 -33', 1.4, 0.7) +
      R(-15, -55, 30, 8, WOOD, 2, 1.5),
  ],
  spice: () => [
    19,
    50,
    P('M-13 0L-15 -30H15L13 0Z', '#c98a5a', 1.7) +
      [-8, -1, 6].map((x, i) => at(x, -22, 1, P('M-2.6 0V-28H2.6V0Z', '#8a4a24', 1.2), -10 + i * 11)).join('') +
      L('M-14 -20H14', 2, 0.5),
  ],
  strainer: (c) => [
    30,
    58,
    `<g transform="scale(.66)">${cup('m', '#fbf6ea', {})}</g>` +
      P('M-20 -44H20Q18 -26 0 -24Q-18 -26 -20 -44Z', '#d9d9d2', 1.6) +
      L('M-14 -42L-6 -26M-5 -44L0 -25M5 -44L4 -26M14 -42L8 -28M-18 -37H18M-14 -31H14', 0.9, 0.5) +
      L('M20 -44L42 -52', 4.6, 1) +
      L('M20 -44L42 -52', 2.2, 1, WOOD),
  ],
  rice: () => [
    30,
    50,
    P('M-28 0Q-34 -20 -26 -36H26Q34 -20 28 0Z', '#f3efe4', 1.9) +
      P('M-26 -36Q0 -54 26 -36Z', STEEL, 1.7) +
      O(0, -45, 4, DARK, 1.1) +
      R(-9, -16, 18, 11, '#5a5a5c', 2, 1.2) +
      O(0, -10.5, 2.6, '#d9502f', 0.8),
  ],
  essence: () => [
    15,
    50,
    P('M-13 0V-26Q-13 -33 -6 -36V-44H6V-36Q13 -33 13 -26V0Z', GLASS, 1.7) +
      F('M-11.5 -1.5V-26Q-11 -31 -5 -34H5Q11 -31 11.5 -26V-1.5Z', '#2a1209') +
      P('M-6 -44H6V-50H-6Z', '#b98b52', 1.3),
  ],
  blossom: () => [
    15,
    60,
    P('M-12 0V-34Q-12 -42 -5 -45V-54H5V-45Q12 -42 12 -34V0Z', '#dcebe8', 1.7) +
      R(-10, -28, 20, 18, CREAM, 1, 1) +
      [0, 72, 144, 216, 288]
        .map(
          (a) =>
            `<ellipse cx="0" cy="-23.5" rx="2.2" ry="4" fill="#fffdf5" stroke="${INK}" stroke-width=".7" transform="rotate(${a} 0 -19)"/>`,
        )
        .join('') +
      O(0, -19, 1.9, '#e9b03a', 0.7) +
      P('M-5 -54H5V-60H-5Z', '#b98b52', 1.2),
  ],
};
// what stands on the fire
const POT = {
  moka: () => ON.moka()[1],
  cezve: () => ON.cezve()[1],
  kettle: (c) => ON.kettle(c.A[0], 2005)[1],
  pot: (c) => ON.pot(c.A[0], 2005)[1],
  dallah: () => ON.dallah()[1],
  jebena: () => ON.jebena()[1],
  sauce: () =>
    P('M-26 -30H26L24 0H-24Z', STEEL, 1.9) +
    O(0, -30, 26, '#dfe3df', 1.6, 6.5) +
    O(0, -29.5, 21, BREW, 1.2, 4.6) +
    L('M25 -25L58 -32', 6, 1) +
    L('M25 -25L58 -32', 3.4, 1, DARK),
  pan: () =>
    O(0, -6, 34, '#4a4442', 1.9, 9) +
    O(0, -9, 28, '#2f2a28', 1.2, 6) +
    O(0, -9, 23, '#7a4522', 1, 4.4) +
    grit(0, -9, 21, 3.4, 24) +
    L('M32 -8L64 -17', 7, 1) +
    L('M32 -8L64 -17', 4.2, 1, DARK),
  olla: () =>
    P('M-18 0Q-38 -20 -22 -42H22Q38 -20 18 0Z', '#a85a34', 1.9) +
    O(0, -42, 22, '#8a4526', 1.6, 6) +
    O(0, -41.5, 17, BREW, 1.1, 4) +
    L('M-26 -34q-14 2 -8 16M26 -34q14 2 8 16', 3.4, 1) +
    L('M-22 -14Q0 -8 22 -14', 2.2, 0.7, '#f0d08a'),
};
const TALL = { moka: 72, cezve: 40, kettle: 62, pot: 62, dallah: 70, jebena: 72, sauce: 34, pan: 14, olla: 46 };
const blue = (x, y) =>
  `<g transform="translate(${x} ${y})"><g class="ax-fl">${[-22, -11, 0, 11, 22].map((i) => P(`M${i} 0Q${i - 5} -5 ${i} -13Q${i + 5} -5 ${i} 0Z`, '#5f9fd0', 0.8)).join('')}</g></g>`;
const FIRE = {
  // [where the pot stands above the base line, drawing behind the pot, drawing in front]
  gas: [
    19,
    P('M-70 0L-62 -9H62L70 0V7H-70Z', '#d8dad5', 1.9) +
      L('M-34 -11H34', 4.6, 1) +
      blue(0, -8) +
      L('M-34 -18H34M-30 -18V-9M30 -18V-9', 3.4, 1),
    [-50, 50].map((x) => O(x, 2.5, 3.6, DARK, 1, 2.6)).join(''),
  ],
  elec: [
    11,
    P('M-70 0L-62 -9H62L70 0V7H-70Z', '#d8dad5', 1.9) + O(0, -8, 32, '#4a4442', 1.7, 5) + O(0, -9, 23, '#c2562c', 1, 3),
    [-50, 50].map((x) => O(x, 2.5, 3.6, DARK, 1, 2.6)).join(''),
  ],
  camp: [
    30,
    P('M-34 0H34L28 -14H-28Z', '#3f7480', 1.9) + blue(0, -14) + L('M-30 -28H30M-26 -28L-22 -12M26 -28L22 -12', 3.6, 1),
    O(22, -6, 4, '#c2562c', 1.1),
  ],
  wood: [
    40,
    flame(0, -2, 0.82),
    [-44, 40]
      .map((x, i) =>
        P(
          `M${x - 18} 4Q${x - 20} -24 ${x - 4} -${32 + i * 3}Q${x + 18} -36 ${x + 20} -10Q${x + 20} 4 ${x + 8} 7Z`,
          i ? '#a29b8b' : '#b9b3a4',
          1.9,
        ),
      )
      .join(''),
  ],
  coal: [
    38,
    '',
    P('M-38 2L-30 -34H30L38 2Q0 12 -38 2Z', '#a85a34', 2) +
      O(0, -34, 30, '#4a2a1c', 1.7, 7) +
      N(9, (i) => O(-18 + ((i * 11) % 38), -35 + (i % 3) * 2.2, 5, i % 2 ? '#e0672c' : '#3a2a24', 1, 3)) +
      P('M-12 -4Q-12 -18 0 -18T12 -4Z', '#2a1a14', 1.5) +
      F('M-8 -5Q-7 -13 0 -13T8 -5Z', '#e58a3a') +
      L('M-34 -14H-18M18 -14H34', 1.6, 0.5),
  ],
};

// ---- the worktop and the floor
const X1 = 458;
function shelf(c, L0, x0, x1, y) {
  // sets the things side by side, as large as the space allows
  const T = L0.map((k) => (THING[k] || THING.cup)(c)),
    w = T.reduce((s, t) => s + t[0] * 2, 0),
    gap = 9,
    k = Math.min(1.42, (x1 - x0 - gap * (T.length - 1)) / w),
    rest = x1 - x0 - w * k,
    g = Math.min(26, rest / Math.max(1, T.length - 1));
  let x = x0 + Math.max(0, (rest - g * (T.length - 1)) / 2),
    last = 0;
  const s = T.map((t, i) => {
    const X = x + t[0] * k;
    last = X;
    x += t[0] * 2 * k + g;
    return (
      at(X, y + (i % 2 ? 5 : 0), k, t[2]) +
      (L0[i] === 'cup' || L0[i] === 'mug' ? steam(X, y - t[1] * k - 4, 1, 0.55) : '')
    );
  }).join('');
  return [s, last, k];
}
// the crossed legs of somebody who sits on the ground, the middle of the waist at x, 0
const crossed = (p, x) => {
  const s = p.spec,
    gown = /^(gown|dress|hubbard|boubou|kaftan)$/.test(s.g || ''),
    skirt = gown || /^(skirt|wrapskirt|sarong)$/.test(s.l || ''),
    cloth = gown ? s.c : s.d || '#4a5a6a',
    part = (d) => P(d, cloth, 1.8) + `<path d="${d}" fill="url(#fk-arm)"/>`,
    foot = (d) => P(d, p.skin, 1.5);
  return at(
    x,
    0,
    1,
    skirt
      ? part(
          'M-27 -8C-52 -8 -80 10 -87 25C-90 34 -80 38 -62 38Q0 46 62 38C80 38 90 34 87 25C80 10 52 -8 27 -8Q0 -2 -27 -8Z',
        ) +
          L(
            'M-20 -2C-40 4 -60 16 -70 30M-8 2C-20 12 -30 24 -34 38M22 -2C42 4 60 16 70 30M10 2C20 12 30 24 34 38M0 4C1 14 1 26 0 40',
            1.2,
            0.4,
          )
      : part('M4 -8C34 -8 68 6 83 21C90 30 84 37 70 37C44 37 16 32 -8 25L-6 4Z') +
          foot('M-46 34C-47 28 -40 25 -31 27L-14 31C-10 34 -12 39 -19 40C-31 42 -43 41 -46 34Z') +
          L('M60 14C68 19 74 25 76 31M22 6C30 10 36 14 40 20', 1.2, 0.45) +
          part('M-4 -8C-34 -8 -68 6 -83 21C-90 30 -84 37 -70 37C-42 38 -12 34 16 26C24 18 18 6 6 -2Z') +
          foot('M47 35C48 29 41 25 32 26L14 28C9 31 11 38 18 40C30 43 44 42 47 35Z') +
          L('M-60 14C-68 19 -74 25 -76 31M-22 6C-30 10 -36 14 -40 20M-2 28C6 26 12 22 14 17', 1.2, 0.45),
  );
};
const kitchen = {
  t: 6,
  still: 0.1,
  draw: (c, o) => {
    const [fire, pot, items] = o.home,
      low = fire === 'wood' || fire === 'coal',
      hot = fire !== 'none',
      y = low ? 266 : 254,
      fx = 98,
      cx = hot ? 214 : 86,
      F1 = FIRE[fire],
      K = 1.32,
      thing = sip(c),
      p = c.P[0];
    const [things] = shelf(c, items, hot ? 274 : 162, X1, y);
    const hat = p.spec.h === 'straw' ? 0 : undefined; // a field hat hangs on its peg at home
    const cook = who(c, 0, cx, { n: 'w', bend: 1, rest: 14, thing, hat, y: low ? 252 : TY });
    const ground =
      P('M-12 232Q120 224 250 230T492 228V314H-12Z', '#d3b182', 2) +
      (Signs.hasBorder(c.iso)
        ? `<g transform="translate(132 276)">${P('M-8 -6H336L352 24H-24Z', '#efe0bb', 1.7)}<g transform="translate(-4 2)">${Signs.strip(c.iso, 332, 13)}</g></g>`
        : '');
    return (
      (low
        ? ground +
          `<svg width="480" height="258" viewBox="0 0 480 258">${cook}</svg>` +
          `<g transform="translate(0 244)">${crossed(p, cx)}</g>`
        : cook + table(c)) +
      (hot
        ? at(fx, y + 4, K, F1[1]) +
          (fire === 'coal' ? at(fx, y + 4, K, F1[2]) : '') +
          pt(
            'pot',
            fx,
            y + 4 - F1[0] * K,
            `<g transform="scale(${pot === 'dallah' || pot === 'jebena' ? 1 : 1.25})">${(POT[pot] || POT.kettle)(c)}</g>`,
          ) +
          steam(fx, y - F1[0] * K - (TALL[pot] || 50) * 1.25, 2, 0.9) +
          (fire === 'coal' ? '' : at(fx, y + 4, K, F1[2]))
        : '') +
      things
    );
  },
  move(g, p) {
    const e = blip(p, 0.22, 0.72, 0.14);
    lift(g, 'w', smooth(0, 1, e), { o: 1 });
    g('w', { r: wob(p, 1) * 0.7 });
    g('pot', { r: wob(p, 9) * 0.7 * (1 - e) });
  },
};

// ---- somebody at work
Object.assign(HOLD, {
  none: HOLD.none || (() => ''),
});
// what the hand holds, with the hand at 0,0
const JUG =
    P('M8 16L10 -18H38L40 16Q24 21 8 16Z', STEEL, 1.7) +
    P('M9 -18L8 -27H38L49 -31L38 -18Z', '#dfe3df', 1.6) +
    L('M10 -14q-13 0 -12 13t12 11', 3.2, 1) +
    F('M13 13L15 -15H19L18 14Z', '#ffffff', 0.5),
  SACK =
    P('M-7 -3Q-26 10 -27 44Q-28 74 0 76Q28 74 27 44Q26 10 7 -3Z', '#3f6fae', 1.9) +
    P('M-10 -11Q0 -16 10 -11L7 -2H-7Z', '#5a86c0', 1.5) +
    L('M-4 4Q-14 24 -13 46M5 4Q14 26 11 52M-1 6V30', 1.5, 0.5);
const POURS = {
  jug: [214, 416, JUG, 40, (c) => own(c), '#fffaf0'],
  turq: [214, 416, JUG, 40, () => cup('d', '#3fb0b0', { saucer: 1 }), '#fffaf0'],
  kettle: [
    190,
    432,
    `<g transform="translate(28 16) scale(.8)">${THING.goose()[2]}</g>`,
    20,
    () => ON.filter()[1],
    '#dcebea',
  ],
};
const person = (c, o) => {
  const [lady, , s, , old] = o.dress,
    p = c.folk(lady ? 'w' : 'm')[0],
    keep = Object.keys(s).length ? { r: p.spec.r, b: lady ? 0 : p.spec.b } : p.spec,
    low = s.l || !/^(shirt|polo|tee|jumper|blouse|bare|tunic)$/.test(s.g || '') ? {} : { l: 'trouser', d: '#4a5162' };
  return { ...p, lady, old: old ? 1 : 0, hat: 1, spec: { f: 'shoe', ...low, ...keep, ...s } };
};
const work = {
  t: 5.5,
  still: 0.5,
  draw: (c, o) => {
    const [, place, , hold] = o.dress,
      set = [person(c, o)],
      pours = POURS[hold],
      A = (set[0].spec.x || []).find((e) => e[0] === 'apron')?.[1] || c.A[0],
      z = 0.4 * Math.min(1, 58 / H[c.own]), // a cup on the open hand, as large as it is beside a person
      mug = at(3, 2, z, own(c)) + steam(3, -H[c.own] * z, 1, 0.45);
    if (place === 'farm')
      return (
        F('M-10 250Q120 230 240 246T490 240V310H-10Z', '#7f8f4a') +
        L('M-10 250Q120 230 240 246T490 240', 2, 0.7) +
        at(-34, 62, 1.08, Pieces.coffeeTree(c.seed)[2]) +
        who(c, 0, hold === 'blue' ? 206 : 216, {
          n: 'w',
          set,
          full: 1,
          k: 1.12,
          arm: hold === 'blue' ? 40 : -8,
          hold: hold === 'blue' ? 'none' : hold,
          thing: hold === 'blue' ? SACK : '',
        }) +
        at(300, 78, 1.04, Pieces.coffeeTree(c.seed + 3)[2]) +
        at(
          286,
          292,
          1.25,
          P('M-34 -26H34L26 4H-26Z', '#c79a5e', 1.9) +
            L('M-32 -16H32M-29 -6H29M-16 -26L-12 4M0 -26V4M16 -26L12 4', 1.3, 0.55),
        ) +
        O(286, 260, 41, '#5a3420', 1.9, 7)
      );
    if (place === 'floor')
      return (
        at(
          74,
          292,
          1.15,
          O(0, -56, 50, '#f1e2bd', 2, 11) +
            L('M0 -46V-4M-24 0Q0 -10 24 0', 5, 1) +
            at(-8, -56, 0.62, own(c)) +
            at(22, -54, 0.5, cup('g', '', { fill: 0.8, drink: '#cfe6ea' })),
        ) + who(c, 0, 300, { n: 'w', set, full: 1, k: 1.14, arm: -4, hold: 'tray', y: 292 })
      );
    if (place === 'street')
      return (
        who(c, 0, 196, { n: 'w', set, full: 1, k: 1.12, arm: 6, thing: mug }) +
        at(
          372,
          288,
          1,
          P('M-86 -78H86V-66H-86Z', '#a87a4c', 2) +
            L('M-74 -66V0M74 -66V0', 7, 1) +
            L('M-74 -66V0M74 -66V0', 4, 1, WOOD) +
            at(-40, -78, 1.05, ON.kettle(c.A[0], 2005)[1]) +
            [18, 52].map((x) => at(x, -78, 0.6, own(c))).join(''),
        )
      );
    if (place === 'home')
      return (
        who(c, 0, 150, {
          n: 'w',
          set,
          arm: 28,
          grip:
            pt('hs', 41, 9, L('M0 0V30', 3.6, 1) + L('M0 0V30', 2.2, 1, BREW), 0, 1, 0) +
            pt('hp', 0, 0, potArt(c, 0.62, hold)),
        }) +
        table(c) +
        at(309, 254, 0.72, own(c)) +
        steam(309, 252 - H[c.own] * 0.72, 1, 0.6) +
        at(384, 262, 0.72, own(c)) +
        steam(384, 260 - H[c.own] * 0.72, 1, 0.6)
      );
    if (pours)
      return (
        who(c, 0, pours[0], { n: 'w', set, k: 1.42, arm: -6, thing: pours[2] }) +
        (hold === 'kettle' ? '' : at(98, 214, 1.12, ON.espresso(A, 2005)[1])) +
        bar(c) +
        pt('st', pours[1], 144, L('M0 0V48', 4.6, 1) + L('M0 0V48', 2.6, 1, pours[5]), 0, 1, 0) +
        at(pours[1], 218, hold === 'kettle' ? 1.1 : 0.86, pours[4](c)) +
        steam(pours[1] - 8, 166, 1, 0.5)
      );
    return (
      who(c, 0, 250, { n: 'w', set, k: 1.42, arm: 24, hold, thing: hold === 'none' ? mug : '' }) +
      at(98, 214, 1.12, ON.espresso(A, 2005)[1]) +
      bar(c)
    );
  },
  move(g, p, c, o) {
    const place = o.dress[1],
      e = blip(p, 0.16, 0.84, 0.2),
      s = smooth(0, 1, e);
    if (place === 'farm' && o.dress[3] === 'blue') {
      g('wA', { r: wob(p, 1) * 1.6 });
      g('w', { r: wob(p, 1) * -0.7 });
      return;
    }
    if (place === 'farm') {
      const a = blip(p, 0.1, 0.56, 0.12);
      g('wA', { r: -26 * a + 60 * smooth(0.5, 0.7, p) * (1 - smooth(0.86, 1, p)) });
      g('w', { r: wob(p, 1) * 0.6 });
      return;
    }
    if (place === 'floor') {
      g('w', { x: lerp(-70, 60, smooth(0, 1, p)), y: -3 * Math.abs(wob(p, 5)) });
      g('wA', { r: wob(p, 5) * 0.8 });
      return;
    }
    if (place === 'home') {
      const t = smooth(0.35, 1, e);
      g('wA', { r: -10 * smooth(0, 0.6, e) });
      g('hp', { r: 38 * t });
      g('hs', { o: t > 0.96 ? 1 : 0 });
      return;
    }
    if (place === 'street') {
      g('wA', { r: 16 * s + wob(p, 1) });
      g('w', { r: wob(p, 1) * 0.7 });
      return;
    }
    if (POURS[o.dress[3]]) {
      g('wAT', { r: POURS[o.dress[3]][3] * s });
      g('w', { r: wob(p, 1) * 0.25 });
      g('st', { o: s > 0.96 ? 1 : 0 });
      return;
    }
    g('w', { x: lerp(-58, 26, s), r: wob(p, 2) * 0.5 });
    g('wA', { r: -14 * (1 - s) + wob(p, 3) * 0.8 });
  },
};
Object.assign(acts(), { kitchen: { ...kitchen, bg: 'room' }, work: { ...work, bg: 'cafe' } });
// which room stands behind somebody at work, and behind the kitchen things of a home
export const room = (o) =>
  o.dress
    ? { bar: 'cafe', floor: 'cafe', farm: 'farm', home: 'home', street: 'street' }[o.dress[1]]
    : /wood|coal/.test(o.home?.[0])
      ? 'hut'
      : 'room';
