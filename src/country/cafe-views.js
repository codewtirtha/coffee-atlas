// Cafés, roasteries, farms, museums and carts: one small engraved view for every place, in the
// building style of its own country.
// <shop-pic> draws itself when it comes near the window, because some countries have more than two
// hundred places.
import { hash, rng, clamp } from '../engine/core.js';
import * as P from '../history/cutouts.js';
import { home, village } from '../history/houses.js';
import { biome, colours } from '../art/scenery.js';
import { HILL, TINT } from '../history/scenes.js';
import { mix } from '../history/people.js';

const INK = P.INK,
  f1 = (n) => (+n).toFixed(1),
  W = 480,
  H = 312;
const T = (x, y, k, s, a = '') => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(+k).toFixed(3)})" ${a}>${s}</g>`,
  at = (art, x, y, k, a) => T(x - (art[0] * k) / 2, y - art[1] * k, k, art[2], a); // stands on x, y
const S = (d, f, w = 1.8, x = '') =>
    `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`,
  L = (d, w = 1.3, o = 0.5, c = INK) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const R = (x, y, w, h, f, r = 0, sw = 1.8) =>
    `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`,
  N = (n, f) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i)).join('');

let FR = {},
  going;
export const load = () =>
  (going ||= fetch('data/cafe-fronts.json')
    .then((r) => (r.ok ? r.json() : {}))
    .then((j) => (FR = j))
    .catch(() => ({})));
export const spec = (iso) => FR[iso] || {}; // the researched house and café front of a country
let uid = 0;
const WALL = [
    '#ecd9b4',
    '#e3c48e',
    '#dfa79a',
    '#c9d3b8',
    '#b7c7c9',
    '#f1e4c6',
    '#d9b98a',
    '#e0b08a',
    '#c4d0d6',
    '#e8c7b0',
  ],
  WOODEN = ['#b0493a', '#5f7d6a', '#c58a4c', '#50718a', '#e3d3a8', '#7a5a42', '#8a9a6a'],
  BRICK = ['#ad6246', '#b0493a', '#9a5a42', '#c07a58', '#8a4a3a'],
  DOOR = ['#6b4226', '#3f5f57', '#7a2f28', '#2f4a63', '#4a4038', '#5a6b4a'];

// the name on the sign: whole words, no more than fit
export function label(n) {
  const t =
      String(n)
        .replace(/\s*[(,–—|/:].*$/, '')
        .trim() || String(n),
    w = t.split(/\s+/);
  while (w.length > 1 && w.join(' ').length > 19) w.pop();
  while (
    w.length > 1 &&
    /^(of|and|&|by|de|del|da|di|du|do|dos|la|le|les|el|los|the|al|at|in|on|y|e|et|und|of|st|next|to|with|for|from|a|an|near|by|bei|im|am|auf|sur|van|von|der|den|het|de)$/i.test(
      w.at(-1),
    )
  )
    w.pop();
  return w.join(' ').slice(0, 21);
}

// what kind of house it is: the researched street front or house of today, or of the time when an
// old café opened, each time a little different
function front(iso, p, sub, r, A) {
  const F = FR[iso] || {},
    old = p.t === 'heritage',
    y = old ? clamp(p.since || (r() < 0.5 ? 1890 : 1925), 1600, 1965) : 2008,
    any = (a) => a[Math.floor(r() * a.length)],
    now = F.h || {},
    rf = {
      r: now.r && !/cone|tent|turf/.test(now.r) ? now.r : 'gable',
      m: /thatch|turf|felt/.test(now.m || '') ? 'tin' : now.m || 'tile',
      t: /thatch|turf|felt/.test(now.m || '') ? '#a7adab' : now.t || '#b4573a',
    };
  let C = [];
  if (old && y < 1961) {
    const O = F.o || {},
      K = Object.keys(O)
        .map(Number)
        .sort((a, b) => a - b),
      k = K.filter((q) => q <= y + 25).at(-1) ?? K[0];
    if (k != null) C = O[k];
    if (!C.length)
      C = [
        {
          n: 2,
          p: 'row',
          w: any(['plaster', 'stone', 'brick']),
          c: any(WALL),
          o: any(['arch', 'sash', 'shutter']),
          x: ['lamp', 'orn'],
          ...rf,
        },
      ];
  } else {
    C = [
      F.n,
      F.n,
      F.h && !/yurt|tent|turf/.test(F.h.p) && !village(F.h) ? F.h : null,
      {
        n: 1 + Math.floor(r() * 3),
        p: any(['row', 'rect']),
        w: any(['plaster', 'brick', 'concrete']),
        c: any(WALL),
        o: any(['wide', 'sash']),
        ...rf,
      },
      {
        n: 1 + Math.floor(r() * 2),
        p: 'rect',
        w: any(['glass', 'plank', 'concrete']),
        c: any(WOODEN),
        o: 'wide',
        ...rf,
        r: any(['flat', 'flat', rf.r]),
      },
    ].filter(Boolean);
  }
  const s = { ...any(C) };
  s.x = [...(s.x || [])].filter((k) => !/yard|stilt|twr/.test(k));
  s.sh = 1;
  s.z ||= ['s', 'm', 'm', 'l'][Math.floor(r() * 4)];
  if (/round|hive|yurt|tent|turf/.test(s.p)) return [s, y];
  s.n = clamp((s.n || 1) + (r() < 0.28 ? 1 : r() < 0.3 ? -1 : 0), 1, 4);
  if (s.p === 'block') {
    s.p = 'row';
    s.n = Math.min(4, Math.max(3, s.n));
  }
  if (r() < 0.72)
    s.c =
      s.w === 'brick'
        ? any(BRICK)
        : /plank|log/.test(s.w)
          ? any(WOODEN)
          : /plaster|concrete|panel|half/.test(s.w || 'plaster')
            ? any(WALL)
            : mix(s.c || '#d9c49a', '#f6ead0', r() * 0.3);
  if (!s.c) s.c = any(WALL);
  if (r() < 0.62) s.d = any(DOOR);
  if (r() < 0.55 && !s.x.includes('awn')) s.x = s.x.filter((k) => k !== 'noawn').concat('awn');
  if (r() < 0.4) s.a = any([...A, '#5f7d6a', '#a5382b', '#41658a', '#c79540']);
  if (s.n > 1 && r() < 0.3) s.x.push('bal');
  if (r() < 0.5 && !s.x.includes('lamp')) s.x.push('lamp');
  return [s, y];
}
const cup = (x, y, k = 1) =>
  T(
    x,
    y,
    k,
    S('M-9 -14H9L6 0H-6Z', '#fbf6ea', 1.6) +
      L('M9 -12q8 0 6 5t-9 4', 2, 1) +
      `<ellipse cx="0" cy="-14" rx="8" ry="2" fill="#5a2f18" stroke="${INK}" stroke-width="1"/>` +
      L('M-3 -19q-3 -5 0 -9t0 -9M4 -19q-3 -5 0 -9t0 -9', 2, 0.85, '#fff8e6'),
  );
const seats = (x, y, c, k) => {
  const t = P.table(c, 2000),
    h = P.chair(c);
  return (
    at(h, x - (58 * k) / 0.42, y, k) +
    T(x + (58 * k) / 0.42 + 35 * k, y - 110 * k, k, `<g transform="scale(-1 1)">${h[2]}</g>`) +
    at(t, x, y, k) +
    cup(x - 11, y - 121 * k * 0.72 - 3, 0.72) +
    cup(x + 13, y - 121 * k * 0.72 - 3, 0.72)
  );
};
const smoke = (x, y) =>
  [
    [0, 0, 7],
    [6, -14, 9],
    [-3, -29, 11],
    [8, -46, 13],
  ]
    .map(
      ([a, b, r], i) =>
        `<circle cx="${x + a}" cy="${y + b}" r="${r}" fill="#fbf4e2" stroke="${INK}" stroke-width="1" stroke-opacity=".45" opacity="${0.9 - i * 0.17}"/>`,
    )
    .join('');
// the roasting room beside the café: a drum roaster behind the window
function room(x, y, c, wall, id) {
  const w = 136,
    h = 146,
    A = P.roaster(c);
  return (
    R(x + 96, y - h - 44, 20, 50, '#a5553c', 1) +
    R(x + 92, y - h - 50, 28, 8, '#8a4a34', 1, 1.5) +
    smoke(x + 106, y - h - 60) +
    R(x, y - h, w, h, wall, 1, 2) +
    L(
      N(8, (i) => `M${x + 3} ${y - 14 - i * 17}h${w - 6}`),
      1,
      0.28,
    ) +
    R(x - 5, y - h - 8, w + 10, 11, '#6b4a34', 1, 1.8) +
    `<clipPath id="${id}w"><rect x="${x + 11}" y="${y - 126}" width="${w - 22}" height="106"/></clipPath>` +
    R(x + 11, y - 126, w - 22, 106, '#5a3b26', 1, 2) +
    `<g clip-path="url(#${id}w)"><rect x="${x + 11}" y="${y - 126}" width="${w - 22}" height="106" fill="#ffd98a" opacity=".28"/>${at(A, x + w / 2 + 4, y - 19, 0.4)}${at(P.sack(1), x + 30, y - 18, 0.42)}<path d="M${x + 14} ${y - 124}h34l-26 102h-10z" fill="#fff" opacity=".16"/></g>` +
    `<path d="M${x + 11} ${y - 92}h${w - 22}M${x + 11 + (w - 22) / 2} ${y - 126}v34" stroke="#f3e3bf" stroke-width="2.6"/>` +
    R(x + 5, y - 20, w - 10, 7, '#d9c39a', 1, 1.5)
  );
}

export function draw(iso, p, lat = 10, sub = '', wide = 0, moon = null) {
  // wide: a frame that is broader than the picture shows more land on both sides. moon: also gives
  // back its lamps and the moon as a second picture, for the night
  const h = hash(p.id || p.n || iso),
    r = rng(h),
    id = 's' + ++uid,
    b = biome(iso, lat),
    t = TINT[b],
    C = HILL[b],
    F = colours(iso).filter((c) => c !== '#f7efdb' && c !== '#2a2220'),
    A = F.length ? F : ['#a5382b', '#d3a04a'],
    a = A[h % A.length],
    a2 = A[(h + 1) % A.length] || a,
    base = 262,
    k = p.t || 'cafe',
    sx = r() < 0.5 ? 70 + r() * 60 : 350 + r() * 60,
    name = label(p.n || '');
  const X0 = wide ? -420 : 0,
    X1 = wide ? 900 : 480,
    hill = (y, m, c, s) => {
      const e = `${wide ? `M-420 ${f1(y - m * 0.3)}C-320 ${f1(y - m * 1.1)} -150 ${f1(y - m * 0.7)} 0 ${f1(y)}` : `M0 ${f1(y)}`}C${f1(80 + s * 60)} ${f1(y - m)} ${f1(150 + s * 40)} ${f1(y - m * 0.3)} ${f1(230 + s * 30)} ${f1(y - m * 0.5)}S${f1(400)} ${f1(y - m * 1.1)} 480 ${f1(y - m * 0.4)}${wide ? `S${f1(700)} ${f1(y - m)} 900 ${f1(y - m * 0.2)}` : ''}`;
      return `<path d="${e}V${H}H${X0}Z" fill="${c}"/><path d="${e}" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
    };
  const sky = `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${t[0]}"/><stop offset=".8" stop-color="${t[1]}"/></linearGradient>`,
    sun =
      `<path d="${N(18, (i) => {
        const q = (i / 18) * 6.283;
        return `M${f1(sx)} 54L${f1(sx + Math.cos(q - 0.08) * (wide ? 1300 : 460))} ${f1(54 + Math.sin(q - 0.08) * (wide ? 1300 : 460))}L${f1(sx + Math.cos(q + 0.08) * (wide ? 1300 : 460))} ${f1(54 + Math.sin(q + 0.08) * (wide ? 1300 : 460))}Z`;
      })}" fill="#fff6dc" opacity=".2"/>` + T(sx - 26, 28, 0.24, P.sunny()[2]);
  const clouds =
      T(sx < 240 ? 300 + r() * 60 : 30 + r() * 60, 22 + r() * 20, 0.34, P.cloud()[2]) +
      T(sx < 240 ? 428 : 8, 58 + r() * 16, 0.2, P.cloud()[2]),
    tree = (x, z = 0.52, y = base + 4) => at(P.treeFor(b, 1 + Math.floor(r() * 5)), x, y, z * 0.9);
  let back = hill(206, 60 + r() * 40, C[0], r()) + hill(232, 40 + r() * 22, C[1], r()),
    body = '',
    fore = '',
    floor = C[2],
    lit = '';
  const build = (s, y, x, max, wide, nm = name) => {
    const q = home(s, a, a2, nm, 1 + (h % 900), y),
      z = Math.min(max / q[1], wide / 480);
    if (moon != null) lit += T(x - 240 * z, base + 4 - q[1] * z, z, q[3] || '');
    return T(x - 240 * z, base + 4 - q[1] * z, z, q[2]);
  };
  if (k === 'farm' && !FR[iso]?.g && !/(^|[^-])coffee farm/i.test(p.kind || '')) {
    // a farm café where no coffee grows: a meadow, a barn, hay and a garden table
    const F0 = FR[iso]?.h,
      hs =
        F0 && !/block|round|hive|yurt|tent|turf/.test(F0.p)
          ? { ...F0, z: 'm', n: clamp(F0.n || 1, 1, 2) }
          : {
              n: 1,
              p: 'rect',
              w: 'plank',
              c: '#b0493a',
              r: 'gable',
              m: 'tile',
              t: '#7a4a3a',
              o: 'sash',
              x: [],
              z: 'm',
            },
      side = r() < 0.5 ? 1 : -1,
      X = (x) => (side > 0 ? x : 480 - x),
      rf = { m: hs.m === 'thatch' ? 'thatch' : hs.m || 'tile', t: hs.t || '#7a4a3a' };
    const hay = (x, y, z) =>
        T(
          x,
          y,
          z,
          S('M-34 0C-38 -34 -22 -62 0 -66C22 -62 38 -34 34 0Q0 6 -34 0Z', '#e0b95e', 2) +
            L(
              N(7, (i) => `M${-24 + i * 8} -4q${(i - 3) * -1.6} -26 ${(i - 3) * -4.4} -48`),
              1.3,
              0.45,
              '#8a6420',
            ) +
            L('M0 -66v-12', 3, 1, '#6b4a30'),
        ),
      q2 = home(
        {
          n: 1,
          p: 'rect',
          w: 'plank',
          c: ['#a5473a', '#8a5f3c', '#7a4a3a'][h % 3],
          r: 'front',
          ...rf,
          z: 'm',
          o: 'tiny',
          x: [],
        },
        a,
        a2,
        '',
        7,
        1900,
      ),
      z2 = 116 / q2[1];
    floor = C[1];
    body =
      tree(X(36), 0.5, 246) +
      tree(X(446), 0.44, 240) +
      hay(X(292), 262, 0.62) +
      T(X(366) - 240 * z2, 256 - q2[1] * z2, z2, q2[2]) +
      build(hs, 2005, X(168), 176, 440);
    fore =
      L(`M${X0} 283H${X1}M${X0} 294H${X1}`, 4, 1, '#7a5636') +
      L(`M${X0} 283H${X1}M${X0} 294H${X1}`, 1, 0.5) +
      N(wide ? 23 : 9, (i) => S(`M${12 + (i - (wide ? 7 : 0)) * 57} 306V276l4 -5l4 5V306Z`, '#a87a4c', 1.4)) +
      N(16, (i) => {
        const x = 8 + i * 31 + r() * 12,
          y = 300 + r() * 9;
        return (
          L(`M${f1(x)} ${f1(y)}q-2 -8 -4 -11M${f1(x)} ${f1(y)}q1 -9 3 -13`, 1.6, 0.9, '#4c7a3c') +
          (i % 2
            ? `<circle cx="${f1(x + 3)}" cy="${f1(y - 14)}" r="3" fill="${['#f3e3bf', '#d3503f', '#e0b040'][i % 3]}" stroke="${INK}" stroke-width=".7"/>`
            : '')
        );
      }) +
      seats(X(396), 304, a, 0.42);
    back = hill(178, 70 + r() * 30, C[0], r()) + hill(210, 34, C[1], r());
  } else if (k === 'farm') {
    const F0 = FR[iso]?.h,
      hs =
        F0 && !/block/.test(F0.p)
          ? { ...F0, z: F0.z || 'm', n: Math.min(2, F0.n || 1) }
          : {
              n: 1,
              p: 'rect',
              w: 'plaster',
              c: '#ecd9b4',
              r: 'gable',
              m: 'tile',
              t: '#b4573a',
              o: 'sash',
              x: ['ver'],
              z: 'm',
            },
      q = home(hs, a, a2, '', 1 + (h % 900), 2005),
      z = Math.min(104 / q[1], 0.42),
      B = P.bush(1 + (h % 7)),
      D = P.bush(3 + (h % 5)),
      hx = r() < 0.5 ? 142 : 336;
    back = hill(150, 70 + r() * 40, C[0], r()) + hill(178, 44 + r() * 20, C[1], r()) + hill(196, 14, '#b78b5c', r());
    body =
      tree(hx + (hx < 240 ? 118 : -118), 0.46, 198) +
      tree(hx + (hx < 240 ? 214 : -214), 0.34, 192) +
      T(hx - 240 * z, 198 - q[1] * z, z, q[2]);
    floor = '#b78b5c';
    fore =
      `<defs><g id="${id}b">${B[2]}</g><g id="${id}c">${D[2]}</g></defs>` +
      [0, 1, 2]
        .map((j) => {
          const e = 0.3 + j * 0.13,
            y = 218 + j * 32 + j * j * 5,
            n = Math.round(480 / (128 * e));
          return (
            `<path d="M${X0} ${f1(y)}H0Q240 ${f1(y - 6)} 480 ${f1(y)}H${X1}" fill="none" stroke="#6b4527" stroke-width="${f1(6 * e + 2)}" opacity=".35"/>` +
            N(
              wide ? n * 3 : n + 1,
              (i) =>
                `<use href="#${id}${(i + j) % 2 ? 'b' : 'c'}" transform="translate(${f1(((i - (wide ? n : 0) + (j % 2) * 0.5) * 480) / n - 60 * e)} ${f1(y - 90 * e)}) scale(${e.toFixed(3)})"/>`,
            )
          );
        })
        .join('') +
      at(P.sacks(3), hx < 240 ? 404 : 78, 306, 0.42);
  } else if (k === 'museum') {
    const s = {
        n: 2,
        p: 'rect',
        w: 'stone',
        c: ['#e9dcbc', '#e3cfa6', '#dcd6c4'][h % 3],
        r: ['gable', 'flat', 'hip'][h % 3],
        m: 'slate',
        t: '#6d7480',
        o: 'arch',
        x: ['col', 'orn'],
        z: 'l',
      },
      flag = (x) =>
        L(`M${x} 262V92`, 5, 1, '#6b4a30') +
        S(`M${x + 2} 98H${x + 34}V188L${x + 18} 176L${x + 2} 188Z`, a, 1.8) +
        cup(x + 17, 142, 0.9);
    const O = FR[iso]?.o || {},
      own = (O[1920] || O[1850] || O[1700])?.[0];
    if (own && /rect|row|court|block/.test(own.p) && own.w !== 'plank')
      Object.assign(s, own, {
        z: 'l',
        n: clamp((own.n || 1) + (own.n > 2 ? 0 : 1), 2, 3),
        x: [...new Set([...(own.x || []).filter((q) => !/yard|stilt|twr|awn/.test(q)), 'orn', 'lamp'])],
      });
    body = tree(40) + tree(446) + build(s, 1900, 240, 214, 440, '') + flag(46) + flag(400);
    const pw = clamp([...name].length * 8.6 + 20, 74, 190);
    fore =
      R(240 - pw / 2, 267, pw, 28, '#5d3820', 3) +
      `<text x="240" y="286" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="14" fill="#f7ead0">${name.replace(/&/g, '&amp;').replace(/</g, '')}</text>`;
    floor = '#d9c49a';
  } else if (k === 'street') {
    const s = { p: 'stall', z: 'l', m: 'felt', a, w: 'plank', c: '#a87a4c' };
    body =
      tree(52, 0.6) +
      tree(440, 0.5) +
      build(s, 2005, 240, 206, 470) +
      cup(196, 214, 1) +
      cup(222, 214, 1) +
      cup(292, 214, 1);
    fore = [96, 384]
      .map((x) => R(x - 17, 268, 34, 8, a2, 2) + L(`M${x - 12} 277l-4 24M${x + 12} 277l4 24`, 4, 1, '#4a3222'))
      .join('');
    floor = '#d0b88e';
  } else {
    const [s, y] = front(iso, p, sub, r, A),
      ro = k === 'roastery',
      left = r() < 0.5,
      x = ro ? 176 : 240 + (r() - 0.5) * 60;
    floor = '#d9c49a';
    const m = s.n > 2 ? 240 : 218;
    body =
      (ro ? tree(26, 0.5) : tree(x > 240 ? 52 : 430, 0.58) + (r() < 0.6 ? tree(x > 240 ? 440 : 44, 0.44) : '')) +
      build(s, y, x, m, ro ? 420 : 452) +
      (ro ? room(320, base + 4, a, s.w === 'brick' ? s.c : '#ad6246', id) : '') +
      (k === 'heritage' ? at(P.lampPost(), x > 240 ? 66 : 418, base + 34, 0.5) : '');
    if (k === 'heritage' && p.since)
      fore =
        R(x > 240 ? 372 : 14, 270, 96, 30, '#5d3820', 4) +
        `<text x="${x > 240 ? 420 : 62}" y="290" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="15" fill="#f3d596">since ${p.since}</text>`;
    fore += ro
      ? at(P.sacks(3), 300, 304, 0.4) + (r() < 0.5 ? seats(92, 304, a2, 0.36) : '')
      : k === 'heritage'
        ? left
          ? seats(x > 240 ? 190 : 290, 304, a, 0.4)
          : at(P.sapling(), x > 240 ? 130 : 350, 304, 0.46)
        : seats(x > 240 ? 108 : 372, 304, a, 0.42) +
          (r() < 0.5 ? seats(x > 240 ? 252 : 228, 306, a2, 0.38) : at(P.sapling(), x > 240 ? 404 : 76, 304, 0.5));
  }
  const more = wide ? 5 : 0,
    road =
      k === 'farm' && floor === '#b78b5c'
        ? ''
        : `<path d="M${X0} ${base + 1}H${X1}V${H}H${X0}Z" fill="${floor}"/><path d="M${X0} ${base + 1}H${X1}" stroke="${INK}" stroke-width="1.6"/>` +
          L(
            N(
              6 + more * 2,
              (i) =>
                `M${20 + (i - more) * 84} ${base + 12}h46M${-18 + (i - more) * 90} ${base + 28}h54M${30 + (i - more) * 88} ${base + 42}h40`,
            ),
            1.2,
            0.25,
          ),
    far =
      wide && k !== 'farm'
        ? tree(-70, 0.5) + tree(-190, 0.6) + tree(-330, 0.46) + tree(560, 0.56) + tree(690, 0.46) + tree(820, 0.6)
        : wide
          ? tree(-60, 0.4, 196) + tree(-210, 0.5, 200) + tree(560, 0.44, 196) + tree(720, 0.52, 200)
          : '';
  const out = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax ${wide ? 'meet' : 'slice'}" ${wide ? 'style="overflow:visible"' : ''} aria-hidden="true"><defs>${sky}</defs><rect x="${X0}" width="${X1 - X0}" height="${H}" fill="url(#${id})"/><g class="shs">${sun}${wide ? T(-250, 40, 0.34, P.cloud()[2]) + T(620, 30, 0.3, P.cloud()[2]) : ''}${clouds}</g>${back}${far}${road}${body}${fore}</svg>`;
  return moon == null
    ? out
    : [
        out,
        `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="shm" transform="translate(${sx < 240 ? 30 : 450} 54)">${moon}</g>${lit}</svg>`,
      ];
}

// ---- the element
const REG = new Map(),
  key = (iso, p) => iso + '|' + (p.id || p.n || p.t);
export const shop = (iso, p, lat, sub, wide = 0) => {
  const k = key(iso, p) + (wide ? '|w' : '');
  REG.set(k, [iso, p, lat, sub, wide]);
  return `<shop-pic class="shop" data-k="${k.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></shop-pic>`;
};
const io = new IntersectionObserver(
  (L) => {
    for (const e of L) if (e.isIntersecting) e.target.paint();
  },
  { rootMargin: '260px' },
);
customElements.define(
  'shop-pic',
  class extends HTMLElement {
    connectedCallback() {
      if (!this.firstChild) io.observe(this);
    }
    disconnectedCallback() {
      io.unobserve(this);
    }
    async paint() {
      io.unobserve(this);
      if (this.done) return;
      this.done = 1;
      await load();
      const a = REG.get(this.dataset.k);
      if (a) this.innerHTML = draw(...a);
    }
  },
);
