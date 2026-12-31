// Paper cut-outs for the pop-up history book, drawn in ink and watercolour. 100 units are one unit
// in the scene.
// Every piece is [width, height, drawing]; it stands on its bottom edge. Nothing here copies a flag
// or a real person.
import { rng, hash } from '../engine/core.js';
import { bloom, plant } from '../art/scenery.js';
import { small } from '../art/small-hands.js';
import { bloss, grit, heap } from '../art/coffee-heaps.js';

const INK = '#3a2415',
  f1 = (n) => (+n).toFixed(1);
const S = (d, f, w = 2, x = '') =>
  `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const L = (d, w = 1.3, o = 0.75, c = INK) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const F = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
const R = (x, y, w, h, f, r = 0, sw = 1.8) =>
  `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`;
const O = (x, y, r, f, sw = 1.8, ry) =>
  `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(ry ?? r)}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`;
const T = (x, y, k, s, r = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${k})">${s}</g>`;
const N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const words = (x, y, t, s = 18, c = INK, w = 700) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-weight="${w}" font-size="${s}" fill="${c}">${t}</text>`;
let gid = 0;
const grad = (a, b, x = 0, y = 1) => {
  const i = 'g' + ++gid;
  return [
    `<linearGradient id="${i}" x2="${x}" y2="${y}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,
    `url(#${i})`,
  ];
};
const WOOD = '#8f5d37',
  DARK = '#5d3820',
  CREAM = '#f3e3bf',
  GOLD = '#d3a04a',
  LEAF = '#4f7a47',
  LEAF2 = '#6f9654',
  CHERRY = '#a92c26';

// ---- ships, facing right
const crew = (x, y, c = '#41658a') =>
  `<circle cx="${x}" cy="${y - 13}" r="3.6" fill="#a8744c" stroke="${INK}" stroke-width="1"/><path d="M${x - 5} ${y}q0-9 5-9t5 9z" fill="${c}" stroke="${INK}" stroke-width="1"/>`;
const pennant = (x, y, c, l = 46) =>
  S(
    `M${x} ${y}q${-l * 0.3} -6 ${-l * 0.55} 0t${-l * 0.45} 2q${l * 0.2} 3 ${l * 0.1} 6q${l * 0.3} -4 ${l * 0.5} 0t${l * 0.4} 1z`,
    c,
    1.3,
  );
const billow = (x, y, w, h, c = CREAM) =>
  S(
    `M${x} ${y}H${x + w}Q${x + w + 15} ${y + h * 0.55} ${x + w + 3} ${y + h}Q${x + w / 2} ${y + h - 10} ${x + 3} ${y + h}Q${x + 14} ${y + h * 0.5} ${x} ${y}Z`,
    c,
    1.8,
  ) +
  L(
    N(3, (i) => `M${x + (w * (i + 1)) / 4} ${y + 2}q9 ${h * 0.45} 2 ${h - 9}`),
    0.9,
    0.4,
  ) +
  L(`M${x + 8} ${y + h * 0.38}q${w / 2} 5 ${w - 2} 0M${x + 9} ${y + h * 0.7}q${w / 2} 4 ${w - 2} 0`, 0.9, 0.35) +
  `<path d="M${x - 5} ${y}h${w + 10}" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>`;
export const ship = {
  dhow: (c) => [
    380,
    340,
    crew(110, 252, c) +
      crew(236, 256, '#7a4a2a') +
      crew(262, 258) +
      `<path d="M176 262L198 34" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/>` +
      S('M62 214C130 150 214 82 306 26C300 104 282 176 244 240C186 212 124 206 62 214Z', CREAM, 2.2) +
      L('M108 206C166 158 236 98 300 60M160 210C206 178 258 138 294 104M206 222C234 206 262 188 282 164', 1, 0.4) +
      `<path d="M56 218L312 20" stroke="${WOOD}" stroke-width="5" stroke-linecap="round"/>` +
      L('M198 40L330 238M198 40L64 246', 1, 0.55) +
      pennant(198, 32, c) +
      S(
        'M20 226C34 296 96 330 186 330C272 330 330 306 366 222C330 252 292 260 246 262C168 266 84 260 54 236Z',
        WOOD,
        2.4,
      ) +
      S('M20 226L54 236C62 244 70 250 80 254L70 218L24 210Z', '#7a4a2a', 2) +
      L('M44 268C120 292 262 290 338 262M62 294C130 312 240 312 312 292', 1.2, 0.5) +
      `<path d="M46 256C120 280 260 278 344 250" fill="none" stroke="${c}" stroke-width="6"/>` +
      [110, 150, 190, 230].map((x) => O(x, 284, 3, GOLD, 1)).join(''),
  ],
  galleon: (c) => {
    const m = [
      [196, 60, 1],
      [304, 34, 1.1],
      [406, 66, 0.92],
    ];
    return [
      560,
      430,
      L('M430 330L548 262M196 60L70 300M304 34L196 330M406 66L304 340M540 266L406 66M406 66L470 330', 1.1, 0.55) +
        m
          .map(([x, y]) => `<path d="M${x} 350V${y}" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/>`)
          .join('') +
        S('M112 300L212 96C214 170 206 240 184 302C160 292 136 292 112 300Z', CREAM, 1.8) +
        m
          .slice(1)
          .map(
            ([x, y, k]) =>
              billow(x - 28 * k, y + 22, 56 * k, 44 * k) +
              billow(x - 40 * k, y + 76 * k, 80 * k, 64 * k) +
              billow(x - 50 * k, y + 154 * k, 100 * k, 84 * k),
          )
          .join('') +
        pennant(196, 62, c, 50) +
        pennant(304, 36, c, 62) +
        pennant(406, 68, c, 46) +
        `<path d="M440 334L548 258" stroke="${DARK}" stroke-width="6" stroke-linecap="round"/>` +
        [240, 268, 350, 372].map((x, i) => crew(x, 336, i % 2 ? c : '#7a4a2a')).join('') +
        S('M44 246C48 330 70 398 128 412H430C468 404 496 366 506 322L452 330H214L206 296H118L112 262Z', WOOD, 2.4) +
        S('M44 246L112 262L118 296H206L212 318H60C52 296 46 270 44 246Z', '#a8713f', 2) +
        `<path d="M66 340H498" stroke="${c}" stroke-width="9"/>` +
        L('M70 366H484M84 388H468M58 318H212', 1.2, 0.5) +
        N(9, (i) => R(120 + i * 38, 352, 13, 12, '#3a2415', 1, 1)) +
        [66, 84, 134, 156, 178].map((x, i) => R(x, i < 2 ? 274 : 304, 11, 12, '#f0c877', 2, 1.2)).join('') +
        S('M506 322q22-10 16-34q-10 10-24 18z', GOLD, 1.6) +
        O(50, 236, 7, '#f0c877', 1.6),
    ];
  },
  steamer: (c) => [
    600,
    330,
    L('M150 92L40 214M150 92L300 210M450 84L330 210M450 84L574 214', 1.1, 0.5) +
      `<path d="M150 220V84M450 220V76" stroke="${DARK}" stroke-width="6" stroke-linecap="round"/>` +
      S('M164 104H232Q242 142 228 176H168Q178 140 164 104Z', CREAM, 1.6) +
      pennant(150, 88, c, 46) +
      pennant(450, 80, c, 40) +
      S('M282 206L288 82H334L340 206Z', '#2f2a28', 2.2) +
      F('M286.5 112L288 92H334L335.5 112Z', c) +
      O(311, 82, 23, '#171412', 1.8, 5) +
      R(204, 184, 216, 32, CREAM, 3, 2) +
      N(9, (i) => R(214 + i * 23, 192, 12, 14, '#8fb0b8', 2, 1.1)) +
      R(240, 162, 60, 24, '#e6cf9f', 2) +
      [120, 176, 446, 492].map((x, i) => crew(x, 216, i % 2 ? c : '#41658a')).join('') +
      S('M16 208C30 268 48 306 82 316H520C554 306 578 262 590 204L560 216H40Z', '#33302f', 2.4) +
      `<path d="M40 288H556" stroke="#8a2f22" stroke-width="22"/>` +
      `<path d="M24 230H584" stroke="${GOLD}" stroke-width="3"/>` +
      N(11, (i) => O(70 + i * 46, 252, 5, '#e8c98a', 1.2)) +
      S('M246 300A60 60 0 01366 300Z', '#c23b2b', 2.2) +
      N(7, (i) => {
        const a = (Math.PI * (i + 1)) / 8;
        return L(`M306 298L${f1(306 + Math.cos(a) * 56)} ${f1(298 - Math.sin(a) * 56)}`, 2, 0.8, CREAM);
      }) +
      O(306, 296, 12, GOLD, 1.6),
  ],
  freighter: (c) => [
    620,
    300,
    L('M170 70L90 176M170 70L252 176M440 66L356 176M440 66L520 176', 1.2, 0.55) +
      `<path d="M170 190V62M440 190V58" stroke="#6b5a45" stroke-width="7"/><path d="M170 160L96 96M170 160L246 92M440 160L364 92M440 160L514 96" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>` +
      R(270, 96, 76, 94, CREAM, 2, 2) +
      R(262, 88, 92, 14, '#e8d3a4', 2) +
      N(4, (i) => R(276 + i * 17, 108, 11, 12, '#6f97a3', 1, 1.1)) +
      N(4, (i) => O(284 + i * 16, 142, 4, '#6f97a3', 1)) +
      S('M288 90L292 38H326L330 90Z', c, 2) +
      F('M291 54L292 40H326L327 54Z', '#2a2220') +
      [120, 200, 396, 474].map((x) => R(x, 170, 40, 20, '#b98b52', 3, 1.6)).join('') +
      S('M12 176C24 236 44 276 74 286H548C584 270 604 224 612 172L570 190H44Z', '#3d4a52', 2.4) +
      `<path d="M36 262H582" stroke="#93382a" stroke-width="20"/><path d="M22 204H604" stroke="${CREAM}" stroke-width="3"/>` +
      words(500, 236, 'COFFEE', 20, CREAM),
  ],
  box: (c) => {
    const K = ['#a5503a', '#41658a', '#c79540', '#567f4d', c, '#8a4a24'];
    return [
      640,
      290,
      N(4, (r) =>
        N(11, (i) =>
          r > 2 && (i < 2 || i > 8)
            ? ''
            : R(116 + i * 41, 170 - r * 30, 40, 29, K[(i * 5 + r * 3) % 6], 1, 1.4) +
              L(
                `M${126 + i * 41} ${174 - r * 30}v21M${136 + i * 41} ${174 - r * 30}v21M${146 + i * 41} ${174 - r * 30}v21`,
                0.8,
                0.35,
              ),
        ),
      ) +
        R(48, 58, 54, 140, CREAM, 2, 2) +
        R(36, 50, 78, 18, '#e8d3a4', 2) +
        N(5, (i) => R(54 + i * 9, 74, 6, 9, '#46606a', 0, 0.8)) +
        N(3, (r) => N(3, (i) => R(56 + i * 15, 96 + r * 26, 9, 12, '#46606a', 1, 0.9))) +
        S('M66 50L68 22H86L88 50Z', c, 1.6) +
        S('M14 192C22 244 38 270 64 280H580C606 262 624 224 632 184L596 200H40Z', '#2f4657', 2.4) +
        `<path d="M34 260H606" stroke="#93382a" stroke-width="18"/><path d="M22 214H624" stroke="${CREAM}" stroke-width="3"/>`,
    ];
  },
};
// paper waves, cut in scallops
export const waves = (w, h, c, seed = 1, foam = '#f4ead2') => {
  const n = Math.round(w / 62),
    s = w / n;
  let d = `M0 ${h}V26`,
    e = '';
  for (let i = 0; i < n; i++) {
    const x = i * s;
    d += `Q${f1(x + s * 0.5)} 40 ${f1(x + s * 0.86)} 6Q${f1(x + s * 0.8)} 24 ${f1(x + s)} 26`;
    e += `M${f1(x + s * 0.12)} 34Q${f1(x + s * 0.52)} 48 ${f1(x + s * 0.86)} 14`;
  }
  return [
    w,
    h,
    S(d + `V${h}Z`, c, 2) +
      L(e, 3.5, 0.85, foam) +
      L(
        N(
          n * 2,
          (i) =>
            `M${f1((i * s) / 2 + ((seed * 17) % 20))} ${f1(56 + ((i * 37 + seed * 11) % Math.max(8, h - 66)))}q12 -7 24 0`,
        ),
        1.6,
        0.45,
        foam,
      ),
  ];
};
export const puff = (k = 0) => [
  150,
  100,
  S(
    'M22 84C-2 80 2 52 26 54C22 28 54 16 68 34C80 8 122 20 118 48C144 46 150 80 124 84Z',
    ['#f6ecd6', '#e2d6c0', '#8f8779', '#5b5750'][k],
    2,
  ) + L('M40 62q10 -14 24 -6M84 54q12 -10 22 2', 1.4, 0.4),
];

// ---- on the road. Wheels and legs are separate so they can turn and walk
export const wheel = (r, k = 0, c = '#5d3820') => [
  r * 2 + 4,
  r * 2 + 4,
  k
    ? O(r + 2, r + 2, r, '#2c2826', 2) +
      O(r + 2, r + 2, r * 0.5, '#d9c9a6', 1.6) +
      N(5, (i) => O(r + 2 + Math.cos(i * 1.257) * r * 0.28, r + 2 + Math.sin(i * 1.257) * r * 0.28, r * 0.07, INK, 0))
    : `<circle cx="${r + 2}" cy="${r + 2}" r="${r - 1.5}" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="${r + 2}" cy="${r + 2}" r="${r - 1.5}" fill="none" stroke="${c}" stroke-width="4"/>` +
      N(8, (i) => {
        const a = (i * Math.PI) / 4;
        return `<path d="M${r + 2} ${r + 2}L${f1(r + 2 + Math.cos(a) * (r - 3))} ${f1(r + 2 + Math.sin(a) * (r - 3))}" stroke="${c}" stroke-width="3.5"/>`;
      }) +
      O(r + 2, r + 2, r * 0.2, GOLD, 1.4),
];
export const loco = (c) => [
  350,
  210,
  R(18, 50, 96, 122, c, 4, 2.4) +
    R(8, 38, 116, 16, '#2f2a28', 4, 2) +
    R(30, 66, 34, 36, '#f0d79c', 3) +
    R(72, 66, 30, 36, '#f0d79c', 3) +
    S('M112 84H292Q312 84 312 106V150H112Z', '#3a3634', 2.4) +
    [150, 196, 242].map((x) => `<path d="M${x} 85V149" stroke="${GOLD}" stroke-width="4"/>`).join('') +
    S('M262 84L256 40H296L290 84Z', '#2a2624', 2.2) +
    S('M250 42L258 22H294L302 42Z', '#2a2624', 2.2) +
    S('M168 84V66Q180 54 192 66V84Z', GOLD, 1.8) +
    S('M214 84V72Q224 62 234 72V84Z', GOLD, 1.8) +
    O(312, 118, 13, '#f3d68f', 2) +
    R(10, 150, 316, 20, c, 3, 2.2) +
    S('M318 170L346 200H296Z', '#8a3324', 2),
];
export const wagon = (c, n = 7) => [
  250,
  150,
  N(n, (i) => T(20 + (i % 4) * 50 + (i > 3 ? 26 : 0), i > 3 ? 34 : 60, 0.62, sackArt(i))) +
    R(8, 84, 234, 40, c, 3, 2.4) +
    L('M28 86v36M66 86v36M104 86v36M142 86v36M180 86v36M218 86v36', 1.4, 0.5) +
    `<path d="M0 118h250" stroke="#2f2a28" stroke-width="7"/>`,
];
const sackArt = (k = 0) =>
  S(
    'M10 74C0 50 8 22 24 14L18 2Q38 10 58 2L52 14C70 24 76 50 66 74Q38 82 10 74Z',
    ['#c9a873', '#bd9a64', '#d3b684'][k % 3],
    2,
  ) +
  L('M24 15Q38 21 52 15M18 34q6 20 0 36M58 32q-6 20 2 38', 1.3, 0.5) +
  `<ellipse cx="38" cy="48" rx="8" ry="11" fill="${DARK}" transform="rotate(24 38 48)"/><path d="M42 39c-6 7 1 12 -8 18" fill="none" stroke="#c9a873" stroke-width="1.8"/>`;
export const sack = (k) => [76, 82, sackArt(k)];
export const sacks = (n = 6) => {
  const rows = n > 5 ? [3, 2, 1] : n > 2 ? [2, 1] : [n],
    w = rows[0] * 70 + 10,
    h = rows.length * 58 + 30;
  let i = 0;
  return [
    w,
    h,
    rows
      .map((q, r) => N(q, (j) => T(5 + r * 35 + j * 70, h - 80 - r * 58, 1, sackArt(i++))))
      .reverse()
      .join(''),
  ];
};
export const lorry = (c, modern) =>
  modern
    ? [
        380,
        190,
        R(8, 22, 246, 128, CREAM, 6, 2.4) +
          `<path d="M12 112H250" stroke="${c}" stroke-width="16"/>` +
          words(130, 84, 'COFFEE', 34, c) +
          S('M262 150V52Q262 42 274 42H322Q334 42 342 60L364 98V150Z', c, 2.4) +
          S('M292 58H322L340 96H292Z', '#a9c6cc', 1.8) +
          R(4, 146, 364, 14, '#2f2a28', 3),
      ]
    : [
        350,
        190,
        N(6, (i) => T(12 + (i % 3) * 60 + (i > 2 ? 28 : 0), i > 2 ? 4 : 42, 0.74, sackArt(i))) +
          R(6, 86, 208, 46, WOOD, 3, 2.4) +
          L('M10 102H210M10 118H210M58 88v42M110 88v42M162 88v42', 1.3, 0.5) +
          S('M220 140V44Q220 34 232 34H282L292 84H334Q344 86 344 98V140Z', c, 2.4) +
          S('M236 46H274L282 82H236Z', '#c9dcd8', 1.8) +
          L('M302 92v40M314 92v40M326 92v40', 1.6, 0.6) +
          O(340, 108, 8, '#f3d68f', 1.8) +
          R(2, 132, 344, 13, '#2f2a28', 3),
      ];
const leg = (w, h, f) =>
  S(
    `M${w * 0.2} 0H${w * 0.8}L${w * 0.66} ${h * 0.5}L${w * 0.7} ${h * 0.86}L${w * 0.92} ${h}H${w * 0.28}L${w * 0.36} ${h * 0.5}Z`,
    f,
    1.8,
  );
export const limb = (w, h, f) => [w, h, leg(w, h, f)];
export const camel = (c) => [
  320,
  210,
  S(
    'M34 122C22 96 40 72 74 70C92 66 98 34 126 30C158 28 160 66 188 74C214 82 226 98 236 96C252 92 246 46 268 26C274 14 296 14 306 26C318 32 316 44 304 46L282 50C274 78 276 128 236 142C190 158 90 160 54 146C42 140 36 134 34 122Z',
    '#c79a5e',
    2.4,
  ) +
    L('M34 120q-14 10 -10 34M272 30l-4-12M288 34h2M300 40l8 0', 2, 0.9) +
    S('M84 72Q126 52 178 74L186 128H78Z', c, 2) +
    L('M84 86h98M81 102h103M80 116h105', 3.5, 0.8, GOLD) +
    T(66, 78, 0.62, sackArt(0)) +
    T(150, 80, 0.62, sackArt(1)) +
    L('M282 50Q240 78 186 84', 1.6, 0.8),
];
export const mule = (c) => [
  250,
  160,
  S(
    'M28 74C28 50 52 44 90 46H150C172 42 184 22 200 10L206 -2L214 12C232 20 242 36 240 48C236 58 220 52 212 48C200 60 198 92 180 104C140 116 70 116 44 104C32 96 28 86 28 74Z',
    '#8b7260',
    2.4,
  ) +
    L('M28 72q-14 12 -10 42M224 26h1.5', 2.6, 0.9) +
    S('M80 44H152L156 78H76Z', c, 1.8) +
    T(58, 30, 0.66, sackArt(1)) +
    T(118, 30, 0.66, sackArt(2)) +
    L('M204 22L186 30', 1.6, 0.7),
];
export const goat = (k = 0) => [
  150,
  120,
  S(
    'M24 66C26 46 48 44 74 46C90 46 98 36 104 24C112 12 130 14 138 28C142 36 136 42 126 42C122 58 112 80 92 84C66 90 34 88 26 78Z',
    ['#f1e4c8', '#8a6242', '#cdb48a'][k % 3],
    2.2,
  ) +
    S('M108 22C100 6 88 4 80 8C92 10 98 18 102 28ZM116 18C112 2 102 -2 94 0C104 4 108 12 110 20Z', '#6b4a2c', 1.6) +
    S('M126 42q2 12 6 14q0-10 -1-16z', '#f1e4c8', 1.3) +
    O(124, 28, 1.8, INK, 0) +
    L('M24 62q-10 -8 -8 -18', 4, 0.8),
];

// ---- people. Clothes follow the time and the climate, never a caricature
const SKIN = {
  Africa: ['#6b4027', '#7d4c2e', '#8f5b38'],
  Asia: ['#b07a50', '#c4905f', '#a36b43', '#d9ad7f'],
  Americas: ['#a86f48', '#8a5636', '#cf9d74', '#e0b58f'],
  Europe: ['#e6bd98', '#dba983', '#eec9a6'],
  Oceania: ['#8a5636', '#a36b43', '#dba983'],
};
const HAIR = ['#2a1a12', '#3a2415', '#5a3a22', '#8a5a30', '#cfc6b8'];
export function person(o) {
  // o: skin, wear, hat, a, b (colours), hold, seed. Returns the body; the raised arm is a piece of
  // its own
  const r = rng(o.seed || 1),
    sk = o.skin,
    a = o.a,
    b = o.b,
    hr = HAIR[Math.floor(r() * (o.old ? 5 : 3))];
  const shoes = (y) => F(`M42 ${y}h16v8h-20q-2-6 4-8zM64 ${y}h14q8 2 6 8h-20z`, '#2f2119');
  let body = '',
    neck = S('M52 50h16v16h-16z', sk, 1.6);
  switch (o.wear) {
    case 'robe':
      body =
        S('M36 66Q60 56 84 66L98 214H22Z', a, 2.2) +
        S('M54 62L60 214H76L70 62Z', b, 1.6) +
        `<path d="M31 122Q60 132 90 122" stroke="${GOLD}" stroke-width="8" fill="none"/>` +
        L('M40 140L34 210M86 140L90 208M48 134v78', 1.2, 0.4);
      break;
    case 'coat':
      body =
        S('M46 150H58V206H46ZM64 150H76V206H64Z', '#ece0c6', 1.6) +
        shoes(204) +
        S('M36 66Q60 56 84 66L98 164Q80 172 66 158L60 116L54 158Q40 172 22 164Z', a, 2.2) +
        S('M52 62H68L66 132H54Z', b, 1.5) +
        L('M40 100q-4 30 -8 58M80 100q4 30 8 58', 1.2, 0.4) +
        N(4, (i) => O(60, 78 + i * 14, 1.8, GOLD, 0.8)) +
        S('M53 60q7 12 14 0l-3 16h-8z', '#fbf5e6', 1.2);
      break;
    case 'suit':
      body =
        S('M42 130H58L57 208H44ZM62 130H78L76 208H63Z', b, 1.8) +
        shoes(206) +
        S('M36 66Q60 56 84 66L86 142H34Z', a, 2.2) +
        S('M52 61H68L61 104H59Z', '#fbf5e6', 1.4) +
        S('M58 66h5l2 24l-4.5 7l-4.5 -7z', o.c || CHERRY, 1) +
        L('M60 104V140M42 118h10M68 118h10', 1.3, 0.5);
      break;
    case 'dress':
      body =
        S('M40 66Q60 58 80 66L78 112Q104 164 106 214H14Q16 164 42 112Z', a, 2.2) +
        S('M46 118Q60 126 74 118L84 212H36Z', b, 1.6) +
        L('M30 150q-6 30 -8 60M90 150q6 30 8 60M52 64q8 12 16 0', 1.2, 0.45) +
        `<path d="M42 112Q60 120 78 112" stroke="${GOLD}" stroke-width="5" fill="none"/>`;
      break;
    case 'wrap':
      body =
        F('M44 200h12v14h-14zM64 200h12v14h-14z', sk) +
        S('M40 66Q60 58 80 66L82 118L92 202H28L38 118Z', a, 2.2) +
        L('M34 150H86M31 172H89M36 128H84', 5, 0.85, b) +
        S('M42 66L82 104L80 118L38 80Z', b, 1.5);
      break;
    case 'apron':
      body =
        S('M43 130H58L57 208H44ZM62 130H77L76 208H63Z', '#4b4a48', 1.8) +
        shoes(206) +
        S('M36 66Q60 57 84 66L84 136H36Z', '#f3ead6', 2.2) +
        S('M46 84H74L80 172H40Z', a, 1.9) +
        L('M48 84L52 62M72 84L68 62M50 130h20v18h-20z', 1.8, 0.7);
      break;
    case 'lab':
      body =
        S('M44 150H58L57 208H45ZM62 150H76L75 208H63Z', '#5a6268', 1.8) +
        shoes(206) +
        S('M35 66Q60 56 85 66L90 170H30Z', '#f7f2e6', 2.2) +
        S('M52 61H68L61 98H59Z', a, 1.4) +
        L('M60 98V168M40 132h13v16h-13zM70 100h10', 1.3, 0.5);
      break;
    default:
      body =
        S('M43 126H58L57 208H44ZM62 126H77L76 208H63Z', b, 1.8) +
        shoes(206) +
        S('M36 66Q60 57 84 66L84 134H36Z', a, 2.2) +
        L('M52 62q8 9 16 0M60 74V132', 1.3, 0.4);
  }
  const low =
    small('open', sk, 35.5, 133, 88, 0.95) +
    S(
      'M40 68C28 74 24 96 26 116L30 136L40 134L38 114Q40 96 46 84Z',
      o.wear === 'apron' ? '#f3ead6' : o.wear === 'lab' ? '#f7f2e6' : a,
      1.9,
    );
  const face =
    S('M43 30C42 12 78 12 77 30C78 46 70 56 60 56C50 56 42 46 43 30Z', sk, 1.9) +
    O(53.5, 34, 1.7, INK, 0) +
    O(67, 34, 1.7, INK, 0) +
    L('M60 35l2 6h-3M54 46q6 4 12 0', 1.3, 0.7) +
    L('M50 28q4-2 7 0M63 28q4-2 7 0', 1.4, 0.7, hr);
  const hair =
      o.wear === 'dress' && !/scarf|bonnet/.test(o.hat)
        ? S('M41 38C34 6 86 6 79 38C78 26 70 20 60 20C50 20 42 26 41 38Z', hr, 1.6) + O(60, 6, 9, hr, 1.5)
        : S('M42 30C40 4 80 4 78 30C74 20 46 20 42 30Z', hr, 1.6),
    beard = o.beard ? S('M44 40C46 62 74 62 76 40C70 48 50 48 44 40Z', hr, 1.4) : '';
  const hat =
    {
      turban:
        S('M38 26C34 2 86 2 82 26C70 16 50 16 38 26Z', b === a ? CREAM : b, 1.9) +
        L('M42 18Q60 4 78 18M44 24Q62 10 80 24', 1.3, 0.5),
      fez: S('M46 20L49 -6H71L74 20Z', '#a5382b', 1.8) + L('M60 -6q14 4 15 20', 2, 0.9),
      tricorn: S('M30 20Q60 -14 90 20Q60 8 30 20Z', '#3a2a20', 2) + L('M34 18Q60 4 86 18', 2, 0.9, GOLD),
      broad:
        O(60, 19, 30, '#3a2a20', 2, 6) + S('M46 18Q46 -6 60 -6T74 18Z', '#3a2a20', 1.8) + L('M46 13h28', 3, 0.9, GOLD),
      top:
        O(60, 18, 25, '#2a2422', 1.8, 5) +
        S('M46 17L44 -16H76L74 17Z', '#2a2422', 1.9) +
        `<path d="M46 10h28" stroke="${CHERRY}" stroke-width="5"/>`,
      bowler: O(60, 19, 23, '#3f342c', 1.8, 5) + S('M44 18C42 -4 78 -4 76 18Z', '#3f342c', 1.9),
      flat: S('M40 20C38 4 78 0 82 14L88 20Q62 14 40 20Z', '#7a6a55', 1.9),
      straw:
        O(60, 20, 34, '#dcbd7c', 2, 7) +
        S('M44 19C44 -2 76 -2 76 19Z', '#dcbd7c', 1.9) +
        L('M45 13h30', 4, 0.9, CHERRY),
      bonnet: S('M36 36C28 -2 92 -2 84 36C78 22 42 22 36 36Z', CREAM, 1.9) + L('M42 24Q60 8 78 24', 1.3, 0.5),
      scarf: S(
        'M38 42C32 0 88 0 82 42C82 56 78 66 74 72H46C42 66 38 56 38 42ZM44 32C44 48 52 56 60 56C68 56 76 48 76 32C74 18 46 18 44 32Z',
        b,
        1.8,
        'fill-rule="evenodd"',
      ),
      wrap: S('M40 24C34 -4 86 -4 80 24C70 14 50 14 40 24Z', b, 1.9) + O(76, 2, 8, b, 1.6),
      cone: S('M22 26L60 -8L98 26Q60 16 22 26Z', '#dcbd7c', 2) + L('M60 -6L40 21M60 -6L80 21M60 -6V18', 1, 0.4),
      cap: S('M42 20C42 0 78 0 78 20L94 22Q70 14 42 20Z', a, 1.9),
      crown: '',
    }[o.hat] || '';
  return [120, 236, T(0, 22, 1, body + low + neck + face + beard + hair + hat)];
}
export const HOLD = {
  cup: (s) =>
    S('M60 -10H82L78 10H64Z', '#fffaf0', 1.6) +
    L('M82 -6q9 0 7 7t-10 4', 2.4, 1) +
    F('M61.5 -8H80.5L80 -4H62Z', '#4a2513'),
  tray: () =>
    S('M36 -4H104V2H36Z', GOLD, 1.6) +
    T(46, -4, 0.8, S('M0 -16H16L13 0H3Z', '#fffaf0', 1.6)) +
    T(66, -4, 0.8, S('M0 -16H16L13 0H3Z', '#fffaf0', 1.6)) +
    T(86, -4, 0.8, S('M0 -16H16L13 0H3Z', '#fffaf0', 1.6)),
  plant: () =>
    S('M56 -4H86L82 16H60Z', '#b0603c', 1.7) +
    L('M71 -4V-34', 2.6, 1, '#5f4a2a') +
    [
      [71, -14, -30],
      [71, -14, 210],
      [71, -26, -40],
      [71, -26, 220],
      [71, -34, -90],
    ]
      .map(([x, y, r]) => T(x, y, 1, S('M0 0Q9 -8 24 0Q9 8 0 0Z', LEAF, 1.3), r))
      .join(''),
  book: () =>
    S('M52 -14L74 -8L96 -14V12L74 18L52 12Z', '#fbf3df', 1.7) +
    L('M74 -8V18M58 -6l12 3M58 1l12 3M80 -3l12 -3M80 4l12 -3', 1.1, 0.6),
  flag: (c) => L('M72 14V-70', 4, 1, DARK) + S('M74 -70C90 -80 102 -58 122 -68V-34C102 -26 90 -46 74 -36Z', c, 1.7),
  lamp: () => L('M72 2V-6', 2.4, 1) + S('M62 -6H82L86 22H58Z', '#f8d987', 1.7) + S('M60 -8L72 -18L84 -8Z', DARK, 1.6),
  pot: () =>
    S('M56 14C50 -2 60 -14 64 -24H80C84 -14 94 -2 88 14Z', '#b9772f', 1.8) +
    S('M88 -4L108 -18L104 -4L90 6Z', '#b9772f', 1.6) +
    O(72, -27, 9, '#b9772f', 1.6, 4),
  basket: () =>
    S('M44 -2H100L92 28H52Z', '#c79a5e', 1.8) +
    L('M47 8H97M50 18H94M58 -2L62 28M72 -2V28M86 -2L82 28', 1.2, 0.6) +
    [52, 62, 72, 82, 92].map((x, i) => O(x, -5 - (i % 2) * 5, 6, i % 3 ? CHERRY : '#c4532f', 1.2)).join(''),
  scroll: () =>
    S('M52 -22H92V24H52Z', '#fbf3df', 1.7) +
    S('M48 -28H96V-20H48ZM48 22H96V30H48Z', '#e6cf9f', 1.5) +
    L('M58 -12h28M58 -4h28M58 4h20', 1.2, 0.6) +
    O(82, 14, 6, CHERRY, 1.2),
  medal: (c) => L('M66 -40L72 -14L80 -40', 6, 1, c) + O(72, -4, 14, GOLD, 1.8) + O(72, -4, 8, '#f0d08a', 1.2),
  horn: () => S('M60 -2L112 -34L120 -14L64 6Z', GOLD, 1.8),
  rake: () => L('M72 60V-60', 4, 1, WOOD) + L('M52 -60H94M56 -60v12M68 -60v12M80 -60v12M92 -60v12', 3.4, 1, WOOD),
  glass: () => S('M64 -22H80L78 6Q72 12 66 6Z', '#dfeef0', 1.6) + F('M65 -8H79L78 5Q72 11 66 5Z', '#7a3a1c'),
  none: () => '',
};
// turns about its shoulder at 0, 96
export const arm = (o) => {
  const sl = o.wear === 'apron' ? '#f3ead6' : o.wear === 'lab' ? '#f7f2e6' : o.a;
  return [
    130,
    200,
    T(
      0,
      96,
      1,
      HOLD[o.hold || 'none'](o.c || CHERRY) +
        (o.hold && o.hold !== 'none'
          ? small('grip', o.skin, 62, 11.5, -12, 1.05)
          : small('open', o.skin, 66, 10.5, -14, 1.05)) +
        S('M2 -8C14 -12 30 4 44 12L64 5L68 15.5L44 30C28 28 8 14 -2 6Z', sl, 1.9),
    ),
  ];
};
const ZONE = (sub, region) =>
  /Western Asia|Northern Africa/.test(sub)
    ? 'med'
    : /Eastern Asia|South-Eastern/.test(sub)
      ? 'east'
      : /Southern Asia/.test(sub)
        ? 'south'
        : region === 'Africa'
          ? 'africa'
          : /Melanesia|Micronesia|Polynesia/.test(sub)
            ? 'sea'
            : region === 'Europe' || /Northern America|Australia/.test(sub)
              ? 'west'
              : 'latin';
export function folk(d, year, n, seed, o = {}) {
  // a small crowd for this country and time
  const r = rng(hash(d.iso + year + seed)),
    z = ZONE(d.sub || '', d.region),
    sk = SKIN[d.region] || SKIN.Asia,
    P = ['#8a3b2c', '#41658a', '#5f7d45', '#a9762f', '#6b4a6a', '#7a5232', '#2f5b5a', '#b9674a'],
    pick = (a) => a[Math.floor(r() * a.length)];
  return Array.from({ length: n }, (_, i) => {
    const lady = (i + (r() < 0.5 ? 1 : 0)) % 2,
      a = pick(P),
      b = pick(P.filter((c) => c !== a));
    let w, h;
    if (year >= 1955) {
      w = o.wear || (lady && r() < 0.5 ? 'dress' : 'plain');
      h =
        o.hat ||
        (z === 'med' && lady && r() < 0.6
          ? 'scarf'
          : o.sun
            ? pick(z === 'east' ? ['cone', 'straw'] : ['straw', 'cap', 'straw'])
            : 'none');
    } else if (year >= 1850) {
      w = lady
        ? 'dress'
        : z === 'med' && year < 1925
          ? pick(['robe', 'suit'])
          : z === 'africa' || z === 'south' || z === 'sea'
            ? pick(['wrap', 'plain'])
            : z === 'east' && year < 1920
              ? 'robe'
              : 'suit';
      h =
        z === 'med'
          ? lady
            ? 'scarf'
            : pick(['fez', 'turban'])
          : z === 'west'
            ? lady
              ? 'bonnet'
              : year < 1900
                ? pick(['top', 'bowler'])
                : pick(['bowler', 'flat'])
            : z === 'latin'
              ? lady
                ? 'none'
                : 'straw'
              : z === 'east'
                ? pick(['cone', 'none'])
                : pick(['wrap', 'none', 'straw']);
      if (year > 1920 && lady && h === 'bonnet') h = 'none';
    } else {
      w =
        z === 'west'
          ? lady
            ? 'dress'
            : 'coat'
          : z === 'latin'
            ? lady
              ? 'dress'
              : 'coat'
            : z === 'africa' || z === 'sea'
              ? 'wrap'
              : 'robe';
      h =
        z === 'west' || z === 'latin'
          ? lady
            ? 'bonnet'
            : year < 1690
              ? 'broad'
              : 'tricorn'
          : z === 'med' || z === 'south'
            ? lady
              ? 'scarf'
              : 'turban'
            : z === 'east'
              ? pick(['cone', 'none'])
              : pick(['wrap', 'none']);
    }
    if (o.wear) w = o.wear;
    if (o.hat) h = o.hat;
    return {
      skin: pick(sk),
      wear: w,
      hat: h,
      a: w === 'suit' ? pick(['#4a4038', '#54483a', '#3d4a52', '#6b5236']) : a,
      b: w === 'suit' ? '#3a332d' : w === 'plain' ? pick(['#46525c', '#5d4a36', '#3f4a3a']) : b,
      c: o.c || CHERRY,
      hold: o.hold?.[i % o.hold.length] || 'none',
      beard: !lady && w !== 'dress' && z === 'med' && year < 1900,
      old: r() < 0.3,
      seed: Math.floor(r() * 1e6),
    };
  });
}

// ---- buildings
const arch = (x, y, w, h, k, f) =>
  k === 'pointed'
    ? S(
        `M${x} ${y}V${y - h * 0.62}Q${x + w * 0.04} ${y - h * 0.86} ${x + w / 2} ${y - h}Q${x + w * 0.96} ${y - h * 0.86} ${x + w} ${y - h * 0.62}V${y}Z`,
        f,
        2,
      )
    : k === 'round'
      ? S(`M${x} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 01${x + w} ${y - h + w / 2}V${y}Z`, f, 2)
      : S(`M${x} ${y}V${y - h}H${x + w}V${y}Z`, f, 2);
const lantern = (x, y, c = '#f6cf78') =>
  L(`M${x} ${y - 26}V${y - 12}`, 1.8, 0.9) +
  S(`M${x - 9} ${y - 12}H${x + 9}L${x + 6} ${y + 8}H${x - 6}Z`, c, 1.6) +
  S(`M${x - 10} ${y - 12}L${x} ${y - 20}L${x + 10} ${y - 12}Z`, DARK, 1.4);
export const awning = (x, y, w, h, a, b, n = 9) =>
  N(n, (i) => {
    const s = w / n,
      X = x + i * s;
    return S(
      `M${f1(X)} ${y}H${f1(X + s)}L${f1(X + s + (i + 1 - n / 2) * 2)} ${y + h}a${f1(s / 2)} ${f1(s / 2)} 0 01${f1(-s - 2)} 0L${f1(X)} ${y}Z`,
      i % 2 ? b : a,
      1.4,
    );
  });
export const STYLE = (d, year) => {
  const s = d.sub || '';
  if (year >= 1990) return 'glass';
  if (year >= 1950) return /Western Asia|Northern Africa/.test(s) ? 'souk' : 'modern';
  if (/Western Asia|Northern Africa/.test(s)) return 'souk';
  if (/Eastern Asia|South-Eastern/.test(s)) return 'tile';
  if (/Europe/.test(d.region)) return year < 1790 ? 'timber' : year < 1925 ? 'belle' : 'deco';
  if (/Northern America|Australia/.test(s)) return year < 1925 ? 'belle' : 'deco';
  if (/Southern Asia/.test(s)) return 'souk';
  return (d.region === 'Africa' && year < 1890) ||
    (d.iso === 'ET' && year < 1935) ||
    (d.region === 'Oceania' && year < 1880)
    ? 'thatch'
    : 'veranda';
};
export function house(style, a, b, sign = '', seed = 1) {
  // a street front, 480 wide. a and b are the country's colours
  const r = rng(seed * 97),
    W = 480,
    H = 380,
    y = H - 4,
    dark = '#4a2a18',
    warm = '#6b3c20',
    inside = (x, w, top) =>
      R(x, top, w, y - top, warm, 0, 2) +
      F(`M${x + 2} ${y - 2}V${top + 2}H${x + w - 2}V${y - 2}Z`, '#8a5228', 0.5) +
      L(`M${x + 8} ${top + 34}H${x + w - 8}M${x + 8} ${top + 62}H${x + w - 8}`, 3, 0.9, DARK) +
      N(Math.floor((w - 20) / 17), (i) => {
        const X = x + 14 + i * 17;
        return i % 3 === 2
          ? S(`M${X} ${top + 34}v-14q5 -6 10 0v14z`, '#b9772f', 1.2)
          : S(`M${X} ${top + 34}l-1 -11h11l-1 11z`, i % 2 ? '#fffaf0' : '#d9b98a', 1.1);
      }) +
      N(Math.floor((w - 20) / 21), (i) =>
        S(`M${x + 14 + i * 21} ${top + 62}v-16h13v16z`, ['#a5503a', '#5f7d45', '#c79540', '#41658a'][i % 4], 1.1),
      ),
    sg = (x, yy, w, h = 30) =>
      sign
        ? R(x - w / 2, yy, w, h, DARK, 5, 1.8) +
          R(x - w / 2 + 4, yy + 4, w - 8, h - 8, 'none', 3, 0) +
          words(x, yy + h * 0.72, sign, h * 0.66, '#f3d596')
        : '';
  if (style === 'souk')
    return [
      W,
      H,
      S(`M24 ${y}V96H456V${y}Z`, '#e2c391', 2.4) +
        S(
          'M24 96V78H52V88H80V78H108V88H136V78H164V88H192V78H220V88H260V78H288V88H316V78H344V88H372V78H400V88H428V78H456V96Z',
          '#d3ae76',
          2,
        ) +
        S('M182 78C182 22 298 22 298 78Z', a, 2.2) +
        L('M210 76C212 44 226 32 240 32M270 76C268 44 254 32 240 32M240 32V76', 1.5, 0.5) +
        S('M236 30L240 6L244 30Z', GOLD, 1.5) +
        L('M24 160H456M24 168H456', 1.4, 0.5) +
        N(15, (i) => S(`M${40 + i * 28} 146l10 -12l10 12l-10 12z`, i % 2 ? a : b, 1.1)) +
        inside(52, 118, 210) +
        inside(310, 118, 210) +
        arch(52, y, 118, 176, 'pointed', 'none') +
        arch(310, y, 118, 176, 'pointed', 'none') +
        F(`M52 ${y}V198H170V${y}ZM52 290Q58 220 111 200Q164 220 170 290V198H52Z`, 'none') +
        S(
          'M50 280V196H172V280H169Q164 222 111 202Q58 222 53 280ZM308 280V196H430V280H427Q422 222 369 202Q316 222 311 280Z',
          '#e2c391',
          0,
        ) +
        L('M52 376V268Q57 222 111 201Q165 222 170 268V376M310 376V268Q315 222 369 201Q423 222 428 268V376', 2.6, 1) +
        arch(198, y, 84, 190, 'pointed', dark) +
        L('M240 190V372M206 270H274', 1.4, 0.5, GOLD) +
        lantern(184, 232) +
        lantern(296, 232) +
        sg(240, 104, 130),
    ];
  if (style === 'timber') {
    const Y = 210;
    return [
      W,
      H,
      S('M30 150L240 16L450 150Z', '#8a4a34', 2.4) +
        L(
          N(9, (i) => `M${60 + i * 44} 146l${(4 - i) * 14} ${-104 + Math.abs(4 - i) * 22}`),
          1.2,
          0.4,
        ) +
        S('M330 74V30H362V96Z', '#a5604a', 2) +
        S(`M46 150H434V${Y + 6}H46Z`, '#f1e0ba', 2.2) +
        [46, 110, 174, 238, 302, 366, 428]
          .map((x) => `<path d="M${x} 152V${Y}" stroke="${DARK}" stroke-width="8"/>`)
          .join('') +
        `<path d="M46 152H434M46 ${Y + 2}H434" stroke="${DARK}" stroke-width="9"/><path d="M50 206L106 156M430 206L370 156M178 206L234 156M298 206L242 156" stroke="${DARK}" stroke-width="6"/>` +
        [122, 314]
          .map(
            (x) =>
              R(x, 164, 42, 36, '#f3cf84', 1, 2) +
              L(`M${x + 21} 164v36M${x} 182h42M${x + 10} 164v36M${x + 32} 164v36`, 1.4, 0.8),
          )
          .join('') +
        S(`M38 ${Y + 6}H442V${y}H38Z`, '#e6cfa1', 2.4) +
        inside(62, 130, 232) +
        inside(288, 130, 232) +
        L(`M127 232V${y}M353 232V${y}M62 262H192M288 262H418`, 3.4, 0.9, DARK) +
        R(206, 236, 68, y - 236, a, 3, 2.4) +
        R(216, 248, 48, 40, '#f3cf84', 2) +
        L('M240 248v40M216 268h48', 1.4, 0.8) +
        O(264, 316, 3.6, GOLD, 1.2) +
        `<path d="M206 226H146" stroke="${INK}" stroke-width="4"/>` +
        L('M160 226v10M196 226v10', 1.6, 1) +
        (sign ? R(148, 236, 60, 32, b, 4, 2) + words(178, 258, sign, 17, '#fff4d8') : '') +
        lantern(292, 246),
    ];
  }
  if (style === 'belle')
    return [
      W,
      H,
      S('M46 84L62 30H418L434 84Z', '#6b7378', 2.4) +
        [104, 206, 308]
          .map(
            (x) =>
              S(`M${x} 82V44Q${x + 34} 18 ${x + 68} 44V82Z`, '#f1e2c2', 2) +
              R(x + 16, 50, 36, 32, '#f3cf84', 2) +
              L(`M${x + 34} 50v32M${x + 16} 66h36`, 1.3, 0.7),
          )
          .join('') +
        S(`M40 84H440V${y}H40Z`, '#f0dfba', 2.4) +
        L('M40 96H440M40 196H440', 3, 0.6) +
        [70, 158, 246, 334]
          .map(
            (x) =>
              R(x + 6, 108, 48, 76, '#f3cf84', 2) +
              L(`M${x + 30} 108v76M${x + 6} 134h48`, 1.3, 0.7) +
              S(`M${x - 6} 108h11v76h-11zM${x + 55} 108h11v76h-11z`, b, 1.5) +
              L(
                `M${x + 2} 186h56M${x + 6} 176v10M${x + 16} 176v10M${x + 26} 176v10M${x + 36} 176v10M${x + 46} 176v10M${x + 4} 176h52`,
                1.6,
                0.8,
              ),
          )
          .join('') +
        inside(58, 142, 244) +
        inside(280, 142, 244) +
        L(`M106 244V${y}M152 244V${y}M328 244V${y}M374 244V${y}`, 2.6, 0.8, DARK) +
        R(210, 240, 60, y - 240, a, 3, 2.4) +
        R(219, 252, 42, 74, '#f3cf84', 3) +
        L('M240 252v74', 1.4, 0.8) +
        awning(50, 206, 380, 40, a, CREAM, 11) +
        sg(240, 196, 128, 28) +
        lantern(204, 280) +
        lantern(276, 280),
    ];
  if (style === 'deco')
    return [
      W,
      H,
      S(`M50 110H430V${y}H50Z`, '#ecd9b4', 2.4) +
        S('M190 110V46H206V30H274V46H290V110Z', a, 2.4) +
        L('M222 36V108M240 36V108M258 36V108', 3, 0.8, GOLD) +
        S('M40 100H440V116H40Z', b, 2) +
        L('M50 128H430M50 136H430', 2, 0.5) +
        [74, 308]
          .map((x) => R(x, 148, 98, 44, '#f3cf84', 10) + L(`M${x + 33} 148v44M${x + 66} 148v44`, 1.4, 0.7))
          .join('') +
        inside(68, 134, 238) +
        inside(278, 134, 238) +
        L(`M68 254H202M278 254H412`, 2.4, 0.7, GOLD) +
        R(212, 226, 56, y - 226, dark, 26, 2.4) +
        O(240, 268, 15, '#f3cf84', 2) +
        S('M54 206H426Q436 206 436 216V230H44V216Q44 206 54 206Z', a, 2) +
        sg(240, 144, 124, 40),
    ];
  if (style === 'thatch')
    return [
      W,
      H,
      S(`M378 ${y}V286Q412 278 446 286V${y}Z`, '#d9b27a', 2.2) +
        S('M356 296Q392 262 412 214Q432 262 468 296Q412 310 356 296Z', '#c9a25c', 2.2) +
        L('M412 222L372 294M412 222L392 300M412 222V304M412 222L432 300M412 222L452 294', 1.3, 0.5) +
        S(`M92 ${y}V236Q214 214 336 236V${y}Z`, '#e0bd88', 2.4) +
        L(
          N(15, (i) => `M${106 + i * 16} 240V372`),
          1.2,
          0.3,
        ) +
        L('M92 282Q214 262 336 282M92 330Q214 312 336 330', 2.4, 0.5, a) +
        N(11, (i) => S(`M${104 + i * 21} 306l9 -9l9 9l-9 9z`, i % 2 ? a : b, 1.1)) +
        S('M34 254Q130 176 206 34H222Q298 176 394 254Q214 292 34 254Z', '#cfa75f', 2.6) +
        L(
          N(
            17,
            (i) =>
              `M${208 + (i - 8) * 0.8} 44Q${214 + (i - 8) * 12} 150 ${214 + (i - 8) * 21} ${266 - Math.abs(i - 8) * 1.6}`,
          ),
          1.4,
          0.45,
        ) +
        L('M150 120Q214 134 278 120M100 184Q214 210 328 184', 2, 0.45) +
        S('M204 38L214 8L224 38Z', '#8a5a34', 1.8) +
        S(`M178 ${y}V276Q178 246 214 246T250 276V${y}Z`, warm, 2.2) +
        F(`M186 ${y - 2}V280Q188 256 214 256T242 280V${y - 2}Z`, '#a8632e', 0.8) +
        (sign ? R(262, 330, 76, 28, DARK, 4, 1.8) + words(300, 350, sign, 17, '#f3d596') : ''),
    ];
  if (style === 'veranda')
    return [
      W,
      H,
      S('M36 150L120 60H360L444 150Z', '#a5604a', 2.4) +
        L('M76 124H404M98 100H382M120 78H360', 1.4, 0.45) +
        S('M200 74L240 38L280 74V96H200Z', '#f1e0ba', 2) +
        R(226, 62, 28, 28, '#f3cf84', 2) +
        S(`M66 150H414V${y}H66Z`, '#f1e0ba', 2.4) +
        [92, 316]
          .map(
            (x) =>
              R(x, 188, 72, 104, warm, 2, 2) +
              S(`M${x - 18} 188h17v104h-17zM${x + 73} 188h17v104h-17z`, b, 1.8) +
              L(
                `M${x - 15} 200h11M${x - 15} 212h11M${x - 15} 224h11M${x - 15} 236h11M${x - 15} 248h11M${x - 15} 260h11M${x + 76} 200h11M${x + 76} 212h11M${x + 76} 224h11M${x + 76} 236h11M${x + 76} 248h11M${x + 76} 260h11`,
                1.2,
                0.6,
              ) +
              S(`M${x + 14} 288v-30h14v30zM${x + 42} 288l-2 -18h18l-2 18z`, '#d9b98a', 1.2),
          )
          .join('') +
        R(208, 180, 64, y - 180, warm, 2, 2) +
        S(`M208 180H226V${y}H208ZM254 180H272V${y}H254Z`, a, 1.8) +
        S('M22 158L52 138H428L458 158Z', '#8a4a34', 2.2) +
        [40, 134, 198, 282, 346, 440]
          .map(
            (x) =>
              `<path d="M${x} 158V${y}" stroke="${INK}" stroke-width="10"/><path d="M${x} 158V${y}" stroke="${CREAM}" stroke-width="6.5"/>`,
          )
          .join('') +
        `<path d="M34 320H200M280 320H446" stroke="${CREAM}" stroke-width="6"/>` +
        L(
          'M34 316H200M280 316H446M34 324H200M280 324H446' +
            N(9, (i) => `M${50 + i * 18} 324V374M${290 + i * 18} 324V374`),
          1.8,
          0.8,
        ) +
        S(`M20 ${y - 12}H460V${y}H20Z`, WOOD, 2) +
        sg(240, 116, 116, 30),
    ];
  if (style === 'tile')
    return [
      W,
      H,
      S('M12 128Q70 118 92 66H388Q410 118 468 128Q240 108 12 128Z', '#5d6c70', 2.4) +
        L(
          N(13, (i) => `M${110 + i * 22} 70L${64 + i * 30} 116`),
          1.4,
          0.45,
        ) +
        S('M86 72H394V58H86Z', '#46545a', 2) +
        S(`M52 122H428V214H52Z`, '#f1e4c6', 2.2) +
        [70, 164, 258, 352]
          .map(
            (x) =>
              R(x, 134, 58, 62, '#f6dda0', 1, 2) +
              L(`M${x + 19} 134v62M${x + 39} 134v62M${x} 154h58M${x} 175h58`, 1.6, 0.8, DARK),
          )
          .join('') +
        S('M6 236Q60 228 76 200H404Q420 228 474 236Q240 218 6 236Z', '#5d6c70', 2.4) +
        L(
          N(13, (i) => `M${88 + i * 25} 204L${50 + i * 32} 228`),
          1.3,
          0.45,
        ) +
        S(`M46 232H434V${y}H46Z`, WOOD, 2.4) +
        inside(62, 140, 250) +
        inside(278, 140, 250) +
        R(212, 252, 56, y - 252, '#f6dda0', 1, 2) +
        L(`M240 252V${y}M212 282H268M212 312H268M212 342H268`, 1.8, 0.8, DARK) +
        N(6, (i) => S(`M${62 + i * 23.3} 250h22.5v36q-11 8 -22.5 0z`, i % 2 ? a : b, 1.3)) +
        N(6, (i) => S(`M${278 + i * 23.3} 250h22.5v36q-11 8 -22.5 0z`, i % 2 ? b : a, 1.3)) +
        [32, 448]
          .map(
            (x) =>
              L(`M${x} 232v12`, 1.6, 1) +
              O(x, 262, 15, '#c8402c', 1.8, 19) +
              L(`M${x - 13} 254h26M${x - 13} 270h26`, 1.2, 0.6),
          )
          .join('') +
        sg(240, 214, 116, 30),
    ];
  if (style === 'modern')
    return [
      W,
      H,
      S(`M44 118H436V${y}H44Z`, '#e9d3a6', 2.4) +
        S('M30 96H450V120H30Z', a, 2.4) +
        N(3, (i) => R(66 + i * 124, 134, 100, 52, '#a9c6cc', 2) + L(`M${116 + i * 124} 134v52`, 1.6, 0.7)) +
        inside(62, 150, 236) +
        inside(268, 150, 236) +
        F(`M62 236L112 236L70 ${y}H62Z`, '#fff', 0.16) +
        R(218, 232, 44, y - 232, b, 2, 2.2) +
        R(225, 242, 30, 80, '#a9c6cc', 2) +
        S('M50 200H430L444 228H36Z', b, 2.2) +
        S('M262 96V44Q262 28 280 28H372Q390 28 390 44V96Z', b, 2.4) +
        (sign ? words(326, 76, sign, 36, '#ffe9b8') : '') +
        L('M276 40H376', 4, 0.8, GOLD),
    ];
  return [
    W,
    H,
    S(`M40 78H440V${y}H40Z`, '#6d6258', 2.4) +
      S('M30 62H450V84H30Z', '#3b342f', 2.2) +
      L(
        N(8, (j) => `M44 ${100 + j * 14}H436`),
        0.9,
        0.28,
      ) +
      R(60, 100, 360, 64, '#3b342f', 2, 2) +
      (sign ? words(292, 144, sign, 40, '#f6dca2') : '') +
      S('M92 118H128L122 148H98Z', '#fffaf0', 1.8) +
      L('M128 124q14 0 11 12t-15 6', 4, 1, '#fffaf0') +
      inside(60, 218, 186) +
      F(`M62 186H130L76 ${y}H62Z`, '#fff', 0.14) +
      L(`M132 186V${y}M206 186V${y}`, 3, 0.9, '#2b2623') +
      R(292, 186, 128, y - 186, warm, 1, 2.2) +
      F(`M294 188H340L306 ${y}H294Z`, '#fff', 0.14) +
      L(`M356 186V${y}`, 4, 0.9, '#2b2623') +
      O(350, 290, 3, GOLD, 1) +
      O(362, 290, 3, GOLD, 1) +
      N(
        4,
        (i) =>
          L(`M${88 + i * 52} 186V${212 + (i % 2) * 8}`, 1.6, 1) +
          S(`M${76 + i * 52} ${222 + (i % 2) * 8}q12 -16 24 0z`, a, 1.5),
      ) +
      S(`M66 ${y - 74}H272V${y}H66Z`, '#b98b52', 2) +
      L(`M66 ${y - 62}H272` + N(10, (i) => `M${84 + i * 20} ${y - 60}V${y - 4}`), 1.2, 0.45) +
      R(180, y - 118, 66, 44, '#c9cdc9', 4, 2) +
      O(196, y - 82, 6, DARK, 1.4) +
      O(226, y - 82, 6, DARK, 1.4) +
      S(`M176 ${y - 118}H250V${y - 128}H176Z`, a, 1.6) +
      N(3, (i) => S(`M${418 + i * 0} ${y}`, 'none', 0)) +
      S(`M426 ${y}l4 -34h26l4 34z`, '#a8583a', 1.8) +
      T(
        443,
        y - 34,
        0.5,
        L('M0 0V-60', 4, 1, '#5f4a2a') +
          [
            [-20, -20],
            [-40, -40],
            [-60, -60],
          ]
            .map(([v]) =>
              S(
                `M0 ${v}Q-24 ${v - 26} -46 ${v - 4}Q-24 ${v + 10} 0 ${v}ZM0 ${v}Q24 ${v - 26} 46 ${v - 4}Q24 ${v + 10} 0 ${v}Z`,
                LEAF,
                2.4,
              ),
            )
            .join(''),
      ),
  ];
}
export const glow = (style) => {
  const g =
      '<radialGradient id="gw"><stop stop-color="#ffd27a" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient>',
    P =
      {
        souk: [
          [111, 300, 90],
          [369, 300, 90],
          [184, 230, 34],
          [296, 230, 34],
        ],
        timber: [
          [127, 300, 90],
          [353, 300, 90],
          [143, 182, 44],
          [335, 182, 44],
          [292, 246, 34],
        ],
        belle: [
          [129, 310, 90],
          [351, 310, 90],
          [204, 280, 34],
          [276, 280, 34],
          [100, 146, 40],
          [188, 146, 40],
          [364, 146, 40],
        ],
        deco: [
          [135, 300, 90],
          [345, 300, 90],
          [123, 170, 54],
          [357, 170, 54],
        ],
        veranda: [
          [128, 240, 70],
          [352, 240, 70],
          [240, 270, 60],
        ],
        tile: [
          [132, 310, 80],
          [348, 310, 80],
          [99, 165, 46],
          [381, 165, 46],
          [32, 262, 40],
          [448, 262, 40],
        ],
        modern: [
          [137, 300, 95],
          [343, 300, 95],
          [326, 62, 70],
        ],
        glass: [
          [168, 270, 120],
          [356, 280, 90],
          [292, 132, 90],
        ],
        thatch: [
          [214, 310, 84],
          [412, 330, 30],
        ],
      }[style] || [];
  return [
    480,
    380,
    `<defs>${g}</defs>` + P.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gw)"/>`).join(''),
  ];
};
export const hall = (c, word = '') => [
  500,
  330,
  S('M60 118L250 34L440 118Z', '#e6cf9f', 2.4) +
    S('M96 112L250 46L404 112Z', '#f3e3bf', 1.8) +
    T(
      250,
      106,
      1.1,
      S('M-22 -26H22L15 0H-15Z', '#fffaf0', 1.8) +
        L('M22 -22q14 0 11 11t-15 6', 3.4, 1) +
        F('M-20 -24H20L19 -17H-19Z', '#4a2513'),
    ) +
    R(54, 118, 392, 26, '#e6cf9f', 2, 2.2) +
    (word ? words(250, 138, word, 17) : '') +
    R(76, 144, 348, 142, '#d9bd88', 0, 2) +
    N(3, (i) => R(126 + i * 92, 168, 62, 118, '#5a3520', 30, 2)) +
    N(4, (i) => {
      const x = 84 + i * 92 + (i > 1 ? 12 : 0);
      return (
        R(x, 154, 28, 126, '#fbf1da', 2, 2) +
        L(`M${x + 8} 158v118M${x + 14} 158v118M${x + 20} 158v118`, 1, 0.4) +
        R(x - 5, 144, 38, 11, '#f3e3bf', 2, 1.8) +
        R(x - 5, 278, 38, 9, '#f3e3bf', 2, 1.8)
      );
    }) +
    R(48, 286, 404, 14, '#e6cf9f', 1, 2) +
    R(34, 300, 432, 14, '#dcc08c', 1, 2) +
    R(20, 314, 460, 14, '#cfae76', 1, 2) +
    L('M250 34V8', 3, 1) +
    S('M251 8C268 0 280 18 300 8V28C280 36 268 18 251 28Z', c, 1.8),
];
export const works = (a, old) => [
  540,
  380,
  S('M372 372L384 60H424L436 372Z', '#a5604a', 2.4) +
    R(376, 48, 56, 16, '#8a4a34', 2, 2) +
    L('M381 130H427M379 200H429M377 280H431', 1.6, 0.5) +
    N(
      3,
      (i) =>
        S(`M${36 + i * 108} 190V110L${144 + i * 108} 166V190Z`, a, 2.2) +
        S(`M${50 + i * 108} 180V134L${104 + i * 108} 162V180Z`, '#cfe0dc', 1.6),
    ) +
    S('M36 188H366V376H36Z', old ? '#b8674a' : '#e4d2ac', 2.4) +
    (old
      ? L(
          N(12, (j) => `M36 ${202 + j * 14}H366`),
          1,
          0.4,
        )
      : L('M36 214H366', 5, 0.7, a)) +
    R(60, 232, 200, 140, '#5a3520', 3, 2.2) +
    [290]
      .map((x) => R(x, 236, 54, 60, '#f3cf84', 2, 2) + L(`M${x + 18} 236v60M${x + 36} 236v60M${x} 266h54`, 1.5, 0.8))
      .join('') +
    R(286, 314, 62, 62, DARK, 2, 2) +
    S('M436 376V250L520 224V376Z', '#d9bd88', 2.2) +
    R(456, 276, 42, 40, '#f3cf84', 2),
];
export const roaster = (c) => [
  230,
  260,
  S('M96 74L78 16H152L134 74Z', '#b9772f', 2.2) +
    heap(115, 17, 35, 15) +
    R(150, 88, 60, 90, '#3a3634', 4, 2.2) +
    S('M176 88V34Q176 22 190 22H214', 'none', 11) +
    `<path d="M176 88V34Q176 22 190 22H214" fill="none" stroke="#8a8580" stroke-width="7"/>` +
    O(104, 134, 66, c, 2.6) +
    O(104, 134, 54, '#2f2a28', 2) +
    S('M40 196H168L182 248H150L144 214H66L58 248H26Z', '#3a3634', 2.2) +
    S('M70 190H138L150 208H58Z', GOLD, 1.8),
];
export const drum = () => [
  104,
  104,
  `<circle cx="52" cy="52" r="48" fill="#4a3226"/>` +
    N(6, (i) => {
      const a = (i * Math.PI) / 3;
      return `<path d="M52 52L${f1(52 + Math.cos(a) * 46)} ${f1(52 + Math.sin(a) * 46)}" stroke="${GOLD}" stroke-width="5"/>`;
    }) +
    grit(52, 52, 45, 45, 90, '#8a5228', 3.2, 0.95) +
    grit(54, 50, 44, 44, 60, '#b9824a', 1.8, 0.8) +
    O(52, 52, 9, GOLD, 1.6),
];
export const tin = (c, k = 0) =>
  k
    ? [
        70,
        100,
        S('M8 96V26L16 8H54L62 26V96Z', c, 2) +
          L('M8 26H62', 1.6, 0.8) +
          R(18, 42, 34, 34, CREAM, 17, 1.4) +
          `<ellipse cx="35" cy="59" rx="8" ry="11" fill="${DARK}" transform="rotate(24 35 59)"/>`,
      ]
    : [
        70,
        90,
        S('M6 16V80Q35 92 64 80V16Z', c, 2) +
          O(35, 16, 29, '#dcd6c8', 2, 7) +
          `<path d="M6 40Q35 50 64 40V64Q35 74 6 64Z" fill="${CREAM}" stroke="${INK}" stroke-width="1.3"/><ellipse cx="35" cy="57" rx="7" ry="9" fill="${DARK}" transform="rotate(24 35 57)"/>`,
      ];
export const gear = (r, c = GOLD) => {
  const n = 12,
    P = [];
  for (let i = 0; i < n * 4; i++) {
    const a = (i / (n * 4)) * 6.2832,
      q = i % 4 < 2 ? r : r * 0.84;
    P.push(`${f1(r + 3 + Math.cos(a) * q)} ${f1(r + 3 + Math.sin(a) * q)}`);
  }
  return [
    r * 2 + 6,
    r * 2 + 6,
    S('M' + P.join('L') + 'Z', c, 2) +
      `<circle cx="${r + 3}" cy="${r + 3}" r="${r * 0.6}" fill="#f3e3bf" stroke="${INK}" stroke-width="1.8"/>` +
      N(
        5,
        (i) =>
          `<path d="M${r + 3} ${r + 3}L${f1(r + 3 + Math.cos(i * 1.257) * r * 0.62)} ${f1(r + 3 + Math.sin(i * 1.257) * r * 0.62)}" stroke="${INK}" stroke-width="${r * 0.17 + 3}"/><path d="M${r + 3} ${r + 3}L${f1(r + 3 + Math.cos(i * 1.257) * r * 0.64)} ${f1(r + 3 + Math.sin(i * 1.257) * r * 0.64)}" stroke="${c}" stroke-width="${r * 0.17}"/>`,
      ) +
      O(r + 3, r + 3, r * 0.16, DARK, 1.6),
  ];
};
export const crane = (c) => [
  300,
  330,
  S('M196 326L212 90H240L256 326Z', c, 2.4) +
    L(
      'M200 280L252 236M204 236L248 192M206 192L246 148M210 148L242 108M252 280L200 236M248 236L204 192M246 192L208 148',
      2.4,
      0.7,
    ) +
    S('M20 60L236 78V98L20 72Z', c, 2.2) +
    L('M40 64l14 12M70 66l14 13M100 69l14 13M130 71l14 13M160 74l14 13', 1.8, 0.7) +
    L('M226 78V20L30 60M226 20L280 96', 2.4, 0.9) +
    R(212, 78, 58, 46, '#f0d79c', 3, 2.2) +
    R(222, 88, 24, 22, '#a9c6cc', 2),
];
export const load = () => [
  120,
  190,
  L('M60 0V88', 2.6, 1) +
    L('M60 88L16 118M60 88L104 118', 2.4, 1) +
    S('M10 116H110V124H10Z', WOOD, 1.8) +
    N(3, (i) => T(8 + i * 30, 122, 0.56, sackArt(i))) +
    N(2, (i) => T(24 + i * 30, 96, 0.5, sackArt(i + 1))) +
    S('M6 164H114V172H6Z', WOOD, 1.8) +
    L('M10 122V166M110 122V166', 2, 0.9),
];

// ---- land and plants
const cof = (x, y, k, r) => {
  // a coffee tree in ink: paired leaves on arching branches, white blossom along the wood
  let b = '',
    l = '';
  const c = [];
  for (let i = 0; i < 7; i++) {
    const Y = -26 - i * 21,
      w = [62, 74, 72, 62, 48, 32, 14][i];
    for (const s of [-1, 1]) {
      const ex = s * w,
        ey = Y + 10 - i * 2;
      b += `M0 ${Y}Q${ex * 0.5} ${Y - 14} ${ex} ${ey}`;
      const n = Math.max(2, Math.round(w / 18));
      for (let j = 1; j <= n; j++) {
        const t = j / n,
          px = ex * t,
          py = Y - 14 * 2 * t * (1 - t) + (ey - Y) * t;
        for (const q of [-1, 1]) {
          const a = (s > 0 ? 0 : 180) + q * (44 + r() * 16) + s * 14;
          l += T(
            px,
            py,
            0.9 + r() * 0.3,
            S('M0 0C6 -9 20 -9 30 0C20 8 6 8 0 0Z', r() < 0.5 ? LEAF : LEAF2, 1.2) + L('M2 0H26', 0.8, 0.5),
            a,
          );
        }
        if (r() < 0.8 && i < 6)
          for (let q = 0; q < 2; q++) c.push([px - s * 5 + (q - 0.5) * 10 + (r() - 0.5) * 4, py + 1 + r() * 6]);
      }
    }
  }
  return T(
    x,
    y,
    k,
    `<path d="M0 2V-176" stroke="${INK}" stroke-width="8"/><path d="M0 2V-176" stroke="#8a6a48" stroke-width="5"/>` +
      L(b, 3, 1, '#7a5a3a') +
      l +
      bloss(c, 7.4, 0.9),
  );
};
export const coffeeTree = (seed = 1) => [210, 220, cof(105, 216, 1, rng(seed))];
export const sapling = (k = 1) => [
  90,
  120,
  S('M22 76H68L62 116H28Z', '#b0603c', 2) +
    S('M18 68H72V80H18Z', '#c47450', 2) +
    L('M45 68V22', 3.4, 1, '#6b5232') +
    [
      [45, 56, -24],
      [45, 56, 204],
      [45, 40, -34],
      [45, 40, 214],
      [45, 24, -62],
      [45, 24, 242],
    ]
      .map(([x, y, r]) => T(x, y, 1, S('M0 0C6 -10 22 -10 32 0C22 9 6 9 0 0Z', LEAF, 1.5) + L('M2 0H28', 1, 0.5), r))
      .join(''),
];
export const glassCase = () => [
  150,
  160,
  S('M12 54L40 14H110L138 54V152H12Z', '#d8ebe8', 2.2, 'fill-opacity=".85"') +
    T(38, 34, 0.9, sapling()[2]) +
    L('M12 54H138M44 54V152M106 54V152M40 14L44 54M110 14L106 54', 3, 1, DARK) +
    S('M6 134H144V156H6Z', WOOD, 2.2),
];
export function rows(w, h, o = {}) {
  // a hillside of coffee in rows, larger towards the front
  const r = rng(o.seed || 3),
    top = (x) =>
      62 + Math.sin((x / w) * 3.6 + (o.k || 0) * 1.3 + 0.4) * -34 + Math.sin((x / w) * 8 + (o.k || 0) * 2) * 10;
  let g = `M0 ${h}V${f1(top(0))}`;
  for (let i = 1; i <= 24; i++) g += `L${f1((i / 24) * w)} ${f1(top((i / 24) * w))}`;
  let s = S(g + `V${h}Z`, o.soil || '#b98a58', 2.2),
    n = o.n || 4;
  for (let j = 0; j < n; j++) {
    const t = (j + 0.12) / n,
      k = 0.27 + t * 0.4,
      m = Math.round(w / (92 * k * 1.35));
    s += L(
      `M0 ${f1(top(0) + t * (h - 50) + 8)}Q${w / 2} ${f1(top(w / 2) + t * (h - 50) + 14)} ${w} ${f1(top(w) + t * (h - 50) + 8)}`,
      3,
      0.25,
    );
    for (let i = 0; i <= m; i++) {
      const x = ((i + (j % 2) * 0.5) / m) * w,
        y = top(x) + t * (h - 50) + 14;
      s += T(x, y, k, bushArt(r, o));
    }
  }
  return [w, h, s];
}
// a bush that has lost its leaves
const twigs = (r) => {
  let l = '';
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 9,
      y = -26 - r() * 26;
    l += L(
      `M${(i - 4) * 2.4} 2Q${f1(x * 0.5)} ${f1(y * 0.5)} ${f1(x)} ${f1(y)}M${f1(x * 0.6)} ${f1(y * 0.62)}l${f1((r() - 0.5) * 18)} ${f1(-10 - r() * 8)}`,
      3.4,
      1,
      '#7a5a3a',
    );
    if (r() < 0.6) l += T(x, y, 0.8, S('M0 0C5 -8 16 -8 24 0C16 7 5 7 0 0Z', '#b07a3a', 1.6), 60 + r() * 60);
  }
  return l;
};
const bushArt = (r, o) => {
  if (o.bare === 'dead') return twigs(r);
  const ice = o.bare === 'ice';
  let l = S(
    'M-42 2C-60 -18 -46 -52 -24 -56C-18 -78 18 -78 24 -56C48 -52 58 -18 42 2Q0 10 -42 2Z',
    ice ? '#b9c6c0' : '#456b3e',
    3,
  );
  for (let i = 0; i < 11; i++) {
    const a = r() * 360,
      x = (r() - 0.5) * 74,
      y = -8 - r() * 52;
    l += T(
      x,
      y,
      1,
      S(
        'M0 0C5 -8 16 -8 24 0C16 7 5 7 0 0Z',
        ice ? (r() < 0.5 ? '#eef3ee' : '#8f9f8c') : r() < 0.5 ? '#5f8a4c' : '#7da35c',
        1.6,
      ),
      a,
    );
  }
  return (
    l +
    bloss(
      Array.from({ length: ice ? 0 : 9 }, () => [(r() - 0.5) * 70, -8 - r() * 46]),
      8,
      1,
    )
  );
};
export const bush = (seed) => [120, 96, T(60, 90, 1.04, bushArt(rng(seed), {}))];
export function treeFor(b, seed = 1) {
  // the shade tree or skyline tree of each climate, about 2.6 units tall
  const r = rng(seed),
    blob = (P, f) =>
      P.map(([x, y, q]) => O(x, y, q, f, 2)).join('') +
      P.map(([x, y, q]) =>
        L(
          `M${x - q * 0.5} ${y - q * 0.1}q${q * 0.3} ${-q * 0.4} ${q * 0.7} ${-q * 0.2}M${x - q * 0.1} ${y + q * 0.4}q${q * 0.3} ${-q * 0.3} ${q * 0.6} 0`,
          1.3,
          0.4,
        ),
      ).join('');
  const palm = (h, c) =>
    S(`M84 ${h}C80 ${h * 0.7} 92 ${h * 0.4} 108 70L118 74C104 ${h * 0.4} 98 ${h * 0.7} 100 ${h}Z`, '#9a7048', 2) +
    L(
      N(9, (i) => `M${88 + i * 2.4} ${h - 18 - (i * (h - 100)) / 10}q8 4 12 0`),
      1.3,
      0.5,
    ) +
    [-172, -140, -108, -72, -40, -8, 18, 160]
      .map((a) =>
        T(
          113,
          72,
          1,
          S('M0 0Q36 -26 84 10Q58 2 44 6Q38 -2 30 5Q24 -3 16 4Q8 0 0 5Z', c, 1.6) + L('M0 0Q38 -16 78 8', 1.1, 0.5),
          a > 90 || a < -90 ? a : a,
        ),
      )
      .join('') +
    O(106, 78, 6, '#8a5a30', 1.4) +
    O(118, 80, 6, '#8a5a30', 1.4);
  switch (b) {
    case 'dry':
      return [210, 260, palm(258, '#6f8f4a')];
    case 'trop':
      return r() < 0.6
        ? [210, 290, palm(288, '#4f8a4c')]
        : [
            220,
            260,
            `<path d="M110 256V120" stroke="${INK}" stroke-width="17"/><path d="M110 256V120" stroke="#7a5636" stroke-width="13"/>` +
              blob(
                [
                  [70, 110, 44],
                  [150, 104, 46],
                  [110, 70, 52],
                  [110, 118, 40],
                ],
                '#4f8a4c',
              ),
          ];
    case 'sav':
      return [
        260,
        220,
        S(
          'M122 216C126 160 118 130 78 88L88 84C118 114 126 116 132 116C140 104 158 92 176 80L184 86C150 112 142 150 146 216Z',
          '#7a5636',
          2,
        ) +
          S(
            'M10 84C24 52 70 44 100 52C128 30 210 38 246 72C254 86 220 92 190 88C150 98 50 100 10 84Z',
            '#7d9448',
            2.2,
          ) +
          L('M40 76q24 -14 50 -6M120 66q30 -14 60 2M190 78q16 -8 34 0', 1.4, 0.45),
      ];
    case 'med':
      return r() < 0.6
        ? [
            90,
            280,
            `<path d="M45 278V240" stroke="${DARK}" stroke-width="9"/>` +
              S('M45 6C70 60 78 200 58 252Q45 262 32 252C12 200 20 60 45 6Z', '#4f6f42', 2.2) +
              L('M45 30C52 90 54 180 48 244M36 90C32 150 36 210 40 246', 1.3, 0.4),
          ]
        : [
            220,
            200,
            S(
              'M96 196C104 160 86 140 80 118L92 112C104 132 112 134 122 118L132 124C122 146 126 168 134 196Z',
              '#8a7258',
              2,
            ) +
              blob(
                [
                  [66, 92, 36],
                  [156, 90, 38],
                  [110, 64, 46],
                  [112, 104, 34],
                ],
                '#8a9c6a',
              ),
          ];
    case 'step':
      return [
        80,
        270,
        S('M40 6C62 60 66 190 50 250H30C14 190 18 60 40 6Z', '#93a25a', 2.2) +
          `<path d="M40 268V240" stroke="${DARK}" stroke-width="8"/>`,
      ];
    case 'nor':
      return [
        150,
        280,
        `<path d="M75 278V240" stroke="${DARK}" stroke-width="12"/>` +
          N(5, (i) => {
            const y = 246 - i * 46,
              w = 70 - i * 12;
            return (
              S(`M${75 - w} ${y}Q75 ${y - 26} ${75 + w} ${y}L75 ${y - 78}Z`, i % 2 ? '#3f6653' : '#355a48', 2) +
              L(`M${75 - w * 0.5} ${y - 14}l8 -12M${75 + w * 0.3} ${y - 16}l-6 -14`, 1.2, 0.4)
            );
          }),
      ];
    default:
      return [
        200,
        240,
        `<path d="M100 236V110" stroke="${INK}" stroke-width="17"/><path d="M100 236V110" stroke="#7a5636" stroke-width="13"/>` +
          blob(
            [
              [62, 104, 40],
              [140, 100, 42],
              [100, 66, 48],
              [100, 112, 38],
            ],
            '#7a9a52',
          ),
      ];
  }
}
export const branch = (rust) => {
  const r = rng(9),
    A = [
      [60, 214, 200, 1.5],
      [150, 176, 214, 1.6],
      [240, 146, 206, 1.6],
      [330, 128, 220, 1.4],
      [70, 220, 28, 1.5],
      [160, 184, 40, 1.6],
      [250, 152, 30, 1.5],
      [340, 130, -20, 1.6],
    ],
    spot = () => {
      const P = Array.from({ length: 9 }, () => [16 + r() * 56, (r() - 0.5) * 20]),
        d = (n, k) =>
          P.filter((_, i) => i % 3 >= n)
            .map(([x, y]) => `M${f1(x + k)} ${f1(y)}l${k * 2 + 1.5} ${k}`)
            .join('');
      return [
        [0, 0, 7, '#e39a45', 0.9],
        [1, 0, 10, '#e39a45', 0.7],
        [0, 0.4, 3.4, '#b85f1e', 0.75],
      ]
        .map(
          ([n, k, w, c, o]) =>
            `<path d="${d(n, k)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${o}"/>`,
        )
        .join('');
    };
  return [
    420,
    330,
    S('M4 262C120 206 250 154 396 122L398 132C254 166 124 218 8 276Z', '#8a6a48', 2.2) +
      A.map(([x, y, a, k]) =>
        T(
          x,
          y,
          k,
          S('M0 0C14 -24 58 -26 88 0C58 24 14 22 0 0Z', rust ? '#8c9a4a' : LEAF, 1.8) +
            L(
              'M2 0H82' +
                N(5, (i) => {
                  const k = [7, 10, 11, 9, 5][i];
                  return `M${14 + i * 13} 0l${k * 0.75} ${-k}M${14 + i * 13} 0l${k * 0.75} ${k}`;
                }),
              1,
              0.5,
            ) +
            (rust ? spot() : ''),
          a,
        ),
      ).join('') +
      (rust
        ? L(
            N(4, (i) => `M${96 + i * 82} ${222 - i * 27}q3 9 -2 15M${108 + i * 82} ${219 - i * 27}q5 8 2 14`),
            2.2,
            1,
            '#7a5a3a',
          )
        : bloss(
            Array.from({ length: 24 }, (_, k) => {
              const i = Math.floor(k / 6),
                j = k % 6;
              return [82 + i * 82 + (j % 3) * 17 + (j > 2 ? 7 : 0), 218 - i * 27 - (j % 3) * 4 + (j > 2 ? 16 : 0)];
            }),
            14,
            1.4,
          )),
  ];
};
export const leafBit = (k = 0) => [
  40,
  24,
  S('M2 12C10 0 28 0 38 12C28 24 10 24 2 12Z', ['#c9822f', '#a5602c', '#d8a54a', '#8c9a4a'][k % 4], 1.6) +
    L('M4 12H34', 1, 0.5),
];
export const bird = () => [
  70,
  36,
  S('M4 10Q22 -4 34 18Q46 -4 66 10Q48 8 38 26Q34 32 30 26Q22 8 4 10Z', '#4a3a2e', 1.4),
];
export const cloud = (k = 0) => [
  230,
  104,
  S(
    'M30 92C-4 88 2 50 38 52C38 16 90 6 108 34C128 4 184 12 184 50C222 46 232 88 198 92Z',
    ['#fbf3e0', '#d9d2c6', '#6e6a6a'][k],
    2.2,
  ) + L('M52 66q16 -20 38 -8M118 52q22 -16 40 4', 1.6, 0.35),
];
export const sunny = (k = 0) => [
  220,
  220,
  (k
    ? ''
    : N(24, (i) => {
        const a = (i * Math.PI) / 12,
          q = i % 2 ? 84 : 104;
        return `<path d="M${f1(110 + Math.cos(a - 0.07) * 62)} ${f1(110 + Math.sin(a - 0.07) * 62)}L${f1(110 + Math.cos(a) * q)} ${f1(110 + Math.sin(a) * q)}L${f1(110 + Math.cos(a + 0.07) * 62)} ${f1(110 + Math.sin(a + 0.07) * 62)}Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.3"/>`;
      })) +
    O(110, 110, 56, k ? '#f4ecd6' : '#f0c766', 2.4) +
    (k
      ? L('M84 92q8 -8 16 0M118 128q8 6 16 -2M92 130a9 9 0 1018 0', 1.6, 0.4) + O(130, 90, 8, '#e2d6b8', 1.2)
      : L('M90 102h2M128 102h2M92 124q18 14 36 0', 4, 0.7)),
];

// ---- paper, prizes and other goods
export const edict = (o = {}) => [
  230,
  290,
  S('M34 34H196V256H34Z', '#fbf1d8', 2.4) +
    S('M20 14H210V40H20Z', '#e6cf9f', 2.2) +
    S('M20 250H210V276H20Z', '#e6cf9f', 2.2) +
    O(20, 27, 9, '#c9a873', 2, 13) +
    O(210, 27, 9, '#c9a873', 2, 13) +
    O(20, 263, 9, '#c9a873', 2, 13) +
    O(210, 263, 9, '#c9a873', 2, 13) +
    (o.t ? words(115, 80, o.t, o.t.length > 6 ? 22 : 30) : '') +
    (o.no
      ? T(
          115,
          130,
          1.25,
          S('M-24 -20H24L16 18H-16Z', '#fffaf0', 2) +
            L('M24 -14q14 0 11 12t-15 7', 4, 1) +
            `<path d="M-38 28L38 -34" stroke="#a5281f" stroke-width="8" stroke-linecap="round"/><circle r="44" cy="-3" fill="none" stroke="#a5281f" stroke-width="7"/>`,
        )
      : L(
          N(6, (i) => `M52 ${104 + i * 17}H${178 - ((i * 37) % 40)}`),
          2.4,
          0.55,
        )) +
    S('M150 206l-10 40l16 -10l14 14l2 -42z', '#a5281f', 1.6) +
    O(160, 206, 20, '#b8352a', 2.2) +
    O(160, 206, 12, '#a5281f', 1.4) +
    L('M154 206l5 5l9 -10', 2.6, 0.9, '#f3d0b8'),
];
export const cupPrize = (c) => [
  200,
  260,
  S('M54 20H146C146 90 128 126 108 134V178H132V196H68V178H92V134C72 126 54 90 54 20Z', GOLD, 2.6) +
    S('M54 32C14 28 14 88 70 98M146 32C186 28 186 88 130 98', 'none', 9) +
    `<path d="M54 32C14 28 14 88 70 98M146 32C186 28 186 88 130 98" fill="none" stroke="${GOLD}" stroke-width="5.5"/>` +
    O(100, 20, 46, '#b9852f', 2.2, 9) +
    L('M70 40Q72 84 88 110', 5, 0.8, '#f6e0a4') +
    `<ellipse cx="100" cy="74" rx="15" ry="21" fill="${DARK}" stroke="${INK}" stroke-width="1.5" transform="rotate(24 100 74)"/><path d="M108 58c-12 12 2 20 -14 32" fill="none" stroke="${GOLD}" stroke-width="3"/>` +
    S('M52 196H148V250H52Z', DARK, 2.4) +
    R(68, 210, 64, 26, c, 3, 1.8),
];
export const rosette = (c) => [
  130,
  190,
  S('M44 96L26 184L50 168L64 184L66 104ZM86 96L104 184L80 168L66 184L64 104Z', c, 2) +
    N(1, () => {
      let d = '';
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * 6.2832,
          q = i % 2 ? 52 : 60;
        d += `${i ? 'L' : 'M'}${f1(65 + Math.cos(a) * q)} ${f1(62 + Math.sin(a) * q)}`;
      }
      return S(d + 'Z', c, 2);
    }) +
    O(65, 62, 40, CREAM, 2) +
    `<ellipse cx="65" cy="62" rx="14" ry="20" fill="${DARK}" transform="rotate(24 65 62)"/><path d="M73 47c-12 11 2 19 -14 30" fill="none" stroke="${CREAM}" stroke-width="3"/>`,
];
export const podium = (c) => [
  420,
  130,
  R(10, 60, 130, 66, CREAM, 2, 2.4) +
    R(280, 78, 130, 48, CREAM, 2, 2.4) +
    R(140, 18, 140, 108, '#f8ecd0', 2, 2.4) +
    `<path d="M10 72H140M280 90H410M140 30H280" stroke="${c}" stroke-width="10"/>` +
    words(210, 92, '1', 52, c) +
    words(75, 114, '2', 34) +
    words(345, 122, '3', 28),
];
export const laurel = () => [
  300,
  170,
  [-1, 1]
    .map((s) =>
      T(
        150,
        160,
        1,
        L('M0 0C-70 -10 -116 -60 -120 -140', 4, 1, '#6b5a2c') +
          N(9, (i) => {
            const t = (i + 1) / 10,
              x = -120 * Math.sin(t * 1.5),
              y = -140 * (1 - Math.cos(t * 1.55));
            return (
              T(x, y, 1, S('M0 0C6 -12 26 -12 34 0C26 10 6 10 0 0Z', '#7d944a', 1.5), -150 + i * 14) +
              T(x, y, 1, S('M0 0C6 -12 26 -12 34 0C26 10 6 10 0 0Z', '#93a65a', 1.5), -30 - i * 4 + 180)
            );
          }),
      ).replace('scale(1)', `scale(${-s} 1)`),
    )
    .join(''),
];
export const microscope = () => [
  150,
  220,
  S('M22 206H128V218H22Z', '#3a3634', 2) +
    S('M52 206C24 176 26 120 62 96L76 112C54 130 54 166 78 190H112V206Z', '#5b5450', 2.4) +
    S('M60 40L92 24L122 92L90 108Z', GOLD, 2.4) +
    S('M50 18L82 2L92 24L60 40Z', '#3a3634', 2.2) +
    S('M92 106L118 94L126 114L104 124Z', '#3a3634', 2) +
    R(70, 142, 68, 10, '#d9c9a6', 2, 2) +
    S('M88 142h30v-6h-30z', '#8fb89a', 1.2) +
    O(66, 128, 11, GOLD, 1.8),
];
export const plate = (iso, grows) => [
  220,
  280,
  R(8, 8, 204, 264, DARK, 3, 2.6) +
    R(20, 20, 180, 240, '#fbf3df', 1, 1.8) +
    T(108, 216, 0.86, cof(0, 0, 1, rng(5))) +
    L('M50 240H170M70 250H150', 1.6, 0.5),
];
export const easel = () => [240, 90, L('M50 0L20 88M190 0L220 88M120 0V80', 7, 1, DARK)];
export const openBook = () => [
  470,
  210,
  S('M20 60Q120 24 235 66Q350 24 450 60L464 184Q350 150 235 196Q120 150 6 184Z', DARK, 2.6) +
    S('M34 52Q130 16 235 58V184Q130 142 22 172Z', '#fbf3df', 2.2) +
    S('M436 52Q340 16 235 58V184Q340 142 448 172Z', '#f6ebd0', 2.2) +
    L(
      N(6, (i) => `M${52 - i} ${68 + i * 15}Q130 ${42 + i * 15} 216 ${74 + i * 16}`),
      2,
      0.5,
    ) +
    T(334, 128, 0.62, cof(0, 0, 0.92, rng(4))) +
    L('M235 58V184', 2.4, 0.8),
];
export const quill = () => [
  120,
  190,
  S('M8 184L30 132C40 70 76 22 114 6C112 62 84 116 44 142L14 186Z', '#f7efdb', 2.2) +
    L(
      'M10 184C38 130 70 66 108 14M52 104l-10 -20M66 82l-12 -20M80 62l-10 -18M58 108l22 -6M72 86l22 -8M86 64l18 -8',
      1.4,
      0.55,
    ),
];
export const inkpot = () => [
  80,
  80,
  S('M10 76V44Q10 34 24 32V18H56V32Q70 34 70 44V76Z', '#41658a', 2.2) +
    R(20, 8, 40, 12, GOLD, 3, 2) +
    F('M16 50h48v20h-48z', '#fbf3df') +
    words(40, 66, 'INK', 14),
];
export const candle = () => [
  60,
  130,
  S('M6 112H54L46 128H14Z', GOLD, 2) + R(20, 44, 20, 70, '#fbf3df', 3, 2) + L('M30 44V36', 2, 1),
];
export const flameBit = () => [
  40,
  60,
  S('M20 2C34 22 38 34 32 46Q20 62 8 46C2 34 12 22 20 2Z', '#f0a63a', 1.6) +
    F('M20 22C27 34 28 42 20 52C12 42 13 34 20 22Z', '#fbe6a4'),
];
export const ration = () => [
  190,
  240,
  T(
    0,
    0,
    1,
    S('M14 14H176V226H14Z', '#dcc79a', 2.4) +
      words(95, 48, 'COFFEE', 24) +
      L('M28 60H162', 2, 0.7) +
      N(4, (r) =>
        N(
          4,
          (c) => R(28 + c * 34, 72 + r * 34, 30, 30, '#f0e0ba', 1, 1.3) + words(43 + c * 34, 93 + r * 34, '50g', 11),
        ),
      ) +
      `<path d="M28 208L162 76" stroke="#a5281f" stroke-width="5" opacity=".75"/>`,
  ),
];
export const tent = (c) => [
  230,
  190,
  S('M8 186L115 22L222 186Z', '#ecdcb6', 2.4) +
    S('M115 22L88 186H142Z', DARK, 2) +
    [
      [8, 60],
      [170, 222],
    ]
      .map(([p, q]) => S(`M${p === 8 ? 8 : 222} 186L115 22L${p === 8 ? 52 : 178} 186Z`, c, 2))
      .join('') +
    L('M115 22V2', 3, 1) +
    S('M116 2L152 10L116 20Z', c, 1.6),
];
export const gate = (c) => [
  200,
  280,
  S('M14 276V92A86 86 0 01186 92V276Z', '#cbb083', 2.6) +
    S('M36 276V98A64 64 0 01164 98V276Z', DARK, 2.4) +
    L('M68 58V276M100 34V276M132 58V276', 2, 0.5, '#2a1810') +
    `<path d="M36 150H164M36 224H164" stroke="#2f2a28" stroke-width="9"/>` +
    O(100, 190, 13, GOLD, 2) +
    S('M88 188V174a12 12 0 0124 0V188', 'none', 5) +
    S('M84 188H116V214H84Z', c, 2),
];
export const shard = () => [
  150,
  60,
  S('M10 54Q18 14 46 12L54 34L70 20L78 54Z', '#fffaf0', 2) +
    S('M90 54L98 28L118 38L132 16Q146 34 142 54Z', '#fffaf0', 2) +
    F('M20 56Q70 40 130 58Q70 66 20 56Z', '#4a2513', 0.8),
];
export const bunting = (w, C) => {
  const n = Math.round(w / 46);
  let d = '',
    s = '';
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w,
      y = 12 + 34 * (1 - (2 * (((i / n) * 2) % 1) - 1) ** 2);
    d += `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`;
    if (i < n) s += S(`M${f1(x + 6)} ${f1(y + 3)}h34l-17 38z`, C[i % C.length], 1.8);
  }
  return [w, 100, L(d, 2.4, 1) + s];
};
export const banner = (w, h, c, t) => [
  w,
  h,
  S(`M14 6H${w - 14}V${h - 8}L${w / 2} ${h - 26}L14 ${h - 8}Z`, c, 2.4) +
    `<path d="M4 6H${w - 4}" stroke="${DARK}" stroke-width="9" stroke-linecap="round"/>` +
    (t || ''),
];
export const stall = (a, b) => [
  360,
  260,
  L('M40 86V252M320 86V252', 8, 1, DARK) +
    S('M22 252V170H338V252Z', WOOD, 2.4) +
    L('M22 188H338M80 190V250M140 190V250M220 190V250M280 190V250', 1.4, 0.5) +
    S('M14 160H346V174H14Z', '#a8713f', 2.2) +
    N(5, (i) =>
      T(
        54 + i * 60,
        160,
        0.9,
        i % 2
          ? S('M-14 0C-20 -16 -8 -26 -5 -36H5C8 -26 20 -16 14 0Z', '#b9772f', 1.8)
          : S('M-12 -20H12L8 0H-8Z', '#fffaf0', 1.8),
      ),
    ) +
    awning(14, 30, 332, 56, a, b, 8) +
    S('M8 22H352V34H8Z', DARK, 2),
];
export const balloon = (c) => [
  110,
  160,
  S('M55 122C10 90 0 8 55 6C110 8 100 90 55 122Z', c, 2.2) +
    S('M55 122C38 90 34 10 55 6C76 10 72 90 55 122Z', CREAM, 1.8) +
    L('M42 118L46 134M68 118L64 134', 1.6, 1) +
    S('M42 134H68L64 154H46Z', WOOD, 2),
];
export const post = (t1, t2) => [
  170,
  230,
  `<path d="M85 226V10" stroke="${INK}" stroke-width="13"/><path d="M85 226V10" stroke="${WOOD}" stroke-width="9"/>` +
    S('M20 24H134L156 42L134 60H20Z', '#e6cf9f', 2.2) +
    words(78, 42 + Math.min(19, 178 / t1.length) * 0.35, t1, Math.min(19, 178 / t1.length)) +
    S('M150 78H36L14 96L36 114H150Z', '#d9bd88', 2.2) +
    words(92, 96 + Math.min(19, 178 / t2.length) * 0.35, t2, Math.min(19, 178 / t2.length)),
];
export const bar = (h, c) => [76, h, N(Math.max(1, Math.round(h / 58)), (i) => T(0, h - 80 - i * 58, 1, sackArt(i)))];
export const scales = () => [
  260,
  210,
  L('M130 24V190', 9, 1, '#a87a34') + S('M84 190H176V206H84Z', GOLD, 2.2) + O(130, 20, 11, GOLD, 2),
];
export const beam = () => [
  260,
  120,
  `<path d="M20 14H240" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M20 14H240" stroke="${GOLD}" stroke-width="6.5" stroke-linecap="round"/>` +
    [20, 240]
      .map(
        (x, i) =>
          L(`M${x} 14L${x - 34} 84M${x} 14L${x + 34} 84`, 1.6, 1) +
          S(`M${x - 40} 84H${x + 40}Q${x} 112 ${x - 40} 84Z`, GOLD, 2),
      )
      .join('') +
    heap(20, 84, 27, 17) +
    [228, 240, 252].map((x) => O(x, 80, 8, '#f0d08a', 1.4, 4)).join(''),
];
export const greenhouse = (c) => [
  420,
  270,
  S('M20 266V120Q30 30 210 18Q390 30 400 120V266Z', '#d5e8e4', 2.6, 'fill-opacity=".9"') +
    T(110, 262, 0.72, cof(0, 0, 1, rng(2))) +
    T(310, 262, 0.72, cof(0, 0, 1, rng(7))) +
    L('M20 120H400M86 58V266M150 30V266M270 30V266M334 58V266M210 18V120M20 196H150M270 196H400', 4.5, 1, '#f7f2e6') +
    L(
      'M20 266V120Q30 30 210 18Q390 30 400 120V266M20 120H400M86 58V266M150 30V266M270 30V266M334 58V266M210 18V120',
      1.6,
      0.7,
    ) +
    R(166, 140, 88, 126, c, 3, 2.4) +
    R(176, 150, 68, 60, '#e4f0ec', 2) +
    L('M210 150V210', 2, 0.8) +
    S('M10 252H156V268H10ZM264 252H410V268H264Z', '#b8674a', 2),
];
export const lodge = (c) => [
  380,
  300,
  S('M60 296V170H320V296Z', '#d9bd88', 2.4) +
    S('M112 170C112 70 268 70 268 170Z', c, 2.4) +
    S('M186 76L190 40L194 76Z', GOLD, 1.8) +
    L('M150 166C152 110 172 88 190 84M230 166C228 110 208 88 190 84', 1.6, 0.5) +
    S('M48 160H332V176H48Z', '#e6cf9f', 2.2) +
    [84, 252].map((x) => arch(x, 296, 46, 84, 'pointed', '#f3cf84')).join('') +
    arch(158, 296, 64, 106, 'pointed', '#5a3520'),
];
export const viaduct = (w) => {
  const n = Math.round(w / 130),
    s = w / n;
  return [
    w,
    130,
    S(`M0 10H${w}V130H0Z`, '#c3a273', 2.4) +
      N(n, (i) =>
        S(
          `M${f1(i * s + 16)} 130V${74}A${f1(s / 2 - 16)} ${f1(s / 2 - 24)} 0 01${f1((i + 1) * s - 16)} 74V130Z`,
          '#6f8a7c',
          2,
        ),
      ) +
      L(`M0 26H${w}` + N(Math.round(w / 26), (i) => `M${i * 26 + (i % 2) * 6} 12v12`), 1.3, 0.5) +
      `<path d="M0 8H${w}" stroke="${DARK}" stroke-width="7"/>`,
  ];
};
export const weave = (w, C, sprig) => [
  w,
  74,
  S(`M0 72V16Q${w / 2} -6 ${w} 16V72Z`, C[0], 2.6) +
    N(Math.round(w / 52), (i) => {
      const x = 26 + i * (w / Math.round(w / 52)),
        y = 38 - 14 * Math.sin((x / w) * Math.PI);
      return (
        S(`M${f1(x)} ${f1(y - 14)}l22 17l-22 17l-22 -17z`, C[1 + (i % Math.max(1, C.length - 1))] || CREAM, 1.8) +
        O(x, y + 3, 5, GOLD, 1.3)
      );
    }) +
    (sprig || ''),
];
export const flower = (iso, grows) => [90, 130, T(45, 48, 1.05, bloom(plant(iso, grows)))];
export const crack = () => [
  300,
  200,
  L('M10 10L60 60L44 90L120 120L110 150L190 180L290 190M60 60L110 50M120 120L160 96', 5, 0.85),
];
export const bolt = () => [90, 200, S('M56 2L10 104H42L26 196L84 78H50L74 2Z', '#f7d873', 2.2)];
export const flake = () => [
  40,
  40,
  L(
    N(6, (i) => {
      const a = (i * Math.PI) / 3,
        c = Math.cos(a),
        s = Math.sin(a);
      return `M20 20L${f1(20 + c * 17)} ${f1(20 + s * 17)}M${f1(20 + c * 10)} ${f1(20 + s * 10)}l${f1(Math.cos(a + 0.8) * 6)} ${f1(Math.sin(a + 0.8) * 6)}M${f1(20 + c * 10)} ${f1(20 + s * 10)}l${f1(Math.cos(a - 0.8) * 6)} ${f1(Math.sin(a - 0.8) * 6)}`;
    }),
    3,
    1,
    '#7f9fb0',
  ),
];
export const bit = (c) => [22, 22, S('M4 4L18 6L16 18L5 16Z', c, 1.2)];
export const quay = (w, h = 90) => {
  const r = rng(w);
  return [
    w,
    h,
    S(`M0 6H${w}V${h}H0Z`, '#b9a07a', 2.4) +
      S(`M-2 0H${w + 2}V14H-2Z`, '#d6c096', 2.2) +
      L(
        N(
          Math.ceil((h - 14) / 24),
          (j) =>
            `M0 ${14 + j * 24}H${w}` +
            N(Math.floor(w / 52), (i) => `M${f1(26 + i * 52 + (j % 2) * 26 + r() * 6)} ${14 + j * 24}v24`),
        ),
        1.4,
        0.5,
      ) +
      N(Math.floor(w / 190), (i) => S(`M${60 + i * 190} 2q-4 -20 -8 -24h28q-4 4 -8 24z`, '#4a4440', 1.8)),
  ];
};
export const table = (c, year) =>
  [
    190,
    130,
    year < 1700
      ? S('M10 44H180V58H10Z', WOOD, 2) + L('M28 58V126M162 58V126M28 100H162', 7, 1, DARK)
      : S('M20 40H170V50H20Z', '#efe2c4', 2) +
        L('M95 50V112M95 112L62 126M95 112L128 126', 6, 1, '#3a3634') +
        S('M14 40H176L168 64Q150 56 132 66Q114 56 95 66Q76 56 58 66Q40 56 22 64Z', c, 1.7),
  ].map((x) =>
    typeof x === 'string'
      ? x +
        T(56, 38, 0.92, S('M-14 -18H14L10 0H-10Z', '#fffaf0', 1.8) + F('M-12 -16H12L11.5 -12H-11.5Z', '#4a2513')) +
        T(130, 38, 0.92, S('M-14 -18H14L10 0H-10Z', '#fffaf0', 1.8) + F('M-12 -16H12L11.5 -12H-11.5Z', '#4a2513')) +
        T(
          94,
          38,
          0.8,
          S('M-14 0C-20 -16 -8 -28 -6 -38H6C8 -28 20 -16 14 0Z', '#b9772f', 1.8) +
            S('M12 -20L28 -34L24 -18Z', '#b9772f', 1.6) +
            O(0, -40, 7, '#b9772f', 1.6, 3),
        )
      : x,
  );
export const chair = (c) => [
  70,
  110,
  L('M14 108V6M56 108V60M14 60H56M14 86H56M14 8Q32 -2 34 60', 6, 1, DARK) + S('M8 54H62V66H8Z', c, 1.8),
];
export const lampPost = () => [
  60,
  330,
  `<path d="M30 326V60" stroke="${INK}" stroke-width="9"/><path d="M30 326V60" stroke="#4a4a44" stroke-width="5.5"/>` +
    S('M16 326H44L38 300H22Z', '#4a4a44', 1.8) +
    S('M14 56L20 18H40L46 56Z', '#f8d987', 2) +
    S('M12 18L30 2L48 18Z', '#4a4a44', 1.8) +
    L('M24 18V56M36 18V56', 1.4, 0.7),
];
export const belt = (w) => [
  w,
  74,
  L(
    N(Math.floor(w / 110), (i) => `M${40 + i * 110} 34V72`),
    9,
    1,
    '#4a4440',
  ) +
    S(`M20 6H${w - 20}a15 15 0 010 30H20a15 15 0 010-30Z`, '#3a3634', 2.4) +
    N(Math.floor(w / 46), (i) => O(24 + i * 46, 21, 8, '#c9b48a', 1.6)),
];
export const note = (k = 0) => [
  84,
  104,
  S('M6 6H70L78 14V98H6Z', ['#fbf3df', '#f3e3bf', '#e9d3a6'][k % 3], 1.8) +
    L('M16 26H64M16 40H68M16 54H58M16 68H66M16 82H46', 2, 0.5),
];
export const lens = () => [
  120,
  180,
  `<path d="M62 100L88 172" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M62 100L88 172" stroke="${WOOD}" stroke-width="10" stroke-linecap="round"/>` +
    O(50, 54, 46, '#e8f1ea', 2.4) +
    `<circle cx="50" cy="54" r="42" fill="none" stroke="${GOLD}" stroke-width="7"/>` +
    L('M28 44q8 -18 26 -18', 4, 0.8, '#ffffff'),
];
export const shutters = (c) => [
  180,
  200,
  R(4, 4, 172, 192, '#6b5642', 2, 2.4) +
    [10, 92]
      .map(
        (x) =>
          R(x, 10, 78, 180, c, 1, 2) +
          L(
            N(13, (i) => `M${x + 8} ${24 + i * 13}h62`),
            1.8,
            0.5,
          ),
      )
      .join('') +
    S('M30 78H150V122H30Z', '#f3e3bf', 2) +
    words(90, 107, 'CLOSED', 22),
];
export const clock = () => [
  120,
  120,
  O(60, 60, 56, GOLD, 2.4) +
    O(60, 60, 46, '#fbf3df', 2) +
    N(12, (i) => {
      const a = (i * Math.PI) / 6;
      return L(
        `M${f1(60 + Math.sin(a) * 38)} ${f1(60 - Math.cos(a) * 38)}L${f1(60 + Math.sin(a) * 43)} ${f1(60 - Math.cos(a) * 43)}`,
        i % 3 ? 2 : 4,
        1,
      );
    }),
];
export const hand = (l, w) => [14, l, S(`M7 2L${7 + w} ${l * 0.7}L7 ${l - 1}L${7 - w} ${l * 0.7}Z`, '#3a2415', 1)];
export const stamp = (c) => [
  90,
  130,
  S('M30 12Q45 -6 60 12Q64 40 54 62H36Q26 40 30 12Z', WOOD, 2.2) +
    S('M14 62H76V84H14Z', DARK, 2.2) +
    S('M10 84H80V98H10Z', c, 2),
];
export const seal = (c) => [
  84,
  84,
  O(42, 42, 39, c, 2.4) +
    `<circle cx="42" cy="42" r="30" fill="none" stroke="${CREAM}" stroke-width="2.5" stroke-dasharray="4 4"/><ellipse cx="42" cy="42" rx="12" ry="17" fill="${CREAM}" transform="rotate(24 42 42)"/><path d="M49 29c-10 9 2 17 -12 27" fill="none" stroke="${c}" stroke-width="3"/>`,
];
export const sheet = (w, h, body = '') => [w, h, S(`M4 4H${w - 4}V${h - 4}H4Z`, '#fbf1d8', 2.4) + body];
// a coffeehouse token, stamped flat in brass: one hides on every page of the history book
export const token = () => [
  64,
  64,
  `<circle cx="32" cy="32" r="26" fill="#e3b04a" stroke="${INK}" stroke-width="2.4"/><circle cx="32" cy="32" r="20.5" fill="none" stroke="#8a5a1c" stroke-width="1.5" stroke-dasharray="1.5 3"/><path d="M19 27H40V33C40 41 36 45 29.5 45S19 41 19 33Z" fill="#7a4a14"/><path d="M40 29.5h3.5a4.5 4.5 0 010 9H39M25 22c-2-3 2-4 0-7M33 22c-2-3 2-4 0-7" fill="none" stroke="#7a4a14" stroke-width="2.2" stroke-linecap="round"/>`,
];
export { ZONE, INK, CREAM, GOLD, DARK, WOOD, CHERRY };

// animals with their legs on and cars with their wheels, for the places where nothing has to move
// by itself
const legsOn = (art, L, w, h, f, drop) => [
  art[0],
  art[1] + drop,
  L.map(([x, y]) => T(x - w / 2, y - 4, 1, leg(w, h, f))).join('') + art[2],
];
const wheelsOn = (art, L, k, drop) => [
  art[0],
  art[1] + drop,
  art[2] + L.map(([x, r]) => T(x - r - 2, art[1] + drop - r * 2 - 4, 1, wheel(r, k)[2])).join(''),
];
export const whole = {
  goat: (k = 1) =>
    legsOn(
      goat(k),
      [
        [40, 78],
        [52, 80],
        [92, 78],
        [104, 72],
      ],
      11,
      44,
      ['#f1e4c8', '#8a6242', '#cdb48a'][k % 3],
      4,
    ),
  camel: (c) =>
    legsOn(
      camel(c),
      [
        [70, 142],
        [100, 146],
        [208, 142],
        [238, 138],
      ],
      24,
      78,
      '#b88a50',
      14,
    ),
  mule: (c) =>
    legsOn(
      mule(c),
      [
        [54, 96],
        [74, 98],
        [158, 98],
        [178, 94],
      ],
      18,
      66,
      '#7a6250',
      6,
    ),
  lorry: (c) =>
    wheelsOn(
      lorry(c),
      [
        [70, 30],
        [282, 30],
      ],
      1,
      14,
    ),
  van: (c) =>
    wheelsOn(
      lorry(c, 1),
      [
        [76, 28],
        [312, 28],
      ],
      1,
      14,
    ),
  loco: (c) =>
    wheelsOn(
      loco(c),
      [
        [62, 30],
        [130, 30],
        [198, 30],
        [258, 18],
        [300, 18],
      ],
      0,
      6,
    ),
};
