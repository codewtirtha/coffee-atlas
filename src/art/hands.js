// Hands and cups, large enough to see what they do. Used by the customs scenes (custom-scenes.js),
// the festivals (festival-scenes.js) and "Be the guest" (guest.js).
// The hands are cut from the painted scenes of the countries (hand-shapes.js). A flat shape takes
// the colour of the skin, a clear layer of paint on top of it brings the lines, the nails and the
// shade, so one painting serves every skin. Sleeves work the same way with cloth.
// hand(kind, skin, sleeve): the arm comes from the right; mirror it for the other side. What it
// holds sits at 0,0.
// A held thing goes between the two layers: [behind the thing, in front of it].
import { P, F, L, O, dk, lt, INK, N, q } from './engraving-kit.js';
import { G } from './hand-shapes.js';

const SRC = 'assets/hands/',
  DRAWN = '#261610',
  RAD = Math.PI / 180;
export const CM = 6; // a centimetre of a hand in the units of these drawings
// [pixels per centimetre in the painting, the point at 0,0, 1 or -1: its arm comes from the right
// or the left there, turned by, the arm bends by]
const H = {
  hold: [16, 718, 495, 1],
  ear: [15, 703, 612, 1],
  mug: [21, 737, 690, 1],
  wrap: [12.3, 937, 520, 1],
  glass: [11.5, 921, 565, 1],
  bowl: [15, 735, 690, 1],
  palm: [13.5, 575, 262, -1, 34],
  offer: [11, 900, 410, 1, -6],
  refuse: [9, 915, 290, 1],
  reach: [12, 653, 451, -1, 24],
  point: [13.5, 546, 538, -1],
  flat: [12, 880, 630, 1],
  pinch: [13.5, 815, 425, 1, 12],
  spoon: [16, 748, 345, 1, 10],
  tip: [13.5, 247, 562, -1],
  grip: [12.3, 800, 382, 1, 0, 8],
  under: [13, 590, 668, -1],
  dallah: [15, 255, 230, -1],
  kettle: [14.5, 450, 150, -1],
  cezve: [12.3, 795, 385, 1],
  moka: [12.5, 400, 290, -1],
  pot: [13.5, 330, 240, -1],
  jebena: [11, 795, 250, 1],
};
// the colour below, so that colour and shade together give the skin
const mul = (c, m) => {
  const n = parseInt(c.slice(1), 16),
    k = 1 / (0.3 * m[0] + 0.59 * m[1] + 0.11 * m[2]),
    v = [16, 8, 0].map((s) => ((n >> s) & 255) * k),
    z = Math.min(1, 255 / Math.max(...v));
  return (
    '#' +
    v
      .map((x) =>
        Math.round(x * z)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
const file = (n, k) => `${SRC}${n}${k === 'b' ? '' : '-' + k}.webp`,
  flat = (n, k, c) => `<path d="${G[n][k][0]}" fill="${c}"/>`,
  paintOf = (n, k) => {
    const [, x, y, w, h] = G[n][k];
    return `<image href="${file(n, k)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
  };
let ready = 0; // the shades that several drawings share stand once in the page
function shades() {
  if (ready++) return;
  const e = document.createElement('div');
  e.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  e.setAttribute('aria-hidden', 'true');
  const stop = (o, c, a) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`;
  e.innerHTML = `<svg width="0" height="0"><defs>${Object.keys(G)
    .filter((n) => G[n].g)
    .map((n) => {
      const v = n === 'cuff' || n === 'robe',
        A = G[n].a;
      return `<linearGradient id="hs-${n}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${v ? A[0][1] : -0.5}" y2="${v ? A[1][1] : 0.5}">${G[n].g.map((s) => stop(s[0], `rgb(${s[1]},${s[2]},${s[3]})`, s[4])).join('')}</linearGradient>`;
    })
    .join(
      '',
    )}<linearGradient id="cv-side">${stop(0, '#5a3418', 0.16) + stop(0.07, '#5a3418', 0.02) + stop(0.1, '#ffffff', 0.1) + stop(0.13, '#ffffff', 0.62) + stop(0.27, '#ffffff', 0.5) + stop(0.31, '#ffffff', 0) + stop(0.52, '#5a3418', 0) + stop(0.56, '#5a3418', 0.13) + stop(0.74, '#5a3418', 0.16) + stop(0.78, '#4a2812', 0.3) + stop(0.94, '#4a2812', 0.36) + stop(1, '#6b4424', 0.22)}</linearGradient><linearGradient id="cv-foot" x2="0" y2="1">${stop(0.7, '#4a2812', 0) + stop(0.76, '#4a2812', 0.1) + stop(1, '#4a2812', 0.24)}</linearGradient><linearGradient id="cv-in">${stop(0, '#4a2812', 0.42) + stop(0.3, '#4a2812', 0.2) + stop(0.62, '#4a2812', 0.06) + stop(1, '#ffffff', 0.25)}</linearGradient></defs></svg>`;
  document.body.prepend(e);
  for (const n in G) for (const k of ['b', 's', 'f']) if (G[n][k]) new Image().src = file(n, k);
}
// a sleeve that begins at the point c with the opening across the wrist (width w) and runs on in
// the direction a
// plain: the cloth of the robe, but narrow
const SLEEVE = { cuff: [931, 670, 116, 13], robe: [950, 591, 124, 12], plain: [950, 588, 164, 12] };
const SOFT = 5,
  // the painted shade fades out while five faint layers of the drawn one add up
  faint = (d) => N(SOFT, (i) => d(i / SOFT));
// only the cuff, up to its seam: for the hand that shows the way
const BAND = 'M0 0H134L133.5 37.3L126.5 58.6L119 88.6L114 121L112 153.6V200H0Z';
function sleeve(kind, [x, y], w, a, col, short) {
  const [cx, cy, w0, a0] = SLEEVE[kind],
    n = kind === 'cuff' ? kind : 'robe',
    g = G[n],
    k = w / w0,
    c = mul(col, g.m),
    [[x1, y1], [, y2], [x2, y3], [, y4]] = g.a,
    X = (v) => q(x2 + v),
    top = `C${X(50)} ${q(y3 - 2)} ${X(110)} ${q(y3 + 18)} ${X(200)} ${q(y3 + 14)}S${X(500)} ${q(y3 + 14)} ${X(1100)} ${q(y3 - 10)}`,
    body = () =>
      `M${X(0)} ${y3}${top}V${q(y4 + 90)}H${X(1100)}C${X(520)} ${q(y4 + 90)} ${X(400)} ${q(y4 + 72)} ${X(200)} ${q(y4 + 48)}S${X(50)} ${q(y4 + 16)} ${X(0)} ${y4}Z`;
  return `<g transform="translate(${q(x)} ${q(y)}) rotate(${q(a - a0)}) scale(${k.toFixed(3)}) translate(${g.o[0] - cx} ${g.o[1] - cy})">${
    short
      ? `<clipPath id="hs-band"><path d="${BAND}"/></clipPath><g clip-path="url(#hs-band)">${flat(n, 'b', c)}${paintOf(n, 'b')}</g></g>`
      : `<path d="${body()}" fill="${c}"/>${flat(n, 'b', c)}${faint((t) => {
          const x = q(x1 + (x2 - x1) * t);
          return `<path d="M${x} ${y1 + 3}L${X(0)} ${y3}${body().slice(body().indexOf('C'), -1)}L${x} ${y2 - 1}Z" fill="url(#hs-${n})" opacity="${kind === 'cuff' ? 0.11 : 0.24}"/>`;
        })}<path d="M${X(-2)} ${y3}${top}M${X(-2)} ${y4}C${X(50)} ${q(y4 + 16)} ${X(110)} ${q(y4 + 30)} ${X(200)} ${q(y4 + 48)}S${X(520)} ${q(y4 + 90)} ${X(1100)} ${q(y4 + 90)}" fill="none" stroke="${DRAWN}" stroke-width="4.2" stroke-linecap="round"/><path d="M${X(70)} ${q(y3 + 40)}Q${X(130)} ${q((y3 + y4) / 2)} ${X(140)} ${q(y4 - 10)}M${X(230)} ${q(y3 + 50)}Q${X(300)} ${q(y3 + 90)} ${X(320)} ${q(y4 - 20)}M${X(270)} ${q(y4 + 40)}Q${X(370)} ${q(y4 - 10)} ${X(490)} ${q(y4 - 30)}" fill="none" stroke="${DRAWN}" stroke-width="2.8" stroke-linecap="round" opacity=".8"/>${paintOf(n, 'b')}</g>`
  }`;
}
// a bare arm goes on from the end of the painted one: [what lies under the hand, what lies on its
// flat colour]. A, B: where the painted edges begin to fade, C, D: where they are gone
const lerp = (a, b, t) => a + (b - a) * t;
const arm = (n, [x, y], w, a, c, E) => {
  const r = -a * RAD,
    cs = Math.cos(r) / w,
    sn = Math.sin(r) / w,
    [A, B, C, D] = E.map((p) => [(p[0] - x) * cs - (p[1] - y) * sn, (p[0] - x) * sn + (p[1] - y) * cs]),
    f = (v) => +v.toFixed(3),
    P2 = (p) => f(p[0]) + ' ' + f(p[1]),
    go = (p, e, k) => P2([e[0] + k * Math.max(0.05, e[0] - p[0]), e[1] + k * (e[1] - p[1])]),
    part = (p, e, t) => P2([lerp(p[0], e[0], t), lerp(p[1], e[1], t)]),
    T = f(-0.68 + (C[1] + 0.5) * 0.8),
    U = f(0.77 + (D[1] - 0.5) * 0.8);
  const top = `L${P2(C)}C${go(A, C, 0.9)} ${f(C[0] + 0.55)} ${f(T + 0.03)} 1.7 ${T}S3.6 ${f(T - 0.08)} 12 ${f(T - 0.08)}`,
    low = `12 ${f(U + 0.06)}C5 ${f(U + 0.06)} 3 ${f(U + 0.06)} 2.2 ${U}S${go(B, D, 0.9)} ${P2(D)}`,
    body = (t) => `M${part(A, C, t)}${top}L${low}L${part(B, D, t)}Z`,
    g = (s) => `<g transform="translate(${q(x)} ${q(y)}) rotate(${q(a)}) scale(${w.toFixed(2)})">${s}</g>`;
  return [
    g(
      `<path d="${body(-0.06)}" fill="${c}"/><path d="M${P2(A)}${top}M${low}L${P2(B)}" fill="none" stroke="${DRAWN}" stroke-width="${(1.56 / w).toFixed(4)}" stroke-linejoin="round"/>`,
    ),
    g(
      `${faint((t) => `<path d="${body(t)}" fill="url(#hs-${n})" opacity=".24"/>`)}<path d="M.6 .3Q1.1 .42 1.9 .5M.9 .18Q1.7 .3 2.7 .34M2 .62Q3 .66 4 .6" fill="none" stroke="${DRAWN}" stroke-width="${(0.9 / w).toFixed(4)}" stroke-linecap="round" opacity=".5"/>`,
    ),
  ];
};
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
  gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function paint(n, skin, cloth, more = 0) {
  // more: turned by so much again
  shades();
  const g = G[n],
    [pc, ax, ay, side, turn = 0, bend = 0] = H[n],
    u = CM / pc,
    r = (turn + more) * RAD,
    cs = Math.cos(r),
    sn = Math.sin(r),
    M = (x, y) => {
      const X = (x + g.o[0] - ax) * u * side,
        Y = (y + g.o[1] - ay) * u;
      return [X * cs - Y * sn, X * sn + Y * cs];
    },
    c = mul(skin, g.m);
  const put = (s) =>
      `<g transform="rotate(${turn + more}) scale(${(u * side).toFixed(4)} ${u.toFixed(4)}) translate(${g.o[0] - ax} ${g.o[1] - ay})">${s}</g>`,
    way = (a, b) => Math.atan2(a[0] - b[0], b[1] - a[1]) / RAD + bend; // from the hand to the elbow
  let s;
  const [col, cut] = (cloth || '').split(' ');
  if (col) {
    const a = M(g.w[0], g.w[1]),
      b = M(g.w[2], g.w[3]),
      k = { w: 'robe', p: 'plain' }[cut] || 'cuff',
      p = g.s ? 's' : 'b';
    s =
      put(flat(n, p, c) + paintOf(n, p)) +
      sleeve(k, mid(a, b), gap(a, b) * (k === 'cuff' ? 1.14 : 1.06), way(a, b), col, cut === 'c');
  } else {
    let [a, b, a2, b2] = g.a.map((z) => M(...z));
    if (side < 0) [a, b, a2, b2] = [b, a, b2, a2];
    const w = gap(a, b),
      [under, over] = arm(n, mid(a, b), w, way(a, b), c, [a, b, a2, b2]);
    s = under + put(flat(n, 'b', c)) + over + put(paintOf(n, 'b'));
  }
  return [s, g.f ? put(flat(n, 'f', c) + paintOf(n, 'f')) : ''];
}
const NAME = { open: 'refuse', fist: 'grip' },
  WHOLE = { wrap: 1, bowl: 1, mug: 1, grip: 1, flat: 1 }; // the whole hand of these lies in front of the thing
const memo = {}; // every hand is drawn once for each skin and sleeve
export const hand = (k, c, s, turn = 0) =>
  (memo[k + c + s + turn] ||= ((n) => {
    const [a, b] = paint(n, c, s, turn);
    return WHOLE[n] ? ['', a] : [a, b];
  })(NAME[k] || k));
// only the hand, for the arms of whole people (folk.js): the wrist on 0,0, the fingers towards the
// right. [where it points in the painting, 1: mirrored, so that the thumb is on top]
const AXIS = {
  palm: [24, 0],
  reach: [8, 0],
  point: [-31, 0],
  refuse: [-130, 0],
  flat: [-171, 1],
  wrap: [-171, 1],
  mug: [-172, 1],
  ear: [-166, 1],
  glass: [-172, 1],
  hold: [-160, 1],
  offer: [-157, 1],
};
export const atWrist = (n, skin, soft) => {
  shades();
  const g = G[n],
    [x1, y1, x2, y2] = g.w,
    [a, turned] = AXIS[n],
    u = CM / H[n][0],
    p = g.s ? 's' : 'b';
  return `<g transform="scale(${(turned ? -u : u).toFixed(4)} ${u.toFixed(4)}) rotate(${turned ? 180 - a : -a}) translate(${q(-(x1 + x2) / 2)} ${q(-(y1 + y2) / 2)})">${flat(n, p, mul(skin, soft ? g.m.map((v) => v + (1 - v) * (1 - soft)) : g.m))}${soft ? `<g opacity="${soft}">${paintOf(n, p)}</g>` : paintOf(n, p)}${g.f ? flat(n, 'f', mul(skin, g.m)) + paintOf(n, 'f') : ''}</g>`;
};
export const grip = (k, c, s, thing) => {
  const [a, b] = hand(k, c, s);
  return a + thing + b;
};
export const mirror = (s, x = 0) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${s}</g>`;
// how each cup is held: the hand, and where it is when the cup stands on 0,0
const FIT = {
  b: ['hold', 0, -19],
  c: ['hold', 1, -21],
  d: ['ear', 31, -24],
  e: ['ear', 36, -27],
  m: ['mug', 27, -34],
  p: ['wrap', 8, -40],
  t: ['wrap', 3.5, -30],
  g: ['glass', 0, -32],
  h: ['glass', -6, -27],
  w: ['bowl', 36, -38],
  o: ['bowl', 27, -26],
};
export const holds = (k, c, s) => {
  const [n, x, y] = FIT[k] || FIT.d;
  return hand(n, c, s).map((v) => v && `<g transform="translate(${x} ${y})">${v}</g>`);
};
// the hand around a cup k for the arm of a whole person (folk.js): [behind the cup, in front of it, where
// the middle of the wrist is]. The cup stands on 0,0 and is drawn q times its size, the hand z times
export const around = (k, skin, q0, z) => {
  shades();
  const [n, x, y] = FIT[k] || FIT.d,
    g = G[n],
    [pc, ax, ay] = H[n],
    u = (CM / pc) * z,
    p = g.s ? 's' : 'b',
    c = mul(skin, g.m),
    dx = g.o[0] - ax,
    dy = g.o[1] - ay,
    put = (s) =>
      `<g transform="translate(${q(x * q0)} ${q(y * q0)}) scale(${u.toFixed(4)}) translate(${dx} ${dy})">${s}</g>`,
    a = put(flat(n, p, c) + paintOf(n, p)),
    b = g.f ? put(flat(n, 'f', c) + paintOf(n, 'f')) : '';
  return [
    WHOLE[n] ? '' : a,
    WHOLE[n] ? a + b : b,
    [x * q0 + ((g.w[0] + g.w[2]) / 2 + dx) * u, y * q0 + ((g.w[1] + g.w[3]) / 2 + dy) * u],
  ];
};
// a pot painted together with the hand that pours from it: [its grip, the tip of the spout, how far
// it leans in the painting, the middle of its foot when upright]. 0,0 is the grip, the arm comes
// from the left
const POUR = {
  dallah: [255, 230, 602, 335, 26, [58, 100]],
  kettle: [450, 150, 607, 338, 25, [20, 116]],
  cezve: [795, 385, 733, 466, 12, [87, 58]],
  moka: [400, 290, 628, 405, 29, [64, 126]],
  pot: [330, 240, 597, 362, 35, [68, 99]],
  jebena: [795, 250, 646, 396, 31, [41, 122]],
};
export const pourer = (k) => {
  const p = POUR[k];
  if (!p) return null;
  const [pc, , , side] = H[k],
    u = CM / pc,
    r = -p[4] * RAD,
    x = (p[2] - p[0]) * u * -side,
    y = (p[3] - p[1]) * u;
  return { spout: [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)], tilt: p[4], foot: p[5] };
};
export const potHand = (k, c, s) => mirror(hand(k, c, s, POUR[k][4]).join(''));

// ---- cups seen a little from above. A cup stands on 0,0 (middle of its foot); [drawing, width, height, y of the drink] b small bowl without handle, d small cup with handle, m mug, g glass, h glass with a waist, p paper, w wide bowl, e enamel, t steel tumbler, c clay, o gourd or shell
const FORM = {
  b: [23, 9, 38, 10],
  d: [25, 13, 40, 13],
  m: [27, 25, 62, 25],
  g: [23, 17, 74, 17],
  h: [18, 13, 60, 13],
  p: [27, 18, 80, 18],
  w: [40, 17, 46, 17],
  e: [29, 26, 48, 26],
  t: [21, 17, 58, 17],
  c: [25, 15, 42, 15],
  o: [31, 8, 34, 10],
};
export const COFFEE = '#4a2412';
let id = 0;
export function vessel(k, col = '#fbf6ea', o = {}) {
  // o: fill 0..1, drink colour, cut (see the level inside), band, saucer, crema
  const [r, f, h, ft] = FORM[k] || FORM.d,
    ry = r * 0.26,
    glass = /[gh]/.test(k),
    see = o.cut || glass,
    fill = o.fill ?? 0.84,
    drink = o.drink || COFFEE,
    y = -h,
    i = 'cv' + id++;
  const side =
    {
      b: `M${-r} ${y}C${-r} ${y * 0.5} ${-f - 5} -5 ${-f} -4L${-f - 1} 0H${f + 1}L${f} -4C${f + 5} -5 ${r} ${y * 0.5} ${r} ${y}`,
      o: `M${-r} ${y}C${-r - 5} ${y * 0.3} ${-f - 9} 0 0 0S${r + 5} ${y * 0.3} ${r} ${y}`,
      d: `M${-r} ${y}C${-r} ${y * 0.52} ${-f - 4} -6 ${-f} -4L${-f + 2} 0H${f - 2}L${f} -4C${f + 4} -6 ${r} ${y * 0.52} ${r} ${y}`,
      h: `M${-r} ${y}C${-r} ${y * 0.78} ${-f + 2} ${y * 0.7} ${-f + 1} ${y * 0.55}C${-r - 1} ${y * 0.36} ${-r} ${y * 0.06} ${-f + 2} 0H${f - 2}C${r} ${y * 0.06} ${r + 1} ${y * 0.36} ${f - 1} ${y * 0.55}C${f - 2} ${y * 0.7} ${r} ${y * 0.78} ${r} ${y}`,
      w: `M${-r} ${y}C${-r} ${y * 0.42} ${-f - 9} -5 ${-f} -4L${-f} 0H${f}L${f} -4C${f + 9} -5 ${r} ${y * 0.42} ${r} ${y}`,
    }[k] || `M${-r} ${y}L${-f} -3Q0 ${ft * 0.22} ${f} -3L${r} ${y}`;
  const lip = -h + 5 + (h - 12) * (1 - fill),
    wide = r - (r - f) * Math.min(1, (1 - fill) * 0.9),
    Z = side + 'Z';
  shades();
  const inside = see
    ? `<clipPath id="${i}"><path d="${Z}"/></clipPath><g clip-path="url(#${i})"><rect data-lv="${k}" x="${-r - 6}" y="${q(lip)}" width="${2 * r + 12}" height="${h + 8}" fill="${drink}" opacity=".93"/><ellipse data-ls="1" cx="0" cy="${q(lip)}" rx="${q(wide)}" ry="${q(ry * 0.8)}" fill="${o.crema || lt(drink, 0.18)}"/></g>`
    : '';
  const ink = see ? P(side, 'none', 1.9) : P(side, col, 1.8),
    back = see ? F(Z, glass ? '#e4efea' : lt(col, 0.3), glass ? 0.6 : 0.92) : '';
  const hd =
      k === 'd'
        ? `M${r - 2} ${y * 0.8}C${r + 17} ${y * 0.92} ${r + 15} ${y * 0.26} ${r - 7} ${y * 0.3}`
        : `M${r - 1} ${y * 0.8}C${r + 19} ${y * 0.86} ${r + 17} ${y * 0.2} ${r - 2} ${y * 0.24}`,
    handle = /[dme]/.test(k)
      ? L(hd, 7.8, 1) +
        L(hd, 4.6, 1, col) +
        `<g transform="translate(-.9 1.3)">${L(hd, 1.5, 0.3, '#4a2812')}</g><g transform="translate(.7 -1)">${L(hd, 1.2, 0.55, '#ffffff')}</g>`
      : '';
  const band =
    o.band && !glass && !see
      ? `<clipPath id="${i}b"><path d="${Z}"/></clipPath><g clip-path="url(#${i}b)">${L(`M${-r - 4} ${q(y * 0.72)}Q0 ${q(y * 0.72 + ry * 1.1)} ${r + 4} ${q(y * 0.72)}`, 5.5, 1, o.band)}${N(
          9,
          (j) => {
            const t = ((j + 0.5) / 9) * 2 - 1;
            return O(t * r, y * 0.56 + ry * (1 - t * t), 1.7, o.band, 0);
          },
        )}</g>`
      : k === 'e'
        ? L(`M${-r} ${y}Q0 ${y + ry * 2} ${r} ${y}`, 3.4, 1, '#34507a')
        : k === 'p'
          ? P(
              `M${-r + 3.5} ${y * 0.66}L${-f - 3.6} ${y * 0.22}Q0 ${y * 0.22 + 5} ${f + 3.6} ${y * 0.22}L${r - 3.5} ${y * 0.66}Q0 ${y * 0.66 + 7} ${-r + 3.5} ${y * 0.66}Z`,
              o.band || '#9a6a42',
              1.3,
            )
          : '';
  const shade = glass
    ? L(
        `M${q(-r * 0.7)} ${q(y * 0.86)}Q${q(-r * 0.72)} ${q(y * 0.5)} ${q(-f * 0.8)} ${q(y * 0.16)}`,
        3.6,
        0.8,
        '#ffffff',
      ) +
      L(
        `M${q(-r * 0.42)} ${q(y * 0.8)}Q${q(-r * 0.44)} ${q(y * 0.55)} ${q(-f * 0.5)} ${q(y * 0.34)}M${q(r * 0.8)} ${q(y * 0.84)}Q${q(r * 0.8)} ${q(y * 0.5)} ${q(f * 0.86)} ${q(y * 0.2)}`,
        1.5,
        0.6,
        '#ffffff',
      ) +
      F(`M${-f} -4Q0 ${q(ft * 0.2)} ${f} -4L${f - 1} -8Q0 ${q(ft * 0.2 - 5)} ${-f + 1} -8Z`, '#ffffff', 0.4)
    : see
      ? `<path d="${Z}" fill="url(#cv-side)" opacity=".35"/>`
      : `<path d="${Z}" fill="url(#cv-side)"/><path d="${Z}" fill="url(#cv-foot)"/>`;
  const rim =
    see || o.empty
      ? `<path d="M${-r + 1.5} ${y}A${r - 1.5} ${q(ry - 1)} 0 01${r - 1.5} ${y}" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".6"/>`
      : '';
  const top =
    `<ellipse cx="0" cy="${y}" rx="${r}" ry="${q(ry)}" fill="${see ? '#ffffff' : lt(col, 0.12)}"${see ? ' fill-opacity=".28"' : ''} stroke="${INK}" stroke-width="1.7"/>` +
    (see
      ? rim
      : `<ellipse cx="0" cy="${y + 0.6}" rx="${r - 2.2}" ry="${q(ry - 1.2)}" fill="${dk(col, 0.92)}"/><ellipse cx="0" cy="${y + 0.6}" rx="${r - 2.2}" ry="${q(ry - 1.2)}" fill="url(#cv-in)"/>` +
        (o.empty
          ? ''
          : `<ellipse data-ls="1" cx="0" cy="${y + 2.5}" rx="${r - 3.5}" ry="${q(ry - 1.8)}" fill="${drink}"/><path d="M${q(-r + 4.5)} ${q(y + 2.5)}A${r - 4.5} ${q(ry - 2.6)} 0 01${r - 4.5} ${q(y + 2.5)}" fill="none" stroke="#1d0d05" stroke-width="1.6" opacity=".4"/><path d="M${q(-r * 0.62)} ${y + 1.5}q${q(r * 0.3)} ${q(-ry * 0.55)} ${q(r * 0.75)} ${q(-ry * 0.45)}" fill="none" stroke="${o.crema || '#b9824c'}" stroke-width="1.8" opacity=".85" stroke-linecap="round"/><path d="M${q(r * 0.2)} ${q(y + 2.5 + ry * 0.5)}q${q(r * 0.25)} ${q(-ry * 0.05)} ${q(r * 0.42)} ${q(-ry * 0.3)}" fill="none" stroke="${o.crema || '#b9824c'}" stroke-width="1.2" opacity=".55" stroke-linecap="round"/>`));
  const dw = r + 20,
    dish = o.saucer
      ? `<ellipse cx="2" cy="4" rx="${dw + 1}" ry="${q(dw * 0.2 + 1)}" fill="#3a2415" opacity=".18"/>` +
        O(0, 1, dw, lt(col, 0.1), 1.7, dw * 0.2) +
        `<ellipse cx="0" cy="1" rx="${dw - 1.5}" ry="${q(dw * 0.2 - 1)}" fill="url(#cv-in)" opacity=".55"/><ellipse cx="0" cy="0" rx="${r + 7}" ry="${q((r + 7) * 0.19)}" fill="${lt(col, 0.25)}" stroke="${INK}" stroke-width=".9" stroke-opacity=".45"/><ellipse cx="${q(r * 0.16)}" cy="1" rx="${f + 6}" ry="${q(ft * 0.34 + 1.5)}" fill="#3a2415" opacity=".22"/>`
      : '';
  return [dish + handle + back + inside + ink + band + shade + top, r, h, y];
}
export const cup = (k, col, o) => vessel(k, col, o)[0];
export const steam = (x, y, n = 2, k = 1) =>
  `<g class="ax-st" transform="translate(${x} ${y}) scale(${k})">${N(n, (i) => `<path style="animation-delay:${(-i * 1.1).toFixed(1)}s" d="M${(i - (n - 1) / 2) * 15} 0c-9 -11 8 -19 -1 -31s8 -18 1 -29" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/>`)}</g>`;
