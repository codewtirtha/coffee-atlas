// The atlas journal: an open leather book with twelve chapters. Also the crew and trade route
// boards reached from the dock.
import { $, $$, esc, fmt, clamp, lerp, hash, calm } from '../engine/core.js';
import { store, seals, rank, RANKS } from '../engine/store.js';
import { RITUAL } from '../world/globe.js';
import { th, VARS } from '../art/card-pictures.js';
import { BR } from '../world/hub.js';
import { TEAM, has, hire, progress, level } from './ledger.js';
import { NOTES, wheel } from '../lab/cupping.js';
import { front } from '../world/postcard-mystery.js';
import { play } from '../customs/scene-cards.js';
import { open as openSign } from '../country/emblem-cards.js';
import * as Rich from '../country/research.js';
import { compass } from '../engine/skin.js';
import { sfx } from '../engine/audio.js';
import { heap } from '../art/coffee-heaps.js';
import * as Signs from '../art/emblems.js';
import * as Wild from '../country/hidden-animal.js';
import { spotted, painted } from '../country/emblem-cards.js';

let J;
const data = async () => {
  if (!J) {
    J = await fetch('data/journal.json').then((r) => r.json());
    J.v.forEach((v) => {
      VARS[v.k] = v;
    });
  }
  return J;
};
export const CH = {
  map: 'World map',
  varieties: 'Varieties',
  processing: 'Processing',
  trade: 'Trade and market',
  achievements: 'Achievements',
  flavours: 'Flavours',
  culture: 'Culture and traditions',
  roast: 'Roast profiles',
  sketches: 'Field sketchbook',
  postcards: 'Postcards',
  flags: 'Flags',
  festivals: 'Festivals',
};
const TOP = ['map', 'varieties', 'processing', 'trade', 'roast', 'achievements'],
  LOW = ['sketches', 'postcards', 'flags', 'festivals', 'flavours', 'culture'],
  hd = (t) => `<h3 class="orn"><span>${t}</span></h3>`,
  been = (i) => store.visited.includes(i),
  KIT = {
    pot: 'kettle',
    shake: 'shaker',
    glass: 'glass',
    pull: 'pitcher',
    flip: 'cuccumella',
    pour: 'chemex',
    touba: 'strainer',
  },
  kit = (k) => KIT[k] || k;
// five faces for the crew, drawn from parts
const face = (k) => {
  const [skin, hair, top, cloth] = {
      picker: ['#9a6a42', '#2a1a12', '#c9a35a', '#7d3a18'],
      agronomist: ['#c99468', '#4a2c18', '', '#46683b'],
      miller: ['#7a4c2e', '#1f140e', '#5b6f7a', '#8a6a42'],
      cupper: ['#d8a87c', '#7a4a26', '#f0e2c0', '#3a2415'],
      trader: ['#a87448', '#8d8478', '', '#3b4a5a'],
    }[k],
    ln = 'stroke="#3a2415" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"',
    hat = {
      picker: `<path d="M8 33c10-6 16-7 18-7 1-10 7-15 14-15s13 5 14 15c3 0 10 1 18 7-14 5-50 5-64 0z" fill="${top}"/><path d="M26 27c9 3 19 3 28 0" fill="none"/>`,
      agronomist: `<path d="M25 36c-4-20 8-25 15-25s20 4 15 26c-2-8-5-11-8-12-6 3-14 3-18 1-2 3-3 5-4 10z" fill="${hair}"/><g fill="#fff6" ><circle cx="33" cy="40" r="5.5"/><circle cx="47" cy="40" r="5.5"/></g><path d="M38.5 40h3" fill="none"/>`,
      miller: `<path d="M25 31c0-12 7-18 15-18s15 6 15 18z" fill="${top}"/><path d="M24 31h33c6 0 9 2 10 4H40" fill="${top}"/>`,
      cupper: `<path d="M25 38c-3-10 0-14 2-16 8 4 18 4 26 0 2 2 5 6 2 16-1-5-3-8-4-9H29c-1 1-3 4-4 9z" fill="${hair}"/><path d="M25 25c-3-14 8-14 15-14s18 0 15 14c-9 4-21 4-30 0z" fill="${top}"/>`,
      trader: `<path d="M25 38c-4-20 7-27 16-27 8 0 18 6 14 27-1-7-3-11-6-13-7 2-14 0-18-2-3 3-5 7-6 15z" fill="${hair}"/>`,
    }[k];
  return `<svg class="cface" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#e9d7ae" stroke="#b98d4f" stroke-width="3"/><g ${ln}><path d="M12 76c2-14 13-19 28-19s26 5 28 19" fill="${cloth}"/>${k === 'trader' ? '<path d="M31 57l9 9 9-9M38 66h4l2 12h-8z" fill="#f0e2c0"/>' : k === 'cupper' ? '<path d="M28 58v20M52 58v20M28 66h24" fill="none" stroke="#f0e2c0" stroke-width="3"/>' : '<path d="M31 57l9 9 9-9" fill="#f0e2c0"/>'}<path d="M27 32c0 17 5 27 13 27s13-10 13-27z" fill="${skin}"/>${hat}</g><g fill="#2a170b"><circle cx="34" cy="40" r="1.7"/><circle cx="46" cy="40" r="1.7"/></g><path d="M35 50q5 3.5 10 0M40 41l-1.5 5h2.5" fill="none" stroke="#3a2415" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};
const BADGE = ['Floral pioneer', 'Orchard keeper', 'Sweet tooth', 'Cocoa hunter', 'Forest walker'],
  PR = {
    washed: 'Washed',
    natural: 'Natural',
    honey: 'Honey',
    wethull: 'Wet hulled',
    anaerobic: 'Anaerobic',
    monsoon: 'Monsooned',
  };

// ---- the small map, drawn from the same country raster as the big one
const LA = 74,
  LB = -54,
  ty = (a) => Math.tan((a * Math.PI) / 360),
  at2 = (la, lo) => [(((lo + 180 - 10 + 360) % 360) / 360) * 100, ((ty(LA) - ty(la)) / (ty(LA) - ty(LB))) * 100];
function drawMap(c, ids, W, o = {}) {
  const w = (c.width = 1080),
    h = (c.height = Math.round(((w * (ty(LA) - ty(LB))) / Math.PI) * 1.2)),
    x = c.getContext('2d'),
    I = x.createImageData(w, h),
    d = I.data,
    id = new Int16Array(w * h),
    rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
    tone = W.order.map((i) => {
      const v = W.c[i];
      return rgb(
        o.color ? o.color(i, v) : been(i) ? '#a9743a' : v.g === 'yes' || v.g === 'small' ? '#d3b27a' : '#ddcda8',
      );
    }),
    bare = [221, 205, 168];
  for (let y = 0; y < h; y++) {
    const la = (2 * Math.atan(lerp(ty(LA), ty(LB), y / h)) * 180) / Math.PI,
      r = clamp(Math.floor(((90 - la) / 180) * ids.h), 0, ids.h - 1) * ids.w;
    for (let q = 0; q < w; q++) id[y * w + q] = ids.d[r + Math.floor(((((q / w) * 360 + 10) % 360) / 360) * ids.w)];
  }
  for (let y = 0, i = 0; y < h; y++)
    for (let q = 0; q < w; q++, i++) {
      const k = id[i],
        e = (q < w - 1 && id[i + 1] !== k) || (y < h - 1 && id[i + w] !== k),
        coast = e && (!k || !id[i + 1] || !id[i + w]);
      if (!k && !e) continue;
      const t = k ? tone[k - 1] || bare : bare,
        m = e ? (coast ? 0.72 : 0.42) : 0,
        j = i * 4;
      d[j] = lerp(t[0], 74, m);
      d[j + 1] = lerp(t[1], 46, m);
      d[j + 2] = lerp(t[2], 24, m);
      d[j + 3] = k ? 255 : 150;
    }
  x.putImageData(I, 0, 0);
}
const groups = (W) => {
  const G = [
    ['Latin America', (i) => W.c[i].r === 'Americas', -22, -112],
    ['West and Central Africa', (i) => W.c[i].r === 'Africa' && W.c[i].lon < 27, -24, -20],
    ['East Africa', (i) => W.c[i].r === 'Africa' && W.c[i].lon >= 27, -20, 66],
    ['Asia-Pacific', (i) => /Asia|Oceania/.test(W.c[i].r), 14, 158],
  ];
  return G.map(([n, f, la, lo]) => {
    const L = W.order.filter((i) => W.c[i].g !== 'no' && f(i));
    return { n, la, lo, L, k: L.filter(been).length / L.length };
  });
};
const ring = (k) =>
    `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="none" stroke="#cdb686" stroke-width="5"/><circle cx="30" cy="30" r="25" fill="none" stroke="#7d5129" stroke-width="5" stroke-dasharray="${(k * 157).toFixed(1)} 157" transform="rotate(-90 30 30)"/></svg>`,
  pc = (k) => Math.round(k * 100) + '%';
const mapBox = (W, big) => {
  const G = groups(W),
    A = W.order.filter((i) => W.c[i].g !== 'no'),
    t = A.filter(been).length / A.length;
  return `<div class="jmap ${big ? 'big' : ''}"><canvas aria-hidden="true"></canvas><div class="tot">Total explored: ${pc(t)}<i class="pb"><b style="width:${Math.max(2, t * 100)}%"></b></i></div>${G.map(
    (g, i) => {
      const [x, y] = at2(g.la, g.lo);
      return `<button class="rg" data-j="map/${i}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%">${ring(g.k)}<span>${g.n}<b>${pc(g.k)}</b></span></button>`;
    },
  ).join('')}</div>`;
};
const bars = (L, W, f, hue) => {
  const m = Math.max(...L.map((l) => l[1]));
  return `<ol class="jbars">${L.map(([i, v, y]) => `<li><button data-go="/world/${i}" title="${esc(W.c[i].n)}: ${f(v)}${y ? ', ' + y : ''}"><span>${esc(W.c[i].n)}</span><i><b class="${been(i) ? 'been' : ''}" style="width:${((v / m) * 100).toFixed(1)}%"></b></i><em>${f(v)}</em></button></li>`).join('')}</ol>`;
};
const STEP = {
  basket: ['Pick', '<path d="M4 11h16l-2 9H6z"/><path d="M7 11c0-7 10-7 10 0"/>'],
  pulp: ['Pulp', '<circle cx="12" cy="12" r="6"/><path d="M12 6v12M6 12h12M8 8l8 8M16 8l-8 8"/>'],
  tank: ['Ferment', '<path d="M4 7h16v13H4z"/><path d="M4 12c3-2 5 2 8 0s5 2 8 0"/>'],
  rinse: ['Rinse', '<path d="M12 3c5 6 6 9 6 11a6 6 0 01-12 0c0-2 1-5 6-11z"/>'],
  sun: [
    'Dry',
    '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  ],
  float: [
    'Float',
    '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 15c3-2 6 2 9 0s6 2 9 0M3 19c3-2 6 2 9 0s6 2 9 0"/>',
  ],
  turn: ['Turn', '<path d="M5 12a7 7 0 0112-5l2 2M19 4v5h-5M19 12a7 7 0 01-12 5l-2-2M5 20v-5h5"/>'],
  hull: ['Hull', '<ellipse cx="12" cy="12" rx="5" ry="8"/><path d="M12 4c-2 5 2 10 0 16"/>'],
  sticky: ['Leave sticky', '<ellipse cx="12" cy="11" rx="5" ry="7"/><path d="M8 17v4M12 18v4M16 17v3"/>'],
  seal: ['Seal', '<path d="M6 8h12v13H6zM9 8V4h6v4"/><path d="M9 14l2 2 4-4"/>'],
  rain: [
    'Monsoon air',
    '<path d="M6 13a4 4 0 010-8 6 6 0 0111 1 3.5 3.5 0 011 7z"/><path d="M8 16l-1 4M12 16l-1 4M16 16l-1 4"/>',
  ],
  sack: ['Bag', '<path d="M7 7c-4 5-3 14 0 14h10c3 0 4-9 0-14zM8 3h8l-1 4H9z"/>'],
};
const stepIco = (k) =>
    `<span class="stp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${STEP[k][1]}</svg>${STEP[k][0]}</span>`,
  chips = (L, W, go = '/world/') =>
    `<p class="chs">${L.map((i) => `<button class="jchip ${been(i) ? 'on' : ''}" data-go="${go}${i}">${esc(W.c[i].n)}</button>`).join('')}</p>`;
const ROAST = [
  ['Green', '#8f9a72', 'to 150 °C', 'It smells of hay. The bean is drying out.'],
  ['Yellow', '#c9a35a', '150 to 170 °C', 'Toast and popcorn. Browning begins.'],
  [
    'Light',
    '#8a5227',
    '196 to 205 °C',
    'First crack: steam splits the bean with a pop. Fruit and flowers are clearest here.',
  ],
  ['Medium', '#5b3018', '210 to 220 °C', 'Sugars turn to caramel. Acidity and sweetness meet.'],
  [
    'Dark',
    '#2a1208',
    'from 225 °C',
    'Second crack: a softer crackle, and oil on the surface. Roast covers the origin.',
  ],
];

const met = (v, W) => v.iso.some(been) || (v.frm && W.order.some((i) => W.c[i].n === v.frm && been(i))),
  HOME = {
    jebena: 'ET',
    cezve: 'TR',
    dallah: 'SA',
    phin: 'VN',
    moka: 'IT',
    espresso: 'IT',
    sock: 'CR',
    pull: 'MY',
    kaapi: 'IN',
    flip: 'IT',
    pour: 'JP',
    press: 'FR',
    pot: 'FI',
    touba: 'SN',
  };
const FMON = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  CONT = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];
let FE = null;
const PAGES = {
  postcards(H, it) {
    // the cards of Postcard mystery that found their way home
    const W = H.W,
      C = store.cards || {},
      L = Object.keys(C)
        .filter((i) => W.c[i])
        .sort((a, b) => C[b].t - C[a].t),
      at = C[it] ? it : L[0],
      play = '<p class="ctr"><button class="btn go sm" data-do="mystery">Play Postcard mystery</button></p>';
    return [
      `<h2>Postcards</h2><p class="sb">${L.length} of ${W.order.length} found their way home</p>${L.length ? `<div class="pcg">${L.map((i) => `<button data-j="postcards/${i}" aria-pressed="${i === at}" aria-label="${esc(W.c[i].n)}">${front(i, { name: H.name(i) })}<small>${C[i].p} points</small></button>`).join('')}</div>` : `<div class="pcg none">${Array.from({ length: 6 }, () => '<span></span>').join('')}</div>`}`,
      at
        ? `<h2>${esc(W.c[at].n)}</h2><p class="sb">Found on ${new Date(C[at].t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}, ${C[at].p} of 100 points</p><div class="pcbig">${front(at, { name: H.name(at) })}</div><dl class="vf psg">${[
            ['land', 'Landmark'],
            ['ani', 'Animal'],
            ['flo', 'Plant'],
            ['bor', 'Border'],
          ]
            .filter(([k]) => Signs.title(at, k))
            .map(
              ([k, t]) =>
                `<div>${k === 'bor' ? Signs.swatch(at, 90, 60) : Signs.picture(at, k, '', 1)}<dt>${t}</dt><dd>${esc(Signs.title(at, k))}</dd></div>`,
            )
            .join(
              '',
            )}</dl><p class="ctr"><button class="btn go sm" data-do="mystery">Play again</button><button class="btn sm" data-go="/${at}">Visit ${esc(H.name(at))}</button></p>`
        : `<h2>Where was it posted?</h2><p class="sb">Five cards a round</p><p class="jsay">A card arrives without a country on it. It shows a landmark and a woven border. Find the place on the map, and the card is pasted in here.</p>${play}`,
    ];
  },
  flags(H, it) {
    // the flag of every country, in full colour once it was visited
    const W = H.W,
      at = W.c[it]
        ? it
        : CONT.includes(it)
          ? W.order
              .filter((i) => W.c[i].r === it)
              .sort((a, b) => been(b) - been(a) || W.c[a].n.localeCompare(W.c[b].n))[0]
          : store.at,
      r = CONT.includes(it) ? it : W.c[at].r,
      L = W.order.filter((i) => W.c[i].r === r).sort((a, b) => W.c[a].n.localeCompare(W.c[b].n));
    return [
      `<h2>Flags</h2><p class="sb">${W.order.filter(been).length} of ${W.order.length} countries visited</p><div class="regs sks">${CONT.map(
        (q) => {
          const Q = W.order.filter((i) => W.c[i].r === q);
          return `<button data-j="flags/${q}" aria-pressed="${q === r}"><b>${q}</b>${Q.filter(been).length} of ${Q.length}</button>`;
        },
      ).join(
        '',
      )}</div><div class="flg">${L.map((i) => `<button data-j="flags/${i}" class="${been(i) ? 'on' : ''}" aria-pressed="${i === at}">${Signs.flag(i)}<b>${esc(W.c[i].n)}</b></button>`).join('')}</div>`,
      `<h2>${esc(W.c[at].n)}</h2><p class="sb">${been(at) ? 'You have been here' : 'Still to visit'}</p><div class="flp"><i></i>${Signs.cloth(at, 18)}</div><div id="flm" data-i="${at}"><p class="jsay">&nbsp;</p></div><p class="ctr"><button class="btn sm" data-flag="${at}">Arms and earlier flags</button><button class="btn ${been(at) ? '' : 'go'} sm" data-go="/${been(at) ? '' : 'world/'}${at}">${been(at) ? 'Go back there' : 'Find it on the map'}</button></p>`,
    ];
  },
  festivals(H, it) {
    // a year of coffee festivals
    const W = H.W,
      [a, i, k] = String(it || '').split('-'),
      m = clamp(+a || new Date().getMonth() + 1, 1, 12),
      M = FE.m,
      L = M[m - 1].slice().sort((x, y) => been(y[0]) - been(x[0]) || W.c[x[0]].n.localeCompare(W.c[y[0]].n)),
      at = L.find((f) => f[0] === i && f[1] === +k) || L[0],
      top = Math.max(...M.map((x) => x.length)),
      n = M.reduce((s, x) => s + x.length, 0);
    return [
      `<h2>A year of festivals</h2><p class="sb">${n} coffee festivals and contests, by month</p><div class="fmn">${M.map((x, j) => `<button data-j="festivals/${j + 1}" aria-pressed="${j + 1 === m}"><b>${FMON[j]}</b><span class="fmb" aria-hidden="true">${Array.from({ length: Math.max(1, Math.round((x.length / top) * 12)) }, () => '<i></i>').join('')}</span><small>${x.length}</small></button>`).join('')}</div><p class="note">${FE.none} more have no fixed month. Dates move from year to year, so check before you travel.</p>`,
      `<h2>${FMON[m - 1]}</h2>${at ? `<div class="fst" id="fst" data-i="${at[0]}" data-n="${at[1]}"><span class="scn" data-scene="f:${at[1]}" aria-hidden="true"></span><div><h3>${esc(at[2])}</h3><p class="fsw">${Signs.flag(at[0])}${esc([at[3], H.name(at[0])].filter((v, q, A) => v && A.indexOf(v) === q).join(', '))}</p><div id="fsd"></div></div></div>` : ''}<ul class="fsl">${L.map((f) => `<li><button data-j="festivals/${m}-${f[0]}-${f[1]}" aria-pressed="${f === at}">${Signs.flag(f[0])}<span><b>${esc(f[2])}</b><small>${esc([f[3], H.name(f[0])].filter((v, q, A) => v && A.indexOf(v) === q).join(', '))}</small></span></button></li>`).join('')}</ul>`,
    ];
  },
  sketches(H, it) {
    // one page per country, filled in as its animal is spotted
    const W = H.W,
      A = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'],
      S = store.sketch || {},
      last = Object.keys(S).sort((a, b) => S[b] - S[a]),
      i0 = W.c[it] && Wild.has(it) ? it : '',
      r = i0 ? W.c[i0].r : A.includes(it) ? it : W.c[last[0] || store.at]?.r || 'Africa',
      all = W.order.filter(Wild.has),
      L = all.filter((i) => W.c[i].r === r).sort((a, b) => !!S[b] - !!S[a] || W.c[a].n.localeCompare(W.c[b].n)),
      at = i0 || last.find((i) => W.c[i].r === r) || (L.includes(store.at) ? store.at : L[0]);
    return [
      `<h2>Field sketchbook</h2><p class="sb">${last.length} of ${all.length} animals spotted</p><div class="regs sks">${A.map(
        (q) => {
          const Q = all.filter((i) => W.c[i].r === q);
          return `<button data-j="sketches/${q}" aria-pressed="${q === r}"><b>${q}</b>${Q.filter((i) => S[i]).length} of ${Q.length}</button>`;
        },
      ).join(
        '',
      )}</div><div class="skg">${L.map((i) => `<button class="skc ${S[i] ? 'on' : ''}" data-j="sketches/${i}" aria-pressed="${i === at}">${S[i] ? painted(i, 'ani') || Signs.picture(i, 'ani', '', 1) : '<span class="q" aria-hidden="true">?</span>'}<b>${esc(S[i] ? Signs.title(i, 'ani') : W.c[i].n)}</b>${S[i] ? `<small>${esc(W.c[i].n)}</small>` : ''}</button>`).join('')}</div>`,
      `<h2>${esc(W.c[at].n)}</h2><p class="sb">${S[at] ? 'Spotted and inked' : 'An empty page, for now'}</p>${Wild.leaf(at)}<p class="ctr"><button class="btn ${S[at] ? '' : 'go'} sm" data-go="/${been(at) ? '' : 'world/'}${at}">${S[at] ? `Back to ${esc(H.name(at))}` : been(at) ? 'Go and look for it' : `Find ${esc(H.name(at))} on the map`}</button></p>${last.length ? '' : '<p class="jsay">An animal lives on every map, at the farms and in the history books. It is only a pencil sketch until you spot it. Then it is inked here.</p>'}`,
    ];
  },
  map(H, it) {
    const W = H.W,
      G = groups(W),
      g = G[clamp(+it || 0, 0, 3)];
    return [
      `<h2>The bean belt discoveries</h2>${mapBox(W, 1)}<p class="jlg"><i style="background:#a9743a"></i>You have been here<i style="background:#d3b27a"></i>Grows coffee<i style="background:#ddcda8"></i>No coffee farms</p>${hd('Pick a region to read its list')}<div class="regs">${G.map((q) => `<button data-j="map/${G.indexOf(q)}" aria-pressed="${q === g}"><b>${q.n}</b>${q.L.filter(been).length} of ${q.L.length} origins</button>`).join('')}</div>`,
      `<h2>${g.n}</h2><p class="sb">${g.L.filter(been).length} of ${g.L.length} origins visited</p><ul class="olist">${g.L.map(
        (i) => ({ i, p: been(i) ? progress(i, W.c[i]).k : -1 }),
      )
        .sort((a, b) => b.p - a.p || (W.c[b.i].tn || 0) - (W.c[a.i].tn || 0))
        .map(
          ({ i, p }) =>
            `<li><button data-go="/world/${i}"><span>${esc(W.c[i].n)}</span><i class="pb"><b style="width:${Math.max(0, p * 100)}%"></b></i><em>${p < 0 ? 'Unvisited' : pc(p)}</em></button></li>`,
        )
        .join('')}</ul>`,
    ];
  },
  varieties(H, it) {
    const W = H.W,
      v = J.v.find((x) => x.k === it) || J.v[0],
      f = v.iso.filter(been),
      best = v.iso
        .map((i) => [i, store.cuppings[i]])
        .filter((e) => e[1])
        .sort((a, b) => b[1].p - a[1].p)[0],
      n = v.iso.length,
      st = n > 60 ? 1 : n > 30 ? 2 : n > 15 ? 3 : n > 8 ? 4 : 5,
      rar = ['', 'Grown almost everywhere', 'Common', 'Uncommon', 'Rare', 'Very rare'][st],
      fam = v.notes[0] ? NOTES[v.notes[0]][1] : 4;
    return [
      `<h2>The bean belt discoveries</h2>${mapBox(W)}${hd('Coffee species and varieties')}<div class="vgrid">${J.v.map((x) => `<button class="vc ${met(x, W) ? 'on' : ''}" data-j="varieties/${x.k}" aria-pressed="${x === v}">${th('v:' + x.k)}<b>${esc(x.n)}</b><small>${x.sp === 'arabica' && x.k !== 'stenophylla' ? 'Coffea arabica' : x.k === 'robusta' ? 'Coffea canephora' : x.k === 'stenophylla' ? 'C. stenophylla' : 'Coffea liberica'}</small></button>`).join('')}</div>`,
      `<h2>${esc(v.n)}</h2><p class="sb">${esc(v.how)}${v.frm ? `, ${esc(v.frm)}` : ''}${v.yr ? ` (${esc(v.yr)})` : ''}</p><figure class="plt">${th('pl:' + v.k, 'bigp')}</figure><p class="jsay">${esc(v.say)}</p><dl class="vf"><div>${BR.star}<dt>Rarity</dt><dd>${rar} <span class="strs" role="img" aria-label="${st} of 5">${'★'.repeat(st)}<s>${'★'.repeat(5 - st)}</s></span></dd></div>${v.alt ? `<div>${BR.layers}<dt>Best altitude</dt><dd>${v.alt[0]} (${v.alt[1]})</dd></div>` : ''}${v.notes.length ? `<div>${BR.tear}<dt>In the cup where it grows</dt><dd>${v.notes.map((k) => NOTES[k][0]).join(', ')}</dd></div>` : ''}${v.par ? `<div>${BR.beans}<dt>Parents</dt><dd>${esc(v.par)}</dd></div>` : ''}${v.tip ? `<div>${BR.climate}<dt>Young leaves, beans</dt><dd>${v.tip}, ${v.size.toLowerCase()} size</dd></div>` : v.size ? `<div>${BR.beans}<dt>Beans</dt><dd>${v.size}</dd></div>` : ''}</dl><div class="ft"><div>${compass}<span>Recorded in<b>${n} countries</b>${f.length ? `You met it in ${esc(H.name(f.at(-1)))}` : 'You have not met it yet'}</span></div><div>${BR.medal}<span>Your best cup from these lands<b>${best ? `${best[1].p} points` : 'None yet'}</b></span></div><div>${BR.star}<span>Atlas badge<b>${f.length ? BADGE[fam] : 'Locked'}</b></span></div></div>${chips(v.top, W)}${v.src ? `<p class="cr">${H.src(v.src, 'Plant facts')}</p>` : ''}`,
    ];
  },
  processing(H, it) {
    const W = H.W,
      p = J.proc.find((x) => x.k === it) || J.proc[0],
      m = Math.max(...J.proc.map((x) => x.n));
    return [
      `<h2>From cherry to green bean</h2><p class="sb">Six ways to take the fruit off</p><div class="prl">${J.proc.map((x) => `<button data-j="processing/${x.k}" aria-pressed="${x === p}"><b>${PR[x.k]}</b><span>${x.steps.map(stepIco).join('')}</span></button>`).join('')}</div>`,
      `<h2>${PR[p.k]}</h2><p class="sb">${esc(p.cup)}</p><div class="bigsteps">${p.steps.map(stepIco).join('<i></i>')}</div><p class="jsay">${esc(p.say)}</p>${hd('How often each one is recorded')}<ol class="jbars">${J.proc.map((x) => `<li><button data-j="processing/${x.k}"><span>${PR[x.k]}</span><i><b class="${x === p ? 'been' : ''}" style="width:${Math.max(0.6, (x.n / m) * 100)}%"></b></i><em>${x.n}</em></button></li>`).join('')}</ol><p class="note">Growing regions in this atlas that use each method. Many use more than one.</p>${hd('Seen most in')}${chips(p.iso, W)}${p.src ? `<p class="cr">${H.src(p.src)}</p>` : ''}`,
    ];
  },
  trade(H) {
    const W = H.W,
      T = J.trade,
      L = store.lots.filter((l) => l.sold),
      t = (v) => (v >= 1e6 ? (v / 1e6).toFixed(2) + ' million t' : fmt(Math.round(v / 1000)) + ' thousand t');
    return [
      `<h2>Who grows it</h2><p class="sb">Harvest of ${T.grow[0][2]}, in tonnes</p>${bars(T.grow, W, t)}<p class="jlg"><i style="background:#7d3a18"></i>You have been here<i style="background:#c09a62"></i>Not yet</p>${hd('Your own sales')}${
        L.length
          ? `<ul class="sales">${L.slice(0, 5)
              .map(
                (l) =>
                  `<li><b>${esc(l.id)}</b><span>${esc(l.rn)}</span><em>${l.sold} points</em><strong>$${fmt(l.pay)}</strong></li>`,
              )
              .join('')}</ul>`
          : '<p class="note">Certify a lot in the cupping lab and its sale is written here.</p>'
      }`,
      `<h2>Who buys it</h2><p class="sb">Imports of coffee in ${T.imp[0][2]}, in tonnes</p>${bars(T.imp, W, t)}<p class="cr">${H.src(T.src)}</p>${hd('Prices in this game')}<p class="jsay">A lot below 80 points sells for $3 per 100 g. At 80 points the price is $6, and it climbs by $1.60 with every further point. These are the game’s own prices, not market prices.</p>`,
    ];
  },
  achievements(H) {
    const W = H.W,
      r = rank(),
      S = Object.keys(store.stamps),
      B = Object.values(store.brews),
      c = (n, k, m, i) =>
        `<li class="${k >= m ? 'on' : ''}"><i>${BR[i]}</i><b>${n}</b><span class="pb"><b style="width:${clamp(k / m) * 100}%"></b></span><em>${Math.min(k, m)} of ${m}</em></li>`;
    return [
      `<h2>${esc(r.name)}</h2><p class="sb">Explorer level ${level()} of ${RANKS.length}. ${r.next ? `${r.left} points to ${esc(r.next)}` : 'There is no higher rank'}</p><i class="pb pbw"><b style="width:${r.k * 100}%"></b></i>${hd('Badges')}<ul class="badges">${c('First harvest', store.lotNo, 1, 'beans')}${c('Ten lots gathered', store.lotNo, 10, 'beans')}${c('Five origins cupped', Object.keys(store.cuppings).length, 5, 'medal')}${c('All fifteen flavours', store.senses.length, 15, 'tear')}${c('Ten cups brewed', store.cups || 0, 10, 'pot')}${c('Five passport stamps', S.length, 5, 'journal')}${c('Twenty countries', store.visited.length, 20, 'star')}${c('A full crew', store.team.length, 5, 'star')}</ul>`,
      `<h2>Passport</h2><p class="sb">${S.length} of ${W.order.length} stamps, ${fmt(Math.round(store.km))} km flown</p><div class="stamps" id="stp">${S.length ? '' : '<p class="note">Earn three of the five seals in any country and its stamp is pressed here.</p>'}</div>${hd('Records')}<dl class="recs"><div><dt>Cups brewed</dt><dd>${store.cups || 0}</dd></div><div><dt>Best brew</dt><dd>${B.length ? Math.max(...B) + ' of 100' : 'None yet'}</dd></div><div><dt>Tools handled</dt><dd>${Object.keys(store.tools).length}</dd></div><div><dt>Kinds of coffee met</dt><dd>${Object.keys(store.beans).length}</dd></div><div><dt>Best Blind Cup</dt><dd>${store.blind || 'None yet'}</dd></div><div><dt>Voyages finished</dt><dd>${Object.keys(store.voyages).length}</dd></div></dl><p class="ctr"><button class="btn sm" data-do="bag">Open your collection</button></p>`,
    ];
  },
  flavours(H) {
    const W = H.W,
      C = Object.entries(store.cuppings).sort((a, b) => b[1].t - a[1].t);
    return [
      `<h2>The flavour atlas</h2><p class="sb">${store.senses.length} of 15 flavours named at the table</p><div class="jw">${wheel()}</div>`,
      `<h2>Cupping records</h2><p class="sb">${C.length} of ${W.order.filter((i) => W.c[i].g !== 'no').length} origins</p>${C.length ? `<ul class="crec">${C.map(([i, c]) => `<li><button data-go="/world/${i}"><b>${esc(W.c[i].n)}</b><span>${esc(c.rn)}, ${esc(PR[c.proc] || c.proc).toLowerCase()}</span><em>${c.p.toFixed(1)}<small>points</small></em><i>${c.n.map((k) => `<svg viewBox="-15 -15 30 30" role="img" aria-label="${NOTES[k][0]}">${NOTES[k][4]}</svg>`).join('')}</i></button></li>`).join('')}</ul>` : `<p class="jsay">Nothing is logged yet. Gather a lot on a farm, or try the sample already on the table.</p>`}<p class="ctr"><button class="btn go sm" data-go="/lab">Go to the cupping lab</button></p>${hd('What growers report')}<ol class="jbars">${J.fl
        .slice(0, C.length > 4 ? 5 : 10)
        .map(
          ([k, n]) =>
            `<li><button data-j="flavours"><span>${NOTES[k][0]}</span><i><b class="${store.senses.includes(k) ? 'been' : ''}" style="width:${(n / J.fl[0][1]) * 100}%"></b></i><em>${n} regions</em></button></li>`,
        )
        .join(
          '',
        )}</ol><p class="note">Out of ${J.ncup} growing regions with tasting notes in this atlas. Dark bars are flavours you have named.</p>`,
    ];
  },
  culture(H, it) {
    const W = H.W,
      K = Object.keys(RITUAL)
        .map((k) => [k, W.order.filter((i) => W.c[i].rit === k)])
        .filter((e) => e[1].length)
        .sort((a, b) => b[1].length - a[1].length),
      [k, L] = K.find((e) => e[0] === it) || K.find((e) => e[0] === 'jebena'),
      s = L.filter((i) => seals(i).includes('brew')),
      ex = L.includes(HOME[k]) && W.c[HOME[k]].lead ? HOME[k] : L.find((i) => W.c[i].lead);
    return [
      `<h2>Ways of brewing</h2><p class="sb">How each country makes its everyday cup</p><div class="cgrid">${K.map(([q, Q]) => `<button class="vc on" data-j="culture/${q}" aria-pressed="${q === k}">${th('t:' + kit(q))}<b>${esc(RITUAL[q][0])}</b><small>${Q.length} ${Q.length === 1 ? 'country' : 'countries'}</small></button>`).join('')}</div>`,
      `<h2>${esc(RITUAL[k][0])}</h2><p class="sb">${esc(RITUAL[k][2])}</p><figure class="plt tl">${th('t:' + kit(k))}</figure>${ex ? `<p class="jsay">${W.c[ex].lead.includes(W.c[ex].n) ? '' : `<b>${esc(W.c[ex].n)}.</b> `}${esc(W.c[ex].lead)}</p>` : ''}${hd(`Brewed by hand in ${s.length} of ${L.length}`)}${chips(L.slice(0, 24), W, '/').replace(/data-go="\/(\w\w)"/g, 'data-go="/$1/brew"')}${L.length > 24 ? `<p class="note">and ${L.length - 24} more</p>` : ''}`,
    ];
  },
  roast(H, it) {
    const i = clamp(+it || 2, 0, 4),
      r = ROAST[i],
      P = [
        [0, 200],
        [0.6, 96],
        [1.6, 118],
        [3, 143],
        [4.6, 164],
        [6.2, 179],
        [7.8, 190],
        [9.2, 200],
        [10.6, 210],
        [12, 220],
        [13.4, 229],
      ],
      X = (t) => 46 + (t / 14) * 430,
      Y = (v) => 222 - ((v - 80) / 160) * 200,
      mk = [2.4, 4.9, 8.9, 11.3, 13.1][i],
      val = (t) => {
        const j = P.findIndex((p) => p[0] >= t),
          a = P[Math.max(0, j - 1)],
          b = P[j];
        return lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0] || 1));
      };
    return [
      `<h2>Roast profiles</h2><p class="sb">Five stops on the way from green to black</p><div class="rst">${ROAST.map((q, j) => `<button data-j="roast/${j}" aria-pressed="${j === i}"><svg viewBox="0 0 60 44" aria-hidden="true">${heap(30, 36, 27, 27, q[1], 1.6, 26)}</svg><b>${q[0]}</b><small>${q[2]}</small></button>`).join('')}</div><p class="jsay">In the cupping lab you can roast the same lot light, medium or dark and watch the scores move.</p><figure class="plt tl">${th('t:drum')}</figure><p class="ctr"><button class="btn go sm" data-go="/lab">Roast in the lab</button></p>`,
      `<h2>${r[0]}</h2><p class="sb">${r[2]}</p><p class="jsay">${r[3]}</p><svg class="curve" viewBox="0 0 500 262" role="img" aria-label="Bean temperature over time in a typical drum roast"><g stroke="#8a6a4844">${[100, 140, 180, 220].map((v) => `<path d="M46 ${Y(v)}H480"/>`).join('')}</g><g class="ax">${[100, 140, 180, 220].map((v) => `<text x="38" y="${Y(v) + 5}" text-anchor="end">${v}°</text>`).join('')}${[0, 4, 8, 12].map((t) => `<text x="${X(t)}" y="244" text-anchor="middle">${t}</text>`).join('')}<text x="263" y="260" text-anchor="middle">minutes in the drum</text></g><path d="M46 ${Y(196)}H480" stroke="#7d3a18" stroke-dasharray="5 5"/><text class="mk" x="50" y="${Y(196) - 7}">First crack</text><path d="M46 ${Y(225)}H480" stroke="#7d3a18" stroke-dasharray="5 5"/><text class="mk" x="50" y="${Y(225) - 7}">Second crack</text><path d="M${P.slice(
        1,
      )
        .map(([t, v]) => `${X(t).toFixed(1)} ${Y(v).toFixed(1)}`)
        .join(
          'L',
        )}" fill="none" stroke="#4a2c18" stroke-width="3" stroke-linejoin="round"/><circle cx="${X(mk)}" cy="${Y(val(mk))}" r="9" fill="${r[1]}" stroke="#f3e6c6" stroke-width="3"/><circle cx="${X(mk)}" cy="${Y(val(mk))}" r="10.5" fill="none" stroke="#2a170b" stroke-width="1.5"/></svg><p class="note">The curve shows the usual shape of a drum roast. Real roasts differ by machine and batch.</p><p class="cr">${H.src(J.roastSrc, 'Crack temperatures')}</p>`,
    ];
  },
};
export async function openBook(H, ch, it) {
  await Promise.all([
    data(),
    ['sketches', 'postcards', 'flags', 'festivals'].includes(ch) && Signs.load(),
    ch === 'festivals' &&
      !FE &&
      fetch('data/festivals.json')
        .then((r) => r.json())
        .then((x) => {
          FE = x;
        }),
  ]);
  if (!PAGES[ch]) ch = 'varieties';
  const tab = (k) => `<button data-j="${k}" aria-current="${k === ch}">${CH[k]}</button>`,
    had = $('.book');
  const body = () => {
    const [l, r] = PAGES[ch](H, it);
    return `<article class="pg pgl"><div class="leafin" tabindex="0">${l}</div></article><article class="pg pgr"><div class="leafin" tabindex="0">${r}</div></article>`;
  };
  if (!had)
    H.show(
      'journal',
      `${H.bar('', 'The atlas journal')}<div class="desk"><section class="book fade" aria-label="Atlas journal"><nav class="tbs top" aria-label="Chapters">${TOP.map(tab).join('')}<span class="lowin">${LOW.map(tab).join('')}</span></nav><div class="pages">${body()}</div><nav class="tbs lowt" aria-label="More chapters">${LOW.map(tab).join('')}</nav><button class="x" data-go="/world" aria-label="Close the journal">${H.ico('x')}</button></section></div>`,
    );
  else {
    const keep = $('.pg.pgl .leafin').scrollTop,
      same = had.dataset.ch === ch;
    $('.pages').innerHTML = body();
    $$('.tbs button', had).forEach((b) => b.setAttribute('aria-current', b.dataset.j === ch));
    if (same) {
      $('.pg.pgl .leafin').scrollTop = keep;
      if (innerWidth <= 860) $('.pg.pgr').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
    } else if (innerWidth <= 860) {
      if (it) $('.pg.pgr').scrollIntoView({ block: 'start' });
      else $('.desk').scrollTop = 0;
    }
    // a new chapter begins at its top, or at the page that was asked for
    if (!calm)
      $(same ? '.pg.pgr' : '.pages').animate(
        [
          { opacity: 0.15, transform: 'translateX(8px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 260, easing: 'ease-out' },
      );
    sfx.page ? sfx.page() : sfx.tap();
  }
  const B = $('.book');
  B.dataset.ch = ch;
  if (innerWidth <= 860) {
    const n = $('.tbs.top', B),
      b = $('[aria-current=true]', n);
    if (b)
      n.scrollLeft +=
        b.getBoundingClientRect().left - n.getBoundingClientRect().left - (n.clientWidth - b.offsetWidth) / 2;
  }
  const c = $('.jmap canvas', B);
  if (c) drawMap(c, H.ids(), H.W);
  if (ch === 'flavours')
    ($$('.nt', B).forEach((g) => {
      g.classList.toggle('on', store.senses.includes(g.dataset.n));
      g.removeAttribute('role');
      g.removeAttribute('tabindex');
    }),
      ($('#wm').textContent = store.senses.length),
      ($('#ws').textContent = 'named'));
  if (ch === 'achievements') {
    const s = $('#stp');
    for (const i of Object.keys(store.stamps)
      .sort((a, b) => store.stamps[b] - store.stamps[a])
      .slice(0, 12)) {
      const h = await H.stampSvg(i);
      if (!s.isConnected) return;
      s.insertAdjacentHTML('beforeend', `<button data-go="/${i}" style="--r:${(hash(i) % 15) - 7}deg">${h}</button>`);
    }
  }
  B.onclick = (e) => {
    const f = e.target.closest('[data-flag]');
    if (f) return H.get(f.dataset.flag).then((d) => openSign(d, 'flag'));
    const b = e.target.closest('[data-j]');
    if (b) H.go('/journal/' + b.dataset.j);
  };
  if (ch === 'flags') {
    const e = $('#flm', B),
      i = e.dataset.i,
      d = await H.get(i).catch(() => null),
      t = d && Rich.text(d.r?.nation?.emblem);
    const A = await Signs.flags(),
      q = $('[data-flag]', B);
    if (q && e.isConnected && !A.arms[i]) q.textContent = A.then[i]?.length ? 'Earlier flags' : 'More about this flag';
    if (e.isConnected)
      e.innerHTML = `<p class="jsay">${esc(t || 'The meaning of its colours was not recorded.')}</p>${
        t
          ? `<p class="cr">${Rich.from(d, d.r.nation.emblem)
              .slice(0, 2)
              .map((u) => H.src(u))
              .join(' ')}</p>`
          : ''
      }`;
  }
  if (ch === 'festivals') {
    const e = $('#fst', B);
    if (e) {
      const d = await H.get(e.dataset.i).catch(() => null),
        f = d?.fests?.[+e.dataset.n];
      if (f && e.isConnected) {
        const r = d.r?.fests?.[f.n],
          s = r ? Rich.from(d, r)[0] : f.src;
        $('#fsd', e).innerHTML =
          `<p>${esc(r ? Rich.text(r) : f.d || '')}</p><p class="note">${esc(f.when || '')}</p>${s ? `<p class="cr">${H.src(s)}</p>` : ''}<button class="btn sm" data-go="/${d.iso}/customs">Customs of ${esc(H.name(d.iso))}</button>`;
        play(d, e);
      }
    }
  }
}

// ---- the crew
const NAMES = {
  picker: 'Counts ripe cherries by feel',
  agronomist: 'Reads leaves, soil and sugar',
  miller: 'Guards the drying beds at night',
  cupper: 'Has slurped forty thousand spoons',
  trader: 'Knows every port by its smell',
};
export function crew(H) {
  const G = store.visited.filter((i) => store.guides?.[i] || store.lots.some((l) => l.iso === i));
  H.show(
    'team',
    `${H.bar('', 'The expedition team')}<div class="labs"><section class="crewb wooden fade"><h1>Expedition team</h1><button class="x" data-go="/world" aria-label="Back to the map">${H.ico('x')}</button><p class="jlead">Certify lots to earn funds, then bring people along. You have <b>$${fmt(store.funds)}</b>.</p><div class="crew">${Object.entries(
      TEAM,
    )
      .map(
        ([k, [n, c, t]]) =>
          `<article class="sheet ${has(k) ? 'on' : ''}">${face(k)}<h2>${n}</h2><small>${NAMES[k]}</small><p>${t}</p>${has(k) ? `<span class="hired">${BR.medal}In the crew</span>` : `<button class="btn ${store.funds >= c ? 'go' : ''} sm" data-hire="${k}" ${store.funds >= c ? '' : 'disabled'}>Hire for $${c}</button>${store.funds < c ? `<span class="short">$${c - store.funds} to go</span>` : ''}`}</article>`,
      )
      .join(
        '',
      )}</div>${G.length ? `<h2 class="gh">Farm guides you have worked with</h2><p class="gs">${G.map((i) => `<button class="btn sm brass" data-go="/world/${i}">${esc(H.name(i))}</button>`).join('')}</p>` : ''}<p class="note">The crew are characters made up for this game.</p></section></div>`,
  );
  $('.crewb').onclick = (e) => {
    const b = e.target.closest('[data-hire]');
    if (b && hire(b.dataset.hire)) {
      sfx.good();
      crew(H);
      H.toast(`${TEAM[b.dataset.hire][0]} joins the crew.`);
    }
  };
}
// ---- trade routes
export async function routes(H, VOY, brewed) {
  await Signs.load();
  const W = H.W;
  H.show(
    'routes',
    `${H.bar('', 'Trade routes')}<div class="labs"><section class="crewb wooden fade"><h1>Trade routes</h1><button class="x" data-go="/world" aria-label="Back to the map">${H.ico('x')}</button><p class="jlead">Follow the paths coffee took. Brew the local cup at every stop to finish a voyage. Each one is worth 100 points.</p><button class="pmb" data-do="mystery"><span class="pmf">${front('FR')}</span><span class="pmf b">${front('ET')}</span><span><b>Postcard mystery</b><small>Five cards came without a country on them. Fly to the place each one shows.${store.postBest ? ` Your best is ${store.postBest} of 500.` : ''}</small></span><em class="btn go sm">Play</em></button><div class="quick"><button class="btn" data-do="follow">${BR.beans}Watch coffee travel the world</button><button class="btn" data-do="blind2">${BR.medal}Play Blind Cup</button><button class="btn" data-do="roll">${BR.star}Surprise me</button></div><div class="voyg">${VOY.map(
      ([n, t, s], v) => {
        const k = s.filter(brewed).length,
          P = s.map((i) => [W.c[i].lon, W.c[i].lat]),
          X = P.map((p) => p[0]),
          Y = P.map((p) => p[1]),
          cx = (Math.min(...X) + Math.max(...X)) / 2,
          cy = (Math.min(...Y) + Math.max(...Y)) / 2,
          sp = Math.max(24, (Math.max(...X) - Math.min(...X)) * 1.35, (Math.max(...Y) - Math.min(...Y)) * 2.9);
        return `<article class="sheet"><canvas data-v="${v}" data-b="${[cx, cy, sp].map((q) => q.toFixed(1))}" aria-hidden="true"></canvas><h2>${esc(n)}</h2><p>${esc(t)}</p><i class="pb"><b style="width:${(k / s.length) * 100}%"></b></i><div class="vstops">${s.map((i) => `<button class="${brewed(i) ? 'on' : ''}" data-go="/${i}/brew">${Signs.picture(i, 'land', '', 1)}<b>${esc(W.c[i].n)}</b></button>`).join('')}</div>${store.voyages[n] ? `<span class="hired">${BR.medal}Finished</span>` : ''}</article>`;
      },
    ).join('')}</div></section></div>`,
  );
  const ids = H.ids();
  $$('.voyg canvas').forEach((c) => {
    const [cx, cy, sp] = c.dataset.b.split(',').map(Number),
      w = (c.width = 460),
      h = (c.height = 170),
      k = sp / w,
      x = c.getContext('2d'),
      I = x.createImageData(w, h),
      d = I.data,
      S = VOY[+c.dataset.v][2],
      f = (q, y) =>
        ids.d[
          clamp(Math.floor(((90 - (cy - (y - h / 2) * k)) / 180) * ids.h), 0, ids.h - 1) * ids.w +
            (((Math.floor(((cx + (q - w / 2) * k + 180) / 360) * ids.w) % ids.w) + ids.w) % ids.w)
        ];
    for (let y = 0, j = 0; y < h; y++)
      for (let q = 0; q < w; q++, j += 4) {
        const a = f(q, y),
          e = a !== f(q + 1, y) || a !== f(q, y + 1);
        if (!a && !e) continue;
        const t = a && S.includes(W.order[a - 1]) ? [190, 138, 74] : [217, 197, 154],
          m = e ? 0.6 : 0;
        d[j] = lerp(t[0], 74, m);
        d[j + 1] = lerp(t[1], 46, m);
        d[j + 2] = lerp(t[2], 24, m);
        d[j + 3] = a ? 255 : 150;
      }
    x.putImageData(I, 0, 0);
    const Q = S.map((i) => [(W.c[i].lon - cx) / k + w / 2, h / 2 - (W.c[i].lat - cy) / k]);
    x.strokeStyle = '#7d2a14';
    x.lineWidth = 2.6;
    x.setLineDash([8, 6]);
    x.beginPath();
    Q.forEach(([a, b], i) => {
      if (!i) return x.moveTo(a, b);
      const [u, v] = Q[i - 1],
        l = Math.hypot(a - u, b - v);
      x.quadraticCurveTo((a + u) / 2, (b + v) / 2 - l * 0.22, a, b);
    });
    x.stroke();
    x.setLineDash([]);
    Q.forEach(([a, b], i) => {
      x.beginPath();
      x.arc(a, b, 5.5, 0, 7);
      x.fillStyle = brewed(S[i]) ? '#46683b' : '#a63f1c';
      x.fill();
      x.strokeStyle = '#fbf0d4';
      x.lineWidth = 2;
      x.stroke();
    });
  });
}
