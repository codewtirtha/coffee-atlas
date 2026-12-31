// The expedition hub: everything laid around the map. Pins, names on the map, the terroir card and
// the current expedition.
import { $, $$, esc, fmt, calm } from '../engine/core.js';
import { store, rank } from '../engine/store.js';
import { RITUAL, MODES, km } from './globe.js';
import { level, roastStars, gearStars, noteDrops, progress } from '../player/ledger.js';
import { SOILS } from '../farm/plants.js';
import { th } from '../art/card-pictures.js';
import { lens, cupSketch, bookSketch } from '../engine/skin.js';
import * as Signs from '../art/emblems.js';
import { front } from './postcard-mystery.js';
import { has, pic as paint } from '../country/paintings.js';

let H, G, W;
export const setupHub = (h) => {
  H = h;
  G = h.globe;
  W = h.W;
};
const I = (p, w = 24) => `<svg viewBox="0 0 ${w} ${w}" aria-hidden="true">${p}</svg>`;
// icons cut in brass: filled shapes, not line drawings
export const BR = {
  journal: I(
    '<path d="M5 3h13a2 2 0 012 2v14a2 2 0 01-2 2H5z" fill="currentColor"/><path d="M4 3h2v18H4z" fill="currentColor" opacity=".6"/><rect x="8.5" y="6" width="8.5" height="4.5" rx=".6" fill="var(--wood)"/><path d="M8.5 13.5h8.5M8.5 16.5h6" stroke="var(--wood)" stroke-width="1.3"/>',
  ),
  team: I(
    '<g fill="currentColor"><circle cx="12" cy="7" r="3.6"/><path d="M5.5 20c0-5 2.5-8 6.5-8s6.5 3 6.5 8z"/><g opacity=".72"><circle cx="4.6" cy="9.2" r="2.5"/><path d="M.6 18.5c0-4 1.5-6 4-6 .7 0 1.3.2 1.8.5-1.4 1.5-2 3.3-2.2 5.5z"/><circle cx="19.4" cy="9.2" r="2.5"/><path d="M23.4 18.5c0-4-1.5-6-4-6-.7 0-1.3.2-1.8.5 1.4 1.5 2 3.3 2.2 5.5z"/></g></g>',
  ),
  lab: I(
    '<path d="M8 2h7v1.8h-1.2V8l5 9.5A2.4 2.4 0 0116.7 21H6.3a2.4 2.4 0 01-2.1-3.5L9.2 8V3.8H8z" fill="currentColor"/><path d="M7.7 14h7.6l1.8 3.6a.9.9 0 01-.8 1.3H6.7a.9.9 0 01-.8-1.3z" fill="var(--wood)" opacity=".75"/><path d="M20 3c2 2 2.5 3.5 1.5 5-1 1.3-3 .8-3-1 0-1.5 1.5-2 1.5-4z" fill="currentColor"/>',
  ),
  routes: I(
    '<g fill="currentColor"><path d="M5 9.5S1.8 6.3 1.8 4.2a3.2 3.2 0 116.4 0C8.2 6.3 5 9.5 5 9.5z"/><path d="M18 22s-3.2-3.2-3.2-5.3a3.2 3.2 0 116.4 0C21.2 18.8 18 22 18 22z"/></g><path d="M9 6.5h7.5a3.3 3.3 0 010 6.6H8a3.2 3.2 0 000 6.4h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2.2" stroke-linecap="round"/><circle cx="5" cy="4.2" r="1.2" fill="var(--wood)"/><circle cx="18" cy="16.7" r="1.2" fill="var(--wood)"/>',
  ),
  beans: I(
    '<g fill="currentColor"><ellipse cx="8.5" cy="13" rx="5" ry="7" transform="rotate(24 8.5 13)"/><ellipse cx="16.5" cy="9.5" rx="4.3" ry="6.2" transform="rotate(32 16.5 9.5)"/></g><path d="M11.3 7c-3.5 4 1 7-5 12M19.5 4.7c-3 3.6.8 6-4.6 10" stroke="var(--wood)" stroke-width="1.4" fill="none"/>',
  ),
  medal: I(
    '<path d="M12 1.5l2.3 1.7 2.8-.2 1 2.7 2.4 1.5-.6 2.8.6 2.8-2.4 1.5-1 2.7-2.8-.2L12 18.5l-2.3-1.7-2.8.2-1-2.7-2.4-1.5.6-2.8-.6-2.8 2.4-1.5 1-2.7 2.8.2z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 5.7l1.4 2.7 3 .4-2.2 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.2-2.1 3-.4z" fill="currentColor"/>',
  ),
  fire: I(
    '<path d="M12.5 1.5c.8 4-4.8 6.5-5.8 11.5C5.8 17.8 8.5 22 12.3 22c4 0 6.7-3 6.7-7 0-3-1.6-4.7-2.6-6.5-.4 1.5-1 2.3-2 2.8C15 7.5 14.5 4 12.5 1.5z" fill="currentColor"/><path d="M12.5 13c.3 2-2.3 2.8-2.3 5.2a2.4 2.4 0 004.8 0c0-2-1.7-3-2.5-5.2z" fill="var(--wood)"/>',
  ),
  pot: I(
    '<path d="M9.5 2h5l.8 2.5h-6.6zM7.5 5.5h9l-1 6h-7zM8.2 12.5h7.6L18 21.5H6z" fill="currentColor"/><path d="M16.8 6.5h3l.7 7h-2" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  ),
  drop: I(
    '<path d="M9 5c3.5 4.5 6 7.5 6 11a6 6 0 01-12 0C3 12.5 5.5 9.5 9 5z" fill="currentColor"/><path d="M17.5 2c1.8 2.3 3 3.8 3 5.6a3 3 0 01-6 0c0-1.8 1.2-3.3 3-5.6z" fill="currentColor" opacity=".75"/>',
  ),
  soil: I(
    '<g fill="currentColor"><path d="M2.5 21c2-4.5 5-6 9.5-6s7.5 1.5 9.5 6z"/><path d="M12.7 14.5V9c4.5.5 7-1.8 7-5.8-4 0-6.7 1.3-7.2 4.3-.8-2-2.8-3-6-3 0 3.5 2 5 5.2 4.9v5.1z"/></g>',
  ),
  climate: I(
    '<path d="M9.5 3.5a2.5 2.5 0 015 0v9.7a5 5 0 11-5 0z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 8v9" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="17.5" r="2.6" fill="currentColor"/><path d="M3.5 6.5l1.8 1M2.5 11h2M3.5 15.5l1.8-1M20.5 6.5l-1.8 1M21.5 11h-2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  ),
  cup: I(
    '<path d="M3 9.5h13v4.5a5.5 5.5 0 01-5.5 5.5h-2A5.5 5.5 0 013 14z" fill="currentColor"/><path d="M16 11h1.8a2.5 2.5 0 010 5H15.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M6.5 3c-1.3 1.7 1.3 2.5 0 4.3M10 3c-1.3 1.7 1.3 2.5 0 4.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M3 21.5h13" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  ),
  tick: I(
    '<path d="M4 12.5l5 5.5L20 5.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  ),
  todo: I(
    '<rect x="5" y="5" width="14" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7" opacity=".7"/>',
  ),
  roll: I(
    '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 12h17M12 3.5c4.5 4.5 4.5 12.5 0 17M12 3.5c-4.5 4.5-4.5 12.5 0 17" fill="none" stroke="currentColor" stroke-width="1.4"/>',
  ),
  sheet: I(
    '<path d="M3.5 6l5.5-2 6 2 5.5-2v14L15 20l-6-2-5.5 2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="currentColor" stroke-width="1.4"/>',
  ),
  layers: I(
    '<path d="M12 3l9 5-9 5-9-5z" fill="currentColor"/><path d="M4.5 12L12 16.2 19.5 12M4.5 16L12 20.2 19.5 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
  ),
  star: I(
    '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.6L12 17.4l-5.9 3.2 1.2-6.6L2.5 9.4l6.6-.9z" fill="currentColor"/>',
  ),
  tear: I('<path d="M12 2.5c4 5.5 6.5 9 6.5 12.6a6.5 6.5 0 01-13 0C5.5 11.5 8 8 12 2.5z" fill="currentColor"/>'),
};
export const pips = (k, n, max, what) =>
  `<span class="pips5" role="img" aria-label="${what}: ${n} of ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}">${BR[k]}</i>`).join('')}</span>`;
export const emblem = `<svg class="emblem" viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke="var(--brass-l)" stroke-width="1.6"><circle cx="30" cy="30" r="19"/><path d="M30 1l3.5 10h-7zM30 59l3.5-10h-7zM1 30l10-3.5v7zM59 30l-10-3.5v7z" fill="var(--brass)"/><path d="M10 10l7 5-2 2zM50 10l-7 5 2 2zM10 50l7-5-2-2zM50 50l-7-5 2-2z" fill="var(--brass)" stroke-width="1"/><path d="M11 30h38M30 11c10 9 10 29 0 38M30 11c-10 9-10 29 0 38M14 20q16 7 32 0M14 40q16-7 32 0" stroke-width="1" opacity=".8"/></g><ellipse cx="30" cy="30" rx="8.5" ry="12" transform="rotate(28 30 30)" fill="var(--brass)" stroke="var(--wood-d)" stroke-width="1.6"/><path d="M35 19.5c-6 7 1.5 12-6.5 21" stroke="var(--wood-d)" stroke-width="2" fill="none"/></svg>`;

// ---- the figures in the top bar
export const stats = () =>
  `<dl class="led"><div class="lb">${BR.beans}<span><dt>Green coffee</dt><dd data-l="grams">${fmt(Math.round(store.grams))}g</dd></span></div><div class="lv">${BR.medal}<span><dt>Explorer level ${level()} <em>(${rank().name})</em></dt><dd class="fd">Funds: <b data-l="funds">$${fmt(store.funds)}</b></dd></span></div><div class="lq">${BR.fire}<span><dt>Roast quality</dt><dd>${pips('star', roastStars(), 5, 'Roast quality')}</dd></span></div><div class="lq">${BR.pot}<span><dt>Equipment</dt><dd>${pips('star', gearStars(), 5, 'Equipment')}</dd></span></div><div class="lq">${BR.drop}<span><dt>Sensory notes</dt><dd>${pips('tear', noteDrops(), 5, 'Sensory notes')}</dd></span></div></dl>`;

// ---- pins and names
const PLACES = [
  ['North America', 47, -101],
  ['South America', -11, -58],
  ['Africa', 17, 14],
  ['Europe', 51, 22],
  ['Asia', 53, 92],
  ['Southeast Asia', 2.5, 113.5],
  ['Australia', -24.5, 134],
]
  .map((a) => [...a, 'land'])
  .concat(
    [
      ['North Atlantic Ocean', 40, -40],
      ['South Atlantic Ocean', -27, -14],
      ['Indian Ocean', -25, 77],
      ['North Pacific Ocean', 27, -150],
      ['South Pacific Ocean', -8, -128],
      ['Pacific Ocean', 20, 158],
    ].map((a) => [...a, 'sea']),
  );
export const FAMED = {
  CO: 'Washed arabica from three mountain ranges',
  BR: 'The largest harvest in the world',
  GT: 'Volcanic highlands',
  MX: 'Café de olla with cinnamon',
  PE: 'High Andean smallholdings',
  KE: 'Blackcurrant-bright washed lots',
  YE: 'Terraces older than the coffee trade',
  IN: 'Monsooned beans and filter kaapi',
  VN: 'Robusta through a metal phin',
  ID: 'Wet-hulled Sumatra',
  JM: 'Blue Mountain',
  PA: 'Home of the auction Geisha',
  TR: 'Foam raised in a cezve',
  JP: 'Siphons and patient pour-over',
  IT: 'Espresso at the bar',
  SE: 'Fika',
  PG: 'Highland gardens',
  AU: 'The flat white',
};
const pinSvg = (k) =>
  `<svg viewBox="0 0 30 40" aria-hidden="true"><ellipse cx="15" cy="37.5" rx="6.5" ry="2.2" fill="#2a170b" opacity=".28"/><path d="M15 37S3 23.5 3 14.5a12 12 0 0124 0C27 23.5 15 37 15 37z" fill="${{ here: '#4a2c18', stamp: '#8f2f17', seen: '#7a5328', famed: '#6b4a30' }[k]}" stroke="#2a170b" stroke-width="1.5"/><path d="M6 12.5a9.5 9.5 0 015-7" stroke="#fff3d6" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"/><circle cx="15" cy="14.5" r="5" fill="#f6edd8" stroke="#2a170b" stroke-width="1"/></svg>`;
let L = [],
  n = 0;
export function mapNames(on) {
  const e = $('#labels');
  e.innerHTML = '';
  L = [];
  if (!on) return;
  const add = (cls, html, la, lo, o) => {
    const d = document.createElement(o.go ? 'button' : 'span');
    d.className = cls + ' hide';
    d.innerHTML = html;
    if (o.go) {
      d.dataset.do = 'choose';
      d.dataset.v = o.go;
      d.setAttribute('aria-label', o.label);
      d.title = o.tip || '';
    }
    e.append(d);
    L.push({ el: d, la, lo, w: 0, h: 0, vis: false, ...o });
  };
  const c = W.c;
  const pin = new Set([store.at, ...store.visited, ...Object.keys(FAMED)].filter((i) => c[i]));
  for (const i of [store.at, ...[...pin].filter((i) => i !== store.at)]) {
    const k = i === store.at ? 'here' : store.stamps[i] ? 'stamp' : store.visited.includes(i) ? 'seen' : 'famed';
    add(
      'pin ' + k,
      pinSvg(k) + (k === 'here' ? `<b>${esc(H.short(c[i].n, 22))}<small>${esc(hereLine(i))}</small></b>` : ''),
      c[i].lat,
      c[i].lon,
      { go: i, pin: 1, label: c[i].n, tip: `${c[i].n}${FAMED[i] ? ': ' + FAMED[i] : ''}` },
    );
  }
  const land = () =>
    PLACES.forEach(([t, la, lo, k]) =>
      add(k, k === 'sea' ? t.replace(/ /g, '<br>') : t.replace(' ', '<br>'), la, lo, { far: 1 }),
    );
  land();
  W.order.forEach((i) => add('ctry', esc(H.short(c[i].n, 26)), c[i].lat, c[i].lon, { km: c[i].km || 100, iso: i }));
}
const hereLine = (i) => {
  const c = W.c[i];
  return c.g === 'no' ? RITUAL[c.rit][0] : 'You are here';
};
export function placeNames() {
  // names and pins follow the map; crowded names step aside
  if (!L.length) return;
  const full = ++n % 6 === 0,
    top = innerWidth > 860 ? 98 : 70,
    B = [],
    hh = innerHeight,
    ww = innerWidth,
    D = G.dist,
    blk = full
      ? $$('.hubp').map((q) => {
          const r = q.getBoundingClientRect();
          return [r.left, r.top, r.right, r.bottom];
        })
      : null;
  const roll = G.m > 0.02 && G.m < 0.98;
  for (const a of L) {
    a.w ||= a.el.offsetWidth;
    a.h ||= a.el.offsetHeight;
    const p = G.screenAt(a.la, a.lo),
      x = a.pin ? p.x - 15 : p.x - a.w / 2,
      y = a.pin ? p.y - 37 : p.y - a.h / 2;
    if (full) {
      let v = p.front && !roll && p.x > -40 && p.x < ww + 40 && p.y > 50 && p.y < hh + 30;
      if (v && !a.pin && (x < 26 || x + a.w > ww - 26 || y < top || y + a.h > hh - 22)) v = false;
      if (v && !a.pin) {
        if (a.far) v = D > 4.4;
        else v = ((((a.km / 6371) * 2.2) / D) * 9 * hh * 0.22 > a.w * 0.62 && D < 7.6) || (D < 2.6 && a.km > 20);
      }
      if (v) {
        const q = a.pin ? [x + 4, y + 4, x + 26, y + 37] : [x, y, x + a.w, y + a.h];
        if (
          !a.pin &&
          (B.some((b) => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1]) ||
            blk.some((b) => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1]))
        )
          v = false;
        else if (!a.pin || a.go === store.at) B.push(q);
      }
      if (v !== a.vis) {
        a.vis = v;
        a.el.classList.toggle('hide', !v);
      }
    }
    if (a.vis) a.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  }
  frame();
}
// ---- the map's border: every black or white bar is five degrees
let last = '';
function frame() {
  const c = $('#neat');
  if (!c) return;
  const on = G.m < 0.5,
    a = on && G.geo(0, innerHeight / 2),
    b = on && G.geo(innerWidth, innerHeight / 2),
    t = on && G.geo(innerWidth / 2, 70),
    d = on && G.geo(innerWidth / 2, innerHeight),
    k =
      on && a && b && t && d
        ? [a[1], b[1], t[0], d[0], innerWidth, innerHeight].map((v) => v.toFixed(2)).join()
        : 'off';
  if (k === last) return;
  last = k;
  c.style.opacity = k === 'off' ? 0 : 1;
  if (k === 'off') return;
  const r = Math.min(2, devicePixelRatio || 1),
    wide = innerWidth > 860,
    m = wide ? 18 : 7,
    T = c.offsetTop,
    w = innerWidth,
    h = c.offsetHeight,
    s = wide ? 7 : 5,
    x = c.getContext('2d');
  if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) {
    c.width = Math.round(w * r);
    c.height = Math.round(h * r);
  }
  x.setTransform(r, 0, 0, r, 0, 0);
  x.clearRect(0, 0, w, h);
  const X = (lo) => ((lo - a[1]) / (b[1] - a[1])) * w,
    st = b[1] - a[1] > 90 ? 10 : b[1] - a[1] > 40 ? 5 : 2,
    ink = '#4a301c';
  x.fillStyle = '#efe0bd';
  x.strokeStyle = ink;
  const strip = (X0, Y0, W0, H0) => {
    x.fillStyle = '#efe0bd';
    x.fillRect(X0, Y0, W0, H0);
  };
  strip(m, m, w - 2 * m, s);
  strip(m, h - m - s, w - 2 * m, s);
  strip(m, m, s, h - 2 * m);
  strip(w - m - s, m, s, h - 2 * m);
  x.fillStyle = ink;
  x.save();
  x.beginPath();
  x.rect(m, m, w - 2 * m, h - 2 * m);
  x.clip();
  for (let lo = Math.floor(a[1] / st) * st; lo < b[1]; lo += st)
    if (Math.round(lo / st) % 2) {
      x.fillRect(X(lo), m, X(lo + st) - X(lo), s);
      x.fillRect(X(lo), h - m - s, X(lo + st) - X(lo), s);
    }
  let y0 = null;
  for (let la = Math.ceil(t[0] / st) * st; la > d[0] - st; la -= st) {
    const y = G.screenAt(la, G.lon).y - T;
    if (y0 != null && Math.round(la / st) % 2) {
      x.fillRect(m, y0, s, y - y0);
      x.fillRect(w - m - s, y0, s, y - y0);
    }
    y0 = y;
  }
  x.restore();
  x.lineWidth = 1.2;
  x.strokeRect(m, m, w - 2 * m, h - 2 * m);
  x.strokeRect(m + s, m + s, w - 2 * (m + s), h - 2 * (m + s));
  if (wide) {
    x.lineWidth = 0.8;
    x.strokeRect(m - 5, m - 5, w - 2 * m + 10, h - 2 * m + 10);
  }
}

// ---- the cards around the map
const DOCK = [
  ['/journal', 'journal', 'Atlas <br>Journal'],
  ['/team', 'team', 'Expedition <br>Team'],
  ['/lab', 'lab', 'Roastery <br>Lab'],
  ['/routes', 'routes', 'Trade <br>Routes'],
];
export const hubHtml =
  () => `<canvas id="neat" aria-hidden="true"></canvas><div class="props" aria-hidden="true">${bookSketch()}<div class="cupsk">${cupSketch}</div></div>
 <button class="lens" data-do="lens" aria-label="Search the map" title="Search the map">${lens}</button>
 <nav class="dock4 hubp wooden fade" aria-label="Expedition">${DOCK.map(([h, k, t]) => `<button data-go="${h}">${BR[k]}<span>${t}</span></button>`).join('')}</nav>
 <aside class="terr hubp wooden fade" id="terr" aria-live="polite"></aside><section class="expo hubp wooden fade" id="expo"></section>
 <div class="legend hubp fade"><button class="round" data-do="legend" aria-expanded="false" aria-label="Colour the map by" title="Colour the map by">${BR.layers}</button><button class="round" data-do="roll" aria-label="Roll the map into a globe" title="Roll the map into a globe">${G.wm ? BR.sheet : BR.roll}</button><button class="round" data-go="/world/time" aria-label="Time travel: watch coffee cross the world" title="Time travel">${H.ico('time')}</button><div class="lgp wooden" hidden><h2>Colour the map by</h2><div class="modes" role="group">${Object.entries(
   MODES,
 )
   .map(([k, v]) => `<button data-do="mode" data-v="${k}" aria-pressed="${G.mode === k}">${v}</button>`)
   .join('')}</div><div class="key" id="key"></div></div></div>`;
let soils;
const soilOf = async (id) => {
  soils ??= await fetch('data/soil.json')
    .then((r) => r.json())
    .catch(() => ({ names: [], at: {} }));
  return soils.names[soils.at[id]];
};
const lead = (s) => {
  const p = (s || '').split(/[,.;]/);
  return p[0].length < 10 && p[1] ? p[0] + ',' + p[1] : p[0];
};
const cut = (s, m) => {
  s = (s || '').replace(/\s+/g, ' ').trim();
  if (s.length <= m) return s.replace(/[.;,]$/, '');
  const q = s.slice(0, m),
    i = Math.max(q.lastIndexOf(','), q.lastIndexOf('.'), q.lastIndexOf(';'));
  return (i > m * 0.25 ? q.slice(0, i) : q.slice(0, q.lastIndexOf(' '))).replace(/[.;,]$/, '');
};
export const metres = (r) =>
  r.lo && r.hi && r.lo !== r.hi ? `${fmt(r.lo)} to ${fmt(r.hi)} m` : r.lo || r.hi ? `about ${fmt(r.lo || r.hi)} m` : '';
const AIR = {
  trop: 'Warm and wet',
  temp: 'Mild',
  dry: 'Dry',
  sav: 'Wet and dry seasons',
  med: 'Dry summers',
  step: 'Cool and dry',
  nor: 'Cold',
};
const row = (k, t, v) => (v ? `<div>${BR[k]}<span><b>${t}</b>${esc(v)}</span></div>` : '');
export async function terroir(iso, i) {
  const e = $('#terr');
  if (!e) return;
  terroir.at = iso;
  const c = W.c[iso];
  let d;
  try {
    d = await H.get(iso);
  } catch {
    return;
  }
  if (terroir.at !== iso || !$('#terr')) return;
  const R = d.regions || [],
    j = i ?? H.farmOf(d),
    r = R[j];
  const bio = AIR[H.biome(iso, c.lat)] || 'Mild';
  if (r) {
    const s = await soilOf(r.id),
      S = SOILS[s],
      hi = (r.lo + r.hi) / 2 || r.hi || r.lo,
      high = hi >= 1200 ? 'Highland' : hi >= 600 ? 'Hill country' : hi ? 'Lowland' : '';
    if (!$('#terr')) return;
    e.innerHTML = `<h2>Terroir insights</h2><p class="at">${esc(H.short(r.n, 30))}</p>${row('soil', 'Soil', S ? `${S.n}. ${lead(S.say)}` : 'Not mapped here')}${row('climate', 'Climate', [high, metres(r)].filter(Boolean).join(', ') + (high ? '. ' : '') + bio)}${row('cup', 'Tasting notes', cut(r.cup, 74) || 'Not recorded')}`;
  } else {
    const r2 = RITUAL[c.rit];
    e.innerHTML = `<h2>Coffee customs</h2><p class="at">${esc(c.n)}</p>${row('pot', 'How it is brewed', `${r2[0]}. ${r2[2]}`)}${row('cup', 'In the cup', cut(c.dish, 50))}${row('climate', 'Growing', 'No coffee grown here')}`;
  }
}
const VESSEL = { pot: 'olla', pull: 'kopisock', shake: 'shaker', touba: 'thermos', pour: 'chemex', flip: 'cuccumella' };
export async function expedition(iso) {
  const e = $('#expo');
  if (!e) return;
  expedition.at = iso;
  const c = W.c[iso],
    here = store.at === iso,
    p = progress(iso, c),
    pc = Math.round(p.k * 100),
    todo = p.list.filter((x) => !x[2]),
    done = p.list.filter((x) => x[2]);
  let show = [...done.slice(0, Math.max(0, 3 - todo.length)), ...todo].slice(0, 3);
  if (done.length && todo.length > 2) show = [done.at(-1), ...todo.slice(0, 2)];
  const d = await H.get(iso).catch(() => null);
  if (expedition.at !== iso || !$('#expo')) return;
  const i = d?.regions?.length ? H.farmOf(d) : -1,
    r = d?.regions?.[i],
    bean =
      (r?.vars || '')
        .split(/[,;/]/)[0]
        .replace(/^[\d.,~ ]+%\s*/, '')
        .replace(/^(mainly|mostly|about)\s+/i, '')
        .trim() || d?.beans?.[0]?.n;
  const next = todo[0]?.[3],
    go = here
      ? next === 'cup'
        ? '/lab'
        : next === 'farm'
          ? `/${iso}/farm/${Math.max(0, i)}`
          : next
            ? `/${iso}/${next}`
            : `/${iso}`
      : `/${iso}`;
  const pic = th(
      p.grow
        ? 'br:' +
            (/robusta|canephora/i.test(bean || '')
              ? 'robusta'
              : /liberica|excelsa/i.test(bean || '')
                ? 'liberica'
                : 'arabica')
        : 't:' + (VESSEL[c.rit] || c.rit),
    ),
    photo = () =>
      has(iso, 'landmark')
        ? `<div class="photo pcx pnt"><div class="pp">${paint(iso, 'landmark', '', 1)}</div><span class="bdg">${pic}</span></div>`
        : Signs.ready() && Signs.art(iso, 'land')
          ? `<div class="photo pcx">${front(iso)}<span class="bdg">${pic}</span></div>`
          : `<div class="photo">${pic}</div>`; // the landmark as a postcard, with the bean or pot of the expedition
  if (!Signs.ready())
    Signs.load().then(() => {
      const q = $('.photo:not(.pnt)', e);
      if (q && expedition.at === iso && Signs.ready()) {
        q.outerHTML = photo();
        H.thumbs(e);
      }
    });
  e.innerHTML = `<h2 class="plaque"><span>${here ? 'Current expedition' : 'Next expedition'}: ${esc(r && H.short(r.n, 24) !== c.n ? H.short(r.n, 24) : c.n)}</span></h2><div class="exb">${photo()}<div class="exm"><h3>${esc(p.grow ? H.short(bean || 'Arabica', 26) : RITUAL[c.rit][0])}</h3><p>${Signs.flag(iso, 'exf')}${esc(c.n)}, ${pc}% explored</p><div class="barb"><i style="width:${pc}%"></i></div>${here ? '' : `<small>${fmt(Math.round(km(W.c[store.at], c)))} km from ${esc(H.short(W.c[store.at].n, 20))}</small>`}</div><ul>${show.map((x) => `<li class="${x[2] ? 'ok' : ''}">${BR[x[2] ? 'tick' : 'todo']}${esc(x[1])}</li>`).join('')}</ul></div>
  <div class="exgo"><button class="cta" data-go="${go}">${BR.roll}<span>${here ? 'Commence trek' : 'Set out'}</span></button>${here ? `<button class="btn sm brass" data-go="/${iso}">Open the country</button>` : ''}</div>`;
  H.thumbs(e);
  if (here && r) {
    const s = $('#labels .here small');
    if (s) s.textContent = H.short(r.n, 24);
    const a = L.find((x) => x.go === iso);
    if (a) a.w = 0;
  }
}
export const setSel = (iso) => {
  const i = iso || store.at;
  expedition(i);
  terroir(i);
  G.route(i);
};
export function blip(k) {
  const e = $(`[data-l=${k}]`);
  if (e && !calm) {
    e.classList.remove('up');
    void e.offsetWidth;
    e.classList.add('up');
  }
}
