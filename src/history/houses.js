// Houses and café fronts of the history book, built from the research: what stood in that street in
// that century.
// village(spec): a house of earth, bamboo or thatch. In the middle of a capital it is one among
// town houses.
// home(spec) is [480, height, drawing, lights], standing on its bottom edge. Spec (data/ages,
// data/cafe-fronts.json): p plan, n storeys, w wall and c its colour, r roof, m roof material and t
// its colour, o openings, x what is on the front, z size, sh a coffee house.
import { rng, clamp } from '../engine/core.js';
import { mix } from './people.js';

export const village = (s) =>
  !!s && (/thatch/.test(s.m || '') || /round|hive/.test(s.p || '') || /mud|bamboo|palm|reed/.test(s.w || ''));
const INK = '#3a2415',
  GOLD = '#d3a04a',
  DARK = '#5d3820',
  WOOD = '#8f5d37',
  CREAM = '#f3e3bf',
  f1 = (n) => (+n).toFixed(1);
const S = (d, f, w = 2, x = '') =>
  `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const L = (d, w = 1.2, o = 0.5, c = INK) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const F = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
const R = (x, y, w, h, f, r = 0, sw = 1.7) =>
  `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`;
const N = (n, f) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i)).join('');
const lum = (c) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
};
const dk = (c, k = 0.2) => mix(c, '#2a1a12', k),
  lt = (c, k = 0.3) => mix(c, '#fff6e0', k);
let uid = 0;
const pat = (w, h, s, bg) => {
  const i = 'h' + ++uid;
  return [
    `<pattern id="${i}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${h}" fill="${bg}"/>${s}</pattern>`,
    `url(#${i})`,
  ];
};
const ln = (d, c, w = 1, o = 1) =>
  `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;

// ---- what a wall is made of
const WALLS = {
  brick: (c) =>
    pat(
      28,
      16,
      ln('M0 .5H28M0 8.5H28M7 0V8M21 0V8M0 8V16M14 8V16M28 8V16', lt(c, 0.5), 1.3, 0.8) +
        F('M8 1.5h12v6H8z', dk(c, 0.16), 0.5) +
        F('M15 9.5h12v6H15z', lt(c, 0.2), 0.45),
      c,
    ),
  mudbrick: (c) =>
    pat(
      38,
      20,
      ln('M0 .5H38M0 10.5H38M10 0V10M29 0V10M0 10V20M19 10V20', dk(c, 0.3), 1, 0.38) +
        F('M11 2h16v7H11z', lt(c, 0.2), 0.4),
      c,
    ),
  stone: (c) =>
    pat(
      76,
      48,
      ln(
        'M0 14Q20 11 38 14T76 14M0 32Q18 34 40 31T76 32M22 0Q24 8 20 14M54 0Q52 8 56 14M10 14Q12 24 9 32M38 14Q36 22 40 31M64 14Q62 24 65 32M24 32Q22 40 25 48M50 32Q53 40 49 48',
        dk(c, 0.38),
        1.3,
        0.6,
      ) +
        F(
          'M24 2Q40 0 52 2V12Q38 12 24 12zM12 17Q24 15 34 17V29Q22 30 12 29zM28 35Q38 33 47 35V46H28z',
          lt(c, 0.35),
          0.4,
        ) +
        F('M58 2h16v10H58zM42 17h18v11H43z', dk(c, 0.12), 0.3),
      c,
    ),
  coral: (c) =>
    pat(
      44,
      36,
      ln(
        'M4 8q8-6 14 0t-4 10-10-2zM26 6q9-4 13 3t-8 8-8-4zM14 24q9-5 14 1t-6 8-10-2zM36 24q6-3 8 2',
        dk(c, 0.28),
        1.1,
        0.5,
      ) +
        `<circle cx="10" cy="11" r="1.5" fill="${dk(c, 0.3)}" opacity=".5"/><circle cx="33" cy="12" r="1.5" fill="${dk(c, 0.3)}" opacity=".5"/>`,
      c,
    ),
  plank: (c) =>
    pat(
      120,
      13,
      ln('M0 .5H120', dk(c, 0.5), 1.4, 0.65) +
        ln('M0 11.5H120', lt(c, 0.4), 1, 0.35) +
        ln('M34 1V13M91 1V13', dk(c, 0.4), 1, 0.28) +
        ln('M8 7h16M50 5h24M100 8h12', dk(c, 0.3), 0.8, 0.3),
      c,
    ),
  palm: (c) => pat(15, 90, ln('M.5 0V90', dk(c, 0.5), 1.5, 0.65) + ln('M7 10v30M10 50v26', dk(c, 0.3), 0.8, 0.4), c),
  log: (c) =>
    pat(
      140,
      17,
      ln('M0 .5H140', dk(c, 0.6), 2.4, 0.85) +
        ln('M0 4.5H140', lt(c, 0.45), 2, 0.35) +
        ln('M10 11h40M78 12h34', dk(c, 0.35), 0.9, 0.4),
      c,
    ),
  mud: (c) =>
    pat(
      90,
      70,
      ln('M8 20l7-2M40 12l8 1M66 30l7-3M20 52l8 2M52 58l7-3M78 60l6 2M30 34l6-3', lt(c, 0.5), 1.6, 0.5) +
        ln('M58 6q4 12-1 20M14 60q8-6 6-18', dk(c, 0.35), 1, 0.32),
      c,
    ),
  bamboo: (c) =>
    pat(
      11,
      64,
      ln('M.5 0V64', dk(c, 0.5), 1.4, 0.7) +
        ln('M4 0V64', lt(c, 0.6), 1.6, 0.5) +
        ln('M1 22H11M1 54H11', dk(c, 0.4), 1.4, 0.55),
      c,
    ),
  reed: (c) =>
    pat(8, 40, ln('M1 0Q3 20 1 40M5 0Q4 20 5.5 40', dk(c, 0.45), 1.1, 0.55) + ln('M0 20H8', dk(c, 0.55), 2, 0.5), c),
  concrete: (c) => pat(64, 32, ln('M0 .5H64M0 16.5H64M16 0V16M48 0V16M0 16V32M32 16V32', dk(c, 0.3), 1, 0.32), c),
  panel: (c) => pat(96, 70, ln('M0 .5H96M.5 0V70', dk(c, 0.4), 1.7, 0.5), c),
  tin: (c) => pat(9, 60, ln('M1 0V60', dk(c, 0.4), 1.6, 0.55) + ln('M5 0V60', lt(c, 0.6), 1.6, 0.5), c),
  shingle: (c) =>
    pat(
      24,
      20,
      ln('M0 9q6 4 12 0t12 0M-6 19q6 4 12 0t12 0t12 0M0 0V9M12 0V9M24 0V9M6 10V19M18 10V19', dk(c, 0.45), 1.1, 0.6),
      c,
    ),
  turf: (c) =>
    pat(
      60,
      30,
      ln('M0 .5H60M0 15.5H60M14 0V15M44 0V15M0 15V30M30 15V30', dk(c, 0.45), 1.3, 0.45) +
        ln('M6 6l2-5 2 5M34 22l2-5 2 5M50 8l2-5 2 5M18 26l2-4 2 4', lt(c, 0.3), 1.2, 0.6),
      c,
    ),
  glass: (c) => pat(40, 40, ln('M.5 0V40M0 .5H40', '#e9efe9', 2, 0.8) + F('M4 4h16L6 34H4z', '#ffffff', 0.22), c),
};
WALLS.lava = WALLS.stone;
WALLS.felt = (c) => ['', c];
WALLS.plaster = WALLS.half = WALLS.felt;
const ROOFS = {
  tile: (c) =>
    pat(
      18,
      15,
      ln('M0 1Q4.5 9 9 1Q13.5 9 18 1', dk(c, 0.5), 1.5, 0.75) +
        ln('M4.5 6V15M13.5 6V15', dk(c, 0.35), 1, 0.35) +
        F('M1 9h7v5H1z', lt(c, 0.2), 0.4),
      c,
    ),
  thatch: (c) =>
    pat(
      26,
      34,
      ln('M3 0Q5 16 2 34M9 2Q8 18 11 33M15 0Q17 14 14 34M21 1Q20 18 23 33', dk(c, 0.42), 1.2, 0.5) +
        ln('M6 4Q7 16 5 30M18 6Q19 18 17 32', lt(c, 0.5), 1.2, 0.5),
      c,
    ),
  tin: (c) =>
    pat(
      12,
      80,
      ln('M1 0V80', dk(c, 0.45), 1.8, 0.6) + ln('M6 0V80', lt(c, 0.6), 1.8, 0.5) + F('M8 24h4v20H8z', '#a4553a', 0.16),
      c,
    ),
  wood: (c) => pat(28, 18, ln('M0 .5H28M0 9.5H28M8 0V9M21 0V9M2 9V18M15 9V18', dk(c, 0.5), 1.3, 0.6), c),
  slate: (c) =>
    pat(
      22,
      16,
      ln('M0 .5H22M0 8.5H22M6 0V8M17 0V8M0 8V16M11 8V16', dk(c, 0.5), 1.1, 0.7) + F('M7 1h9v7H7z', lt(c, 0.3), 0.35),
      c,
    ),
  turf: (c) =>
    pat(
      40,
      24,
      ln('M4 14l2-7 2 7M16 9l2-7 2 7M28 18l2-7 2 7M36 8l2-6 2 6', lt(c, 0.35), 1.4, 0.75) +
        ln('M10 22l2-6 2 6M24 11l2-5 2 5', dk(c, 0.35), 1.3, 0.5),
      c,
    ),
  concrete: (c) => ['', c],
  felt: (c) => ['', c],
};

// ---- windows and doors. Each window also leaves its light for the evening
const glassOf = (r) => ['#7f9fa3', '#8aa7a5', '#6f9399', '#94a99a'][Math.floor(r() * 4)];
function win(k, x, y, w, h, q) {
  // k kind; x, y the middle of its foot
  const g = q.glass,
    fr = q.fr,
    a = x - w / 2,
    t = y - h;
  q.lit.push([x, y - h / 2, w, h]);
  if (k === 'tiny') {
    const s = Math.min(w, h, 22);
    q.lit[q.lit.length - 1] = [x, y - h * 0.62, s, s];
    return (
      R(x - s / 2, y - h * 0.62 - s / 2, s, s, '#3f2b1e', 1, 1.8) +
      L(`M${x} ${y - h * 0.62 - s / 2}V${y - h * 0.62 + s / 2}`, 2, 0.9, WOOD) +
      L(`M${x - s / 2 - 4} ${y - h * 0.62 + s / 2 + 2}h${s + 8}`, 3.4, 0.9, fr)
    );
  }
  if (k === 'arch')
    return (
      S(`M${a} ${y}V${t + w / 2}A${w / 2} ${w / 2} 0 0 1 ${a + w} ${t + w / 2}V${y}Z`, g, 2.6) +
      L(`M${x} ${t}V${y}M${a} ${t + w / 2}H${a + w}M${a} ${y - (h - w / 2) / 2}H${a + w}`, 1.8, 0.95, fr) +
      `<path d="M${a - 3} ${y}V${t + w / 2}A${w / 2 + 3} ${w / 2 + 3} 0 0 1 ${a + w + 3} ${t + w / 2}V${y}" fill="none" stroke="${fr}" stroke-width="3.4"/>` +
      R(a - 6, y, w + 12, 5, q.sill, 1, 1.3)
    );
  if (k === 'lattice') {
    let d = '';
    for (let i = 0; i < w + h; i += 7)
      d += `M${f1(a + Math.min(i, w))} ${f1(t + Math.max(0, i - w))}L${f1(a + Math.max(0, i - h))} ${f1(t + Math.min(i, h))}M${f1(a + w - Math.min(i, w))} ${f1(t + Math.max(0, i - w))}L${f1(a + w - Math.max(0, i - h))} ${f1(t + Math.min(i, h))}`;
    return (
      R(a, t, w, h, '#4a3021', 1, 2.2) +
      L(d, 1.2, 0.95, '#c9975a') +
      R(a - 5, t - 7, w + 10, 8, WOOD, 1, 1.5) +
      S(`M${a - 5} ${y}H${a + w + 5}L${a + w - 4} ${y + 12}H${a + 4}Z`, WOOD, 1.5) +
      L(`M${x} ${t}V${y}`, 2, 0.9, WOOD)
    );
  }
  if (k === 'paper')
    return (
      R(a - 3, t, w + 6, h, WOOD, 0, 1.8) +
      R(a, t + 3, w, h - 6, '#f4ecd6', 0, 1) +
      L(
        N(4, (i) => `M${a + (w * (i + 1)) / 5} ${t + 3}V${y - 3}`) +
          N(3, (i) => `M${a} ${t + (h * (i + 1)) / 4}H${a + w}`),
        1.3,
        0.8,
        DARK,
      )
    );
  if (k === 'wide')
    return (
      R(a, t, w, h, g, 1, 2) +
      F(`M${a + 3} ${t + 3}h${w * 0.35}l${-w * 0.2} ${h - 6}h${-w * 0.15}z`, '#ffffff', 0.28) +
      L(`M${x} ${t}V${y}`, 2.4, 1, fr) +
      `<rect x="${f1(a)}" y="${f1(t)}" width="${f1(w)}" height="${f1(h)}" fill="none" stroke="${fr}" stroke-width="2.6"/><rect x="${f1(a - 1.5)}" y="${f1(t - 1.5)}" width="${f1(w + 3)}" height="${f1(h + 3)}" fill="none" stroke="${INK}" stroke-width="1.2"/>`
    );
  const s =
    R(a, t, w, h, g, 1, 1.8) +
    F(`M${a + 2} ${t + 2}h${w * 0.4}l${-w * 0.25} ${h * 0.5}h${-w * 0.15}z`, '#ffffff', 0.24) +
    L(`M${x} ${t}V${y}M${a} ${t + h / 3}H${a + w}M${a} ${t + (h * 2) / 3}H${a + w}`, 1.7, 0.95, fr) +
    `<rect x="${f1(a - 2)}" y="${f1(t - 2)}" width="${f1(w + 4)}" height="${f1(h + 4)}" fill="none" stroke="${fr}" stroke-width="3"/>` +
    R(a - 5, y + 1, w + 10, 5, q.sill, 1, 1.2);
  if (k === 'shutter' || k === 'louvre') {
    const c = q.door,
      m = w * 0.52,
      sl = (X) =>
        R(X, t - 2, m, h + 4, c, 1, 1.6) +
        L(
          N(
            Math.floor(h / (k === 'louvre' ? 5 : 11)),
            (i) => `M${X + 3} ${t + 3 + i * (k === 'louvre' ? 5 : 11)}h${m - 6}`,
          ),
          1.2,
          0.55,
          lum(c) < 0.4 ? '#f3e3bf' : INK,
        );
    return s + sl(a - m - 2) + sl(a + w + 2);
  }
  return (
    s +
    (q.flower && q.r() < 0.5
      ? R(a - 3, y - 2, w + 6, 8, '#8a4a30', 2, 1.3) +
        N(
          6,
          (i) =>
            `<circle cx="${f1(a + 2 + (i * (w - 4)) / 5)}" cy="${f1(y - 4 - (i % 2) * 3)}" r="3.2" fill="${i % 2 ? '#fdf6ea' : '#e6a9b8'}" stroke="${INK}" stroke-width=".7"/>`,
        )
      : '')
  );
}
function door(k, x, w, h, q) {
  // it stands on the ground, y = 0
  const c = q.door,
    a = x - w / 2,
    no = lum(c) < 0.42 ? '#e9cf9a' : INK;
  if (k === 'mat')
    return (
      R(a, -h, w, h, '#3a271b', 1, 2) +
      S(`M${a} ${-h}H${a + w}V${-h * 0.32}Q${x} ${-h * 0.22} ${a} ${-h * 0.36}Z`, '#c9a463', 1.6) +
      L(
        N(5, (i) => `M${a + 4 + (i * (w - 8)) / 4} ${-h + 3}V${-h * 0.36}`),
        1,
        0.5,
      )
    );
  if (k === 'arch')
    return (
      S(`M${a - 6} 0V${-h + w / 2}A${w / 2 + 6} ${w / 2 + 6} 0 0 1 ${a + w + 6} ${-h + w / 2}V0Z`, q.trim, 1.8) +
      S(`M${a} 0V${-h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${a + w} ${-h + w / 2}V0Z`, c, 2) +
      L(`M${x} ${-h}V0M${a + 5} ${-h * 0.5}h${w / 2 - 9}M${x + 4} ${-h * 0.5}h${w / 2 - 9}`, 1.6, 0.7, no) +
      [-1, 1]
        .map(
          (s) =>
            `<circle cx="${x + s * 5}" cy="${-h * 0.42}" r="2.4" fill="${GOLD}" stroke="${INK}" stroke-width=".8"/>`,
        )
        .join('')
    );
  if (k === 'glass') {
    q.lit.push([x, -h / 2, w, h]);
    return (
      R(a, -h, w, h, q.glass, 1, 2) +
      F(`M${a + 4} ${-h + 4}h${w * 0.4}l${-w * 0.28} ${h * 0.7}h${-w * 0.12}z`, '#ffffff', 0.28) +
      `<rect x="${f1(a + 1.5)}" y="${f1(-h + 1.5)}" width="${f1(w - 3)}" height="${f1(h - 2)}" fill="none" stroke="${c}" stroke-width="4"/>` +
      L(`M${x} ${-h}V0`, 2, 0.9, c) +
      L(`M${x - 5} ${-h * 0.52}v${h * 0.18}M${x + 5} ${-h * 0.52}v${h * 0.18}`, 2.4, 1, GOLD)
    );
  }
  if (k === 'paper')
    return (
      R(a - 2, -h, w + 4, h, WOOD, 0, 1.8) +
      [0, 1]
        .map(
          (i) =>
            R(a + 1 + (i * w) / 2, -h + 4, w / 2 - 2, h - 10, '#f4ecd6', 0, 1.2) +
            L(
              N(2, (j) => `M${a + 1 + (i * w) / 2 + ((w / 2 - 2) * (j + 1)) / 3} ${-h + 4}V-6`) +
                N(4, (j) => `M${a + 1 + (i * w) / 2} ${-h + 4 + ((h - 10) * (j + 1)) / 5}h${w / 2 - 2}`),
              1.1,
              0.75,
              DARK,
            ),
        )
        .join('')
    );
  return (
    R(a - 5, -h - 5, w + 10, h + 5, q.trim, 1, 1.7) +
    R(a, -h, w, h, c, 1, 1.8) +
    (q.y > 1650
      ? [0, 1]
          .map(
            (i) =>
              R(a + 5 + i * (w / 2 - 2), -h + 7, w / 2 - 8, h * 0.36, dk(c, 0.14), 1, 1) +
              R(a + 5 + i * (w / 2 - 2), -h * 0.5, w / 2 - 8, h * 0.38, dk(c, 0.14), 1, 1),
          )
          .join('')
      : L(
          N(3, (i) => `M${a + (w * (i + 1)) / 4} ${-h}V0`),
          1.3,
          0.5,
          no,
        )) +
    `<circle cx="${f1(a + w - 6)}" cy="${f1(-h * 0.46)}" r="2.4" fill="${GOLD}" stroke="${INK}" stroke-width=".8"/>`
  );
}

// ---- roofs. w: width of the wall below, y: where the wall ends
function roof(s, w, y, q) {
  const c = s.t || '#b4573a',
    [dd, f] = (ROOFS[s.m] || ROOFS.tile)(c),
    hi = { '-1': 0.62, 1: 1.36 }[s.i] || 1,
    th = s.m === 'thatch' || s.m === 'turf',
    a = -w / 2,
    e = th ? 26 : 16,
    sh = F(`M${a} ${y}h${w}v${th ? 14 : 9}h${-w}z`, '#2a1a12', 0.3);
  q.defs += dd;
  const shag = (x0, x1, yy) => {
    let d = '';
    for (let x = x0, i = 0; x < x1; x += 9, i++)
      d += `L${f1(Math.min(x1, x + 5))} ${f1(yy + 5 + ((i * 7) % 5))}L${f1(Math.min(x1, x + 9))} ${f1(yy - 1)}`;
    return d;
  };
  if (s.r === 'flat') {
    const p = q.para || 15;
    return [
      p + 2,
      R(a - 3, y - p, w + 6, p + 3, q.cap, 1, 2) +
        L(`M${a - 3} ${y - p + 5}h${w + 6}`, 1.2, 0.4) +
        (s.n < 4 && q.y >= 1960 && q.r() < 0.6 ? S(`M${a + w * 0.7} ${y - p}v-22h26v22z`, '#8d9aa0', 1.6) : ''),
    ];
  }
  if (s.r === 'step') {
    const n = 4,
      h = 78 * hi,
      st = w / 2 / (n + 0.6);
    let d = `M${a} ${y}`;
    for (let i = 0; i < n; i++) d += `V${f1(y - (h * (i + 1)) / (n + 1))}H${f1(a + st * (i + 1))}`;
    d += `V${f1(y - h)}H${f1(-a - st * n)}`;
    for (let i = n - 1; i >= 0; i--) d += `V${f1(y - (h * (i + 1)) / (n + 1))}H${f1(-a - st * i)}`;
    q.lit.push([0, y - h * 0.42, 18, 24]);
    return [
      h,
      S(d + `V${y}Z`, q.fill, 2.2) +
        N(n, (i) =>
          [a + st * i - 3, -a - st * i - st - 3]
            .map((x) => R(x, y - (h * (i + 1)) / (n + 1) - 3, st + 6, 6, q.cap, 1, 1.5))
            .join(''),
        ) +
        R(a + st * n - 3, y - h - 3, -2 * (a + st * n) + 6, 6, q.cap, 1, 1.5) +
        R(-9, y - h * 0.42 - 12, 18, 24, q.glass, 1, 1.8) +
        L(`M0 ${y - h * 0.42 - 12}v24`, 1.6, 0.9, q.fr),
    ];
  }
  if (s.r === 'front') {
    const h = w * 0.46 * hi,
      W = w / 2 + e;
    q.lit.push([0, y - h * 0.34, 20, 24]);
    return [
      h + 6,
      S(`M${a} ${y}L0 ${y - h}L${-a} ${y}Z`, q.fill, 2) +
        S(
          `M${-W} ${y + 8}L0 ${y - h - 8}L${W} ${y + 8}L${W - 10} ${y + 14}L0 ${y - h + 8}L${-W + 10} ${y + 14}Z`,
          c,
          2.2,
        ) +
        R(-10, y - h * 0.34 - 12, 20, 24, q.glass, 1, 1.8) +
        L(`M0 ${y - h * 0.34 - 12}v24M-10 ${y - h * 0.34}h20`, 1.6, 0.9, q.fr) +
        sh,
    ];
  }
  if (s.r === 'mansard') {
    const h = 62;
    let d = '';
    for (const x of [-0.3, 0, 0.3]) {
      d +=
        R(x * w - 12, y - 46, 24, 32, q.glass, 1, 1.8) +
        S(`M${x * w - 17} ${y - 45}Q${x * w} ${y - 62} ${x * w + 17} ${y - 45}Z`, q.cap, 1.7) +
        L(`M${x * w} ${y - 46}v32`, 1.6, 0.9, q.fr);
      q.lit.push([x * w, y - 30, 24, 32]);
    }
    return [
      h + 14,
      S(`M${a - 6} ${y}L${a + 14} ${y - h}H${-a - 14}L${-a + 6} ${y}Z`, f, 2.2) +
        S(`M${a + 10} ${y - h}L${a + 34} ${y - h - 13}H${-a - 34}L${-a - 10} ${y - h}Z`, dk(c, 0.15), 2) +
        d +
        R(a - 8, y - 4, w + 16, 8, q.cap, 1, 1.6),
    ];
  }
  if (s.r === 'dome') {
    const h = w * 0.3;
    return [
      h + 26,
      R(a - 3, y - 14, w + 6, 16, q.cap, 1, 2) +
        S(
          `M${-w * 0.27} ${y - 14}C${-w * 0.3} ${y - h * 1.1} ${w * 0.3} ${y - h * 1.1} ${w * 0.27} ${y - 14}Z`,
          lt(s.c, 0.15),
          2.2,
        ) +
        L(
          `M${-w * 0.1} ${y - 14}Q${-w * 0.12} ${y - h * 0.7} 0 ${y - h * 0.86}M${w * 0.1} ${y - 14}Q${w * 0.12} ${y - h * 0.7} 0 ${y - h * 0.86}`,
          1.2,
          0.4,
        ),
    ];
  }
  if (s.r === 'hip') {
    const h = (th ? 108 : 64) * hi,
      W = w / 2 + e,
      t = w * (th ? 0.16 : 0.24);
    return [
      h + 4,
      sh +
        S(
          `M${-W} ${y + 6}Q${-W * 0.8} ${y - h * 0.55} ${-t} ${y - h}H${t}Q${W * 0.8} ${y - h * 0.55} ${W} ${y + 6}${th ? '' : ''}Z`,
          f,
          2.3,
        ) +
        (th
          ? S(`M${-W} ${y + 6}${shag(-W, W, y + 6)}Q0 ${y - 4} ${-W} ${y + 6}Z`, dk(c, 0.12), 1.4)
          : L(`M${-W} ${y + 6}H${W}`, 4, 1, dk(c, 0.35))) +
        S(`M${-t - 8} ${y - h + 3}H${t + 8}V${y - h - 7}H${-t - 8}Z`, dk(c, 0.22), 1.8),
    ];
  }
  if (s.r === 'eaves') {
    const h = 58 * hi,
      W = w / 2 + 34,
      t = w * 0.4;
    return [
      h + 12,
      sh +
        S(
          `M${-W - 6} ${y - 12}Q${-W * 0.72} ${y - 2} ${-t} ${y - h}H${t}Q${W * 0.72} ${y - 2} ${W + 6} ${y - 12}Q${W - 6} ${y + 8} ${W * 0.6} ${y + 8}H${-W * 0.6}Q${-W + 6} ${y + 8} ${-W - 6} ${y - 12}Z`,
          f,
          2.3,
        ) +
        S(
          `M${-t - 12} ${y - h - 10}Q${-t} ${y - h - 2} 0 ${y - h - 3}T${t + 12} ${y - h - 10}L${t + 5} ${y - h + 4}H${-t - 5}Z`,
          dk(c, 0.3),
          1.8,
        ),
    ];
  }
  if (s.r === 'shed') {
    const h = 40 * hi;
    return [
      h + 6,
      sh + S(`M${a - e} ${y + 8}L${a - e + 12} ${y - h * 0.5}L${-a + e} ${y - h}L${-a + e + 4} ${y - 4}Z`, f, 2.2),
    ];
  }
  if (s.r === 'cone') {
    const h = s.i === 1 ? 128 : s.i === -1 ? 78 : 104,
      W = w / 2 + 30;
    return [
      h + 10,
      F(`M${a} ${y}h${w}v16h${-w}z`, '#2a1a12', 0.28) +
        S(
          `M${-W} ${y + 12}Q${-W * 0.42} ${y - h * 0.62} -6 ${y - h}H6Q${W * 0.42} ${y - h * 0.62} ${W} ${y + 12}${shag(
            -W,
            W,
            y + 12,
          )
            .split('L')
            .reverse()
            .slice(0, 0)
            .join('')}Q0 ${y + 26} ${-W} ${y + 12}Z`,
          f,
          2.3,
        ) +
        S(`M${-W} ${y + 11}${shag(-W, W, y + 13)}Q0 ${y + 14} ${-W} ${y + 11}Z`, dk(c, 0.14), 1.3) +
        L(
          `M${-W * 0.72} ${y - h * 0.12}Q0 ${y + 6} ${W * 0.72} ${y - h * 0.12}M${-W * 0.42} ${y - h * 0.46}Q0 ${y - h * 0.36} ${W * 0.42} ${y - h * 0.46}`,
          1.4,
          0.4,
        ) +
        S(`M-9 ${y - h + 6}Q0 ${y - h - 18} 9 ${y - h + 6}Z`, dk(c, 0.28), 1.8),
    ];
  }
  const h = (th ? 98 : s.m === 'tin' ? 54 : 58) * hi,
    W = w / 2 + e,
    t = w / 2 - (th ? 8 : 6); // the usual one, its ridge along the street
  return [
    h + 4,
    sh +
      S(`M${-W} ${y + 7}L${-t} ${y - h}${th ? `Q0 ${y - h - 10} ${t} ${y - h}` : `H${t}`}L${W} ${y + 7}Z`, f, 2.3) +
      (th
        ? S(`M${-W} ${y + 7}${shag(-W, W, y + 8)}Q0 ${y - 2} ${-W} ${y + 7}Z`, dk(c, 0.12), 1.4) +
          S(
            `M${-t - 6} ${y - h + 8}Q0 ${y - h - 20} ${t + 6} ${y - h + 8}Q0 ${y - h + 4} ${-t - 6} ${y - h + 8}Z`,
            dk(c, 0.2),
            1.7,
          )
        : L(`M${-W} ${y + 7}H${W}`, 4.4, 1, dk(c, 0.38)) + R(-t - 4, y - h - 6, t * 2 + 8, 8, dk(c, 0.2), 3, 1.6)),
  ];
}

const SIGN = (t, w, y, c, q) => {
  const n = Math.max(3, [...t].length),
    s = clamp((w * 1.5) / n, 11, 23),
    W = clamp(n * s * 0.62 + 26, 70, w);
  return (
    R(-W / 2, y - 30, W, 28, c, 3, 2) +
    `<rect x="${f1(-W / 2 + 4)}" y="${y - 26}" width="${f1(W - 8)}" height="20" fill="none" stroke="${GOLD}" stroke-width="1.3" rx="2"/><text x="0" y="${f1(y - 16 + s * 0.34)}" text-anchor="middle" font-family="Georgia,'Noto Serif',serif" font-weight="700" font-size="${f1(s)}" fill="#f7ead0">${t.replace(/&/g, '&amp;').replace(/</g, '')}</text>`
  );
};
const lampAt = (x, y, q) => {
  q.lit.push([x, y, 16, 20, 1]);
  return (
    L(`M${x} ${y - 20}v8`, 2, 1) +
    S(`M${x - 7} ${y - 10}H${x + 7}L${x + 5} ${y + 10}H${x - 5}Z`, '#ffe2a0', 1.7) +
    S(`M${x - 9} ${y - 10}L${x} ${y - 18}L${x + 9} ${y - 10}Z`, '#3a2c26', 1.4)
  );
};
const post = (x, y0, y1, c = WOOD, w = 7) => R(x - w / 2, y0, w, y1 - y0, c, 1, 1.6);

export function home(s, a = '#a5382b', b = '#567f4d', sign = '', seed = 1, y = 1900) {
  const r = rng(seed * 131 + 7),
    X = new Set(s.x || []),
    q = {
      lit: [],
      defs: '',
      r,
      y,
      glass: glassOf(r),
      fr: s.w === 'glass' || y >= 1960 ? '#f4efe2' : lum(s.c) > 0.68 ? '#7a5236' : '#f3e6c8',
      door: s.d || (r() < 0.5 ? a : ['#6b4226', '#7a4a2a', '#5a6b4a', '#4d6470'][Math.floor(r() * 4)]),
      sill: '#d9c39a',
      trim: lt(s.c, 0.5),
      flower: y > 1700 && /tile|slate/.test(s.m || ''),
    };
  const shop = !!sign || s.sh,
    [d0, wall] = s.f ? ['', s.c] : (WALLS[s.w] || WALLS.plaster)(s.c);
  q.defs += d0;
  q.fill = wall;
  q.cap = lt(s.c, 0.35);
  if (s.w === 'mud' || s.w === 'mudbrick') q.trim = dk(s.c, 0.1);
  const n = clamp(s.n || 1, 1, 8);
  let out = '',
    w,
    h;
  // ---- three that are no ordinary walls
  if (s.p === 'yurt') {
    w = 270;
    out =
      S('M-128 0V-78Q0 -104 128 -78V0Q0 12 -128 0Z', s.c, 2.2) +
      S('M-138 -74Q-96 -140 -22 -152H22Q96 -140 138 -74Q0 -108 -138 -74Z', lt(s.c, 0.2), 2.2) +
      L('M-128 -52Q0 -76 128 -52M-128 -22Q0 -44 128 -22', 4, 0.85, a) +
      L('M-90 -112L-72 -2M90 -112L72 -2M-40 -146L-34 -96M40 -146L34 -96', 1.6, 0.5) +
      S('M-22 -152Q0 -166 22 -152L16 -146H-16Z', '#6b4a30', 1.6) +
      R(-26, -84, 52, 84, q.door, 1, 2.2) +
      L('M0 -84V0M-20 -60h14M6 -60h14M-20 -30h14M6 -30h14', 1.8, 0.8, GOLD);
    q.lit.push([0, -42, 40, 60]);
    h = 168;
  } else if (s.p === 'hive') {
    w = 250;
    const [d, f] = ROOFS.thatch(s.t || '#c49a55'),
      c = s.t || '#c49a55';
    q.defs += d;
    out =
      S('M-116 0C-122 -92 -66 -146 0 -150C66 -146 122 -92 116 0Q0 12 -116 0Z', f, 2.3) +
      L('M-117 -34Q0 -14 117 -34M-106 -78Q0 -58 106 -78M-74 -120Q0 -106 74 -120', 3, 0.5, dk(c, 0.4)) +
      L(
        N(15, (i) => {
          const x = -98 + i * 14;
          return `M${x} ${-4 - Math.abs(i - 7) * 0.3}l${(7 - i) * 0.5} -15`;
        }),
        1.2,
        0.4,
      ) +
      S('M-14 -146Q0 -172 14 -146Q0 -138 -14 -146Z', dk(c, 0.22), 1.8) +
      S('M-30 2V-40Q-30 -66 0 -66T30 -40V2Q0 7 -30 2Z', dk(c, 0.28), 2) +
      F('M-21 3V-38Q-21 -57 0 -57T21 -38V3Q0 6 -21 3Z', '#2a1d16');
    q.lit.push([0, -28, 34, 44]);
    h = 168;
  } else if (s.p === 'turf') {
    w = 360;
    const g = (x, k, d) =>
        S(
          `M${x - 46 * k} 0V${-56 * k}L${x} ${-104 * k}L${x + 46 * k} ${-56 * k}V0Z`,
          ['#a87a4c', '#8a5f3c', '#b98a58'][d],
          2.2,
        ) +
        L(
          N(7, (i) => `M${x - 38 * k + i * 12.6 * k} 0V${-(62 + 38 * (1 - Math.abs(i - 3) / 3)) * k}`),
          1.1,
          0.45,
        ) +
        S(
          `M${x - 58 * k} ${-46 * k}L${x} ${-116 * k}L${x + 58 * k} ${-46 * k}L${x + 48 * k} ${-42 * k}L${x} ${-98 * k}L${x - 48 * k} ${-42 * k}Z`,
          '#7d9152',
          2,
        ) +
        (d === 1
          ? R(x - 15 * k, -58 * k, 30 * k, 58 * k, q.door, 1, 1.8)
          : win('sash', x, -20 * k, 24 * k, 26 * k, q)) +
        win('sash', x, -66 * k, 13 * k, 15 * k, { ...q, flower: 0 }),
      [d, f] = WALLS.turf('#7f8a56');
    q.defs += d;
    out =
      S('M-190 0Q-186 -62 -150 -72Q0 -96 150 -72Q186 -62 190 0Z', f, 2.3) +
      L('M-182 -20Q-170 -60 -140 -66M182 -20Q170 -60 140 -66', 3, 0.5, '#a9ba72') +
      g(-104, 1, 0) +
      g(104, 0.94, 2) +
      g(0, 1.12, 1) +
      S('M-176 0q8 -16 24 -14t20 14zM150 0q10 -14 22 -10t14 10z', '#8f8a7a', 1.7);
    h = 134;
  } else if (s.p === 'tent') {
    w = 380;
    out =
      S('M-190 0L-150 -86L-70 -112L0 -92L74 -118L152 -84L190 0Z', s.k ? '#d8c096' : '#4a3a32', 2.2) +
      F('M-92 0V-70Q-40 -92 10 -72V0Z', '#2a1d16') +
      L('M-176 -32L-70 -92M-70 -112L-60 -20M74 -118L66 -10M0 -92V-20M100 -100L176 -30', 1.4, 0.5, '#c9b08a') +
      L('M-150 -86L-214 0M152 -84L214 0M-70 -112L-108 6M74 -118L112 6', 1.4, 0.8, '#c9a463') +
      F('M-86 0V-22H4V0Z', a, 0.9) +
      L('M-84 -11H2', 2, 0.9, GOLD);
    q.lit.push([-40, -36, 70, 50]);
    h = 126;
  } else if (s.p === 'stall') {
    w = s.z === 's' ? 230 : 290;
    const T = 124,
      tm = s.m || (y < 1920 ? 'thatch' : 'felt'),
      stripe = tm === 'felt' || s.a || X.has('awn');
    let cover;
    if (stripe) {
      const c = s.a || a;
      cover = N(9, (i) =>
        S(
          `M${-w / 2 - 18 + (i * (w + 36)) / 9} ${-T + 18}L${-w / 2 + 12 + (i * (w - 24)) / 9} ${-T - 34}h${(w - 24) / 9}L${-w / 2 - 18 + ((i + 1) * (w + 36)) / 9} ${-T + 18}q${-(w + 36) / 18} 12 ${-(w + 36) / 9} 0Z`,
          i % 2 ? CREAM : c,
          1.7,
        ),
      );
    } else {
      const [hh, rr] = roof({ ...s, r: 'hip', m: tm, t: s.t || '#c49a55', i: -1 }, w, -T, q);
      cover = rr;
    }
    out =
      F(`M${-w / 2} 0V${-T}H${w / 2}V0Z`, '#4a3222', 0.82) +
      N(
        3,
        (i) =>
          R(-w / 2 + 16, -T + 22 + i * 24, w - 32, 4, WOOD, 0, 1) +
          N(Math.floor(w / 26), (j) =>
            ['#a5382b', '#c9b08a', '#7a8f6a', '#8a5a38']
              .map((c, k) => ((j + i) % 4 === k ? R(-w / 2 + 20 + j * 24, -T + 8 + i * 24, 13, 14, c, 3, 1) : ''))
              .join(''),
          ),
      ) +
      post(-w / 2, -T, 0) +
      post(w / 2, -T, 0) +
      R(-w / 2 - 6, -46, w + 12, 46, s.w === 'bamboo' || s.w === 'reed' ? wall : WOOD, 2, 2) +
      L(
        N(7, (i) => `M${-w / 2 + 14 + (i * (w - 28)) / 6} -44V-3`),
        1.2,
        0.4,
      ) +
      R(-w / 2 - 12, -54, w + 24, 10, '#c79a62', 2, 1.8) +
      cover +
      lampAt(w * 0.3, -T + 36, q) +
      (sign ? SIGN(sign, w * 0.8, -T + 6, dk(a, 0.25), q) : '');
    q.lit.push([0, -88, w * 0.7, 60]);
    h = T + 76;
  } else {
    const round = s.p === 'round',
      block = s.p === 'block',
      row = s.p === 'row';
    w = round
      ? { s: 176, m: 200, l: 226 }[s.z] || 190
      : block
        ? { s: 270, m: 310, l: 370 }[s.z]
        : row
          ? { s: 184, m: 214, l: 280 }[s.z]
          : s.p === 'court'
            ? { s: 300, m: 330, l: 380 }[s.z]
            : { s: 236, m: 284, l: 350 }[s.z];
    if (n > 2 && !block) w = Math.max(w, 214);
    if (shop) w = Math.max(w, 252);
    const fh = [0, 118, 104, 94, 82, 74, 64, 58, 54][n],
      g0 = shop ? Math.max(fh, n === 1 ? 152 : 132) : fh,
      H = g0 + (n - 1) * fh,
      lift = X.has('stilt') ? 42 : 0,
      hw = w / 2,
      U = [];
    let body = '';
    if (round)
      body +=
        S(`M${-hw} 0V${-H}Q0 ${-H + 14} ${hw} ${-H}V0Q0 16 ${-hw} 0Z`, wall, 2.2) +
        F(`M${hw * 0.42} ${-H + 8}Q${hw * 0.8} ${-H + 4} ${hw} ${-H}V0Q${hw * 0.7} 8 ${hw * 0.42} 9Z`, '#2a1a12', 0.14);
    else
      body +=
        R(-hw, -H, w, H, wall, s.w === 'mud' || s.w === 'mudbrick' ? 5 : 1, 2.2) +
        F(`M${hw * 0.62} ${-H}H${hw}V0H${hw * 0.62}Z`, '#2a1a12', 0.09) +
        F(`M${-hw} ${-H}h${w * 0.12}V0h${-w * 0.12}Z`, '#fff6e0', 0.14);
    // where the plaster has come off
    if (s.f && s.b !== 0 && /brick|stone/.test(s.w) && r() < 0.6) {
      const [d, f] = WALLS[s.w === 'brick' ? 'brick' : 'stone'](s.w === 'brick' ? '#ad6246' : '#c4b08a');
      q.defs += d;
      body += S(`M${-hw + 2} -2V-34q12 4 18-6t16 4 10 14 6 22Z`, f, 0.9);
    }
    if (s.w2 && n > 1) {
      const [d, f] = (WALLS[s.w2] || WALLS.plank)(s.w2 === 'half' ? '#f1e4c6' : '#a87a4c');
      q.defs += d;
      body += R(-hw - 7, -H, w + 14, H - g0 + 4, f, 0, 2.2) + L(`M${-hw - 7} ${-g0 + 6}h${w + 14}`, 5, 0.9, DARK);
    }
    if (s.u) {
      const [d, f] = WALLS[s.u](s.u === 'brick' ? '#ad6246' : '#b9a583');
      q.defs += d;
      body += R(-hw - 2, n > 1 ? -g0 * 0.5 : -26, w + 4, n > 1 ? g0 * 0.5 : 26, f, 0, 1.8);
    } else if (!round && !/reed|bamboo|palm|log|felt|glass/.test(s.w))
      body += R(-hw - 3, -9, w + 6, 9, dk(s.c, 0.2), 1, 1.5);
    if (s.w === 'half' || s.w2 === 'half') {
      const y0 = s.w2 ? -g0 : 0;
      let d = '';
      for (let f = s.w2 ? 1 : 0; f < n; f++) {
        const b0 = f ? -(g0 + (f - 1) * fh) : 0,
          t0 = -(g0 + f * fh) + (f ? 0 : 0),
          T = f ? b0 - fh : -g0;
        d += `M${-hw} ${b0}H${hw}M${-hw} ${T}H${hw}`;
        for (let i = 0; i <= 4; i++) d += `M${-hw + (w * i) / 4} ${b0}V${T}`;
        d += `M${-hw} ${T + 4}L${-hw + w / 4} ${b0 - 4}M${hw} ${T + 4}L${hw - w / 4} ${b0 - 4}`;
      }
      body += L(d, 7, 1, '#6b4a30') + L(d, 1, 0.25, '#2a1a12');
    }
    if (s.w === 'log')
      body += N(Math.floor(H / 17), (i) =>
        [-1, 1]
          .map(
            (k) =>
              `<circle cx="${k * (hw + 3)}" cy="${-8.5 - i * 17}" r="7.5" fill="#c08e5a" stroke="${INK}" stroke-width="1.5"/><circle cx="${k * (hw + 3)}" cy="${-8.5 - i * 17}" r="3" fill="none" stroke="${INK}" stroke-width=".8"/>`,
          )
          .join(''),
      );
    if (/bamboo|reed|palm|plank/.test(s.w) && !s.f && !round)
      body += post(-hw, -H, 0, dk(s.c, 0.3)) + post(hw, -H, 0, dk(s.c, 0.3));
    if (X.has('orn') && n > 1)
      body +=
        N(n - 1, (i) => R(-hw - 4, -(g0 + i * fh) - 4, w + 8, 7, q.cap, 1, 1.5)) +
        L(
          N(Math.floor(w / 14), (i) => `M${-hw + 8 + i * 14} ${-H + 4}v5`),
          3,
          0.6,
          q.cap,
        );
    // the upper floors
    const cols = block ? Math.round(w / 62) : row ? (w > 240 ? 4 : 3) : Math.max(2, Math.round(w / 78)),
      kind = s.o === 'tiny' && n > 1 ? 'tiny' : s.o || 'sash';
    for (let f = 1; f < n; f++) {
      const by = -(g0 + (f - 1) * fh) - fh * 0.2,
        wh = fh * (block ? 0.52 : 0.58),
        ww = Math.min(kind === 'wide' ? 46 : 30, (w / cols) * (kind === 'shutter' || kind === 'louvre' ? 0.36 : 0.56));
      if (s.w === 'glass') continue;
      for (let i = 0; i < cols; i++) {
        const x = -hw + (w * (i + 0.5)) / cols;
        if (X.has('bay') && f === 1 && n > 1 && i === Math.floor(cols / 2)) {
          const bw = w * 0.42;
          body +=
            S(`M${-bw / 2} ${by + 8}H${bw / 2}L${bw / 2 - 10} ${by + 20}H${-bw / 2 + 10}Z`, WOOD, 1.7) +
            R(-bw / 2, by - wh - 14, bw, wh + 24, s.w2 ? '#a87a4c' : lt(s.c, 0.2), 1, 2) +
            [-1, 0, 1].map((k) => win(kind === 'shutter' ? 'sash' : kind, k * bw * 0.3, by, bw * 0.22, wh, q)).join('');
          continue;
        }
        if (X.has('bay') && f === 1 && Math.abs(x) < w * 0.24) continue;
        body += win(kind, x, by, ww, wh, q);
      }
      if (X.has('bal') && (block ? true : f === 1)) {
        const bx = block ? [...Array(cols).keys()].filter((i) => i % 2 === 0) : [0];
        for (const i of bx) {
          const x = block ? -hw + (w * (i + 0.5)) / cols : 0,
            bw = block ? (w / cols) * 0.86 : w * 0.62;
          body +=
            R(x - bw / 2, by + 3, bw, 6, q.cap, 1, 1.6) +
            (block && y > 1950
              ? R(x - bw / 2, by - wh * 0.44, bw, wh * 0.46, lt(s.c, 0.4), 1, 1.6)
              : L(
                  N(Math.floor(bw / 8), (j) => `M${x - bw / 2 + 4 + j * 8} ${by + 3}v${-wh * 0.42}`),
                  1.7,
                  0.95,
                  y < 1850 ? WOOD : '#2f2a2a',
                ) + L(`M${x - bw / 2} ${by + 3 - wh * 0.42}h${bw}`, 3, 1, y < 1850 ? WOOD : '#2f2a2a'));
        }
      }
    }
    // the ground floor
    if (shop) {
      const T = -g0 + (n === 1 ? 48 : 36),
        old = y < 1690,
        mod = y >= 1960,
        c = s.d || (mod ? '#3a3a40' : dk(a, 0.15));
      if (old && !/glass/.test(s.w)) {
        const ar = s.o === 'arch' || X.has('arc') || s.r === 'flat',
          op = (x) =>
            ar
              ? S(`M${x - 46} 0V${T + 40}A46 40 0 0 1 ${x + 46} ${T + 40}V0Z`, '#4a3020', 2.2)
              : R(x - 48, T + 8, 96, -T - 8, '#4a3020', 1, 2.2);
        body += [-hw * 0.52, hw * 0.52]
          .map(
            (x, i) =>
              op(x) +
              F(`M${x - 40} 0v-26h80v26z`, i ? '#8a5a38' : '#7a4a2a') +
              N(4, (j) => R(x - 34 + j * 18, T + 44, 10, 12, ['#c79a62', '#a5382b', '#d9c39a', '#7a8f6a'][j], 3, 1)) +
              L(`M${x - 38} ${T + 58}h76`, 3, 1, '#a87a4c'),
          )
          .join('');
        q.lit.push([-hw * 0.52, T * 0.5, 76, -T * 0.7], [hw * 0.52, T * 0.5, 76, -T * 0.7]);
      } else {
        const dw = 46,
          sw = hw - dw / 2 - 24;
        body +=
          R(-hw + 8, T, w - 16, -T, s.w === 'glass' ? '#4a4d52' : c, 1, 2) +
          [-1, 1]
            .map((k) => {
              const x = k * (dw / 2 + 8 + sw / 2);
              q.lit.push([x, T * 0.58, sw, -T * 0.62]);
              return (
                R(x - sw / 2, T + 10, sw, -T - (mod ? 18 : 34), '#5a3b26', 1, 1.8) +
                N(3, (j) =>
                  R(
                    x - sw / 2 + 8 + (j * (sw - 16)) / 3,
                    T + 40 + (j % 2) * 3,
                    ((sw - 24) / 3) * 0.6,
                    14,
                    ['#c79a62', '#a5382b', '#7a8f6a'][j],
                    3,
                    1,
                  ),
                ) +
                L(`M${x - sw / 2 + 4} ${T + 56}h${sw - 8}`, 3, 1, '#a87a4c') +
                F(`M${x - sw / 2 + 6} -${mod ? 9 : 26}v-20q8 -12 16 0v20z`, '#c9b08a', 0.9) +
                F(`M${x - sw / 2} ${T + 10}h${sw * 0.42}l${-sw * 0.28} ${-T - 34}h${-sw * 0.14}z`, '#dff0ee', 0.3) +
                F(`M${x - sw / 2} ${T + 10}h${sw}v${-T - (mod ? 18 : 34)}h${-sw}z`, q.glass, 0.26) +
                (mod
                  ? ''
                  : L(
                      N(2, (j) => `M${x - sw / 2 + (sw * (j + 1)) / 3} ${T + 10}V-24`) +
                        `M${x - sw / 2} ${T + 28}h${sw}`,
                      2.4,
                      1,
                      lt(c, 0.55),
                    ))
              );
            })
            .join('') +
          door('glass', 0, dw, -T - 8, { ...q, door: lt(c, 0.4) });
      }
      if (sign && !(X.has('ver') && !round))
        body += SIGN(
          sign,
          w - 26,
          -g0 + (n === 1 ? 44 : 34),
          y >= 1960 && s.w === 'glass' ? '#2f3338' : dk(a, 0.32),
          q,
        );
      if (X.has('awn') || (y >= 1850 && y < 1990 && !X.has('noawn') && r() < 0.3)) {
        const c1 = s.a || a,
          m = 9,
          W = w - 4,
          y0 = T + 4;
        body += N(m, (i) =>
          S(
            `M${-W / 2 + (i * W) / m} ${y0}h${W / m}L${-W / 2 - 12 + ((i + 1) * (W + 24)) / m} ${y0 + 30}q${-(W + 24) / m / 2} 11 ${-(W + 24) / m} 0Z`,
            i % 2 ? CREAM : c1,
            1.6,
          ),
        );
      }
      body += lampAt(-hw - 2 + 14, -g0 + 58, q);
    } else {
      const k =
          /reed|bamboo|palm/.test(s.w) && y < 1950
            ? 'mat'
            : s.o === 'arch'
              ? 'arch'
              : s.o === 'paper'
                ? 'paper'
                : 'plank',
        dh = Math.min(g0 * 0.74, 86),
        dw = k === 'paper' ? 68 : block ? 44 : 36,
        dx = round || s.p === 'court' || block ? 0 : (r() < 0.5 ? -1 : 1) * w * 0.2,
        sm = s.o === 'tiny' || (s.p === 'court' && n < 2);
      body += door(k, dx, dw, dh, q);
      const xs = round
        ? [-hw * 0.6, hw * 0.6]
        : s.p === 'court'
          ? [-hw * 0.62, hw * 0.62]
          : Array.from(
              { length: Math.max(2, Math.round(w / 90)) },
              (_, i, A) => -hw + (w * (i + 0.5)) / Math.max(2, Math.round(w / 90)),
            ).filter((x) => Math.abs(x - dx) > dw / 2 + (kind === 'shutter' || kind === 'louvre' ? 40 : 24));
      if (!xs.length) xs.push(dx > 0 ? -hw * 0.45 : hw * 0.45);
      if (s.w !== 'glass')
        for (const x of xs) body += win(sm ? 'tiny' : kind, x, -g0 * 0.26, kind === 'wide' ? 52 : 32, g0 * 0.46, q);
      if (X.has('lamp') && y > 1700) body += lampAt(dx + (dx > 0 ? -1 : 1) * (dw / 2 + 14), -dh + 14, q);
    }
    if (s.w === 'glass' && n > 1)
      for (let i = 0; i < 10; i++)
        q.lit.push([-hw + w * (0.1 + r() * 0.8), -g0 - 20 - r() * Math.max(1, H - g0 - 40), 30, 26]);
    if (X.has('arc') && !shop) {
      body += N(4, (i) => {
        const x = -hw + (w * (i + 0.5)) / 4;
        return `<path d="M${x - w / 8 + 4} 0V${-g0 * 0.55}A${w / 8 - 4} ${w / 8 - 4} 0 0 1 ${x + w / 8 - 4} ${-g0 * 0.55}V0" fill="none" stroke="${q.cap}" stroke-width="8"/>`;
      });
    }
    const [rh, rs] = roof(s, w + (s.w2 ? 14 : 0), -H, q);
    let top = '';
    if (X.has('chi') && s.r !== 'flat')
      top +=
        R(w * 0.24, -H - rh - 6, 22, 44, /brick/.test(s.w) ? '#a5553c' : '#b9a583', 1, 2) +
        R(w * 0.24 - 3, -H - rh - 12, 28, 8, '#8f8471', 1, 1.6);
    let front = '';
    if (X.has('ver') && !round) {
      const vh = Math.min(g0 - 12, 100),
        W = w + 44,
        [d, f] = (ROOFS[s.m] || ROOFS.tin)(s.t || '#a7adab');
      q.defs += d;
      front +=
        F(`M${-W / 2 + 14} ${-vh}H${W / 2 - 14}V0H${-W / 2 + 14}Z`, '#2a1a12', 0.16) +
        S(`M${-W / 2 - 8} ${-vh + 6}L${-W / 2 + 18} ${-vh - 22}H${W / 2 - 18}L${W / 2 + 8} ${-vh + 6}Z`, f, 2.1) +
        N(5, (i) => post(-W / 2 + 6 + (i * (W - 12)) / 4, -vh + 6, -2, lum(s.c) > 0.7 ? '#f3e6c8' : WOOD, 6)) +
        (shop
          ? ''
          : L(
              `M${-W / 2 + 6} -30H${-W * 0.16}M${W * 0.16} -30H${W / 2 - 6}`,
              3.4,
              1,
              lum(s.c) > 0.7 ? '#f3e6c8' : WOOD,
            ) +
            L(
              N(14, (i) => {
                const x = -W / 2 + 12 + (i * (W - 24)) / 13;
                return Math.abs(x) < W * 0.16 ? '' : `M${x} -30V-4`;
              }),
              2,
              0.95,
              lum(s.c) > 0.7 ? '#f3e6c8' : WOOD,
            )) +
        R(-W / 2, -5, W, 8, '#a87a4c', 1, 1.7) +
        (shop && sign ? SIGN(sign, w - 20, -vh + 14, dk(a, 0.32), q) : '');
    }
    if (X.has('yard') && !shop && n < 3) {
      const yw = 34,
        yc = /mud|stone|plaster|concrete|brick/.test(s.w) ? s.c : '#b98f5a';
      front += [-1, 1]
        .map((k) =>
          /mud|stone|plaster|concrete|brick|coral/.test(s.w)
            ? R(k > 0 ? hw + 2 : -hw - yw - 2, -34, yw, 34, wall, 1, 1.9) +
              R(k > 0 ? hw : -hw - yw - 4, -39, yw + 4, 7, q.cap, 1, 1.5)
            : N(4, (i) => S(`M${k * (hw + 6 + i * 9)} 0v-30l4-6 4 6v30z`, yc, 1.4)) +
              L(`M${k * (hw + 4)} -22h${k * 38}`, 2.4, 0.9, dk(yc, 0.3)),
        )
        .join('');
    }
    let crown = '',
      up = 0;
    const by = -H - (s.r === 'flat' || s.r === 'dome' ? 14 : rh * 0.55);
    if (X.has('col') && !round) {
      const ch = Math.min(H, n > 1 ? g0 + fh * 0.9 : g0) - 6,
        cw = Math.min(w * 0.74, 250),
        m = cw > 190 ? 6 : 4,
        cc = lt(s.c, 0.55);
      front +=
        F(`M${-cw / 2} ${-ch}H${cw / 2}V0H${-cw / 2}Z`, '#2a1a12', 0.22) +
        N(m, (i) => {
          const x = -cw / 2 + 12 + (i * (cw - 24)) / (m - 1);
          return (
            S(`M${x - 8} 0V${-ch + 8}H${x + 8}V0Z`, cc, 1.8) +
            L(`M${x - 2} -8V${-ch + 14}`, 1.2, 0.35) +
            R(x - 11, -ch, 22, 9, cc, 1, 1.5) +
            R(x - 11, -7, 22, 8, cc, 1, 1.5)
          );
        }) +
        R(-cw / 2 - 8, -ch - 13, cw + 16, 14, cc, 1, 1.9) +
        S(`M${-cw / 2 - 12} ${-ch - 13}L0 ${-ch - 13 - cw * 0.17}L${cw / 2 + 12} ${-ch - 13}Z`, cc, 2.1) +
        S(`M${-cw / 2 + 16} ${-ch - 18}L0 ${-ch - 13 - cw * 0.125}L${cw / 2 - 16} ${-ch - 18}Z`, lt(s.c, 0.2), 1.3);
    }
    if (X.has('twr') && !round) {
      const tw = 64,
        th = 96;
      crown +=
        R(-tw / 2, by - th, tw, th + 6, wall, 1, 2.1) +
        R(-tw / 2 - 5, by - th - 8, tw + 10, 10, q.cap, 1, 1.7) +
        S(`M${-tw / 2 - 6} ${by - th - 8}L0 ${by - th - 66}L${tw / 2 + 6} ${by - th - 8}Z`, s.t || '#8a5a45', 2.1) +
        `<circle cx="0" cy="${f1(by - th * 0.62)}" r="18" fill="#fbf3df" stroke="${INK}" stroke-width="2"/>` +
        L(`M0 ${by - th * 0.62}v-12M0 ${by - th * 0.62}l8 5`, 2, 1) +
        win('arch', 0, by - 8, 20, 30, q);
      up = Math.max(up, th + 70);
    } else if (X.has('dom') && s.r !== 'dome' && !round) {
      const dw = Math.min(w * 0.42, 130),
        dh = dw * 0.62;
      crown +=
        R(-dw / 2, by - 22, dw, 26, q.cap, 1, 1.9) +
        N(5, (i) => R(-dw / 2 + 8 + (i * (dw - 24)) / 4, by - 18, 8, 16, q.glass, 1, 1.1)) +
        S(
          `M${-dw / 2 - 3} ${by - 22}C${-dw / 2 - 2} ${by - 22 - dh * 1.25} ${dw / 2 + 2} ${by - 22 - dh * 1.25} ${dw / 2 + 3} ${by - 22}Z`,
          s.t && !/thatch/.test(s.m || '') ? s.t : '#7f9a92',
          2.2,
        ) +
        L(
          `M${-dw * 0.22} ${by - 24}Q${-dw * 0.2} ${by - 22 - dh * 0.8} 0 ${by - 22 - dh * 0.92}M${dw * 0.22} ${by - 24}Q${dw * 0.2} ${by - 22 - dh * 0.8} 0 ${by - 22 - dh * 0.92}`,
          1.4,
          0.45,
        ) +
        R(-6, by - 22 - dh * 0.93 - 12, 12, 14, q.cap, 1, 1.4) +
        L(`M0 ${by - 34 - dh * 0.93}v-12`, 3, 1, GOLD);
      up = Math.max(up, dh + 54);
    }
    if (X.has('stp') && !round)
      front += [
        [1, 0],
        [0.86, 9],
        [0.72, 18],
      ]
        .map(([k, z]) => R(-w * 0.3 * k, -z - 9, w * 0.6 * k, 11, lt(s.c, 0.45), 1, 1.7))
        .join('');
    out = top + crown + body + rs + front;
    h = H + rh + 14 + (top ? 8 : 0);
    if (up) h = Math.max(h, -by + up + 6);
    if (lift) {
      const st = N(5, (i) => R(-hw + 8 + (i * (w - 22)) / 4, -lift - 2, 10, lift + 2, WOOD, 1, 1.8));
      out =
        F(`M${-hw + 6} ${-lift}H${hw - 6}V-6H${-hw + 6}Z`, '#2a1a12', 0.32) +
        st +
        `<g transform="translate(0 ${-lift})">${out}</g>` +
        R(-hw - 8, -lift - 5, w + 16, 9, '#a87a4c', 1, 1.8) +
        S(
          `M${-w * 0.2 - 24} 0L${-w * 0.2 - 16} ${-lift - 2}M${-w * 0.2 + 12} 0L${-w * 0.2 + 6} ${-lift - 2}`,
          'none',
          3.4,
        ) +
        L(
          N(4, (i) => `M${-w * 0.2 - 22} ${-6 - i * 10}h32`),
          3,
          1,
          WOOD,
        );
      q.lit = q.lit.map((l) => [l[0], l[1] - lift, ...l.slice(2)]);
      h += lift;
    }
  }
  h = Math.ceil(h + 6);
  const warm = q.lit
    .map(
      ([x, yy, w, hh, k]) =>
        (k
          ? ''
          : `<rect x="${f1(x - w / 2 + 2)}" y="${f1(yy - hh / 2 + 2)}" width="${f1(Math.max(4, w - 4))}" height="${f1(Math.max(4, hh - 4))}" rx="2" fill="#ffc766" opacity=".62"/>`) +
        `<circle cx="${f1(x)}" cy="${f1(yy)}" r="${f1(k ? 38 : clamp(Math.max(w, hh) * 0.95, 16, 62))}" fill="url(#gw)"/>`,
    )
    .join('');
  return [
    480,
    h,
    `<defs>${q.defs}</defs><g transform="translate(240 ${h - 3})">${out}</g>`,
    `<defs><radialGradient id="gw"><stop stop-color="#ffd27a" stop-opacity=".80"/><stop offset=".45" stop-color="#ffb347" stop-opacity=".34"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient></defs><g transform="translate(240 ${h - 3})">${warm}</g>`,
  ];
}
