// What carried coffee, by land and by water, as the research names it for that country and century.
// land(spec, A, year) is { art, lift, legs, limb, wheels, puff }: legs and wheels are parts of
// their own, so that they can move.
// boat(spec, A, year) is [width, height, drawing], its keel under the waves. Everything faces
// right.
import * as P from './cutouts.js';
import { mix } from './people.js';
import { cover } from '../art/coffee-heaps.js';

const INK = '#3a2415',
  GOLD = '#d3a04a',
  WOOD = '#8f5d37',
  DARK = '#5d3820',
  CREAM = '#f3e3bf',
  f1 = (n) => (+n).toFixed(1);
const S = (d, f, w = 2, x = '') =>
  `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const L = (d, w = 1.3, o = 0.7, c = INK) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const F = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
const R = (x, y, w, h, f, r = 0, sw = 1.8) =>
  `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`;
const O = (x, y, r, f, sw = 1.8, ry) =>
  `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(ry ?? r)}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`;
const T = (x, y, k, s, r = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${k})">${s}</g>`;
const N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const dk = (c, k = 0.25) => mix(c, '#2a1a12', k),
  lt = (c, k = 0.3) => mix(c, '#fff6e0', k);

// ---- loads
const LOAD = {
  sack: (i) => P.sack(i)[2],
  basket: () =>
    S('M8 26H68L60 80H16Z', '#c79a5c', 2) +
    L('M10 38H66M12 50H64M14 62H62M22 27L28 79M38 27V79M54 27L48 79', 1.2, 0.5) +
    S('M6 20H70V30H6Z', '#a87a44', 1.8) +
    cover(38, 21, 34),
  bale: () =>
    S('M6 34Q38 20 70 34V76Q38 86 6 76Z', '#c9b08a', 2) +
    L('M24 28V80M52 28V80M6 54Q38 62 70 54', 2.4, 0.75, '#7a5232'),
  crate: () => R(6, 26, 64, 54, '#b98b52', 2, 2) + L('M6 44H70M6 62H70M14 28L62 78', 1.6, 0.6),
};
const load = (k, x, y, s, i = 0) => T(x, y, s, (LOAD[k] || LOAD.sack)(i));
const pile = (k, x, y, n, s = 0.7) =>
  N(n, (i) => load(k, x + (i % 3) * 78 * s * 0.82 + (i > 2 ? 30 * s : 0), y - (i > 2 ? 52 * s : 0), s, i));

// ---- beasts: body without legs, where the legs hang, and one leg
const BEAST = {
  horse: (c, l) => ({
    w: 260,
    art:
      S('M38 86C24 92 20 112 26 136C33 130 40 112 44 98Z', dk(c, 0.5), 1.8) +
      S(
        'M36 84C38 62 62 56 96 60C128 62 150 58 164 46C176 34 186 16 204 8L209 -4L216 10C232 18 246 36 248 46C247 56 236 58 226 52C220 50 214 50 210 52C204 66 198 84 186 104C176 118 150 118 120 116C92 118 62 122 46 110C38 104 35 94 36 84Z',
        c,
        2.3,
      ) +
      S('M210 4C190 10 172 34 158 52L172 56C186 46 198 28 214 14Z', dk(c, 0.5), 1.7) +
      O(226, 30, 2.1, INK, 0) +
      L('M216 20L232 46M222 52L206 36', 1.8, 0.8, '#5a3822'),
    legs: [
      [56, 108],
      [78, 112],
      [166, 110],
      [186, 100],
    ],
    limb: [17, 84, c],
    sad: [98, 56],
  }),
  mule: (c, l, k = 1) => ({
    w: 250,
    art:
      S(
        'M28 74C28 50 52 44 90 46H150C172 42 184 22 200 10L196 -14L208 6L216 -12L217 13C232 20 242 36 240 48C236 58 220 52 212 48C200 60 198 92 180 104C140 116 70 116 44 104C32 96 28 86 28 74Z',
        c,
        2.3,
      ) +
      S('M204 12C190 18 176 32 162 44L170 48C184 40 196 30 208 20Z', dk(c, 0.45), 1.4) +
      F('M230 38q10 4 9 12-8 6-18 0z', lt(c, 0.45)) +
      L('M28 70q-14 12-9 42', 3, 0.9, dk(c, 0.5)) +
      O(222, 28, 2, INK, 0) +
      L('M214 20L230 44', 1.6, 0.8, '#5a3822'),
    legs: [
      [54, 96],
      [74, 98],
      [158, 98],
      [178, 94],
    ],
    limb: [17, 72, c],
    sad: [92, 44],
  }),
  ox: (c, l, k) => ({
    w: 268,
    art:
      S('M30 74C24 92 26 112 24 130L31 130C36 110 38 96 42 84Z', dk(c, 0.3), 1.7) +
      S(
        `M30 74C32 54 60 50 100 52C126 52 ${k === 'zebu' ? '138 48 146 26C160 20 172 30 176 46' : '150 42 168 44'}C186 46 200 38 214 40C234 40 248 50 248 64C247 76 234 82 222 80C212 82 206 86 200 94C196 110 180 118 160 120C120 126 76 124 50 116C36 110 29 92 30 74Z`,
        c,
        2.4,
      ) +
      S('M176 84Q188 112 176 126Q166 120 160 104Z', lt(c, 0.15), 1.5) +
      (k === 'buffalo'
        ? S(
            'M210 42C190 34 176 20 182 10C192 22 206 28 220 36ZM222 40C226 24 222 10 212 4C228 8 236 26 232 42Z',
            '#4a4038',
            1.7,
          )
        : S(
            'M212 42C202 30 206 14 218 8C214 20 218 30 224 40ZM224 40C224 26 234 16 246 16C238 24 234 32 234 42Z',
            '#efe2c4',
            1.7,
          )) +
      O(228, 56, 2.2, INK, 0) +
      S('M204 46q-12 0 -16 8 10 6 18 0z', dk(c, 0.15), 1.4) +
      F('M240 58q8 4 6 14-8 6-14 2z', lt(c, 0.4)),
    legs: [
      [56, 112],
      [80, 116],
      [164, 114],
      [184, 106],
    ],
    limb: [21, 72, c],
    sad: [104, 50],
  }),
  camel: (c) => {
    const a = P.camel('#a5382b')[2];
    return {
      w: 320,
      art: a.replaceAll('#c79a5e', c),
      legs: [
        [70, 142],
        [100, 146],
        [208, 142],
        [238, 138],
      ],
      limb: [22, 78, c],
      sad: null,
    };
  },
  bactrian: (c, l) => ({
    w: 320,
    art:
      S(
        'M32 122C22 98 38 74 62 70C72 66 72 40 88 32C104 36 106 62 124 68C138 70 140 66 146 44C158 30 174 36 178 60C186 74 214 82 232 94C250 92 246 46 268 26C274 14 296 14 306 26C318 32 316 44 304 46L282 50C276 78 278 126 238 140C190 156 90 158 54 144C40 138 33 134 32 122Z',
        c,
        2.4,
      ) +
      S('M80 40Q88 26 98 40L100 50Q88 46 78 50ZM146 50Q158 30 174 48L176 58Q160 50 146 60Z', dk(c, 0.4), 1.5) +
      S('M250 60Q244 96 254 112Q268 96 272 62Z', dk(c, 0.35), 1.5) +
      L('M300 28h2', 3, 1) +
      load('bale', 74, 74, 0.86) +
      load('bale', 144, 78, 0.86, 1) +
      L('M34 118q-14 10-10 34', 2.4, 0.9, dk(c, 0.4)),
    legs: [
      [70, 138],
      [100, 142],
      [204, 138],
      [232, 132],
    ],
    limb: [24, 74, c],
    sad: null,
  }),
  yak: (c, l) => ({
    ...BEAST.ox(c, l, 'zebu'),
    art:
      BEAST.ox(c, l, 'zebu').art +
      S(
        'M34 96Q60 104 100 104T196 92Q194 124 186 142Q180 126 172 144Q162 128 152 146Q140 130 128 148Q116 130 104 148Q92 130 80 146Q68 128 58 142Q48 126 40 132Z',
        dk(c, 0.2),
        1.8,
      ) +
      S('M24 80Q8 104 16 142Q32 136 36 96Z', dk(c, 0.3), 1.7),
  }),
  llama: (c, l) => ({
    w: 190,
    art:
      S(
        'M26 116C22 96 40 86 68 88C96 90 120 88 128 78C134 56 130 30 136 14L132 -2L142 6L148 -6L150 12C164 16 172 26 168 34C162 40 154 38 150 38C150 62 154 92 146 118C136 136 60 140 38 132C30 130 27 124 26 116Z',
        c,
        2.3,
      ) +
      O(154, 22, 1.8, INK, 0) +
      L('M44 96q6 10 0 20M62 94q6 12 0 24M82 94q6 12 0 24M102 92q6 12 0 24M122 88q6 12 0 24', 1.4, 0.35),
    legs: [
      [48, 126],
      [64, 128],
      [116, 126],
      [132, 122],
    ],
    limb: [14, 60, c],
    sad: [78, 84],
  }),
};
BEAST.donkey = (c, l) => BEAST.mule(c, l);
BEAST.elephant = (c, l) => BEAST.ox('#8a8782', l, 'buffalo');
const packed = (b, s, A) =>
  b.sad
    ? S(
        `M${b.sad[0] - 30} ${b.sad[1] - 4}H${b.sad[0] + 32}L${b.sad[0] + 36} ${b.sad[1] + 30}H${b.sad[0] - 34}Z`,
        A,
        1.8,
      ) +
      load(s.l, b.sad[0] - 48, b.sad[1] - 16, 0.68, 1) +
      load(s.l, b.sad[0] + 4, b.sad[1] - 16, 0.68, 2) +
      L(`M${b.sad[0] - 30} ${b.sad[1] + 2}L${b.sad[0] + 34} ${b.sad[1] + 2}`, 2.4, 0.9, '#6b4a30')
    : '';

// ---- a cart behind a beast: two wheels, or four
function drawn(b, s, A, y) {
  const four = s.n === 4 || s.k === 'horsewagon',
    cw = four ? 250 : 190,
    H = 212,
    r = four ? 34 : 46,
    low = Math.max(...b.legs.map((l) => l[1])) + b.limb[1],
    dx = cw + 6,
    dy = H - low + 4,
    bed = H - r - (four ? 22 : 10),
    kind = s.l || 'sack',
    sled = s.k === 'sled';
  const cart =
    pile(kind, 26, bed - 54, four ? 5 : 3, four ? 0.74 : 0.72) +
    (sled
      ? S(
          `M8 ${H - 12}H${cw - 4}Q${cw + 14} ${H - 14} ${cw + 12} ${H - 34}L${cw + 4} ${H - 32}Q${cw + 2} ${H - 22} ${cw - 10} ${H - 22}H8Z`,
          WOOD,
          2,
        ) +
        R(20, bed + 16, cw - 50, 10, WOOD, 1, 1.8) +
        L(`M40 ${bed + 26}V${H - 20}M${cw - 60} ${bed + 26}V${H - 20}`, 5, 1, DARK)
      : R(8, bed, cw - 24, 16, WOOD, 2, 2) +
        N(four ? 8 : 6, (i) => R(12 + (i * (cw - 40)) / (four ? 7 : 5), bed - 24, 6, 26, '#a87a4c', 1, 1.5)) +
        R(6, bed - 28, cw - 22, 7, '#a87a4c', 2, 1.7)) +
    S(
      `M${cw - 20} ${bed + 6}L${dx + (b.sad?.[0] || 120) - 26} ${dy + (b.sad?.[1] || 80) + 40}l4 8L${cw - 20} ${bed + 15}Z`,
      DARK,
      1.6,
    );
  const h = b.sad
    ? L(
        `M${dx + b.sad[0] + 34} ${dy + b.sad[1] - 2}Q${dx + b.sad[0] + 48} ${dy + b.sad[1] + 30} ${dx + b.sad[0] + 26} ${dy + b.sad[1] + 52}`,
        s.k === 'oxcart' || s.k === 'ox' ? 7 : 5,
        0.95,
        s.k === 'oxcart' || s.k === 'ox' ? '#7a4a2a' : '#4a2e1c',
      )
    : '';
  return {
    art: [dx + b.w, H, cart + `<g transform="translate(${dx} ${dy})">${b.art}</g>` + h],
    lift: 0,
    legs: b.legs.map(([x, q]) => [x + dx, q + dy]),
    limb: b.limb,
    wheels: sled
      ? []
      : four
        ? [
            [48, 34, 0],
            [cw - 52, 28, 0],
          ]
        : [[cw * 0.46, r, 0]],
  };
}
// ---- motor lorries
const cab = (x, c, h = 112, H = 190) =>
  S(
    `M${x} ${H - 40}V${H - 40 - h + 16}Q${x} ${H - 40 - h} ${x + 14} ${H - 40 - h}H${x + 62}Q${x + 76} ${H - 40 - h} ${x + 82} ${H - 40 - h * 0.55}L${x + 88} ${H - 84}V${H - 40}Z`,
    c,
    2.3,
  ) +
  S(
    `M${x + 30} ${H - 40 - h + 16}H${x + 60}Q${x + 68} ${H - 40 - h + 16} ${x + 74} ${H - 40 - h * 0.5}H${x + 30}Z`,
    '#a9c6cc',
    1.7,
  ) +
  L(`M${x + 26} ${H - 40 - h + 14}V${H - 44}M${x + 8} ${H - 66}h12`, 1.5, 0.6) +
  O(x + 82, H - 62, 6, '#f3d68f', 1.7) +
  R(x + 60, H - 46, 32, 9, '#3a3634', 2, 1.4);
const MOTOR = {
  truck: (s, A, y) =>
    y < 1945
      ? {
          art: P.lorry(s.c, false),
          wheels: [
            [70, 30, 1],
            [282, 30, 1],
          ],
        }
      : y < 1990
        ? {
            art: [
              370,
              200,
              pile(s.l || 'sack', 18, 64, 5, 0.84) +
                R(8, 112, 206, 38, s.c === '#efe9da' ? '#7a8a72' : dk(s.c, 0.12), 2, 2.2) +
                L('M46 114v34M84 114v34M122 114v34M160 114v34M198 114v34', 1.6, 0.6) +
                S('M222 152V62Q222 48 238 48H278Q292 48 298 62L306 98H336Q352 100 354 118V152Z', s.c, 2.3) +
                S('M236 62H274Q282 62 288 76L292 96H236Z', '#c0d6d6', 1.8) +
                S('M312 100Q334 92 350 112', 'none', 1.5) +
                N(4, (i) => L(`M${330 + i * 6} 118v22`, 1.8, 0.7)) +
                O(338, 114, 7, '#f3d68f', 1.8) +
                S('M262 156A34 34 0 0 1 330 156Z', dk(s.c, 0.2), 1.9) +
                R(4, 148, 354, 12, '#2f2a28', 3),
            ],
            wheels: [
              [70, 32, 1],
              [296, 32, 1],
            ],
          }
        : {
            art: [
              390,
              200,
              pile(s.l || 'sack', 30, 66, 5, 0.84) +
                R(8, 116, 272, 38, dk(s.t || '#8a8d8c', 0.05), 2, 2.2) +
                L('M52 118v34M96 118v34M140 118v34M184 118v34M228 118v34', 1.6, 0.55) +
                cab(288, s.c, 116, 200) +
                R(4, 152, 376, 11, '#2f2a28', 3),
            ],
            wheels: [
              [62, 30, 1],
              [126, 30, 1],
              [334, 30, 1],
            ],
          },
  van: (s, A) => ({
    art: P.lorry(s.c === '#efe9da' ? A : s.c, true),
    wheels: [
      [76, 28, 1],
      [312, 28, 1],
    ],
  }),
  tarp: (s, A, y) => ({
    art: [
      390,
      200,
      S('M10 118V56Q14 26 44 24H248Q278 26 282 56V118Z', s.t || '#8d8a63', 2.3) +
        L('M58 25V117M108 24V118M158 24V118M208 24V118M254 26V117', 1.6, 0.45) +
        L('M12 60Q146 52 280 60', 1.3, 0.3) +
        R(8, 114, 276, 38, dk(s.c, 0.1), 2, 2.2) +
        L('M52 116v34M96 116v34M140 116v34M184 116v34M228 116v34', 1.5, 0.5) +
        cab(290, s.c, 114, 200) +
        R(4, 152, 378, 11, '#2f2a28', 3),
    ],
    wheels: [
      [62, 30, 1],
      [128, 30, 1],
      [336, 30, 1],
    ],
  }),
  artic: (s, A) => {
    const t = s.t || (s.l === 'container' ? '#a5503a' : '#e9e2cf');
    return {
      art: [
        600,
        212,
        R(8, 24, 420, 134, t, 4, 2.4) +
          (s.l === 'container'
            ? L(
                N(26, (i) => `M${22 + i * 16} 32v118`),
                1.6,
                0.32,
              )
            : L('M10 140H426', 9, 0.85, s.c === '#efe9da' ? A : s.c) +
              L(
                N(6, (i) => `M${70 + i * 62} 26v130`),
                1.1,
                0.25,
              )) +
          L('M10 32H426', 2, 0.4, '#ffffff') +
          R(250, 158, 26, 12, '#2f2a28', 1) +
          S('M444 170V58Q444 36 464 34H520Q540 36 546 60L560 110V170Z', s.c, 2.3) +
          S('M474 52H518Q530 54 534 72L540 98H474Z', '#a9c6cc', 1.8) +
          S('M448 36L464 14H520L538 40Z', s.c, 2) +
          L('M470 54V166M452 120h12', 1.6, 0.6) +
          O(550, 134, 7, '#f3d68f', 1.8) +
          R(4, 164, 566, 11, '#2f2a28', 3),
      ],
      wheels: [
        [54, 28, 1],
        [112, 28, 1],
        [170, 28, 1],
        [404, 28, 1],
        [512, 30, 1],
      ],
    };
  },
  pickup: (s) => ({
    art: [
      330,
      142,
      pile(s.l || 'sack', 22, 26, 3, 0.62) +
        S('M8 106V64H168V44Q170 26 186 24H228Q242 24 252 40L266 64L304 72Q316 76 316 92V106Z', s.c, 2.3) +
        S('M182 40H224Q234 40 240 50L248 64H182Z', '#a9c6cc', 1.7) +
        L('M8 74H166M172 66V104M216 40V104M182 78h10', 1.5, 0.5) +
        O(308, 86, 6, '#f3d68f', 1.6) +
        R(4, 102, 316, 10, '#2f2a28', 3),
    ],
    wheels: [
      [66, 25, 1],
      [262, 25, 1],
    ],
  }),
  tuk: (s) => ({
    art: [
      230,
      170,
      load('sack', 18, 38, 0.9) +
        load('sack', 66, 38, 0.9, 1) +
        R(8, 96, 128, 34, s.c, 3, 2.2) +
        S('M136 130V38Q136 26 150 26H176Q196 28 204 60L214 96V130Z', s.c, 2.3) +
        S('M150 42H172Q184 44 190 66L194 84H150Z', '#bcd3d2', 1.7) +
        S('M130 34L146 14H184L200 40Z', '#3a3634', 1.8) +
        R(4, 126, 214, 10, '#2f2a28', 3) +
        O(210, 104, 6, '#f3d68f', 1.6),
    ],
    wheels: [
      [54, 23, 1],
      [190, 23, 1],
    ],
  }),
  moto: (s) => ({
    art: [
      200,
      176,
      load('sack', 6, 48, 0.74) +
        S('M58 118L84 96H124L138 84H152L146 104L118 124H72Z', s.c, 2.2) +
        S('M52 94H108Q112 100 106 104H56Z', '#3a2a24', 1.8) +
        L('M150 84L168 142M142 74L160 80', 5, 1, '#3a3634') +
        S(
          'M82 92Q74 60 92 50H108Q122 62 118 78L144 82L142 90L112 88L108 96L122 112L120 134L108 134L108 118L88 104Z',
          '#41658a',
          2,
        ) +
        O(102, 36, 14, '#a5382b', 2, 15) +
        F('M106 30h12v12h-12z', '#7c4e31') +
        O(158, 88, 5, '#f3d68f', 1.5),
    ],
    wheels: [
      [44, 28, 1],
      [168, 28, 1],
    ],
  }),
};
const diesel = (c) => [
  360,
  200,
  S('M10 158V58Q10 44 24 42H300Q330 46 344 92V158Z', c, 2.4) +
    `<path d="M12 112H346" stroke="${CREAM}" stroke-width="12"/>` +
    S('M286 56H302Q318 62 328 90H286Z', '#a9c6cc', 1.8) +
    N(5, (i) => R(36 + i * 46, 58, 30, 24, '#a9c6cc', 3, 1.6)) +
    L(
      N(8, (i) => `M${40 + i * 24} 128v22`),
      2,
      0.4,
    ) +
    O(334, 126, 7, '#f3d68f', 1.8) +
    R(6, 156, 344, 14, '#2f2a28', 3),
];
export const engine = (s, y) =>
  s.d || y >= 1960
    ? {
        art: diesel(s.c === '#3a3634' ? '#41658a' : s.c),
        wheels: [
          [58, 24, 0],
          [112, 24, 0],
          [246, 24, 0],
          [300, 24, 0],
        ],
        w: 3.6,
      }
    : null;

export function land(s, A = '#a5382b', y = 1900) {
  const k = s.k;
  if (!s.c && (MOTOR[k] || k === 'tractor')) s = { ...s, c: y < 1945 ? '#4f5f50' : '#8f4a36' };
  if (MOTOR[k]) return { lift: 0, legs: [], ...MOTOR[k](s, A, y) };
  if (k === 'tractor') return { lift: 0, legs: [], ...MOTOR.truck(s, A, 1960) };
  if (k === 'handcart')
    return {
      lift: 0,
      legs: [],
      art: [
        230,
        150,
        pile(s.l || 'sack', 24, 34, 3, 0.72) +
          R(10, 88, 168, 14, WOOD, 2, 2) +
          S('M170 92L226 70L228 78L172 102Z', DARK, 1.6) +
          N(6, (i) => R(14 + i * 30, 66, 5, 24, '#a87a4c', 1, 1.4)),
      ],
      wheels: [[92, 34, 0]],
      man: 1,
    };
  if (/oxcart|horsecart|horsewagon|sled/.test(k))
    return drawn(k === 'oxcart' || s.b ? BEAST.ox(s.c, s.l, s.b) : BEAST.horse(s.c, s.l), s, A, y);
  const b = (BEAST[k] || BEAST.mule)(s.c || '#80593c', s.l, s.b || (k === 'ox' ? 'zebu' : '')),
    low = Math.max(...b.legs.map((l) => l[1])) + b.limb[1],
    up = 40; // a beast with its load on its back
  if (k === 'camel') return { art: [b.w, 210, b.art], lift: 0.1, legs: b.legs, limb: b.limb, wheels: [] };
  return {
    art: [b.w, low - 6 + up, `<g transform="translate(0 ${up})">${b.art}${packed(b, s, A)}</g>`],
    lift: 0.04,
    legs: b.legs.map(([x, q]) => [x, q + up]),
    limb: b.limb,
    wheels: [],
    small: k === 'donkey' ? 0.84 : k === 'llama' ? 0.9 : 1,
  };
}

// the same as one flat picture, standing on its wheels or legs
export const whole = ({ art: [w, h, s], legs, limb, wheels }) => [
  w,
  h + 14,
  `<g>${s}</g>` +
    (legs || []).map(([a, b]) => T(a - limb[0] / 2, b - 4, 1, P.limb(...limb)[2])).join('') +
    (wheels || []).map(([a, r, m]) => T(a - r - 2, h - 2 * r, 1, P.wheel(r, m ? 1 : 0)[2])).join(''),
];

// ---- boats
const mate = (x, y, c = '#41658a', o = {}) => {
  const sk = o.sk || '#8d5c3b',
    h = o.h;
  return (
    `<g transform="translate(${x} ${y})">` +
    (o.pole ? L(`M${o.pole} -118L${o.pole * 0.2 - 10} 34`, 4, 1, WOOD) : '') +
    (o.oar ? S(`M6 -26L${o.oar} 26l8 14l8 -4l-6 -16L10 -32Z`, '#a87a4c', 1.5) : '') +
    S('M-11 0Q-13 -30 -7 -38H7Q13 -30 11 0Z', c, 1.7) +
    S('M5 -34L18 -20L13 -15L2 -24Z', sk, 1.3) +
    O(0, -47, 8, sk, 1.6, 9) +
    (h === 'cone'
      ? S('M-17 -50L0 -66L17 -50Z', '#dcbd7c', 1.6)
      : h === 'straw'
        ? O(0, -53, 16, '#dcbd7c', 1.5, 3.6) + S('M-8 -53Q-8 -63 0 -63T8 -53Z', '#dcbd7c', 1.4)
        : h === 'cap'
          ? S('M-9 -50Q-8 -60 1 -59T10 -50Z', '#3b3a40', 1.4)
          : h === 'turban'
            ? S('M-10 -49Q-12 -61 0 -62T10 -49Q0 -54 -10 -49Z', '#f3ead6', 1.5)
            : S('M-8 -47Q-8 -58 0 -57T8 -47Q0 -53 -8 -47Z', '#231712', 1.2)) +
    '</g>'
  );
};
const lateen = (x, top, foot, l, r, c = CREAM) =>
  `<path d="M${x} ${foot}L${x + 6} ${top + 26}" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/>` +
  S(
    `M${l} ${foot - 60}C${l + 70} ${top + 120} ${x + 30} ${top + 34} ${r} ${top}C${r - 4} ${top + 90} ${r - 26} ${top + 170} ${x + 60} ${foot - 28}C${x} ${foot - 50} ${l + 70} ${foot - 62} ${l} ${foot - 60}Z`,
    c,
    2.1,
  ) +
  L(
    `M${l + 40} ${foot - 66}C${x} ${top + 130} ${x + 60} ${top + 60} ${r - 6} ${top + 30}M${l + 90} ${foot - 62}C${x + 40} ${top + 150} ${x + 90} ${top + 100} ${r - 12} ${top + 70}`,
    1,
    0.35,
  ) +
  `<path d="M${l - 6} ${foot - 56}L${r + 6} ${top - 8}" stroke="${WOOD}" stroke-width="5" stroke-linecap="round"/>`;
const people = (d) => {
  const s = d?.sub || '',
    T = /Eastern Asia|South-Eastern/.test(s)
      ? { sk: '#cf9f74', h: 'cone' }
      : /Western Asia|Northern Africa|Southern Asia/.test(s)
        ? { sk: '#a5744c', h: 'turban' }
        : d?.region === 'Africa'
          ? { sk: '#6b4329', h: 'none' }
          : d?.region === 'Oceania'
            ? { sk: '#8a5a38', h: 'none' }
            : d?.region === 'Americas'
              ? { sk: '#a5744c', h: 'straw' }
              : { sk: '#e6bc96', h: 'cap' };
  return T;
};
const BOAT = {
  canoe: (c, s, y, m) => [
    380,
    s.s ? 300 : 150,
    `<g transform="translate(0 ${s.s ? 150 : 0})">` +
      (s.s
        ? `<path d="M196 96V-128" stroke="${DARK}" stroke-width="6" stroke-linecap="round"/>` +
          S('M200 -122Q286 -96 290 -10Q246 20 202 22Z', CREAM, 2) +
          L('M202 -80Q260 -70 288 -30M202 -30Q250 -26 286 -6', 1, 0.4)
        : '') +
      mate(86, 92, '#a5382b', { ...m, oar: -34 }) +
      load('basket', 128, 40, 0.62) +
      load('sack', 176, 40, 0.66) +
      load('basket', 226, 42, 0.6) +
      mate(300, 92, '#567f4d', { ...m, oar: 34 }) +
      S('M8 74Q40 86 70 88H318Q348 86 374 66Q362 122 312 128H74Q24 122 8 74Z', '#7a4a2a', 2.4) +
      L('M30 98Q190 116 352 92M52 112Q190 126 330 108', 1.3, 0.45) +
      `<path d="M22 86Q190 104 360 80" fill="none" stroke="${c}" stroke-width="4"/>` +
      '</g>',
  ],
  outrigger: (c, s, y, m) => [
    460,
    s.s ? 350 : 170,
    `<g transform="translate(0 ${s.s ? 190 : 10})">` +
      (s.s
        ? S('M214 96C150 30 150 -70 262 -176C250 -90 262 -20 330 40C292 56 250 76 214 96Z', '#e6cf9f', 2.2) +
          L('M206 60Q250 40 300 28M182 0Q230 -20 262 -24M190 -60Q226 -90 256 -100', 1.1, 0.4) +
          L('M214 96C150 30 150 -70 262 -176M214 96C260 74 300 56 334 38', 4.5, 1, WOOD) +
          L('M262 -176L120 92M262 -176L392 80', 1.2, 0.6)
        : mate(260, 88, '#a5382b', { ...m, oar: 30 })) +
      mate(120, 88, c, { ...m, oar: -30 }) +
      load('basket', 164, 38, 0.6) +
      S('M12 66Q60 82 92 84H372Q410 80 446 54Q432 116 380 122H86Q28 116 12 66Z', '#8a5a34', 2.4) +
      L('M36 92Q230 110 420 84', 1.3, 0.45) +
      `<path d="M150 96L118 150M312 96L300 150" stroke="${WOOD}" stroke-width="7" stroke-linecap="round"/>` +
      S('M66 140Q80 130 110 134H330Q356 132 372 138Q352 156 320 156H112Q80 156 66 140Z', '#a87a4c', 2.2) +
      '</g>',
  ],
  sampan: (c, s, y, m) => [
    420,
    210,
    mate(64, 128, '#3d5a78', { ...m, pole: 24 }) +
      S('M150 128V84Q152 50 214 48Q276 50 278 84V128Z', '#c79a5c', 2.2) +
      L('M168 128V62M190 128V52M214 128V48M238 128V52M260 128V62M150 92Q214 78 278 92', 1.3, 0.55) +
      load('sack', 294, 72, 0.68) +
      load('sack', 336, 74, 0.66, 1) +
      S('M10 96Q44 122 84 126H336Q382 122 410 84Q400 172 340 178H88Q30 170 10 96Z', '#8a5f3c', 2.4) +
      L('M34 134Q210 154 392 122M52 154Q210 168 372 144', 1.4, 0.5) +
      `<path d="M22 114Q210 140 402 104" fill="none" stroke="${c}" stroke-width="4"/>`,
  ],
  junk: (c) => {
    const sail = (x, w, h, y0) =>
      `<path d="M${x} 330V${y0 - 14}" stroke="${DARK}" stroke-width="7"/>` +
      S(
        `M${x - w * 0.32} ${y0 + h}L${x - w * 0.24} ${y0 + 10}Q${x + w * 0.2} ${y0 - 12} ${x + w * 0.62} ${y0 + 20}Q${x + w * 0.86} ${y0 + h * 0.55} ${x + w * 0.7} ${y0 + h}Z`,
        '#b5743f',
        2.1,
      ) +
      L(
        N(
          5,
          (i) =>
            `M${x - w * 0.3 + i * 1.5} ${y0 + h * (1 - (i + 0.6) / 6)}Q${x + w * 0.3} ${y0 + h * (1 - (i + 0.6) / 6) - 12} ${x + w * 0.78 - i * 4} ${y0 + h * (1 - (i + 0.6) / 6)}`,
        ),
        2.6,
        0.85,
        '#6b3f22',
      );
    return [
      560,
      440,
      sail(130, 100, 150, 130) +
        sail(264, 156, 236, 44) +
        sail(420, 96, 150, 150) +
        P.INK.slice(0, 0) +
        mate(190, 340, '#3d5a78', { sk: '#cf9f74', h: 'cone' }) +
        mate(348, 340, '#7a4a2a', { sk: '#cf9f74', h: 'cone' }) +
        S('M26 262L34 250H112V318H452L540 290Q532 372 482 418H104Q48 386 26 262Z', '#7a4a2a', 2.5) +
        S('M34 266H110V312H50Z', '#a87a4c', 1.8) +
        N(3, (i) => R(48 + i * 20, 276, 12, 18, '#e8b85c', 1, 1.2)) +
        `<path d="M44 330H520" stroke="${c}" stroke-width="7"/>` +
        L('M54 356H508M70 382H494', 1.4, 0.5) +
        O(500, 326, 7, '#f3ead6', 1.8) +
        O(500, 326, 2.6, INK, 0),
    ];
  },
  schooner: (c) => [
    580,
    430,
    L('M200 44L60 330M200 44L372 60M372 60L540 300M200 44L240 320', 1.1, 0.55) +
      [
        [200, 30],
        [372, 46],
      ]
        .map(([x, y]) => `<path d="M${x} 340V${y}" stroke="${DARK}" stroke-width="8" stroke-linecap="round"/>`)
        .join('') +
      S('M194 90L96 116Q70 220 66 308L194 314Z', CREAM, 2.1) +
      S('M366 104L262 128Q242 220 238 308L366 312Z', CREAM, 2.1) +
      S('M380 70Q470 180 536 292Q450 296 384 306Z', lt(CREAM, 0.3), 2) +
      S('M206 60L340 74L262 118L208 86Z', lt(CREAM, 0.2), 1.8) +
      L('M194 160L84 174M194 226L74 238M366 170L254 184M366 236L246 246M384 170L450 206M384 240L496 262', 1, 0.35) +
      `<path d="M194 88L92 116M366 102L258 128" stroke="${WOOD}" stroke-width="5"/>` +
      T(286, 292, 0.9, mate(0, 48, c, { sk: '#d6ab86', h: 'cap' })) +
      T(150, 292, 0.9, mate(0, 48, '#41658a', { sk: '#d6ab86', h: 'cap' })) +
      `<path d="M470 330L566 286" stroke="${DARK}" stroke-width="6"/>` +
      S('M44 316Q50 330 62 334H480Q512 330 540 308Q524 384 476 410H112Q58 392 44 316Z', '#4a3a32', 2.5) +
      `<path d="M52 342H520" stroke="${CREAM}" stroke-width="5"/>` +
      F('M70 372H508L476 410H112Z', '#8a3b2a', 0.85),
  ],
  sloop: (c, s, y, m) => [
    400,
    360,
    L('M196 30L52 268M196 30L356 262', 1.1, 0.55) +
      `<path d="M196 280V20" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/>` +
      S('M190 66L92 92Q66 170 62 246L190 252Z', '#e9d3a2', 2.1) +
      S('M204 52Q282 140 340 244Q270 246 206 252Z', lt(CREAM, 0.3), 2) +
      L('M190 128L80 140M190 188L70 198M206 130L270 160M206 192L308 212', 1, 0.35) +
      pennantAt(196, 26, c) +
      mate(116, 270, '#41658a', m) +
      load('sack', 214, 214, 0.7) +
      load('sack', 258, 216, 0.66, 1) +
      S('M22 252Q34 268 60 270H310Q350 264 384 236Q374 318 318 336H86Q34 322 22 252Z', '#7a4a2a', 2.5) +
      `<path d="M34 278H366" stroke="${c}" stroke-width="5"/>` +
      L('M48 300Q200 316 346 294', 1.4, 0.5),
  ],
  barge: (c, s, y, m) =>
    s.w
      ? [
          540,
          200,
          mate(66, 128, '#5a6b4a', { ...m, pole: 26 }) +
            S('M130 128V92Q230 66 330 92V128Z', '#d9c39a', 2.2) +
            L('M160 86V127M198 80V127M236 78V127M274 81V127M306 86V127', 1.4, 0.5) +
            pile('sack', 344, 74, 3, 0.7) +
            S('M8 108L38 126H504L534 104L506 172H36Z', '#7a5232', 2.5) +
            `<path d="M30 134H512" stroke="${c}" stroke-width="5"/>` +
            L('M44 150H498', 1.4, 0.5),
        ]
      : [
          660,
          200,
          R(52, 40, 92, 96, CREAM, 3, 2.2) +
            R(44, 30, 108, 14, c, 2, 2) +
            N(4, (i) => R(62 + i * 20, 54, 14, 18, '#8fb0b8', 1, 1.4)) +
            R(66, 90, 22, 44, WOOD, 1, 1.6) +
            N(6, (i) =>
              S(
                `M${170 + i * 70} 134V104Q${204 + i * 70} 92 ${234 + i * 70} 104V134Z`,
                ['#a5503a', '#7a8a72'][i % 2],
                2,
              ),
            ) +
            S('M10 124Q24 134 44 136H612Q636 130 652 112L630 176H40Z', '#33302f', 2.5) +
            `<path d="M26 150H636" stroke="${c}" stroke-width="7"/>`,
        ],
  row: (c, s, y, m) => [
    340,
    150,
    mate(98, 88, c, { ...m, oar: -40 }) +
      mate(182, 88, '#5a6b4a', { ...m, oar: -40 }) +
      pile('sack', 212, 40, 2, 0.7) +
      S('M12 70Q44 86 78 88H272Q304 84 330 62Q318 126 270 132H80Q24 122 12 70Z', '#8a5f3c', 2.4) +
      L('M34 98Q170 114 312 92M54 114Q170 126 290 110', 1.3, 0.5) +
      `<path d="M24 84Q170 102 320 76" fill="none" stroke="${CREAM}" stroke-width="4"/>`,
  ],
  raft: (c, s, y, m) => [
    380,
    170,
    mate(74, 118, '#a5382b', { ...m, pole: 24 }) +
      pile(s.l || 'sack', 132, 62, 5, 0.74) +
      N(8, (i) => R(12, 116 + i * 0, 0, 0, WOOD)) +
      N(3, (i) => R(8 + i * 6, 112 + i * 13, 356 - i * 12, 13, ['#a87a4c', '#8f5d37', '#9a6b41'][i], 6, 1.9)) +
      N(3, (i) => O(364 - i * 6, 118.5 + i * 13, 6.5, '#d9b888', 1.6)) +
      L('M70 112V150M190 112V150M310 112V150', 4, 0.9, '#c9b08a'),
  ],
  ferry: (c) => [
    680,
    300,
    R(150, 60, 360, 60, '#f4efe2', 6, 2.2) +
      N(12, (i) => R(166 + i * 28, 76, 18, 16, '#7fa3ae', 2, 1.4)) +
      R(404, 24, 96, 40, '#f4efe2', 5, 2.1) +
      N(4, (i) => R(414 + i * 21, 34, 15, 14, '#7fa3ae', 1, 1.3)) +
      S('M196 62L202 14H250L254 62Z', c, 2.2) +
      F('M200 30L202 14H250L251 30Z', '#2a2220') +
      R(86, 118, 500, 56, '#f4efe2', 4, 2.3) +
      N(9, (i) => R(108 + i * 50, 132, 34, 22, i % 3 ? '#7fa3ae' : '#46606a', 2, 1.5)) +
      S('M16 170Q30 176 44 176H604Q640 170 668 140Q654 236 604 268H70Q30 236 16 170Z', '#f4efe2', 2.5) +
      `<path d="M24 196H648" stroke="${c}" stroke-width="16"/>` +
      F('M46 240H630L604 268H70Z', '#8a3b2a', 0.9) +
      S('M20 176L4 232H34L44 178Z', '#8a8d8c', 1.9),
  ],
  paddle: (c) => [
    620,
    320,
    [188, 236]
      .map(
        (x) =>
          S(`M${x - 11} 110L${x - 8} 20H${x + 12}L${x + 15} 110Z`, '#2f2a28', 2) +
          O(x + 2, 20, 13, '#171412', 1.6, 4) +
          F(`M${x - 9} 60h23v14h-23z`, c),
      )
      .join('') +
      R(96, 104, 400, 48, CREAM, 3, 2.2) +
      N(13, (i) => R(110 + i * 29, 116, 16, 20, '#8fb0b8', 1, 1.3)) +
      R(80, 150, 440, 10, '#e6cf9f', 2, 1.8) +
      N(10, (i) => R(94 + i * 45, 160, 5, 48, CREAM, 0, 1.3)) +
      R(96, 208, 410, 6, '#b98b52', 1, 1.4) +
      R(370, 72, 62, 34, CREAM, 2, 2) +
      N(3, (i) => R(378 + i * 17, 80, 12, 14, '#8fb0b8', 1, 1.2)) +
      pennantAt(540, 96, c) +
      L('M540 210V92', 5, 1, DARK) +
      [130, 420, 470].map((x, i) => mate(x, 210, i ? '#41658a' : '#7a4a2a', { h: 'straw' })).join('') +
      S('M18 200Q40 214 66 214H560Q590 208 608 186Q598 270 552 296H78Q30 270 18 200Z', '#f0e6d0', 2.5) +
      `<path d="M30 236H594" stroke="${c}" stroke-width="7"/>` +
      F('M54 268H578L552 296H78Z', '#8a3b2a', 0.9) +
      S('M242 262A62 62 0 0 1 366 262Z', c, 2.4) +
      N(7, (i) => {
        const a = Math.PI + ((i + 0.5) * Math.PI) / 7;
        return `<path d="M304 262L${f1(304 + Math.cos(a) * 58)} ${f1(262 + Math.sin(a) * 58)}" stroke="${CREAM}" stroke-width="3"/>`;
      }) +
      O(304, 260, 9, GOLD, 1.8),
  ],
  launch: (c, s, y, m) => [
    440,
    210,
    R(76, 66, 132, 66, CREAM, 4, 2.2) +
      R(66, 56, 152, 13, c, 3, 2) +
      N(3, (i) => R(92 + i * 38, 82, 26, 22, '#8fb0b8', 2, 1.5)) +
      L('M110 56V24', 4, 1, DARK) +
      mate(256, 132, '#41658a', m) +
      pile('sack', 280, 78, 3, 0.72) +
      S('M10 118Q30 132 60 134H352Q396 126 430 92Q418 178 362 190H76Q22 178 10 118Z', '#6f8d95', 2.5) +
      `<path d="M22 146Q220 158 418 128" fill="none" stroke="${CREAM}" stroke-width="7"/>` +
      F('M34 170H396L362 190H76Z', '#8a3b2a', 0.85),
  ],
};
const pennantAt = (x, y, c) => S(`M${x} ${y}q-14 -6 -26 0t-22 2q10 3 5 6q14 -4 24 0t19 1z`, c, 1.3);
BOAT.felucca = (c, s, y, m) => [
  420,
  380,
  lateen(180, 26, 300, 30, 380) +
    mate(110, 296, '#f3ead6', m) +
    load('sack', 232, 238, 0.74) +
    load('sack', 280, 240, 0.7, 1) +
    S('M16 270Q36 292 70 296H340Q382 290 408 256Q398 342 342 356H86Q28 342 16 270Z', '#e9dfc8', 2.5) +
    `<path d="M30 302H390" stroke="${c}" stroke-width="7"/>` +
    L('M44 324Q210 338 372 318', 1.4, 0.5),
];
const SIZE = {
  dhow: 1.02,
  galleon: 0.95,
  steamer: 0.88,
  freighter: 0.86,
  box: 0.84,
  canoe: 0.86,
  outrigger: 0.88,
  sampan: 0.9,
  junk: 0.92,
  schooner: 0.92,
  sloop: 0.96,
  barge: 0.84,
  row: 0.9,
  raft: 0.9,
  ferry: 0.82,
  paddle: 0.86,
  launch: 0.92,
  felucca: 0.98,
};
export function boat(s, A, y, d) {
  const k = s.k,
    c = s.c || A,
    art = P.ship[k] ? P.ship[k](c) : (BOAT[k] || BOAT.row)(c, s, y, people(d));
  return {
    art,
    s: SIZE[k] || 0.9,
    smoke:
      k === 'steamer'
        ? [0.12, 2.55, 1]
        : k === 'freighter'
          ? [-0.02, 2.65, 1]
          : k === 'paddle'
            ? [-0.98, 3.0, 1]
            : k === 'ferry'
              ? [-1.14, 2.86, 0]
              : null,
  };
}
export const BOATS = Object.keys(SIZE);
