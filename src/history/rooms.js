// Interiors for the history book: the back wall of a room, with its windows, ceiling and furniture,
// as the kind of place asks for it.
// wall(o) is [width, height, drawing, lights]: 100 units are one unit of the stage. o: {kind, W, y
// (year), b (house spec), A (country colours), sky [top, bottom, lamps], hills (colours), zone,
// view ('sea'|'town'|'hills'), strip(w, h, y) (the country's own pattern), words, seed}
import { rng } from '../engine/core.js';
import * as P from './cutouts.js';
import { mix } from './people.js';
import { ON, board, text } from './props.js';
import { bloss } from '../art/coffee-heaps.js';

const INK = '#3a2415',
  GOLD = '#d3a04a',
  WOOD = '#8f5d37',
  DARK = '#5d3820',
  CREAM = '#f3e3bf',
  PAPER = '#fbf3df',
  f1 = (n) => (+n).toFixed(1);
const S = (d, f, w = 2, x = '') =>
  `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const L = (d, w = 1.4, o = 0.7, c = INK) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const F = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
const R = (x, y, w, h, f, r = 0, sw = 2) =>
  `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`;
const O = (x, y, r, f, sw = 1.8, ry) =>
  `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(ry ?? r)}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`;
const T = (x, y, k, s) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">${s}</g>`;
const N = (n, f) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i)).join('');
const dk = (c, k = 0.25) => mix(c, '#2a1a12', k),
  lt = (c, k = 0.3) => mix(c, '#fff6e0', k);
export const H = 640; // the wall is 6.4 units high
const FL = H - 6; // its foot

// ---- the surface of the wall
const SKIN = {
  plank: (W, c) =>
    R(0, 0, W, FL, c) +
    L(
      N(Math.floor(W / 46), (i) => `M${23 + i * 46} 4V${FL}`),
      1.6,
      0.45,
    ) +
    L(
      N(Math.floor(W / 46), (i) => `M${30 + i * 46} ${60 + ((i * 97) % 480)}q8 14 0 40`),
      1.1,
      0.3,
    ),
  log: (W, c) =>
    R(0, 0, W, FL, c) +
    N(
      Math.floor(FL / 38),
      (i) =>
        F(`M2 ${i * 38 + 4}H${W - 2}V${i * 38 + 12}H2Z`, '#fff1d0', 0.16) + L(`M2 ${(i + 1) * 38}H${W - 2}`, 3, 0.5),
    ),
  brick: (W, c) =>
    R(0, 0, W, FL, c) +
    L(
      N(
        Math.floor(FL / 22),
        (i) =>
          `M2 ${22 * (i + 1)}H${W - 2}` +
          N(Math.floor(W / 104), (j) => `M${(i % 2 ? 26 : 78) + j * 104} ${22 * i}V${22 * (i + 1)}`),
      ),
      1.2,
      0.28,
    ),
  stone: (W, c, r) =>
    R(0, 0, W, FL, c) +
    N(Math.floor((W * FL) / 26000), () => {
      const x = 10 + r() * (W - 90),
        y = 10 + r() * (FL - 60),
        w = 38 + r() * 44,
        h = 20 + r() * 18;
      return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="6" fill="${r() < 0.5 ? dk(c, 0.08) : lt(c, 0.22)}" stroke="${INK}" stroke-width="1" stroke-opacity=".35"/>`;
    }),
  mud: (W, c, r) =>
    R(0, 0, W, FL, c) +
    L(
      N(Math.floor(W / 24), () => {
        const x = r() * W,
          y = r() * FL;
        return `M${f1(x)} ${f1(y)}q${f1(8 + r() * 14)} ${f1(-4 + r() * 8)} ${f1(20 + r() * 20)} 0`;
      }),
      1.4,
      0.22,
    ),
  bamboo: (W, c) =>
    R(0, 0, W, FL, c) +
    L(
      N(Math.floor(W / 20), (i) => `M${10 + i * 20} 2V${FL}`),
      1.3,
      0.4,
    ) +
    L(
      N(8, (i) => `M2 ${40 + i * 78}H${W - 2}`),
      4,
      0.4,
      '#7a5a30',
    ),
  plaster: (W, c, r) =>
    R(0, 0, W, FL, c) +
    L(
      N(Math.floor(W / 90), () => {
        const x = r() * W,
          y = r() * FL * 0.7;
        return `M${f1(x)} ${f1(y)}l${f1(6 + r() * 10)} ${f1(3 + r() * 6)}`;
      }),
      1.2,
      0.2,
    ),
  paint: (W, c) => R(0, 0, W, FL, c),
  felt: (W, c) =>
    R(0, 0, W, FL, c) +
    L(
      `M2 0L70 90L140 0L210 90L280 0L350 90L420 0L490 90L560 0L630 90L700 0L770 90L840 0L910 90L980 0L1050 90L1120 0L1190 90L1260 0L1330 90L1400 0L1470 90L1540 0L1610 90L1680 0M2 180L70 90L140 180L210 90L280 180L350 90L420 180L490 90L560 180L630 90L700 180L770 90L840 180L910 90L980 180L1050 90L1120 180L1190 90L1260 180L1330 90L1400 180L1470 90L1540 180L1610 90L1680 180`,
      5,
      0.8,
      '#a5503a',
    ),
};
// ---- what is seen through a window
function view(x, y, w, h, o, id, clip) {
  const [a, b] = o.sky,
    C = o.hills,
    r = rng(o.seed + Math.round(x)),
    base = y + h * 0.74;
  let s = `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><clipPath id="${id}c"><path d="${clip}"/></clipPath></defs><g clip-path="url(#${id}c)"><rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" fill="url(#${id})"/>`;
  s += S(
    `M${x - 4} ${y + h + 6}V${base}Q${x + w * 0.28} ${base - 26 - r() * 20} ${x + w * 0.52} ${base - 4}T${x + w + 6} ${base - 16}V${y + h + 6}Z`,
    C[1],
    1.4,
  );
  if (o.view === 'sea')
    s +=
      F(`M${x - 4} ${base + 10}H${x + w + 8}V${y + h + 8}H${x - 4}Z`, '#6ea3aa') +
      L(`M${x + 4} ${base + 20}q8 -5 16 0t16 0M${x + w * 0.5} ${base + 28}q8 -5 16 0t16 0`, 1.3, 0.6, '#f4ead2') +
      S(`M${x + w * 0.56} ${base + 12}h26l-5 9h-16zM${x + w * 0.56 + 12} ${base + 10}v-24l13 20z`, '#f3e3bf', 1.1);
  else if (o.view === 'town')
    s += N(Math.ceil(w / 26), (i) => {
      const X = x + i * 27 - 6,
        q = 26 + r() * (o.y > 1950 ? 60 : 24);
      return (
        R(X, y + h - q, 26, q + 8, [lt(o.A[0], 0.5), '#e6cf9f', lt(o.A[1], 0.5), '#d9b888'][i % 4], 0, 1.2) +
        (o.y > 1950
          ? ''
          : S(`M${X - 3} ${y + h - q}L${X + 13} ${y + h - q - 13}L${X + 29} ${y + h - q}Z`, '#a5553c', 1.2)) +
        R(X + 8, y + h - q + 9, 8, 9, '#f3cf84', 0, 0.8)
      );
    });
  else
    s +=
      S(
        `M${x - 4} ${y + h + 6}V${base + 14}Q${x + w * 0.5} ${base + 2} ${x + w + 6} ${base + 18}V${y + h + 6}Z`,
        C[2],
        1.3,
      ) +
      (w > 60
        ? o.zone === 'nor'
          ? S(`M${x + w * 0.74} ${base + 18}l-13 0 9 -16h-6l10 -20 10 20h-6l9 16z`, '#4f7f5a', 1.2)
          : o.zone === 'trop'
            ? L(`M${x + w * 0.76} ${base + 24}q-3 -22 3 -42`, 3, 1, '#6b4a2c') +
              L(
                `M${x + w * 0.77} ${base - 18}q-14 -8 -20 4M${x + w * 0.77} ${base - 18}q14 -8 20 4M${x + w * 0.77} ${base - 18}q-4 -14 -16 -12M${x + w * 0.77} ${base - 18}q6 -14 16 -10`,
                3,
                1,
                '#4f7f45',
              )
            : O(x + w * 0.76, base + 2, 13, '#6f8f4f', 1.2) + L(`M${x + w * 0.76} ${base + 14}v12`, 3, 1, '#6b4a2c')
        : '');
  if (o.wet)
    s += L(
      N(Math.floor(w / 9), () => {
        const X = x + r() * w,
          Y = y + r() * h;
        return `M${f1(X)} ${f1(Y)}l-3 11`;
      }),
      1.1,
      0.5,
      '#eef4f4',
    );
  return s + '</g>';
}
function win(x, y, w, h, k, o, id) {
  const fr =
    o.y >= 1960 && k === 'wide' ? '#5a5f62' : k === 'tiny' ? DARK : k === 'shutter' ? '#7a5232' : o.trim || WOOD;
  let clip = `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
  if (k === 'arch') clip = `M${x} ${y + h}V${y + w * 0.5}A${w / 2} ${w / 2} 0 01${x + w} ${y + w * 0.5}V${y + h}Z`;
  if (k === 'point')
    clip = `M${x} ${y + h}V${y + h * 0.3}Q${x + 2} ${y + h * 0.1} ${x + w / 2} ${y}Q${x + w - 2} ${y + h * 0.1} ${x + w} ${y + h * 0.3}V${y + h}Z`;
  let s =
    view(x, y, w, h, o, id, clip) +
    `<path d="${clip}" fill="none" stroke="${INK}" stroke-width="9"/><path d="${clip}" fill="none" stroke="${fr}" stroke-width="5.5"/>`;
  if (k === 'lattice')
    s += L(
      N(
        Math.ceil((w + h) / 15),
        (i) =>
          `M${f1(x + Math.max(0, i * 15 - h))} ${f1(y + Math.min(h, i * 15))}L${f1(x + Math.min(w, i * 15))} ${f1(y + Math.max(0, i * 15 - w))}M${f1(x + w - Math.max(0, i * 15 - h))} ${f1(y + Math.min(h, i * 15))}L${f1(x + w - Math.min(w, i * 15))} ${f1(y + Math.max(0, i * 15 - w))}`,
      ),
      2.6,
      0.9,
      DARK,
    );
  else if (k === 'paper')
    s +=
      F(clip, '#fbf3df', 0.82) +
      L(
        N(3, (i) => `M${x + (w * (i + 1)) / 4} ${y}V${y + h}`) + N(4, (i) => `M${x} ${y + (h * (i + 1)) / 5}H${x + w}`),
        2.6,
        0.9,
        DARK,
      );
  else if (k === 'tiny') s += L(`M${x + w / 2} ${y}V${y + h}`, 4, 1, DARK);
  else if (k === 'wide')
    s += L(
      N(
        Math.max(1, Math.round(w / 90)) - 1,
        (i) => `M${x + ((i + 1) * w) / Math.max(1, Math.round(w / 90))} ${y}V${y + h}`,
      ),
      5,
      1,
      fr,
    );
  else {
    s += L(
      `M${x + w / 2} ${y + (k === 'arch' ? 2 : 0)}V${y + h}M${x} ${y + h * 0.52}H${x + w}` +
        (k === 'arch' ? '' : `M${x} ${y + h * 0.26}H${x + w}M${x} ${y + h * 0.77}H${x + w}`),
      3.4,
      1,
      fr,
    );
  }
  if (k === 'shutter' || k === 'louvre')
    s += [x - w * 0.5 - 4, x + w + 4]
      .map(
        (X) =>
          R(X, y - 2, w * 0.5, h + 4, o.sh || lt(o.A[1], 0.15), 1, 2) +
          L(
            N(Math.floor(h / 11), (i) => `M${X + 5} ${y + 8 + i * 11}H${X + w * 0.5 - 5}`),
            1.4,
            0.5,
          ),
      )
      .join('');
  if (!/tiny|lattice|paper/.test(k)) s += R(x - 9, y + h + 2, w + 18, 9, lt(fr, 0.25), 1, 1.7);
  return s;
}
// ---- furniture against the wall
const jars = (x, y, n, r, w = 24) =>
  N(n, (i) => {
    const q = Math.floor(r() * 5),
      X = x + i * w;
    return T(
      X,
      y,
      0.62,
      q === 0
        ? ON.pot('#a92c26', 1880)[1]
        : q === 1
          ? S('M-15 0V-34Q-15 -42 -9 -43H9Q15 -42 15 -34V0Z', ['#b9682f', '#5f7d6a', '#c79540'][i % 3], 2) +
            R(-11, -30, 22, 14, PAPER, 1, 1.2)
          : q === 2
            ? S('M-11 -17H11L8 0H-8Z', '#fffaf0', 1.8) + S('M-9 -34H9L7 -18H-7Z', '#e9efe8', 1.6)
            : q === 3
              ? S('M-13 0V-24L-6 -34V-48H6V-34L13 -24V0Z', '#dcebe8', 1.7, 'fill-opacity=".85"') +
                F('M-12 -16H12V-1H-12Z', '#7a4a26', 0.85)
              : S('M-14 0V-30H14V0Z', '#c4553a', 1.9) + S('M-15 -30H15V-37H-15Z', '#d9c08a', 1.5),
    );
  });
const shelf = (x, y, w, n, r, o = {}) =>
  N(
    n,
    (i) => R(x, y + i * 62, w, 9, o.c || WOOD, 1, 1.8) + jars(x + 18, y + i * 62, Math.floor((w - 14) / 25), r, 25),
  ) +
  (o.side === 0
    ? ''
    : R(x - 7, y - 50, 9, n * 62 + 2, o.c || WOOD, 1, 1.8) + R(x + w - 2, y - 50, 9, n * 62 + 2, o.c || WOOD, 1, 1.8));
const books = (x, y, w, n, r, c = WOOD) =>
  R(x, y, w, n * 52 + 8, dk(c, 0.35), 2, 2.2) +
  N(n, (i) => {
    let X = x + 8,
      s = '';
    while (X < x + w - 18) {
      const q = 8 + r() * 8,
        h = 30 + r() * 13;
      s +=
        R(
          X,
          y + 48 + i * 52 - h,
          q,
          h,
          ['#8a3b2c', '#41658a', '#5f7d45', '#b98542', '#6b4a6a', '#d9c08a'][Math.floor(r() * 6)],
          1,
          1.2,
        ) + L(`M${X + 2} ${y + 48 + i * 52 - h + 7}h${q - 4}`, 1.4, 0.8, '#f0d08a');
      X += q + 0.6;
    }
    return s + R(x + 4, y + 48 + i * 52, w - 8, 6, c, 0, 1.4);
  }) +
  `<rect x="${x}" y="${y}" width="${w}" height="${n * 52 + 8}" rx="2" fill="none" stroke="${INK}" stroke-width="8"/><rect x="${x}" y="${y}" width="${w}" height="${n * 52 + 8}" rx="2" fill="none" stroke="${c}" stroke-width="5"/>`;
const cabinet = (x, y, w, n) =>
  R(x, y, w, FL - y, '#8d9a8c', 2, 2.2) +
  N(n, (i) => {
    const h = (FL - y - 8) / n;
    return (
      R(x + 5, y + 4 + i * h, w - 10, h - 5, '#a3ae9f', 1, 1.6) +
      R(x + w / 2 - 9, y + h * 0.34 + i * h, 18, 6, CREAM, 1, 1.1)
    );
  });
const pigeon = (x, y, w, h, r) => {
  const n = Math.floor(w / 26),
    m = Math.floor(h / 24);
  return (
    R(x, y, w, h, dk(WOOD, 0.3), 2, 2.2) +
    N(n * m, (i) => {
      const X = x + 4 + (i % n) * ((w - 8) / n),
        Y = y + 4 + Math.floor(i / n) * ((h - 8) / m);
      return (
        R(X, Y, (w - 8) / n - 2, (h - 8) / m - 2, dk(WOOD, 0.5), 0, 1) +
        (r() < 0.72
          ? F(
              `M${f1(X + 3)} ${f1(Y + (h - 8) / m - 4)}h${f1((w - 8) / n - 9)}v${f1(-4 - r() * 8)}h${f1(-(w - 8) / n + 9)}z`,
              PAPER,
            )
          : '')
      );
    })
  );
};
const frame = (x, y, w, h, s, c = GOLD) =>
  R(x - 6, y - 6, w + 12, h + 12, c, 2, 2) +
  R(x, y, w, h, PAPER, 0, 1.4) +
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">${s}</svg>`;
const chart = (c) =>
  F('M0 0H100V100H0Z', '#e9d7a6') +
  S('M14 56Q22 28 46 32Q60 18 78 34Q94 44 84 62Q70 82 52 74Q34 86 24 74Q10 70 14 56Z', '#b9c08a', 2) +
  L('M30 60Q46 38 62 50T80 44', 2.4, 0.9, c) +
  L('M0 25H100M0 50H100M0 75H100M25 0V100M50 0V100M75 0V100', 0.8, 0.35);
const plant = (c) =>
  F('M0 0H100V100H0Z', '#f7ecd0') +
  L('M50 92Q48 60 52 20', 3, 1, '#6b5a34') +
  [
    [50, 74, 30],
    [51, 56, 26],
    [52, 38, 20],
  ]
    .map(([x, y, k]) =>
      S(
        `M${x} ${y}Q${x + k * 0.6} ${y - 16} ${x + k * 1.25} ${y - 6}Q${x + k * 0.7} ${y + 8} ${x} ${y}ZM${x} ${y}Q${x - k * 0.6} ${y - 16} ${x - k * 1.25} ${y - 6}Q${x - k * 0.7} ${y + 8} ${x} ${y}Z`,
        '#6f8f52',
        1.4,
      ),
    )
    .join('') +
  bloss(
    [
      [56, 59],
      [45, 61],
      [55, 41],
      [47, 43],
      [56, 77],
      [45, 78],
    ],
    7.5,
    0.8,
  );
const drape = (x, w, h, c) =>
  S(
    `M${x} 0H${x + w}Q${x + w * 0.92} ${h * 0.5} ${x + w * 0.72} ${h}Q${x + w * 0.5} ${h - 12} ${x + w * 0.28} ${h}Q${x + w * 0.08} ${h * 0.5} ${x} 0Z`,
    c,
    2.2,
  ) +
  L(
    N(
      4,
      (i) =>
        `M${x + w * (0.2 + i * 0.2)} 4Q${x + w * (0.22 + i * 0.18)} ${h * 0.5} ${x + w * (0.34 + i * 0.11)} ${h - 12}`,
    ),
    1.6,
    0.4,
  );
const column = (x, y, c = '#efe6d2') =>
  S(`M${x - 22} ${FL}V${FL - 16}H${x + 22}V${FL}ZM${x - 24} ${y}H${x + 24}V${y + 14}H${x - 24}Z`, c, 2) +
  S(`M${x - 16} ${FL - 16}L${x - 14} ${y + 14}H${x + 14}L${x + 16} ${FL - 16}Z`, lt(c, 0.2), 2) +
  L(`M${x - 6} ${y + 18}V${FL - 18}M${x + 5} ${y + 18}V${FL - 18}`, 1.4, 0.35);
const hearth = (x, w, old) => {
  const y = FL - 150;
  return (
    S(`M${x} ${FL}V${y}H${x + w}V${FL}Z`, old ? '#b9ab92' : '#b0583c', 2.3) +
    (old
      ? ''
      : L(
          N(6, (i) => `M${x + 2} ${y + 24 * (i + 1)}H${x + w - 2}`),
          1.2,
          0.4,
        )) +
    S(`M${x + 22} ${FL}V${y + 62}Q${x + w / 2} ${y + 30} ${x + w - 22} ${y + 62}V${FL}Z`, '#2a1d18', 2.2) +
    S(
      `M${x + w / 2 - 26} ${FL - 4}Q${x + w / 2 - 34} ${FL - 34} ${x + w / 2 - 8} ${FL - 58}Q${x + w / 2 - 6} ${FL - 42} ${x + w / 2 + 4} ${FL - 48}Q${x + w / 2 + 28} ${FL - 34} ${x + w / 2 + 26} ${FL - 4}Z`,
      '#e8923a',
      1.6,
    ) +
    F(
      `M${x + w / 2 - 12} ${FL - 4}Q${x + w / 2 - 14} ${FL - 22} ${x + w / 2} ${FL - 32}Q${x + w / 2 + 14} ${FL - 18} ${x + w / 2 + 12} ${FL - 4}Z`,
      '#f8d987',
    ) +
    R(x - 10, y - 12, w + 20, 14, old ? '#8f5d37' : '#e6d6b4', 2, 2) +
    jars(x + 22, y - 12, Math.floor((w - 20) / 34), rng(x + 3), 34) +
    S(
      `M${x + 14} ${y - 12}L${x + 30} 0H${x + w - 30}L${x + w - 14} ${y - 12}Z`,
      old ? '#cbbd9f' : '#c98a6a',
      1.8,
      'opacity=".55"',
    )
  );
};
const stove = (x, c) =>
  R(x + 34, 0, 16, FL - 190, '#3a3634', 0, 2) +
  S(`M${x} ${FL}V${FL - 176}Q${x + 42} ${FL - 204} ${x + 84} ${FL - 176}V${FL}Z`, c, 2.3) +
  L(
    `M${x + 4} ${FL - 128}H${x + 80}M${x + 4} ${FL - 76}H${x + 80}M${x + 28} ${FL - 180}V${FL - 6}M${x + 56} ${FL - 180}V${FL - 6}`,
    1.6,
    0.5,
  ) +
  R(x + 24, FL - 62, 36, 34, '#2a1d18', 3, 2) +
  F(`M${x + 30} ${FL - 32}q4 -18 12 -22q10 8 12 22z`, '#e8923a');
const pendant = (x, y, c, k) =>
  k === 'oil'
    ? L(`M${x} 0V${y - 26}`, 2.4, 0.9) +
      S(`M${x - 20} ${y - 12}Q${x} ${y - 32} ${x + 20} ${y - 12}Z`, GOLD, 1.7) +
      S(
        `M${x - 13} ${y - 12}Q${x - 17} ${y + 10} ${x} ${y + 14}Q${x + 17} ${y + 10} ${x + 13} ${y - 12}Z`,
        '#f8e2a8',
        1.6,
      )
    : k === 'brass'
      ? L(`M${x} 0V${y - 22}`, 2.4, 0.9) +
        S(`M${x - 16} ${y - 22}H${x + 16}L${x + 22} ${y + 4}Q${x} ${y + 20} ${x - 22} ${y + 4}Z`, GOLD, 1.8) +
        N(5, (i) => O(x - 14 + i * 7, y - 4, 2.5, '#fbe7a8', 0.8))
      : k === 'crystal'
        ? L(`M${x} 0V${y - 40}`, 3, 0.9, GOLD) +
          S(`M${x - 56} ${y - 6}Q${x} ${y + 30} ${x + 56} ${y - 6}Q${x} ${y + 12} ${x - 56} ${y - 6}Z`, GOLD, 1.8) +
          N(
            7,
            (i) =>
              R(x - 54 + i * 18 - 2, y - 22 - (i === 3 ? 10 : 0), 5, 16, PAPER, 1, 1.1) +
              S(`M${x - 51.5 + i * 18} ${y - 34 - (i === 3 ? 10 : 0)}q-5 7 0 11q5 -4 0 -11z`, '#f3b04a', 0.9),
          ) +
          N(6, (i) => O(x - 40 + i * 16, y + 14 - Math.abs(i - 2.5) * 3, 3, '#dcebe8', 0.8))
        : k === 'tube'
          ? R(x - 70, y - 60, 140, 12, '#f7f7ee', 3, 1.8) + L(`M${x - 50} 0V${y - 60}M${x + 50} 0V${y - 60}`, 2, 0.8)
          : L(`M${x} 0V${y - 22}`, 2.4, 0.9) +
            S(
              `M${x - 24} ${y + 4}Q${x - 22} ${y - 20} ${x} ${y - 24}Q${x + 22} ${y - 20} ${x + 24} ${y + 4}Z`,
              c,
              1.8,
            ) +
            S(`M${x - 9} ${y + 4}Q${x} ${y + 18} ${x + 9} ${y + 4}Z`, '#f8e7a8', 1.4);
const beams = (W, c = WOOD) =>
  R(0, 0, W, 26, c, 0, 2.2) +
  N(Math.round(W / 190), (i) => {
    const n = Math.round(W / 190);
    return R(((i + 0.5) * W) / n - 12, 24, 24, 20, dk(c, 0.15), 1, 2);
  });
const truss = (W, c = '#6b625a') =>
  N(Math.round(W / 330), (i) => {
    const n = Math.round(W / 330),
      w = W / n,
      x = i * w;
    return (
      L(
        `M${x + 4} 92H${x + w - 4}M${x + 4} 92L${x + w / 2} 6L${x + w - 4} 92M${x + w / 2} 8V92M${x + w * 0.25} 50L${x + w / 2} 92L${x + w * 0.75} 50`,
        10,
        1,
      ) +
      L(
        `M${x + 4} 92H${x + w - 4}M${x + 4} 92L${x + w / 2} 6L${x + w - 4} 92M${x + w / 2} 8V92M${x + w * 0.25} 50L${x + w / 2} 92L${x + w * 0.75} 50`,
        6,
        1,
        c,
      )
    );
  });
const clockAt = (x, y, r = 24) => T(x - r, y - r, r / 60, P.clock()[2] + L('M60 60V30M60 60L78 70', 5, 1));
const pulley = (x, y, r) =>
  O(x, y, r, 'none', 7) +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#8a7a68" stroke-width="4"/>` +
  L(`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`, 3, 0.9, '#8a7a68') +
  O(x, y, 5, GOLD, 1.4);

const PAINT = {
  cafe: ['#e3c48e', '#d8b98a', '#c9d3b8', '#dcb59a'],
  office: ['#e2d5b4', '#cfd6c4', '#e6d3a8'],
  hall: ['#e8dcc0', '#dcc9a8', '#d6d8cc'],
  lab: ['#dfe6da', '#e8e4d2'],
  works: ['#d9c9a8', '#cfc4ae'],
  press: ['#dcc9a0', '#d8cdb4'],
  store: ['#cdb896', '#c9b28c'],
  home: ['#ead3a4', '#e6c9a0', '#dfd3b4'],
  palace: ['#e0c088', '#c98f78', '#8fae9f'],
  chapel: ['#efe6d0', '#e6dcc4'],
};

export function wall(o) {
  const { kind: k, W, y, A } = o,
    r = rng(o.seed || 1),
    b = o.b || {},
    med = o.sub === 'med',
    east = o.sub === 'east',
    rough = /mud|mudbrick|turf|bamboo|leaf|log|coral|felt/.test(b.w || ''),
    id = 'v' + (o.seed % 9999);
  const mat =
    b.w === 'felt'
      ? 'felt'
      : b.w === 'log'
        ? 'log'
        : /bamboo|leaf|reed/.test(b.w || '')
          ? 'bamboo'
          : /mud|turf|coral/.test(b.w || '')
            ? 'mud'
            : b.w === 'brick' && /works|store|press|cafe/.test(k) && r() < 0.8
              ? 'brick'
              : b.w === 'stone' && (/store|chapel|works/.test(k) || y < 1750)
                ? 'stone'
                : b.w === 'plank' && (/store|works|home/.test(k) || (y < 1900 && !/palace|hall/.test(k)))
                  ? 'plank'
                  : /store/.test(k) && y < 1900
                    ? 'plank'
                    : y >= 1950
                      ? 'paint'
                      : 'plaster';
  const pc = PAINT[k][Math.floor(r() * PAINT[k].length)],
    c = {
      felt: '#e9dcc0',
      log: '#b98a56',
      bamboo: '#d9bd84',
      mud: b.c && mat === 'mud' ? lt(b.c, 0.2) : '#cfa878',
      brick: '#bd7152',
      stone: '#d6c8a8',
      plank: lt(b.c || '#b98a56', 0.12),
      paint: pc,
      plaster: pc,
    }[mat];
  o.trim = mat === 'plank' || mat === 'log' ? dk(c, 0.3) : k === 'palace' ? GOLD : y >= 1955 ? '#d9d2c0' : WOOD;
  const w0 =
    b.o === 'paper'
      ? 'paper'
      : b.o === 'lattice' && y < 1930
        ? 'lattice'
        : k === 'chapel' || k === 'palace'
          ? med
            ? 'point'
            : 'arch'
          : b.o === 'arch'
            ? 'arch'
            : y >= 1955 && !rough
              ? 'wide'
              : rough || (b.o === 'tiny' && y < 1900)
                ? 'tiny'
                : b.o === 'louvre' || (b.o === 'shutter' && r() < 0.6)
                  ? 'shutter'
                  : 'sash';
  let s = SKIN[mat](W, c, r),
    lights = [];
  // the ceiling, and a base along the foot of the wall
  if (/works|store/.test(k)) s += y >= 1850 && mat !== 'bamboo' ? truss(W, y > 1900 ? '#7c8280' : WOOD) : beams(W);
  else if (mat === 'felt') s += '';
  else if ((y < 1880 && !/palace|hall/.test(k)) || rough) s += beams(W, mat === 'log' ? '#8f6238' : WOOD);
  else s += R(0, 0, W, 16, lt(c, 0.35), 0, 2) + R(0, 16, W, 7, dk(c, 0.1), 0, 1.4);
  const dado =
    !rough && !/store|works/.test(k) && !/plank|brick|stone|log/.test(mat)
      ? k === 'cafe' || k === 'office' || k === 'hall'
        ? 150
        : k === 'palace'
          ? 120
          : 0
      : 0;
  if (dado) {
    const q =
      y >= 1960 ? lt(A[1], 0.3) : k === 'palace' ? '#7a4a3a' : k === 'cafe' && r() < 0.5 ? dk(A[0], 0.15) : WOOD;
    s +=
      R(0, FL - dado, W, dado, q, 0, 2) +
      (y < 1960 ? N(Math.floor(W / 92), (i) => R(10 + i * 92, FL - dado + 18, 74, dado - 44, 'none', 2, 1.6)) : '') +
      R(0, FL - dado - 9, W, 11, lt(q, 0.28), 1, 1.8);
  }
  s += R(0, FL - 16, W, 16, rough ? dk(c, 0.2) : dk(WOOD, 0.1), 0, 2);
  if (o.strip && /palace|cafe|home|hall|chapel/.test(k) && mat !== 'felt' && y < 1990 && !rough)
    // the country's own border runs along the wall
    s += `<g opacity=".92">${o.strip(W, 26, dado ? FL - dado - 38 : 34)}</g>`;
  // windows, evenly over the wall; the furniture stands between them
  const n = W > 1300 ? 4 : W > 1000 ? 3 : 2,
    big = w0 === 'wide',
    ww = { wide: 170, tiny: 52, sash: 92, shutter: 78, arch: 100, point: 96, lattice: 100, paper: 150 }[w0],
    hh = { wide: 190, tiny: 58, sash: 190, shutter: 160, arch: 220, point: 230, lattice: 140, paper: 180 }[w0],
    wy =
      { wide: 150, tiny: 210, sash: 140, shutter: 160, arch: 120, point: 112, lattice: 170, paper: 170 }[w0] +
      (/works|store/.test(k) ? 0 : 0),
    slot = W / n,
    X = Array.from({ length: n }, (_, i) => (i + 0.5) * slot);
  const wins =
      k === 'store'
        ? [n > 2 ? 1 : 0]
        : k === 'lab' || k === 'works'
          ? [0, n - 1]
          : k === 'home'
            ? [n > 2 ? 1 : 1]
            : k === 'press'
              ? [0, n - 1]
              : k === 'office'
                ? n > 3
                  ? [0, 3]
                  : [0]
                : k === 'cafe'
                  ? n > 3
                    ? [0, 3]
                    : n > 2
                      ? [0, 2]
                      : [1]
                  : X.map((_, i) => i),
    rest = X.map((_, i) => i).filter((i) => !wins.includes(i));
  for (const i of wins) s += win(X[i] - ww / 2, wy, ww, hh, w0, o, id + i);
  const free = rest.map((i) => X[i]),
    at = (i) => free[i % Math.max(1, free.length)] ?? W / 2;
  if (k === 'cafe') {
    for (const [j, x] of free.entries())
      if (j === 0) s += shelf(x - slot * 0.36, 196, slot * 0.72, 3, r, { c: y >= 1960 ? '#c9a878' : WOOD });
      else
        s +=
          y >= 1700 && !rough
            ? frame(
                x - 74,
                150,
                148,
                104,
                F('M0 0H100V100H0Z', '#cfe0dc') + F('M0 100L60 0H86L26 100Z', '#ffffff', 0.4),
                GOLD,
              ) +
              (y > 1900
                ? T(
                    x,
                    330,
                    1,
                    R(-62, -40, 124, 84, '#2f3a34', 3, 2.4) +
                      board(0, -16, 104, o.words || 'COFFEE', 20, '#f3ead6', 1) +
                      L('M-44 6H20M-44 20H8M32 6H46M32 20H46', 2.2, 0.7, '#f3ead6'),
                  )
                : '')
            : shelf(x - slot * 0.34, 214, slot * 0.68, 2, r);
    if (y >= 1720 && n > 2 && !rough) s += clockAt((X[0] + X[1]) / 2 - 8, 150, 24);
  }
  if (k === 'office') {
    for (const [j, x] of free.entries())
      s +=
        j === 0
          ? y >= 1950
            ? cabinet(x - slot * 0.38, 330, 62, 4) +
              cabinet(x - slot * 0.38 + 66, 330, 62, 4) +
              frame(x + 6, 150, 120, 96, chart(A[0]))
            : y < 1700
              ? pigeon(x - slot * 0.36, 170, slot * 0.72, 190, r)
              : books(x - slot * 0.38, 170, slot * 0.76, 6, r)
          : y >= 1960
            ? books(x - 90, 200, 180, 4, r, '#c9b08a')
            : pigeon(x - 86, 180, 172, 170, r);
    if (y >= 1720) s += clockAt(n > 2 ? (X[0] + X[1]) / 2 - 6 : W * 0.5 - 62, n > 2 ? 150 : 128, 24);
  }
  if (k === 'lab') {
    for (const [j, x] of free.entries())
      s +=
        j === 0
          ? N(
              3,
              (i) =>
                R(x - slot * 0.36, 226 + i * 66, slot * 0.72, 8, '#c9b08a', 1, 1.7) +
                N(Math.floor((slot * 0.72) / 34), (q) =>
                  T(
                    x - slot * 0.36 + 18 + q * 34,
                    226 + i * 66,
                    0.7,
                    (q + i) % 3 === 0
                      ? ON.flasks()[1]
                      : (q + i) % 3 === 1
                        ? ON.sprout()[1]
                        : S('M-14 0V-36H14V0Z', '#dcebe8', 1.7, 'fill-opacity=".85"') +
                          F('M-13 -20H13V-1H-13Z', ['#7a4a26', '#b9c08a', '#c4553a'][q % 3], 0.85) +
                          S('M-15 -36H15V-43H-15Z', '#3a3634', 1.4),
                  ),
                ),
            )
          : frame(x - 60, 150, 120, 160, plant(), WOOD);
    if (n < 3) s += frame(W * 0.5 - 40, 130, 80, 104, plant(), WOOD);
  }
  if (k === 'works') {
    for (const [j, x] of free.entries())
      s +=
        j === 0 && y >= 1840
          ? pulley(x - 44, 176, 40) +
            pulley(x + 64, 250, 26) +
            L(`M${x - 44} 136L${x + 64} 224M${x - 44} 216L${x + 64} 276`, 5, 0.9, '#5a4a3a')
          : y >= 1800
            ? clockAt(x, 170, 34)
            : shelf(x - slot * 0.34, 230, slot * 0.68, 2, r);
    if (y >= 1840)
      s +=
        L(`M0 124H${W}`, 13, 1) +
        L(`M0 124H${W}`, 9, 1, '#9aa3a0') +
        N(Math.round(W / 240), (i) => R(120 + i * 240, 116, 14, 17, '#7c8280', 2, 1.6));
  }
  if (k === 'press') {
    for (const x of free) s += pigeon(x - slot * 0.36, 330, slot * 0.72, 130, r);
    s +=
      L(`M20 116Q${W / 2} 148 ${W - 20} 116`, 2.6, 0.9) +
      N(Math.floor((W - 80) / 92), (i) => {
        const x = 52 + i * 92,
          q = 116 + 30 * (1 - ((x - W / 2) / (W / 2)) ** 2);
        return (
          S(`M${x} ${q}H${x + 58}V${q + 74}H${x}Z`, PAPER, 1.7) +
          (o.words ? board(x + 29, q + 15, 48, o.words, 9, INK, 1) : L(`M${x + 12} ${q + 14}h34`, 3, 0.7)) +
          L(`M${x + 8} ${q + 28}h42M${x + 8} ${q + 38}h42M${x + 8} ${q + 48}h42M${x + 8} ${q + 58}h26`, 1.3, 0.5) +
          R(x + 26, q - 6, 6, 12, WOOD, 1, 1)
        );
      });
  }
  if (k === 'store') {
    for (const [j, x] of free.entries()) {
      const m = Math.floor((slot * 0.8) / 60);
      s += N(3, (q) =>
        N(m - q, (i) => T(x - (m - q) * 30 + i * 60, FL - 74 - q * 50, 0.82, P.sack((i + q + j) % 3)[2])),
      );
    }
    s += L(`M${W * 0.5} 92V250`, 5, 0.9) + S(`M${W * 0.5 - 8} 250q-4 18 8 22t16 -10`, 'none', 5);
  }
  if (k === 'home') {
    for (const [j, x] of free.entries())
      s +=
        j === 0
          ? /nor|temp/.test(o.zone) && y > 1700 && y < 1960 && !rough
            ? stove(x - 42, lt(A[1], 0.2))
            : y < 1950 || rough
              ? hearth(x - 80, 160, rough || y < 1750)
              : shelf(x - slot * 0.34, 230, slot * 0.68, 3, r)
          : shelf(x - slot * 0.32, 250, slot * 0.64, 2, r) + (o.strip ? '' : '');
    if (o.hang) s += T(n > 2 ? (X[0] + X[1]) / 2 - 50 : W * 0.5 - 50, 120, 1, o.hang(100, 130));
  }
  if (k === 'hall') {
    if (y < 1960)
      X.forEach((x, i) => {
        if (i && !(o.words && Math.abs((X[i - 1] + x) / 2 - W / 2) < 150)) s += column((X[i - 1] + x) / 2, 64);
      });
    s += drape(0, slot * 0.34, FL - dado - 60, A[0]) + drape(W - slot * 0.34, slot * 0.34, FL - dado - 60, A[0]);
    if (o.words)
      s += T(
        W / 2,
        92,
        1,
        S('M-190 -24H190L176 0L190 24H-190L-176 0Z', A[1], 2.2) + board(0, 0, 320, o.words, 24, '#fbf3df', 1),
      );
  }
  if (k === 'palace') {
    X.forEach((x, i) => {
      if (i) s += column((X[i - 1] + x) / 2, 56, '#e9d3a6');
    });
    s += X.map(
      (x) =>
        drape(x - ww * 0.72, ww * 0.42, hh + 60, A[0]) +
        `<g transform="translate(${2 * x} 0) scale(-1 1)">${drape(x - ww * 0.72, ww * 0.42, hh + 60, A[0])}</g>`,
    ).join('');
  }
  if (k === 'chapel') {
    s += L(`M${W / 2} 0V84`, 2.4, 0.9) + T(W / 2, 100, 1, S('M-18 -16H18L22 10Q0 26 -22 10Z', GOLD, 1.8));
  }
  // lamps
  const lk =
      k === 'palace' || (k === 'hall' && y < 1950)
        ? 'crystal'
        : y < 1850 && med
          ? 'brass'
          : y < 1915
            ? 'oil'
            : /office|lab|works|press|store/.test(k) && y >= 1950
              ? 'tube'
              : 'shade',
    L1 = /palace|hall/.test(k)
      ? o.words && k === 'hall'
        ? n > 2
          ? [W * 0.25, W * 0.75]
          : []
        : [W * 0.5]
      : k === 'store' || k === 'chapel'
        ? []
        : n > 2
          ? [W * 0.27, W * 0.73]
          : [W * 0.5];
  for (const x of L1) {
    const ly = lk === 'tube' ? 118 : lk === 'crystal' ? 92 : 108;
    s += pendant(x, ly, dk(A[0], 0.05), lk);
    lights.push([x, ly]);
  }
  return [
    W,
    H,
    s,
    lights,
    {
      mat,
      c,
      dado,
      dc: dado ? (y >= 1960 ? lt(A[1], 0.3) : k === 'palace' ? '#7a4a3a' : WOOD) : 0,
      rough,
      top: /works|store/.test(k) || rough || y < 1880 ? WOOD : lt(c, 0.35),
    },
  ];
}
// one side of the room, folded forward: the same wall, a little in shadow, with a door
export function side(D, i, o = {}) {
  const r = rng((o.seed || 1) + 3),
    q = i.dado;
  let s = SKIN[i.mat](D, i.c, r);
  s = s.replace(/L980 0[^"]*/, '');
  if (q) s += R(0, FL - q, D, q, i.dc, 0, 2) + R(0, FL - q - 9, D, 11, lt(i.dc, 0.28), 1, 1.8);
  s += R(0, 0, D, 22, i.top, 0, 2) + R(0, FL - 16, D, 16, i.rough ? dk(i.c, 0.2) : dk(WOOD, 0.1), 0, 2);
  if (o.door) {
    const x = D * 0.52,
      w = 104,
      h = 250;
    s +=
      R(x - w / 2 - 8, FL - h - 8, w + 16, h + 8, lt(WOOD, 0.2), 1, 2.2) +
      R(x - w / 2, FL - h, w, h, i.rough ? '#7a5232' : o.dc || '#7a4a2a', 1, 2) +
      (i.rough
        ? L(
            N(3, (j) => `M${x - w / 2 + ((j + 1) * w) / 4} ${FL - h}V${FL}`),
            1.6,
            0.5,
          )
        : R(x - w / 2 + 12, FL - h + 14, w - 24, h * 0.36, 'none', 1, 1.8) +
          R(x - w / 2 + 12, FL - h * 0.5, w - 24, h * 0.42, 'none', 1, 1.8)) +
      O(x + w / 2 - 14, FL - h * 0.46, 4, GOLD, 1.2);
  }
  return [D, H, s + F(`M0 0H${D}V${FL}H0Z`, '#2a1a12', 0.16)];
}
// a sheet of paper with a title in the words of the source
export const decree = (t, sub, A, k = 1) => [
  300,
  372,
  S('M26 34H274V338H26Z', PAPER, 2.4) +
    S('M12 12H288V42H12Z', '#e6cf9f', 2.2) +
    S('M12 332H288V362H12Z', '#e6cf9f', 2.2) +
    [12, 288].map((x) => O(x, 27, 9, '#c9a873', 2, 15) + O(x, 347, 9, '#c9a873', 2, 15)).join('') +
    `<rect x="38" y="52" width="224" height="272" fill="none" stroke="${A}" stroke-width="2.4" opacity=".8"/>` +
    board(150, 100, 200, t, 34) +
    (sub ? text(150, 162, sub, 19, A) : '') +
    L(
      N(6, (i) => `M62 ${188 + i * 18}H${238 - ((i * 37) % 46)}`),
      2.4,
      0.45,
    ) +
    (k
      ? S('M206 292l-10 38 15 -9 14 13 2 -40z', '#a5281f', 1.6) +
        O(216, 288, 21, '#b8352a', 2.2) +
        O(216, 288, 13, '#a5281f', 1.4)
      : ''),
];
// the light that falls from lamps and through windows
export const glow = ([x, y]) => [
  420,
  420,
  '<defs><radialGradient id="q"><stop stop-color="#ffd890" stop-opacity=".62"/><stop offset=".4" stop-color="#ffbe62" stop-opacity=".24"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient></defs><circle cx="210" cy="210" r="208" fill="url(#q)"/>',
];
// ---- furniture that stands on the floor, by the kind of room and its century: [width, height, drawing, size]
const rack = (rows, w, c = WOOD, back = 1) => {
  const h = rows.length * 78 + 14;
  return [
    w,
    h,
    (back ? R(6, 6, w - 12, h - 10, dk(c, 0.42), 0, 1.6) : '') +
      rows
        .map((list, i) => {
          const y = 78 + i * 78,
            n = list.length,
            st = (w - 24) / n;
          return (
            list.map((s, j) => T(12 + (j + 0.5) * st, y, s[2] || 0.8, ON[s[0]](s[3] || '#a5382b', s[1])[1])).join('') +
            R(4, y, w - 8, 9, c, 1, 1.9)
          );
        })
        .join('') +
      R(2, 2, 11, h - 2, c, 1, 2) +
      R(w - 13, 2, 11, h - 2, c, 1, 2) +
      R(0, 0, w, 11, lt(c, 0.15), 1, 2),
    1,
  ];
};
const divan = (A, B) => [
  330,
  130,
  R(4, 74, 322, 50, WOOD, 3, 2.3) +
    L('M20 92H310M20 106H310', 1.4, 0.4) +
    S('M4 58Q4 48 16 48H314Q326 48 326 58V80H4Z', A, 2.3) +
    [20, 122, 224]
      .map(
        (x, i) =>
          S(`M${x} 50Q${x - 6} 14 ${x + 10} 10H${x + 74}Q${x + 90} 14 ${x + 84} 50Z`, i % 2 ? '#f3e3bf' : B, 2) +
          L(`M${x + 12} 30H${x + 72}M${x + 42} 16V46`, 1.6, 0.4),
      )
      .join('') +
    N(16, (i) => L(`M${14 + i * 20} 80v7`, 2.4, 0.8, GOLD)),
  1,
];
const sofa = (A) => [
  290,
  130,
  R(24, 112, 10, 16, DARK, 1, 1.6) +
    R(256, 112, 10, 16, DARK, 1, 1.6) +
    S('M26 16Q26 6 38 6H252Q264 6 264 16V70H26Z', A, 2.3) +
    S('M4 46Q4 36 18 36Q32 36 32 48V80H258V48Q258 36 272 36Q286 36 286 46V114H4Z', dk(A, 0.1), 2.3) +
    L('M145 8V80M34 98H256', 1.6, 0.5),
  1,
];
const longcase = () => [
  90,
  250,
  S('M14 246V232H76V246ZM20 232V92H70V232ZM10 92V26H80V92ZM8 26Q45 -8 82 26Z', '#7a4a2a', 2.2) +
    O(45, 58, 24, PAPER, 1.8) +
    L('M45 58V40M45 58L57 64', 3, 1) +
    R(32, 108, 26, 100, '#3a2418', 1, 1.6) +
    L('M45 112V176', 2.4, 1, GOLD) +
    O(45, 184, 9, GOLD, 1.6),
  1,
];
const pottree = (c) => [
  130,
  210,
  S('M40 206L34 158H96L90 206Z', c, 2.2) +
    R(30, 150, 70, 13, lt(c, 0.15), 2, 2) +
    L('M65 152Q62 110 66 60', 5, 1, '#6b4a2c') +
    [
      [66, 60, -90],
      [66, 78, -150],
      [66, 78, -30],
      [65, 100, -165],
      [65, 100, -14],
      [64, 122, -178],
      [65, 122, 0],
    ]
      .map(
        ([x, y, a]) =>
          `<g transform="translate(${x} ${y}) rotate(${a})">` +
          S('M0 0Q20 -13 54 -2Q24 13 0 0Z', '#5f8a4c', 1.7) +
          L('M4 0H46', 1, 0.5) +
          '</g>',
      )
      .join(''),
  1,
];
const chest = (A, y) => [
  190,
  110,
  S('M8 44Q8 12 40 10H150Q182 12 182 44Z', '#a87a4c', 2.2) +
    R(8, 44, 174, 60, '#8f5d37', 2, 2.2) +
    [40, 140].map((x) => R(x, 12, 12, 92, '#4a4440', 0, 1.6)).join('') +
    R(84, 38, 22, 24, GOLD, 2, 1.7) +
    O(95, 50, 3.4, INK, 0.8),
  0.9,
];
const typecase = () => [
  230,
  190,
  L('M34 100L22 186M196 100L208 186M28 150H202', 8, 1) +
    L('M34 100L22 186M196 100L208 186M28 150H202', 5, 1, WOOD) +
    S('M10 96L40 30H190L220 96L214 112H16Z', '#8f5d37', 2.3) +
    S('M26 92L48 38H182L204 92Z', '#5d3820', 1.6) +
    N(24, (i) => {
      const q = Math.floor(i / 6),
        x = i % 6;
      return S(
        `M${46 - q * 5 + x * (23 + q * 1.7)} ${50 + q * 12}h${19 + q * 1.5}v8h${-20 - q * 1.5}z`,
        i % 3 ? '#c9b48a' : '#8b8f8d',
        0.9,
      );
    }),
  1,
];
const reams = () => [
  150,
  110,
  N(
    3,
    (i) =>
      S(`M${8 + i * 5} ${100 - i * 26}H${142 - i * 6}V${76 - i * 26}H${8 + i * 5}Z`, i % 2 ? '#f3e3bf' : PAPER, 1.9) +
      L(`M${12 + i * 5} ${92 - i * 26}H${138 - i * 6}M${12 + i * 5} ${84 - i * 26}H${138 - i * 6}`, 1, 0.4),
  ) +
    L('M74 24V100', 4, 0.9, '#a5382b') +
    R(0, 100, 150, 9, WOOD, 0, 1.8),
  0.95,
];
const bench = (c) => [
  300,
  96,
  R(10, 40, 280, 14, c, 2, 2.2) +
    L('M40 54V92M260 54V92M40 76H260', 8, 1) +
    L('M40 54V92M260 54V92M40 76H260', 5, 1, dk(c, 0.12)) +
    R(10, 4, 280, 12, c, 2, 2) +
    L('M24 16V40M276 16V40M108 16V40M192 16V40', 5, 1, dk(c, 0.12)),
  1,
];
const desk = (A, y) => {
  const t =
    y >= 1995
      ? ['computer', 'phone']
      : y >= 1890
        ? ['typewriter', 'ledger', y >= 1925 ? 'phone' : 'ink']
        : ['ledger', 'ink'];
  return [
    250,
    180,
    t.map((k, i) => T(48 + i * (154 / Math.max(1, t.length - 1)), 92, 0.86, ON[k](A, y)[1])).join('') +
      R(6, 92, 238, 14, lt(WOOD, 0.12), 2, 2.2) +
      R(16, 106, 66, 68, WOOD, 1, 2) +
      R(168, 106, 66, 68, WOOD, 1, 2) +
      L('M22 128H76M22 150H76M174 128H228M174 150H228', 1.6, 0.6) +
      O(49, 118, 3, GOLD, 1) +
      O(49, 140, 3, GOLD, 1) +
      O(201, 118, 3, GOLD, 1) +
      O(201, 140, 3, GOLD, 1) +
      R(82, 106, 86, 26, dk(WOOD, 0.2), 0, 1.8),
    1,
  ];
};
const fridge = (c) => [
  120,
  230,
  R(6, 4, 108, 220, c, 7, 2.3) + L('M8 84H112', 2, 0.8) + L('M22 40V68M22 102V146', 4.4, 0.9, '#7c8280'),
  1,
];
const silo = (c) => [
  150,
  280,
  S('M20 200L56 246H94L130 200Z', '#b9bdb9', 2.2) +
    R(18, 26, 114, 176, '#cfd3cf', 6, 2.3) +
    S('M18 30Q75 -4 132 30Z', '#b9bdb9', 2.2) +
    L('M18 82H132M18 140H132', 1.7, 0.5) +
    R(18, 100, 114, 18, c, 0, 1.6) +
    L('M30 200V276M120 200V276', 8, 1) +
    L('M30 200V276M120 200V276', 5, 1, '#8a8d8c') +
    S('M66 246H84V262H66Z', '#8a8d8c', 1.7),
  1,
];
const autoclave = () => [
  150,
  190,
  S('M20 180V60Q20 20 75 18Q130 20 130 60V180Z', '#cfd6d3', 2.3) +
    L('M20 66H130', 2, 0.7) +
    O(75, 112, 26, '#b4c4c4', 2) +
    O(75, 112, 17, '#6f9aa0', 1.6) +
    O(75, 40, 11, PAPER, 1.6) +
    L('M75 40L81 34', 2, 1, '#a5382b') +
    L('M75 18V4M60 4H90', 5, 1) +
    L('M75 18V4M60 4H90', 2.6, 1, '#8a8d8c') +
    R(14, 178, 122, 10, '#5a5f62', 1, 1.8),
  0.95,
];
export function furnish(k, y, sub, A, r = () => 0.5) {
  const e = y < 1700,
    m = y >= 1955,
    J = y >= 1810 ? 'tins' : 'bottle',
    cu = [
      ['cups', y, 0.8],
      ['bottle', y, 0.72],
      [J, y, 0.72, A[1]],
    ];
  return (
    {
      cafe:
        sub === 'med'
          ? [
              divan(A[0], A[1]),
              m ? pottree(A[2]) : chest(A[0], y),
              rack(
                [
                  [
                    ['pot', y, 0.74],
                    ['cups', y, 0.74],
                  ],
                  cu.slice(0, 2),
                ],
                180,
              ),
            ]
          : [
              m ? sofa(A[0]) : bench(WOOD),
              y >= 1840 ? pottree(A[0]) : chest(A[0], y),
              y >= 1720 && !m
                ? longcase()
                : rack(
                    [
                      cu,
                      [
                        ['cake', y, 0.8],
                        ['cups', y, 0.8],
                      ],
                    ],
                    210,
                    m ? '#c9a878' : WOOD,
                  ),
            ],
      office: [
        desk(A[0], y),
        m ? pottree(A[1]) : e ? chest(A[0], y) : longcase(),
        rack(
          [
            [
              ['book', y, 0.8],
              ['book', y, 0.8, A[1]],
            ],
            [
              ['ledger', y, 0.74],
              ['book', y, 0.8, A[2]],
            ],
            [
              ['book', y, 0.8, A[1]],
              ['scroll', y, 0.8],
            ],
          ],
          180,
        ),
      ],
      lab: [
        y >= 1930
          ? autoclave()
          : rack(
              [
                [
                  ['specimen', y, 0.74],
                  ['book', y, 0.8],
                ],
                [
                  ['flasks', y, 0.8],
                  ['bottle', y, 0.74],
                ],
              ],
              180,
            ),
        rack(
          [
            [
              ['flasks', y, 0.8],
              ['sprout', y, 0.7],
            ],
            [
              ['sprout', y, 0.7],
              ['flasks', y, 0.8],
            ],
            [
              ['specimen', y, 0.72],
              ['sprout', y, 0.7],
            ],
          ],
          190,
          '#c9b08a',
        ),
        y >= 1950 ? fridge('#eef0ea') : longcase(),
      ],
      works: [
        y >= 1935
          ? silo(A[0])
          : rack(
              [
                [
                  ['packets', y, 0.8],
                  [J, y, 0.8],
                ],
                [
                  [J, y, 0.8, A[1]],
                  ['packets', y, 0.8, A[2]],
                ],
                [
                  ['basketS', y, 0.8],
                  ['sackS', y, 0.9],
                ],
              ],
              210,
            ),
        [...P.sacks(6), 0.74],
        rack(
          [
            [
              ['packets', y, 0.8],
              ['packets', y, 0.8, A[1]],
            ],
            [
              [J, y, 0.8],
              ['packets', y, 0.8, A[2]],
            ],
          ],
          210,
        ),
      ],
      press: [
        typecase(),
        reams(),
        rack(
          [
            [
              ['newspaper', y, 0.7],
              ['book', y, 0.8],
            ],
            [
              ['book', y, 0.8, A[1]],
              ['newspaper', y, 0.7],
            ],
            [
              ['newspaper', y, 0.7],
              ['letter', y, 0.8],
            ],
          ],
          190,
        ),
      ],
      store: [
        [...P.sacks(6), 0.78],
        rack(
          [
            [
              ['basketS', y, 0.8],
              [J, y, 0.8],
            ],
            [
              [J, y, 0.8, A[1]],
              ['bottle', y, 0.8],
            ],
            [
              ['sackS', y, 0.9],
              ['basketS', y, 0.8],
            ],
          ],
          200,
        ),
        chest(A[0], y),
      ],
      home:
        sub === 'med'
          ? [divan(A[0], A[1]), chest(A[0], y)]
          : [
              m ? sofa(A[0]) : bench(WOOD),
              rack(
                [
                  [
                    ['cups', y, 0.74],
                    ['pot', y, 0.74],
                  ],
                  [
                    ['bottle', y, 0.74],
                    ['sugar', y, 0.8],
                  ],
                ],
                180,
              ),
              m ? fridge(lt(A[1], 0.5)) : chest(A[0], y),
            ],
      hall: [bench(WOOD), pottree(A[0]), bench(WOOD)],
      palace: [sub === 'med' ? divan(A[0], A[1]) : sofa(A[0]), pottree(GOLD), chest(A[0], y)],
      chapel: [
        rack(
          [
            [
              ['book', y, 0.8],
              ['book', y, 0.8, A[1]],
            ],
            [
              ['scroll', y, 0.8],
              ['book', y, 0.8, A[2]],
            ],
            [
              ['book', y, 0.8],
              ['lamp', y, 0.74],
            ],
          ],
          180,
        ),
        bench(WOOD),
        chest(A[0], y),
      ],
    }[k] || []
  );
}
