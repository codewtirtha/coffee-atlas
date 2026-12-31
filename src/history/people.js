// People of the history book, dressed from the research: what an ordinary woman or man of that
// country and century wore.
// A figure is [120, 236, drawing], feet on the bottom edge; the raised arm is a piece of its own,
// pinned at the shoulder.
// The instructions come from data/ages: g garment, c its colour, p its pattern, l and d the lower
// half, h and e the head, r hair, f feet, x layers.
import { rng, hash, clamp } from '../engine/core.js';
import { HOLD } from './cutouts.js';
import { small } from '../art/small-hands.js';

const INK = '#3a2415',
  GOLD = '#d3a04a',
  f1 = (n) => (+n).toFixed(1);
const S = (d, f, w = 1.8, x = '') =>
  `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const L = (d, w = 1.1, o = 0.5, c = INK) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const F = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
const O = (x, y, r, f, w = 1.5, ry) =>
  `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(ry ?? r)}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
  hex = (a) => '#' + a.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
export const rngOf = (k) => rng(hash(k));
export const mix = (a, b, k) => {
  const p = rgb(a),
    q = rgb(b);
  return hex(p.map((v, i) => v + (q[i] - v) * k));
};
const dark = (c, k = 0.2) => mix(c, '#2a1a12', k),
  lum = (c) => {
    const [r, g, b] = rgb(c);
    return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  };
const TONES = {
  west: ['#ecc7a4', '#e3b691', '#f0d0b0'],
  med: ['#d0a47c', '#bd8c62', '#dcb48e'],
  east: ['#e2b88f', '#d6a679', '#ebc6a0'],
  se: ['#c08a60', '#cd9a70', '#ab754d'],
  south: ['#9c6842', '#b27d53', '#83553a'],
  africa: ['#6b4329', '#7c4e31', '#8d5c3b', '#5b3823'],
  sahel: ['#7c4e31', '#8d5c3b', '#a47250'],
  carib: ['#7c4e31', '#94603c', '#b07d56', '#664027'],
  latin: ['#c08e68', '#a67350', '#d6ab86', '#935f3f'],
  mela: ['#664027', '#7c4e31'],
  poly: ['#b27d53', '#a06b46', '#c08e68'],
  mixed: ['#ecc7a4', '#c08e68', '#7c4e31', '#dcb48e', '#e2b88f'],
};
export const tones = (d) => {
  const s = d.sub || '';
  return TONES[
    /^(ER|ET|SO|DJ|SD|TD|NE|ML|MR)$/.test(d.iso)
      ? 'sahel'
      : /^(BR|CU|DO|CO|PA|VE)$/.test(d.iso)
        ? 'latin'
        : /^(US|CA)$/.test(d.iso)
          ? 'mixed'
          : /Northern Africa|Western Asia/.test(s)
            ? 'med'
            : /Eastern Asia|Central Asia/.test(s) && !/South/.test(s)
              ? 'east'
              : /South-Eastern/.test(s)
                ? 'se'
                : /Southern Asia/.test(s)
                  ? /^(IR|AF)$/.test(d.iso)
                    ? 'med'
                    : 'south'
                  : d.region === 'Africa'
                    ? 'africa'
                    : /Caribbean/.test(s)
                      ? 'carib'
                      : /Melanesia/.test(s)
                        ? 'mela'
                        : /Micronesia|Polynesia/.test(s)
                          ? 'poly'
                          : d.region === 'Europe' || /Australia/.test(s)
                            ? 'west'
                            : /Northern America/.test(s)
                              ? 'mixed'
                              : 'latin'
  ];
};
const HAIRS = (d) =>
  d.region === 'Europe' || /^(US|CA|AU|NZ)$/.test(d.iso)
    ? ['#5a3a22', '#7a4a28', '#a9793f', '#3a2415', '#c79c5c']
    : ['#231712', '#2c1c14', '#3a2418'];

// ---- cloth
let uid = 0;
export function cloth(c, p, q, big) {
  // a colour, or a pattern printed, striped or checked on it
  if (!p || p === 'embr') return ['', c];
  const i = 'c' + ++uid,
    r = rng(++uid * 7),
    k = big ? 1.25 : 1,
    b = lum(c) > 0.62 ? q : mix(q, '#f7ecd0', 0.55),
    e = lum(c) > 0.62 ? GOLD : '#f7ecd0',
    P = (w, h, s) => [
      `<pattern id="${i}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="scale(${k})"><rect width="${w}" height="${h}" fill="${c}"/>${s}</pattern>`,
      `url(#${i})`,
    ];
  if (p === 'stripe') return P(9, 9, `<path d="M2 0V9M6.5 0V9" stroke="${b}" stroke-width="1.7"/>`);
  if (p === 'check')
    return P(
      12,
      12,
      `<path d="M3 0V12M0 3H12" stroke="${b}" stroke-width="4" opacity=".5"/><path d="M9 0V12M0 9H12" stroke="${b}" stroke-width="1" opacity=".8"/>`,
    );
  return P(
    20,
    20,
    `<circle cx="5" cy="5" r="3.4" fill="${b}"/><circle cx="5" cy="5" r="1.3" fill="${e}"/><path d="M12 12c3-5 7-4 7 0s-4 6-7 0z" fill="${b}"/><path d="M14 2l3 3-3 3-3-3z" fill="${e}" opacity=".9"/><path d="M1 15q4-3 7 0" stroke="${e}" stroke-width="1.5" fill="none"/>`,
  );
}
// an embroidered edge
const hem = (x0, x1, y, c) => {
  let d = `M${x0} ${y}`;
  for (let x = x0, i = 0; x < x1 - 1; x += 4, i++) d += `L${f1(Math.min(x1, x + 4))} ${y + (i % 2 ? 0 : 4)}`;
  return L(d, 1.5, 0.95, c) + L(`M${x0} ${y + 6.5}H${x1}`, 1.2, 0.9, c);
};

export const Y = { L: 203, M: 184, K: 160 };
const legs = (sk, y0, c, x = '') => S(`M46 ${y0}H56L55 205H47ZM64 ${y0}H74L73 205H65Z`, c || sk, 1.4) + x;
export const FEET = {
  shoe: (sk, c = '#33231b') => S('M45 203H56V212H40Q39 206 45 203ZM64 203H75Q81 206 80 212H64Z', c, 1.4),
  sneak: () =>
    S('M45 202H56V212H39Q38 206 45 202ZM64 202H75Q82 206 81 212H64Z', '#f3efe6', 1.4) +
    L('M39 210H56M64 210H81', 1.6, 0.8),
  boot: (sk, c = '#3d2a1e') => S('M45 186H57V212H40Q39 205 45 202ZM63 186H75V202Q81 205 80 212H63Z', c, 1.5),
  bare: (sk) =>
    S('M46 202H55V212H41Q40 206 46 202ZM65 202H74Q80 206 79 212H65Z', sk, 1.3) +
    L('M43 209l1 3M46 208l1 4M74 208l-1 4M77 209l-1 3', 0.8, 0.5),
  sandal: (sk) =>
    S('M46 202H55V211H41Q40 206 46 202ZM65 202H74Q80 206 79 211H65Z', sk, 1.2) +
    L('M39 212H56M64 212H81', 2.4, 1, '#5a3822') +
    L('M44 204L54 208M66 208L76 204', 2, 0.95, '#5a3822'),
  clog: () => S('M44 202H56V213H36Q38 204 44 202ZM64 202H76Q82 204 84 213H64Z', '#c99a5e', 1.5),
};
const slit = 'M60 122V200';
export const LOW = {
  // from the waist down
  trouser: (c, o) =>
    S('M42 114H78L76 205H63.5L60 134L56.5 205H44Z', c) +
    L('M60 116V134M50 128L49 200M70 128L71 200', 1, 0.28) +
    (o.jean ? L('M44 122h7M69 122h7', 1.2, 0.6, '#e9c98a') : ''),
  wide: (c) => S('M42 114H78L84 204H63L60 136L57 204H36Z', c) + L('M52 126L47 200M68 126L73 200', 1, 0.3),
  baggy: (c) =>
    S('M42 114H78Q95 156 77 197H66Q63 172 60 160Q57 172 54 197H43Q25 156 42 114Z', c) +
    L('M50 122Q42 156 48 192M70 122Q78 156 72 192M56 120Q54 144 58 158', 1, 0.35),
  breeches: (c, o) =>
    S('M46 160H56L55 206H47ZM64 160H74L73 206H65Z', o.f === 'bare' ? o.sk : o.stock || '#ece2cb', 1.4) +
    S('M42 114H78Q82 146 76 168H64L60 136L56 168H44Q38 146 42 114Z', c) +
    L('M44 164H56M64 164H76', 1.6, 0.7),
  shorts: (c, o) =>
    legs(o.sk, 150) + S('M42 114H78L79 158H62.5L60 134L57.5 158H41Z', c) + L('M50 126V154M70 126V154', 1, 0.28),
  sarong: (c, o) => {
    const y = Y[o.n || 'L'] - 2;
    return (
      (y < 196 ? legs(o.sk, y - 8) : '') +
      S(`M42 113Q60 118 78 113L83 ${y}Q60 ${y + 5} 37 ${y}Z`, c) +
      L(`M66 116Q58 150 64 ${y}M52 118Q48 150 47 ${y - 4}M74 118Q76 150 77 ${y - 4}`, 1.2, 0.4)
    );
  },
  hakama: (c) =>
    S('M42 100H78L96 203H24Z', c) + L('M50 104L38 200M56 104L50 202M60 104V203M64 104L70 202M70 104L82 200', 1.2, 0.4),
};
export const skirt = (c, o, full) => {
  const y = Y[o.n || 'L'],
    w = full ? { L: 46, M: 40, K: 30 }[o.n || 'L'] : { L: 28, M: 26, K: 22 }[o.n || 'L'],
    a = 60 - w,
    b = 60 + w;
  return (
    (y < 200 ? legs(o.sk, y - 10, o.stock) : '') +
    S(
      `M44 111Q60 117 76 111Q${b - 6} ${(y + 111) / 2} ${b} ${y}Q60 ${y + 8} ${a} ${y}Q${a + 6} ${(y + 111) / 2} 44 111Z`,
      c,
    ) +
    L(
      `M50 116Q${a + 18} ${y - 40} ${a + 12} ${y + 1}M70 116Q${b - 18} ${y - 40} ${b - 12} ${y + 1}M60 118V${y + 3}${full ? `M54 117Q${a + 28} ${y - 40} ${a + 24} ${y + 2}M66 117Q${b - 28} ${y - 40} ${b - 24} ${y + 2}` : ''}`,
      1.1,
      0.32,
    )
  );
};

const neckline = { round: L('M53 60Q60 69 67 60', 1.5, 0.7), v: L('M53 59L60 73L67 59', 1.5, 0.7) };
const collar = (c) => S('M52 58L60 67L55 72L48 62ZM68 58L60 67L65 72L72 62Z', c, 1.2);
const btn = (y0, n, d = 11, c = '#f3ead2') =>
  Array.from(
    { length: n },
    (_, i) => `<circle cx="60" cy="${y0 + i * d}" r="1.5" fill="${c}" stroke="${INK}" stroke-width=".7"/>`,
  ).join('');
export const TOP = {
  // from the shoulders to the waist or below; tucked in or worn outside
  shirt: (c, o) =>
    S(`M39 64Q60 54 81 64L${o.out ? '80 128H40' : '77 118H43'}Z`, c) +
    collar(mix(o.c0, '#ffffff', 0.25)) +
    L(`M60 68V${o.out ? 126 : 116}`, 1.2, 0.55) +
    btn(78, 4) +
    (o.out ? '' : S('M43 114H77V119H43Z', '#4a3222', 1.1) + F('M57 114.5h6v4h-6z', GOLD)),
  polo: (c, o) => S('M39 64Q60 54 81 64L79 126H41Z', c) + collar(dark(o.c0, 0.12)) + L('M60 68V84', 1.4, 0.6),
  tee: (c) => S('M39 64Q60 54 81 64L79 126H41Z', c) + neckline.round,
  jumper: (c, o) =>
    S('M38 64Q60 53 82 64L81 128H39Z', c) +
    neckline.round +
    S('M40 122H80V129H40Z', dark(o.c0, 0.1), 1.1) +
    L('M46 122v7M53 122v7M60 122v7M67 122v7M74 122v7', 0.9, 0.4),
  blouse: (c, o) =>
    S(o.over ? 'M39 64Q60 55 81 64L83 126Q60 132 37 126Z' : 'M39 64Q60 55 81 64L76 112Q60 118 44 112Z', c) +
    (o.v ? neckline.v : neckline.round) +
    L('M50 84Q48 98 50 110M70 84Q72 98 70 110', 1, 0.3),
  tunic: (c, o) =>
    S(
      `M39 64Q60 54 81 64L79 110L87 ${o.lady ? 168 : 156}Q60 ${o.lady ? 174 : 162} 33 ${o.lady ? 168 : 156}L41 110Z`,
      c,
    ) +
    neckline.v +
    L('M60 74V104M45 120L41 160M75 120L79 160', 1, 0.35),
  bare: (c, o) =>
    S('M41 64Q60 56 79 64L76 118H44Z', o.sk) + L('M48 84Q54 90 59 85M61 85Q66 90 72 84M60 92V112', 1, 0.35),
};
TOP.kameez = TOP.tunic;
const wideArm = new Set(['kimono', 'boubou', 'gown', 'aba']),
  OLDW = /Africa|Asia/;
export const FULL = {
  // one garment from the shoulders to the feet
  gown: (c, o) =>
    (Y[o.n || 'L'] < 200 ? legs(o.sk, Y[o.n || 'L'] - 12) : '') +
    S(`M38 64Q60 53 82 64L93 ${Y[o.n || 'L']}Q60 ${Y[o.n || 'L'] + 7} 27 ${Y[o.n || 'L']}Z`, c) +
    L('M60 64V112', 1.3, 0.5) +
    L(`M46 118L38 ${Y[o.n || 'L'] - 6}M74 118L82 ${Y[o.n || 'L'] - 6}M60 124V${Y[o.n || 'L']}`, 1.1, 0.28) +
    neckline.round,
  hubbard: (c, o) => {
    const y = Y[o.n || 'L'];
    return (
      (y < 200 ? legs(o.sk, y - 10) : '') +
      S(`M40 64Q60 55 80 64L96 ${y}Q60 ${y + 8} 24 ${y}Z`, c) +
      S('M41 63Q60 55 79 63L81 80Q60 86 39 80Z', mix(o.c0, '#ffffff', 0.28), 1.2) +
      L(
        `M46 84L36 ${y - 4}M54 86L50 ${y}M66 86L70 ${y}M74 84L84 ${y - 4}M28 ${y - 10}Q60 ${y - 3} 92 ${y - 10}`,
        1.1,
        0.34,
      ) +
      neckline.round
    );
  },
  boubou: (c, o) =>
    (Y[o.n || 'L'] < 200 ? legs(o.sk, Y[o.n || 'L'] - 12) : '') +
    S(`M33 65Q60 52 87 65L106 ${Y[o.n || 'L'] - 3}Q60 ${Y[o.n || 'L'] + 7} 14 ${Y[o.n || 'L'] - 3}Z`, c) +
    L('M44 90L30 194M52 92L46 200M68 92L74 200M76 90L90 194', 1.1, 0.3) +
    S('M52 59L60 92L68 59Q60 66 52 59Z', o.lady ? mix(o.c0, '#fff3d2', 0.5) : mix(o.c0, GOLD, 0.55), 1.2) +
    L('M60 68V88', 1, 0.5),
  dress: (c, o) => {
    const n = o.n || 'M',
      y = Y[n],
      old = o.y < 1915,
      w = old ? 47 : n === 'L' ? 36 : n === 'M' ? 31 : 25;
    return (
      (y < 200 ? legs(o.sk, y - 10, o.stock) : '') +
      S(
        `M40 64Q60 55 80 64L75 110Q${60 + w - 8} ${(y + 108) / 2} ${60 + w} ${y}Q60 ${y + 8} ${60 - w} ${y}Q${60 - w + 8} ${(y + 108) / 2} 45 110Z`,
        c,
      ) +
      L(
        `M45 110Q60 116 75 110M52 116Q${60 - w * 0.5} ${y - 34} ${60 - w * 0.6} ${y + 2}M68 116Q${60 + w * 0.5} ${y - 34} ${60 + w * 0.6} ${y + 2}M60 118V${y + 3}`,
        1.2,
        0.38,
      ) +
      (o.v || (o.y >= 1920 && o.y < 1960) ? collar(mix(o.c0, '#ffffff', 0.4)) : neckline.round)
    );
  },
  kimono: (c, o) =>
    S('M38 64Q60 54 82 64L84 203Q60 207 36 203Z', c) +
    S('M50 58L63 100L70 100L70 58L64 74L56 58Z', mix(o.c0, '#fbf3df', 0.7), 1.1) +
    S('M68 57L52 100H59L74 60Z', mix(o.c0, '#fbf3df', 0.45), 1.1) +
    S(o.lady ? 'M42 96H78V118H42Z' : 'M42 108H78V117H42Z', o.d || mix(o.c0, GOLD, 0.6), 1.5) +
    L('M62 120L58 202M46 122L42 200M76 122L79 200', 1.1, 0.32),
  jeogori: (c, o) =>
    S('M46 90H74Q100 146 105 202Q60 210 15 202Q20 146 46 90Z', o.dd || '#b83a5a') +
    L('M50 96Q34 150 30 203M56 96Q48 150 47 206M64 96Q72 150 73 206M70 96Q86 150 90 203', 1.1, 0.34) +
    S('M39 64Q60 54 81 64L79 96Q60 103 41 96Z', c) +
    S('M52 58L63 90L68 88L60 66L68 58Z', '#fbf3df', 1.1) +
    S('M62 86Q70 104 66 138L72 137Q76 104 68 84ZM60 88Q54 104 56 122L61 121Q60 104 64 88Z', o.rib || '#a5382b', 1),
  deel: (c, o) =>
    S(
      `M38 64Q60 53 82 64L90 ${o.n === 'K' ? 164 : 200}Q60 ${o.n === 'K' ? 170 : 206} 30 ${o.n === 'K' ? 164 : 200}Z`,
      c,
    ) +
    L('M60 58Q74 74 78 92', 3.4, 0.95, mix(o.c0, GOLD, 0.7)) +
    S('M41 108H79V119H41Z', '#d98a34', 1.3) +
    L('M52 124L46 190M68 124L74 190', 1.1, 0.3),
  sari: (c, o) =>
    S('M41 64Q60 56 79 64L76 98H44Z', o.u || '#a5382b') +
    neckline.round +
    S('M43 106Q60 112 77 106L88 203Q60 209 32 203Z', c) +
    L('M56 112L50 204M60 112L58 205M64 112L66 205M68 112L74 204', 1.2, 0.45) +
    L('M33 198Q60 204 87 198', 3.4, 0.95, o.b || GOLD) +
    S('M77 104L48 60L38 66Q34 96 37 158L50 160Q50 116 54 100L77 124Z', c) +
    L('M75 104L46 62M76 122L54 98M39 154L50 156', 2.4, 0.95, o.b || GOLD),
  aodai: (c, o) =>
    LOW.wide('#f3ecdc') +
    S('M40 64Q60 55 80 64L75 112L84 198H66L63 120H57L54 198H36L45 112Z', c) +
    S('M53 54H67V63H53Z', c, 1.2) +
    L('M66 62Q74 74 76 96', 1.3, 0.6),
  qipao: (c, o) =>
    legs(o.sk, 170) +
    S('M40 64Q60 55 80 64L74 108L82 182H38L46 108Z', c) +
    S('M53 54H67V63H53Z', mix(o.c0, GOLD, 0.5), 1.2) +
    L('M66 62Q72 72 78 78M76 150L80 182', 1.6, 0.8, GOLD),
  kira: (c, o) =>
    S('M42 78H78L84 203Q60 207 36 203Z', c) +
    S('M39 64Q60 54 81 64L79 102L64 100L60 72L56 100L41 102Z', o.u || '#8a3f78') +
    S('M42 106H78V116H42Z', GOLD, 1.3),
  sarafan: (c, o) =>
    S('M39 64Q60 55 81 64L77 100H43Z', o.u || '#f4ecda') +
    S('M47 74H73L77 110Q97 154 101 201Q60 210 19 201Q23 154 43 110Z', c) +
    L('M49 74L50 60M71 74L70 60', 4, 0.95, o.c0) +
    L('M60 78V203M50 112L36 202M70 112L84 202', 1.1, 0.32) +
    L('M22 192Q60 200 98 192', 3, 0.9, GOLD),
  wrap: (c, o) => {
    const y = Y[o.n || (o.lady ? 'L' : 'M')];
    return (
      S('M41 64Q60 56 79 64L76 96H44Z', o.sk) +
      (y < 200 ? legs(o.sk, y - 8) : '') +
      S(`M42 78Q60 72 78 78L85 ${y}Q60 ${y + 6} 35 ${y}Z`, c) +
      S(`M78 80L46 58Q38 62 38 74L42 ${o.lady ? 112 : 128}L54 ${o.lady ? 104 : 118}Q50 88 54 78L77 98Z`, c) +
      L(`M52 110L46 ${y - 6}M64 100L68 ${y - 4}M74 104L79 ${y - 8}`, 1.2, 0.36)
    );
  },
};
export const LAYER = {
  // worn over the rest
  jacket: (c) =>
    S('M39 64L52 57L56 88L55 131Q46 134 37 131ZM81 64L68 57L64 88L65 131Q74 134 83 131Z', c) +
    S('M52 57L57 86L48 74ZM68 57L63 86L72 74Z', dark(c, 0.14), 1.1) +
    L('M42 112h9M69 112h9', 1.2, 0.5),
  frock: (c) =>
    S(
      'M39 64L52 57L56 92L54 128L48 170Q34 172 28 166L38 112ZM81 64L68 57L64 92L66 128L72 170Q86 172 92 166L82 112Z',
      c,
    ) +
    S('M52 57L57 88L47 74ZM68 57L63 88L73 74Z', dark(c, 0.14), 1.1) +
    [84, 96, 108].map((y) => O(56, y, 1.6, GOLD, 0.7)).join(''),
  vest: (c) =>
    S('M43 62L52 58L57 90L58 121Q50 124 42 119ZM77 62L68 58L63 90L62 121Q70 124 78 119Z', c, 1.6) +
    [92, 101, 110].map((y) => O(59.5, y, 1.3, GOLD, 0.6)).join(''),
  cardigan: (c) =>
    S('M39 64L53 58L57 100L56 128H38ZM81 64L67 58L63 100L64 128H82Z', c, 1.6) + L('M38 123h18M64 123h18', 1, 0.45),
  shawl: (c) =>
    S('M35 72Q60 44 85 72L91 108Q74 100 61 124Q46 100 29 108Z', c) +
    L('M42 74Q58 92 61 122M78 74Q64 92 61 122', 1.1, 0.4) +
    L(
      'M31 109l-1 6M38 106l-1 6M46 108l-1 6M54 114l-1 6M68 114l1 6M76 108l1 6M83 106l1 6M90 109l1 6',
      1.3,
      0.7,
      dark(c, 0.3),
    ),
  apron: (c, o) =>
    o.lady
      ? S('M46 112H74L81 180Q60 187 39 180Z', c, 1.5) +
        S('M44 109H76V115H44Z', c, 1.2) +
        L('M52 120L48 178M68 120L72 178', 1, 0.28)
      : S('M49 78H71L74 112L79 168H41L46 112Z', c, 1.5) +
        L('M50 78L53 60M70 78L67 60', 1.8, 0.8, c) +
        L('M52 126h16v14h-16z', 1.1, 0.5),
  sash: (c) => S('M42 107Q60 112 78 107V117Q60 122 42 117Z', c, 1.4) + S('M46 116L42 150L49 151L52 118Z', c, 1.2),
  poncho: (c, o) =>
    S('M50 58Q60 66 70 58L100 128Q60 152 20 128Z', c) +
    [
      ['#a5382b', 0],
      [GOLD, 9],
      ['#2f5b5a', 18],
    ]
      .map(([q, k]) => L(`M${25 + k * 0.35} ${118 - k}Q60 ${140 - k} ${95 - k * 0.35} ${118 - k}`, 4, 0.9, q))
      .join(''),
  tie: (c) => S('M57.5 64H62.5L61.5 70L64 96L60 103L56 96L58.5 70Z', c, 1),
  neck: (c) => S('M49 58Q60 66 71 58L66 68L60 78L54 68Z', c, 1.2),
  braces: () => L('M50 62L49 116M70 62L71 116', 2.6, 0.9, '#5a3822'),
  beads: (c) =>
    [0, 5]
      .map(
        (k) =>
          `<path d="M51 60Q60 ${76 + k * 1.6} 69 60" fill="none" stroke="${k ? GOLD : c}" stroke-width="2.6" stroke-dasharray=".2 3.3" stroke-linecap="round"/>`,
      )
      .join(''),
  bag: (c) => L('M44 66L78 124', 2.6, 0.95, c) + S('M70 120H88V140H70Z', c, 1.4),
  blanket: (c) =>
    S('M36 64Q60 48 84 64L92 140Q60 152 28 140Z', c) +
    L('M60 58L56 146M32 122Q60 134 88 122M31 130Q60 142 89 130', 1.6, 0.5),
};
const cloakBack = (c) =>
    S('M37 62Q60 48 83 62L106 184Q60 198 14 184Z', c) + L('M30 120L22 180M90 120L98 180', 1.1, 0.35),
  cloakFront = (c) =>
    S(
      'M37 64Q46 56 55 58L50 74Q40 96 30 150L20 150Q26 96 37 64ZM83 64Q74 56 65 58L70 74Q80 96 90 150L100 150Q94 96 83 64Z',
      c,
      1.6,
    ) +
    O(60, 62, 2.6, GOLD, 1) +
    L('M54 62H66', 1.4, 0.8, GOLD);

// ---- head, hair and what is on it
const face = (sk, o) =>
  S('M53 44H67V62Q60 68 53 62Z', dark(sk, 0.1), 1.3) +
  O(47.4, 33, 2.6, sk, 1.1, 4) +
  O(72.6, 33, 2.6, sk, 1.1, 4) +
  S('M47.5 29C46 11 74 11 72.5 29C73.5 43 67 51 60 51C53 51 46.5 43 47.5 29Z', sk, 1.6) +
  F('M50 40q3 3 6 1M64 41q3 2 6-1', '#c4573f', 0.18) +
  O(55, 32.5, 1.35, INK, 0, 1.7) +
  O(65, 32.5, 1.35, INK, 0, 1.7) +
  L('M52 28.3q3-1.8 5.6-.2M62.4 28.1q3-1.6 5.6.2', 1.3, 0.8, o.hr) +
  L('M60 33l1.4 5.2h-2.4', 1, 0.5) +
  (o.lady ? L('M56.5 43.2q3.5 2.8 7 0', 1.6, 0.9, '#a5483c') : L('M56.3 43.4q3.7 2 7.4 0', 1.2, 0.7));
const BACK = {
  long: (h) => S('M46 26C42 2 78 2 74 26L79 66Q60 74 41 66Z', h, 1.4),
  curl: (h) => S('M45 26C40 2 80 2 75 26Q82 36 76 46Q78 54 70 54H50Q42 54 44 46Q38 36 45 26Z', h, 1.4),
  afro: (h) => O(60, 25, 19.5, h, 1.5, 18.5),
  tail: (h) => S('M70 38Q84 48 78 70Q74 76 71 68Q74 54 66 46Z', h, 1.3),
  braids: (h) =>
    [
      [44, -1],
      [76, 1],
    ]
      .map(([x, k]) => Array.from({ length: 6 }, (_, i) => O(x + k * i * 0.5, 44 + i * 8, 3.8, h, 1.1, 5)).join(''))
      .join(''),
  queue: (h) => S('M70 40Q84 60 78 108L74 108Q78 64 66 46Z', h, 1.2),
  bun: (h) => O(60, 9, 7.5, h, 1.4, 6.5),
};
const cap0 = (h, y = 21) => S(`M46.5 30C43 6 77 6 73.5 30Q72 ${y} 60 ${y - 2.5}Q48 ${y} 46.5 30Z`, h, 1.4);
const FRONT = {
  short: (h) => cap0(h),
  crop: (h) => S('M47 25C46 8.5 74 8.5 73 25Q66 18.5 60 18.5Q54 18.5 47 25Z', h, 1.2),
  long: (h) => S('M46 34C42 5 78 5 74 34Q71 20 60 17Q49 20 46 34Z', h, 1.4),
  curl: (h) => S('M46 32C42 5 78 5 74 32Q70 20 64 22Q58 14 50 23Q48 26 46 32Z', h, 1.4),
  afro: (h) => S('M46.5 28C45 9 75 9 73.5 28Q68 19 60 19Q52 19 46.5 28Z', h, 1),
  bun: (h) => S('M46 33C42 5 78 5 74 33Q71 20 60 16Q49 20 46 33Z', h, 1.4) + L('M60 9V16', 1, 0.4),
  braid: (h) => S('M46 33C42 5 78 5 74 33Q71 20 60 16Q49 20 46 33Z', h, 1.4),
  queue: (h) => S('M50 14C56 5 72 8 73.5 27Q70 14 50 14Z', h, 1.1),
  topknot: (h) => S('M47 24C46 9 74 9 73 24Q60 16 47 24Z', h, 1.2) + O(60, 6, 4.6, h, 1.2, 6),
};
FRONT.tail = FRONT.braids = FRONT.braid;
const overBraid = (h) =>
  Array.from({ length: 7 }, (_, i) => O(47 - i * 0.7, 50 + i * 8.4, 4.2, h, 1.1, 5.4)).join('') +
  L('M41 106q2 6 0 10', 3, 0.9, '#a5382b');
export const HEAD = {
  // e is its colour
  turban: (e) =>
    S('M43 27C37 0 83 0 77 27Q60 13 43 27Z', e, 1.7) +
    L('M45 21Q60 4 74 20M47 25Q60 9 76 24M52 8Q64 6 72 14', 1.2, 0.45),
  fez: (e) =>
    S('M48 20L50.5 -3Q60 -6 69.5 -3L72 20Q60 24 48 20Z', e, 1.6) +
    L('M60 -4Q74 -2 76 14', 1.5, 0.9) +
    L('M76 14v5', 3, 0.9),
  skull: (e) =>
    S('M47 21C46 5 74 5 73 21Q60 16 47 21Z', e, 1.5) + L('M48 18Q60 13 72 18', 1.2, 0.5, lum(e) < 0.4 ? GOLD : INK),
  keffiyeh: (e, o) => {
    const [d, f] = o.k ? cloth(e, 'check', '#a5382b') : ['', e];
    return (
      d +
      S('M43 26C38 1 82 1 77 26L86 70Q76 80 71 64L73 30Q60 19 47 30L49 64Q44 80 34 70Z', f, 1.6) +
      L('M44 20Q60 11 76 20', 5, 1, '#241c1a') +
      L('M44 20Q60 11 76 20', 1, 0.5, '#8a7a6a')
    );
  },
  straw: (e) =>
    O(60, 19, 31, e, 1.7, 6.4) +
    S('M46 18C45 0 75 0 74 18Q60 22 46 18Z', e, 1.6) +
    L('M46 14Q60 18 74 14', 3.4, 0.95, '#7a2f2a') +
    L('M34 19Q60 27 86 19M52 4Q60 1 68 4', 0.9, 0.4),
  cone: (e) =>
    S('M26 26L60 -9L94 26Q60 15 26 26Z', e, 1.7) + L('M60 -8L42 21M60 -8L78 21M60 -8V18M38 14Q60 6 82 14', 0.9, 0.4),
  felt: (e) =>
    O(60, 19.5, 24, e, 1.7, 5) +
    S('M47 19Q46 -1 54 -1Q60 4 66 -1Q74 -1 73 19Q60 23 47 19Z', e, 1.6) +
    L('M47 15Q60 19 73 15', 3.4, 0.9, dark(e, 0.45)),
  tophat: (e) =>
    O(60, 18.5, 22, e, 1.7, 4.4) +
    S('M48 18L46.5 -16Q60 -19 73.5 -16L72 18Q60 21 48 18Z', e, 1.7) +
    L('M48 12Q60 15 72 12', 4, 0.9, '#7a2f2a'),
  bowler: (e) => O(60, 19, 21, e, 1.7, 4.4) + S('M46 18C45 -4 75 -4 74 18Q60 22 46 18Z', e, 1.7),
  tricorn: (e) => S('M31 21Q60 -16 89 21Q60 9 31 21Z', e, 1.8) + L('M35 19Q60 5 85 19', 1.8, 0.9, GOLD),
  cap: (e) => S('M45 21C43 5 72 2 78 14L86 21Q66 14 45 21Z', e, 1.7) + L('M50 14Q62 7 74 13', 1, 0.4),
  visor: (e) => S('M46 21C45 4 75 4 74 21Z', e, 1.6) + S('M60 19H88Q88 24 74 23Z', dark(e, 0.15), 1.4),
  fur: (e) =>
    S('M43 26C38 0 82 0 77 26Q60 18 43 26Z', e, 1.7) +
    L('M46 14l3 6M52 7l2 7M60 5v8M68 7l-2 7M74 14l-3 6M48 24l2-5M72 24l-2-5', 1.4, 0.5, mix(e, '#ffffff', 0.4)),
  beret: (e) => S('M44 20Q36 4 62 4Q86 6 78 18Q60 13 44 20Z', e, 1.6) + L('M61 4v-4', 2, 0.9),
  knit: (e) =>
    S('M46 24C43 0 77 0 74 24Z', e, 1.6) +
    S('M45 18H75V26H45Z', mix(e, '#ffffff', 0.25), 1.3) +
    L('M50 18v8M56 18v8M62 18v8M68 18v8', 0.9, 0.4) +
    O(60, 1, 4, mix(e, '#ffffff', 0.4), 1.2),
  hood: (e) => S('M42 40C36 -2 84 -2 78 40L74 60Q78 30 60 17Q42 30 46 60Z', e, 1.6),
  round: (e) => S('M46 23C44 -1 76 -1 74 23Q60 17 46 23Z', e, 1.6) + L('M47 17Q60 12 73 17M54 5Q60 2 66 5', 1.1, 0.45),
  bonnet: (e) =>
    S('M44 38C38 1 82 1 76 38Q74 20 60 18Q46 20 44 38Z', e, 1.6) +
    L('M46 24Q60 10 74 24', 1.2, 0.45) +
    L('M44 37Q50 50 58 53M76 37Q70 50 62 53', 1.6, 0.8, e),
  kerchief: (e, o) => {
    const [d, f] = o.k ? cloth(e, 'print', '#a5382b') : ['', e];
    return (
      d +
      S('M44 42C36 1 84 1 76 42Q75 22 60 19Q45 22 44 42Z', f, 1.6) +
      (o.chin
        ? S('M44 40Q50 54 60 54Q70 54 76 40Q74 56 66 58L70 68L61 62L52 68L54 58Q46 56 44 40Z', f, 1.3)
        : S('M73 40L86 54L78 58L71 48Z', f, 1.3)) +
      L('M48 24Q60 11 72 24', 1.1, 0.4)
    );
  },
  headwrap: (e, o) => {
    const [d, f] = o.k ? cloth(e, 'print', '#2f3d5c') : ['', e];
    return (
      d +
      S('M44 26C32 -8 88 -8 76 26Q60 13 44 26Z', f, 1.7) +
      L('M46 20Q60 -2 76 18M48 10Q62 -6 74 8M45 24Q60 8 74 24', 1.2, 0.4) +
      S('M70 4Q86 -8 88 4Q86 12 74 10Z', f, 1.5)
    );
  },
  sunveil: (e) => HEAD.hijab('#3a3440') + HEAD.straw(e),
  wreath: (e) =>
    L('M46.5 27Q60 15 73.5 27', 3.4, 0.95, '#5a4a2a') +
    [0, 1, 2, 3, 4, 5, 6]
      .map((i) => {
        const a = -78 + i * 26,
          x = 60 + 14.5 * Math.sin((a * Math.PI) / 180),
          y = 33 - 13 * Math.cos((a * Math.PI) / 180);
        return (
          `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="3" ry="6" fill="${i % 2 ? e : mix(e, '#cfe08a', 0.4)}" stroke="${INK}" stroke-width="1" transform="rotate(${a + (i % 2 ? 24 : -20)} ${f1(x)} ${f1(y)})"/>` +
          (i % 2 ? O(x, y - 4, 2.1, '#f3d25a', 0.7) : '')
        );
      })
      .join(''),
  hijab: (e) =>
    S(
      'M41 36C34 -4 86 -4 79 36Q82 56 90 76Q60 94 30 76Q38 56 41 36ZM47.5 32C48 46 53 52.5 60 52.5C67 52.5 72 46 72.5 32C71 17 49 17 47.5 32Z',
      e,
      1.6,
      'fill-rule="evenodd"',
    ) + L('M40 60Q58 76 78 58M44 70Q60 82 80 68', 1.2, lum(e) < 0.3 ? 0.7 : 0.35, lum(e) < 0.3 ? '#7a747a' : INK),
  veil: (e) =>
    S('M42 34C35 -3 85 -3 78 34L90 116Q82 122 76 114L74 40Q75 19 60 18Q45 19 46 40L44 114Q38 122 30 116Z', e, 1.6) +
    L('M42 60L38 112M78 60L82 112', 1.1, 0.3),
};
const beard = (k, h) =>
  k === 2
    ? S('M47.5 34C46 54 54 60 60 60C66 60 74 54 72.5 34Q70 42 65 41Q60 38 55 41Q50 42 47.5 34Z', h, 1.2) +
      L('M57 45.5q3 1.5 6 0', 1.3, 0.8, '#8a4a3c')
    : k === 1
      ? S('M52.5 42Q57 37.5 60 40Q63 37.5 67.5 42Q63 43.5 60 41.8Q57 43.5 52.5 42Z', h, 0.8)
      : '';

export const sleeveOf = (o, s) => {
  const j = (s.x || []).find((e) => /^(jacket|frock|cardigan)$/.test(e[0]));
  return j
    ? [j[1], 'l', 0]
    : s.g === 'bare' || s.s === 'n' || s.g === 'wrap'
      ? [null, 'n', 0]
      : s.g === 'sarafan'
        ? [s.u || '#f4ecda', s.s || 'l', 1]
        : s.g === 'sari'
          ? [s.u || '#a5382b', 's', 0]
          : s.g === 'kira'
            ? [s.u || '#8a3f78', 'l', 0]
            : [s.c, s.s || 'l', wideArm.has(s.g) ? 2 : 0];
};
const hang = (o, s, side) => {
  const [c, l, w] = sleeveOf(o, s),
    K = o.skin,
    g = side ? `transform="translate(120 0) scale(-1 1)"` : '',
    arm =
      S('M43 66C33 72 30 94 30.5 112L32 134L40 133.5L41 114Q42 94 48 82Z', K, 1.4) +
      small('open', K, 36, 131.5, 86, 0.92);
  return `<g ${g}>${arm}${l === 'n' ? '' : l === 's' ? S('M44 64C33 70 29 82 29 96L42 98Q43 90 49 80Z', c, 1.6) : w === 2 ? S('M42 64C28 74 20 104 19 126L39 131Q44 104 50 84Z', c, 1.6) : S('M43 65C32 71 29 94 29.5 112L31 131L41 130.5L42 114Q43 94 49 82Z', c, 1.6)}</g>`;
};

export function figure(o) {
  // o: spec, skin, hair, lady, y (year), seed, two (no raised arm), hat (0: bareheaded)
  const s = o.spec,
    r = rng(o.seed || 1),
    sk = o.skin,
    hr = o.old ? '#b8b0a4' : o.hair || '#2c1c14',
    q0 = ['#a5382b', '#2f5b8a', '#3f7a4a', '#7a3f78', '#2f3d5c'][Math.floor(r() * 5)],
    [dc, c] = cloth(s.c, s.p, q0, 1),
    [dd, d] = s.d ? cloth(s.d, s.q, q0, 1) : ['', '#6f6558'],
    X = s.x || [],
    has = (k) => X.find((e) => e[0] === k),
    y = o.y || 1900;
  const stock = has('stock')?.[1] || (y >= 1700 && y < 1960 && (s.f || 'shoe') === 'shoe' ? '#d9cdb4' : null),
    p = {
      sk,
      f: s.f,
      c0: s.c,
      d: s.d,
      n: s.n,
      y,
      lady: o.lady,
      u: s.u,
      dd: s.d,
      stock,
      jean: s.d === '#50719a',
      v: r() < 0.5,
      out: (y >= 1960 && r() < 0.5) || s.l === 'sarong',
      over: s.l === 'trouser' || s.l === 'wrapskirt',
      b: q0,
    };
  const jac = has('jacket') || has('frock'),
    low =
      s.l &&
      (LOW[s.l] ||
        (s.l === 'skirt'
          ? (a, b) => skirt(a, b, y < 1915 || (y < 1960 && r() < 0.4))
          : s.l === 'wrapskirt'
            ? (a, b) => LOW.sarong(a, { ...b, n: s.n })
            : null)),
    full = FULL[s.g];
  let body = FEET[s.f || 'shoe'](sk, has('stock') ? undefined : undefined);
  if (full) {
    if (low && /gown|boubou|deel|wrap/.test(s.g) && s.n !== 'L') body += low(d, p);
    if (s.l === 'hakama') p.hak = 1;
    body += full(c, p) + (s.l === 'hakama' ? LOW.hakama(s.d || '#3d4a5c', p) : '');
  } else body += (low || LOW.trouser)(d, p) + (TOP[s.g] || TOP.shirt)(c, { ...p, n: s.n });
  if (s.p === 'embr')
    body += full
      ? hem(40, 80, Y[s.n || 'L'] - 14, q0) + L('M53 60L60 84L67 60', 2.2, 0.9, q0)
      : L('M53 60L60 82L67 60', 2.2, 0.9, q0) + hem(44, 76, 106, q0);
  if (jac && !o.lady && !full && r() < 0.8) body += S('M52 57H68L64 88H56Z', '#f7f0df', 1);
  const cl = has('cloak'),
    lay = [
      'vest',
      'braces',
      'tie',
      'neck',
      'beads',
      'jacket',
      'frock',
      'cardigan',
      'apron',
      'sash',
      'shawl',
      'poncho',
      'blanket',
      'bag',
    ]
      .filter((k) => has(k))
      .map((k) => LAYER[k](has(k)[1], p))
      .join('');
  const h = o.hat === 0 ? null : s.h,
    cover = /hijab|veil|keffiyeh|hood/.test(h || ''),
    st = s.r || (o.lady ? 'tail' : 'short'),
    hair = BACK[st] && !(h && /afro|bun|curl/.test(st)) && !cover ? BACK[st](hr) : '',
    fr = h && /hijab|headwrap|turban|keffiyeh|bonnet|sunveil/.test(h) ? '' : (FRONT[st] || FRONT.short)(hr);
  const head =
    face(sk, { hr, lady: o.lady }) +
    (s.b ? beard(s.b, hr) : '') +
    fr +
    (st === 'braid' && !cover ? overBraid(hr) : '') +
    (h ? HEAD[h](s.e || '#f3ead6', { k: s.k, chin: /west|med/.test(o.zone || '') }) : '') +
    (has('ear') && !/hijab|veil/.test(h || '') ? O(47, 39, 1.7, GOLD, 0.7) + O(73, 39, 1.7, GOLD, 0.7) : '');
  return [
    120,
    236,
    `<g transform="translate(0 22)">${dc || dd ? `<defs>${dc}${dd}</defs>` : ''}${hair}<g ${o.lady ? 'transform="translate(4.8 0) scale(.92 1)"' : ''}>${cl ? cloakBack(cl[1]) : ''}${body}${hang(o, s, 0).replaceAll(`fill="${s.c}"`, `fill="${c}"`)}${o.two ? hang(o, s, 1).replaceAll(`fill="${s.c}"`, `fill="${c}"`) : ''}${lay}${cl ? cloakFront(cl[1]) : ''}</g>${head}</g>`,
  ];
}
export function reach(o) {
  // the raised arm, with what the hand holds. It turns about its shoulder at 0, 118
  const s = o.spec,
    [c, l, w] = sleeveOf(o, s);
  return [
    170,
    236,
    `<g transform="translate(0 118)">${(HOLD[o.hold || 'none'] || HOLD.none)(o.c || '#a92c26')}${S('M2 -7C14 -10 30 5 44 12L64 5.5L67.5 14.5L44 28C28 27 8 13 -2 6Z', o.skin, 1.5)}${o.hold && o.hold !== 'none' ? small('grip', o.skin, 61.5, 11.5, -12) : small('open', o.skin, 65.5, 10.5, -14)}${l === 'n' ? '' : l === 's' ? S('M2 -9C10 -11 20 -4 29 3L21 18C12 14 4 11 -3 7Z', c, 1.6) : w === 2 ? S('M2 -9C14 -13 30 3 46 10L62 6L66 30Q46 44 30 34C16 28 6 16 -3 7Z', c, 1.6) : S('M2 -8.5C14 -12 30 4 44 11L63 4.5L67 14.5L44 29.5C28 28.5 8 14 -3 7Z', c, 1.6)}</g>`,
  ];
}
// cloth never has nearly the colour of the skin, or a shirt looks like no shirt
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  lab = (c) => {
    const [r, g, b] = rgb(c).map(lin),
      l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b),
      m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b),
      s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
    return [
      0.2105 * l + 0.7936 * m - 0.0041 * s,
      1.978 * l - 2.4286 * m + 0.4506 * s,
      0.0259 * l + 0.7828 * m - 0.8087 * s,
    ];
  };
const off = (a, b) => {
  const p = lab(a),
    q = lab(b);
  return 100 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
};
export function apart(c, skin, far = 13) {
  if (!/^#[0-9a-f]{6}$/i.test(c || '') || off(c, skin) >= far) return c;
  const pale = lab(c)[0] >= lab(skin)[0] - 0.02;
  for (const k of [0.2, 0.35, 0.5, 0.65, 0.8])
    for (const to of pale ? ['#fffdf6', '#2c2a36'] : ['#241c22', '#fffdf6']) {
      const n = mix(c, to, k);
      if (off(n, skin) >= far) return n;
    }
  return c;
}
// a small crowd: women and men in turn, everyone a little different
export function people(d, year, n, r, o = {}) {
  const A = o.look || {},
    T = tones(d),
    H = HAIRS(d),
    pick = (a) => a[Math.floor(r() * a.length)],
    z = d.region === 'Europe' ? 'west' : /Western Asia|Northern Africa/.test(d.sub || '') ? 'med' : '',
    off = r() < 0.5 ? 1 : 0;
  return Array.from({ length: n }, (_, i) => {
    let lady = (i + off) % 2;
    if (o.only === 'm') lady = 0;
    if (o.only === 'w') lady = 1;
    let s = lady ? A.w : A.m;
    if (!s) {
      lady = 1 - lady;
      s = lady ? A.w : A.m;
    }
    if (!s) return null;
    s = { ...s, x: (s.x || []).map((e) => [...e]) };
    // nobody wears exactly the same cloth
    if (i > 1) {
      const k = (r() - 0.5) * 0.3,
        sh = (c) => (c && lum(c) < 0.86 && lum(c) > 0.22 ? mix(c, k > 0 ? '#f5e6c4' : '#2f241c', Math.abs(k)) : c);
      s.c = s.g === 'gown' && lum(s.c) < 0.3 ? s.c : sh(s.c);
      s.d = sh(s.d);
    }
    if (o.wear === 'apron')
      s.x = s.x.filter((e) => !/apron|shawl|cloak|poncho/.test(e[0])).concat([['apron', o.ac || '#e9dcc0']]);
    if (o.wear === 'lab') {
      s = {
        g: 'shirt',
        c: '#f3ead6',
        l: 'trouser',
        d: '#5a6268',
        x: [['frock', '#f7f2e6']],
        r: s.r,
        b: s.b,
        ...(lady ? { h: s.h === 'hijab' ? 'hijab' : undefined, e: s.e } : {}),
      };
    }
    const skin = pick(T);
    if (s.c && s.g !== 'bare') s.c = apart(s.c, skin);
    if (s.h) s.e = apart(s.e, skin, 10);
    for (const e of s.x)
      if (/^(jacket|frock|cardigan|shawl|cloak|poncho|blanket)$/.test(e[0])) e[1] = apart(e[1], skin, 10);
    return {
      spec: s,
      lady,
      y: year,
      skin,
      hair: pick(H),
      old: r() < 0.16,
      hat: (s.m && r() < 0.5) || (o.hat === 'none' && !/hijab|veil|turban|keffiyeh/.test(s.h || '')) ? 0 : 1,
      zone: z,
      hold: o.hold?.[i % o.hold.length] || 'none',
      c: o.c,
      seed: 1 + Math.floor(r() * 1e6),
    };
  }).filter(Boolean);
}
