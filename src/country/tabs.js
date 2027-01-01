// The seven tabs of a country, told in pictures. Longer text opens only when a card is tapped.
import { mini } from '../history/book.js';
import { lk, learn, trueSize } from '../brewing/tool-notes.js';
import { esc, fmt, clamp, TYPE, C, the } from '../engine/core.js';
import { store, save, seals, SEALS } from '../engine/store.js';
import { SHAPES } from '../art/models.js';
import { RITES, kit } from '../brewing/bench.js';
import { RITUAL } from '../world/globe.js';
import { colours } from '../art/scenery.js';
import { shop } from './cafe-views.js';
import { postcard, weave, sprig } from '../art/engraved-views.js';
import * as Rich from './research.js';
import { row, gallery, spotted, shown } from './emblem-cards.js';
import { th, drink, steps, glyph, peaks, wheel, hours, dial, sacks, sprout, month } from '../art/card-pictures.js';
import { canSay } from '../engine/audio.js';
import { slot } from '../customs/scene-cards.js';
import { cup3, wide3, side3, spec, riteOf, wayName } from '../brewing/drinks.js';
import { packs } from './facts.js';
import { record, dots } from '../lab/palate.js';
import { origins } from './origins.js';
import * as Labels from './coffee-labels.js';
import { has, pic, picOf, picPlace, hasPlaces, slotOf, made, tag, back, say, elsewhere } from './paintings.js';

let H;
export const setup = (h) => (H = h); // helpers from main: ico, src, safe, host, recipeOf, inTrip, mine, W, look
const one = (t, n = 96) => {
  t = (t || '').trim();
  const s = t.match(/^.+?[.!?;](?=\s|$)/)?.[0].replace(/;$/, '.') || t;
  return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)).replace(/[,;:]$/, '') + '…';
};
const seen = (d, k) => (store.seen?.[d.iso] || []).includes(k);
export const mark = (d, k) => {
  const L = ((store.seen ||= {})[d.iso] ||= []);
  if (L.includes(k)) return false;
  L.push(k);
  store.xp += 2;
  save();
  return true;
};
const count = (d, keys) => keys.filter((k) => seen(d, k)).length; // by the cards that are there: other marks may start with the same letter
const head = (t, a, b) =>
  `<div class="hd"><h2>${t}</h2>${b ? `<span class="tally" title="${a} of ${b} looked at"><i style="--k:${(a / b).toFixed(3)}"></i>${a}/${b}</span>` : ''}</div>`;
const quest = (d, k, text, slots, full, go) => {
  const on = seals(d.iso).includes(k);
  return `<div class="quest ${on ? 'won' : ''}">${H.ico(k)}<div><b>${on ? `${SEALS[k]} seal earned` : text}</b><span class="slots">${Array.from({ length: slots }, (_, i) => `<i class="${on || i < full ? 'on' : ''}"></i>`).join('')}</span></div>${go && !on ? `<button class="btn sm go" data-go="/${d.iso}/${go[1]}">${go[0]}</button>` : on ? '<span class="tick">✓</span>' : ''}</div>`;
};
export const beanQuest = (d) =>
  quest(d, 'bean', 'Follow one coffee from branch to roast', 5, Math.min(5, Labels.seenStages(d)));
export function labelPage(d, i) {
  const b = Labels.list(d)[i];
  if (d.beans?.length) mark(d, 'b' + i);
  (store.beans[b.shape] ||= []).includes(d.iso) || store.beans[b.shape].push(d.iso);
  save();
  return Labels.page(d, i, SHAPES[b.shape], H);
}
const more = (t, h) => `<details class="more"><summary>${t}</summary><div>${h}</div></details>`;
// which picture opens which tab
const FACE = { a: ['banner', 'landmark'], b: ['farm', 'beans'], r: ['drink'], p: ['cafe'], t: ['tool'], c: ['moment'] };
const banner = (d, k, o) => {
  const s = FACE[k]?.find((s) => has(d, s));
  return `<div class="banner ${s ? 'ptd' : ''}">${s ? pic(d, s, 'b-' + s, 1) + made(d, s) : `${postcard(d.iso, d, H.look(d.iso), { k, lat: H.W.c[d.iso].lat, h: 178, found: spotted(d.iso), ...o })}${o?.th || ''}${(FACE[k] || []).map((s) => back(d, s)).find(Boolean) || ''}`}</div>${weave(d.iso, d)}`;
};
const tale = (d, k) => {
  const t = say(d, k) || Rich.say(d, k),
    L = elsewhere(d, k === 'story' ? 'banner' : k);
  return (
    (t ? brief(t[0], t[1]) : '') +
    (L.length
      ? more(
          'See real photos',
          `<p class="note">These open other websites. They were found by picture search, so a few may miss the subject.</p>${L.map((x) => H.src(x[1], esc(x[0]))).join('<br>')}`,
        )
      : '')
  );
};
const brief = (t, u, n = 2, max = 240) => {
  const a = Rich.first(t, n, max),
    b = t.slice(a.length).trim();
  return `<p class="tale">${esc(a)}</p>${b ? more('Read on', `<p class="tale">${esc(b)}</p>${H.src(u)}`) : H.src(u)}`;
};
const flip = (d, k, front, back, c = '') =>
  `<button class="flip ${c} ${seen(d, k) ? 'seen' : ''}" data-do="flip" data-v="${esc(k)}" aria-expanded="false">${front}<span class="bk">${back}</span></button>`;

const headline = (d) => {
  const t = say(d, 'headline') || Rich.say(d, 'headline');
  return t ? `<h2 class="headline">${esc(t[0])}</h2>` : '';
};
// only with a photo of its own: the day above and the Customs tab tell it otherwise
const moment = (d) => {
  const t = Rich.say(d, 'moment'),
    p = t && Rich.photo(d, (p) => p.k === 'moment' && !shown(d).includes(p));
  return !p
    ? ''
    : `<div class="moment"><span class="mpic">${Rich.framed(d, p, 'sm')}</span><div><small>A moment to share</small>${brief(t[0], t[1], 1, 260)}</div></div>`;
};
// three facts found in the newest research: the front shows only its year or number
const news = (d) => {
  const L = [1, 2, 3].map((i) => [i, Rich.say(d, 'fact_' + i)]).filter((x) => x[1]);
  return L.length
    ? `${head(
        'New finds',
        count(
          d,
          L.map(([i]) => 'n' + i),
        ),
        L.length,
      )}<p class="note">Turn a card over. Each is worth 2 points.</p><div class="finds">${L.map(([i, [t, u]]) => flip(d, 'n' + i, `<span class="fnd">${lure(t)}</span>`, `${esc(t)}${H.src(u)}`, 'nf')).join('')}</div>`
    : '';
};
const lure = (t) => {
  const y = t.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/),
    n = t.match(
      /(?:US\$|[$€£¥])\s?\d[\d,.]*(?:\s(?:million|billion))?|\b\d[\d,.]*\s?(?:%|percent|per cent|million|billion|tonnes|bags|cups|kg|litres|metres|years|minutes|cafés|coffeehouses|trees|farmers|families)\b/,
    );
  return n
    ? `<b>${esc(n[0].replace(/[.,]$/, '')).replace(/^(US\$)(?=\d{3})/, '$1<wbr>')}</b>`
    : y
      ? `<b>${y[1]}</b>`
      : '<b class="q">?</b>';
};

// how a country's own tool looks, how big it is, and a photograph of one where a good free one was
// found
const farmPics = (d) => {
  const L = (d.ph || []).filter((p) => ['farm', 'horizon', 'beans'].includes(p.k)).slice(0, 4);
  return L.length
    ? `<h2>Seen on the farms</h2><div class="fphs">${L.map((p) => `<figure>${Rich.framed(d, p)}<figcaption>${Rich.credit(p)}</figcaption></figure>`).join('')}</div>`
    : '';
};
export const toolPhoto = (d, t) => Rich.photo(d, (p) => p.k === 'tool' && p.what === t.n);
// a real photograph in an old frame, with who took it and under which licence
export const real = (d, f, say = '') => {
  const p = Rich.photo(d, f);
  return p
    ? `<div class="tlph">${say ? `<h3>${say}</h3>` : ''}${Rich.framed(d, p)}<small>${Rich.credit(p)}</small></div>`
    : '';
};
export const toolLook = (d, t) => {
  const a = t.look,
    p = toolPhoto(d, t);
  return `${
    a
      ? `<h3>What it looks like</h3><p>${esc(a[0])} ${Rich.from(d, a)
          .slice(0, 2)
          .map((u) => H.src(u))
          .join(' ')}</p>`
      : ''
  }${picOf(d, t.n) ? `<figure class="serv ptg">${picOf(d, t.n)}${tag(d, slotOf(d, t.n))}</figure>` : ''}${trueSize(t)}${p ? `<div class="tlph">${Rich.framed(d, p)}<small>${Rich.credit(p)}</small></div>` : ''}`;
};

// the way into "Be the guest", with the custom that says most about the house
const SHOW = [
  'rounds',
  'smoke',
  'third',
  'shake',
  'flip',
  'both',
  'right',
  'taarof',
  'elder',
  'pull',
  'bite',
  'saucer',
  'greet',
  'first',
  'accept',
  'gift',
  'street',
  'counter',
  'share',
  'talk',
];
const invite = (d) => {
  const C1 = d.customs || [],
    i = Math.max(
      0,
      C1.findIndex((c) => c.act === SHOW.find((k) => C1.some((x) => x.act === k))),
    ),
    v = store.guest?.[d.iso];
  return `<button class="ginv" data-go="/${d.iso}/guest">${C1.length ? slot('c', i) : ''}<span><b>Be the guest</b><small>${v != null ? `Your manners here: ${v} of 100. Visit again.` : 'Knock on the door, then do as they do here.'}</small><i>Come in</i></span></button>`;
};
export const TABS = {
  about: [
    'About',
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c4 5 4 13 0 18M12 3c-4 5-4 13 0 18"/>',
    (d) => {
      const w = H.W.c[d.iso],
        rit = RITUAL[d.ritual.k],
        rec = H.recipeOf(d) || d.recipes?.[0],
        rk = d.tonnes ? H.W.order.filter((i) => H.W.c[i].tn > w.tn).length + 1 : 0,
        R = RITES[d.ritual.k] || RITES.pot,
        S = seals(d.iso),
        pl = (store.places?.[d.iso] || []).length;
      const Q = [
        ['brew', `t:${R.v}`, `Brew ${H.short(rec?.n) || rit[0]}`, 'brew'],
        ['bean', `b:${d.beans?.[0]?.shape || 'arabica'}:`, 'Follow one coffee from branch to roast', 'beans'],
        [
          'tool',
          `t:${d.tools?.find((t) => t.m !== R.v && t.m !== 'mug')?.m || d.tools?.[0]?.m || R.v}`,
          'Pick up a tool',
          'tools',
        ],
        ['place', null, `Look into ${Math.min(3, d.places?.length || 0)} cafés`, 'places'],
        ['word', null, 'Be the guest', 'guest'],
      ];
      return `${banner(d, 'a', { h: 230 })}
    ${headline(d)}${tale(d, 'story') || (d.culture ? brief(d.culture, d.cultureSrc) : '')}
    <section class="dayc" aria-label="A day with coffee"></section>
    <h2>What stands for ${esc(the(d))}</h2>${row(d)}
    ${moment(d)}
    <h2>Coffee at a glance</h2><div class="bento three"><button class="tile drinkt" data-do="tab" data-v="recipes">${picOf(d, rec?.id) || (rec ? cup3(d, rec) : th(`t:${R.v}`))}<span><small>The local cup</small><b>${esc(H.short(rec?.n) || rit[0])}</b></span></button>
    <div class="tile">${d.grows === 'no' ? sprout('no') : th(`p:${/robusta|canephora/i.test(d.beans?.[0]?.sp || '') ? 'robusta' : /liberica/i.test(d.beans?.[0]?.sp || '') ? 'liberica' : 'arabica'}:${{ yes: 2.1, small: 1.7, trial: 1.2 }[d.grows]}`)}<b>${{ yes: 'Grows coffee', small: 'Grows a little', trial: 'Trying to grow it', no: 'Imports every bean' }[d.grows]}</b></div>
    ${d.tonnes ? `<div class="tile wide">${sacks(clamp(Math.round(Math.log10(w.tn / 10) * 1.9), 1, 9))}<span><b class="num">${fmt(d.tonnes[0])} t</b><small>a year, number ${rk} in the world</small></span></div>` : ''}
    </div>${mini(d, H.W)}${news(d)}${gallery(d)}
    <h2>Earn the stamp</h2><p class="note">Any three of these five.</p><div class="goals">${Q.map(([k, t, n, g]) => `<button class="goal ${S.includes(k) ? 'won' : ''}" data-${g.length > 5 ? 'do="tab" data-v' : g === 'tools' ? 'do="tab" data-v' : 'go'}="${g.length > 5 || g === 'tools' ? g : `/${d.iso}/${g}`}">${t ? th(t) : k === 'place' ? shop(d.iso, d.places?.[0] || { n: d.name, t: 'cafe' }, w.lat, d.sub) : `<span class="bub">${esc(d.words?.[0]?.n || 'Coffee')}</span>`}<b>${esc(n)}</b><small>${S.includes(k) ? 'Earned' : k === 'place' && pl ? `${pl} so far` : k === 'brew' ? '+20 points' : '+10 points'}</small></button>`).join('')}</div>
    <h2>Open a pack of facts</h2><p class="note">Every new card is worth 2 points.</p>${packs(d)}
    <h2>All on one page</h2><p class="note">Everything about ${esc(the(d))}, to read, print or share.</p><p><a class="btn line sm" href="guide/${w.page}/" target="_blank" rel="noopener">Open the page</a></p>`;
    },
  ],
  beans: [
    'Beans',
    '<ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(28 12 12)"/><path d="M15.5 4.5c-4.5 5 1.5 9-6.5 15"/>',
    (d) => {
      const B = d.beans || [],
        held = count(
          d,
          B.map((_, i) => 'b' + i),
        );
      return `${banner(d, 'b', { nh: 3, town: 0.7 })}${has(d, 'farm') && has(d, 'beans') ? `<figure class="strw">${pic(d, 'beans', 'strip')}${tag(d, 'beans')}<figcaption>A branch in blossom. The flowers smell of jasmine and open for a few days only.</figcaption></figure>` : ''}${tale(d, 'beans')}${origins(d, H)}${d.regions?.length ? `<button class="tile wide visitb" data-go="/${d.iso}/farm/${H.farmOf(d)}">${th('x:farm')}<span><b>Visit where coffee grows</b><small>Fly over real hills, then pick what is ripe.</small></span></button>` : ''}<div id="bq">${beanQuest(d)}</div>${Labels.colourCard(d)}${B.length ? '' : `<div class="tile wide">${sacks(2)}<span><b>Every bean is imported</b><small>${esc(one(d.growing, 110))}</small></span></div>`}${B.length ? head(`${B.length} ${B.length === 1 ? 'label' : 'labels'} to read`, held, B.length) : '<h2>Two labels from the shops</h2>'}<div class="grid3">${Labels.list(
        d,
      )
        .map((b, i) =>
          Labels.tile(
            d,
            b,
            i,
            SHAPES[b.shape],
            B.length && seen(d, 'b' + i),
            d.r?.beans?.[b.n]?.notes ? dots(d.r.beans[b.n].notes) : '',
          ),
        )
        .join('')}</div>
    ${d.regions?.length ? `${head('Where it grows')}<p class="note">Tap a mountain to light up its coffee slopes on the map.</p><div id="pk"></div><div id="rg"></div>` : ''}${farmPics(d)}<h2>Fact packs</h2>${packs(d, ['land', 'beans', 'nums'])}`;
    },
  ],
  recipes: [
    'Recipes',
    '<path d="M6 3h12l-1.5 17a1.5 1.5 0 01-1.5 1H9a1.5 1.5 0 01-1.5-1zM7 11c3-2 6 2 10 0"/>',
    (d) => {
      const L = (d.recipes || []).slice(),
        m = H.recipeOf(d);
      L.sort((a, b) => (b === m) - (a === m));
      const best = store.brews[d.iso];
      return `${banner(d, 'r', {
        nh: 0,
        th: `<div class="shelf">${L.slice(0, 4)
          .map((r) => cup3(d, r))
          .join('')}</div>`,
      })}${tale(d, 'drink')}${quest(d, 'brew', best ? `Best brew so far: ${best}` : 'Brew the local cup, score 40 or more', 5, Math.round((best || 0) / 20), ['Choose', 'brew'])}${head(
        `${L.length} ${L.length === 1 ? 'drink' : 'drinks'}`,
        count(
          d,
          L.map((r) => 'r:' + r.id),
        ),
        L.length,
      )}<div class="grid2">${L.map((r) => `<button class="dr ${seen(d, 'r:' + r.id) ? 'seen' : ''}" data-do="recipe" data-v="${esc(r.id)}">${picOf(d, r.id) || cup3(d, r)}<b>${esc(H.short(r.n, 34))}</b><small>${esc(wayName(riteOf(d, r)))}</small>${r === m ? '<small class="ribbon">Suggested</small>' : ''}</button>`).join('')}</div>${packs(d, ['money']) ? `<h2>Fact packs</h2>${packs(d, ['money', 'rules', 'words'])}` : ''}`;
    },
  ],
  places: [
    'Places',
    '<path d="M12 21s7-6.5 7-11.5a7 7 0 10-14 0C5 14.5 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>',
    (d) => {
      const P = d.places || [],
        T = Object.keys(TYPE).filter((t) => P.some((p) => p.t === t)),
        v = P.filter((p) => (store.places?.[d.iso] || []).includes(p.id)).length;
      return `${banner(d, 'p', { town: 0.12, nh: 12 })}${tale(d, 'cafe')}${quest(d, 'place', `Look into ${Math.min(3, P.length)} places`, Math.min(3, P.length), v)}${head(`${P.length} ${P.length === 1 ? 'place' : 'places'} to try`, v, P.length)}<div class="types"><button data-do="type" data-v="" aria-pressed="true">All</button>${T.map((t) => `<button data-do="type" data-v="${t}" aria-pressed="false" style="--c:${TYPE[t][1]}"><i></i>${TYPE[t][0]}</button>`).join('')}</div>${hasPlaces(d) ? '<p class="note" style="margin-bottom:10px">The paintings are AI made. They show the kind of place, not the place itself.</p>' : ''}<div id="plist"></div><h2>Fact packs</h2>${packs(d, ['look', 'cafes', 'money', 'shops'])}`;
    },
  ],
  tools: [
    'Tools',
    '<path d="M7 9h9l-1 11H8zM7 9L5 5M16 11h2.5a2 2 0 010 5H15.5M9 5h5"/>',
    (d) => {
      const T = d.tools || [],
        K = kit(d.ritual.k)
          .filter((k) => !T.some((t) => t.m === k))
          .slice(0, 6);
      return `${banner(d, 't', {
        nh: 0,
        th: `<div class="shelf">${T.slice(0, 4)
          .map((t) => th('t:' + lk(t)))
          .join('')}</div>`,
      })}${tale(d, 'tool')}${quest(d, 'tool', 'Pick up one instrument', 1, 0)}${head(
        'Instruments',
        count(
          d,
          T.map((_, i) => 't' + i),
        ),
        T.length,
      )}<div class="grid2">${T.map((t, i) => `<button class="tool ${seen(d, 't' + i) ? 'seen' : ''}" data-go="/${d.iso}/tool/${i}" data-learn="${lk(t)}|${i}">${picOf(d, t.n) || th('t:' + lk(t))}<b>${esc(t.n)}</b><small>${esc(one(t.use, 62))}</small></button>`).join('')}</div>${K.length ? `<h2>Also on the bench</h2><div class="minis">${K.map((k) => `<button data-do="learn" data-learn="${k}"><i>${th('t:' + k)}</i>${esc(learn(k)[0])}</button>`).join('')}</div>` : ''}<div class="row" style="margin-top:16px"><button class="btn go" data-go="/${d.iso}/brew">${H.ico('brew')}Use them to brew</button></div>`;
    },
  ],
  customs: [
    'Customs',
    '<path d="M4 5h16v11h-8l-5 4v-4H4z"/>',
    (d) => {
      const Wd = d.words || [],
        Cc = d.customs || [],
        F = d.fests || [],
        sp = canSay(d.lang);
      return `${banner(d, 'c', { nh: 5, town: 0.45 })}${invite(d)}${tale(d, 'moment')}${
        Cc.length
          ? `${head(
              'House rules',
              count(
                d,
                Cc.map((_, i) => 'c' + i),
              ),
              Cc.length,
            )}<div class="grid2">${Cc.map((c, i) => flip(d, 'c' + i, `${slot('c', i)}<strong>${esc(c.n)}</strong>`, esc(c.d), 'rule act1')).join('')}</div>`
          : ''
      }${Wd.length > 3 ? `${quest(d, 'word', 'Match each word to its meaning', 4, 0)}<div class="words" id="match"></div>` : ''}
    ${Wd.length ? `${head('Say it', 0, 0)}<div class="talk">${Wd.map((w, i) => `<div class="bubble ${i % 2 ? 'r' : ''}"><b>${esc(w.n)}</b><span>${esc(w.d)}</span>${sp ? `<button class="say" data-do="say" data-v="${esc(w.n)}" aria-label="Hear ${esc(w.n)}">${H.ico('on')}</button>` : ''}</div>`).join('')}</div>` : ''}
    ${F.length ? `<h2>Festivals</h2><div class="fcards">${F.map((f, i) => `<article class="fcard">${slot('f', i)}<div class="leafy"><small>${f.m ? month(f.m - 1) : 'Date'}</small><b>${esc(`${f.when || ''} ${f.n}`.match(/\b(19|20)\d\d\b/)?.[0] || (f.m ? 'yearly' : 'varies'))}</b></div><div class="ftx"><strong>${esc(f.n)}</strong><small>${esc([f.city, f.when].filter(Boolean).join(', '))}</small>${more('What happens', `<p>${esc(f.d || '')}</p>${d.r?.fests?.[f.n]?.[0] ? `<p class="sight"><b>What you would see</b>${esc(d.r.fests[f.n][0])}</p>` : ''}${H.src(f.src)}`)}</div></article>`).join('')}</div>` : ''}
    <h2>Fact packs</h2>${packs(d, ['rules', 'look', 'words', 'fests', 'story'])}
    ${more('Where this comes from', [...new Set([...Cc, ...Wd].map((c) => c.src).filter(Boolean))].map((u) => H.src(u, 'Source')).join('<br>') || '<p>No links recorded.</p>')}`;
    },
  ],
  visit: [
    'Visit',
    '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V5h6v3M4 13h16"/>',
    (d) => {
      const L = H.order(H.mine(d.iso)),
        W = H.W.c[d.iso],
        h = Array(12).fill(0),
        F = Array(12).fill(0);
      store.trip = [...store.trip.filter((p) => p.iso !== d.iso), ...L];
      (d.regions || []).forEach((r) => r.months?.forEach((m) => h[m - 1]++));
      (d.fests || []).forEach((f) => f.m && F[f.m - 1]++);
      let km = 0;
      for (let i = 1; i < L.length; i++) if (L[i].lat != null && L[i - 1].lat != null) km += H.dist(L[i - 1], L[i]);
      const G = L.filter((p) => p.lat != null),
        url =
          G.length > 1
            ? `https://www.google.com/maps/dir/?api=1&origin=${G[0].lat},${G[0].lon}&destination=${G.at(-1).lat},${G.at(-1).lon}${
                G.length > 2
                  ? '&waypoints=' +
                    G.slice(1, -1)
                      .slice(0, 9)
                      .map((p) => p.lat + ',' + p.lon)
                      .join('%7C')
                  : ''
              }`
            : null,
        best = (d.places || []).filter((p) => !p.closed && !H.inTrip(p.id)).slice(0, 4),
        full = (p) => d.places.find((q) => q.id === p.id) || p,
        any = h.some(Boolean) || F.some(Boolean);
      return `<div class="ticket" style="--c:${colours(d.iso).find((c) => c !== '#f7efdb') || C.cherry}"><div class="tpic">${has(d, 'landmark') ? pic(d, 'landmark', 'b-landmark', 1) + made(d, 'landmark') : postcard(d.iso, d, H.look(d.iso), { k: 'v', lat: W.lat, h: 150 }) + back(d, 'landmark')}</div><div class="stub"><div><small>Coffee trip to</small><b class="show">${esc(d.name)}</b></div><div><small>Stops</small><b class="num">${L.length}</b></div><div><small>Between them</small><b class="num">${km ? fmt(Math.round(km)) + ' km' : '0 km'}</b></div></div></div>
    ${L.length ? `<ol class="board">${L.map((p, i) => `<li><span class="n">${i + 1}</span><button data-do="place" data-v="${esc(p.id)}">${shop(d.iso, full(p), W.lat, d.sub)}<b>${esc(p.n)}</b><small>${esc(p.city || '')}</small></button><button class="x" data-do="untrip" data-v="${esc(p.id)}" aria-label="Remove ${esc(p.n)}">${H.ico('x')}</button></li>`).join('')}</ol><div class="row">${url ? `<a class="btn sm go" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Route in Google Maps</a>` : ''}<button class="btn sm line" data-do="kml">Save map file</button><button class="btn sm line" data-do="txt">Save as text</button></div>` : `<h2>Pick your first stop</h2><div class="grid2">${best.map((p) => card(d, p)).join('')}</div>`}
    ${any ? `<h2>When to go</h2>${wheel(h, F, sprig(d.iso, d.grows, 30))}<div class="key" style="justify-content:center"><span><i style="background:${C.cherry}"></i>Harvest</span><span><i style="background:${C.gold}"></i>Festival</span></div><p class="note" style="text-align:center;margin-top:6px">Check months before you book. They are the least certain part of this data.</p>` : ''}
    <h2>In your pocket</h2><div class="grid2">${d.prices?.[0] ? `<div class="tile">${glyph('coin')}<b>${esc(d.prices[0].p)}</b><small>${esc(one(d.prices[0].n, 50))}${d.prices[0].y ? ', ' + esc(d.prices[0].y) : ''}</small></div>` : ''}${d.words?.[0] ? `<div class="tile">${glyph('talk')}<b>${esc(d.words[0].n)}</b><small>${esc(one(d.words[0].d, 60))}</small></div>` : ''}${d.customs?.[0] ? `<div class="tile tsc">${slot('c', 0)}<b>${esc(d.customs[0].n)}</b><small>${esc(one(d.customs[0].d, 80))}</small></div>` : ''}${d.capital ? `<div class="tile">${glyph('bed')}<b>${esc(d.capital)}</b><small>A good place to start</small></div>` : ''}</div>
    ${d.roasters?.length ? `<h2>Bring beans home</h2><div class="grid2">${d.roasters.map((r, i) => `<div class="bag" style="--c:${colours(d.iso)[i % colours(d.iso).length] === '#f7efdb' ? '#8a4a24' : colours(d.iso)[i % colours(d.iso).length]}"><svg viewBox="0 0 100 34" aria-hidden="true"><path d="M8 34V12L16 3H84L92 12V34Z" fill="var(--c)"/><path d="M8 12H92" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><circle cx="50" cy="23" r="4" fill="#fff" fill-opacity=".7"/></svg><b>${esc(r.n)}</b><small>${esc(r.city || '')}</small>${H.safe(r.web) ? `<a class="src" href="${H.safe(r.web)}" target="_blank" rel="noopener noreferrer">Website</a>` : ''}</div>`).join('')}</div>` : ''}`;
    },
  ],
};

export const card = (d, p) =>
  `<button class="pl ${(store.places?.[d.iso] || []).includes(p.id) ? 'seen' : ''}" data-do="place" data-v="${esc(p.id)}">${picPlace(d, p) || shop(d.iso, p, H.W.c[d.iso].lat, d.sub)}<b>${esc(p.n)}</b><small><i style="background:${TYPE[p.t][1]}"></i>${esc(p.city || p.kind || '')}${p.closed ? ' (closed)' : ''}</small></button>`;
export function region(d, i) {
  const r = d.regions[i];
  if (!r) return '';
  const m = Array(12).fill(0);
  r.months?.forEach((k) => (m[k - 1] = 1));
  const cup = (r.cup || '')
    .split(/[,;]\s*|\band\b/)
    .map((s) => s.trim().replace(/\.$/, ''))
    .filter((s) => s && s.length < 30)
    .slice(0, 5);
  return `<article class="reg"><h3>${esc(r.n)}</h3><div class="regr">${r.months?.length ? wheel(m, Array(12).fill(0), `<text y="4" text-anchor="middle" font-size="11" font-weight="600">Harvest</text>`) : ''}<div><b class="num">${esc(r.alt || '')}</b>${cup.length && !d.r?.regions?.[r.id]?.taste?.notes ? `<div class="chips">${cup.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>` : ''}${r.vars ? `<p><small>Beans</small> ${esc(r.vars)}</p>` : ''}${r.proc ? `<p><small>Process</small> ${esc(r.proc)}</p>` : ''}${!r.months?.length && r.harvest ? `<p><small>Harvest</small> ${esc(r.harvest)}</p>` : ''}${r.near ? `<p><small>Nearest town</small> ${esc(r.near)}</p>` : ''}</div></div>${record(d, d.r?.regions?.[r.id]?.taste, H, { title: 'In the cup', short: 1 })}${r.visit ? `<p>${esc(r.visit)}</p>` : ''}<div class="row"><button class="btn go sm" data-go="/${d.iso}/farm/${i}">Visit this region</button></div><p class="note">${r.rough ? 'Its exact position is not known, so it is not on the map. ' : ''}Check harvest months before you travel.</p>${H.src(r.src)}${real(d, (q) => q.k === 'region' && q.what === r.n, 'In a photograph')}</article>`;
}
// what the drink tastes like, in the words of its source
export const tasteOf = (d, r) => {
  const x = d.r?.drinks?.[r?.id];
  return x?.taste
    ? `<div class="taste"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 14h20v8a9 9 0 01-9 9h-2a9 9 0 01-9-9z" fill="#5a2a14"/><path d="M28 16h3a4 4 0 010 8h-3.5" fill="none" stroke="#5a2a14" stroke-width="2.6"/><path d="M14 10c-2-3 2-4 0-7M20 10c-2-3 2-4 0-7" fill="none" stroke="#a5743c" stroke-width="2.2" stroke-linecap="round"/><path d="M6 35h25" stroke="#5a2a14" stroke-width="2.6" stroke-linecap="round"/></svg><p><small>How it tastes</small>${esc(x.taste)}</p></div>`
    : '';
};
const TOPN = {
  scoop: 'Ice cream',
  egg: 'Egg cream',
  whip: 'Whipped coffee',
  cream: 'Whipped cream',
  butter: 'Butter',
  float: 'Floating cream',
  milk: 'Milk foam',
  foam: 'Foam',
  crema: 'Crema',
};
export function legend(o) {
  // everything in the picture, from the top of the cup to the bottom
  const L = [];
  (o.x || []).forEach(([k, n, w]) =>
    L.push([
      {
        stick: '#a3542a',
        beans: '#3a1c0e',
        mint: '#4f8a3a',
        rue: '#7d9a6a',
        leaf: '#4f8a3a',
        cherry: '#b3122a',
        berries: '#9a1c3e',
        jelly: '#1b0a05',
        coal: '#ff7a2a',
        raisin: '#2a1520',
        cheese: '#f7e7bd',
      }[k] ||
        { lime: '#7fae3a', orange: '#ea8a24' }[w] ||
        '#efc93a',
      n || k,
    ]),
  );
  (o.d || []).forEach(([, c, n]) => n && L.push([c, n]));
  if (o.t && TOPN[o.t[0]]) L.push([o.t[1], o.tn || TOPN[o.t[0]]]);
  if (o.i) L.push(['#dff1f5', o.i === 'slush' ? 'Blended ice' : o.i === 'crushed' ? 'Crushed ice' : 'Ice']);
  [...o.L].reverse().forEach(([c, , n]) => L.push([c, n || 'Coffee']));
  if (o.g) L.push(['#170904', 'Grounds, left at the bottom']);
  const seen = new Set();
  return L.filter(([, n]) => !seen.has(n) && seen.add(n));
}
export function recipe(d, r, bare) {
  const o = spec(d, r),
    x = d.r?.drinks?.[r.id],
    S = steps(r.how),
    I = r.ing
      ? r.ing
          .split(/[;,](?![^(]*\))/)
          .map((t) => t.trim().replace(/\.$/, ''))
          .filter(Boolean)
      : [],
    from = [...new Set([r.src, ...Rich.from(d, [x?.s || []])].filter(Boolean))];
  return `${bare ? '' : `<button class="btn sm line" data-do="tab" data-v="recipes">${H.ico('back')}All drinks</button><h2 class="bigt">${esc(r.n)}</h2>`}${!bare && picOf(d, r.id) ? `<figure class="serv ptg">${picOf(d, r.id)}${tag(d, slotOf(d, r.id))}</figure><h3>What is in the cup</h3>` : ''}<figure class="serv">${wide3(d, r)}</figure>${x?.look ? `<p class="look"><small>How it comes to the table</small>${esc(x.look)}</p>` : ''}<ul class="lays">${legend(
    o,
  )
    .map(([c, n]) => `<li><i style="background:${c}"></i>${esc(n)}</li>`)
    .join(
      '',
    )}</ul>${bare ? '' : tasteOf(d, r) + real(d, (q) => q.k === 'recipe' && q.what === r.n, 'In a photograph')}${o.w?.length ? `<h3>Beside the cup</h3><div class="beside">${o.w.map(([k, n]) => `<span>${side3(d, k, n)}<b>${esc(n)}</b></span>`).join('')}</div>` : ''}${I.length ? `<h3>What goes in</h3><div class="chips">${I.map((t) => `<span class="chip">${esc(t[0].toUpperCase() + t.slice(1))}</span>`).join('')}</div>` : ''}<h3>How it is made</h3><ol class="steps">${S.map(([g, t]) => `<li>${glyph(g)}<span>${esc(t)}</span></li>`).join('') || '<li><span>The method was not recorded.</span></li>'}</ol>${!bare ? `<div class="row"><button class="btn go" data-go="/${d.iso}/brew/${esc(r.id)}">${H.ico('brew')}Make this one</button></div>` : ''}<p class="note">${x?.look ? 'The picture is drawn from the description in the sources. Amounts are not exact.' : 'The picture is drawn from the recipe. How it is usually served is not on record.'}</p><p class="srcs">${from
    .slice(0, 4)
    .map((u) => H.src(u))
    .join(' ')}</p>`;
}
const PREC = {
  venue: 'The pin is on the place itself.',
  address: 'The pin is on the street address.',
  street: 'The pin is on the right street, not the door.',
  neighbourhood: 'The pin shows the neighbourhood only.',
  city: 'The pin shows the town only, so use the address.',
};
export function place(d, p) {
  const on = H.inTrip(p.id),
    hr = hours(p.hours),
    leg = [
      ['train', p.rail],
      ['bus', p.bus],
    ].filter((x) => x[1]);
  return `<button class="btn sm line" data-do="tab" data-v="places">${H.ico('back')}All places</button><div class="front">${picPlace(d, p) ? picPlace(d, p) + '<em class="made">AI painting of this kind of place</em>' : shop(d.iso, p, H.W.c[d.iso].lat, d.sub, 1)}</div>${weave(d.iso, d)}<h2 class="bigt">${esc(p.n)}</h2>${real(d, (q) => q.k === 'venue' && (q.for === p.id || q.what === p.n))}<p class="note"><span class="dot" style="background:${TYPE[p.t][1]}"></span>${esc([p.kind, p.city, p.since && 'since ' + p.since].filter(Boolean).join(', '))}${p.local ? '. ' + esc(p.local) : ''}</p>${p.closed ? '<p class="warn">This place has been reported closed.</p>' : ''}${p.why ? `<p class="lead">${esc(p.why)}</p>` : ''}
  <div class="bento">${p.order ? `<div class="tile wide order">${cup3(d, { id: p.id, n: p.order, ing: p.order, how: p.order })}<span><small>Order this</small><b>${esc(p.order)}</b></span></div>` : ''}${p.hours ? `<div class="tile ${hr ? '' : 'wide'}">${hr ? dial(hr) : glyph('clock')}<small>${esc(p.hours)}</small></div>` : ''}${p.addr ? `<div class="tile ${p.hours && hr ? '' : 'wide'}">${glyph('pin')}<small>${esc(p.addr)}</small></div>` : ''}${leg.length ? `<div class="tile wide line">${leg.map(([g, t]) => `<span>${glyph(g)}<small>${esc(t)}</small></span>`).join('')}</div>` : ''}</div>
  ${p.caution ? `<p class="warn">${esc(p.caution)}</p>` : ''}${p.said ? `<blockquote><small>Visitors say</small>${esc(p.said)}</blockquote>` : ''}<div class="row"><button class="btn ${on ? 'line' : 'go'}" data-do="trip" data-v="${esc(p.id)}">${on ? 'Take off my trip' : 'Add to my trip'}</button>${H.safe(p.map) ? `<a class="btn line" href="${H.safe(p.map)}" target="_blank" rel="noopener noreferrer">Open map</a>` : ''}${H.safe(p.web) ? `<a class="btn line" href="${H.safe(p.web)}" target="_blank" rel="noopener noreferrer">Website</a>` : ''}</div>${p.reach ? more('How to get there', `<p>${esc(p.reach)}</p>`) : ''}<p class="note" style="margin-top:12px">${p.x == null ? 'This place lies outside the part of the country on the map.' : PREC[p.prec] || ''} ${p.g === 'C' ? 'It rests on one light source, so confirm it is open first.' : 'Hours change, so check before you go.'}</p>${H.src(p.src)}`;
}
export { peaks };
