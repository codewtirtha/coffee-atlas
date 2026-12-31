// Packs of fact cards. Everything comes from the country's own records, each card with its source.
import { esc, fmt, hash, C } from '../engine/core.js';
import { store, save } from '../engine/store.js';
import { colours } from '../art/scenery.js';
import { shop } from './cafe-views.js';
import { postcard } from '../art/engraved-views.js';
import * as S from '../art/emblems.js';
import { th, thumbs, glyph, manner, wheel, month } from '../art/card-pictures.js';
import { canSay, say, sfx } from '../engine/audio.js';
import { slot, play } from '../customs/scene-cards.js';
import { facts, has, pic, tag } from './paintings.js';
import { from } from './research.js';

let H;
export const setupFacts = (h) => (H = h);
const cut = (t) =>
  (t || '')
    .split(/(?<=[a-z0-9)’'%][.!?])\s+(?=[A-ZÀ-ÞĀ-Ž‘“"'\d])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 24);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
// one series, one hue. Bars sit at their year, the last and highest carry a label
function bars(L, unit, dp = 0) {
  const f = (v) => (dp ? v.toFixed(dp) : fmt(Math.round(v))),
    y0 = L[0][0],
    y1 = L.at(-1)[0],
    n = y1 - y0 + 1,
    W = 420,
    Hh = 170,
    bw = Math.min(30, (W - 24) / n - 2),
    x = (y) => 12 + (y - y0 + 0.5) * ((W - 24) / n),
    mx = Math.max(...L.map((l) => l[1])),
    hi = L.findIndex((l) => l[1] === mx),
    hy = (v) => (v / mx) * (Hh - 58),
    last = L.length - 1,
    far = Math.abs(x(L[hi][0]) - x(y1)) > 90;
  return `<svg class="bars" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${L.map((l) => `${l[0]}: ${f(l[1])} ${unit}`).join(', ')}">${L.map(
    ([y, v], i) => {
      const h = Math.max(2, hy(v)),
        X = x(y) - bw / 2,
        r = Math.min(4, bw / 2, h);
      return `<g class="b"><title>${y}: ${f(v)} ${unit}</title><rect x="${X - 1}" y="0" width="${bw + 2}" height="${Hh - 22}" fill="transparent"/><path d="M${X} ${Hh - 24}V${Hh - 24 - h + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${Hh - 24}Z" fill="${C.cherry}" ${i === last ? '' : 'opacity=".62"'}/></g>`;
    },
  ).join('')}<path d="M8 ${Hh - 24}H${W - 8}" stroke="#24130c" stroke-opacity=".3"/>${[hi, last]
    .filter((i, j, a) => a.indexOf(i) === j && (i === last || far))
    .map(
      (i) =>
        `<text x="${Math.min(W - 6, Math.max(6, x(L[i][0])))}" y="${Hh - 32 - hy(L[i][1])}" text-anchor="${x(L[i][0]) > W - 60 ? 'end' : x(L[i][0]) < 60 ? 'start' : 'middle'}" font-size="14" font-weight="600">${f(L[i][1])}</text>`,
    )
    .join(
      '',
    )}<text x="12" y="${Hh - 6}" font-size="13">${y0}</text>${y1 > y0 ? `<text x="${W - 12}" y="${Hh - 6}" font-size="13" text-anchor="end">${y1}</text>` : ''}</svg>`;
}
const series = (L) => {
  const m = new Map();
  for (const [y, v] of L || []) {
    const k = +String(y).slice(0, 4);
    if (v > 0) m.set(k, v);
  }
  const a = [...m].sort((p, q) => p[0] - q[0]),
    z = a.at(-1)?.[0];
  return a.filter((p) => p[0] > z - 24);
};
const NUM = [
  ['production', 'Coffee grown', 't', (v) => `${fmt(Math.round(v))} t`],
  ['exports', 'Coffee sold abroad', 't', (v) => `${fmt(Math.round(v))} t`],
  ['imports', 'Coffee bought from abroad', 't', (v) => `${fmt(Math.round(v))} t`],
  ['per_capita_consumption', 'Coffee per person', 'kg', (v) => `${v.toFixed(v < 1 ? 2 : 1)} kg`],
  ['arabica_production', 'Arabica grown', 't', (v) => `${fmt(Math.round(v))} t`],
  ['robusta_production', 'Robusta grown', 't', (v) => `${fmt(Math.round(v))} t`],
];

// what one would see there: the land, a café, a kitchen, somebody at work, a craft. A painting
// shows it where there is one, else the game's own drawing
const paint = (d, s, or) => () => (has(d, s) ? pic(d, s, 'wide', 1) + tag(d, s) : or());
function around(d) {
  const r = d.r || {},
    L = r.look || {},
    A = [],
    add = (a, t, art, x) => {
      if (a?.[0]) A.push({ t, say: a[0], src: from(d, a), art, big8: 1, ...x });
    },
    cafe = d.places?.find((p) => p.t === 'cafe') || d.places?.[0] || { n: d.name, t: 'cafe' },
    craft = S.title(d.iso, 'bor');
  add(
    L.landscape_look,
    'The land around you',
    paint(d, 'banner', () => postcard(d.iso, d, H.look(d.iso), { k: 'lk', lat: H.W.c[d.iso].lat, h: 320, nh: 5 })),
  );
  add(
    L.cafe_look,
    'Step into a café',
    paint(d, 'cafe', () => shop(d.iso, cafe, H.W.c[d.iso].lat, d.sub, 1)),
    has(d, 'cafe') ? { small: 'The painting shows such a café, not one certain place.' } : {},
  );
  if (r.scn?.home) add(r.home, 'A kitchen at home', slot('h', 0));
  if (r.scn?.dress) add(r.dress, 'Dressed for work', slot('w', 0));
  if (S.hasBorder(d.iso))
    add(L.craft_look, craft ? `Made by hand: ${craft}` : 'Made by hand', S.swatch(d.iso, 480, 300));
  return A;
}
const host = (u) =>
  String(u)
    .split('/')[2]
    ?.replace(/^www\./, ''); // one link for each website
// the same custom or festival, as somebody standing there would see it
const sight = (d, k, n) => {
  const a = d.r?.[k]?.[n];
  return a?.[0] ? { see: a[0], more: from(d, a) } : {};
};
// a phrase with a very long word is set smaller, so that no word breaks
const long = (s) => (/[\p{L}]{11,}/u.test(s || '') ? 'xs' : '');
export const PACKS = {
  // key: [title, colour, picture key or function, builder]
  know: [
    'Did you know?',
    '#a92c26',
    () => th('b:arabica:roast'),
    (d) =>
      [
        ...cut(d.culture).map((t) => [t, d.cultureSrc]),
        ...cut(d.growing).map((t) => [t, d.growingSrc]),
        ...facts(d),
        ...(d.r?.arrival ? [[d.r.arrival[0], from(d, d.r.arrival)[0], 'How coffee got here']] : []),
      ].map(([t, s, h], i) => ({
        t: h,
        art: postcard(d.iso, d, H.look(d.iso), { k: 'k' + (i * 2 + 1), lat: H.W.c[d.iso].lat, h: 220, nh: 4 + i }),
        say: t,
        src: s,
      })),
  ],
  look: ['Look around', '#4f6a3a', (d) => (has(d, 'cafe') ? pic(d, 'cafe', 'facep') : glyph('cup')), around],
  story: [
    'Time travel',
    '#8a4a24',
    (d) => `<b class="yy">${esc(String(d.history?.[0]?.y || '').slice(0, 9))}</b>`,
    (d) =>
      (d.history || []).map((h) => ({
        art: `<div class="spot"><b class="yy">${esc(String(h.y || '').slice(0, 16))}</b></div>`,
        t: h.n,
        say: h.d,
        src: h.src,
      })),
  ],
  nums: [
    'By the numbers',
    '#1f4a38',
    (d) => glyph('coin'),
    (d) =>
      NUM.map(([k, t, u, f]) => {
        const L = series(d.num?.[k]);
        if (!L.length) return null;
        const [y, v] = L.at(-1),
          p = L.length > 4 ? L[0] : null;
        return {
          t,
          big: f(v),
          sub: `in ${y}`,
          art: L.length > 2 ? bars(L, u, u === 'kg' ? 2 : 0) : `<div class="spot"><b class="yy">${f(v)}</b></div>`,
          say: p
            ? v > p[1] * 1.15
              ? `Up from ${f(p[1])} in ${p[0]}.`
              : v < p[1] * 0.85
                ? `Down from ${f(p[1])} in ${p[0]}.`
                : `Much the same as ${p[0]}, when it was ${f(p[1])}.`
            : '',
          src: /^http/.test(d.numSrc || '') ? d.numSrc : null,
        };
      }).filter(Boolean),
  ],
  land: [
    'Where it grows',
    '#4b8a52',
    (d) => th('b:arabica:'),
    (d) =>
      (d.regions || [])
        .map((r, i) => ({
          art: `<div class="spot hills" style="--h:${hash(r.n) % 40}">${
            r.months?.length
              ? wheel(
                  Array.from({ length: 12 }, (_, m) => +r.months.includes(m + 1)),
                  Array(12).fill(0),
                  '<text y="4" text-anchor="middle" font-size="11" font-weight="600">Harvest</text>',
                )
              : th('b:arabica:')
          }</div>`,
          t: r.n,
          sub: [r.alt, r.area].filter(Boolean).join('. '),
          say: [r.cup && `In the cup: ${r.cup[0].toLowerCase() + r.cup.slice(1).replace(/\.$/, '')}.`, r.visit]
            .filter(Boolean)
            .join(' '),
          go: ['Visit the farm', `/${d.iso}/farm/${i}`],
          src: r.src,
        }))
        .filter((c) => c.say || c.sub),
  ],
  beans: [
    'The beans',
    '#93703c',
    (d) => th(`b:${d.beans?.[0]?.shape || 'arabica'}:`),
    (d) =>
      (d.beans || [])
        .filter((b) => b.note)
        .map((b, i) => ({
          art: `<div class="spot">${th(`b:${b.shape}:${i % 2 ? 'roast' : ''}`)}</div>`,
          t: b.n,
          sub: [b.sp, b.where].filter(Boolean).join('. '),
          say: b.note,
          go: ['Read its label', `/${d.iso}/lab/${d.beans.indexOf(b)}`],
          src: b.src,
        })),
  ],
  rules: [
    'House rules',
    '#2d3f5c',
    (d) => glyph(manner((d.customs?.[0]?.n || '') + (d.customs?.[0]?.d || ''))),
    (d) =>
      (d.customs || []).map((c, i) => ({
        art: slot('c', i),
        big8: 1,
        t: c.n,
        say: c.d,
        src: c.src,
        ...sight(d, 'customs', c.n),
      })),
  ],
  words: [
    'Say it right',
    '#c0562a',
    (d) => `<b class="yy sm ${long(d.words?.[0]?.n)}">${esc(d.words?.[0]?.n || '')}</b>`,
    (d) =>
      (d.words || []).map((w) => ({
        art: `<div class="spot"><b class="yy ${w.n.length > 14 ? 'sm' : ''} ${long(w.n)}">${esc(w.n)}</b></div>`,
        t: w.d,
        say: w.use ? cap(w.use) : '',
        voice: w.n,
        src: w.src,
      })),
  ],
  cafes: [
    'Café gossip',
    '#7d2119',
    (d) => shop(d.iso, d.places?.[0] || { n: d.name, t: 'cafe' }, H.W.c[d.iso].lat, d.sub),
    (d) =>
      (d.places || [])
        .filter((p) => !p.closed && (p.since || p.said))
        .sort((a, b) => (parseInt(a.since) || 9999) - (parseInt(b.since) || 9999))
        .slice(0, 24)
        .map((p) => ({
          art: shop(d.iso, p, H.W.c[d.iso].lat, d.sub, 1),
          t: p.n,
          sub: [p.city, p.since && `since ${p.since}`].filter(Boolean).join(', '),
          say: p.said || p.why,
          note: p.order ? `Order: ${p.order}` : '',
          place: p.id,
          src: p.src,
        })),
  ],
  money: [
    'What it costs',
    '#b7791f',
    (d) => glyph('coin'),
    (d) =>
      (d.prices || []).map((p) => ({
        art: `<div class="spot"><b class="yy">${esc(p.p)}</b></div>`,
        t: p.n,
        say: [p.city, p.y].filter(Boolean).join(', ') + '. Prices change, so take it as a guide.',
        src: p.src,
      })),
  ],
  fests: [
    'Festivals',
    '#7a2f5c',
    (d) => glyph('music'),
    (d) =>
      (d.fests || []).map((f, i) => ({
        big8: 1,
        art:
          slot('f', i) +
          `<div class="leafy"><small>${f.m ? month(f.m - 1) : 'Date'}</small><b>${esc(String(f.when || '').match(/\b(19|20)\d\d\b/)?.[0] || (f.m ? 'yearly' : 'varies'))}</b></div>`,
        t: f.n,
        sub: [f.city, f.when].filter(Boolean).join(', '),
        say: f.d,
        src: f.src,
        ...sight(d, 'fests', f.n),
      })),
  ],
  shops: [
    'Beans to take home',
    '#3a5a7a',
    (d) => bag(colours(d.iso).find((c) => c !== '#f7efdb') || C.cherry),
    (d) =>
      (d.roasters || [])
        .filter((r) => r.d)
        .map((r, i) => ({
          art: `<div class="spot">${bag(colours(d.iso)[i % 2] || C.cherry)}</div>`,
          t: r.n,
          sub: r.city,
          say: r.d,
          web: r.web,
          src: r.src,
        })),
  ],
};
const bag = (c) =>
  `<svg viewBox="0 0 120 140" class="bagart" aria-hidden="true"><path d="M18 134V34L30 12H90L102 34V134Z" fill="${c === '#f7efdb' ? '#8a4a24' : c}"/><path d="M18 34H102" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><path d="M30 12H90L88 4H32Z" fill="#24130c"/><rect x="34" y="56" width="52" height="54" rx="8" fill="#f7efdb"/><ellipse cx="60" cy="83" rx="13" ry="19" fill="#6b3a1c" transform="rotate(24 60 83)"/><path d="M66 67c-9 11 3 20-12 32" fill="none" stroke="#f7efdb" stroke-width="3"/></svg>`;
const cache = {};
const build = (d, k) => (cache[d.iso + k] ||= PACKS[k][3](d));
const got = (d, k) => (store.seen?.[d.iso] || []).filter((x) => x.startsWith(`f:${k}:`)).length;
export const packs = (d, keys = Object.keys(PACKS)) => {
  const L = keys.map((k) => [k, build(d, k).length]).filter((x) => x[1]);
  return L.length
    ? `<div class="packs">${L.map(([k, n]) => {
        const [t, c, pic] = PACKS[k],
          g = Math.min(n, got(d, k));
        return `<button class="pack ${g >= n ? 'full' : ''}" data-do="pack" data-v="${k}" style="--c:${c}"><span class="face">${pic(d)}</span><b>${t}</b><small>${g >= n ? 'All read' : g ? `${g} of ${n} read` : `${n} ${n === 1 ? 'card' : 'cards'}`}</small></button>`;
      }).join('')}</div>`
    : '';
};
export const total = (d) => Object.keys(PACKS).reduce((s, k) => s + build(d, k).length, 0);

let cur = null;
export function open(d, k, i = 0) {
  const L = build(d, k);
  if (!L.length) return;
  const s = L.findIndex((_, j) => !(store.seen?.[d.iso] || []).includes(`f:${k}:${j}`));
  cur = { d, k, L, i: i || (s < 0 ? 0 : s) };
  draw(0);
}
function draw(dir) {
  const { d, k, L, i } = cur,
    c = L[i],
    [t, col] = PACKS[k],
    art = typeof c.art === 'function' ? c.art() : c.art,
    src = [c.src, c.more]
      .flat()
      .filter(Boolean)
      .filter((u, i, a) => a.findIndex((v) => host(v) === host(u)) === i)
      .slice(0, 2),
    e = H.over,
    keys = Object.keys(PACKS).filter((q) => build(d, q).length),
    nx = keys[(keys.indexOf(k) + 1) % keys.length];
  e.innerHTML = `<section class="deck" role="dialog" aria-modal="true" aria-label="${t}, ${esc(d.name)}" style="--c:${col}"><header><b>${t}</b><span>${i + 1} of ${L.length}</span><button class="x" data-do="close" aria-label="Close">${H.ico('x')}</button></header><div class="pile ${L.length - i > 2 ? 'p3' : L.length - i > 1 ? 'p2' : ''}"><article class="fact ${c.big8 ? 'tall ' : ''}${dir > 0 ? 'nx' : dir < 0 ? 'pv' : 'up'}"><div class="art">${/^<div class="spot/.test(art) ? S.swatch(d.iso, 520, 210, 'bgs') : ''}${art}${S.hasBorder(d.iso) ? `<svg class="edge" viewBox="0 0 520 16" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.strip(d.iso, 520, 16)}</svg>` : ''}</div><div class="txt">${c.big ? `<p class="huge">${esc(c.big)} <small>${esc(c.sub || '')}</small></p>` : ''}${c.t ? `<h2>${esc(c.t)}</h2>` : ''}${c.sub && !c.big ? `<p class="note">${esc(c.sub)}</p>` : ''}${c.say ? `<p class="${c.t ? '' : 'huge2'}">${esc(c.say)}</p>` : ''}${c.note ? `<p><b>${esc(c.note)}</b></p>` : ''}${c.see ? `<div class="sight"><b>What you would see</b><p>${esc(c.see)}</p></div>` : ''}${c.small ? `<p class="note">${esc(c.small)}</p>` : ''}<div class="row">${c.voice && canSay(d.lang) ? `<button class="btn sm" data-do="say" data-v="${esc(c.voice)}">${H.ico('on')}Hear it</button>` : ''}${c.go ? `<button class="btn sm go" data-go="${c.go[1]}">${c.go[0]}</button>` : ''}${c.place ? `<button class="btn sm go" data-do="factplace" data-v="${esc(c.place)}">See this place</button>` : ''}${H.safe(c.web) ? `<a class="btn sm line" href="${H.safe(c.web)}" target="_blank" rel="noopener noreferrer">Website</a>` : ''}</div>${src.length ? `<div class="srcs">${src.map((u) => H.src(u)).join('')}</div>` : ''}</div></article></div><footer><button class="btn lite" data-do="factprev" ${i ? '' : 'disabled'}>${H.ico('back')}Back</button><div class="pips" aria-hidden="true">${L.length < 26 ? L.map((_, j) => `<i class="${j === i ? 'on' : j < i ? 'ok' : ''}"></i>`).join('') : ''}</div>${i < L.length - 1 ? `<button class="btn go" data-do="factnext">Next card</button>` : keys.length > 1 ? `<button class="btn go" data-do="pack" data-v="${nx}">${PACKS[nx][0]}</button>` : '<button class="btn go" data-do="close">Done</button>'}</footer></section>`;
  thumbs(e);
  play(d, e);
  const s = ((store.seen ||= {})[d.iso] ||= []),
    key = `f:${k}:${i}`;
  if (!s.includes(key)) {
    s.push(key);
    store.xp += 2;
    save();
  }
  sfx.tap();
  e.querySelector('footer .go')?.focus({ preventScroll: true });
}
export const next = (v) => {
  if (cur && cur.L[cur.i + v]) {
    cur.i += v;
    draw(v);
    return true;
  }
};
export const isOpen = () => !!H?.over.querySelector('.deck');
