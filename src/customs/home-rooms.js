// The room behind a scene at home: a kitchen with a worktop, or a simple house where the fire burns on
// the floor. Both are drawn like tinted engravings, pale and lit from the right, so that the people
// and the things in front stand out. And the front of a small café, for the day on which it is closed. The walls come from the houses of the country today (c.h), the
// view from its climate, the cloth and the tiles from its craft border.
// The box is 960 x 640. The worktop begins at 450, the floor at 460. Whoever cooks stands near x 430.
import { rng } from '../engine/core.js';
import { mix } from '../history/people.js';
import * as Signs from '../art/emblems.js';

const INK = '#5b3d24',
  WOOD = '#a9794a',
  CREAM = '#fff4d8';
const q = (n) => Math.round(n * 10) / 10;
const N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const P = (d, f, w = 1.7, o = 0.8) =>
  `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-opacity="${o}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L = (d, w = 1.3, o = 0.45, c = INK) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const F = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
const E = (x, y, a, b, f, w = 1.6, o = 0.8) =>
  `<ellipse cx="${q(x)}" cy="${q(y)}" rx="${q(a)}" ry="${q(b)}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-opacity="${w ? o : 0}"/>`;
const at = (x, y, k, s, r = 0) =>
  `<g transform="translate(${q(x)} ${q(y)})${r ? ` rotate(${r})` : ''} scale(${k})">${s}</g>`;
const ramp = (id, stops, dir = 'x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
const glow = (id, x, y, r, c, a) =>
  `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const lt = (c, k = 0.3) => mix(c, '#fff3da', k),
  dk = (c, k = 0.25) => mix(c, '#3a2415', k);

// ---- what one sees through the window or the door, on a ground line at y
const TREE = {
  fir: (g) =>
    L('M0 0V-14', 4, 0.8, '#6b4c30') +
    P('M0 -92L16 -62H9L24 -36H14L31 -10H-31L-14 -36H-24L-9 -62H-16Z', g, 1.3, 0.55) +
    L('M-10 -40L-2 -50M-16 -16L-4 -30M8 -20L14 -14', 1.1, 0.35),
  palm: (g) =>
    P('M-4 0C-2 -34 0 -58 6 -84L11 -83C6 -56 4 -30 4 0Z', '#a98a5e', 1.2, 0.6) +
    [-168, -140, -104, -66, -30, 4, 30]
      .map(
        (a) =>
          `<g transform="translate(9 -84) rotate(${a})">${P('M0 0C16 -12 36 -12 52 6C36 -1 16 0 0 0Z', g, 1.1, 0.55)}</g>`,
      )
      .join(''),
  acacia: (g) =>
    P(
      'M-3 0C-3 -20 -4 -34 -18 -52L-14 -54C-4 -44 0 -38 1 -30C4 -42 10 -50 22 -56L25 -53C10 -42 5 -26 5 0Z',
      '#8f7048',
      1.2,
      0.6,
    ) +
    P('M-52 -52C-40 -72 -14 -78 4 -76C30 -78 50 -66 58 -52C40 -46 -34 -46 -52 -52Z', g, 1.2, 0.55) +
    L('M-34 -58q12 -8 26 -8M8 -58q14 -8 30 -4', 1.1, 0.35),
  round: (g) =>
    P('M-4 0L-3 -34H3L5 0Z', '#8f7048', 1.2, 0.6) +
    P(
      'M-30 -44C-40 -62 -24 -78 -10 -74C-4 -90 20 -88 24 -72C40 -72 42 -48 30 -40C16 -28 -20 -28 -30 -44Z',
      g,
      1.2,
      0.55,
    ) +
    L('M-18 -52q8 -10 18 -8M4 -62q10 -8 18 0M-4 -42q10 -6 20 -2', 1.1, 0.35),
  cypress: (g) =>
    L('M0 0V-10', 4, 0.8, '#6b4c30') +
    P('M0 -104C14 -74 14 -30 8 -8H-8C-14 -30 -14 -74 0 -104Z', g, 1.2, 0.55) +
    L('M-3 -70V-20M4 -60V-24', 1.1, 0.35),
};
const GROWS = { dry: 'palm', sav: 'acacia', trop: 'palm', nor: 'fir', med: 'cypress', step: 'round', temp: 'round' };
function outside(x, y, w, h, c, id, o = {}) {
  const [a, b] = c.sky,
    H = c.hills.map((z) => lt(z, 0.26)),
    base = y + h * (o.low || 0.72),
    k = o.k || 1,
    tree = TREE[GROWS[c.b]] || TREE.round;
  return (
    `<defs>${ramp(id, [
      [0, lt(a, 0.42)],
      [0.75, lt(b, 0.4)],
      [1, lt(b, 0.6)],
    ])}<clipPath id="${id}c"><path d="M${x} ${y}H${x + w}V${y + h}H${x}Z"/></clipPath></defs>` +
    `<g clip-path="url(#${id}c)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>` +
    F(
      `M${x + w * 0.1} ${y + h * 0.2}q14 -16 30 -6q12 -12 26 0q16 -4 18 8H${x + w * 0.1 - 6}q-4 -2 6 -2ZM${x + w * 0.62} ${y + h * 0.34}q10 -10 22 -4q12 -8 22 6h-50q-2 -2 6 -2Z`,
      '#fffaf0',
      0.75,
    ) +
    P(
      `M${x - 6} ${y + h + 6}V${base - 26 * k}Q${x + w * 0.22} ${base - 78 * k} ${x + w * 0.48} ${base - 40 * k}T${x + w + 8} ${base - 50 * k}V${y + h + 6}Z`,
      H[0],
      1.1,
      0.35,
    ) +
    P(
      `M${x - 6} ${y + h + 6}V${base - 6 * k}Q${x + w * 0.4} ${base - 36 * k} ${x + w * 0.7} ${base - 12 * k}T${x + w + 8} ${base - 20 * k}V${y + h + 6}Z`,
      H[1],
      1.1,
      0.4,
    ) +
    at(x + w * 0.22, base + 14 * k, 0.62 * k, tree(lt(c.hills[2], 0.16))) +
    at(x + w * 0.76, base + 26 * k, 0.98 * k, tree(lt(c.hills[2], 0.08))) +
    P(
      `M${x - 6} ${y + h + 6}V${base + 18 * k}Q${x + w * 0.5} ${base + 2 * k} ${x + w + 8} ${base + 24 * k}V${y + h + 6}Z`,
      H[2],
      1.1,
      0.4,
    ) +
    L(
      N(7, (i) => `M${q(x + ((i + 0.4) * w) / 7)} ${q(base + (34 + (i % 3) * 9) * k)}q3 -8 6 0q3 -7 6 0`),
      1.1,
      0.3,
    ) +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${CREAM}" opacity=".16"/></g>`
  );
}

// ---- things on shelves and pegs. Each stands or hangs at 0,0
const jar = (f, w = 26, h = 40) =>
  P(
    `M${-w / 2} -2V${-h + 8}Q${-w / 2} ${-h} ${-w / 2 + 6} ${-h}H${w / 2 - 6}Q${w / 2} ${-h} ${w / 2} ${-h + 8}V-2Q0 1 ${-w / 2} -2Z`,
    f,
    1.5,
  ) +
  P(`M${-w / 2 + 3} ${-h}V${-h - 7}H${w / 2 - 3}V${-h}Z`, lt(WOOD, 0.25), 1.4) +
  P(`M${-w / 2 + 4} ${-h * 0.62}H${w / 2 - 4}V${-h * 0.28}H${-w / 2 + 4}Z`, '#fbf1da', 1, 0.5) +
  F(`M${-w / 2 + 3} ${-h + 9}V-6`, 'none') +
  L(`M${-w / 2 + 4} ${-h + 10}V-8`, 1.6, 0.35, '#fffaf0');
const plates = (c) =>
  [0, 1, 2]
    .map((i) =>
      at(i * 34, -27, 1, E(0, 0, 25, 27, '#f7ecd2', 1.5) + E(0, 0, 16, 17.5, 'none', 2.4, 0.5).replace(INK, c[i % 2])),
    )
    .join('');
const bowls = (c) =>
  P('M-22 -14H22Q18 0 6 0H-6Q-18 0 -22 -14Z', lt(c[0], 0.5), 1.5) +
  P('M-20 -25H20Q17 -13 6 -12H-6Q-17 -13 -20 -25Z', '#f5e8cb', 1.5) +
  E(0, -25, 20, 4, '#e2cfa2', 1.3);
const jug = (f) =>
  P(
    'M-14 -44C-8 -40 -8 -34 -14 -26C-22 -14 -14 0 -6 0H8C16 0 24 -14 16 -26C10 -34 10 -40 14 -46C4 -50 -8 -48 -14 -44Z',
    f,
    1.5,
  ) +
  L('M15 -40C30 -42 30 -18 17 -18', 3.4, 0.6) +
  L('M-13 -14C-14 -20 -10 -26 -7 -30', 1.8, 0.4, '#fff4dc');
const pan = (f) =>
  L('M0 0V30', 4.4, 0.65) + E(0, 50, 23, 23, f, 1.6) + E(0, 50, 16, 16, dk(f, 0.12), 1, 0.4) + E(0, 1, 3, 3, f, 1.4);
const ladle = () =>
  L('M0 0V48', 3, 0.6) + P('M-9 46H9Q8 60 0 60T-9 46Z', '#cfc6b4', 1.4) + L('M-3 3q3 -6 6 0', 1.6, 0.6);
const mug = (f) =>
  L('M0 -4q5 -5 5 1', 1.8, 0.6) +
  P('M-11 2H11V20Q11 25 6 25H-6Q-11 25 -11 20Z', f, 1.4) +
  L('M11 7q9 -1 8 6t-8 6', 2.2, 0.55);
const tray = (c) =>
  // a flat woven basket, as it hangs on the wall
  E(0, 0, 47, 47, '#dcb878', 1.8) +
  [38, 29, 20, 10]
    .map((r, i) => E(0, 0, r, r, 'none', i === 1 ? 5 : 1.3, i === 1 ? 0.5 : 0.4).replace(i === 1 ? INK : '%', c[0]))
    .join('') +
  N(18, (i) => {
    const a = (i / 18) * Math.PI * 2;
    return `<path d="M${q(Math.cos(a) * 33)} ${q(Math.sin(a) * 33)}L${q(Math.cos(a - 0.09) * 45)} ${q(Math.sin(a - 0.09) * 45)}L${q(Math.cos(a + 0.09) * 45)} ${q(Math.sin(a + 0.09) * 45)}Z" fill="${lt(c[i % 2], 0.25)}" opacity=".8"/>`;
  });
const gourd = () =>
  L('M0 -16V-4', 1.8, 0.7) +
  P('M-5 -4H5C5 8 9 16 14 24C28 42 18 66 0 66S-28 42 -14 24C-9 16 -5 8 -5 -4Z', '#d2a666', 1.7) +
  L('M-15 40C-15 32 -11 26 -8 22', 2.2, 0.4, '#fff0d0') +
  L('M-20 44Q0 52 20 44', 1.2, 0.45);
const pot = (f) =>
  P('M-13 -40H13C11 -34 13 -31 18 -26C28 -14 20 0 8 0H-8C-20 0 -28 -14 -18 -26C-13 -31 -11 -34 -13 -40Z', f, 1.6) +
  E(0, -40, 14, 3.6, dk(f, 0.28), 1.4) +
  L('M-17 -12C-18 -18 -14 -23 -11 -26', 2, 0.35, '#fff0d0') +
  L('M-20 -20Q0 -13 20 -20', 1.3, 0.4);
const board = (x, y, w) =>
  F(`M${x + 6} ${y + 11}H${x + w - 6}V${y + 24}H${x + 6}Z`, '#3a2415', 0.12) +
  [x + 26, x + w - 26]
    .map((X) => P(`M${X - 4} ${y + 9}H${X + 4}V${y + 34}Q${X + 3} ${y + 22} ${X - 4} ${y + 20}Z`, dk(WOOD, 0.12), 1.4))
    .join('') +
  P(`M${x} ${y}H${x + w}V${y + 10}H${x}Z`, lt(WOOD, 0.16), 1.7) +
  L(`M${x + 14} ${y + 5}H${x + w * 0.4}M${x + w * 0.52} ${y + 6}H${x + w - 20}`, 1, 0.3);

const ids = (c, k) => (n) => `hr${c.iso}${k}${n}`;
const lamp = (x, y, f, id) =>
  `<circle cx="${x}" cy="${y + 14}" r="120" fill="url(#${id})"/>` +
  L(`M${x} -4V${y - 30}`, 2.2, 0.7) +
  P(`M${x - 6} ${y - 22}V${y - 34}H${x + 6}V${y - 22}Z`, '#d0a45a', 1.4) +
  E(x, y + 2, 13, 10, '#fff2c4', 1.2) +
  P(
    `M${x - 38} ${y}C${x - 34} ${y - 18} ${x - 14} ${y - 26} ${x} ${y - 26}S${x + 34} ${y - 18} ${x + 38} ${y}Q${x} ${y + 7} ${x - 38} ${y}Z`,
    f,
    1.7,
  ) +
  L(`M${x - 28} ${y - 6}C${x - 24} ${y - 14} ${x - 16} ${y - 18} ${x - 8} ${y - 20}`, 2.2, 0.45, '#fff6e0');

// ---- a kitchen with a worktop
export function kitchen(c) {
  const id = ids(c, 'k'),
    r = rng(c.seed + 31),
    A = c.A,
    wall = ['#ecdcb8', '#e6dcc0', '#ead6b0', '#dfdcc2'][c.seed % 4],
    cloth = lt(A[0], 0.5),
    tint = [lt(A[1], 0.42), '#d9b27a', lt(A[0], 0.46), '#b9c0a0', '#efe2c2'];
  const x = 624,
    y = 82,
    w = 206,
    h = 226;
  const curtain = (X, m) =>
    // gathered on a rod, with the country's own border along the hem
    `<g transform="translate(${X} 0) scale(${m} 1)"><defs><clipPath id="${id('h' + (m > 0 ? 1 : 2))}"><path d="M-4 66H64C58 130 66 220 58 322Q42 330 28 322T-4 324Z"/></clipPath></defs>` +
    P('M-4 66H64C58 130 66 220 58 322Q42 330 28 322T-4 324Z', cloth, 1.7) +
    `<g clip-path="url(#${id('h' + (m > 0 ? 1 : 2))})" opacity=".85">${Signs.strip(c.iso, 80, 22, { x: -8, y: 288 })}</g>` +
    F('M44 68C38 130 48 220 40 324L58 322C66 220 58 130 64 68Z', '#fff8e6', 0.3) +
    L('M10 70C6 140 16 220 8 318M26 70C30 150 20 230 27 318M44 70C40 150 48 230 41 320', 1.5, 0.4) +
    '</g>';
  return (
    `<defs>${ramp(
      id('w'),
      [
        [0, dk(wall, 0.16)],
        [0.55, wall],
        [1, lt(wall, 0.25)],
      ],
      'x2="1" y2=".2"',
    )}${glow(id('g'), 724, 200, 420, CREAM, 0.7)}${glow(id('l'), 548, 92, 120, '#ffe6a8', 0.75)}</defs>` +
    `<rect width="960" height="640" fill="url(#${id('w')})"/>` +
    // plaster, uneven as brushed walls are
    N(20, (i) => {
      const X = r() * 960,
        Y = 30 + r() * 290;
      return F(
        `M${q(X)} ${q(Y)}q${q(30 + r() * 40)} ${q(-12 - r() * 12)} ${q(76 + r() * 50)} 0t-20 22q-60 14 -90 -4Z`,
        i % 2 ? '#fff6e0' : '#b88f5c',
        0.09,
      );
    }) +
    P('M-4 -4H964V20H-4Z', lt(wall, 0.4), 1.5) +
    L('M0 27H960', 1.2, 0.3) +
    // tiles behind the worktop
    `<rect y="344" width="960" height="120" fill="${lt(wall, 0.45)}"/>` +
    N(27, (i) =>
      i % 4 === 1
        ? `<rect x="${i * 36}" y="${i % 8 === 1 ? 344 : 380}" width="36" height="36" fill="${cloth}" opacity=".5"/>`
        : '',
    ) +
    L(`M0 380H960M0 416H960${N(26, (i) => `M${(i + 1) * 36} 344V452`)}`, 1.2, 0.26) +
    `<g opacity=".72">${Signs.strip(c.iso, 960, 20, { y: 326 })}</g>` +
    L('M0 325H960M0 347H960', 1.4, 0.45) +
    `<rect width="960" height="640" fill="url(#${id('g')})"/>` +
    // two shelves
    board(40, 160, 300) +
    [
      [66, 0, 28, 44],
      [100, 3, 24, 34],
      [132, 1, 28, 48],
      [168, 4, 24, 36],
      [200, 2, 28, 42],
    ]
      .map(([X, i, a, b]) => at(X, 160, 1, jar(tint[i], a, b)))
      .join('') +
    at(246, 160, 1, jug('#d08d58')) +
    at(300, 160, 1, bowls(A)) +
    board(40, 268, 300) +
    at(74, 268, 1, plates(A)) +
    at(196, 268, 1, bowls([A[1], A[0]])) +
    at(246, 268, 1, jar('#efe2c2', 32, 46)) +
    at(290, 268, 1, jar(tint[0], 28, 36)) +
    [62, 104, 188, 230, 312]
      .map((X, i) => at(X, 284, 0.94, mug(['#f7ecd2', lt(A[0], 0.45), '#f7ecd2', lt(A[1], 0.45), '#f7ecd2'][i])))
      .join('') +
    // the window and its light
    F(`M${x - 6} ${y + h}L${x + w + 6} ${y + h}L${x - 110} 640H${x - 470}Z`, CREAM, 0.2) +
    outside(x, y, w, h, c, id('o')) +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-opacity=".75" stroke-width="13"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#f3e7cb" stroke-width="9.5"/>` +
    L(`M${x + w / 2} ${y}V${y + h}M${x} ${y + 78}H${x + w}`, 9, 0.75) +
    L(`M${x + w / 2} ${y}V${y + h}M${x} ${y + 78}H${x + w}`, 6, 1, '#f3e7cb') +
    L(`M570 62H886`, 5, 0.8, '#8a6238') +
    E(568, 62, 6, 6, '#c99a56', 1.4) +
    E(888, 62, 6, 6, '#c99a56', 1.4) +
    curtain(576, 1) +
    curtain(880, -1) +
    P(`M${x - 22} ${y + h + 6}H${x + w + 22}V${y + h + 19}H${x - 22}Z`, '#f6ebd0', 1.7) +
    at(x + 152, y + h + 6, 1.05, herb(c)) +
    lamp(548, 92, lt(A[0], 0.22), id('l'))
  );
}
const herb = (c) =>
  P('M-15 -24H15L11 0H-11Z', '#cd8a5a', 1.5) +
  P('M-17 -30H17V-23H-17Z', '#d99a68', 1.5) +
  [
    [-14, -46, -34],
    [-6, -58, -12],
    [6, -60, 10],
    [15, -47, 34],
    [0, -44, 0],
    [-20, -36, -64],
    [21, -37, 62],
  ]
    .map(
      ([X, Y, a]) =>
        `<g transform="translate(${X} ${Y}) rotate(${a})">${P('M0 12C-9 4 -8 -10 0 -16C8 -10 9 4 0 12Z', lt(c.hills[2], 0.12), 1.2, 0.6)}${L('M0 10V-10', 1, 0.35)}</g>`,
    )
    .join('') +
  L('M0 -30L-10 -42M0 -30L-4 -50M0 -30L6 -50M0 -30L12 -42', 1.4, 0.45);

// ---- walls: what they are made of, their colour, and how that looks. h: a house from data/ages
const walls = (h) => {
  const m = h?.w || '',
    own = /^#[0-9a-f]{6}$/i.test(h?.c || ''),
    kind = /bamboo|leaf|reed/.test(m)
      ? 'cane'
      : /log|plank/.test(m)
        ? 'board'
        : /mud|turf|coral|felt/.test(m)
          ? 'clay'
          : 'lime';
  return [
    kind,
    { cane: '#dcbf86', board: '#c99d6a', clay: own ? mix(h.c, '#d2a878', 0.55) : '#cfa474', lime: '#e9dab6' }[kind],
  ];
};
const cladding = (kind, wall, r, A) =>
  ({
    cane: () =>
      N(44, (i) => P(`M${i * 22} 60H${i * 22 + 21}V640H${i * 22}Z`, i % 3 ? wall : dk(wall, 0.07), 1, 0.35)) +
      L(
        N(44, (i) => N(4, (j) => `M${i * 22 + 2} ${q(130 + j * 120 + ((i * 37) % 60))}h17`)),
        1.3,
        0.35,
      ) +
      [170, 330]
        .map(
          (Y) =>
            L(`M0 ${Y}H960`, 6, 0.55, '#8a6238') +
            L(
              N(22, (i) => `M${i * 44 + 8} ${Y - 5}l8 10`),
              1.4,
              0.45,
            ),
        )
        .join(''),
    board: () =>
      N(20, (i) =>
        P(
          `M${i * 50} 40H${i * 50 + 50}V640H${i * 50}Z`,
          i % 3 === 1 ? dk(wall, 0.08) : i % 3 ? wall : lt(wall, 0.1),
          1.2,
          0.45,
        ),
      ) +
      L(
        N(20, (i) => `M${i * 50 + 14} ${q(90 + r() * 60)}q5 80 -2 170M${i * 50 + 32} ${q(200 + r() * 70)}q-5 60 1 150`),
        1.1,
        0.28,
      ),
    clay: () =>
      N(34, (i) => {
        const X = r() * 960,
          Y = 90 + r() * 400;
        return F(
          `M${q(X)} ${q(Y)}q${q(24 + r() * 40)} ${q(-16 - r() * 14)} ${q(70 + r() * 60)} 0t-24 26q-60 12 -90 -6Z`,
          i % 2 ? '#f3d6a4' : '#7d5430',
          0.11,
        );
      }) +
      L(
        N(
          16,
          () =>
            `M${q(r() * 940)} ${q(110 + r() * 330)}l${q(8 + r() * 14)} ${q(6 + r() * 12)}l${q(-4 + r() * 12)} ${q(8 + r() * 14)}`,
        ),
        1.2,
        0.26,
      ) +
      L(
        N(46, () => `M${q(r() * 950)} ${q(100 + r() * 360)}l${q(r() * 10 - 2)} ${q(r() * 5 - 2)}`),
        1.4,
        0.3,
        '#f3dcae',
      ),
    lime: () =>
      `<rect y="330" width="960" height="310" fill="${lt(A[1], 0.36)}" opacity=".62"/>` +
      L('M0 330H960', 1.6, 0.5) +
      N(22, (i) => {
        const X = r() * 960,
          Y = 80 + r() * 400;
        return F(
          `M${q(X)} ${q(Y)}q${q(24 + r() * 40)} ${q(-12 - r() * 12)} ${q(70 + r() * 60)} 0t-24 22q-60 10 -90 -6Z`,
          i % 2 ? '#fff6e0' : '#a97c4c',
          0.1,
        );
      }),
  })[kind]();

// ---- a simple house: posts, a roof one can see from below, and the open door
export function hut(c) {
  const id = ids(c, 'h'),
    r = rng(c.seed + 47),
    A = c.A,
    [kind, wall] = walls(c.h),
    thatch = kind === 'cane' || kind === 'clay';
  const x = 640,
    y = 112,
    w = 196,
    h = 372;
  const post = (X, a, b, t = 15) =>
    P(`M${X - t / 2} ${a}H${X + t / 2}L${X + t / 2 + 1} ${b}H${X - t / 2 - 1}Z`, '#94693f', 1.8) +
    L(`M${X - 2} ${a + 14}V${b - 20}M${X + 3} ${a + 40}V${b - 70}`, 1.1, 0.4);
  const skin = cladding(kind, wall, r, A);
  const roof = thatch
    ? `<rect width="960" height="104" fill="url(#${id('r')})"/>` +
      L(
        N(120, (i) => `M${q(i * 8 + r() * 6)} ${q(4 + r() * 70)}l${q((i * 8 - 480) / 60)} ${q(16 + r() * 12)}`),
        1.3,
        0.35,
        '#e7c88c',
      ) +
      N(11, (i) => {
        const a = 480 + (i - 5) * 112,
          b = 480 + (i - 5) * 40;
        return P(`M${a - 6} 98L${b - 5} -12H${b + 5}L${a + 6} 98Z`, '#8d6339', 1.5);
      }) +
      P('M-6 88Q480 76 966 88V101Q480 89 -6 101Z', '#a3763f', 1.8) +
      L(
        N(74, (i) => `M${i * 13 + 4} ${q(100 - Math.sin((i / 74) * Math.PI) * 10)}l${(i % 3) - 1} ${9 + (i % 4) * 3}`),
        1.6,
        0.5,
        '#8d6a3a',
      )
    : `<rect width="960" height="70" fill="url(#${id('r')})"/>` +
      N(9, (i) => P(`M${i * 120 - 8} -4H${i * 120 + 14}V62H${i * 120 - 8}Z`, '#9a6e42', 1.5)) +
      P('M-6 58H966V80H-6Z', '#a97b4b', 1.8) +
      L('M10 66H300M340 72H700M740 65H950', 1.1, 0.4);
  return (
    `<defs>${ramp(
      id('w'),
      [
        [0, dk(wall, 0.3)],
        [0.5, dk(wall, 0.05)],
        [1, lt(wall, 0.18)],
      ],
      'x2="1" y2=".15"',
    )}${ramp(id('r'), [
      [0, '#5d4027'],
      [1, '#8a6238'],
    ])}${ramp(id('s'), [
      [0, '#2a160b', 0.42],
      [1, '#2a160b', 0],
    ])}${glow(id('g'), 738, 290, 430, CREAM, 0.62)}</defs>` +
    `<rect width="960" height="640" fill="url(#${id('w')})"/>` +
    skin +
    (kind === 'cane' || kind === 'board'
      ? `<rect width="960" height="640" fill="url(#${id('w')})" opacity=".42"/>`
      : '') +
    `<rect y="60" width="960" height="150" fill="url(#${id('s')})"/>` +
    roof +
    `<rect width="960" height="640" fill="url(#${id('g')})"/>` +
    // on the wall
    L('M92 128V146M196 128V146M270 132V146', 1.8, 0.6) +
    at(92, 190, 1, tray(A)) +
    at(196, 160, 1.02, gourd()) +
    at(270, 146, 1.1, ladle()) +
    at(318, 146, 1, pan('#8c8175')) +
    board(40, 314, 300) +
    at(78, 314, 1, pot('#b9794a')) +
    at(132, 314, 0.86, pot('#8d5b3a')) +
    at(186, 314, 1, bowls(A)) +
    at(238, 314, 1.05, jug('#c98a56')) +
    at(292, 314, 1, jar(lt(A[1], 0.4), 30, 38)) +
    // the open door and the light on the floor
    F(`M${x} ${y + h}H${x + w}L${x + 20} 640H${x - 420}Z`, CREAM, 0.3) +
    F(`M${x} ${y + 40}V${y + h}L${x - 420} 640H${x - 520}Z`, CREAM, 0.13) +
    outside(x, y, w, h, c, id('o'), { k: 1.35, low: 0.62 }) +
    F(
      `M${x + w * 0.3} ${y + h}Q${x + w * 0.52} ${y + h * 0.8} ${x + w * 0.46} ${y + h * 0.71}H${x + w * 0.52}Q${x + w * 0.66} ${y + h * 0.82} ${x + w * 0.78} ${y + h}Z`,
      '#ecd3a0',
      0.85,
    ) +
    P(`M${x + w + 4} ${y}L${x + w + 74} ${y - 22}V${y + h + 60}L${x + w + 4} ${y + h}Z`, '#a5763f', 1.9) +
    L(
      `M${x + w + 26} ${y - 6}V${y + h + 16}M${x + w + 50} ${y - 14}V${y + h + 36}M${x + w + 6} ${y + 70}L${x + w + 72} ${y + 56}M${x + w + 6} ${y + 270}L${x + w + 72} ${y + 296}`,
      1.6,
      0.5,
    ) +
    post(x - 4, y - 8, 660) +
    post(x + w + 4, y - 8, 660) +
    P(`M${x - 22} ${y - 16}H${x + w + 22}V${y}H${x - 22}Z`, '#9a6e42', 1.8) +
    L(`M${x - 10} ${y - 9}H${x + w * 0.5}M${x + w * 0.6} ${y - 7}H${x + w + 10}`, 1.1, 0.4)
  );
}

// the awning over the window of the café. The gesture draws it, because the lights go out behind it
export const awning = (c, n = 9) =>
  F('M52 108H388V122H50Z', '#2a160b', 0.12) +
  N(n, (i) => {
    const s = 336 / n,
      t = 384 / n,
      a = 52 + i * s,
      b = 28 + i * t;
    return P(
      `M${q(a)} 108H${q(a + s)}L${q(b + t)} 178a${q(t / 2)} ${q(t / 3)} 0 0 1 ${q(-t)} 0Z`,
      i % 2 ? '#fbf1d8' : lt(c.A[0], 0.08),
      2.8,
      0.95,
    );
  }) +
  F('M52 109H388L391 121H49Z', '#fffaf0', 0.25);
// ---- the front of a small café, seen from across the street. The gesture "shut" adds the door between x
// 424 and 712, the awning, the clock or the calendar at 836, 196 and the light that goes out
export function front(c) {
  const id = ids(c, 'f'),
    r = rng(c.seed + 61),
    A = c.A,
    h0 = c.s || c.h,
    [kind, plain] = walls(h0),
    wall = kind !== 'clay' && /^#[0-9a-f]{6}$/i.test(h0?.c || '') ? lt(h0.c, 0.16) : plain,
    board0 = dk(mix(A[0], '#7a4a2c', 0.3), 0.1),
    tint = [lt(A[1], 0.36), '#d9a868', lt(A[0], 0.4), '#aeb694', '#efe2c2'],
    leaf = mix(c.hills[2], '#568a4e', 0.6);
  const x = 64,
    y = 188,
    w = 312,
    h = 236,
    cy = y + 142; // the rod of the half curtain
  return (
    `<defs>${ramp(
      id('w'),
      [
        [0, lt(wall, 0.2)],
        [0.55, wall],
        [1, dk(wall, 0.16)],
      ],
      'x2="1" y2=".3"',
    )}${ramp(id('i'), [
      [0, '#fff0c4'],
      [1, '#e2a75a'],
    ])}${ramp(id('s'), [
      [0, '#2a160b', 0.42],
      [1, '#2a160b', 0],
    ])}${glow(id('l'), x + w * 0.52, y + 58, 150, '#fffbe6', 0.95)}<clipPath id="${id('c')}"><path d="M${x} ${y}h${w}v${h}h${-w}Z"/></clipPath></defs>` +
    `<rect width="960" height="640" fill="url(#${id('w')})"/>` +
    cladding(kind, wall, r, A) +
    `<rect width="960" height="640" fill="url(#${id('w')})" opacity="${kind === 'board' || kind === 'cane' ? 0.4 : 0.15}"/>` +
    // the foot of the wall, the pavement and the step
    P('M-6 480H966V568H-6Z', '#c3ad86', 2.6) +
    L(`M0 524H960${N(9, (i) => `M${60 + i * 112} 482V523M${112 + i * 112} 525V566`)}`, 1.8, 0.4) +
    P('M-6 566H966V650H-6Z', '#dac79f', 2.6) +
    L('M150 568L120 640M390 568L374 640M620 568L634 640M836 568L876 640', 1.8, 0.35) +
    F('M-6 568H966V582H-6Z', '#2a160b', 0.16) +
    P('M400 556H736V582H400Z', '#ece0c0', 2.6) +
    // under the edge of the roof
    P('M-6 -6H966V14H-6Z', dk(wall, 0.34), 2.6) +
    `<rect y="14" width="960" height="60" fill="url(#${id('s')})"/>` +
    // the window: a lit room, a shelf, and a half curtain with the country's own border
    `<g clip-path="url(#${id('c')})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id('i')})"/>` +
    L(`M${x + w * 0.52} ${y}V${y + 34}`, 3, 0.8) +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id('l')})"/>` +
    P(
      `M${x + w * 0.52 - 30} ${y + 58}Q${x + w * 0.52 - 24} ${y + 34} ${x + w * 0.52} ${y + 32}T${x + w * 0.52 + 30} ${y + 58}Z`,
      lt(A[1], 0.1),
      2.4,
    ) +
    board(x + 14, y + 118, w - 28) +
    [
      [44, 0, 26, 36],
      [76, 1, 24, 30],
      [212, 3, 26, 38],
      [244, 2, 24, 30],
    ]
      .map(([X, i, a, b]) => at(x + X, y + 118, 1, jar(tint[i], a, b)))
      .join('') +
    at(x + 118, y + 118, 0.9, jug('#c98a56')) +
    at(x + 280, y + 118, 0.8, bowls(A)) +
    P(`M${x - 4} ${cy}H${x + w + 4}V${y + h + 6}H${x - 4}Z`, lt(A[0], 0.62), 2.2) +
    `<g opacity=".9">${Signs.strip(c.iso, w + 8, 26, { x: x - 4, y: y + h - 44 })}</g>` +
    L(
      N(11, (i) => `M${q(x + 14 + i * 28.5)} ${cy + 4}q${i % 2 ? 5 : -5} 40 0 ${h - 148}`),
      2,
      0.34,
    ) +
    F(`M${x} ${y}h${w}v60h${-w}Z`, `url(#${id('s')})`) +
    F(`M${x + 34} ${y + h}L${x + 128} ${y}H${x + 176}L${x + 82} ${y + h}Z`, '#fffaf0', 0.2) +
    '</g>' +
    L(`M${x} ${cy}H${x + w}`, 5, 0.85, '#8a6238') +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-opacity=".9" stroke-width="21"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#f3e7cb" stroke-width="15"/>` +
    P(`M${x - 26} ${y + h + 10}H${x + w + 26}V${y + h + 28}H${x - 26}Z`, '#f6ebd0', 2.6) +
    // the board with the word for coffee
    F('M46 56H722V110H46Z', '#2a160b', 0.2) +
    P('M40 46H716V101H40Z', board0, 3) +
    L('M49 54H707V93H49Z', 2, 0.6, '#f1d79c') +
    `<text x="378" y="87" text-anchor="middle" font-family="Georgia,'Noto Serif',serif" font-weight="700" font-size="38" letter-spacing="3" fill="#fbf1d8">${String(
      c.word || 'Café',
    )
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')}</text>` +
    // a plant in a clay pot
    `<ellipse cx="846" cy="590" rx="66" ry="10" fill="#2a160b" opacity=".2"/>` +
    [
      [-46, 104, 54],
      [46, 100, 54],
      [-30, 140, 66],
      [32, 142, 66],
      [-12, 172, 74],
      [14, 168, 72],
      [-58, 70, 44],
      [60, 66, 44],
      [0, 122, 62],
    ]
      .map(([X, Y, z], i) => {
        const a = Math.atan2(X, Y) * 57.3;
        return (
          L(
            `M838 520Q${q(838 + X * 0.3)} ${q(520 - Y * 0.6)} ${q(838 + X)} ${q(520 - Y + z * 0.4)}`,
            3,
            0.7,
            dk(leaf, 0.2),
          ) +
          `<g transform="translate(${q(838 + X)} ${q(520 - Y + z * 0.4)}) rotate(${q(a)})">${P(`M0 0C${q(-z * 0.42)} ${q(-z * 0.3)} ${q(-z * 0.3)} ${q(-z * 0.8)} 0 ${-z}C${q(z * 0.3)} ${q(-z * 0.8)} ${q(z * 0.42)} ${q(-z * 0.3)} 0 0Z`, i % 2 ? lt(leaf, 0.14) : dk(leaf, 0.06), 2.4)}${L(`M0 -2V${q(-z * 0.86)}`, 1.6, 0.4)}</g>`
        );
      })
      .join('') +
    P('M798 520H878L866 590H810Z', '#c47d50', 2.8) +
    P('M790 508H886V526H790Z', '#d59263', 2.8) +
    F('M804 528L814 588H824L816 528Z', '#fff0d0', 0.3)
  );
}
