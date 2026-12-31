// Engraver's kit: walls, domes, spires, colonnades, peaks, trees and boats, inked and tinted like
// plates in an old atlas.
// Everything is drawn with y pointing UP from the ground line (see plate()), so a recipe reads like
// the building: centre, base, width, height, colour.
export const INK = '#3a2415';
export const C = {
  lime: '#ecdcb6',
  stone: '#dfcaa0',
  sand: '#e0c081',
  marble: '#f3ead6',
  granite: '#c5b8a2',
  grey: '#b3aca0',
  dark: '#8b8378',
  slate: '#75808a',
  brick: '#b8674a',
  red: '#a9402f',
  rose: '#d99a8b',
  pink: '#e8c0ae',
  yellow: '#e3b95c',
  ochre: '#cf9a4c',
  gold: '#dba53d',
  bronze: '#8a6a3e',
  verd: '#7fa793',
  green: '#5f9a78',
  glass: '#a5c3c8',
  glass2: '#7fa3ad',
  night: '#46606a',
  roof: '#b9593b',
  tile: '#c9764b',
  wood: '#9a6a40',
  bark: '#6f4a2c',
  thatch: '#c49a5a',
  leaf: '#6f9a58',
  leaf2: '#4f7d4c',
  leaf3: '#3d6547',
  water: '#8db8ba',
  water2: '#6fa1a8',
  deep: '#4f8794',
  snow: '#fbf7ec',
  white: '#f8f2e2',
  cream: '#f3e3bf',
  rock: '#a89a88',
  rock2: '#8d8073',
  earth: '#c08a5a',
  blue: '#4f7fa8',
  black: '#3b322c',
};
const q = (v) => Math.round(v * 10) / 10,
  N = (n, f) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => f(i)).join('');
let seed = 1;
export const rnd = (s) => {
  if (s != null) seed = (s * 2654435761) >>> 0 || 1;
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 4294967296;
};

export const P = (d, f = 'none', w = 1.7, x = '') =>
  `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
export const F = (d, f = INK, o = 1) => `<path d="${d}" fill="${f}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
export const L = (d, w = 1, o = 0.55, c = INK) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
export const O = (x, y, r, f, w = 1.6, ry = r) =>
  `<ellipse cx="${q(x)}" cy="${q(y)}" rx="${q(r)}" ry="${q(ry)}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
export const both = (x, f, c = 240) => f(c - x, -1) + f(c + x, 1); // a mirrored pair
export const at = (x, y, k, s, r = 0) =>
  `<g transform="translate(${q(x)} ${q(y)}) scale(${k})${r ? ` rotate(${r})` : ''}">${s}</g>`;
export const far = (s, o = 0.5) => `<g opacity="${o}">${s}</g>`; // seen through haze

// shade on the right side of a wall, with engraving lines
const shade = (x0, x1, b, t, o = 0.13) =>
  F(`M${q(x0)} ${q(b)}H${q(x1)}V${q(t)}H${q(x0)}Z`, INK, o) +
  L(
    N((t - b) / 4.6, (i) => `M${q(x0 + (i % 3) * (x1 - x0) * 0.13)} ${q(b + 2.4 + i * 4.6)}H${q(x1 - 1)}`),
    0.7,
    0.3,
  );
export const B = (cx, b, w, h, c = C.stone, o = {}) => {
  const x = cx - w / 2,
    k = o.k ?? 0.3;
  return (
    P(`M${q(x)} ${q(b)}h${q(w)}v${q(h)}h${q(-w)}z`, c, o.w ?? 1.7) +
    (k ? shade(x + w * (1 - k), x + w, b, b + h) : '') +
    (o.t ? P(`M${q(x - o.t)} ${q(b + h)}h${q(w + o.t * 2)}v${q(o.th || 4)}h${q(-w - o.t * 2)}z`, o.tc || c, 1.4) : '') +
    (o.f ? P(`M${q(x - 2)} ${q(b)}h${q(w + 4)}v${q(o.f)}h${q(-w - 4)}z`, o.fc || c, 1.3) : '')
  );
};
// openings, all in one path: r square, a round arch, g pointed, h horseshoe, o round, s slit
const hole = (x, y, w, h, k) =>
  k === 'o'
    ? `M${q(x)} ${q(y + h / 2)}a${q(w / 2)} ${q(w / 2)} 0 1 0 ${q(w)} 0a${q(w / 2)} ${q(w / 2)} 0 1 0 ${q(-w)} 0z`
    : k === 'a'
      ? `M${q(x)} ${q(y)}h${q(w)}v${q(h - w / 2)}q0 ${q(w / 2)} ${q(-w / 2)} ${q(w / 2)}q${q(-w / 2)} 0 ${q(-w / 2)} ${q(-w / 2)}z`
      : k === 'g'
        ? `M${q(x)} ${q(y)}h${q(w)}v${q(h * 0.6)}q${q(-w * 0.1)} ${q(h * 0.28)} ${q(-w / 2)} ${q(h * 0.4)}q${q(-w * 0.4)} ${q(-h * 0.12)} ${q(-w / 2)} ${q(-h * 0.4)}z`
        : k === 'h'
          ? `M${q(x + w * 0.12)} ${q(y)}h${q(w * 0.76)}v${q(h * 0.5)}c${q(w * 0.3)} ${q(h * 0.2)} ${q(w * 0.02)} ${q(h * 0.5)} ${q(-w * 0.38)} ${q(h * 0.5)}c${q(-w * 0.4)} 0 ${q(-w * 0.68)} ${q(-h * 0.3)} ${q(-w * 0.38)} ${q(-h * 0.5)}z`
          : `M${q(x)} ${q(y)}h${q(w)}v${q(h)}h${q(-w)}z`;
export const W = (cx, b, w, h, nx, ny, k = 'r', f = '#4a3325', o = {}) => {
  const cw = w / nx,
    ch = h / ny,
    s = k === 's' ? 0.2 : o.s || 0.46,
    t = o.h || 0.6;
  let d = '';
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++)
      d += hole(cx - w / 2 + (i + 0.5 - s / 2) * cw, b + (j + (1 - t) / 2) * ch, cw * s, ch * t, k);
  return o.line ? P(d, f, o.line) : F(d, f, o.o ?? 0.88);
};
export const A = (cx, b, w, h, k = 'a', f = '#4a3325', w2 = 1.5) => P(hole(cx - w / 2, b, w, h, k), f, w2);
export const bands = (cx, b, w, h, n, c = C.night, o = 0.8) =>
  F(
    N(n, (i) => `M${q(cx - w / 2)} ${q(b + ((i + 0.3) * h) / n)}h${q(w)}v${q((h / n) * 0.42)}h${q(-w)}z`),
    c,
    o,
  );
export const rows = (cx, b, w, h, n, o = 0.4) =>
  L(
    N(n, (i) => `M${q(cx - w / 2)} ${q(b + ((i + 1) * h) / (n + 1))}h${q(w)}`),
    0.9,
    o,
  );
export const posts = (cx, b, w, h, n, o = 0.45, s = 1) =>
  L(
    N(n, (i) => `M${q(cx - w / 2 + ((i + 0.5) * w) / n)} ${q(b)}v${q(h)}`),
    s,
    o,
  );

const top = (x, y, k, c = C.gold) =>
  !k
    ? ''
    : k === 'x'
      ? L(`M${q(x)} ${q(y)}v13M${q(x - 4)} ${q(y + 8.5)}h8`, 1.9, 1)
      : k === 'c'
        ? L(`M${q(x)} ${q(y)}v7`, 1.7, 1) + P(`M${q(x - 4)} ${q(y + 13)}a4.6 4.6 0 1 1 8 0a5.2 5.2 0 0 0 -8 0z`, c, 1)
        : k === 'l'
          ? P(`M${q(x - 4)} ${q(y)}h8v7h-8z`, C.cream, 1.2) +
            P(`M${q(x - 5)} ${q(y + 7)}q5 8 10 0z`, c, 1.2) +
            L(`M${q(x)} ${q(y + 11)}v6`, 1.4, 1)
          : L(`M${q(x)} ${q(y)}v11`, 1.6, 1) + O(x, y + 3, 2.1, c, 1);
export const D = (cx, b, r, h, c = C.gold, k = 'h', f = 'b', ribs = 0) => {
  // domes: h half round, p pointed, b swelling, o onion, s shallow
  const S = {
    h: [
      [-1, 0.55],
      [-0.55, 1],
    ],
    s: [
      [-1, 0.5],
      [-0.6, 1],
    ],
    p: [
      [-1, 0.62],
      [-0.42, 0.9],
    ],
    b: [
      [-1.22, 0.42],
      [-0.78, 0.74],
    ],
  }[k];
  let d, e;
  const X = (v) => q(cx + v * r),
    Y = (v) => q(b + v * h);
  if (k === 'o') {
    const e1 = (s) =>
      `C${X(-1.3 * s)} ${Y(0.2)} ${X(-1.22 * s)} ${Y(0.56)} ${X(-0.48 * s)} ${Y(0.74)}C${X(-0.2 * s)} ${Y(0.82)} ${X(-0.06 * s)} ${Y(0.92)} ${X(0)} ${Y(1)}`;
    d = `M${X(-0.72)} ${Y(0)}${e1(1)}C${X(0.06)} ${Y(0.92)} ${X(0.2)} ${Y(0.82)} ${X(0.48)} ${Y(0.74)}C${X(1.22)} ${Y(0.56)} ${X(1.3)} ${Y(0.2)} ${X(0.72)} ${Y(0)}Z`;
    e = `M${X(0.72)} ${Y(0)}C${X(1.3)} ${Y(0.2)} ${X(1.22)} ${Y(0.56)} ${X(0.48)} ${Y(0.74)}C${X(0.9)} ${Y(0.5)} ${X(0.75)} ${Y(0.2)} ${X(0.34)} ${Y(0)}Z`;
  } else {
    const w = k === 'b' ? 0.86 : 1;
    d = `M${X(-w)} ${Y(0)}C${X(S[0][0])} ${Y(S[0][1])} ${X(S[1][0])} ${Y(S[1][1])} ${X(0)} ${Y(1)}C${X(-S[1][0])} ${Y(S[1][1])} ${X(-S[0][0])} ${Y(S[0][1])} ${X(w)} ${Y(0)}Z`;
    e = `M${X(w)} ${Y(0)}C${X(-S[0][0])} ${Y(S[0][1])} ${X(-S[1][0])} ${Y(S[1][1])} ${X(0)} ${Y(1)}C${X(0.42)} ${Y(0.8)} ${X(0.62)} ${Y(0.45)} ${X(0.42)} ${Y(0)}Z`;
  }
  const R = ribs
    ? L(
        N(ribs, (i) => {
          const t = ((i + 1) / (ribs + 1)) * 2 - 1;
          return `M${X(t * 0.96)} ${Y(0)}Q${X(t * (k === 'o' || k === 'b' ? 1.25 : 1.02))} ${Y(0.62)} ${X(0)} ${Y(1)}`;
        }),
        0.9,
        0.45,
      )
    : '';
  return (
    P(d, c) +
    F(e, INK, 0.15) +
    L(
      N(h / 5, (i) => {
        const t = (i + 1) / (h / 5 + 1),
          s = Math.sqrt(1 - t * t);
        return `M${X(0.5 * s)} ${Y(t)}Q${X(0.72 * s)} ${Y(t - 0.03)} ${X(0.92 * s)} ${Y(t)}`;
      }),
      0.7,
      0.3,
    ) +
    R +
    top(cx, b + h, f, c === C.gold ? C.gold : C.cream)
  );
};
export const V = (cx, b, w, h, c = C.slate, f = '') =>
  P(`M${q(cx - w / 2)} ${q(b)}L${q(cx)} ${q(b + h)}L${q(cx + w / 2)} ${q(b)}Z`, c) +
  F(`M${q(cx + w * 0.06)} ${q(b)}L${q(cx)} ${q(b + h)}L${q(cx + w / 2)} ${q(b)}Z`, INK, 0.17) +
  L(
    N(h / 6, (i) => {
      const t = (i * 6) / h;
      return `M${q(cx + w * 0.08 * (1 - t))} ${q(b + 2 + i * 6)}H${q(cx + (w / 2) * (1 - t) - 1)}`;
    }),
    0.7,
    0.3,
  ) +
  top(cx, b + h - 1, f);
export const gable = (cx, b, w, h, c = C.lime, o = {}) =>
  P(`M${q(cx - w / 2)} ${q(b)}H${q(cx + w / 2)}L${q(cx)} ${q(b + h)}Z`, c) +
  (o.in === 0
    ? ''
    : L(`M${q(cx - w * 0.36)} ${q(b + h * 0.14)}H${q(cx + w * 0.36)}L${q(cx)} ${q(b + h * 0.8)}Z`, 1, 0.5)) +
  F(`M${q(cx)} ${q(b + h)}L${q(cx + w / 2)} ${q(b)}h${q(-w * 0.13)}L${q(cx)} ${q(b + h * 0.8)}Z`, INK, 0.13) +
  top(cx, b + h, o.f);
export const hip = (cx, b, w, h, c = C.roof, i = h, n = w / 9) =>
  P(`M${q(cx - w / 2)} ${q(b)}H${q(cx + w / 2)}L${q(cx + w / 2 - i)} ${q(b + h)}H${q(cx - w / 2 + i)}Z`, c) +
  L(
    N(n, (j) => {
      const t = (j + 0.5) / n;
      return `M${q(cx - w / 2 + t * w)} ${q(b + 1)}L${q(cx - w / 2 + i + t * (w - 2 * i))} ${q(b + h - 1)}`;
    }),
    0.8,
    0.38,
  ) +
  F(
    `M${q(cx + w / 2)} ${q(b)}L${q(cx + w / 2 - i)} ${q(b + h)}h${q(-(w - 2 * i) * 0.2)}L${q(cx + w * 0.3)} ${q(b)}Z`,
    INK,
    0.12,
  );
export const eave = (cx, b, w, h, c = C.roof, i = w * 0.16, u = 7) => {
  const a = cx - w / 2,
    z = cx + w / 2;
  return (
    P(
      `M${q(a)} ${q(b + u)}Q${q(a + i * 0.55)} ${q(b + u * 0.5)} ${q(a + i)} ${q(b + h)}H${q(z - i)}Q${q(z - i * 0.55)} ${q(b + u * 0.5)} ${q(z)} ${q(b + u)}Q${q(z - i * 0.5)} ${q(b - 3)} ${q(z - i * 0.9)} ${q(b - 3)}H${q(a + i * 0.9)}Q${q(a + i * 0.5)} ${q(b - 3)} ${q(a)} ${q(b + u)}Z`,
      c,
    ) +
    L(
      N(w / 8, (j) => {
        const t = (j + 0.5) / (w / 8);
        return `M${q(a + i * 0.7 + t * (w - i * 1.4))} ${q(b - 1)}L${q(a + i + t * (w - 2 * i))} ${q(b + h - 1)}`;
      }),
      0.8,
      0.4,
    ) +
    L(`M${q(a + i)} ${q(b + h)}H${q(z - i)}`, 3, 0.9)
  );
};
export const cols = (cx, b, w, h, n, c = C.marble, o = {}) => {
  const g = w / n,
    s = o.s || Math.min(g * 0.46, 12);
  return (
    F(`M${q(cx - w / 2)} ${q(b)}h${q(w)}v${q(h)}h${q(-w)}z`, o.back || '#6b4d38', o.o ?? 0.55) +
    P(
      N(n, (i) => {
        const x = cx - w / 2 + (i + 0.5) * g;
        return `M${q(x - s * 0.62)} ${q(b)}h${q(s * 1.24)}v3h${q(-s * 0.12)}L${q(x + s * 0.43)} ${q(b + h - 4)}h${q(s * 0.2)}v4h${q(-s * 1.26)}v-4h${q(s * 0.2)}L${q(x - s * 0.5)} ${q(b + 3)}h${q(-s * 0.12)}z`;
      }),
      c,
      1.2,
    ) +
    F(
      N(n, (i) => {
        const x = cx - w / 2 + (i + 0.5) * g;
        return `M${q(x + s * 0.12)} ${q(b + 3)}h${q(s * 0.36)}l${q(-s * 0.06)} ${q(h - 7)}h${q(-s * 0.3)}z`;
      }),
      INK,
      0.17,
    )
  );
};
export const steps = (cx, b, w, h, n, c = C.lime, k = 0.16) =>
  P(`M${q(cx - w / 2)} ${q(b)}h${q(w)}L${q(cx + w / 2 - w * k)} ${q(b + h)}H${q(cx - w / 2 + w * k)}Z`, c) +
  L(
    N(n - 1, (i) => {
      const t = (i + 1) / n;
      return `M${q(cx - w / 2 + w * k * t)} ${q(b + h * t)}H${q(cx + w / 2 - w * k * t)}`;
    }),
    1,
    0.55,
  );
export const cyl = (cx, b, w, h, c = C.white, t = w) =>
  P(
    `M${q(cx - w / 2)} ${q(b)}Q${q(cx)} ${q(b - w * 0.09)} ${q(cx + w / 2)} ${q(b)}L${q(cx + t / 2)} ${q(b + h)}Q${q(cx)} ${q(b + h + t * 0.09)} ${q(cx - t / 2)} ${q(b + h)}Z`,
    c,
  ) +
  F(
    `M${q(cx + w * 0.2)} ${q(b - 1)}L${q(cx + w / 2)} ${q(b)}L${q(cx + t / 2)} ${q(b + h)}L${q(cx + t * 0.2)} ${q(b + h + 1)}Z`,
    INK,
    0.13,
  ) +
  L([0.26, 0.33, 0.39, 0.44].map((v) => `M${q(cx + w * v)} ${q(b)}L${q(cx + t * v)} ${q(b + h)}`).join(''), 0.7, 0.28);
export const minaret = (cx, b, w, h, c = C.lime, o = {}) => {
  const t = o.t ?? 0.8,
    bal = o.bal ?? [0.62, 0.82],
    cap = o.cap ?? h * 0.2,
    X = (v) => w * (1 - (1 - t) * v);
  return (
    cyl(cx, b, w, h, c, w * t) +
    bal
      .map(
        (v) =>
          P(
            `M${q(cx - X(v) * 0.8)} ${q(b + h * v)}h${q(X(v) * 1.6)}l${q(-X(v) * 0.16)} -4h${q(-X(v) * 1.28)}z`,
            c,
            1.2,
          ) + L(`M${q(cx - X(v) * 0.74)} ${q(b + h * v + 3.5)}h${q(X(v) * 1.48)}`, 1, 0.7),
      )
      .join('') +
    (o.round
      ? D(cx, b + h, w * t * 0.5, cap, o.cc || C.slate, 'b', o.f ?? 'c')
      : V(cx, b + h, w * t * 1.12, cap, o.cc || C.slate, o.f ?? 'c'))
  );
};
export const obelisk = (cx, b, w, h, c = C.stone, t = 0.68, p = w) =>
  P(
    `M${q(cx - w / 2)} ${q(b)}h${q(w)}L${q(cx + (w * t) / 2)} ${q(b + h - p)}L${q(cx)} ${q(b + h)}L${q(cx - (w * t) / 2)} ${q(b + h - p)}Z`,
    c,
  ) +
  F(
    `M${q(cx + w * 0.1)} ${q(b)}H${q(cx + w / 2)}L${q(cx + (w * t) / 2)} ${q(b + h - p)}L${q(cx)} ${q(b + h)}Z`,
    INK,
    0.15,
  ) +
  L(
    `M${q(cx + w * 0.1)} ${q(b)}L${q(cx + w * 0.07)} ${q(b + h - p)}L${q(cx)} ${q(b + h)}` +
      N(h / 7, (i) => {
        const v = (i * 7) / h;
        return v > 0.9 ? '' : `M${q(cx + w * 0.12)} ${q(b + 3 + i * 7)}H${q(cx + w * (0.5 - (0.5 - t / 2) * v) - 1)}`;
      }),
    0.7,
    0.35,
  );
export const lattice = (cx, b, w, t, h, n, c = C.bronze, s = 3) => {
  const X = (v) => (w + (t - w) * v) / 2;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = i / n,
      z = (i + 1) / n;
    d += `M${q(cx - X(a))} ${q(b + h * a)}L${q(cx + X(z))} ${q(b + h * z)}M${q(cx + X(a))} ${q(b + h * a)}L${q(cx - X(z))} ${q(b + h * z)}M${q(cx - X(z))} ${q(b + h * z)}H${q(cx + X(z))}`;
  }
  const l = `M${q(cx - w / 2)} ${q(b)}L${q(cx - t / 2)} ${q(b + h)}M${q(cx + w / 2)} ${q(b)}L${q(cx + t / 2)} ${q(b + h)}`;
  return L(l, s + 1.9, 1) + L(l, s, 1, c) + L(d, s * 0.62 + 1.2, 0.95) + L(d, s * 0.62, 1, c);
};
export const sky = (cx, b, w, h, c = C.glass, k = 'f', o = {}) => {
  const x = cx - w / 2,
    z = cx + w / 2,
    T = {
      f: `L${q(z)} ${q(b + h)}H${q(x)}`,
      s: `L${q(z)} ${q(b + h)}L${q(x)} ${q(b + h - w * 0.5)}`,
      d: `L${q(z)} ${q(b + h - w * 0.5)}L${q(x)} ${q(b + h)}`,
      p: `L${q(z)} ${q(b + h - w * 0.7)}L${q(cx)} ${q(b + h)}L${q(x)} ${q(b + h - w * 0.7)}`,
      r: `L${q(z)} ${q(b + h - w * 0.5)}Q${q(z)} ${q(b + h)} ${q(cx)} ${q(b + h)}Q${q(x)} ${q(b + h)} ${q(x)} ${q(b + h - w * 0.5)}`,
    }[k];
  return (
    P(`M${q(x)} ${q(b)}H${q(z)}${T}Z`, c, 1.4) +
    F(
      `M${q(cx + w * 0.16)} ${q(b)}H${q(z)}V${q(b + h - w * (k === 'f' || k === 's' ? 0 : 0.7))}H${q(cx + w * 0.16)}Z`,
      INK,
      0.14,
    ) +
    L(
      N((h - w * 0.6) / (o.f || 7), (i) => `M${q(x + 1.5)} ${q(b + 4 + i * (o.f || 7))}h${q(w - 3)}`) +
        (o.v ? N(o.v, (i) => `M${q(x + ((i + 1) * w) / (o.v + 1))} ${q(b)}v${q(h - w * 0.7)}`) : ''),
      0.8,
      0.38,
    ) +
    (o.n ? L(`M${q(cx)} ${q(b + h)}v${o.n}`, 1.8, 1) : '')
  );
};
export const skyline = (x0, x1, b, h0, h1, s = 1, c = [C.granite, C.lime, C.glass, C.rose], o = 0.55) => {
  rnd(s);
  let x = x0,
    d = '';
  while (x < x1) {
    const w = 13 + rnd() * 17,
      h = h0 + rnd() * (h1 - h0),
      f = c[Math.floor(rnd() * c.length)];
    d +=
      P(`M${q(x)} ${b}h${q(w)}v${q(h)}h${q(-w)}z`, f, 1.1) +
      F(
        N(Math.floor(h / 8) - 1, (j) =>
          N(Math.floor(w / 6), (i) => `M${q(x + 2.5 + i * 6)} ${q(b + 4 + j * 8)}h2.6v3.8h-2.6z`),
        ),
        INK,
        0.5,
      );
    x += w + rnd() * 3;
  }
  return far(d, o);
};
export const homes = (
  x0,
  x1,
  b,
  h0,
  h1,
  s = 1,
  roof = C.roof,
  wall = [C.cream, C.lime, C.pink, C.yellow],
  k = 'g',
  w0 = 16,
) => {
  rnd(s);
  let x = x0,
    d = '';
  while (x < x1 - 6) {
    const w = w0 + rnd() * w0 * 0.7,
      h = h0 + rnd() * (h1 - h0),
      f = wall[Math.floor(rnd() * wall.length)],
      r = Array.isArray(roof) ? roof[Math.floor(rnd() * roof.length)] : roof;
    d +=
      B(x + w / 2, b, w, h, f, { w: 1.3, k: 0.24 }) +
      W(
        x + w / 2,
        b + 2,
        w * 0.9,
        h - 3,
        Math.max(1, Math.round(w / 9)),
        Math.max(1, Math.round(h / 12)),
        'r',
        '#4a3325',
        { s: 0.4 },
      ) +
      (k === 'g'
        ? P(`M${q(x - 2)} ${q(b + h)}h${q(w + 4)}L${q(x + w / 2)} ${q(b + h + w * 0.5)}Z`, r, 1.3)
        : k === 'h'
          ? hip(x + w / 2, b + h, w + 5, w * 0.36, r, w * 0.3, w / 6)
          : k === 'f'
            ? P(`M${q(x - 1)} ${q(b + h)}h${q(w + 2)}v3h${q(-w - 2)}z`, f, 1.2)
            : '');
    x += w + ((o) => o)(rnd() * 3);
  }
  return d;
};
export const crenel = (cx, b, w, h, c = C.stone, n = w / 9, o = {}) => {
  const x = cx - w / 2,
    g = w / (Math.round(n) * 2 - 1);
  let d = `M${q(x)} ${q(b)}V${q(b + h)}`;
  for (let i = 0; i < Math.round(n); i++) d += `h${q(g)}` + (i < Math.round(n) - 1 ? `v-5h${q(g)}v5` : '');
  return (
    P(d + `V${q(b)}Z`, c) +
    shade(cx + w * (0.5 - (o.k ?? 0.2)), cx + w / 2, b, b + h - 5) +
    (o.brick === 0
      ? ''
      : L(
          N(h / 9, (i) => `M${q(x + 4 + (i % 2) * 9 + ((i * 23) % Math.max(10, w * 0.5)))} ${q(b + 5 + i * 9)}h7`),
          0.9,
          0.4,
        ))
  );
};
export const tower = (cx, b, w, h, c = C.stone, o = {}) =>
  cyl(cx, b, w, h, c) +
  (o.cone
    ? V(cx, b + h - 1, w * 1.24, o.cone, o.cc || C.roof, o.f ?? '')
    : crenel(cx, b + h - 2, w * 1.18, 11, c, 4, { brick: 0 })) +
  (o.win === 0 ? '' : W(cx, b + h * 0.3, w * 0.5, h * 0.55, 1, o.win || 2, 's'));
export const bridge = (x0, x1, b, h, n, c = C.stone, deck = 7) => {
  const w = (x1 - x0) / n;
  let d = `M${q(x0)} ${q(b)}V${q(b + h)}H${q(x1)}V${q(b)}`;
  for (let i = n - 1; i >= 0; i--) {
    const a = x0 + i * w;
    d += `H${q(a + w * 0.9)}C${q(a + w * 0.9)} ${q(b + (h - deck) * 1.25)} ${q(a + w * 0.1)} ${q(b + (h - deck) * 1.25)} ${q(a + w * 0.1)} ${q(b)}`;
  }
  return (
    P(d + 'Z', c) +
    L(
      `M${q(x0)} ${q(b + h - 4)}H${q(x1)}` + N(n * 3, (i) => `M${q(x0 + ((i + 0.5) * w) / 3)} ${q(b + h - 4)}v4`),
      0.9,
      0.5,
    )
  );
};

// ---- land and water
export const mount = (p, c = C.rock, o = {}) => {
  const d = p.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(''),
    s = o.snow;
  let lines = '',
    cap = '',
    run = [];
  for (let i = 1; i < p.length; i++) {
    const [a, b] = p[i - 1],
      [x, y] = p[i],
      n = Math.max(1, Math.round(Math.abs(x - a) / 13));
    for (let j = 0; j < n; j++) {
      const t = (j + 0.4) / n,
        X = a + (x - a) * t,
        Y = b + (y - b) * t;
      lines += `M${q(X)} ${q(Y - 3)}l${q((y < b ? 5 : -3) + ((i * 7 + j * 3) % 5))} ${q(-Math.min(Y * 0.4, 16 + ((i * 13 + j * 11) % 22)))}`;
    }
  }
  const cut = (a, b) => {
      const t = (s - a[1]) / (b[1] - a[1]);
      return [a[0] + (b[0] - a[0]) * t, s];
    },
    drop = () => {
      if (run.length > 1) {
        const a = run[0],
          z = run.at(-1),
          n = Math.max(2, Math.round((z[0] - a[0]) / 12));
        cap += P(
          run.map(([x, y], i) => `${i ? 'L' : 'M'}${q(x)} ${q(y)}`).join('') +
            N(n, (i) => {
              const t = (i + 1) / (n + 1);
              return `L${q(z[0] + (a[0] - z[0]) * t)} ${q(z[1] + (a[1] - z[1]) * t + (i % 2 ? -12 : 6) + ((i * 5) % 5))}`;
            }) +
            'Z',
          C.snow,
          1.3,
        );
      }
      run = [];
    };
  if (s) {
    p.forEach((v, i) => {
      const u = p[i - 1];
      if (v[1] >= s) {
        if (u && u[1] < s) run.push(cut(u, v));
        run.push(v);
      } else if (u && u[1] >= s) {
        run.push(cut(u, v));
        drop();
      }
    });
    drop();
  }
  return P(d + 'Z', c) + cap + L(lines, 0.9, 0.42);
};
export const hill = (cx, w, h, c = C.leaf, o = {}) => {
  const x = cx - w / 2,
    k = o.k ?? 0.5;
  return (
    P(
      `M${q(x)} 0C${q(x + w * 0.16)} ${q(h * 0.1)} ${q(cx - w * 0.5 * k * 0.72)} ${q(h)} ${q(cx)} ${q(h)}C${q(cx + w * 0.5 * k * 0.72)} ${q(h)} ${q(x + w * 0.84)} ${q(h * 0.1)} ${q(x + w)} 0Z`,
      c,
    ) +
    L(
      N(w / 15, (i) => {
        const t = (i + 0.5) / (w / 15),
          X = x + t * w,
          H = h * Math.exp(-(((t - 0.5) / (0.28 * (k + 0.5))) ** 2));
        return H < 9
          ? ''
          : `M${q(X)} ${q(H * 0.84)}q${t > 0.5 ? 4 : -3} ${q(-H * 0.14)} ${t > 0.5 ? 7 : -4} ${q(-H * (0.2 + (i % 3) * 0.07))}`;
      }),
      0.9,
      0.32,
    ) +
    (o.trees
      ? N(o.trees, (i) => {
          const t = (i * 0.618 + 0.13) % 1,
            X = x + w * (0.16 + t * 0.68),
            H = h * Math.exp(-((((X - x) / w - 0.5) / (0.28 * (k + 0.5))) ** 2));
          return tree(X, H * (0.12 + ((i * 0.37) % 1) * 0.55), 9 + (i % 3) * 3, i % 2 ? C.leaf2 : C.leaf3);
        })
      : '')
  );
};
export const water = (x0 = 0, x1 = 480, h = 26, c = C.water, b = -14) =>
  F(`M${x0} ${b}H${x1}V${h}H${x0}Z`, c) +
  L(`M${x0} ${h}H${x1}`, 1.4, 0.7) +
  L(
    N((((x1 - x0) / 22) * (h - b)) / 16, (i) => {
      const X = x0 + 6 + ((i * 53) % (x1 - x0 - 30)),
        Y = b + 4 + ((i * 11) % Math.max(4, h - b - 7));
      return `M${q(X)} ${q(Y)}q5 3 10 0t10 0`;
    }),
    1.1,
    0.6,
    '#f4ead2',
  ) +
  L(
    N((x1 - x0) / 60, (i) => {
      const X = x0 + 20 + ((i * 97) % (x1 - x0 - 40)),
        Y = b + 6 + ((i * 17) % Math.max(4, h - b - 8));
      return `M${q(X)} ${q(Y)}h${14 + ((i * 7) % 16)}`;
    }),
    0.9,
    0.35,
  );
export const ground = (c = C.leaf, h = 5) =>
  F(`M0 -14H480V${h}Q360 ${h + 4} 240 ${h}T0 ${h}Z`, c) +
  L(`M0 ${h}Q120 ${h - 4} 240 ${h}T480 ${h}`, 1.3, 0.6) +
  L(
    N(16, (i) => `M${12 + i * 30 + ((i * 13) % 11)} ${-10 + ((i * 5) % 9)}h${9 + ((i * 7) % 14)}`),
    0.9,
    0.35,
  );
export const tree = (x, b, h, c = C.leaf2) =>
  P(`M${q(x - h * 0.06)} ${q(b)}h${q(h * 0.12)}l${q(-h * 0.02)} ${q(h * 0.4)}h${q(-h * 0.08)}z`, C.bark, 1) +
  P(
    `M${q(x - h * 0.36)} ${q(b + h * 0.5)}q${q(-h * 0.1)} ${q(h * 0.2)} ${q(h * 0.12)} ${q(h * 0.26)}q${q(h * 0.04)} ${q(h * 0.24)} ${q(h * 0.26)} ${q(h * 0.2)}q${q(h * 0.22)} ${q(h * 0.02)} ${q(h * 0.24)} ${q(-h * 0.2)}q${q(h * 0.2)} ${q(-h * 0.08)} ${q(h * 0.06)} ${q(-h * 0.28)}q${q(-h * 0.12)} ${q(-h * 0.16)} ${q(-h * 0.34)} ${q(-h * 0.08)}q${q(-h * 0.2)} ${q(-h * 0.08)} ${q(-h * 0.34)} ${q(h * 0.1)}z`,
    c,
    1.2,
  ) +
  (h > 16
    ? L(
        `M${q(x + h * 0.06)} ${q(b + h * 0.5)}q${q(h * 0.2)} ${q(h * 0.06)} ${q(h * 0.18)} ${q(h * 0.24)}M${q(x - h * 0.06)} ${q(b + h * 0.62)}q${q(h * 0.1)} ${q(h * 0.06)} ${q(h * 0.1)} ${q(h * 0.18)}`,
        0.9,
        0.45,
      )
    : '');
export const palm = (x, b, h, lean = 0, c = C.leaf2) => {
  const X = x + lean,
    Y = b + h;
  return (
    P(
      `M${q(x - h * 0.035 - 1)} ${q(b)}Q${q(x + lean * 0.2)} ${q(b + h * 0.55)} ${q(X - 1)} ${q(Y)}h2.4Q${q(x + lean * 0.2 + 3)} ${q(b + h * 0.55)} ${q(x + h * 0.035 + 1.5)} ${q(b)}Z`,
      C.bark,
      1,
    ) +
    P(
      [165, 140, 105, 70, 35, 8, -14]
        .map((a) => {
          const r = a / 57.3,
            l = h * 0.42 + 4,
            ex = X + Math.cos(r) * l,
            ey = Y + Math.sin(r) * l * 0.62 - l * 0.28,
            mx = X + Math.cos(r) * l * 0.55,
            my = Y + Math.sin(r) * l * 0.7 + l * 0.08;
          return `M${q(X)} ${q(Y)}Q${q(mx)} ${q(my + 3)} ${q(ex)} ${q(ey)}Q${q(mx)} ${q(my - l * 0.16)} ${q(X)} ${q(Y)}Z`;
        })
        .join(''),
      c,
      1,
    )
  );
};
export const cypress = (x, b, h, c = C.leaf3) =>
  P(
    `M${q(x)} ${q(b)}C${q(x - h * 0.16)} ${q(b + h * 0.25)} ${q(x - h * 0.1)} ${q(b + h * 0.8)} ${q(x)} ${q(b + h)}C${q(x + h * 0.1)} ${q(b + h * 0.8)} ${q(x + h * 0.16)} ${q(b + h * 0.25)} ${q(x)} ${q(b)}Z`,
    c,
    1.1,
  ) + L(`M${q(x + h * 0.03)} ${q(b + h * 0.1)}V${q(b + h * 0.75)}`, 0.8, 0.4);
export const fir = (x, b, h, c = C.leaf3) =>
  P(`M${q(x - 1.5)} ${q(b)}h3v${q(h * 0.2)}h-3z`, C.bark, 0.9) +
  P(
    `M${q(x - h * 0.28)} ${q(b + h * 0.14)}h${q(h * 0.56)}L${q(x + h * 0.1)} ${q(b + h * 0.46)}h${q(h * 0.08)}L${q(x + h * 0.05)} ${q(b + h * 0.72)}h${q(h * 0.05)}L${q(x)} ${q(b + h)}L${q(x - h * 0.1)} ${q(b + h * 0.72)}h${q(h * 0.05)}L${q(x - h * 0.18)} ${q(b + h * 0.46)}h${q(h * 0.08)}Z`,
    c,
    1.1,
  );
export const bushes = (x0, x1, b, s = 9, c = C.leaf2, k = 3) => {
  rnd(k + x0);
  let x = x0,
    d = '';
  while (x < x1) {
    const r = s * (0.6 + rnd() * 0.7);
    d += `M${q(x - r)} ${q(b)}C${q(x - r * 1.1)} ${q(b + r * 1.1)} ${q(x + r * 1.1)} ${q(b + r * 1.1)} ${q(x + r)} ${q(b)}Z`;
    x += r * 1.45;
  }
  return P(d, c, 1.1);
};
export const boat = (x, b, k = 1, c = C.wood, sail = C.cream) =>
  at(
    x,
    b,
    k,
    P('M-26 6Q-20 -5 -8 -6H12Q22 -4 28 8Q0 1 -26 6Z', c, 1.5) +
      (sail ? P('M0 2V46', INK, 2) + P('M3 6Q26 16 4 44Z', sail, 1.4) + P('M-3 8Q-18 14 -3 38Z', sail, 1.4) : ''),
  );
export const canoe = (x, b, k = 1, c = C.wood) =>
  at(x, b, k, P('M-34 6Q0 -6 34 6Q24 -4 10 -5H-10Q-24 -4 -34 6Z', c, 1.4));

// ---- monuments
export const plinth = (cx, b, w, h, c = C.granite) =>
  B(cx, b, w * 1.24, h * 0.16, c, { k: 0.2 }) +
  B(cx, b + h * 0.16, w, h * 0.72, c) +
  B(cx, b + h * 0.88, w * 1.16, h * 0.12, c, { k: 0.2 });
export const figure = (cx, b, h, c = C.bronze, k = '') => {
  // a robed figure, turned to us; k: arms out, up, down, cup, wings
  const u = h / 100,
    X = (v) => q(cx + v * u),
    Y = (v) => q(b + v * u),
    arm =
      {
        out: `M${X(-10)} ${Y(76)}L${X(-46)} ${Y(82)}L${X(-47)} ${Y(75)}L${X(-26)} ${Y(66)}L${X(-10)} ${Y(56)}ZM${X(10)} ${Y(76)}L${X(46)} ${Y(82)}L${X(47)} ${Y(75)}L${X(26)} ${Y(66)}L${X(10)} ${Y(56)}Z`,
        up: `M${X(8)} ${Y(78)}L${X(22)} ${Y(116)}L${X(27)} ${Y(114)}L${X(16)} ${Y(66)}ZM${X(-10)} ${Y(76)}L${X(-20)} ${Y(54)}L${X(-8)} ${Y(48)}Z`,
        high: `M${X(8)} ${Y(76)}L${X(26)} ${Y(112)}L${X(31)} ${Y(109)}L${X(16)} ${Y(64)}ZM${X(-8)} ${Y(76)}L${X(-26)} ${Y(112)}L${X(-31)} ${Y(109)}L${X(-16)} ${Y(64)}Z`,
        down: `M${X(-10)} ${Y(76)}L${X(-19)} ${Y(48)}L${X(-13)} ${Y(46)}L${X(-6)} ${Y(66)}ZM${X(10)} ${Y(76)}L${X(19)} ${Y(48)}L${X(13)} ${Y(46)}L${X(6)} ${Y(66)}Z`,
        fwd: `M${X(8)} ${Y(76)}L${X(34)} ${Y(70)}L${X(34)} ${Y(64)}L${X(10)} ${Y(62)}ZM${X(-10)} ${Y(76)}L${X(-18)} ${Y(50)}L${X(-8)} ${Y(50)}Z`,
      }[k] || '';
  const wing =
    k === 'wings'
      ? P(
          `M${X(-6)} ${Y(72)}C${X(-26)} ${Y(112)} ${X(-52)} ${Y(104)} ${X(-60)} ${Y(86)}C${X(-48)} ${Y(86)} ${X(-52)} ${Y(74)} ${X(-42)} ${Y(72)}C${X(-40)} ${Y(62)} ${X(-24)} ${Y(56)} ${X(-6)} ${Y(56)}ZM${X(6)} ${Y(72)}C${X(26)} ${Y(112)} ${X(52)} ${Y(104)} ${X(60)} ${Y(86)}C${X(48)} ${Y(86)} ${X(52)} ${Y(74)} ${X(42)} ${Y(72)}C${X(40)} ${Y(62)} ${X(24)} ${Y(56)} ${X(6)} ${Y(56)}Z`,
          c,
          1.3,
        )
      : '';
  return (
    wing +
    (arm ? P(arm, c, 1.3) : '') +
    P(
      `M${X(-17)} ${Y(0)}C${X(-14)} ${Y(30)} ${X(-13)} ${Y(52)} ${X(-11)} ${Y(76)}Q${X(0)} ${Y(86)} ${X(11)} ${Y(76)}C${X(13)} ${Y(52)} ${X(14)} ${Y(30)} ${X(17)} ${Y(0)}Z`,
      c,
      1.4,
    ) +
    F(
      `M${X(4)} ${Y(0)}L${X(5)} ${Y(78)}L${X(11)} ${Y(76)}C${X(13)} ${Y(52)} ${X(14)} ${Y(30)} ${X(17)} ${Y(0)}Z`,
      INK,
      0.16,
    ) +
    L(
      `M${X(-8)} ${Y(2)}L${X(-5)} ${Y(50)}M${X(1)} ${Y(1)}L${X(2)} ${Y(44)}M${X(9)} ${Y(2)}L${X(7)} ${Y(56)}`,
      0.9,
      0.5,
    ) +
    O(cx, b + 90 * u, 7.6 * u, c, 1.3, 9 * u)
  );
};
export const rider = (cx, b, h, c = C.bronze, flip = 1) =>
  at(
    cx,
    b,
    `${((h / 100) * flip).toFixed(2)} ${(h / 100).toFixed(2)}`,
    P('M-36 38Q-50 34 -46 8Q-40 26 -32 30Z', c, 1.2) +
      P(
        'M-33 0L-31 17Q-39 30 -34 41Q-26 51 -4 47Q12 46 20 52Q27 66 37 74L39 80L43 75Q53 71 57 58L52 54L42 60Q37 50 34 40Q32 32 27 27L40 23L46 10L41 9L35 18L22 20Q16 24 6 25Q-12 24 -20 28L-24 16L-22 0H-28L-29 16Z',
        c,
        1.5,
      ) +
      L('M38 74Q28 66 24 52M47 66h1.5M-20 28Q-26 34 -24 42M27 27Q20 30 18 38', 1.1, 0.7) +
      P('M-4 46Q-8 66 -3 76Q4 81 10 75L21 66L30 60L28 56L17 60L9 65L9 48L14 32L18 26L12 24L6 32L-4 40Z', c, 1.4) +
      F('M4 46L6 78Q10 77 10 75L12 64L9 65L9 48Z', INK, 0.16) +
      O(3, 86, 5.6, c, 1.3, 7),
  );
export const flameShape = (cx, b, h, c = C.gold) =>
  P(
    `M${q(cx)} ${q(b)}C${q(cx - h * 0.5)} ${q(b + h * 0.1)} ${q(cx - h * 0.3)} ${q(b + h * 0.5)} ${q(cx - h * 0.05)} ${q(b + h)}C${q(cx)} ${q(b + h * 0.7)} ${q(cx + h * 0.16)} ${q(b + h * 0.72)} ${q(cx + h * 0.12)} ${q(b + h * 0.86)}C${q(cx + h * 0.45)} ${q(b + h * 0.5)} ${q(cx + h * 0.4)} ${q(b + h * 0.06)} ${q(cx)} ${q(b)}Z`,
    c,
    1.4,
  ) + L(`M${q(cx)} ${q(b + h * 0.1)}q${q(-h * 0.16)} ${q(h * 0.22)} ${q(h * 0.02)} ${q(h * 0.5)}`, 1.1, 0.6);
export const star = (cx, cy, r, c = C.gold, n = 5, k = 0.42, w = 1.4) =>
  P(
    N(n * 2, (i) => {
      const a = Math.PI / 2 + (i * Math.PI) / n,
        R = i % 2 ? r * k : r;
      return `${i ? 'L' : 'M'}${q(cx + Math.cos(a) * R)} ${q(cy + Math.sin(a) * R)}`;
    }) + 'Z',
    c,
    w,
  );
export const clock = (cx, cy, r, c = C.white) =>
  O(cx, cy, r, c, 1.5) +
  L(`M${q(cx)} ${q(cy)}V${q(cy + r * 0.7)}M${q(cx)} ${q(cy)}L${q(cx + r * 0.5)} ${q(cy - r * 0.2)}`, 1.3, 1) +
  L(
    N(12, (i) => {
      const a = (i / 12) * 6.283;
      return `M${q(cx + Math.cos(a) * r * 0.82)} ${q(cy + Math.sin(a) * r * 0.82)}L${q(cx + Math.cos(a) * r * 0.94)} ${q(cy + Math.sin(a) * r * 0.94)}`;
    }),
    0.7,
    0.8,
  );
// y up; ground at 0; 14 units of earth below it
export const plate = (s) => [480, 300, `<g transform="translate(0 286) scale(1 -1)">${s}</g>`];
export { N, q };

// ---- soft shapes for animals and plants
let uid = 0;
// smooth line through points; a third value marks a sharp corner
export const sm = (p, k = 1 / 6, open) => {
  const n = p.length,
    g = (i) => (open ? p[Math.max(0, Math.min(n - 1, i))] : p[(i + n) % n]);
  let d = `M${q(p[0][0])} ${q(p[0][1])}`;
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const a = g(i - 1),
      b = g(i),
      c = g(i + 1),
      e = g(i + 2),
      u = b[2] ? b : [b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k],
      v = c[2] ? c : [c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k];
    d += `C${q(u[0])} ${q(u[1])} ${q(v[0])} ${q(v[1])} ${q(c[0])} ${q(c[1])}`;
  }
  return d + (open ? '' : 'Z');
};
export const clip = (d, s) => {
  const i = 'an' + uid++;
  return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${s}</g>`;
};
// a tapering limb, neck, tail, trunk or horn along points; w = widths at the points
export const tube = (p, w, n = 7) => {
  const s = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)],
      b = p[i],
      c = p[i + 1],
      e = p[Math.min(p.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n,
        u = t * t,
        v = u * t,
        f = (k) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * u +
            (3 * b[k] - a[k] - 3 * c[k] + e[k]) * v);
      s.push([f(0), f(1), i + t]);
    }
  }
  const z = p.length - 1;
  s.push([...p[z].slice(0, 2), z]);
  const W = (t) => {
      const u = (t / z) * (w.length - 1),
        i = Math.min(w.length - 2, Math.floor(u));
      return (w[i] + (w[i + 1] - w[i]) * (u - i)) / 2;
    },
    a = [],
    b = [];
  s.forEach((v, i) => {
    const u = s[Math.max(0, i - 1)],
      y = s[Math.min(s.length - 1, i + 1)],
      dx = y[0] - u[0],
      dy = y[1] - u[1],
      h = Math.hypot(dx, dy) || 1,
      r = W(v[2]);
    a.push([v[0] - (dy / h) * r, v[1] + (dx / h) * r]);
    b.unshift([v[0] + (dy / h) * r, v[1] - (dx / h) * r]);
  });
  const R = q(w[0] / 2);
  return (
    'M' + [...a, ...b].map((v) => q(v[0]) + ' ' + q(v[1])).join('L') + `A${R} ${R} 0 0 0 ${q(a[0][0])} ${q(a[0][1])}Z`
  );
};
export const T = (p, w, c, k = 1.5) => P(tube(p, w), c, k);
export const mv = (cl, x, y, s) => `<g class="${cl}" style="transform-origin:${q(x)}px ${q(y)}px">${s}</g>`;
export const dk = (c, k = 0.8) => {
  const n = parseInt(c.slice(1), 16);
  return (
    '#' +
    [16, 8, 0]
      .map((s) =>
        Math.round(((n >> s) & 255) * k)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
export const lt = (c, k = 0.3) => {
  const n = parseInt(c.slice(1), 16);
  return (
    '#' +
    [16, 8, 0]
      .map((s) =>
        Math.round(((n >> s) & 255) + (255 - ((n >> s) & 255)) * k)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
