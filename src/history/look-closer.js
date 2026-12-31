// "Look closer" beside the history book: every piece of a scene that comes from research opens a
// card with its sentence, how sure it is, and its source.
import { esc, $ } from '../engine/core.js';
import { figure } from './people.js';
import { AGES } from './scenes.js';
import { amb } from './sounds.js';
import * as Rich from '../country/research.js';

const NAME = {
  place: 'Place',
  people: 'People',
  things: 'Things',
  land: 'Road',
  boat: 'Ship',
  flag: 'Flag',
  sound: 'Sound',
};
export const SURE = {
  A: ['Documented', 'Recorded for this very event.', 'M6 13l4 4 8-9'],
  B: ['Typical of this place', 'What was usual there in those years.', 'M5 19V10l7-6 7 6v9H5zM10 19v-5h4v5'],
  C: ['Typical of this century', 'What was usual at that time.', 'M12 6v6l4 2M12 3a9 9 0 100 18 9 9 0 000-18z'],
};
export const mark = (g) => {
  const s = SURE[g] || SURE.C;
  return `<span class="sure s${g}" title="${s[1]}"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="${s[2]}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${s[0]}</span>`;
};
const link = (u) => {
  let h = '';
  try {
    h = new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
  return `<a class="src" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Source: ${esc(h)}</a>`;
};
export const links = (d, L) => {
  const h = new Map();
  for (const q of L || []) {
    const u = typeof q === 'number' ? d.r?.src?.[q] : q;
    if (!u) continue;
    const s = link(u),
      k = s.match(/Source: [^<]+/)?.[0];
    if (k && !h.has(k)) h.set(k, s);
  }
  return [...h.values()].slice(0, 2).join(' ');
};

export function cards(s, d) {
  // what can be looked at on this page: only pieces that stand in the scene, only words that have a
  // source
  const say = s.p?.say || {},
    a = s.look?.say || {},
    by = {},
    L = [];
  for (const m of s.hot) {
    const q = m.userData.q;
    if (q?.userData.tag) (by[q.userData.tag] ||= []).push(q);
  }
  const add = (k, q, w, svg) => {
    if (!w || !w[1]) return;
    L.push({ k, h: w[0], t: w[1], g: w[2], src: w[3], q, svg });
  };
  const house = by.place?.find((q) => q.userData.house) || by.place?.[0],
    town = !!s.inside || /street|square|market/.test(s.p?.out || 'street');
  if (house) add('place', house, say.p || (house.userData.alt ? null : town ? a.s || a.h : a.h || a.s));
  if (by.people?.length) {
    const o = by.people.find((q) => q.userData.who)?.userData.who,
      w = say.w || (o?.lady ? a.w || a.m : a.m || a.w);
    if (o) add('people', by.people[0], w, figure({ ...o, two: 1 }));
  }
  const ship = by.boat?.[0],
    own = ship && s.p?.l_b;
  if (by.things?.length && !own)
    add(
      'things',
      by.things.find((q) => !q.userData.parts && q.userData.art[2].length < 60000) ||
        by.things.find((q) => !q.userData.parts) ||
        by.things[0],
      say.t,
    );
  if (ship) add('boat', ship, own ? say.t : a.b);
  if (by.land?.length && !s.p?.l_l) add('land', by.land[0], a.l, by.land[0].userData.pic);
  if (s.flying) {
    const [f, t, file, name] = s.flying;
    L.push({
      k: 'flag',
      h: name,
      t: `The flag of ${s.d.name} ${t >= 2026 ? `since ${f}. It still flies today` : f === t ? `in ${f}` : `from ${f} to ${t}`}.`,
      img: `assets/flags/past/${file}.webp`,
    });
  }
  if (!s.away)
    for (const c of L) {
      const w = { place: 'street', people: 'people', things: 'table', land: 'travel', boat: 'travel' }[c.k],
        g = new RegExp(`^age-0*${ageKey(s.y)}-${w}`);
      c.ph = w && d.ph?.find((p) => p.k === 'age' && g.test(p.for));
      if (c.k === 'boat' && c.ph && L.some((q) => q !== c && q.ph === c.ph)) c.ph = null;
    }
  const snd = amb.words(s.p?.snd);
  if (snd.length) L.push({ k: 'sound', h: 'You hear', t: snd.join(', ').replace(/^./, (c) => c.toUpperCase()) + '.' });
  return L;
}
const ear =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 26h10l14-12v36L22 38H12z" fill="#d3a04a" stroke="#3a2415" stroke-width="2.6" stroke-linejoin="round"/><path d="M43 24q6 8 0 16M50 18q10 14 0 28" fill="none" stroke="#3a2415" stroke-width="3" stroke-linecap="round"/></svg>';
const view = { people: '14 2 92 92' };
const pic = (c) => {
  if (c.img) return `<img src="${c.img}" alt="">`;
  if (c.k === 'sound') return ear;
  const a = c.svg || c.q.userData.art;
  if (a[2].length > 60000) return `<canvas width="140" height="140" data-k="${c.k}"></canvas>`;
  return `<svg viewBox="${view[c.k] || `0 0 ${a[0]} ${a[1]}`}" preserveAspectRatio="xMidYMid ${c.k === 'place' && a[0] > a[1] * 1.7 ? 'slice' : 'meet'}" aria-hidden="true">${a[2]}</svg>`;
};
export function row(L, got) {
  return L.length
    ? `<h3 class="lch">Look closer <small id="lcn">${got ? 'All seen' : `${L.length} ${L.length === 1 ? 'thing' : 'things'} to find in the scene`}</small></h3><div class="lc" role="group" aria-label="Look closer at the scene">${L.map((c, i) => `<button data-do="tcard" data-v="${i}" class="k-${c.k}" aria-label="${NAME[c.k]}" aria-expanded="false"><i>${pic(c)}</i><span>${NAME[c.k]}</span></button>`).join('')}</div><div class="lcard" id="lcard" hidden></div>`
    : '';
}
export const card = (d, c) =>
  `<div class="lcp">${pic(c)}</div><div>${c.h ? `<h4>${esc(c.h)}</h4>` : ''}<p>${esc(c.t)}</p></div>${c.ph ? print(d, c.ph) : ''}<div class="lcf">${c.g ? mark(c.g) : ''}${c.k === 'sound' ? '<button class="btn line sm" data-do="thear">Hear it again</button>' : ''}${links(d, c.src)}</div>`;
export function paint(L, root) {
  // the walls of rooms are too large to draw twice: their picture is taken from the stage
  for (const e of root.querySelectorAll('canvas[data-k]')) {
    const c = L.find((q) => q.k === e.dataset.k),
      im = c?.q?.userData.m.material.map?.image;
    if (!im?.width) continue;
    const n = Math.min(im.width, im.height),
      x = e.getContext('2d');
    try {
      x.drawImage(im, Math.max(0, im.width * 0.32 - n * 0.3), im.height - n, n, n, 0, 0, 140, 140);
    } catch {}
  }
}
export const really = (d, x) =>
  x
    ? `<aside class="really ${x[0] ? 'true' : ''}"><h3>${x[0] ? 'What really happened' : 'Exactly where and when'}</h3><p>${esc(x[1])}</p><div class="lcf">${links(d, x[2])}</div></aside>`
    : '';
// the route, and why several dates are quoted
export const came = (d) => {
  const a = d.r?.arrival;
  return a
    ? `<aside class="really came"><h3>How coffee got here</h3><p>${esc(a[0])}</p><div class="lcf">${links(d, a[1])}</div></aside>`
    : '';
};
export const print = (d, p, big) =>
  // a real photograph, with its maker
  `<figure class="tph ${big ? 'big' : ''}">${Rich.framed(d, p)}<figcaption>${esc(p.t || p.what || '')}<small>${esc([p.by && `Photo: ${p.by}`, p.lic].filter(Boolean).join('. '))}</small></figcaption></figure>`;
export const photos = (d, i) => {
  const k = Object.entries(d.r?.pages || {}).find(([, p]) => p.i === i)?.[0],
    s = k && 'page-' + k.slice(2).replace(/_/g, '-');
  return ((s && d.ph) || []).filter((p) => p.k === 'page' && p.for === s).slice(0, 2);
};
export const ageKey = (y) => String(AGES.reduce((a, b) => (y >= b[0] ? b : a))[0]);
