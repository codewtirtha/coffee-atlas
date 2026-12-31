// The researched layer of a country (data/research), its photographs (assets/photos) and the
// corrections found on the way.
import { esc } from '../engine/core.js';

const json = (u) =>
  fetch(u).then((r) => {
    if (!r.ok) throw new Error(u);
    return r.json();
  });
let PH = null;
const withPhotos = () =>
  (PH ||= json('assets/photos/index.json')
    .then((a) => new Set(a))
    .catch(() => new Set()));
let LK = null;
const looks = () =>
  (LK ||= json('data/look-around.json').catch(() => {
    LK = null;
    return {};
  }));
// the corrected wording of what one sees there (data/look-around.json). An empty text: not shown
function reword(r, f) {
  if (!r || !f) return r;
  const put = (o, k, t) => {
    if (o?.[k]) {
      if (t) o[k] = [t, ...o[k].slice(1)];
      else delete o[k];
    }
  };
  for (const [k, at] of [
    ['cafe', 'cafe_look'],
    ['craft', 'craft_look'],
    ['land', 'landscape_look'],
  ])
    if (k in f) put(r.look, at, f[k]);
  for (const k of ['home', 'dress']) if (k in f) put(r, k, f[k]);
  for (const [n, t] of Object.entries(f.c || {})) put(r.customs, n, t);
  for (const [n, t] of Object.entries(f.f || {})) put(r.fests, n, t);
  r.scn = f.s;
  return r;
}
export async function load(iso) {
  const [r, set, fix] = await Promise.all([json(`data/research/${iso}.json`).catch(() => null), withPhotos(), looks()]);
  reword(r, fix[iso]);
  return [r, set.has(iso) ? await json(`assets/photos/${iso}/photos.json`).catch(() => []) : []];
}

// notes of the researchers about gaps in their own work do not belong on a card for travellers
const GAP =
    /\bnot (?:detailed|verified|named|stated|specified|listed)\b|\bno (?:public )?(?:tour|visit)s?\b[^;.]*\bstated\b/i,
  big = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const plain = (t, visit) => {
  if (!t || !GAP.test(t)) return t;
  const L = t
      .split(/;\s+|(?<=[a-z\d)])\.\s+|\.$/)
      .map((x) => x.trim())
      .filter(Boolean),
    K = L.filter((x) => !GAP.test(x)),
    no = visit && L.some((x) => GAP.test(x) && /tour|visit/i.test(x));
  return [...K.map((x) => big(x) + '.'), ...(no ? ['We know of no public tours here.'] : [])].join(' ');
};
// short names for cards that would otherwise carry the same name as their neighbour
export const TWIN = {
  'Flat White (Cimbali)': 'Flat White, by Cimbali',
  'Café Touba (traditional)': 'Café Touba, traditional',
  'Café de Olla (Larousse)': 'Café de Olla, by Larousse',
  'Arabusta (Coffea x arabusta)': 'Coffea × arabusta',
  'Arabica (Ethiopian & Kenyan stock)': 'Arabica, Ethiopian and Kenyan',
  'Catimor (T 5175, T 8667, LC 1662, P 86, P 88, P 90)': 'Catimor lines, T 5175 to P 90',
  'Catimor (Cardimo)': 'Catimor, or Cardimo',
  'Catimor (national target)': 'Catimor, national plan',
  'Ombligon (Monte Claro)': 'Ombligón, Monte Claro',
};
const SPECIES = /^(robusta|coffea canephora|c\. canephora)( coffee)?\s*([/(].*)?$/i,
  empty = (b) => !(b.note || b.where || b.src || b.sp);
const key = (s) =>
  s
    .normalize('NFD')
    .replace(/\s*[([].*$/, '')
    .split(' / ')[0]
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ''); // a name without accents, spaces, dashes and brackets
export function join(d, r, p) {
  // d is the country file. Everything new hangs on d.r and d.ph
  for (const g of d.regions || []) {
    for (const k of ['vars', 'proc', 'cup', 'harvest', 'alt'])
      if (g[k]) {
        const t = plain(g[k]);
        g[k] = t === g[k] ? t : t.replace(/\.$/, '');
      }
    if (g.visit) g.visit = plain(g.visit, 1);
  }
  d.r = r || { src: [] };
  d.ph = p || [];
  const f = r?.fix || {};
  // the shape and the material that country uses
  for (const t of d.tools || []) {
    const a = d.r.tools?.[t.n],
      o = a?.length > 2 ? a[1] : null;
    if (!a) continue;
    t.look = a;
    if (o?.k || o?.m) t.l = (o.k || t.l || t.m) + (o.m ? '~' + o.m : '');
  }
  if (f.capital) d.capital = f.capital;
  if (f.drop?.recipes) d.recipes = (d.recipes || []).filter((x) => !f.drop.recipes.includes(x.id));
  if (f.drop?.tools) d.tools = (d.tools || []).filter((x) => !f.drop.tools.includes(x.n));
  for (const [a, b] of f.same || []) {
    // one café on record twice: the fuller entry stays and takes the better address, website and
    // position
    const x = d.places.find((p) => p.id === a),
      y = d.places.find((p) => p.id === b),
      fine = (p) => ['city', 'neighbourhood', 'street', 'venue'].indexOf(p.prec);
    if (!x || !y) continue;
    x.web ||= y.web;
    if ((y.addr || '').length > (x.addr || '').length) x.addr = y.addr;
    if (fine(y) > fine(x)) for (const k of ['x', 'y', 'lat', 'lon', 'prec']) x[k] = y[k];
    d.places = d.places.filter((p) => p !== y);
  }
  if (d.beans) {
    // an empty card goes where a full one for the same variety stands (SL-28 beside SL28, or the
    // bare species name). What only the empty one knew moves over
    const full = d.beans.filter((b) => !empty(b)),
      species = full.some((b) => SPECIES.test(b.n)),
      B = d.r.beans || {};
    d.beans = d.beans.filter((b) => {
      if (!empty(b)) return true;
      const x = full.find((x) => key(x.n) === key(b.n));
      if (!x) return !(species && SPECIES.test(b.n));
      x.par ||= b.par;
      if (B[b.n]) B[x.n] ||= B[b.n];
      return false;
    });
  }
  if (f.rename)
    for (const x of d.recipes || []) {
      const n = f.rename[x.id];
      if (n) [x.n, x.ing, x.how] = n;
    }
  if (f.add?.recipes) d.recipes = [...f.add.recipes, ...(d.recipes || [])];
  for (const [k, L] of Object.entries(d.r.new || {})) {
    // new drinks, words, customs, tools, festivals and dates for countries that had few
    const A = (d[k] ||= []),
      at = A.length;
    L.forEach((e, i) => {
      const { s, yr, k: scene, p: place, ...x } = e;
      A.push({ ...x, ...(k === 'history' ? { s: yr } : {}), src: d.r.src[s?.[0]], fresh: 1 });
      if (k === 'history') (d.more ||= []).push({ i: [at + i], s: yr, k: scene, ...(place ? { p: place } : {}) });
    });
  }
  for (const c of d.customs || []) {
    const a = d.r.acts?.[c.n];
    c.act = a?.[0] || 'talk';
    c.a = a?.[1] || {};
  }
  // the small scene of each custom and festival
  for (const x of d.fests || []) {
    const a = d.r.fk?.[x.n];
    x.act = a?.[0] || 'fair';
    x.a = a?.[1] || {};
  }
  if (f.ritualk) d.ritual.k = f.ritualk;
  if (f.ritual) d.ritual.recipe = f.ritual;
  return d;
}
let YR = null;
export const years = () => (YR ||= json('data/history/timeline.json')); // every dated moment of the world, in order
// an answer is [text, [numbers of its sources]]
export const text = (a) => a?.[0] || '';
export const from = (d, a) => (a?.at(-1) || []).map((i) => d.r.src[i]).filter(Boolean);
export const say = (d, k) => {
  const a = d.r?.story?.[k];
  return a ? [a[0], from(d, a)[0]] : null;
};
// whole sentences: a stop counts only before a space and a new sentence, and not after "a.m.",
// "St." or an initial
const ABBR =
  /(?:^|[\s(“"‘'])(?:(?:[A-ZÀ-Þ]\.)*[A-ZÀ-Þ]|Zr\.Ms|a\.m|p\.m|St|Ste|Mt|Dr|Mr|Mrs|Ms|Jr|Sr|No|Nos|vs|c|ca|e\.g|i\.e|etc|approx|Fr|Gen|Col|Capt|Lt|Prof|Inc|Ltd|Co|Bros|Ave|U\.S|U\.K|U\.N|D\.C|B\.C|A\.D)\.$/;
export const sentences = (t) => {
  const L = [];
  let a = 0,
    m;
  t = String(t || '');
  const q = /[.!?]+["”’)\]]*(?=\s+["“‘'(\[¿¡]*[A-ZÀ-ÞĀ-Žʻ‘0-9])/g;
  while ((m = q.exec(t))) {
    const e = m.index + m[0].length,
      x = t.slice(a, e);
    if (m[0][0] === '.' && ABBR.test(x)) continue;
    L.push(x);
    a = e;
  }
  if (a < t.length) L.push(t.slice(a));
  return L;
};
export const first = (t, n = 1, max = 220) => {
  let s = '';
  for (const x of sentences(t).slice(0, n)) {
    if (s && s.length + x.length > max) break;
    s += x;
  }
  return s.trim();
};
export const photo = (d, f) => d.ph?.find(typeof f === 'function' ? f : (p) => p.k === f);
export const credit = (p, bare) =>
  `${bare ? '' : `${esc(p.t || p.what || '')}. `}${p.by ? `Photo: ${esc(p.by)}. ` : ''}${p.lu ? `<a href="${esc(p.lu)}" target="_blank" rel="noopener noreferrer license">${esc(p.lic)}</a>` : esc(p.lic || '')}${p.url ? `. <a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${bare && p.o ? `Original: ${esc(p.o)}` : 'Original'}</a>` : ''}`;
export const framed = (d, p, c = '') => {
  const i = d.ph.indexOf(p);
  return `<button class="fr ${c}" data-do="photo" data-v="${i}" data-iso="${d.iso}" aria-label="Look closer: ${esc(p.t || p.what)}"><img src="assets/photos/${d.iso}/${esc(p.f)}" alt="${esc(p.t || p.what)}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async"></button>`;
};
