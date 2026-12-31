// Engraved views of a country for banners, tickets and cards: its own relief, landmark, plant,
// animal and craft border.
import { hash, rng, clamp } from '../engine/core.js';
import * as S from './emblems.js';
import * as P from '../history/cutouts.js';
import { biome, colours, bloom, plant, caps, weave as plain } from './scenery.js';
import { HILL, TINT } from '../history/scenes.js';

const INK = P.INK,
  f1 = (n) => (+n).toFixed(1),
  set = (t) => new Set(t.split(' '));
const T = (x, y, k, s, a = '') => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})" ${a}>${s}</g>`;
// stands on x, y
const at = (art, x, y, k, a = '') => T(x - (art[0] * k) / 2, y - art[1] * k, +k.toFixed(3), art[2], a);
// no sea coast
export const INNER = set(
  'AF AD AM AT AZ BY BT BO BW BF BI CF TD CZ ET HU KZ XK KG LA LS LI LU MW ML MD MN NP NE MK PY RW SM RS SK SS SZ CH TJ TM UG UZ VA ZM ZW',
);
export const SOFT = set('MH TV CD WS VU DM CY'),
  WET = set('KM GR DK'); // pictures whose own sky or sea has to fade out at the top; animals that need water

const line = (q) => {
  let e = `M${f1(q[0][0])} ${f1(q[0][1])}`;
  for (let i = 1; i < q.length; i++)
    e += `Q${f1(q[i - 1][0])} ${f1(q[i - 1][1])} ${f1((q[i - 1][0] + q[i][0]) / 2)} ${f1((q[i - 1][1] + q[i][1]) / 2)}`;
  return e + `L${f1(q.at(-1)[0])} ${f1(q.at(-1)[1])}`;
};
export function relief(iso, sv, b, W, base, H, id, f) {
  // the country's real relief in three strips, or the open sea around a low island. f: how high it
  // may stand at each place, 0 left to 1 right
  const top = sv?.top || 100,
    C = HILL[b],
    u = H / 230,
    r = rng(hash(iso));
  if (top < 130 && !INNER.has(iso))
    return `<path d="M0 ${f1(base - 40 * u)}H${W}V${base + 6}H0Z" fill="#83b1b0"/><path d="M0 ${f1(base - 22 * u)}H${W}V${base + 6}H0Z" fill="#5f9aa0"/><path d="M0 ${f1(base - 40 * u)}H${W}" stroke="${INK}" stroke-width="1.2"/><path d="${Array.from({ length: 24 }, (_, i) => `M${(i * 97 + 13) % (W - 40)} ${f1(base - 34 * u + ((i * 23) % 26))}q7 -3 14 0t14 0`).join('')}" fill="none" stroke="#f4ead2" stroke-width="1.1" opacity=".7"/>`;
  const amp = (20 + 104 * clamp(Math.sqrt(top / 4200))) * u;
  return [0, 1, 2]
    .map((j) => {
      const a = sv?.L?.[j]?.length ? sv.L[j] : Array(40).fill(0.15),
        n = a.length,
        m = Math.max(...a, 0.2),
        y = base - [30, 17, 4][j] * u,
        A = (amp * [1, 0.66, 0.36][j] * (0.55 + 0.45 * m)) / m,
        q = a.map((v, i) => [
          (i / (n - 1)) * W,
          y - v * A * (f ? f(i / (n - 1)) : 1) - Math.sin(i * 0.8 + j * 2) * 1.6,
        ]),
        e = line(q),
        c = `${id}h${j}`;
      return `<clipPath id="${c}"><path d="${e}V${H}H0Z"/></clipPath><path d="${e}V${H}H0Z" fill="${C[j]}"/><g clip-path="url(#${c})">${sv?.snow && !j ? `<path d="${caps(q, 0.7 * u, sv.snow)}" fill="#fbf6ea" stroke="${INK}" stroke-width=".8" stroke-opacity=".4"/>` : ''}<path d="${q.map(([x, Y], i) => (i % 2 ? '' : `M${f1(x)} ${f1(Y + 5)}q${f1(3 + r() * 5)} ${f1(6 + r() * 7)} ${f1(1 + r() * 4)} ${f1(12 + r() * 16)}`)).join('')}" fill="none" stroke="${INK}" stroke-width=".9" opacity=".26"/></g><path d="${e}" fill="none" stroke="${INK}" stroke-width="1.3"/>`;
    })
    .join('');
}
const rays = (x, y, R) =>
  `<path d="${Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * 6.2832;
    return `M${x} ${y}L${f1(x + Math.cos(a - 0.07) * R)} ${f1(y + Math.sin(a - 0.07) * R)}L${f1(x + Math.cos(a + 0.07) * R)} ${f1(y + Math.sin(a + 0.07) * R)}Z`;
  }).join('')}" fill="#fff6dc" opacity=".2"/>`;
const ground = (W, base, H, c) =>
  `<path d="M0 ${base}Q${W * 0.25} ${base - 6} ${W * 0.53} ${base - 1}T${W} ${base - 3}V${H}H0Z" fill="${c}"/><path d="M0 ${base}Q${W * 0.25} ${base - 6} ${W * 0.53} ${base - 1}T${W} ${base - 3}" fill="none" stroke="${INK}" stroke-width="1.3"/><path d="${Array.from(
    { length: 40 },
    (_, i) => {
      const x = (i * 53 + 17) % (W - 8),
        y = base + 8 + ((i * 29) % Math.max(10, H - base - 6));
      return `M${x} ${y}q4 -5 1.5 -7M${x + 2} ${y}q2 -5 5.5 -6`;
    },
  ).join('')}" fill="none" stroke="${INK}" stroke-width=".9" opacity=".34"/>`;
// the landmark, its ragged sides faded into the land
export const landmark = (iso, cx, y, maxH, maxW, id) => {
  const a = S.art(iso, 'land'),
    B = S.box(iso, 'land');
  if (!a || !B) return '';
  const z = Math.min(maxH / Math.max(60, 284 - B[1]), maxW / 480),
    s = SOFT.has(iso),
    t = B[1];
  return (
    `<linearGradient id="${id}g"><stop stop-color="#000"/><stop offset=".1" stop-color="#fff"/><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="${id}t" x2="0" y2="1"><stop offset="${f1(t / 300)}" stop-color="#000"/><stop offset="${((t + 50) / 300).toFixed(2)}" stop-color="#000" stop-opacity="0"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="-60" width="480" height="370"><rect y="-60" width="480" height="370" fill="url(#${id}g)"/>${s ? `<rect y="-60" width="480" height="${f1(t + 60)}" fill="#000"/><rect width="480" height="300" fill="url(#${id}t)"/>` : ''}</mask>` +
    T(cx - 240 * z, y - 284 * z, +z.toFixed(3), a[2], `mask="url(#${id}m)"`)
  );
};
// a drawing cut to its ink and fitted into a box; it stands on x, y
export const fit = (iso, k, x, y, w, h, a = '') => {
  const A = S.art(iso, k),
    B = S.box(iso, k);
  if (!A || !B) return '';
  const z = Math.min(w / B[2], h / B[3]);
  return T(x - (B[0] + B[2] / 2) * z, y - (B[1] + B[3]) * z, +z.toFixed(3), `<g ${a}>${A[2]}</g>`);
};
// the country's plant, about 2r tall, around 0,0
export const sprig = (iso, grows, r = 30) => {
  const a = fit(iso, 'flo', 0, r, r * 2, r * 2);
  return a || `<g transform="translate(0 -4) scale(${(r / 48).toFixed(2)})">${bloom(plant(iso, grows))}</g>`;
};

let uid = 0;
export function postcard(iso, d, sv, o = {}) {
  // k: a landmark, b coffee land, p street, c café terrace, r and t a table for what stands on it,
  // v the ticket. found: its animal has been spotted
  const W = 900,
    H = o.h || 230,
    id = 'v' + ++uid,
    k = o.k || 'a',
    K = /^k\d/.test(k) ? ['a', 'b', 'p', 'c'][(+k.slice(1) >> 1) % 4] : k,
    h = hash(iso + k),
    r = rng(h),
    b = biome(iso, o.lat ?? 0),
    t = TINT[b],
    u = H / 230,
    base = Math.round(H * (K === 'b' ? 0.6 : 0.8)),
    F = colours(iso).filter((c) => c !== '#f7efdb'),
    a1 = F[0] || '#a5382b',
    a2 = F[1] || '#d3a04a',
    grow = d.grows === 'yes' || d.grows === 'small',
    tall = K === 'a' || K === 'v',
    sx = K === 'v' ? 322 : 450 + (h % 2 && !tall ? -96 : 118),
    sy = 42 * u;
  const cl = [
    [250, 0.12],
    [390, 0.03],
    [640, 0.16],
    [96, 0.05],
    [800, 0.1],
  ]
    .map(([x, y], i) => T(x + r() * 40, H * y, +((0.3 + r() * 0.12) * Math.max(0.8, u)).toFixed(3), P.cloud()[2]))
    .join('');
  let back = '',
    mid = '',
    front = '';
  const tree = (x, s = 1) => at(P.treeFor(b, 1 + ((h + Math.round(x)) % 5)), x, base + 7, 0.3 * u * s);
  if (tall) {
    mid =
      landmark(iso, K === 'v' ? 440 : 450, base + 2, base - (K === 'v' ? 6 : 12), 352 * Math.max(1, u), id) ||
      street(d, base, u, a1, a2, id, 3);
    back = [90, 170, 235, 668, 742, 826].map((x, i) => tree(x, 0.9 + (i % 3) * 0.12)).join('');
  } else if (K === 'p') {
    mid = street(d, base, u, a1, a2, id, 7);
  } else if (K === 'c') {
    mid = street(d, base, u * 0.86, a1, a2, id, 7);
    front = terrace(b, base, H, u, a1);
  } else if (K === 'b') {
    back = [60, 190, 330, 575, 720, 850].map((x, i) => tree(x, 0.72 + (i % 2) * 0.2)).join('');
    if (grow) {
      const B = P.bush(1 + (h % 7)),
        C = P.bush(3 + (h % 5));
      front =
        `<defs><g id="${id}b">${B[2]}</g><g id="${id}c">${C[2]}</g></defs>` +
        [0, 1, 2, 3]
          .map((j) => {
            const z = (0.2 + j * 0.1) * u,
              y = base + (12 + j * 19 + j * j * 4.5) * u,
              n = Math.round(W / (126 * z));
            return (
              `<path d="M0 ${f1(y + 2)}Q225 ${f1(y - 5)} 480 ${f1(y)}T900 ${f1(y - 1)}" fill="none" stroke="#6b4527" stroke-width="${f1(5 * z + 2)}" opacity=".35"/>` +
              Array.from(
                { length: n + 1 },
                (_, i) =>
                  `<use href="#${id}${(i + j) % 2 ? 'b' : 'c'}" transform="translate(${f1(((i + (j % 2) * 0.5) * W) / n - 60 * z)} ${f1(y - 90 * z - Math.sin((i / n) * 6.28) * 2.5)}) scale(${z.toFixed(3)})"/>`,
              ).join('')
            );
          })
          .join('');
    } else if (d.grows === 'trial')
      front =
        at(P.greenhouse(a1), 470, base + 50 * u, 0.44 * u) +
        at(P.greenhouse(a2), 660, base + 40 * u, 0.34 * u) +
        at(P.greenhouse(a2), 285, base + 40 * u, 0.34 * u);
    else if (INNER.has(iso)) {
      const q = P.lorry(a1, 1);
      front =
        `<path d="M0 ${base + 24 * u}Q450 ${base + 14 * u} 900 ${base + 24 * u}V${base + 58 * u}Q450 ${base + 48 * u} 0 ${base + 58 * u}Z" fill="#b59a74" stroke="${INK}" stroke-width="1.3"/><path d="M0 ${base + 41 * u}Q450 ${base + 31 * u} 900 ${base + 41 * u}" stroke="#f3e3bf" stroke-width="2" stroke-dasharray="16 12" fill="none"/>` +
        at(q, 470, base + 42 * u, 0.44 * u) +
        at(P.sacks(6), 610, base + 74 * u, 0.34 * u);
    } else {
      const w = P.waves(900, 80, '#5796a0', 2),
        s = P.ship.box(a1);
      front =
        `<path d="M0 ${base + 8}H900V${H}H0Z" fill="#77aeb0"/><path d="M0 ${base + 8}H900" stroke="${INK}" stroke-width="1.2"/>` +
        at(s, 470, base + 46 * u, 0.3 * u) +
        T(0, base + 30 * u, 1, w[2]) +
        T(-40, base + 58 * u, 1.1, P.waves(900, 80, '#3f7f8e', 3)[2]);
    }
  } else {
    back = [70, 180, 300, 620, 730, 850].map((x, i) => tree(x, 0.8 + (i % 3) * 0.14)).join('');
    front = `<path d="M0 ${H - 36 * u}H900V${H}H0Z" fill="#9a6a40" stroke="${INK}" stroke-width="1.6"/><path d="M0 ${H - 36 * u}H900V${H - 27 * u}H0Z" fill="#b98352" stroke="${INK}" stroke-width="1.2"/><path d="M0 ${H - 18 * u}q120 -4 260 0t300 0t340 0M0 ${H - 9 * u}q160 4 330 0t300 0t270 0" fill="none" stroke="${INK}" stroke-width=".9" opacity=".4"/>`;
  }
  const board = K === 'r' || K === 't',
    shrub =
      tall && grow
        ? (() => {
            const B = P.coffeeTree(1 + (h % 5));
            return (
              `<defs><g id="${id}s">${B[2]}</g></defs>` +
              Array.from(
                { length: 13 },
                (_, i) =>
                  `<use href="#${id}s" transform="translate(${f1(i * 72 - 14 + ((h >> i) % 9))} ${f1(H - 34 * u)}) scale(${(0.185 * u).toFixed(3)})"/>`,
              ).join('')
            );
          })()
        : '';
  const flo =
      o.plant === 0 || (K === 'b' && !grow && d.grows !== 'trial' && !INNER.has(iso))
        ? ''
        : fit(iso, 'flo', 286, board ? H - 30 * u : H + 3, 66 * u, 98 * u, 'class="sway"') ||
          `<g transform="translate(286 ${f1(H - 44 * u)}) scale(${(1.05 * u).toFixed(2)})">${bloom(plant(iso, d.grows))}</g>`,
    how = S.how(iso);
  const ani =
    o.found && tall
      ? how === 'fly'
        ? fit(iso, 'ani', 316, 74 * u, 84 * u, 58 * u, 'class="go"')
        : (WET.has(iso)
            ? `<path d="M528 ${H + 2}Q548 ${H - 24 * u} 612 ${H - 26 * u}T708 ${H - 22 * u}Q744 ${H - 14 * u} 760 ${H + 2}Z" fill="#6fa3a6" stroke="${INK}" stroke-width="1.1"/>`
            : '') + fit(iso, 'ani', 604, H - 7 * u, 92 * u, 66 * u, 'class="idle"')
      : '';
  const plane = K === 'v' ? `<g class="fly1">${T(556, 14 * u, +(0.31 * u).toFixed(3), S.PLANE[2])}</g>` : '';
  return `<svg class="vista" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${t[0]}"/><stop offset=".72" stop-color="${t[1]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>${rays(sx, sy, 640)}${T(sx - 34 * u, sy - 34 * u, +(0.31 * u).toFixed(3), P.sunny()[2])}${cl}${relief(iso, sv, b, W, base, H, id)}${back}${tall ? mid : ''}${ground(W, base, H, K === 'b' && grow ? '#b78b5c' : HILL[b][2])}${tall ? '' : mid}${board ? flo : ''}${front}${shrub}${board ? '' : flo}${ani}${plane}</svg>`;
}
function street(d, base, u, a, b, id, n) {
  // house fronts in the building styles of this part of the world
  const y = [1900, 1960, 2005, 1880],
    z = 0.3 * u,
    L = y.map((v, i) => P.house(P.STYLE(d, v), i % 2 ? b : a, i % 2 ? a : b, '', 1 + (hash(d.iso + i) % 9)));
  return (
    `<defs>${L.map((h, i) => `<g id="${id}f${i}">${h[2]}</g>`).join('')}</defs>` +
    Array.from({ length: n }, (_, i) => {
      const j = (i + hash(d.iso)) % 4;
      return `<use href="#${id}f${j}" transform="translate(${f1(450 + (i - n / 2) * 480 * z)} ${f1(base + 5 - L[j][1] * z)}) scale(${z.toFixed(3)})"/>`;
    }).join('')
  );
}
const terrace = (b, base, H, u, c) => {
  const t = P.table(c, 2000),
    ch = P.chair(c),
    z = 0.34 * u,
    y = H - 10 * u,
    set = (x) =>
      at(ch, x - 40 * u, y, z) +
      T(x + 40 * u + 35 * z, y - 110 * z, z, `<g transform="scale(-1 1)">${ch[2]}</g>`) +
      at(t, x, y, z) +
      [-9, 9]
        .map(
          (q) =>
            `<path d="M${f1(x + q * u - 5 * u)} ${f1(y - 41 * u)}h${f1(9 * u)}l${f1(-1.5 * u)} ${f1(6.5 * u)}h${f1(-6 * u)}z" fill="#fbf3df" stroke="${INK}" stroke-width="1"/><path d="M${f1(x + q * u)} ${f1(y - 44 * u)}q-2 -3 0 -5.5q2 -2.5 0 -5" fill="none" stroke="#fbf6ea" stroke-width="1.3" opacity=".9"/>`,
        )
        .join('');
  return at(P.lampPost(), 372, H - 14 * u, 0.3 * u) + set(470) + set(586) + set(700) + set(180);
};
export const weave = (iso, d, w = 900, h = 26) =>
  S.hasBorder(iso)
    ? `<svg class="weave own" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${S.title(iso, 'bor')}">${S.strip(iso, w, h)}</svg>`
    : plain(iso, d, w, h); // its own cloth, tile or basket border
