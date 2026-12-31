// The paintings of a country: by an image model (assets/paintings/ai) or painted by the game's own
// JavaScript (assets/paintings/code).
// They are listed in data/paintings.json. Every function may return '': then the game's own drawing
// stands there. The player can swap all paintings for the drawings and back.
import { esc } from '../engine/core.js';
import { store, save } from '../engine/store.js';

// { ISO: { img: { slot: [file, what it shows, width, height, 1 if it looks like a photo, 2 if
// JavaScript painted it, how low a strip of it should sit in %] }, by: { recipe id or tool name:
// slot }, pl: { kind of place: [slots] } } }
let A = {};
export const load = () =>
  fetch('data/paintings.json')
    .then((r) => (r.ok ? r.json() : {}))
    .then(
      (j) => {
        A = j || {};
      },
      () => {},
    );
const V = (d) => A[d.iso || d] || d.v || {},
  I = (d) => (store.drawn ? {} : V(d).img || {}); // d: a country, or only its two letters
const at = (d, f) => `assets/paintings/${f[4] === 2 ? 'code' : 'ai'}/${d.iso || d}/${f[0]}`;
export const has = (d, s) => !!I(d)[s];
export const own = (d, s) => I(d)[s]?.[4] === 2; // painted by the game's own JavaScript
export const url = (d, s) => (has(d, s) ? new URL(at(d, I(d)[s]), document.baseURI).href : '');
export const pic = (d, s, c = '', eager = 0) => {
  const f = I(d)[s];
  return f
    ? `<img class="vis ${f[4] === 2 ? 'own ' : ''}${c}" src="${esc(at(d, f))}" alt="${esc(f[1])}"${f[2] ? ` width="${f[2]}" height="${f[3]}"` : ''}${f[5] != null ? ` style="object-position:50% ${f[5]}%"` : ''} ${eager ? '' : 'loading="lazy" '}decoding="async">`
    : '';
};
export const picOf = (d, id, c) => (id ? pic(d, V(d).by?.[id], c) : ''); // a recipe by its id, a tool by its name
export const slotOf = (d, id) => {
  const s = id && V(d).by?.[id];
  return has(d, s) ? s : '';
};
// a café card shows the kind of place it is. Neighbours of one kind get different pictures
export const picPlace = (d, p, c) => {
  const L = (V(d).pl?.[p.t] || []).filter((s) => has(d, s));
  return L.length ? pic(d, L[d.places.filter((q) => q.t === p.t).indexOf(p) % L.length], c) : '';
};
export const hasPlaces = (d) => !store.drawn && Object.keys(V(d).pl || {}).length > 0;
// fetched and unpacked before it is needed, so that a scene never opens on an empty sheet
export const warm = (d, s) => {
  const u = url(d, s);
  if (!u) return null;
  const i = new Image();
  i.src = u;
  return i.decode().then(
    () => i,
    () => null,
  );
};

// what kind of picture this is. On a tab's opening picture it is a button that swaps every painting
// for the drawing and back
const SWAP =
  '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M2 5.5h10M9 2.5l3 3-3 3M14 10.5H4M7 7.5l-3 3 3 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const what = (d, s) => ['AI painting', 'AI picture, not a photo', 'Painted by the game'][V(d).img?.[s]?.[4] || 0];
export const tag = (d, s) => `<em class="made">${what(d, s)}</em>`;
export const made = (d, s) =>
  `<button class="made" data-do="art" title="Swap to the drawing">${what(d, s)}${SWAP}</button>`;
export const back = (d, s) =>
  store.drawn && V(d).img?.[s]
    ? `<button class="made" data-do="art" title="Swap to the painting">Drawing${SWAP}</button>`
    : ''; // this drawing has a painting behind it
export const swap = () => {
  store.drawn = !store.drawn;
  save();
  return store.drawn;
};

export const say = (d, k) => (d.v || {}).t?.[k];
export const facts = (d) => ['fact_1', 'fact_2', 'fact_3'].map((k) => say(d, k)).filter(Boolean);
export const elsewhere = (d, k) => ((d.v || {}).see?.[k] || []).filter((x) => /^https?:\/\//.test(x[1]));
