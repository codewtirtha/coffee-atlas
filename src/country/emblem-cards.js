// Cards about what stands for a country: landmark, animal, plant, craft pattern, flag and arms. And
// its framed photographs.
import { esc, the } from '../engine/core.js';
import { store } from '../engine/store.js';
import * as S from '../art/emblems.js';
import * as R from './research.js';
import { postcard, weave } from '../art/engraved-views.js';
import * as Art from './paintings.js';

let H;
export const setupSigns = (h) => (H = h); // over, ico, src, look, W
const ABOUT = {
  land: ['Landmark', 'landmark', 'landmark_look'],
  ani: ['Animal', 'creature', 'creature_look'],
  flo: ['Plant', 'flower', 'flower_look'],
  bor: ['Craft pattern', 'pattern'],
  flag: ['Flag', 'emblem'],
};
export const farmed = (iso, d) => !!d.regions?.length && !/GR|KM|DK/.test(iso); // sea animals stay away from the farm
export const spotted = (iso) => !!store.sketch?.[iso]; // its animal is in the sketchbook
// only what the research names: a border without a source stays a decoration
export const signs = (d) => Object.keys(ABOUT).filter((k) => k === 'flag' || (S.title(d.iso, k) && S.art(d.iso, k)));
const title = (d, k) => (k === 'flag' ? 'Flag and arms' : S.title(d.iso, k));
// these can be painted. An animal is painted only once it has been spotted
const SLOT = { land: 'landmark', ani: 'creature', flo: 'flower' };
export const painted = (d, k, c = '') =>
  SLOT[k] && (k !== 'ani' || spotted(d.iso || d)) ? Art.pic(d, SLOT[k], 'sgp ' + k + (c && ' ' + c)) : '';
const pic = (d, k) =>
  painted(d, k) ||
  (k === 'flag'
    ? S.flag(d.iso)
    : k === 'bor'
      ? S.swatch(d.iso, 200, 120)
      : S.picture(d.iso, k, k === 'ani' && !spotted(d.iso) ? 'pencil' : '', k === 'land' ? 0 : 1));
const day = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export const row = (d) =>
  `<div class="signs n${signs(d).length}">${signs(d)
    .map(
      (k) =>
        `<button class="sgn ${k}" data-do="sign" data-v="${k}"><span>${pic(d, k)}</span><b>${esc(title(d, k))}</b><small>${k === 'ani' && !spotted(d.iso) ? 'Animal, not spotted yet' : k === 'flag' ? 'And what they mean' : ABOUT[k][0]}</small></button>`,
    )
    .join('')}</div>`;

export function open(d, k) {
  const L = signs(d);
  if (!L.includes(k)) k = L[0];
  const iso = d.iso,
    n = d.r.nation || {},
    [kind, a, b] = ABOUT[k],
    got = k !== 'ani' || spotted(iso);
  let full = R.text(n[a]),
    look = R.text(n[b]);
  if (k === 'bor') {
    const m = full.match(/^([^:]{3,70}):\s*(.+)$/s);
    if (m) {
      full = m[1];
      look = m[2][0].toUpperCase() + m[2].slice(1);
    } else {
      look = full;
      full = '';
    }
  }
  const art = painted(d, k),
    view = art
      ? `<div class="plate ptd ${k}">${art}${Art.made(d, SLOT[k])}</div>`
      : k === 'land'
        ? `<div class="plate">${postcard(iso, d, H.look(iso), { k: 'a', lat: H.W.c[iso].lat, h: 260, found: spotted(iso) })}</div>`
        : k === 'flag'
          ? `<div class="plate paper pole"><i></i>${S.cloth(iso, 18)}</div>`
          : k === 'bor'
            ? `<div class="plate paper">${S.swatch(iso, 440, 240)}</div>`
            : `<div class="plate paper">${S.picture(iso, k, k === 'ani' ? (got ? 'go' : 'pencil') : k === 'flo' ? 'sway' : '', 1)}</div>`;
  const ph = R.photo(
      d,
      k === 'land' ? (p) => p.is === 'land' : { ani: 'creature', flo: 'flower', bor: 'craft' }[k] || (() => false),
    ),
    links = [...new Set([...R.from(d, n[a]), ...R.from(d, n[b])])]
      .slice(0, 2)
      .map((u) => H.src(u))
      .join(' ');
  H.over.innerHTML = `<section class="modal sgc ${k}" role="dialog" aria-modal="true" aria-label="${kind} of ${esc(the(d))}"><button class="x" data-do="close" aria-label="Close">${H.ico('x')}</button><div class="sgl"><div class="sgv">${view}${art ? '' : Art.back(d, SLOT[k])}${weave(iso, d)}</div>${ph ? `<div class="oneph">${R.framed(d, ph, 'sm')}<p class="note">${R.credit(ph)}</p></div>` : ''}${k === 'flag' ? '<div id="oldf"></div>' : ''}</div>
  <div class="sgx"><small class="kick">${k === 'flag' ? 'Flag and arms' : kind} of ${esc(the(d))}</small><h1>${esc(k === 'flag' ? d.name : title(d, k))}</h1>${k === 'flag' ? flagText(d, n) : `${full && full !== title(d, k) ? `<p class="full">${esc(full)}</p>` : ''}${n.un?.includes(a) ? '<p class="note">A popular symbol, not an official one.</p>' : ''}${got ? '' : `<p class="hunt">${H.ico('find')}<span>Not in your sketchbook yet. Look for it on the map${farmed(iso, d) ? ', at a farm' : ''} or in the history book. <button class="lnk" data-do="whistle">Show me where</button></span></p>`}${look ? `<p>${esc(look)}</p>` : ''}${k === 'ani' && got ? `<p class="hunt won"><b>✓</b><span>In your sketchbook since ${day(store.sketch[iso])}. <button class="lnk" data-do="sketch" data-v="${iso}">Open its page</button></span></p>` : ''}`}${links ? `<p class="srcs">${links}</p>` : ''}</div>
  <nav class="sgnav" aria-label="More signs of ${esc(the(d))}">${L.map((q) => `<button data-do="sign" data-v="${q}" aria-pressed="${q === k}" title="${esc(title(d, q))}" aria-label="${ABOUT[q][0]}: ${esc(title(d, q))}">${pic(d, q)}</button>`).join('')}</nav></section>`;
  H.over.querySelector('.x').focus({ preventScroll: true });
  if (k === 'flag') older(d);
}
const flagText = (d, n) =>
  `${R.text(n.emblem) ? `<p>${esc(R.text(n.emblem))}</p>` : '<p>The meaning of its colours was not recorded.</p>'}<div id="armsb"></div>${R.text(n.care) ? `<details class="more"><summary>Handled with respect</summary><div><p>${esc(R.text(n.care))}</p>${R.from(d, n.care)[0] ? H.src(R.from(d, n.care)[0]) : ''}</div></details>` : ''}`;
// where the text of a licence stands. Most of them ask for this link
const LICENCE = {
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  GFDL: 'https://www.gnu.org/licenses/old-licenses/fdl-1.2.html',
  'OGL-om 1.0': 'https://www.moheri.gov.om/userupload/Policy/Open%20Government%20Licence.pdf',
  Attribution: 'https://commons.wikimedia.org/wiki/Template:Attribution_only_license',
};
const out = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`,
  licence = (l) => {
    const m = /^CC (BY(?:-SA)?) (\d\.\d)$/.exec(l),
      u = m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/` : LICENCE[l];
    return u ? out(u, l) : esc(l || 'Public domain');
  },
  drawn = (a) =>
    !a || a === 'Unknown author'
      ? 'Author unknown. '
      : /^(Original|Unknown)/.test(a)
        ? `${esc(a)}. `
        : `Drawn by ${esc(a.replace(/^Several/, 'several'))}. `;
const who = ([a, l, u]) => `${drawn(a)}${licence(l)}${u ? `. ${out(u, 'Original')}` : ''}`;
async function older(d) {
  // the arms and the flags of earlier times come with who drew them
  const F = await S.flags(),
    a = F.arms[d.iso],
    L = (F.then[d.iso] || []).filter((x) => x[1] && x[1] < 2026),
    A = H.over.querySelector('#armsb'),
    O = H.over.querySelector('#oldf');
  if (!A || !H.over.querySelector('.sgc.flag')) return;
  A.innerHTML = a
    ? `<div class="arms"><img src="assets/coats-of-arms/${d.iso}.webp" alt="Coat of arms of ${esc(d.name)}" decoding="async"><p>The coat of arms. Many countries restrict where it may be used, so it appears only on this card.</p></div>`
    : `<p class="note">${esc(F.noarms?.[d.iso] || `${d.name} has no official coat of arms on record here.`)}</p>`;
  const cr = `<details class="more"><summary>Who drew these</summary><div class="note"><p>Today's flag: country-flags project, public domain.</p>${a ? `<p>Coat of arms: ${who(a)}</p>` : ''}${L.map((x) => `<p>${esc(x[2])}: ${who([x[4], x[5], x[6]])}</p>`).join('')}</div></details>`;
  O.innerHTML =
    (L.length
      ? `<h2>${L.length === 1 ? 'An earlier flag' : 'Earlier flags'}</h2><div class="oldf">${L.map(([f, t, n, s]) => `<figure title="${esc(n)}"><img src="assets/flags/past/${esc(s)}.webp" alt="${esc(n)}" loading="lazy" decoding="async"><figcaption><b>${f}${t !== f ? `–${t}` : ''}</b>${esc(n.replace(/\s*\(.*$/, '').slice(0, 60))}</figcaption></figure>`).join('')}</div>`
      : '') + cr;
}

// ---- photographs
const VIEW = ['landmark', 'banner', 'stamp', 'cafe', 'moment', 'room'],
  REST = ['creature', 'flower', 'craft', 'drink'];
export const shown = (d) => {
  const P = d.ph || [],
    A = P.filter((p) => VIEW.includes(p.k)).sort((a, b) => VIEW.indexOf(a.k) - VIEW.indexOf(b.k));
  return [...A, ...(A.length < 2 ? P.filter((p) => REST.includes(p.k)) : [])].slice(0, 4);
};
const ratio = (p) => p.w / p.h,
  sum = (L) => L.reduce((a, p) => a + ratio(p), 0);
// prints hung in rows: every photo keeps its own shape, and those side by side are equally high
export const gallery = (d) => {
  const L = shown(d),
    n = L.length;
  if (!n) return '';
  const rows =
    n < 3 && (n < 2 || sum(L) < 4)
      ? [L]
      : ratio(L[0]) >= 1.2 && n === 3
        ? [L.slice(0, 1), L.slice(1)]
        : [L.slice(0, 2), L.slice(2)].filter((r) => r.length);
  return `<h2>${n === 1 ? 'A photograph' : 'Photographs'}</h2><div class="wall">${rows.map((r, i) => `<div class="hang">${r.map((p) => `<figure style="flex:${ratio(p).toFixed(3)} 1 0;${r.length === 1 ? `max-width:${Math.round(Math.min(420, (i ? 210 : 290) * ratio(p)))}px` : ''}">${R.framed(d, p)}<figcaption>${esc(p.t || p.what)}</figcaption></figure>`).join('')}</div>`).join('')}</div>`;
};
export function photo(d, i) {
  // one print, large, with who took it
  const p = d.ph[i];
  if (!p) return;
  const L = shown(d),
    at = L.indexOf(p),
    n = L.length;
  H.over.innerHTML = `<section class="modal phv" role="dialog" aria-modal="true" aria-label="Photograph: ${esc(p.t || p.what)}"><button class="x" data-do="close" aria-label="Close">${H.ico('x')}</button><figure><span class="fr big"><img src="assets/photos/${d.iso}/${esc(p.f)}" alt="${esc(p.t || p.what)}" width="${p.w}" height="${p.h}"></span><figcaption><b>${esc(p.t || p.what)}</b><span class="note">${R.credit(p, 1)}</span></figcaption></figure>${at >= 0 && n > 1 ? `<div class="row"><button class="btn sm line" data-do="photo" data-v="${d.ph.indexOf(L[(at + n - 1) % n])}">${H.ico('back')}Back</button><span class="note">${at + 1} of ${n}</span><button class="btn sm line" data-do="photo" data-v="${d.ph.indexOf(L[(at + 1) % n])}">Next</button></div>` : ''}</section>`;
  H.over.querySelector('.x').focus({ preventScroll: true });
}
