// The beans of a country as printed lot labels. Everything here is flat: a leaf tells the kind of
// plant, a ruler tells the size, and a colour card tells the way from branch to roast. No bean or
// fruit is modelled.
import { esc, the } from '../engine/core.js';
import { store, save } from '../engine/store.js';
import { record } from '../lab/palate.js';
import { weave } from '../art/engraved-views.js';
import * as Rich from './research.js';

// ---- the leaf of each kind: length and width (of 100), waves along the edge, how far the tip is drawn out, colours of leaf, young leaf and ring
const LEAF = {
  arabica: [58, 25, 5, 0.16, '#5f8a4a', '#86a852'],
  typica: [60, 21, 5, 0.2, '#5c8648', '#b98544'],
  bourbon: [55, 28, 7, 0.14, '#5a8747', '#8fb356'],
  geisha: [68, 18, 5, 0.24, '#6b9450', '#b8924a'],
  maragogype: [72, 34, 6, 0.16, '#517f43', '#87a94f'],
  pacamara: [68, 33, 7, 0.15, '#4f7d46', '#8bae52'],
  mokka: [36, 16, 4, 0.12, '#5d8a4e', '#93b45c'],
  laurina: [48, 15, 4, 0.2, '#638d50', '#93b45c'],
  sl: [62, 25, 6, 0.17, '#55824a', '#a8864a'],
  heirloom: [52, 22, 5, 0.17, '#6a914c', '#a98a48'],
  peaberry: [56, 24, 5, 0.16, '#5f8a4a', '#86a852'],
  robusta: [68, 32, 9, 0.11, '#4d7a3c', '#7d9f43'],
  liberica: [70, 40, 3, 0.07, '#3f6b3c', '#6d9148'],
  excelsa: [68, 34, 3, 0.09, '#467341', '#769a4c'],
  wild: [44, 17, 3, 0.18, '#5a7f5f', '#8fae78'],
};
const KIN = {
  arabica: ['Arabica', '#4f7a48'],
  robusta: ['Robusta', '#a8702c'],
  liberica: ['Liberica', '#a2452f'],
  wild: ['Wild coffee', '#4a6b80'],
};
const kin = (s) =>
  s === 'robusta' ? 'robusta' : s === 'liberica' || s === 'excelsa' ? 'liberica' : s === 'wild' ? 'wild' : 'arabica';
export const kinOf = (b) => KIN[kin(b.shape)];

function blade(L, W, n, tip, c, half) {
  // one flat leaf that hangs from (0,0) and points up
  const N = 30,
    R = [[0, 0]],
    F = [[0, 0]],
    w = (t) => {
      const b = Math.sin(Math.PI * Math.min(1, t / (1 - tip * 0.55)) ** 0.86),
        d = t > 1 - tip ? ((1 - t) / tip) * 0.1 : 0;
      return (W / 2) * Math.max(b * (1 + 0.055 * Math.sin(t * Math.PI * 2 * n)), d);
    };
  for (let i = 1; i < N; i++) {
    const t = i / N;
    R.push([w(t), -L * t]);
    F.push([-w(t + 0.015 * Math.sin(i)), -L * t]);
  }
  const f = (v) => v.toFixed(1),
    run = (P) =>
      P.slice(1)
        .map(([x, y], i, A) => {
          const [X, Y] = A[i + 1] || [0, -L];
          return `Q${f(x)} ${f(y)} ${f((x + X) / 2)} ${f((y + Y) / 2)}`;
        })
        .join('') + `L0 ${f(-L)}`,
    right = 'M0 0' + run(R),
    left = 'M0 0' + run(F),
    m = Math.max(4, Math.round(L / 9));
  let v = '';
  for (let i = 1; i <= m; i++) {
    const t = 0.1 + (i / (m + 1)) * 0.76,
      y = -L * t;
    for (const s of [-1, 1]) {
      const x = w(t + 0.1) * 0.8 * s;
      v += `M0 ${f(y)}Q${f(x * 0.55)} ${f(y - L * 0.035)} ${f(x)} ${f(y - L * 0.115)}`;
    }
  }
  return `<path d="${left}Z" fill="${c}"/><path d="${right}Z" fill="${half}"/><path d="${v}" stroke="#f4ecc8" stroke-width="${L > 60 ? 1 : 0.8}" fill="none" opacity=".62"/><path d="M0 0L0 ${f(-L * 0.96)}" stroke="#f4ecc8" stroke-width="1.7" stroke-linecap="round"/><path d="${left}M0 0${run(R)}" fill="none" stroke="#2f2412" stroke-width="1.3" stroke-linejoin="round"/>`;
}
const dim = (c, k) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(c.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const memo = {};
export const pair = (s) =>
  (memo[s] ||= (() => {
    const [L, W, n, t, c, y] = LEAF[s] || LEAF.arabica,
      d = dim(c, 0.88),
      at = (a, k, q) => `<g transform="rotate(${a}) scale(${k})">${q}</g>`;
    return `<path d="M0 ${20 + L * 0.1}V-6" stroke="#6b4a26" stroke-width="3" stroke-linecap="round"/>${at(-56, 1, blade(L, W, n, t, c, d))}${at(56, 1, blade(L, W, n, t, d, c))}${at(-14, 0.56, blade(L, W, n, t, y, dim(y, 0.9)))}${at(17, 0.46, blade(L, W, n, t, dim(y, 0.92), y))}`;
  })());
// the round stamp that stands for one kind of bean wherever the game needs a small picture of it
export const stamp = (s, c = '', w = 150) =>
  `<svg class="th in lst ${c}" viewBox="-54 -54 108 108" width="${w}" height="${w}" aria-hidden="true"><circle r="51" fill="#fbf2d9" stroke="${KIN[kin(s)][1]}" stroke-width="4.5"/><circle r="45" fill="none" stroke="${KIN[kin(s)][1]}" stroke-width="1.2"/><g transform="translate(0 15) scale(${(47 / (LEAF[s] || LEAF.arabica)[0]) ** 0.55 * 0.86})">${pair(s)}</g></svg>`;
// the length on a ruler of 15 mm
const rule = (mm, c, big) => {
  const x = (v) => 4 + v * 6.1;
  return `<svg class="mm ${big ? 'big' : ''}" viewBox="0 0 ${big ? 104 : 100} ${big ? 21 : 14}" role="img" aria-label="${mm} millimetres long">${Array.from({ length: 16 }, (_, i) => `<path d="M${x(i).toFixed(1)} ${i % 5 ? 9 : 6.5}V13" stroke="#3a2415" stroke-width="${i % 5 ? 0.5 : 0.9}"/>`).join('')}<path d="M4 13H95.5" stroke="#3a2415" stroke-width=".9"/><path d="M4 4H${x(mm).toFixed(1)}" stroke="${c}" stroke-width="4"/>${big ? [0, 5, 10, 15].map((i) => `<text x="${x(i)}" y="20" font-size="4.6" text-anchor="middle" fill="#3a2415">${i}${i === 15 ? ' mm' : ''}</text>`).join('') : ''}</svg>`;
};

// ---- the colour card: from branch to roast in six flat colours
export const LIFE = [
  ['Cherry', 'The ripe fruit as it is picked. The seeds are inside.', '#b01c2c'],
  ['Parchment', 'Fruit off, dried, still in its papery husk.', '#ead7a6'],
  ['Green coffee', 'Husked and ready to ship. It smells of hay.', '#9fb18a'],
  ['Light roast', 'Just past first crack. Most of the origin is still there.', '#ad7440'],
  ['Medium roast', 'Sweeter and rounder, with more caramel.', '#6f3d1e'],
  ['Dark roast', 'Oils on the surface, smoke in the cup.', '#33180d'],
];
const K = 'stroke="#3a2415" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"',
  flame = (k) =>
    `<path d="M22 ${38 - 22 * k}c${2 * k} ${7 * k} ${9 * k} ${9 * k} ${9 * k} ${15 * k}a${9 * k} ${8 * k} 0 01${-18 * k} 0c0-${5 * k} ${4 * k}-${7 * k} ${5 * k}-${10 * k}c${1 * k} ${3 * k} ${3 * k} ${2 * k} ${4 * k}-${5 * k}z" transform="translate(0 ${2 - 1 * k})" fill="#d9713a" ${K}/>`;
const SIGN = [
  `<path d="M10 20C12 4 32 4 34 20" fill="none" ${K}/><path d="M5 20h34l-5 18H10z" fill="#d3a765" ${K}/><path d="M7 26h30M9 32h26M16 20l2 18M28 20l-2 18" fill="none" stroke="#3a2415" stroke-width="1.2"/>`,
  `<circle cx="22" cy="13" r="6.5" fill="#e5ad3c" ${K}/><path d="M22 1v2.5M10 13H7.5M36.5 13H34M13.5 4.5l1.8 1.8M30.5 4.5l-1.8 1.8" fill="none" ${K}/><path d="M4 27h36v5H4z" fill="#d3a765" ${K}/><path d="M9 32v8M35 32v8M22 32v8" ${K}/>`,
  `<path d="M12 12C3 22 4 38 9 40H35C40 38 41 22 32 12z" fill="#d8b87f" ${K}/><path d="M12 12c4 3 16 3 20 0l3-7c-4 2-6-1-9 1s-5-2-8 0-5-2-9-1z" fill="#c9a263" ${K}/><path d="M14 24h16M16 29h12M14 34h16" stroke="#3a2415" stroke-width="1.6"/>`,
  ...[0.62, 0.84, 1.08].map((k) => flame(k) + `<path d="M4 40h36" ${K}/>`),
];
const keep = (d) => ((store.stages ||= {})[d.iso] ||= []);
export const seenStages = (d) => keep(d).length;
const yellow = (d) => (d.beans || []).some((b) => /yellow|amarel|amarill|jaune|kuning/i.test(b.n));
export const colourCard = (d, at = 0) => {
  const S = keep(d);
  return `<section class="ccard" aria-label="From branch to roast"><div class="ctrk">${LIFE.map(([n, , c], j) => `<button data-do="stage" data-v="${j}" class="${S.includes(j) ? 'seen' : ''} ${j === at ? 'on' : ''}" aria-pressed="${j === at}"><svg viewBox="0 0 44 44" aria-hidden="true">${SIGN[j]}</svg><i style="background:${!j && yellow(d) ? `linear-gradient(135deg,${c} 50%,#e0ad2f 50.5%)` : c}"></i><span>${n}</span></button>`).join('')}</div><p class="csay" aria-live="polite">${line(d, at)}</p></section>`;
};
const line = (d, j) =>
  `<b>${LIFE[j][0]}</b> ${LIFE[j][1]}${!j && yellow(d) ? ' Some kinds here ripen to yellow.' : ''}`;
export function tapStage(d, b) {
  // a colour is touched: how many of the six have been read by now?
  const j = +b.dataset.v,
    S = keep(d),
    box = b.closest('.ccard');
  if (!S.includes(j)) {
    S.push(j);
    save();
  }
  box.querySelectorAll('[data-do=stage]').forEach((q, i) => {
    q.classList.toggle('on', i === j);
    q.setAttribute('aria-pressed', i === j);
  });
  b.classList.add('seen');
  box.querySelector('.csay').innerHTML = line(d, j);
  return S.length;
}

// ---- the labels
const stand = (d) => [
  {
    n: 'Arabica',
    shape: 'arabica',
    sp: 'Coffea arabica',
    note: `Nothing grows in ${the(d)}, so this is a typical imported arabica bean.`,
  },
  {
    n: 'Robusta',
    shape: 'robusta',
    sp: 'Coffea canephora',
    note: 'The other bean you will meet in shops, often in darker blends.',
  },
];
export const list = (d) => (d.beans?.length ? d.beans : stand(d));
/* Names in narrow places. wide: the width of a word in letters. --n: that of the longest one, so that a name can be set as large as it allows.
   A long word stays in one piece and moves to the next line as a whole. Only where even the line is too short is it divided, between syllables and with a hyphen */
const wide = (w) =>
    [...w].reduce(
      (a, c) => a + (/[mwMW]/.test(c) ? 1.5 : /[A-ZÀ-Þ0-9]/.test(c) ? 1.25 : /[ijltfr'’.,]/.test(c) ? 0.7 : 1),
      0,
    ),
  longest = (s) => Math.max(4, ...s.split(/[\s\-–/]+/).map(wide)).toFixed(1);
const VOWEL = /[aeiouyà-öø-ÿ]/i,
  soft = (w) =>
    [...w]
      .map((c, i, L) =>
        i > 3 &&
        i < L.length - 3 &&
        /\p{L}/u.test(L[i - 1]) &&
        /[a-zß-ÿ]/.test(c) &&
        !VOWEL.test(c) &&
        c !== 'h' &&
        VOWEL.test(L[i + 1] === 'h' ? L[i + 2] || '' : L[i + 1])
          ? '\u00ad' + c
          : c,
      )
      .join('');
const named = (s) =>
  s
    .split(/(\s+|\/|(?<=[-–]))/)
    .map((w) => (w === '/' ? '/<wbr>' : wide(w) > 8.6 ? `<span class="lw">${esc(soft(w))}</span>` : esc(w)))
    .join('');
const plain = (b) => Rich.TWIN[b.n] || b.n.replace(/\s*[([].*$/, '') || b.n;
export const tile = (d, b, i, S, seen, notes) => {
  const [kn, c] = kinOf(b);
  return `<button class="bean lot ${seen ? 'seen' : ''}" data-do="beanpick" data-v="${i}" style="--c:${c}"><small class="lkn">${kn}</small>${stamp(b.shape)}<b><span style="--n:${longest(plain(b))}">${named(plain(b))}</span></b>${notes ? `<em class="fli" aria-hidden="true">${notes}</em>` : ''}${rule(S.L, c)}<small>${S.L} mm</small></button>`;
};
const REL = {
  'hybrid of': 'A cross of',
  'mutation of': 'A natural change in',
  'selected from': 'Selected from',
  'form of': 'A form of',
};
function family(b) {
  // its parents, as far as the sources name them
  if (!b.par?.length) return '';
  const by = {};
  b.par.forEach(([r, p]) => (by[r] ||= []).push(p));
  return `<h3>Its family</h3><div class="fam">${Object.entries(by)
    .map(
      ([r, P]) =>
        `<div class="fgen"><small>${r === 'hybrid of' && new Set(P).size < 2 ? 'A cross with' : esc(REL[r] || r[0].toUpperCase() + r.slice(1))}</small><div>${[...new Set(P)].map((p) => `<span>${esc(p)}</span>`).join('<u>+</u>')}</div></div>`,
    )
    .join(
      '',
    )}<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M12 1v16M6 11l6 7 6-7" fill="none" stroke="#7a5a38" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><b>${esc(plain(b))}</b></div>`;
}
export function page(d, i, S, H) {
  // one label, opened
  const L = list(d),
    b = L[i],
    [kn, c] = kinOf(b),
    own = !!d.beans?.length,
    n = L.length;
  return `<div class="row lnav"><button class="btn sm line" data-do="lots">${H.ico('back')}All labels</button>${n > 1 ? `<span>${i + 1} of ${n}</span><button class="btn sm line" data-do="beanpick" data-v="${(i + 1) % n}">Next label</button>` : ''}</div>
  <article class="lotl" style="--c:${c}">${own ? weave(d.iso, d) : ''}<div class="lotb"><div class="ltop"><small>${own ? `Coffee of ${esc(the(d))}` : `Imported to ${esc(the(d))}`}</small><small>Lot ${String(i + 1).padStart(2, '0')}</small></div><div class="lmid">${stamp(b.shape, 'xl', 200)}<div><h2 class="bigt" style="--n:${longest(plain(b))}">${named(plain(b))}</h2><p class="lsp">${esc(b.sp || kn)}</p></div></div>${rule(S.L, c, 1)}<p class="lsz">About ${S.L} mm long and ${S.W} mm wide, typical for its type.</p></div>${own ? weave(d.iso, d) : ''}</article>
  <p class="tale">${esc(b.note || S.say + '.')}</p>${b.note ? `<p class="note">${esc(S.say)}.</p>` : ''}${b.where ? `<p class="lwh"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z" fill="${c}" stroke="#3a2415" stroke-width="1.5"/><circle cx="12" cy="10" r="2.5" fill="#fbf2d9"/></svg><span><small>Found in</small>${esc(b.where)}</span></p>` : ''}${record(d, d.r?.beans?.[b.n], H, { title: 'How it tastes' })}${family(b)}${H.src(b.src)}`;
}
