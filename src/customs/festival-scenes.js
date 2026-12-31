// Festivals as small moving scenes, on the same stage and with the same people as the customs
// (custom-scenes.js).
// Kinds come from the field fk in data/research: fair, cup, art, taste, expo, cday, music, parade,
// school. Harvest days use the scene "farm".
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
  pt,
  at,
  line,
  paw,
  fit,
  jug,
  spooned,
  who,
  table,
  bubble,
  heldPot,
  pour,
  lift,
  span,
  blip,
  words,
  icon,
  acts,
} from './custom-scenes.js';
import './gestures.js';
import * as Pieces from '../history/cutouts.js';
import * as Signs from '../art/emblems.js';

const GOLD = '#d3a04a',
  CREAM = '#fbf1d8',
  WOOD = '#8f5d37',
  wob = (p, n) => Math.sin(p * Math.PI * 2 * n);
const strip = (c, x, y, w, h) =>
  Signs.hasBorder(c.iso)
    ? `<g transform="translate(${x} ${y})">${Signs.strip(c.iso, w, h)}</g>`
    : F(`M${x} ${y}h${w}v${h}h${-w}z`, c.A[0]);
// little flags on a string from a to b; two groups so that they can swing against each other
const flags = (c, n, x0, y0, x1, y1, sag = 26, k = 1) => {
  const m = Math.round(Math.hypot(x1 - x0, y1 - y0) / (26 * k)),
    C = [c.A[0], CREAM, c.A[1], GOLD],
    pos = (t) => [lerp(x0, x1, t), lerp(y0, y1, t) + sag * 4 * t * (1 - t)];
  return (
    `<path d="${N(m + 1, (i) => {
      const [x, y] = pos(i / m);
      return `${i ? 'L' : 'M'}${q(x)} ${q(y)}`;
    })}" fill="none" stroke="${INK}" stroke-width="1.8"/>` +
    N(m, (i) => {
      const [x, y] = pos((i + 0.5) / m);
      return pt(n + i, x, y, P(`M${-8 * k} -1H${8 * k}L0 ${19 * k}Z`, C[i % 4], 1.2));
    })
  );
};
const swing = (g, n, m, p, a = 11) => {
  for (let i = 0; i < m; i++) g(n + i, { r: a * Math.sin(p * 18.85 + i * 0.9) });
};
const confetti = (c, n = 20) =>
  N(n, (i) =>
    pt(
      'k' + i,
      24 + ((i * 97) % 440),
      -8,
      F(i % 3 ? 'M-4 -2.5H4V2.5H-4Z' : 'M0 -4L4 3H-4Z', [c.A[0], c.A[1], GOLD, CREAM, '#7a9fb0'][i % 5]),
      (i * 47) % 180,
      1.1,
      0,
    ),
  );
const rain = (g, n, p, a = 0.4) => {
  for (let i = 0; i < n; i++) {
    const u = clamp((p - a - (i % 7) * 0.03) / (0.62 - a * 0.2));
    g('k' + i, { y: u * (290 + ((i * 31) % 60)), x: 16 * Math.sin(u * 9 + i), r: u * 520, o: u > 0 && u < 1 ? 1 : 0 });
  }
};
const stand = (c, i, x, o = {}) => who(c, i, x, { full: 1, k: 0.82, y: 284, ...o });
const TROPHY = (k) =>
  at(
    0,
    0,
    k,
    P('M-15 0H15L12 -7H-12Z', '#6b4a2f', 1.6) +
      P('M-4 -7V-16H4V-7Z', GOLD, 1.5) +
      P('M-17 -44H17C17 -26 9 -16 0 -16S-17 -26 -17 -44Z', '#e6bb55', 1.9) +
      L('M-17 -40Q-29 -38 -14 -25M17 -40Q29 -38 14 -25', 4.5, 1) +
      L('M-17 -40Q-29 -38 -14 -25M17 -40Q29 -38 14 -25', 2.3, 1, '#e6bb55') +
      `<g transform="translate(0 -32)">${icon('bean', '#8a4a22', 0.62)}</g>`,
  );
// what musicians have in the hand: a microphone at the mouth, a stick over the drum, nothing over the strings
const MIC =
    L('M-1 4L1 -40', 9, 1) +
    L('M-1 4L1 -40', 5.6, 1, '#4a4744') +
    O(1, -50, 13, '#8d8a86', 2.4, 14) +
    L('M-9 -56Q1 -50 11 -56M-10 -48Q1 -42 12 -48M-4 -63V-38M6 -63V-38', 1.4, 0.5),
  STICK = L('M44 -34L-32 0', 7, 1) + L('M44 -34L-32 0', 4, 1, '#c99a5a') + O(-34, 1, 8, '#fbf1da', 2.2);
const plays = { bend: 1, form: 'd', thing: '' };
// somebody in the audience raises a cup: the arm comes from below
const cheers = (c, n, i, x, y, k) => {
  const f = /[pgmt]/.test(c.own) ? 'p' : 'd',
    [a, b] = fit(c, f, i),
    turned = (s) => s && `<g transform="rotate(${f === 'p' ? 56 : 48} 0 -30)">${s}</g>`;
  return pt(n, x, y, turned(a) + cup(f, c.ware, { band: c.band }) + turned(b), 0, k);
};
const booth = (c, x, w, a, inner = '') =>
  `<g transform="translate(${x} 0)">${L(`M6 62V286M${w - 6} 62V286`, 7, 1) + L(`M6 62V286M${w - 6} 62V286`, 4, 1, WOOD) + inner + P(`M-4 214H${w + 4}V227H-4Z`, '#a8713f', 2) + P(`M2 227H${w - 2}V288H2Z`, '#c08a58', 2) + strip(c, 4, 238, w - 8, 17) + Pieces.awning(-6, 26, w + 12, 38, a, CREAM, Math.round(w / 24)) + P(`M-10 20H${w + 10}V30H-10Z`, '#6b4a2f', 1.9)}</g>`;
const heads = (n, y = 312, k = 1.35, x0 = 44, dx = 98) =>
  N(n, (i) =>
    pt(
      'a' + i,
      x0 + i * dx,
      y,
      `<g transform="scale(${k})">${P('M-26 40Q-28 4 0 2Q28 4 26 40Z', i % 2 ? '#3a2a26' : '#4a332c', 1.8) + O(0, -12, 13, '#2f211c', 1.7, 15)}</g>`,
    ),
  );
const curtain = (D) =>
  F('M0 0H480V300H0Z', D) +
  N(8, (i) =>
    F(`M${i * 68 - 20} 0H${i * 68 + 14}Q${i * 68 + 6} 110 ${i * 68 + 14} 214H${i * 68 - 20}Z`, mix(D, '#ffffff', 0.08)),
  );
const bulbs = (n, x0, y0, x1, y1, sag, m) => {
  const pos = (t) => [lerp(x0, x1, t), lerp(y0, y1, t) + sag * 4 * t * (1 - t)];
  return (
    `<path d="${N(m + 1, (i) => {
      const [x, y] = pos(i / m);
      return `${i ? 'L' : 'M'}${q(x)} ${q(y)}`;
    })}" fill="none" stroke="${INK}" stroke-width="1.8"/>` +
    N(m, (i) => {
      const [x, y] = pos((i + 0.5) / m);
      return pt(n + i, x, y + 8, `<circle r="15" fill="#ffd98a" opacity=".22"/>` + O(0, 0, 5.5, '#ffe9ab', 1.3, 7));
    })
  );
};
const bag = (x, y, k, a) =>
  at(
    x,
    y,
    k,
    P('M-26 0L-24 -62Q0 -72 24 -62L26 0Z', a, 2) +
      F('M-24 -62Q0 -72 24 -62L24 -52Q0 -62 -24 -52Z', '#ffffff55') +
      `<g transform="translate(0 -26)">${O(0, 0, 14, CREAM, 1.5)}${icon('bean', '#8a4a22', 0.72)}</g>`,
  );
const cups = (c, x, y, n, k = 0.32) => N(n, (i) => at(x + i * 42 * k, y, k, cup(c.own, c.ware, { band: c.band })));
const guest = (c, i, x, o = {}) =>
  stand(c, i, x, { bend: 1, thing: at(0, 0, 0.55, cup(c.own, c.ware, { band: c.band })), rest: 4, ...o });

export const FEST = {
  fair: {
    t: 6,
    still: 0.5,
    bg: 'street',
    draw: (c, o) =>
      o.v === 1
        ? `<rect width="480" height="300" fill="#26325a" opacity=".5"/>` +
          bulbs('f', -10, 20, 250, 16, 22, 9) +
          bulbs('e', 230, 16, 490, 20, 22, 9) +
          booth(
            c,
            168,
            144,
            c.A[1],
            `<rect x="6" y="62" width="132" height="152" fill="#ffd98a" opacity=".3"/>` +
              who(c, 4, 60, { n: 'h1', y: 216, k: 0.92 }) +
              at(112, 214, 0.55, ON.espresso(c.A[0], 2005)[1]),
          ) +
          stand(c, 5, 60, { n: 'h2', k: 0.8 }) +
          [
            [104, 284],
            [392, 284],
          ]
            .map(
              ([x, y]) =>
                at(x, y, 1, L('M0 0V-66M-16 0H16', 5, 1, '#6b4a2f') + O(0, -68, 32, '#c08a58', 1.9, 8)) +
                cups(c, x - 7, y - 68, 2),
            )
            .join('') +
          guest(c, 1, 146, { n: 'a', flip: 1 }) +
          guest(c, 2, 350, { n: 'b' }) +
          stand(c, 3, 436, { n: 'w', k: 0.78, flip: 1 })
        : o.v === 2
          ? `<path d="M240 -34L-40 70V96H520V70Z" fill="${CREAM}" stroke="${INK}" stroke-width="2"/>` +
            N(5, (i) => F(`M240 -34L${-40 + i * 124} ${70}V96H${22 + i * 124}V70Z`, c.A[i % 2])) +
            L('M-40 70H520M-40 96H520', 1.8, 1) +
            N(14, (i) =>
              P(`M${-40 + i * 40} 96H${i * 40}Q${i * 40 - 20} 116 ${-40 + i * 40} 96Z`, i % 2 ? c.A[0] : CREAM, 1.5),
            ) +
            L('M26 100V290M454 100V290', 7, 1) +
            L('M26 100V290M454 100V290', 4, 1, WOOD) +
            who(c, 5, 118, { n: 'h1', y: 214, k: 0.92 }) +
            who(c, 4, 362, { n: 'h2', y: 214, k: 0.92, flip: 1 }) +
            P('M52 212H428V226H52Z', '#a8713f', 2) +
            P('M60 226H420V290H60Z', '#c08a58', 2) +
            strip(c, 62, 238, 356, 18) +
            bag(196, 212, 0.72, c.A[0]) +
            bag(236, 212, 0.8, c.A[1]) +
            bag(276, 212, 0.72, GOLD) +
            cups(c, 70, 211, 2) +
            cups(c, 402, 211, 1) +
            guest(c, 2, 176, { n: 'a', y: 296 }) +
            guest(c, 3, 306, { n: 'b', flip: 1, y: 296 }) +
            stand(c, 1, 240, { n: 'w', k: 0.74, y: 292 })
          : pt('bl', 412, 70, `<g transform="scale(.62) translate(-55 -80)">${Pieces.balloon(c.A[0])[2]}</g>`) +
            booth(
              c,
              8,
              134,
              c.A[0],
              who(c, 0, 68, { n: 'h1', y: 216, k: 0.92 }) + at(110, 214, 0.55, ON.espresso(c.A[1], 2005)[1]),
            ) +
            booth(c, 330, 130, c.A[1], who(c, 5, 64, { n: 'h2', y: 216, k: 0.92 })) +
            cups(c, 356, 213, 5) +
            flags(c, 'f', -8, 8, 488, 8, 30) +
            guest(c, 1, 196, { n: 'a' }) +
            guest(c, 2, 286, { n: 'b', flip: 1 }) +
            stand(c, 3, 242, { n: 'w', k: 0.7, y: 272 }),
    move(g, p, c, o) {
      if (o.v === 1)
        for (let i = 0; i < 9; i++) {
          g('f' + i, { r: 9 * Math.sin(p * 12.6 + i) });
          g('e' + i, { r: 9 * Math.sin(p * 12.6 + i + 2) });
        }
      else swing(g, 'f', 19, p);
      g('bl', { x: -150 * p, y: -30 * Math.sin(p * Math.PI) });
      lift(g, 'a', blip(p, 0.16, 0.5, 0.1));
      lift(g, 'b', blip(p, 0.42, 0.78, 0.1));
      g('w', { x: lerp(260, -290, p), y: -2 * Math.abs(wob(p, 9)) });
      g('h1', { r: wob(p, 2) * 1.5 });
      g('h2', { r: wob(p + 0.3, 2) * 1.5 });
    },
  },
  cup: {
    t: 5.5,
    still: 0.72,
    draw: (c, o) => {
      const D = mix(c.A[0], '#2a1a12', 0.35);
      if (o.v)
        return (
          curtain(mix(c.A[1], '#2a1a12', 0.45)) +
          strip(c, 0, 0, 480, 18) +
          P('M-10 236H490V306H-10Z', '#a8713f', 2.2) +
          '<path d="M150 -10L40 250H300Z" fill="#ffe9b0" opacity=".2"/>' +
          P('M186 34H294V92H186Z', '#2a1a12', 2.2) +
          words(240, 74, '5:00', 34, '#f3cf6a').replace('<text', '<text data-a="tm" data-b="0,0,0,1"') +
          who(c, 0, 128, { n: 'h1', y: 214, k: 1.02 }) +
          P('M36 212H266V226H36Z', '#a8713f', 2) +
          P('M44 226H258V292H44Z', '#c08a58', 2) +
          strip(c, 46, 238, 210, 18) +
          at(206, 212, 0.78, ON.espresso(c.A[0], 2005)[1]) +
          who(c, 2, 326, { n: 'p2', y: 222, k: 0.86, flip: 1 }) +
          who(c, 3, 386, { n: 'p1', y: 222, k: 0.86, flip: 1 }) +
          who(c, 4, 444, { n: 'p3', y: 222, k: 0.86, flip: 1 }) +
          P('M290 222H490V234H290Z', '#e9dcc0', 2) +
          P('M296 234H490V292H296Z', '#fbf1d8', 2) +
          ['8', '9', '9']
            .map((t, i) =>
              pt('s' + i, 326 + i * 59, 222, P('M-19 -34H19V0H-19Z', '#fffaf0', 1.9) + words(0, -8, t, 25), 0, 1, 0),
            )
            .join('') +
          pt('u', 84, 211, at(0, 0, 0.42, cup(c.own, c.ware, { band: c.band })))
        );
      return (
        F('M0 0H480V300H0Z', '#e9d6a8') +
        N(9, (i) =>
          F(
            `M${i * 60 - 30} 0H${i * 60 + 12}Q${i * 60 + 4} 120 ${i * 60 + 12} 236H${i * 60 - 30}Z`,
            i % 2 ? D : mix(D, '#ffffff', 0.07),
          ),
        ) +
        F('M0 0H480V26H0Z', mix(D, '#ffffff', 0.12)) +
        strip(c, 0, 4, 480, 18) +
        [
          [86, -8],
          [394, 8],
        ]
          .map(([x, r]) => `<path d="M${x} 24L${x + r * 4 - 60} 240H${x + r * 4 + 60}Z" fill="#fff2c4" opacity=".16"/>`)
          .join('') +
        P('M-10 236H490V306H-10Z', '#a8713f', 2.2) +
        L('M-10 252H490M-10 276H490M120 236L90 300M360 236L390 300', 1.3, 0.35) +
        stand(c, 2, 142, { n: 'p2', y: 224, k: 0.66 }) +
        stand(c, 3, 338, { n: 'p3', y: 232, k: 0.66 }) +
        `<g transform="translate(94 168) scale(.7)">${Pieces.podium(c.A[0])[2]}</g>` +
        stand(c, 1, 240, { n: 'p1', y: 182, k: 0.68, arm: 30, thing: TROPHY(0.95) }) +
        confetti(c, 22)
      );
    },
    move(g, p, c, o) {
      if (o.v) {
        const k = Math.max(0, 1 - p / 0.6),
          t = Math.round(k * 300);
        g.text('tm', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`);
        const e = span(p, 0.3, 0.56);
        g('u', { x: 226 * e, y: 14 * e - 34 * Math.sin(e * Math.PI) });
        g('h1', { r: 3 * wob(p, 3) * (1 - e) });
        [0, 1, 2].forEach((i) => {
          const v = blip(p, 0.64 + i * 0.06, 1.2);
          g('s' + i, { y: -46 * v, s: 0.7 + 0.3 * v, o: v });
          g(['p2', 'p1', 'p3'][i], { r: 1.5 * wob(p + i * 0.2, 2) });
        });
        return;
      }
      const e = span(p, 0.16, 0.42),
        j = Math.max(0, wob(p, 5)) * blip(p, 0.42, 0.98);
      g('p1A', { r: -104 * e - 4 * j });
      g('p1', { y: -7 * j });
      g('p2', { y: -3 * Math.max(0, wob(p + 0.1, 4)) * blip(p, 0.4, 0.95), r: wob(p, 3) * 1.2 });
      g('p3', { y: -3 * Math.max(0, wob(p + 0.24, 4)) * blip(p, 0.4, 0.95), r: wob(p + 0.4, 3) * 1.2 });
      rain(g, 22, p, 0.34);
    },
  },
  art: {
    t: 6,
    still: 0.78,
    near: 1,
    bg: 'cafe',
    draw: (c) =>
      `<g transform="translate(262 196)">${O(0, 10, 196, '#f3ead6', 2, 76) + O(0, 6, 148, '#e9dcc0', 1.4, 55) + O(0, 0, 124, c.ware, 2.4, 72) + O(0, 0, 112, '#8a5230', 1.8, 63) + O(0, 0, 100, '#a8703c', 0, 55)}</g>` +
      pt(
        'ht',
        262,
        200,
        F('M0 44C-74 14 -58 -40 -16 -34C-6 -33 0 -24 0 -20C0 -24 6 -33 16 -34C58 -40 74 14 0 44Z', '#fff6e2') +
          `<path d="M0 32C-50 10 -44 -22 -17 -20C-6 -19 0 -10 0 -6C0 -10 6 -19 17 -20C44 -22 50 10 0 32Z" fill="none" stroke="#c08a52" stroke-width="5" opacity=".75"/>` +
          `<path d="M0 18C-26 6 -24 -9 -11 -8C-4 -7 0 -1 0 2C0 -1 4 -7 11 -8C24 -9 26 6 0 18Z" fill="none" stroke="#c08a52" stroke-width="4" opacity=".6"/>`,
        0,
        1,
        0,
      ) +
      line('st', 8, '#fffaf0') +
      pt('jug', 206, 92, at(-27, 6, 1, paw(c, 'mug', 0, at(-12, 0, 1, mirror(jug())))), 0, 1.5),
    move(g, p) {
      const e = blip(p, 0.06, 0.78, 0.12),
        a = 46 * e,
        X = 206 + 26 * e,
        Y = 92 + 14 * e,
        r = (a * Math.PI) / 180,
        sx = X + (34 * Math.cos(r) + 25 * Math.sin(r)) * 1.5,
        sy = Y + (34 * Math.sin(r) - 25 * Math.cos(r)) * 1.5,
        u = wob(p, 7) * blip(p, 0.2, 0.6) * 9;
      g('jug', { x: 26 * e + u, y: 14 * e, r: a });
      g.stream('st', e > 0.8 ? [sx + u, sy, 262 + u * 0.5, 200] : null);
      const f = span(p, 0.2, 0.72);
      g('ht', { s: Math.max(0.02, f), o: f > 0.02 ? 1 : 0, y: 10 * (1 - f) });
    },
  },
  taste: {
    t: 6,
    still: 0.5,
    near: 1,
    draw: (c) => {
      const X = [70, 176, 282, 388];
      return (
        table(c) +
        X.map(
          (x, i) =>
            at(x, 256, 1.25, cup('b', '#fbf6ea', { drink: ['#3f200f', '#4f2a14', '#5a2f16', '#442210'][i] })) +
            pt('s' + i, x, 256 - 38 * 1.25 - 6, steam(0, 0, 1, 0.9), 0, 1, 0.7),
        ).join('') +
        X.map((x, i) =>
          pt(
            't' + i,
            x,
            150,
            P('M-23 -16H23V16H-23Z', '#fffaf0', 1.8) +
              `<g transform="scale(.8)">${icon(i === 2 ? 'heart' : 'yes', i === 2 ? '#a5382b' : '#3f7a4a', 1)}</g>`,
            0,
            1,
            0,
          ),
        ).join('') +
        pt('sp', 70, 176, spooned(c, pt('dr', -6, 1, O(0, 0, 8.5, '#5a2f16', 0, 4.6), 0, 1, 0)), 0, 1.3) +
        X.map((x, i) => at(x, 285, 1, P('M-16 -11H16V11H-16Z', '#fffaf0', 1.5) + words(0, 6, 'ABCD'[i], 16))).join('')
      );
    },
    move(g, p) {
      const u = clamp(p / 0.97) * 4,
        i = Math.min(3, Math.floor(u)),
        f = u - i,
        x = lerp(i ? (i - 1) * 106 : -40, i * 106, smooth(0, 0.28, f)),
        d = smooth(0.28, 0.44, f) * (1 - smooth(0.5, 0.66, f));
      g('sp', { x, y: 34 * d - 26 * smooth(0.62, 0.9, f) + (i ? 26 * (1 - smooth(0, 0.2, f)) * -1 : 0) });
      g('dr', { o: f > 0.46 ? 1 : 0 });
      for (let j = 0; j < 4; j++) {
        const v = j < i ? 1 : j > i ? 0 : smooth(0.72, 0.9, f);
        g('t' + j, { s: 0.5 + 0.5 * v, o: v });
      }
    },
  },
  expo: {
    t: 6.5,
    still: 0.45,
    draw: (c, o) =>
      o.v
        ? curtain(mix(c.A[0], '#2a1a12', 0.5)) +
          strip(c, 0, 0, 480, 18) +
          P('M140 40H400V176H140Z', '#fffaf0', 2.6) +
          pt('s0', 270, 108, at(0, 6, 2.7, icon('bean', '#8a4a22', 1))) +
          pt('s1', 270, 108, `<g transform="scale(2.5)">${icon('cup', '#8a4a22', 1)}</g>`, 0, 1, 0) +
          pt(
            's2',
            270,
            108,
            N(5, (i) => P(`M${-78 + i * 34} 50V${30 - i * 17}h22V50Z`, i % 2 ? c.A[1] : c.A[0], 1.7)) +
              L('M-90 50H92', 2.4, 1),
            0,
            1,
            0,
          ) +
          P('M-10 222H490V306H-10Z', '#8a5636', 2.2) +
          P('M-10 214H490V228H-10Z', '#b98352', 2) +
          stand(c, 0, 82, { n: 'h1', y: 216, k: 0.88, arm: -8 }) +
          P('M36 142H92L86 216H42Z', '#a8713f', 2) +
          `<g transform="translate(64 176)">${icon('bean', CREAM, 0.8)}</g>` +
          heads(5)
        : F('M0 0H480V300H0Z', '#ecdcb6') +
          F('M0 0H480V120H0Z', '#d9c79a') +
          L('M-10 92Q240 -34 490 92M-10 110Q240 -14 490 110', 4, 0.8, '#8a7a5a') +
          L(
            N(17, (i) => {
              const t = i / 16,
                x = -10 + 500 * t,
                y = 92 - 4 * 63 * t * (1 - t);
              return `M${q(x)} ${q(y)}L${q(x + 15)} ${q(y + 18)}L${q(x + 31)} ${q(y - (t < 0.5 ? 5 : -5))}`;
            }),
            2,
            0.55,
            '#8a7a5a',
          ) +
          P('M-10 236H490V306H-10Z', '#cbb58a', 1.8) +
          L('M-10 262H490M80 236L30 300M200 236L180 300M280 236L300 300M400 236L450 300', 1.2, 0.3) +
          [120, 240, 360]
            .map((x, i) =>
              pt(
                'bn' + i,
                x,
                58,
                P('M-25 0H25V66L0 54L-25 66Z', [c.A[0], CREAM, c.A[1]][i], 1.9) +
                  `<g transform="translate(0 28)">${icon(['bean', 'cup', 'bean'][i], i === 1 ? '#8a4a22' : '#5a3420', 1.1)}</g>`,
              ),
            )
            .join('') +
          booth(
            c,
            14,
            150,
            c.A[0],
            who(c, 0, 48, { n: 'h1', y: 216, k: 0.9 }) + at(106, 214, 0.72, ON.espresso(c.A[0], 2005)[1]),
          ) +
          booth(
            c,
            316,
            150,
            c.A[1],
            who(c, 4, 98, { n: 'h2', y: 216, k: 0.9, flip: 1 }) +
              [24, 58]
                .map((x) =>
                  at(
                    x,
                    214,
                    0.5,
                    P('M-30 0L-26 -70Q0 -84 26 -70L30 0Z', '#d0a56a', 2.6) + P('M-14 -72Q0 -92 14 -72', 'none', 2.6),
                  ),
                )
                .join(''),
          ) +
          stand(c, 1, 226, { n: 'a', k: 0.8 }) +
          stand(c, 2, 292, { n: 'b', k: 0.76, y: 280, flip: 1 }) +
          stand(c, 3, 180, { n: 'd', k: 0.72, y: 276 }),
    move(g, p, c, o) {
      if (o.v) {
        const u = p * 3;
        [0, 1, 2].forEach((i) => {
          const e = i === 0 ? 1 - smooth(0.9, 1, u) : blip(u, i, i === 2 ? 4 : i + 1, 0.1);
          g('s' + i, { o: e, s: 0.9 + 0.1 * e });
        });
        g('h1', { r: 1.5 * wob(p, 2) });
        g('h1A', { r: -26 + 16 * wob(p, 3) });
        for (let i = 0; i < 5; i++) g('a' + i, { x: 2 * wob(p + i * 0.2, 1), y: -2 * Math.abs(wob(p + i * 0.13, 2)) });
        return;
      }
      [0, 1, 2].forEach((i) => g('bn' + i, { r: 3 * wob(p + i * 0.15, 3) }));
      g('a', { x: lerp(-190, 170, p), y: -2.5 * Math.abs(wob(p, 9)) });
      g('b', { x: lerp(150, -210, p), y: -2.5 * Math.abs(wob(p, 8)) });
      g('d', { x: 6 * wob(p, 1), r: wob(p, 2) });
      g('h1', { r: wob(p, 2) * 1.5 });
      g('h2', { r: -wob(p, 2) * 1.5 });
    },
  },
  cday: {
    t: 5.5,
    still: 0.8,
    near: 1,
    draw: (c, o) => {
      const pg = (n, m, d) =>
        P('M-66 0H66V128H-66Z', '#fffaf0', 2.2) +
        P('M-66 0H66V36H-66Z', c.A[0], 2.2) +
        words(0, 25, m, 21, CREAM) +
        (d ? words(0, 104, d, 66) : `<g transform="translate(-2 84)">${icon('cup', '#8a4a22', 2.6)}</g>`);
      return (
        table(c) +
        `<g transform="translate(152 92)">${P('M-66 8H66V140H-66Z', '#e6d5ab', 2)}</g>` +
        pt('new', 152, 92, pg(0, o.m || 'OCT', o.d ?? '1')) +
        pt('old', 152, 92, pg(0, o.m0 || 'SEP', o.d0 ?? '30')) +
        L('M112 84V102M192 84V102', 7, 1, '#6b4a2f') +
        pt(
          'cup',
          346,
          262,
          cup(c.own, c.ware, { band: c.band, saucer: /[bdg]/.test(c.own) }) + steam(0, -58, 2, 0.9),
          0,
          1.7,
        ) +
        bubble('ht', 372, 134, '*heart', 1) +
        confetti(c, 18)
      );
    },
    move(g, p) {
      const a = span(p, 0.16, 0.4);
      g('old', { r: 34 * a, x: 46 * a, y: 230 * a * a, o: 1 - span(p, 0.34, 0.42) });
      g('new', { s: 1 + 0.05 * blip(p, 0.36, 0.56, 0.08) });
      g('cup', { y: -10 * Math.max(0, wob(p, 4)) * blip(p, 0.42, 0.8), s: 1 + 0.03 * blip(p, 0.42, 0.8) });
      const e = blip(p, 0.5, 1.2);
      g('ht', { s: 0.6 + 0.4 * e, o: e });
      rain(g, 18, p, 0.38);
    },
  },
  music: {
    t: 6,
    still: 0.4,
    draw: (c) => {
      const D = mix(c.A[1], '#2a1a12', 0.45);
      return (
        F('M0 0H480V300H0Z', D) +
        N(8, (i) =>
          F(
            `M${i * 68 - 20} 0H${i * 68 + 14}Q${i * 68 + 6} 110 ${i * 68 + 14} 214H${i * 68 - 20}Z`,
            mix(D, '#ffffff', 0.08),
          ),
        ) +
        '<path d="M240 -10L120 218H360Z" fill="#ffe9b0" opacity=".28"/>' +
        flags(c, 'f', -8, 6, 488, 6, 24) +
        P('M58 208H422V226H58Z', '#b98352', 2.2) +
        P('M66 226H414V306H66Z', '#8a5636', 2.2) +
        stand(c, 5, 136, { ...plays, n: 'd', y: 212, k: 0.78, thing: STICK, wear: [['drum', c.A[0]]] }) +
        stand(c, 0, 234, { n: 's', y: 212, k: 0.82, bend: 1, form: 'h', thing: at(0, 0, 0.6, MIC) }) +
        stand(c, 3, 342, { ...plays, n: 'h', y: 212, k: 0.78, flip: 1, wear: [['guitar', '#c9874a']] }) +
        [0, 1, 2, 3].map((i) => pt('n' + i, 268 + i * 9, 88, icon('note', '#f3cf6a', 1.1), 0, 1, 0)).join('') +
        heads(5) +
        cheers(c, 'u1', 1, 180, 292, 0.66) +
        cheers(c, 'u2', 2, 376, 296, 0.66)
      );
    },
    move(g, p) {
      swing(g, 'f', 19, p, 7);
      g('s', { r: 3 * wob(p, 3) });
      lift(g, 's', 0.8 + 0.08 * wob(p, 3));
      g('h', { r: -2 * wob(p, 3) });
      lift(g, 'h', 0.05 + 0.05 * wob(p, 12));
      g('d', { r: 1.5 * wob(p, 3) });
      lift(g, 'd', 0.12 * Math.abs(wob(p, 9)));
      [0, 1, 2, 3].forEach((i) => {
        const u = (p * 2 + i / 4) % 1;
        g('n' + i, { x: 8 * u + 7 * Math.sin(u * 12), y: -84 * u, o: Math.sin(u * Math.PI) });
      });
      for (let i = 0; i < 5; i++) g('a' + i, { x: 6 * wob(p + i * 0.07, 3), y: -4 * Math.abs(wob(p + i * 0.05, 3)) });
      g('u1', { y: -30 * blip(p, 0.2, 0.8, 0.12) + 4 * wob(p, 6), x: 6 * wob(p, 3) });
      g('u2', { y: -30 * blip(p, 0.3, 0.9, 0.12) - 4 * wob(p, 6), x: 6 * wob(p + 0.1, 3) });
    },
  },
  parade: {
    t: 6.5,
    still: 0.5,
    bg: 'street',
    draw: (c) =>
      `<rect width="480" height="300" fill="#26325a" opacity=".42"/>` +
      [
        [110, 62, 0],
        [246, 44, 1],
        [384, 70, 2],
      ]
        .map(([x, y, i]) =>
          pt(
            'w' + i,
            x,
            y,
            N(12, (j) => {
              const a = (j / 12) * 6.283;
              return (
                L(
                  `M${q(Math.cos(a) * 14)} ${q(Math.sin(a) * 14)}L${q(Math.cos(a) * 40)} ${q(Math.sin(a) * 40)}`,
                  4,
                  1,
                  [GOLD, '#f3a08a', '#a9d3c4'][i],
                ) + `<circle cx="${q(Math.cos(a) * 47)}" cy="${q(Math.sin(a) * 47)}" r="3" fill="${CREAM}"/>`
              );
            }),
            0,
            1,
            0,
          ),
        )
        .join('') +
      flags(c, 'f', -8, 96, 488, 96, 26) +
      [0, 1, 2, 3, 4]
        .map((i) =>
          stand(c, i, 20 + i * 104, {
            n: 'p' + i,
            k: 0.92,
            y: 292,
            ...[
              { arm: -46, hold: 'flag' },
              { ...plays, flip: 1, wear: [['guitar', '#c9874a']] },
              { ...plays, thing: STICK, wear: [['drum', c.A[0]]] },
              { arm: -40, hold: 'lamp' },
              { arm: -46, hold: 'flag' },
            ][i],
          }),
        )
        .join(''),
    move(g, p) {
      swing(g, 'f', 19, p);
      for (let i = 0; i < 5; i++) {
        g('p' + i, { x: lerp(-60, 60, p), y: -5 * Math.abs(wob(p + i * 0.06, 8)) });
        if (i === 1) lift(g, 'p1', 0.05 + 0.05 * wob(p, 14));
        else if (i === 2) lift(g, 'p2', 0.13 * Math.abs(wob(p, 8)));
        else g(`p${i}A`, { r: 7 * wob(p + i * 0.1, 4) });
      }
      [0, 1, 2].forEach((i) => {
        const u = (p * 2.5 + i * 0.37) % 1;
        g('w' + i, { s: 0.2 + 1.1 * Math.sqrt(u), o: u < 0.08 ? u / 0.08 : 1 - smooth(0.55, 1, u) });
      });
    },
  },
  school: {
    t: 6,
    still: 0.5,
    near: 1,
    bg: 'cafe',
    draw: (c) =>
      who(c, 0, 344, { n: 'a', flip: 1 }) +
      who(c, 2, 432, { n: 'b', flip: 1 }) +
      table(c) +
      line('st', 4, '#cfe6ea') +
      at(262, 262, 1.15, cup('g', '', { fill: 0 })) +
      pt('lv', 262, 262, cup('g', '', { cut: 1, fill: 0 }), 0, 1.15) +
      at(
        262,
        178,
        1.25,
        P('M-34 -30H34L14 4H-14Z', '#fbf6ea', 2) +
          F('M-25 -24H25L15 -8H-15Z', '#5a2f16') +
          P('M-22 4H22V9H-22Z', '#e9dcc0', 1.7) +
          L('M33 -26Q50 -20 26 -8', 5, 1) +
          L('M33 -26Q50 -20 26 -8', 2.6, 1, '#fbf6ea'),
      ) +
      line('dp', 3, COFFEE) +
      pt('pot', 96, 62, heldPot(c, 1.5, 'kettle')) +
      bubble('q', 324, 84, '*ask', -1) +
      bubble('y', 414, 84, '*yes', -1, '#3f7a4a'),
    move(g, p, c) {
      const e = blip(p, 0.06, 0.74, 0.13);
      pour(g, 'pot', c, e, [256 + 9 * wob(p, 4), 160, 140], { kind: 'kettle', K: 1.5, lift: 24 });
      g.path('dp', p > 0.24 && p < 0.9 && (p * 16) % 1 < 0.6 ? 'M262 190V250' : null);
      g.level('lv', 0.62 * span(p, 0.24, 0.9));
      const s = (n, a, b) => {
        const v = blip(p, a, b, 0.05);
        g(n, { s: 0.6 + 0.4 * v, o: v });
      };
      s('q', 0.12, 0.42);
      s('y', 0.5, 0.86);
      g('a', { r: wob(p, 2) * 1.2 });
      g('b', { r: wob(p + 0.3, 2) * 1.2 });
    },
  },
};
Object.assign(acts(), FEST);
