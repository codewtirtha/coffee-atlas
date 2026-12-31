// What the sources say a coffee tastes like: their flavour words on a small wheel, their strength
// words on scales, and scores that were really published, kept apart from the points this game
// gives.
import { esc, clamp } from '../engine/core.js';
import { NOTES, FAMILY } from './cupping.js';

// words the tasting wheel of the game does not know by itself
const MORE = [
  ['floral', /lavender|magnolia|violet|gardenia|chrysanthemum|chamomile|\blily|orchid|perfum/i],
  ['citrus', /pomelo|clementine|kumquat|yuzu|marmalade|bergamot/i],
  ['berry', /red fruit|dark fruit|black fruit|pomegranate|\bcran|\bcassis/i],
  ['apple', /quince|\bcider/i],
  ['tropical', /jackfruit|melon|coconut|kiwi|longan|star ?fruit|tamarind|soursop|persimmon/i],
  ['wine', /sultana|\brum\b|alcohol|sake|liqueur|whisk|brandy|cognac/i],
  ['caramel', /maple|^syrup$|dulce|burnt sugar/i],
  ['honey', /nectar(?!ine)/i],
  ['nut', /cashew|nougat|marzipan|chestnut|pistachio|praline|macadamia|\bnutty/i],
  ['spice', /licorice|liquorice|ginger|anise|cumin|coriander|cola\b/i],
  [
    'earth',
    /cereal|grain|bread|toast|biscuit|wheat|\brye|roast|thyme|\bsage|\bmint|\bfir\b|\bpine\b|\boak|eucalypt|camphor|green|vegetal|tomato|\bash\b|mineral|cucumber|mushroom|forest|bitter/i,
  ],
];
const ALL = () => Object.keys(NOTES);
export const keyOf = (w, proc) =>
  ALL().find((k) => NOTES[k][3].test(w)) ||
  MORE.find((e) => e[1].test(w))?.[0] ||
  (/fruit/i.test(w) && !/less|not/i.test(w) ? (proc === 'natural' ? 'berry' : 'stone') : null);
export const keysOf = (L, proc) => [...new Set((L || []).map((w) => keyOf(w, proc)).filter(Boolean))];

// ---- pictures
const pt = (r, a) => {
    const q = ((a - 90) * Math.PI) / 180;
    return [r * Math.cos(q), r * Math.sin(q)].map((v) => v.toFixed(1)).join(' ');
  },
  seg = (a, b, x, y) => `M${pt(b, x)}A${b} ${b} 0 0 1 ${pt(b, y)}L${pt(a, y)}A${a} ${a} 0 0 0 ${pt(a, x)}z`;
export function mini(L, c = '') {
  // the wheel of the lab, small: what is lit is on record
  const K = ALL(),
    n = K.length,
    s = 360 / n,
    on = new Set(L),
    fam = FAMILY.map(([t, col], j) => {
      const I = K.map((k, i) => (NOTES[k][1] === j ? i : -1)).filter((i) => i >= 0);
      return `<path d="${seg(30, 46, I[0] * s - 48, (I.at(-1) + 1) * s - 48)}" fill="${col}" opacity="${K.some((k) => on.has(k) && NOTES[k][1] === j) ? 1 : 0.28}"/>`;
    }).join('');
  return `<svg class="mw ${c}" viewBox="-100 -100 200 200" role="img" aria-label="Flavours on record: ${L.map((k) => NOTES[k][0]).join(', ') || 'none'}">${fam}${K.map(
    (k, i) => {
      const a = i * s - 48,
        [x, y] = pt(72, a + s / 2).split(' ');
      return `<path d="${seg(48, 96, a, a + s)}" fill="${NOTES[k][2]}" opacity="${on.has(k) ? 1 : 0.17}"/>${on.has(k) ? `<g transform="translate(${x} ${y}) scale(1.05)">${NOTES[k][4]}</g>` : ''}`;
    },
  ).join(
    '',
  )}<circle r="28" fill="#f3e6c6" stroke="#8a653c" stroke-width="2"/><g transform="rotate(28)"><ellipse rx="11" ry="16" fill="#6b3a1c" stroke="#24130c" stroke-width="2"/><path d="M1-15C-7-6 7 4-1 15" fill="none" stroke="#24130c" stroke-width="2"/></g></svg>`;
}
export const dots = (L) =>
  keysOf(L)
    .slice(0, 3)
    .map((k) => `<svg viewBox="-14 -14 28 28" aria-hidden="true">${NOTES[k][4]}</svg>`)
    .join('');
const FIVE = ['very low', 'low', 'medium', 'high', 'very high'],
  bean = (x, f) =>
    `<g transform="translate(${x} 10) rotate(24)"><ellipse rx="5.6" ry="8" fill="${f ? '#7a3d1d' : '#7a3d1d22'}" stroke="#4a2412" stroke-width="1.2"/>${f ? '<path d="M.5-7.5C-3-3 3.5 2-.5 7.5" fill="none" stroke="#2a1208" stroke-width="1.2"/>' : ''}</g>`;
const scale = (n, w, v) => {
  if (!w && v == null) return '';
  const k = v == null ? null : clamp(Math.round(v * 2) + 2, 0, 4);
  return `<div class="lvl"><b>${n}</b>${k == null ? '' : `<svg viewBox="0 0 82 20" role="img" aria-label="${FIVE[k]}">${[0, 1, 2, 3, 4].map((i) => bean(9 + i * 16, i <= k)).join('')}</svg>`}${w ? `<span>${esc(w)}</span>` : ''}</div>`;
};

// ---- the card. t: what is on record, H: helpers (src), o: { title, mine (points of the game), kind }
export function record(d, t, H, o = {}) {
  if (!t) return '';
  const K = keysOf(t.notes, o.proc),
    [ac, bo, sw, af] = t.lv || [],
    S =
      scale('Acidity', t.acid, ac) +
      scale('Body', t.body, bo) +
      scale('Sweetness', t.sweet, sw) +
      scale('Aftertaste', t.after, af);
  if (!K.length && !S && !t.pts && !t.notes?.length) return '';
  const miss = [
      ['acidity', t.acid || ac != null],
      ['body', t.body || bo != null],
      ['sweetness', t.sweet || sw != null],
      ['aftertaste', t.after || af != null],
    ]
      .filter((e) => !e[1])
      .map((e) => e[0]),
    src = (t.s || [])
      .map((i) => d.r.src[i])
      .filter(Boolean)
      .slice(0, 3)
      .map((u) => H.src(u))
      .join(' ');
  return `<section class="palate ${o.c || ''}">${o.title ? `<h3>${o.title}</h3>` : ''}${t.general ? '<p class="gen">This variety in general, not this country alone.</p>' : ''}<div class="pw">${K.length ? mini(K) : ''}<div>${
    t.notes?.length
      ? `<div class="fch">${t.notes
          .slice(0, 7)
          .map((w) => {
            const k = keyOf(w, o.proc);
            return `<span style="--c:${k ? NOTES[k][2] : '#9a8a70'}">${esc(w)}</span>`;
          })
          .join('')}</div>`
      : '<p class="note">No flavour words are on record.</p>'
  }</div></div>${S ? `<div class="lvls">${S}</div>` : ''}${t.pts ? `<div class="pub"><b>${esc(t.pts[0])}</b><span><small>Published score</small>${esc(t.pts[1] || 'Year and jury are not named.')}</span></div>` : ''}${miss.length && miss.length < 4 && !o.short ? `<p class="note">Not on record: ${miss.join(', ')}.</p>` : ''}${src}</section>`;
}
