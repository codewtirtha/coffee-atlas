// What stands for a country: its landmark, animal, plant, craft border and flag. The drawings are
// fetched once, when the first country opens.
import { esc } from '../engine/core.js';

const json = (u) =>
  fetch(u).then((r) => {
    if (!r.ok) throw new Error(u);
    return r.json();
  });
let M = null,
  on = null,
  FL = null,
  W = null;
export const setNames = (w) => (W = w); // the world list, for "Flag of Ethiopia"
// without them the game keeps its simpler drawings
export const load = () =>
  (on ||= Promise.all([
    import('./landmarks.js'),
    import('./animals.js'),
    import('./flora.js'),
    import('./borders.js'),
    json('data/emblems.json'),
    json('data/emblem-frames.json'),
  ])
    .then(([land, ani, flo, bor, names, box]) => {
      M = { land, ani, flo, bor, names, box };
    })
    .catch(() => {
      on = null;
    }));
export const ready = () => !!M;

const K = { land: 0, ani: 1, flo: 2, bor: 3 };
export const title = (iso, k) => M?.names[iso]?.[K[k]] || '';
export const box = (iso, k) => M?.box[iso]?.[K[k]] || null; // x, y, width and height of the ink on its plate
export const how = (iso) => M?.box[iso]?.[3] || ''; // the animal walks, flies, swims or sits
export const kind = (iso) => M?.box[iso]?.[4] || ''; // which drawing it is: two countries can share one
export const art = (iso, k) => {
  if (!M) return null;
  if (k === 'land') return M.land.LAND[iso] ? M.land.show(iso) : null;
  if (k === 'ani') return M.ani.ANIMAL[iso] ? M.ani.show(iso) : null;
  if (k === 'flo') return M.flo.show(iso) || null;
  return M.bor.show(iso) || null;
};
export const strip = (iso, w, h, o) => M?.bor.strip(iso, w, h, o) || '';
export const hasBorder = (iso) => !!M?.bor.has(iso);
// a finished picture. fit cuts the empty paper away around the ink
export const picture = (iso, k, c = '', fit = 0, x = '') => {
  const a = art(iso, k);
  if (!a) return '';
  const b = fit ? box(iso, k) : null,
    v = b ? [b[0] - 3, b[1] - 3, b[2] + 6, b[3] + 6] : [0, 0, a[0], a[1]];
  return `<svg class="sg ${c}" viewBox="${v.join(' ')}" role="img" aria-label="${esc(title(iso, k))}" ${x}>${a[2]}</svg>`;
};

// a piece of the cloth, tile or basket itself: several rows of the border
export const swatch = (iso, w = 240, h = 180, c = '') =>
  hasBorder(iso)
    ? `<svg class="sg sw ${c}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(title(iso, 'bor'))}">${strip(iso, w, h, { k: 1 })}</svg>`
    : '';
export const flags = () =>
  (FL ||= json('data/flags.json').catch(() => {
    FL = null;
    return { then: {}, arms: {}, money: {} };
  }));
export const flag = (iso, c = '') =>
  `<img class="flag ${c}" src="assets/flags/${iso}.webp" alt="Flag of ${esc(W?.c[iso]?.n || iso)}" decoding="async">`;
// a cloth that ripples: narrow strips of one picture, each a little later than the last
export const cloth = (iso, n = 14) =>
  `<span class="cloth" role="img" aria-label="Flag of ${esc(W?.c[iso]?.n || iso)}">${flag(iso)}${Array.from({ length: n }, (_, i) => `<i style="left:${((i / n) * 100).toFixed(3)}%;width:${(100 / n + 0.4).toFixed(3)}%;background-image:url(assets/flags/${iso}.webp);background-size:${n * 100}% 100%;background-position:${((i / (n - 1)) * 100).toFixed(3)}% 0;animation-delay:${(-1.6 + i * 0.085).toFixed(2)}s;--amp:${(0.6 + (i / n) * 2.8).toFixed(2)}px"></i>`).join('')}</span>`;

const INK = '#3a2415',
  p = (d, f, w = 1.8, x = '') =>
    `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`,
  l = (d, w = 1.1, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
// the traveller's biplane, 300 by 170, nose to the right
export const PLANE = [
  300,
  170,
  p('M20 78Q8 42 24 34Q42 36 54 72Z', '#f0e0bb') +
    l('M30 40L36 74M40 48L45 73') +
    `<ellipse cx="29" cy="58" rx="5" ry="7.5" fill="#7a3a1c" transform="rotate(24 29 58)"/>` +
    p('M126 104L186 101Q196 107 188 112L118 119Q110 111 126 104Z', '#cdb27c', 1.6) +
    l('M132 40L140 104M196 33L192 102M132 40L192 102M196 33L140 104', 1.6, 0.85) +
    p('M20 72Q66 64 128 60L214 58L250 61Q264 66 265 84Q264 104 248 108L150 113Q82 107 26 86Q15 80 20 72Z', '#8f4a26') +
    p('M212 58.5L250 61Q264 66 265 84Q264 104 248 108L212 110Q206 84 212 58.5Z', '#e3c98f') +
    l('M222 60Q217 84 222 109M234 61Q229 84 234 108.5M246 62Q242 84 246 108', 1.2, 0.55) +
    l('M40 78Q110 88 204 86M46 84Q110 97 206 97M150 72l12 -.5M170 71l12 -.5M80 74l14 -1', 1.1, 0.45) +
    p('M10 80L58 75L64 83L14 89Z', '#6f3719', 1.6) +
    p('M146 60Q148 46 160 47Q172 48 172 60Z', '#3a2415', 1.4) +
    `<g class="scarf"><path d="M150 54Q132 44 118 52Q104 58 92 48Q100 64 118 62Q136 58 150 61Z" fill="#b8432c" stroke="${INK}" stroke-width="1.5"/></g>` +
    `<circle cx="160" cy="46" r="10" fill="#e8bd92" stroke="${INK}" stroke-width="1.6"/>` +
    p('M149.5 46Q149 34 160 34.5Q171 35 170 43L160 44L158 53Q151 53 149.5 46Z', '#5a3520', 1.5) +
    p('M163 43h8q2 4 -2 6h-5q-3 -3 -1 -6z', '#cfe0dd', 1.3) +
    p('M176 59L184 45L188 46L184 59Z', '#d5e4df', 1.2) +
    p('M92 34L214 22Q228 26 220 34L98 49Q80 44 92 34Z', '#f0e0bb') +
    l('M104 35L108 47M122 33L126 45M140 31L144 43M158 29.5L162 41M176 28L180 39M194 26L198 37', 1.1, 0.45) +
    p('M118 107L206 101Q220 107 210 114L108 126Q96 116 118 107Z', '#f0e0bb') +
    l('M130 107L132 122M148 106L150 120M166 104.5L168 118M184 103L186 116', 1.1, 0.45) +
    l('M120 45L132 107M204 34L198 102', 3.2, 1) +
    `<path d="M120 45L132 107M204 34L198 102" stroke="#c79a5a" stroke-width="1.3"/>` +
    l('M168 116L176 140M194 112L180 140', 2.6, 1) +
    `<circle cx="178" cy="143" r="12.5" fill="#3a2a20" stroke="${INK}" stroke-width="1.6"/><circle cx="178" cy="143" r="5" fill="#e3c98f" stroke="${INK}" stroke-width="1.2"/>` +
    l('M34 88L30 99', 2.4, 1) +
    `<ellipse cx="271" cy="84" rx="6" ry="46" fill="#f7ecd0" opacity=".45"/><g class="prop"><path d="M269 84Q263 60 270 40Q278 62 273 84Q279 108 271 128Q263 108 269 84Z" fill="#7a5232" stroke="${INK}" stroke-width="1.5"/></g>` +
    p('M264 77Q276 79 278 84Q276 90 264 92Z', '#8f3a1d', 1.5),
];
