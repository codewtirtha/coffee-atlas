// Watch coffee travel the world. Twelve centuries of recorded events play across the map: ships,
// caravans and lorries carry the plant along the way it came, every event leaves a mark, and each
// one opens the country's own pop-up book.
import { THREE, app, ease, clamp, lerp, rng, hash, calm, pointer, esc, $, $$ } from '../engine/core.js';
import { svgTexture, fx, fy, EDGE } from '../world/globe.js';
import { AGES, age } from './scenes.js';
import { LANDLOCKED } from './scenes.js';
import { DIG, roll } from './book.js';
import { years } from '../country/research.js';
import * as P from './cutouts.js';
import { colours, biome } from '../art/scenery.js';
import { store, save } from '../engine/store.js';
import { sfx } from '../engine/audio.js';

const NOW = new Date().getFullYear(),
  D2R = Math.PI / 180,
  TAU = Math.PI * 2,
  N = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const AGE_NAME = {
  Manuscript: 'Age of manuscripts',
  Engraving: 'Age of engravings',
  'Early photograph': 'Age of early photographs',
  Poster: 'Age of posters',
  'Faded print': 'Age of snapshots',
  'Full colour': 'Our own time',
};
let DATA = null;
const load = async () => (DATA ||= await Promise.all([years(), fetch('data/subregions.json').then((r) => r.json())]));

// ================= the way there: ships keep to the sea =================
const STRAITS = [
  [
    [36, -8],
    [35.9, -5.6],
    [36.2, -3],
  ],
  [
    [39.4, 25],
    [40.1, 26.3],
    [40.6, 27.6],
    [41, 28.8],
    [41.7, 29.4],
    [42.6, 30],
  ],
  [
    [14.6, 42],
    [12.6, 43.3],
    [11.8, 45],
  ],
  [
    [26.6, 54.6],
    [26.5, 56.5],
    [25, 57.6],
  ],
  [
    [6.4, 96.6],
    [4, 99.6],
    [2.2, 102],
    [1.1, 103.6],
    [1.4, 105],
  ],
  [
    [49.6, -3],
    [50.3, 0],
    [51.1, 1.6],
    [52.6, 2.8],
  ],
  [
    [57.8, 9],
    [57.6, 11],
    [56, 11.2],
    [55.2, 11],
    [54.5, 11.6],
    [54.8, 13.6],
  ],
  [
    [-5.2, 106.6],
    [-6, 105.6],
    [-7, 104.6],
  ],
  [
    [29.6, 32.7],
    [28.2, 33.6],
    [26.6, 34.9],
    [24, 36.6],
    [20, 38.6],
    [16, 41.2],
    [14.6, 42],
  ],
];
const CANALS = [
  [
    1869,
    [
      [32, 32.3],
      [31, 32.4],
      [29.8, 32.6],
      [28.2, 33.6],
    ],
  ],
  [
    1914,
    [
      [10, -80],
      [9.1, -79.7],
      [8, -79.4],
    ],
  ],
];
const PORT = {
  IN: [12.9, 74.6],
  FR: [47.1, -2.6],
  BR: [-1, -47.6],
  ID: [-6, 106.9],
  CN: [22, 113.8],
  YE: [13.3, 43.1],
  NL: [52.4, 4],
  ZA: [-29.9, 31.2],
  SA: [21.5, 38.9],
  ER: [15.6, 39.6],
  VN: [16.1, 108.4],
  MX: [19.2, -96],
  GB: [51.2, 1.2],
  CO: [11.3, -74.4],
  PT: [38.6, -9.5],
  TR: [38.5, 26.4],
  GR: [37.8, 23.9],
  PG: [-6.8, 147.2],
  MY: [3, 101],
  JP: [34.4, 138.9],
  TH: [7.2, 100.8],
  TW: [25.2, 121.8],
  KE: [-4.2, 39.8],
  TZ: [-6.8, 39.5],
  AR: [-35, -56.6],
  MW: [-18.2, 36.8],
  CD: [-6, 12],
  VE: [10.7, -67],
  US: [38, -75],
  LY: [33, 13],
  NI: [12, -83.3],
  GT: [15.9, -88.4],
  HN: [16, -86.5],
  CR: [10, -82.9],
  PA: [9.6, -79.8],
};
let SEA = null;
function sea(ids) {
  // one-degree squares of water, joined through the straits, with each canal shut until it opens
  if (SEA) return SEA;
  const W = 360,
    H = 180,
    s = new Uint8Array(W * H),
    gate = new Uint16Array(W * H),
    cell = (la, lo) => clamp(Math.floor(90 - la), 0, H - 1) * W + Math.floor((((lo + 180) % 360) + 360) % 360),
    sx = ids.w / W,
    sy = ids.h / H;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let n = 0;
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++)
          n += !ids.d[Math.floor((y + (j + 0.5) / 4) * sy) * ids.w + Math.floor((x + (i + 0.5) / 4) * sx)];
      s[y * W + x] = n > 9 ? 1 : 0;
    }
  const dig = (L, f) => {
    let was = -1;
    for (let i = 1; i < L.length; i++)
      for (let k = 0; k <= 24; k++) {
        const c = cell(lerp(L[i - 1][0], L[i][0], k / 24), lerp(L[i - 1][1], L[i][1], k / 24));
        if (was >= 0 && c !== was && c % W !== was % W && ((c / W) | 0) !== ((was / W) | 0))
          f(((was / W) | 0) * W + (c % W));
        f(c);
        was = c;
      }
  };
  for (const L of STRAITS)
    dig(L, (c) => {
      s[c] = 1;
    });
  for (const [y, L] of CANALS)
    dig(L, (c) => {
      if (!s[c]) gate[c] = y;
    });
  const main = new Uint8Array(W * H),
    q = [cell(0, -25)];
  main[q[0]] = 1;
  while (q.length) {
    const c = q.pop(),
      x = c % W,
      y = (c / W) | 0;
    for (const [i, j] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const u = x + i,
        v = y + j;
      if (u < 0 || v < 0 || u >= W || v >= H) continue;
      const n = v * W + u;
      if (s[n] && !main[n]) {
        main[n] = 1;
        q.push(n);
      }
    }
  }
  const near = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++)
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (!s[(y + j) * W + x + i]) near[y * W + x] = 1;
  const open = (c, yr) => main[c] || (gate[c] && yr >= gate[c]),
    mid = (c) => [89.5 - ((c / W) | 0), (c % W) - 179.5];
  const port = (la, lo) => {
    let b = -1,
      bd = 1e9;
    const y0 = Math.floor(90 - la),
      x0 = Math.floor(lo + 180);
    for (let y = Math.max(8, y0 - 24); y < Math.min(H - 30, y0 + 24); y++)
      for (let x = Math.max(0, x0 - 30); x < Math.min(W, x0 + 30); x++) {
        const c = y * W + x;
        if (!main[c]) continue;
        const m = mid(c),
          d = Math.hypot(m[0] - la, (m[1] - lo) * Math.cos(la * D2R));
        if (d < bd) {
          bd = d;
          b = c;
        }
      }
    return b;
  };
  const route = (a, b, yr) => {
    // A*: hug the open water a little, and never cut a corner of land
    const g = new Float32Array(W * H).fill(1e9),
      from = new Int32Array(W * H).fill(-1),
      heap = [],
      gc = (c) => {
        const A = mid(c),
          B = mid(b);
        let dx = Math.abs(A[1] - B[1]);
        dx = Math.min(dx, 360 - dx);
        return Math.hypot(A[0] - B[0], dx * Math.cos(Math.max(Math.abs(A[0]), Math.abs(B[0]), 40) * D2R)) * 0.9;
      },
      up = (f, c) => {
        let i = heap.push([f, c]) - 1;
        while (i) {
          const p = (i - 1) >> 1;
          if (heap[p][0] <= heap[i][0]) break;
          [heap[p], heap[i]] = [heap[i], heap[p]];
          i = p;
        }
      },
      down = () => {
        const t = heap[0],
          l = heap.pop();
        if (heap.length) {
          heap[0] = l;
          let i = 0;
          for (;;) {
            let m = i,
              L = i * 2 + 1,
              R = L + 1;
            if (L < heap.length && heap[L][0] < heap[m][0]) m = L;
            if (R < heap.length && heap[R][0] < heap[m][0]) m = R;
            if (m === i) break;
            [heap[m], heap[i]] = [heap[i], heap[m]];
            i = m;
          }
        }
        return t;
      };
    g[a] = 0;
    up(gc(a), a);
    while (heap.length) {
      const [, c] = down();
      if (c === b) break;
      const x = c % W,
        y = (c / W) | 0,
        cs = Math.cos((89.5 - y) * D2R);
      for (let j = -1; j < 2; j++)
        for (let i = -1; i < 2; i++) {
          if (!i && !j) continue;
          const u = (x + i + W) % W,
            v = y + j;
          if (v < 25 || v > 148) continue;
          const n = v * W + u;
          if (!open(n, yr) || (i && j && !(open(y * W + u, yr) && open(v * W + x, yr)))) continue;
          const d = g[c] + Math.hypot(j, i * cs) * (near[n] ? 1.5 : 1);
          if (d < g[n] - 1e-4) {
            g[n] = d;
            from[n] = c;
            up(d + gc(n), n);
          }
        }
    }
    if (from[b] < 0 && a !== b) return null;
    const L = [b];
    let c = b;
    while (from[c] >= 0) L.push((c = from[c]));
    L.reverse();
    const M = L.map(mid);
    for (let i = 1; i < M.length; i++) M[i][1] += Math.round((M[i - 1][1] - M[i][1]) / 360) * 360;
    const clear = (p, q) => {
      const n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) * 2.5);
      for (let i = 1; i < n; i++) {
        const e = cell(lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n));
        if (!open(e, yr) || (near[e] && i > 2 && i < n - 2)) return 0;
      }
      return 1;
    };
    const R = [M[0]];
    let i = 0;
    while (i < M.length - 1) {
      let j = Math.min(M.length - 1, i + 34);
      while (j > i + 1 && !clear(M[i], M[j])) j--;
      R.push(M[j]);
      i = j;
    }
    return R;
  };
  return (SEA = {
    port,
    route,
    land: (la, lo) =>
      !!ids.d[
        clamp(Math.floor(((90 - la) / 180) * ids.h), 0, ids.h - 1) * ids.w +
          clamp(Math.floor(((lo + 180) / 360) * ids.w), 0, ids.w - 1)
      ],
  });
}
const round = (L) => {
  for (let n = 0; n < 3; n++) {
    if (L.length < 3) return L;
    const o = [L[0]];
    for (let i = 0; i < L.length - 1; i++) {
      const [a, b] = [L[i], L[i + 1]];
      if (i) o.push([lerp(a[0], b[0], 0.25), lerp(a[1], b[1], 0.25)]);
      if (i < L.length - 2) o.push([lerp(a[0], b[0], 0.75), lerp(a[1], b[1], 0.75)]);
    }
    o.push(L.at(-1));
    L = o;
  }
  return L;
};
const bow = (a, b, k = 0.12) =>
  N(17, (i) => {
    const t = i / 16,
      h = Math.sin(t * Math.PI) * k;
    return [lerp(a[0], b[0], t) + Math.abs(b[1] - a[1]) * h * 0.6, lerp(a[1], b[1], t) + (b[0] - a[0]) * h * 0.5];
  });
function course(S, a, b, y, A, B) {
  // {f(k) -> [latitude, longitude], len, at(k) -> what carries it}
  const pa = [a.lat, a.lon],
    pb = [b.lat, b.lon];
  if (Math.abs(pa[1] - pb[1]) > 180) pb[1] += pa[1] > pb[1] ? 360 : -360;
  const apart = (p, q) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * Math.cos(((p[0] + q[0]) / 2) * D2R)),
    far = apart(pa, pb),
    inA = LANDLOCKED.has(A),
    inB = LANDLOCKED.has(B);
  let gap = 0,
    g = 0;
  const n = Math.ceil(far * 6) + 1;
  // the widest water between them
  for (let i = 0; i <= n; i++) {
    g = S.land(lerp(pa[0], pb[0], i / n), lerp(pa[1], pb[1], i / n)) ? 0 : g + far / n;
    gap = Math.max(gap, g);
  }
  const by =
      y < 1520 || (A === 'YE' && ['IN', 'ER', 'SA', 'OM'].includes(B))
        ? 'dhow'
        : y < 1850
          ? 'galleon'
          : y < 1920
            ? 'steamer'
            : y < 1966
              ? 'freighter'
              : 'box',
    land =
      y < 1905
        ? ['dry', 'step'].includes(biome(B, b.lat)) || ['SA', 'LY', 'LB', 'YE'].includes(B)
          ? 'camel'
          : 'mule'
        : y < 1980
          ? 'lorry'
          : 'van',
    q = PORT[A] || pa,
    r = PORT[B] || pb;
  let legs = null,
    R = null,
    way = 0;
  if (y >= 1955 && far > 24) legs = [['plane', bow(pa, pb, 0.3)]];
  else if (far < 16 && (inA || inB || gap < (far < 4 ? 0.2 : 0.6))) legs = [[land, bow(pa, pb)]];
  // no caravan ever went round Africa to reach the next country
  if (!legs) {
    const u = S.port(...q),
      v = S.port(...r);
    R = u >= 0 && v >= 0 ? S.route(u, v, y) : null;
    if (R) for (let i = 1; i < R.length; i++) way += apart(R[i - 1], R[i]);
    if (!R || (far < 34 && way > far * 3 + 4)) legs = [[R ? land : by, bow(pa, pb)]];
  }
  if (!legs) {
    const end = [pb[0], pb[1] + Math.round((R.at(-1)[1] - pb[1]) / 360) * 360];
    legs = [[by, round(R)]];
    if (inB || apart(R.at(-1), end) > 14) legs.push([land, bow(R.at(-1), end)]);
    if (inA) legs.unshift([land, bow(pa, R[0])]);
  }
  const Q = [],
    K = [];
  let len = 0;
  for (const [k, L] of legs) {
    const s0 = len;
    for (const p of L) {
      if (Q.length) len += Math.hypot(p[0] - Q.at(-1)[0], (p[1] - Q.at(-1)[1]) * 0.7);
      Q.push([p[0], p[1], len]);
    }
    K.push([k, s0, len]);
  }
  len = Math.max(len, 0.01);
  const raw = (k) => {
    const s = clamp(k) * len;
    let lo = 0,
      hi = Q.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      Q[m][2] <= s ? (lo = m) : (hi = m);
    }
    const p = Q[lo],
      z = Q[hi],
      t = z[2] > p[2] ? clamp((s - p[2]) / (z[2] - p[2])) : 0;
    return [lerp(p[0], z[0], t), lerp(p[1], z[1], t)];
  };
  return {
    len,
    raw,
    legs: K.map(([k, s, e]) => [k, s / len, e / len]),
    over: Q.some((p) => p[1] > 180) ? -1 : Q.some((p) => p[1] < -180) ? 1 : 0,
    f: (k) => {
      const p = raw(k);
      p[1] = ((((p[1] + 180) % 360) + 360) % 360) - 180;
      return p;
    },
    at: (k) => (K.find(([, , e]) => k * len <= e) || K.at(-1))[0],
  };
}

// ================= paper pictures =================
const PLANE = (c) => [
  76,
  46,
  `<g transform="translate(38 23)"><path d="M-30 2C-12 -8 20 -8 34 0C20 8 -12 8 -30 4Z" fill="${c}" stroke="#3a2415" stroke-width="2.2"/><path d="M-27 0L-35 -14H-26L-15 -3ZM-4 2L-16 19H-4L12 3Z" fill="#f3e3bf" stroke="#3a2415" stroke-width="2.2"/></g>`,
];
const CARRY = {
  dhow: [44, (c) => P.ship.dhow(c)],
  galleon: [62, (c) => P.ship.galleon(c)],
  steamer: [70, (c) => P.ship.steamer(c)],
  freighter: [72, (c) => P.ship.freighter(c)],
  box: [76, (c) => P.ship.box(c)],
  camel: [48, (c) => P.whole.camel(c)],
  mule: [44, (c) => P.whole.mule(c)],
  lorry: [52, (c) => P.whole.lorry(c)],
  van: [52, (c) => P.whole.van(c)],
  plane: [54, PLANE],
};
const cutout = ([w, h, s], dark) =>
  `<svg viewBox="-9 -9 ${w + 18} ${h + 18}"><defs><filter id="cut" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="4"/><feFlood flood-color="${dark || '#fff4d8'}"/><feComposite operator="in" in2="SourceAlpha"/>${dark ? '' : '<feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#fff4d8"/><feComposite operator="in" in2="d" result="e"/><feMerge><feMergeNode in="e"/><feMergeNode in="SourceGraphic"/></feMerge>'}</filter></defs><g filter="url(#cut)">${s}</g></svg>`;
const texs = new Map();
const tex = (k, c, dark) => {
  const id = k + (dark ? '-' : c);
  let t = texs.get(id);
  if (!t) {
    const p = CARRY[k][1](c),
      w = 256,
      h = Math.round((256 * (p[1] + 18)) / (p[0] + 18));
    t = { t: svgTexture(cutout(p, dark), w, h), r: h / w };
    t.t.colorSpace = THREE.SRGBColorSpace;
    texs.set(id, t);
  }
  return t;
};
const ART = {
  legend: () => P.candle(),
  grow: () => P.coffeeTree(3),
  cafe: (c) => P.stall(c[0], '#f3e3bf'),
  trade: () => P.sacks(6),
  org: (c) => P.hall(c[0]),
  science: () => P.microscope(),
  works: (c) => P.roaster(c[0]),
  award: (c) => P.cupPrize(c[0]),
  book: () => P.openBook(),
  fest: (c) => P.tent(c[0]),
  war: () => P.ration(),
  free: () => P.laurel(),
  machine: () => P.gear(60),
  blight: () => P.branch(1),
  storm: () => P.bolt(),
  ban: (c) => P.shutters(c[0]),
  visit: (c) => P.lodge(c[0]),
  rail: (c) => P.whole.loco(c[0]),
};
const NAMES = {
  CD: 'DR Congo',
  CG: 'Congo',
  CF: 'Central African Rep.',
  AE: 'UAE',
  US: 'United States',
  GB: 'United Kingdom',
  BA: 'Bosnia',
  AG: 'Antigua',
  KN: 'Saint Kitts',
  VC: 'Saint Vincent',
  ST: 'São Tomé',
  TT: 'Trinidad',
  FM: 'Micronesia',
  KP: 'North Korea',
  KR: 'South Korea',
  PG: 'Papua New Guinea',
};
const pic = (e, c) =>
  e.k === 'arrive' && !/plant|grow|cultivat/i.test(e.t)
    ? (LANDLOCKED.has(e.i)
        ? CARRY[e.y < 1905 ? 'mule' : 'lorry']
        : CARRY[
            e.y < 1520 ? 'dhow' : e.y < 1850 ? 'galleon' : e.y < 1920 ? 'steamer' : e.y < 1966 ? 'freighter' : 'box'
          ])[1](c[0])
    : e.k === 'legend' && /kaldi|goat/i.test(e.t)
      ? P.whole.goat(1)
      : (ART[e.k === 'arrive' ? 'grow' : e.k] || ART.book)(c);
const svg = (p, cls = '', st = '') =>
  `<svg class="${cls}" viewBox="-3 -3 ${p[0] + 6} ${p[1] + 6}" style="${st}" overflow="visible" aria-hidden="true">${p[2]}</svg>`;
const cols = (i) => {
  const c = colours(i).filter((x) => x !== '#f7efdb');
  return [c[0] || '#a5382b', c[1] || '#567f4d', c[2] || '#d59b2e'];
};
const icons = new Map();
const icon = (e) => {
  const c = cols(e.i),
    k =
      e.k +
      (/kaldi/i.test(e.t) ? 'g' : /plant|grow|cultivat/i.test(e.t) ? 'p' : '') +
      (e.k === 'arrive' ? age(e.y)[0] + (LANDLOCKED.has(e.i) ? 'l' : '') : '') +
      c[0];
  if (!icons.has(k)) icons.set(k, svg(pic(e, c)));
  return icons.get(k);
};
const TONES = [
    'sepia(.42) saturate(.85)',
    'sepia(.30) saturate(.80) contrast(1.05)',
    'grayscale(.55) sepia(.62)',
    'saturate(1.30) contrast(1.04)',
    'sepia(.20) saturate(.80) brightness(1.06)',
    'none',
  ],
  SKY = [
    ['#a9c9c4', '#f6e6bd'],
    ['#efb183', '#f8e3b4'],
    ['#24304f', '#7d7f8d'],
    ['#9cc3b0', '#f5edc6'],
    ['#d9b98a', '#f7e7bf'],
  ];
function vignette(e, W, sub) {
  // a little stage: the country's own houses and trees, in the look of the year, with the news in
  // front
  const c = cols(e.i),
    r = rng(hash(e.i + e.y + e.t)),
    d = { iso: e.i, region: sub[e.i]?.[0], sub: sub[e.i]?.[1] },
    sky = /war|storm|ban|blight/.test(e.k) ? SKY[2] : SKY[Math.floor(r() * 5)],
    b = biome(e.i, W.c[e.i].lat),
    n = AGES.findIndex((a) => a === age(e.y)),
    p = pic(e, c),
    wet = e.k === 'arrive' && !LANDLOCKED.has(e.i) && !/plant|grow|cultivat/i.test(e.t),
    hill = (y, a, q) => {
      let s = `M0 ${y}`;
      for (let x = 0; x <= 320; x += 16)
        s += `L${x} ${(y - a * (0.5 + 0.5 * Math.sin(x / 41 + q)) - a * 0.3 * Math.sin(x / 13 + q * 2)).toFixed(1)}`;
      return s + 'V150H0Z';
    },
    green = { dry: '#cda86a', step: '#bfa869', sav: '#b8ab5c', nor: '#8a9f86' }[b] || '#8aa766',
    k = Math.min(96 / p[1], 150 / p[0]);
  return `<div class="vg" style="background:linear-gradient(${sky[0]},${sky[1]} 82%);filter:${TONES[n]}"><svg class="vg-h" viewBox="0 0 320 150" preserveAspectRatio="none" aria-hidden="true"><path d="${hill(104, 34, r() * 6)}" fill="${green}" opacity=".55"/><path d="${hill(118, 18, r() * 6)}" fill="${green}" stroke="#3a2415" stroke-width="1.2"/></svg>${sky === SKY[2] ? '<i class="vg-m"></i>' : svg(P.sunny(), 'vg-s')}${svg(P.cloud(), 'vg-c')}${svg(P.cloud(1), 'vg-c b')}${svg(P.house(P.STYLE(d, e.y), c[0], c[1], '', hash(e.i) % 9), 'vg-b')}${svg(P.treeFor(b, 1 + (hash(e.i) % 4)), 'vg-t')}${wet ? svg(P.waves(700, 70, '#6fa3a6', 2), 'vg-w') : ''}${svg(p, 'vg-k', `width:${Math.round(p[0] * k)}px;height:${Math.round(p[1] * k)}px`)}${wet ? svg(P.waves(700, 70, '#4b8894', 1), 'vg-w b') : ''}</div>`;
}

// ================= time: slow where little is known, slower still where much happens =================
function clockwork(E) {
  const B = N(Math.ceil((NOW + 1) / 10) - 85, (i) => ({ y: 850 + i * 10, n: 0 }));
  for (const e of E) B[clamp(Math.floor((e.y - 850) / 10), 0, B.length - 1)].n++;
  let s = 0;
  for (const b of B) {
    b.w = b.n ? 0.5 + 0.56 * Math.sqrt(b.n) : 0.1;
    b.a = s;
    s += b.w;
  }
  const at = (y) => {
      const b = B[clamp(Math.floor((y - 850) / 10), 0, B.length - 1)],
        span = Math.min(10, NOW + 1 - b.y);
      return clamp((b.a + b.w * clamp((y - b.y) / span)) / s);
    },
    year = (p) => {
      const v = p * s;
      let b = B[0];
      for (const q of B) if (q.a <= v + 1e-9) b = q;
      const span = Math.min(10, NOW + 1 - b.y);
      return Math.min(NOW, b.y + ((v - b.a) / b.w) * span);
    };
  return { B, total: s, at, year };
}

// ================= the screen =================
let live = null,
  last = null,
  DOTS = null;
export const closeWorld = () => {
  live?.stop();
  live = null;
};
export const pickWorld = (i) => live?.pick(i);
export const worldState = () => live;
export async function openWorld(H, globe, yr) {
  const [Y, sub] = await load(),
    W = H.W,
    S = sea(globe.ids),
    ord = (i) => W.order.indexOf(i) + 1,
    idAt = (la, lo) =>
      globe.ids.d[
        clamp(Math.floor(((90 - la) / 180) * globe.ids.h), 0, globe.ids.h - 1) * globe.ids.w +
          clamp(Math.floor(((lo + 180) / 360) * globe.ids.w), 0, globe.ids.w - 1)
      ];
  const E = Y.filter((r) => W.c[r[1]]).map(([y, i, n, t, k, g, f], j) => {
      let at = g;
      if (!at) {
        const c = W.c[i],
          r = rng(hash(i + t + y));
        let z = Math.min(5.5, ((c.km || 300) / 111) * 0.3);
        at = [c.lat, c.lon];
        for (let q = 0; q < 5; q++, z *= 0.6) {
          const a = r() * TAU,
            m = Math.sqrt(r()) * z,
            la = c.lat + Math.sin(a) * m,
            lo = c.lon + (Math.cos(a) * m) / Math.cos(c.lat * D2R);
          if (idAt(la, lo) === ord(i)) {
            at = [la, lo];
            break;
          }
        }
      }
      return { y, i, n, t, k, at, f, j };
    }),
    C = clockwork(E);
  for (const e of E) {
    const h = (hash(e.i + e.t) % 100) / 100;
    e.p = Math.min(1, C.at(e.y + h * 0.96));
  }
  E.sort((a, b) => a.p - b.p);
  const here = (i) => W.c[i] || (W.extra[i] && { lat: W.extra[i][1], lon: W.extra[i][0] }),
    J = [],
    had = {};
  for (const [y, a, b, by] of [
    ...W.order
      .filter((i) => W.c[i].intro?.frm && W.c[i].intro.sort)
      .map((i) => [W.c[i].intro.sort, W.c[i].intro.frm, i, W.c[i].intro.by]),
    ...E.filter((e) => e.f && e.k !== 'science').map((e) => [e.y, e.f, e.i]),
  ].sort((p, q) => p[0] - q[0])) {
    if (a === b || !here(a) || had[a + b] > y - 60) continue;
    had[a + b] = y;
    J.push({ y, a, b, by, p: C.at(y) });
  }
  const bands = AGES.map((a, j) => {
      const p0 = j ? C.at(a[0]) : 0,
        p1 = AGES[j + 1] ? C.at(AGES[j + 1][0]) : 1;
      return `<i class="ag" style="left:${(p0 * 100).toFixed(2)}%;width:${((p1 - p0) * 100).toFixed(2)}%" data-a="${j}"><span>${a[1]}</span></i>`;
    }).join(''),
    top = Math.max(...C.B.map((b) => b.n / b.w)),
    bars = C.B.map((b) => {
      const h = b.n ? Math.max(2, (b.n / b.w / top) * 34) : 0;
      return h
        ? `<rect x="${((b.a / C.total) * 1000 + 0.6).toFixed(2)}" y="${(34 - h).toFixed(1)}" width="${Math.max(1, (b.w / C.total) * 1000 - 1.2).toFixed(2)}" height="${h.toFixed(1)}"/>`
        : '';
    }).join(''),
    hist = `<svg viewBox="0 0 1000 34" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`,
    small = () => innerWidth <= 860 || innerWidth < innerHeight;
  H.show(
    'wtime',
    `${H.bar(H.back('World', '/world'))}<div class="wms" id="wms"></div><section class="thead fade"><div class="tplate wooden"><small>Coffee through time</small><h1>The world</h1></div></section>
  <section class="tcard wcard sheet fade"><div class="tdrum"><div id="drum" aria-hidden="true">${N(4, () => `<i style="--n:0">${DIG}</i>`).join('')}</div><div class="tmeta"><b id="tage"></b><small id="tyt"></small></div></div><div class="wbar" aria-hidden="true"><i id="wn"></i></div><div class="tbody" id="wb"></div></section>
  <nav class="tline wline wooden fade" aria-label="Timeline of the world"><button class="round tplay" data-w="play" aria-label="Play" aria-pressed="false"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="pl1" d="M7 4l13 8-13 8z"/><path class="pl2" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button><div class="track">${bands}<div class="hist">${hist}<div class="lit" id="wlit">${hist}</div></div>${[1400, 1500, 1600, 1700, 1800, 1900, 2000].map((y) => `<em class="tk" style="left:${(C.at(y) * 100).toFixed(2)}%">${y}</em>`).join('')}<input type="range" id="wr" min="0" max="1000" step="1" value="0" aria-label="Year"><span class="rider wr" id="wrd" aria-hidden="true"></span><span class="wtip" id="wtip" hidden></span></div><button class="round spd" data-w="speed" aria-label="Playing speed"><b id="wsp">1×</b></button></nav>`,
  );
  const ui = $('#ui') || document.body,
    box = $('#wms'),
    body = $('#wb');
  // ---- the map moves into the space the words leave free
  const free = () => {
    const w = innerWidth,
      h = innerHeight,
      b = $('.bar')?.offsetHeight || 60,
      c = $('.wcard')?.getBoundingClientRect(),
      l = $('.wline')?.getBoundingClientRect();
    return !c || !l
      ? { x: 0, y: b, w, h: h - b }
      : small()
        ? { x: 0, y: b, w, h: c.top - b }
        : { x: 0, y: b, w: c.left, h: l.top - b - 4 };
  };
  let F,
    upp = 0.003;
  const fit = (d) => {
    F = free();
    const mw = EDGE.x * 2 + 0.3,
      mh = EDGE.top - EDGE.bot + 0.34,
      sc = small() ? F.h / mh : Math.min(F.h / mh, F.w / mw),
      depth = innerHeight / (0.536 * sc),
      dist = globe.wm ? (small() ? 9.4 : 10.4) : (depth * 9) / (globe.fit() * 1.02);
    globe.far = Math.max(9, dist * 1.02);
    globe.off = (innerWidth / 2 - F.x - F.w / 2) / innerWidth;
    globe.offY = (innerHeight / 2 - F.y - F.h / 2) / innerHeight;
    const c = cam || { la: 14, lo: small() ? 44 : 10 };
    globe.lookAt(globe.wm ? clamp(c.la, -30, 40) : c.la, small() || globe.wm ? c.lo : 10, d, dist);
  };
  let cam = null;
  // ---- things on the map
  const G = new THREE.Group(),
    wm = !!globe.wm;
  globe.scene.add(G);
  const lines = new THREE.Group();
  (wm ? globe.ball : globe.flat).add(lines);
  const plane = new THREE.PlaneGeometry(1, 1),
    X = new THREE.Vector3(),
    Yv = new THREE.Vector3(),
    M = new THREE.Matrix4();
  const mat = (t, o = 1) =>
    new THREE.MeshBasicMaterial({
      map: t,
      transparent: true,
      opacity: o,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
    });
  const place = (m, la, lo, alt, px, ratio, rot = 0, flip = 1, dx = 0, dy = 0) => {
    const p = globe.spot(la, lo, alt),
      n = globe.up(la, lo);
    Yv.copy(globe.spot(la + 0.4, lo, alt))
      .sub(p)
      .normalize();
    X.crossVectors(Yv, n).normalize();
    m.visible = !wm || n.dot(globe.camera.position.clone().sub(p).normalize()) > 0.12;
    p.addScaledVector(X, dx * upp).addScaledVector(Yv, dy * upp);
    M.makeBasis(X, Yv, n);
    m.position.copy(p);
    m.quaternion.setFromRotationMatrix(M);
    m.rotateZ(rot);
    m.scale.set(px * upp * flip, px * ratio * upp, 1);
  };
  const ringT = svgTexture(
      '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="none" stroke="#a5281f" stroke-width="4"/></svg>',
      128,
      128,
    ),
    tokenT = svgTexture(`<svg viewBox="0 0 64 64">${P.token()[2]}</svg>`, 64, 64),
    dotT = svgTexture(
      '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#8c2a18"/><circle cx="16" cy="16" r="12" fill="none" stroke="#fff0cf" stroke-width="3"/></svg>',
      64,
      64,
    );
  for (const t of [ringT, tokenT, dotT]) t.colorSpace = THREE.SRGBColorSpace;
  const pool = (n, t, r) =>
      N(n, () => {
        const m = new THREE.Mesh(plane, mat(t));
        m.visible = false;
        m.renderOrder = r;
        m.frustumCulled = false;
        G.add(m);
        return { m, u: 9 };
      }),
    rings = pool(26, ringT, 7),
    beans = pool(30, tokenT, 9);
  let ri = 0,
    bi = 0;
  const ping = (at, d = 0, s = 1) => {
      const r = rings[ri++ % rings.length];
      Object.assign(r, { u: -d, at, s });
    },
    burst = (at) => {
      ping(at, 0, 1.7);
      ping(at, 0.18, 1.2);
      if (!calm)
        for (let i = 0; i < 9; i++)
          Object.assign(beans[bi++ % beans.length], { u: 0, at, a: (i / 9) * TAU + 0.3, v: 0.8 + (i % 3) * 0.22 });
    };
  if (!DOTS || DOTS.n !== E.length)
    DOTS = Object.assign(
      globe.lay(
        null,
        dotT,
        E.map((e) => e.at),
        0.044,
        { op: 0.85 },
      ),
      { n: E.length },
    );
  DOTS.visible = true;
  // ---- one line for every known journey, drawn as it is made
  const VS =
      'varying vec2 vU;varying float vX;void main(){vU=uv;vX=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    FS = `uniform float k,n,o,t;uniform vec3 c;varying vec2 vU;varying float vX;void main(){if(${wm ? '' : `abs(vX)>${EDGE.x.toFixed(4)}||`}vU.x>k||fract(vU.x*n-t)>.60)discard;gl_FragColor=vec4(c,o);}`;
  const lay = (q) => {
    q.c ||= course(S, here(q.a), here(q.b), q.y, q.a, q.b);
    if (q.m) return q;
    const n = clamp(Math.round(q.c.len * 3), 40, 260),
      V = N(n + 1, (i) => {
        const k = i / n,
          [la, lo] = q.c.raw(k),
          h = q.c.legs[0][0] === 'plane' ? Math.sin(k * Math.PI) * 0.12 : 0;
        return wm
          ? new THREE.Vector3(
              Math.cos(la * D2R) * Math.cos(lo * D2R),
              Math.sin(la * D2R),
              -Math.cos(la * D2R) * Math.sin(lo * D2R),
            ).multiplyScalar(2 * (1.012 + h))
          : new THREE.Vector3(fx(lo), fy(la), 0.017 + h * 0.3);
      }),
      w = clamp(1.35 * upp0, 0.003, 0.011);
    q.m = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V, false, 'centripetal'), n, w, 5),
      new THREE.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        depthWrite: false,
        uniforms: {
          k: { value: 0 },
          n: { value: Math.max(3, q.c.len / 2.1) },
          o: { value: 0.9 },
          t: { value: 0 },
          c: { value: new THREE.Color('#8f2f1a').convertLinearToSRGB() },
        },
      }),
    );
    if (q.c.over && !wm) {
      const z = new THREE.Mesh(q.m.geometry.clone().translate(q.c.over * EDGE.x * 2, 0, 0), q.m.material);
      z.renderOrder = 4;
      q.m.add(z);
    }
    q.m.renderOrder = 4; // over the edge of the sheet and in again on the other side
    q.m.visible = false;
    lines.add(q.m);
    return q;
  };
  const cars = [];
  const send = (q) => {
      lay(q);
      q.m.visible = true;
      q.m.material.uniforms.k.value = 0;
      const c = cols(q.b)[0],
        o = {
          q,
          u: 0,
          d: clamp(1.5 + q.c.len / 46, 1.7, 5),
          s: 0,
          m: new THREE.Mesh(plane, mat(null)),
          h: new THREE.Mesh(plane, mat(null, 0.28)),
          c,
        };
      o.m.renderOrder = 11;
      o.h.renderOrder = 10;
      for (const m of [o.m, o.h]) {
        m.frustumCulled = false;
        m.visible = false;
        G.add(m);
      }
      cars.push(o);
    },
    drop = (o) => {
      for (const m of [o.m, o.h]) {
        G.remove(m);
        m.material.dispose();
      }
      cars.splice(cars.indexOf(o), 1);
    };
  // ---- state
  let p = 0,
    cur = 0,
    jc = 0,
    playing = false,
    speed = 1,
    fresh = 0,
    gap = 9,
    popGap = 9,
    cand = null,
    held = -99,
    focus = null,
    upp0 = 0.003,
    feats = [],
    marks = [],
    tally = {},
    yearNow = 0,
    ended = false,
    over0 = false;
  globe.tally = tally;
  globe.pulse = {};
  const recent = () => feats.slice(0, 5).map((e) => e.i),
    score = (e) =>
      (e.f ? 5 : 0) +
      ({ legend: 4, machine: 2, cafe: 1.4, blight: 2, free: 2, fest: 1.6, storm: 1.4, arrive: 2.4, rail: 2, ban: 2 }[
        e.k
      ] || 0) +
      (hash(e.t) % 100) / 50 -
      (recent().includes(e.i) ? 4 : 0) -
      (feats[0]?.k === e.k ? 1.6 : 0) -
      (feats[1]?.k === e.k ? 0.8 : 0);
  const go = (e) => `/${e.i}/time/p${e.n}`,
    journey = (e) => J.find((q) => q.b === e.i && Math.abs(q.y - e.y) < 3);
  const line = (e) => {
    const q = journey(e);
    return q && e.k !== 'book' ? `From ${H.name(q.a)}${q.by ? `, by ${q.by}` : ''}` : '';
  };
  const row = (e) =>
    `<button class="wrw" data-go="${go(e)}"><span class="wi">${icon(e)}</span><b>${e.y}</b><span><strong>${esc(H.name(e.i))}</strong>${esc(e.t)}</span></button>`;
  const words = () => {
    if (focus) return country();
    const e = feats[0];
    if (!e) {
      body.innerHTML = `<h2>Watch coffee travel the world</h2><p>${E.length.toLocaleString('en')} recorded moments, from a goatherd's legend to this year. Press play, or drag along the years.</p>`;
      return;
    }
    const fr = line(e);
    body.innerHTML = `<button class="wf" data-go="${go(e)}" aria-label="${esc(`${e.y}, ${H.name(e.i)}: ${e.t}. Open this page`)}">${vignette(e, W, sub)}<span class="wt"><small>${e.y}, ${esc(H.name(e.i))}</small><b>${esc(e.t)}</b>${fr ? `<i>${esc(fr)}</i>` : ''}<u>Open this page of the pop-up book</u></span></button><div class="wl">${feats.slice(1, 7).map(row).join('')}</div><p class="tnote">Routes show a likely way by sea or land, not a ship's log. Dots without a named place are set near the middle of the country.</p>`;
  };
  const country = () => {
    const L = E.filter((e) => e.i === focus).sort((a, b) => a.y - b.y);
    body.innerHTML = `<div class="wc"><h2>${esc(H.name(focus))}</h2><button class="x" data-w="unfocus" aria-label="Back to the world">${H.ico('x')}</button></div><div class="trow"><button class="btn go" data-go="/${focus}/time">${H.ico('time') || ''}<span>Open its pop-up book</span></button></div><div class="wl all">${L.map((e) => `<button class="wrw ${e.y > yearNow ? 'later' : ''}" data-go="${go(e)}"><span class="wi">${icon(e)}</span><b>${e.y}</b><span><strong>${esc(e.t)}</strong></span></button>`).join('')}</div>`;
    body.scrollTop = 0;
  };
  const feature = (e) => {
    feats = [e, ...feats.filter((q) => q !== e)].slice(0, 8);
    if (!focus) words();
    if ((small() || wm) && app.t - held > 5) {
      cam = { la: e.at[0], lo: e.at[1] };
      globe.lookAt(wm ? clamp(e.at[0], -40, 50) : e.at[0], e.at[1], calm ? 0.01 : 1.25);
    }
  };
  const pop = (e, force) => {
    const s = globe.screenAt(...e.at);
    const nm0 = NAMES[e.i] || H.name(e.i),
      hw = Math.max(30, nm0.length * 3.9 + 10);
    if (!s.front || s.x < F.x + hw + 4 || s.x > F.x + F.w - hw - 4 || s.y < F.y + 62 || s.y > F.y + F.h - 14)
      return false;
    const nm = $('.thead')?.getBoundingClientRect();
    if (nm && s.x < nm.right + 40 && s.y < nm.bottom + 74) return false;
    for (const m of marks)
      if (Math.abs(m.x - s.x) < Math.max(56, hw + m.w + 4) && Math.abs(m.y - s.y) < 84) return false;
    if (marks.length >= (small() ? 5 : 11) && !force) return false;
    const b = document.createElement('button');
    b.className = 'wm';
    b.dataset.go = go(e);
    b.title = e.t;
    b.setAttribute('aria-label', `${e.y}, ${H.name(e.i)}: ${e.t}`);
    b.innerHTML = `<span class="wi">${icon(e)}</span><b>${esc(nm0)}</b>`;
    box.append(b);
    marks.push({ b, w: hw, at: e.at, u: 0, x: s.x, y: s.y, d: 3.4 });
    return true;
  };
  const wipe = () => {
    for (const m of marks) m.b.remove();
    marks = [];
    for (const c of [...cars]) drop(c);
    for (const r of [...rings, ...beans]) {
      r.u = 9;
      r.m.visible = false;
    }
  };
  const head = () => {
    const y = Math.floor(C.year(p)),
      A = age(y);
    if (y !== yearNow || !$('#tage').textContent) {
      yearNow = y;
      roll(y);
      $('#tage').textContent = AGE_NAME[A[1]];
      $$('.wline .ag').forEach((e) => e.classList.toggle('on', AGES[+e.dataset.a] === A));
      const R = $('#wrd'),
        k = y < 1520 ? 'dhow' : y < 1850 ? 'galleon' : y < 1920 ? 'steamer' : y < 1966 ? 'freighter' : 'plane';
      if (R.dataset.k !== k) {
        R.dataset.k = k;
        const q = CARRY[k][1]('#a5382b');
        R.innerHTML = `<svg viewBox="0 0 ${q[0]} ${q[1]}" height="${k === 'plane' ? 30 : 34}" width="${Math.round((q[0] / q[1]) * (k === 'plane' ? 30 : 34))}">${q[2]}</svg>`;
      }
      $('#wr').setAttribute('aria-valuetext', String(y));
    }
    const n = Object.keys(tally).length;
    if (head.n !== n) {
      head.n = n;
      $('#tyt').textContent = `Coffee on record in ${n} of ${W.order.length} countries`;
      $('#wn').style.width = (n / W.order.length) * 100 + '%';
    }
    const pc = p * 100;
    $('#wrd').style.left = pc + '%';
    $('#wlit').style.clipPath = `inset(0 ${(100 - pc).toFixed(2)}% 0 0)`;
    $('#wr').value = Math.round(p * 1000);
  };
  const fire = (e) => {
    tally[e.i] = (tally[e.i] || 0) + 1;
    globe.pulse[e.i] = 1;
    fresh = 1;
    ping(e.at);
    if (popGap > 0.26 / speed && pop(e)) popGap = 0;
    if (!cand || score(e) > score(cand)) cand = e;
  };
  const setPlay = (on) => {
    playing = on;
    if (on && p >= 0.9999) {
      ended = false;
      seek(0);
    }
    $('#drum')?.classList.toggle('fast', on);
    const b = $('[data-w=play]');
    if (b) {
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', on ? 'Pause' : 'Play');
    }
    if (!on) stay();
  };
  const stay = () => {
    last = p;
    history.replaceState(null, '', `#/world/time/${Math.floor(C.year(p))}`);
  };
  const seek = (v) => {
    p = clamp(v);
    cand = null;
    wipe();
    cur = 0;
    for (const k in tally) delete tally[k];
    while (cur < E.length && E[cur].p <= p + 1e-6) {
      tally[E[cur].i] = (tally[E[cur].i] || 0) + 1;
      cur++;
    }
    jc = 0;
    for (const q of J) {
      const on = q.p <= p + 1e-6;
      if (on) jc++;
      if (q.m) {
        q.m.visible = on;
        q.m.material.uniforms.k.value = 1;
      }
    }
    DOTS.count = cur;
    globe.recolor();
    feats = [];
    for (let i = cur - 1; i >= 0 && feats.length < 7; i--) if (!feats.some((f) => f.i === E[i].i)) feats.push(E[i]);
    head();
    words();
    let n = 0;
    for (const e of feats) if (pop(e) && ++n > 5) break;
    gap = popGap = 0;
  };
  const todo = J.slice();
  let idle = 0;
  const update = (dt, t) => {
    if (!$('#wb')) return;
    if (pointer.down && pointer.over !== false) held = app.t;
    upp = (0.536 * (wm ? globe.dist * (innerWidth < innerHeight ? 1.42 : 1) - 2 : globe.depth)) / innerHeight;
    if (idle++ < 2) upp0 = upp;
    if (idle > 40 && todo.length) {
      const q = todo.shift();
      upp0 = upp;
      if (!q.m) {
        lay(q);
        if (q.p <= p && !cars.some((c) => c.q === q)) {
          q.m.visible = true;
          q.m.material.uniforms.k.value = 1;
        }
      }
    }
    if (playing) {
      p = Math.min(1, p + (dt * speed) / C.total);
      while (jc < J.length && J[jc].p <= p) send(J[jc++]);
      while (cur < E.length && E[cur].p <= p) fire(E[cur++]);
      DOTS.count = cur;
      gap += dt;
      popGap += dt;
      if (cand && gap > (small() ? 2.3 : 1.9) / Math.sqrt(speed)) {
        feature(cand);
        cand = null;
        gap = 0;
      }
      head();
      if (p >= 1 && !ended) {
        ended = true;
        setPlay(false);
        if (cand) feature(cand);
        finale();
      }
    }
    if (fresh && (fresh += dt) > 1.16) {
      fresh = 0;
      globe.recolor();
    }
    for (const i in globe.pulse) if ((globe.pulse[i] -= dt / 0.85) <= 0) delete globe.pulse[i];
    const run = playing ? Math.sqrt(speed) : 1;
    for (const q of J)
      if (q.m?.visible) {
        const a = q.m.material.uniforms;
        a.t.value = calm ? 0 : (t * 0.55) % 1;
        a.o.value = lerp(a.o.value, cars.some((c) => c.q === q) ? 0.95 : yearNow - q.y > 90 ? 0.36 : 0.68, 0.06);
      }
    for (const c of [...cars]) {
      c.u += dt * run;
      const k = clamp(c.u / c.d),
        e = ease.io(k),
        [la, lo] = c.q.c.f(e),
        [l2, o2] = c.q.c.f(Math.min(1, e + 0.02)),
        [l1, o1] = c.q.c.f(Math.max(0, e - 0.02)),
        kind = c.q.c.at(e),
        air = kind === 'plane',
        x = tex(kind, c.c),
        dx = o2 - o1,
        big = Math.min(1, k * 9, (1 - k) * 9) * (small() ? 0.86 : 1),
        px = CARRY[kind][0] * big * 1.12;
      if (Math.abs(dx) > 0.05) c.face = dx < 0 ? -1 : 1;
      const f = c.face || 1;
      if (c.kind !== kind) {
        c.kind = kind;
        c.m.material.map = x.t;
        c.h.material.map = tex(kind, c.c, '#2a170b').t;
        c.m.material.needsUpdate = c.h.material.needsUpdate = true;
      }
      const alt = air ? Math.sin(e * Math.PI) * 0.06 : 0,
        bob = calm
          ? 0
          : air
            ? clamp(Math.atan2(l2 - l1, Math.abs(dx) || 0.01) * 0.6, -0.5, 0.5) * f
            : Math.sin(t * 3.1 + c.q.y) * (kind === 'camel' || kind === 'mule' ? 0.05 : 0.075);
      place(c.h, la, lo, 0.004, px, x.r, bob, f, 5 + alt * 160, -5 - alt * 200);
      place(
        c.m,
        la,
        lo,
        0.02 + alt,
        px,
        x.r,
        bob,
        f,
        0,
        px * x.r * 0.22 +
          (calm ? 0 : Math.abs(Math.sin(t * 5 + c.q.y)) * (kind === 'camel' || kind === 'mule' ? 2 : 0)),
      );
      c.q.m.material.uniforms.k.value = e;
      if (k >= 1) {
        const b = W.c[c.q.b];
        burst(c.q.c.f(1));
        globe.pulse[c.q.b] = 1.25;
        ping([b.lat, b.lon], 0.1, 1.5);
        drop(c);
        if (playing) sfx.tap?.();
      }
    }
    for (const r of rings) {
      if (r.u >= 1.15) {
        r.m.visible = false;
        continue;
      }
      r.u += dt;
      if (r.u < 0) continue;
      const k = clamp(r.u / 1.15);
      place(r.m, ...r.at, 0.008, lerp(9, 58 * r.s, ease.out(k)), 1);
      r.m.material.opacity = (1 - k) * 0.95;
      if (calm) r.m.visible = false;
    }
    for (const b of beans) {
      if (b.u >= 0.9) {
        b.m.visible = false;
        continue;
      }
      b.u += dt;
      const k = clamp(b.u / 0.9),
        d = 52 * b.v * ease.out(k);
      place(
        b.m,
        ...b.at,
        0.02,
        12 * (1 - k * k),
        1,
        b.a + k * 5,
        1,
        Math.cos(b.a) * d,
        Math.sin(b.a) * d + Math.sin(k * Math.PI) * 16,
      );
    }
    for (const m of [...marks]) {
      if (playing) m.u += dt * run;
      const s = globe.screenAt(...m.at);
      m.x = s.x;
      m.y = s.y;
      const out = !s.front || s.x < F.x + 8 || s.x > F.x + F.w - 8 || s.y < F.y + 40 || s.y > F.y + F.h + 6;
      m.b.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`;
      m.b.classList.toggle('off', out);
      if (m.u > m.d && !m.bye) {
        m.bye = 1;
        m.b.classList.add('bye');
        setTimeout(() => m.b.remove(), 320);
        marks.splice(marks.indexOf(m), 1);
      }
    }
  };
  const finale = () => {
    last = null;
    if (!store.time) store.time = {};
    const first = !store.time.world;
    if (first) {
      store.time.world = 1;
      store.xp += 30;
      save();
    }
    sfx.good();
    H.toast(
      first
        ? 'Twelve centuries of coffee, all the way to today. 30 points.'
        : 'Twelve centuries of coffee, all the way to today.',
      4,
    );
  };
  const pick = (i) => {
    if (!i || !W.c[i]) {
      if (focus) {
        focus = null;
        globe.sel = null;
        words();
      }
      return;
    }
    setPlay(false);
    focus = i;
    globe.sel = i;
    globe.pulse[i] = 1;
    sfx.tap();
    words();
  };
  const jump = (v) => {
    const now = Math.floor(C.year(p));
    setPlay(false);
    const e = v > 0 ? E.find((q) => q.y > now) : [...E].reverse().find((q) => q.y < now);
    seek(e ? C.at(e.y + 0.97) : v > 0 ? 1 : 0);
    stay();
    sfx.tap();
  };
  const act = {
    play: () => {
      focus = null;
      globe.sel = null;
      setPlay(!playing);
      if (playing && !feats.length) words();
      sfx.tap();
    },
    speed: () => {
      speed = { 1: 2, 2: 4, 4: 1 }[speed];
      $('#wsp').textContent = speed + '×';
      sfx.tap();
    },
    unfocus: () => {
      focus = null;
      globe.sel = null;
      words();
    },
  };
  const click = (e) => {
      const b = e.target.closest('[data-w]');
      if (b) act[b.dataset.w]?.();
    },
    keys = (e) => {
      if (document.body.dataset.screen !== 'wtime' || $('#over')?.firstChild || e.metaKey || e.ctrlKey || e.altKey)
        return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        jump(e.key === 'ArrowRight' ? 1 : -1);
      } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        act.play();
      } else if (e.key === 'Escape' && focus) act.unfocus();
    },
    resize = () => {
      clearTimeout(resize.t);
      resize.t = setTimeout(() => {
        if ($('#wb')) {
          fit(0.4);
          wipe();
          setTimeout(() => $('#wb') && !playing && seek(p), 460);
        }
      }, 160);
    };
  ui.addEventListener('click', click);
  addEventListener('keydown', keys);
  addEventListener('resize', resize);
  const R = $('#wr'),
    tp = $('#wtip');
  R.oninput = () => {
    if (playing) setPlay(false);
    focus = null;
    globe.sel = null;
    seek(+R.value / 1000);
  };
  R.onchange = stay;
  R.onpointermove = (e) => {
    if (e.pointerType === 'touch') return;
    const b = R.getBoundingClientRect(),
      v = clamp((e.clientX - b.left) / b.width) * C.total;
    let q = C.B[0];
    for (const z of C.B) if (z.a <= v) q = z;
    tp.hidden = false;
    tp.style.left = ((q.a + q.w / 2) / C.total) * 100 + '%';
    tp.textContent = `${q.y}s: ${q.n} ${q.n === 1 ? 'event' : 'events'}`;
  };
  R.onpointerleave = () => {
    tp.hidden = true;
  };
  live = {
    pick,
    update,
    get p() {
      return p;
    },
    get year() {
      return yearNow;
    },
    get cars() {
      return cars.length;
    },
    get marks() {
      return marks.length;
    },
    get dots() {
      return DOTS.count;
    },
    E,
    J,
    C,
    course: (q) => lay(q).c,
    seek,
    setPlay,
    act,
    todo: () => todo.length,
    stop() {
      ui.removeEventListener('click', click);
      removeEventListener('keydown', keys);
      removeEventListener('resize', resize);
      wipe();
      globe.extra = null;
      globe.tally = null;
      globe.pulse = null;
      globe.far = 0;
      globe.year = null;
      globe.sel = null;
      DOTS.visible = false;
      G.traverse((o) => {
        if (o.isMesh) o.material.dispose();
      });
      globe.scene.remove(G);
      lines.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      lines.removeFromParent();
      for (const q of J) q.m = null;
      for (const t of [ringT, tokenT]) t.dispose();
      plane.dispose();
      last = p;
    },
  };
  globe.year = 850;
  globe.extra = update;
  fit(calm ? 0.01 : 1.3);
  const want = +yr || 0;
  const start = want ? C.at(want + 0.97) : last !== null && last < 0.999 ? last : 0;
  seek(start);
  if (!want && start === 0) {
    setTimeout(() => live && $('#wb') && p === 0 && setPlay(true), calm ? 400 : 1500);
  } else setTimeout(() => live && $('#wb') && !playing && seek(p), calm ? 100 : 1350);
  return live;
}
