// The coffee bag: everything you have made, held, met and learned. It is always on screen, and it
// cheers you on.
// It watches the saved game. Whenever something new turns up there, the bag gains it, whoever
// earned it.
import { $, $$, esc, fmt, calm } from '../engine/core.js';
import { store, onChange } from '../engine/store.js';
import { th, thumbs } from '../art/card-pictures.js';
import { learn } from '../brewing/tool-notes.js';
import * as Signs from '../art/emblems.js';
import { front } from '../world/postcard-mystery.js';
import { painted } from '../country/emblem-cards.js';
// where a nudge leads: a page of the country, or a page of its own
const way = (at, v) => (v[0] === '@' ? '/' + v.slice(1) : `/${at}/${v === 'farm' ? 'beans' : v}`);

const S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const ICO = {
  bag: '<path d="M8.5 7.5C5 10 3.5 13 3.5 16.5 3.5 19.5 5.5 21 12 21s8.5-1.5 8.5-4.5c0-3.5-1.5-6.5-5-9z"/><path d="M8.5 7.5L7 3.5c3.3 1.3 6.7 1.3 10 0l-1.5 4z"/><ellipse cx="12" cy="14.5" rx="2.3" ry="3.2" transform="rotate(28 12 14.5)"/>',
  cup: '<path d="M4 9h13v5a6 6 0 01-6 6h-1a6 6 0 01-6-6zM17 10.5h1.5a2.5 2.5 0 010 5H17M8 3v3M12.5 3v3"/>',
  tool: '<path d="M7 9h9l-1 11H8zM7 9L5 5M16 11h2.5a2 2 0 010 5H15.5M9 5h5"/>',
  bean: '<ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(28 12 12)"/><path d="M15.5 4.5c-4.5 5 1.5 9-6.5 15"/>',
  place: '<path d="M12 21s7-6.5 7-11.5a7 7 0 10-14 0C5 14.5 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>',
  fact: '<path d="M12 3a6 6 0 00-3.5 10.9V17h7v-3.1A6 6 0 0012 3zM9.5 20.5h5"/>',
  land: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>',
  farm: '<path d="M5 20C4 10 10 4 20 4c0 10-6 16-15 16zM5 20l8-9"/>',
  seal: '<circle cx="12" cy="10" r="6"/><path d="M8.5 15L7 21l5-2.5L17 21l-1.5-6"/>',
  stamp: '<path d="M9 13V9a3 3 0 116 0v4h3v4H6v-4zM6 20.5h12"/>',
  trip: '<path d="M5 8h14v12H5zM9 8V5h6v3"/>',
  visit: '<path d="M5 21V4.5L16 3v18M3 21h18M16 6h3v15"/><circle cx="12.5" cy="12.5" r="1.1"/>',
  card: '<path d="M3 5.5h18v13H3zM12.5 8v8M15 12.5h4M15 15h4"/><path d="M16 8h3v2.5h-3zM5 14l2-3 2 2.5 1-1"/>',
  day: '<circle cx="12" cy="11" r="4"/><path d="M12 2.5v2M4 11h2M18 11h2M6.3 5.3l1.4 1.4M17.7 5.3l-1.4 1.4M3 18.5h18M7 21.5h10"/>',
  sketch: '<path d="M5 3.5h11l3 3V20.5H5zM8 3.5V20.5"/><path d="M11 15.5l1-3 4.5-4.5 2 2-4.5 4.5z"/>',
};
const ico = (k) => `<svg viewBox="0 0 24 24" ${S} aria-hidden="true">${ICO[k]}</svg>`;
const KIND = {
  cup: ['Cups brewed', 'cup', 'cups'],
  tool: ['Instruments', 'instrument', 'instruments'],
  bean: ['Coffee labels', 'coffee label', 'coffee labels'],
  place: ['Places', 'place', 'places'],
  fact: ['Facts', 'fact', 'facts'],
  land: ['Countries', 'country', 'countries'],
  farm: ['Farms picked', 'farm', 'farms'],
  seal: ['Seals', 'seal', 'seals'],
  stamp: ['Stamps', 'stamp', 'stamps'],
  trip: ['Trip list', 'place to visit', 'places to visit'],
  sketch: ['Field sketches', 'field sketch', 'field sketches'],
  card: ['Postcards', 'postcard', 'postcards'],
  visit: ['House visits', 'house visit', 'house visits'],
  day: ['Days lived', 'day lived', 'days lived'],
};
const STEP = {
  cup: [1, 3, 8, 20, 50, 100],
  tool: [1, 5, 15, 40, 80, 120],
  bean: [1, 3, 5, 7, 9],
  place: [1, 5, 20, 60, 150, 400],
  fact: [1, 20, 60, 150, 400, 1000],
  land: [1, 5, 15, 40, 100, 197],
  farm: [1, 3, 8, 20, 50],
  seal: [1, 5, 15, 40, 100, 400],
  stamp: [1, 3, 10, 25, 75, 197],
  trip: [1, 3, 10, 25],
  sketch: [1, 5, 15, 40, 100, 190],
  card: [1, 5, 15, 40, 100, 197],
  visit: [1, 3, 8, 20, 60, 197],
  day: [1, 3, 8, 20, 60, 197],
};
// what the bag says, by how many you have. The last line that fits is used, and lines between steps
// take turns.
const YAY = {
  cup: {
    1: 'Your first cup. You are a brewer now.',
    2: 'Two cups in. Your hands are learning.',
    3: 'Three cups, three chances to get it right. Good work.',
    5: 'Five cups. The kitchen smells wonderful.',
    8: 'Eight cups. You could open a small café.',
    20: 'Twenty cups. People would queue for this.',
    50: 'Fifty cups. That is real practice.',
    100: 'One hundred cups. A master at work.',
    more: ['Another good cup made by you.', 'Steady hands. Keep going.', 'Each cup teaches you something.'],
  },
  tool: {
    1: 'Your first instrument. The shelf has begun.',
    5: 'Five instruments. You are starting to see how they relate.',
    15: 'Fifteen instruments. That is a proper collection.',
    40: 'Forty instruments. A museum would be pleased.',
    80: 'Eighty instruments. Astonishing.',
    more: [
      'Another one you would recognise anywhere.',
      'Well spotted. On the shelf it goes.',
      'Your shelf is filling up nicely.',
    ],
  },
  bean: {
    1: 'Your first label. Everything starts here.',
    3: 'Three kinds of coffee. You can tell them apart now.',
    5: 'Five kinds of coffee. Few people can say that.',
    9: 'Nine kinds of coffee. Superb.',
    more: ['A new label in the bag.', 'You read labels like a trader.'],
  },
  place: {
    1: 'Your first café. One for the travel diary.',
    5: 'Five places. A trip is taking shape.',
    20: 'Twenty places. You know where to go.',
    60: 'Sixty places. You could write the guide.',
    more: ['Worth knowing about.', 'Another door you could walk through one day.'],
  },
  fact: {
    1: 'Your first fact. Try it on a friend.',
    20: 'Twenty facts. You are good company at breakfast.',
    60: 'Sixty facts. You would win the quiz.',
    150: 'One hundred and fifty facts. Very impressive.',
    400: 'Four hundred facts. A walking library.',
    more: [],
  },
  land: {
    2: 'Your first landing. The world is open.',
    5: 'Five countries. You are a real traveller.',
    15: 'Fifteen countries. The plane knows the way.',
    40: 'Forty countries. What a journey.',
    100: 'One hundred countries. More than half the world.',
    197: 'Every country in the world. Unbelievable.',
    more: ['A new kitchen to look around in.', 'Good landing. Go and explore.'],
  },
  farm: {
    1: 'Your first full basket. That was honest work.',
    3: 'Three farms picked. Your basket is never empty.',
    8: 'Eight farms. The growers know your name.',
    more: ['A full basket of red cherries. Well picked.'],
  },
  seal: {
    1: 'Your first seal. Two more earn the stamp.',
    5: 'Five seals. You are on your way.',
    15: 'Fifteen seals. Lovely progress.',
    40: 'Forty seals. You do not skip steps.',
    more: ['Another seal, well earned.', 'You are getting to know this country.'],
  },
  stamp: {
    1: 'Your first stamp. The passport is no longer empty.',
    3: 'Three stamps. You have the travel habit.',
    10: 'Ten stamps. A well used passport.',
    25: 'Twenty-five stamps. Remarkable.',
    more: ['A new stamp. You know this country now.'],
  },
  sketch: {
    1: 'Your first field sketch. The book is no longer empty.',
    5: 'Five animals spotted. You have a patient eye.',
    15: 'Fifteen sketches. A naturalist would be proud.',
    40: 'Forty sketches. This is a real field guide.',
    100: 'One hundred sketches. Remarkable.',
    more: [
      'A new page for your sketchbook. Well spotted.',
      'You see what others walk past.',
      'Quiet feet and sharp eyes. Good work.',
    ],
  },
  card: {
    1: 'Your first postcard. It found its way home.',
    5: 'Five postcards. You read a landscape well.',
    15: 'Fifteen postcards. The post office knows you.',
    40: 'Forty postcards. Quite a collection.',
    100: 'One hundred postcards. The world is getting small.',
    more: ['Another card is home.', 'You know your way around the map.', 'Well found.'],
  },
  visit: {
    1: 'Your first house visit. You were good company.',
    3: 'Three houses. Word is getting around.',
    8: 'Eight houses. You know when to stay and when to go.',
    20: 'Twenty houses. You are at home anywhere.',
    60: 'Sixty houses. A diplomat could learn from you.',
    197: 'A guest in every country of the world. Extraordinary.',
    more: ['Another door is open to you.', 'They will remember you there.', 'Good manners travel well.'],
  },
  day: {
    1: 'Your first whole day, from the first cup to the last.',
    3: 'Three days, three rhythms. You feel the difference now.',
    8: 'Eight days lived. You know who drinks early and who drinks late.',
    20: 'Twenty days lived. No clock can surprise you.',
    60: 'Sixty days lived. Two months of the world’s coffee.',
    197: 'A day in every country of the world. Extraordinary.',
    more: [
      'Another day well spent.',
      'You kept their hours from morning to night.',
      'Every country has its own hour for coffee.',
    ],
  },
  trip: { 1: 'Saved for a real trip. Go and see it one day.', more: ['Saved. Your trip is growing.'] },
};
const ORDER = [
  'stamp',
  'card',
  'sketch',
  'visit',
  'day',
  'cup',
  'farm',
  'seal',
  'bean',
  'tool',
  'land',
  'place',
  'trip',
  'fact',
];
let H, last, ses;
const KEY = 'coffee-session';
// ---- what is in the bag
const all = () => {
  const flat = (o, f = () => true) => Object.entries(o || {}).flatMap(([i, L]) => L.filter(f).map((k) => i + ' ' + k));
  return {
    cup: Array.from({ length: store.cups || 0 }, (_, i) => i),
    tool: Object.keys(store.tools || {}),
    bean: Object.keys(store.beans || {}),
    place: flat(store.places),
    fact: flat(store.seen, (k) => k.startsWith('f:')),
    land: store.visited || [],
    farm: store.farms || [],
    seal: flat(store.seals),
    stamp: Object.keys(store.stamps || {}),
    trip: (store.trip || []).map((p) => p.id),
    sketch: Object.keys(store.sketch || {}),
    card: Object.keys(store.cards || {}),
    visit: Object.keys(store.guest || {}),
    day: Object.keys(store.days || {}),
  };
};
const shown = ['cup', 'tool', 'bean', 'place', 'fact'],
  sum = (c) =>
    shown.reduce((a, k) => a + c[k].length, 0) +
    c.stamp.length +
    c.farm.length +
    c.sketch.length +
    c.visit.length +
    c.card.length +
    c.day.length;
const keep = () => {
  try {
    sessionStorage.setItem(KEY + H.test, JSON.stringify(ses));
  } catch {
    // fine without it
  }
};
const fresh = () => ({ t: Date.now(), km: store.km || 0, xp: store.xp || 0, log: [] });
export function init(o) {
  H = o;
  H.test = /[?&]test\b/.test(location.search) ? '-test' : '';
  try {
    ses = JSON.parse(sessionStorage.getItem(KEY + H.test));
  } catch {
    // new session
  }
  ses ||= fresh();
  last = all();
  onChange(look);
}
export const line = (k, n) => {
  const Y = YAY[k];
  return Y[n] || (Y.more.length ? Y.more[n % Y.more.length] : '');
};
function look() {
  // compare the saved game with a moment ago
  const now = all(),
    gain = [];
  if (!store.started && !now.cup.length && now.land.length <= 1 && last.land.length > 1) {
    ses = fresh();
    last = now;
    keep();
    draw();
    return;
  }
  for (const k of ORDER) {
    const had = new Set(last[k]);
    for (const x of now[k])
      if (!had.has(x)) {
        const e = { k, ...H.label(k, x), t: Date.now() };
        ses.log.push(e);
        gain.push(e);
        if (k === 'farm' || k === 'place') (store.names ||= {})[x] = e.n;
      }
  }
  last = now;
  if (ses.log.length > 600) ses.log.splice(0, ses.log.length - 600);
  keep();
  draw();
  if (gain.length) tell(gain, now);
}
// ---- the bag in the top bar
export const button = () => {
  const c = all();
  return `<button class="sack" data-do="bag" aria-label="Your coffee bag. ${shown.map((k) => `${KIND[k][0]}: ${c[k].length}`).join('. ')}">${ico('bag')}<b>${sum(c)}</b>${shown.map((k) => `<span data-k="${k}" title="${KIND[k][0]}">${ico(k)}<i>${c[k].length}</i></span>`).join('')}</button>`;
};
function draw() {
  const b = $('.sack');
  if (!b) return;
  const c = all();
  b.children[1].textContent = sum(c);
  $$('span', b).forEach((s) => {
    const i = s.querySelector('i'),
      n = String(c[s.dataset.k].length);
    if (i.textContent !== n) {
      i.textContent = n;
      s.classList.remove('up');
      void s.offsetWidth;
      s.classList.add('up');
    }
  });
}
let hush = 0,
  busy = false;
const pend = []; // said one at a time, most important first
function next(ms) {
  const q = pend.shift();
  busy = !!q;
  if (q)
    setTimeout(() => {
      q.go();
      setTimeout(() => next(250), 3300);
    }, ms);
}
function place() {
  // beside the bag when there is room, under it when there is not
  const b = $('.sack'),
    c = $('#cheer');
  if (!b) return c.classList.remove('on');
  const r = b.getBoundingClientRect(),
    wide = innerWidth > 860,
    right = $('.bar .ico')?.getBoundingClientRect().left || innerWidth,
    cover =
      wide && document.body.dataset.screen === 'country' ? $('.sheet')?.getBoundingClientRect().left || right : right,
    room = cover - r.right - 24,
    u = !wide || room < 210;
  c.classList.toggle('under', u);
  c.style.left = u ? '' : r.right + 12 + 'px';
  c.style.maxWidth = u ? '' : Math.min(430, room) + 'px';
  c.style.top = u ? r.bottom + 8 + 'px' : r.top + 'px';
}
new MutationObserver(() => requestAnimationFrame(() => $('#cheer').classList.contains('on') && place())).observe(
  document.body,
  { attributes: true, attributeFilter: ['data-screen'] },
);
function tell(gain, now) {
  // one line of praise, and the thing itself flies into the bag
  const e = gain[0],
    n = now[e.k].length,
    first = YAY[e.k][n];
  if (e.k === 'fact' && !first) return;
  if (!first && ['place', 'land', 'trip'].includes(e.k) && Date.now() < hush) return;
  const go = () => {
    const b = $('.sack');
    if (!b) return;
    fly(e, b);
    const c = $('#cheer');
    c.innerHTML = `<b>${esc(e.n ? `${e.n} added` : `${n} ${KIND[e.k][n === 1 ? 1 : 2]}`)}</b><span>${esc(line(e.k, n))}</span>`;
    place();
    c.classList.add('on');
    hush = Date.now() + 5200;
    clearTimeout(tell.t);
    tell.t = setTimeout(() => c.classList.remove('on'), 4200);
  };
  pend.push({ k: e.k, go });
  if (pend.length > 3) {
    pend.sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k));
    pend.length = 3;
  }
  if (!busy) next(e.k === 'stamp' ? 2600 : 450);
}
function fly(e, b) {
  if (calm) return;
  const r = b.getBoundingClientRect(),
    d = document.createElement('div');
  d.className = 'flyer';
  d.innerHTML = e.th ? th(e.th) : `<i>${ico(e.k)}</i>`;
  document.body.append(d);
  thumbs(d);
  d.animate(
    [
      { transform: `translate(${innerWidth / 2 - 36}px,${innerHeight * 0.5}px) scale(.3)`, opacity: 0 },
      { transform: `translate(${innerWidth / 2 - 36}px,${innerHeight * 0.42}px) scale(1.25)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${r.left + 4}px,${r.top - 12}px) scale(.35)`, opacity: 0.9 },
    ],
    { duration: 950, easing: 'cubic-bezier(.5,0,.3,1)' },
  ).onfinish = () => {
    d.remove();
    b.classList.remove('gulp');
    void b.offsetWidth;
    b.classList.add('gulp');
  };
}
// ---- the open bag
const tiers = (k, n) => {
  const T = STEP[k],
    got = T.filter((t) => n >= t).length,
    next = T[got],
    from = T[got - 1] || 0;
  return { got, all: T.length, next, f: next ? (n - from) / (next - from) : 1 };
};
const ago = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ago`;
};
const NUDGE = {
  cup: ['Brew your first cup. It takes about a minute.', 'Brew a cup', 'brew'],
  tool: ['Pick up an instrument to see how it works.', 'See the tools', 'tools'],
  bean: ['Read a label and follow one coffee from branch to roast.', 'See the labels', 'beans'],
  place: ['Look inside a café or a market.', 'See the places', 'places'],
  farm: ['Fill one basket with ripe cherries.', 'Find a farm', 'farm'],
  fact: ['Open a pack of facts in any country.', 'Open a pack', 'about'],
  sketch: ['An animal lives on every map. Spot it and it is inked into your sketchbook.', 'Look on the map', 'about'],
  visit: ['Knock on a door and be the guest for a few minutes.', 'Be the guest', 'guest'],
  day: ['Drag the sun across the sky and see when people drink coffee.', 'Live a day', 'about'],
  card: ['A postcard came without a country on it. Find out where it was posted.', 'Play Postcard mystery', '@routes'],
};
function praise(c) {
  const n = ses.log.length,
    cups = ses.log.filter((e) => e.k === 'cup').length,
    best = Math.max(0, ...ses.log.map((e) => (e.k === 'cup' && e.v) || 0)),
    kind = ses.log.find((e) => e.k === 'visit' && e.v >= 100);
  if (!n) return 'Your bag is ready. Land somewhere and put the first thing in it.';
  if (best >= 90) return `You brewed a cup worth ${best} out of 100. That is skill, not luck.`;
  if (kind) return `The perfect ${kind.n.replace('Guest', 'guest')}, not one slip. You will be asked back.`;
  if (cups > 1) return `${cups} cups and ${n - cups} finds in one sitting. You are doing very well.`;
  if (n >= 40) return `${n} new things in one sitting. That is a wonderful run.`;
  if (n >= 12) return `${n} new things already. You are on a roll.`;
  return n === 1
    ? 'A good start. The first one is always the hardest.'
    : `${n} new things so far. Keep following your curiosity.`;
}
const near = (c) => {
  const L = ['cup', 'tool', 'bean', 'place', 'fact', 'farm', 'stamp', 'sketch', 'visit', 'day', 'card']
    .map((k) => ({ k, n: c[k].length, ...tiers(k, c[k].length) }))
    .filter((x) => x.next)
    .sort((a, b) => (a.next - a.n) / Math.sqrt(a.next) - (b.next - b.n) / Math.sqrt(b.next));
  return L[0];
};
export async function open() {
  const c = all(),
    at = store.at,
    isos = (L) => [...new Set(L)],
    D = {},
    over = $('#over'),
    T = await H.toolIndex();
  await Signs.load();
  const made = Object.entries(store.made || {})
      .slice(-10)
      .reverse(),
    pl = c.place.slice(-10).reverse();
  await Promise.all(
    isos([
      ...ses.log
        .filter((e) => e.rk)
        .slice(-14)
        .map((e) => e.rk.slice(0, 2)),
      ...made.map((m) => m[0].slice(0, 2)),
      ...pl.map((p) => p.slice(0, 2)),
    ]).map(async (i) => {
      try {
        D[i] = await H.get(i);
      } catch {
        // shown without a picture
      }
    }),
  );
  const rec = (k) => D[k.slice(0, 2)]?.recipes?.find((r) => r.id === k.slice(2)),
    beans = (v) =>
      `<em class="cupsv" aria-label="Best score ${v}">${[40, 70, 90].map((q) => `<i class="${v >= q ? 'on' : ''}"></i>`).join('')}</em>`;
  const shelf = (k, items, more = '') => {
    const n = c[k].length,
      t = tiers(k, n),
      N = NUDGE[k];
    return `<section class="shelfb" data-k="${k}"><header>${ico(k)}<h3>${KIND[k][0]}</h3><b>${fmt(n)}</b></header><div class="tier" role="img" aria-label="${t.got} of ${t.all} badges">${STEP[k].map((q, i) => `<i class="${i < t.got ? 'on' : ''}" style="--k:${i < t.got ? 1 : i === t.got ? t.f.toFixed(2) : 0}"></i>`).join('')}</div><p>${n ? (t.next ? `${esc(line(k, STEP[k][t.got - 1]).replace(/^[^.]*\. (?=.)/, ''))} ${fmt(t.next - n)} more for the next badge.` : 'Every badge earned. Magnificent.') : esc(N?.[0] || '')}</p>${items ? `<div class="things">${items}</div>${more}` : N ? `<button class="btn sm" data-go="${way(at, N[2])}">${N[1]}</button>` : ''}</section>`;
  };
  const nx = near(c),
    kinds = ['cup', 'visit', 'day', 'tool', 'bean', 'place', 'fact', 'farm', 'land', 'stamp', 'sketch', 'card'],
    cnt = (k) => ses.log.filter((e) => e.k === k).length,
    flown = Math.round((store.km || 0) - ses.km),
    pts = (store.xp || 0) - ses.xp,
    facts = {};
  c.fact.forEach((f) => {
    const i = f.slice(0, 2);
    facts[i] = (facts[i] || 0) + 1;
  });
  over.innerHTML = `<section class="modal bagm" role="dialog" aria-modal="true" aria-label="Your coffee bag"><button class="x" data-do="close" aria-label="Close">${H.ico('x')}</button><h1>Your coffee bag</h1><p class="praise">${esc(praise(c))}</p>
  <div class="now"><h2>This session</h2><ul class="tally">${kinds
    .filter((k) => cnt(k))
    .map((k) => `<li>${ico(k)}<b>${cnt(k)}</b><span>${KIND[k][cnt(k) === 1 ? 1 : 2]}</span></li>`)
    .join(
      '',
    )}${flown ? `<li>${ico('land')}<b>${fmt(flown)}</b><span>km flown</span></li>` : ''}${pts ? `<li>${ico('seal')}<b>${fmt(pts)}</b><span>points</span></li>` : ''}</ul>${
    ses.log.length
      ? `<ol class="did">${ses.log
          .filter((e) => e.k !== 'fact')
          .slice(-14)
          .reverse()
          .map(
            (e) =>
              `<li>${e.k === 'cup' ? ((r) => (r ? H.cup3(D[e.rk.slice(0, 2)], r) : `<i>${ico('cup')}</i>`))(e.rk && rec(e.rk)) : e.th ? th(e.th) : `<i>${ico(e.k)}</i>`}<span><b>${esc(e.n || KIND[e.k][1])}</b><small>${esc([e.s, ago(e.t)].filter(Boolean).join(', '))}</small></span></li>`,
          )
          .join('')}</ol>`
      : ''
  }</div>
  ${nx ? `<p class="near">${ico(nx.k)}<span><b>Closest badge</b>${fmt(nx.next - nx.n)} more ${KIND[nx.k][nx.next - nx.n === 1 ? 1 : 2]}. ${nx.next - nx.n === 1 ? 'You are one away.' : 'You can do it.'}</span></p>` : ''}
  <h2>Everything so far</h2><div class="shelves">${shelf(
    'cup',
    made
      .map(([k, v]) => {
        const i = k.slice(0, 2),
          r = rec(k);
        return `<button data-go="/${i}/brew/${esc(k.slice(2))}">${r ? H.cup3(D[i], r) : `<i>${ico('cup')}</i>`}<b>${esc(H.short(r?.n) || H.name(i))}</b>${beans(v)}</button>`;
      })
      .join(''),
  )}
  ${shelf(
    'tool',
    c.tool
      .slice(-10)
      .reverse()
      .map((k) => {
        const w = (T[k] || []).find((x) => store.visited.includes(x[0]));
        return `<button ${w ? `data-go="/${w[0]}/tool/${w[1]}"` : 'disabled'}>${th('t:' + k)}<b>${esc(w?.[2] || learn(k)[0])}</b></button>`;
      })
      .join(''),
  )}
  ${shelf('bean', c.bean.map((k) => `<button data-go="/${store.beans[k][0]}/beans">${th(`b:${k}:roast`)}<b>${esc(k[0].toUpperCase() + k.slice(1))}</b></button>`).join(''))}
  ${shelf(
    'place',
    pl
      .map((k) => {
        const i = k.slice(0, 2),
          p = D[i]?.places?.find((x) => x.id === k.slice(3));
        return p
          ? `<button data-go="/${i}/places" class="txt"><b>${esc(p.n)}</b><small>${esc([p.city, H.name(i)].filter(Boolean).join(', '))}</small></button>`
          : '';
      })
      .join(''),
  )}
  ${shelf(
    'fact',
    Object.entries(facts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(
        ([i, n]) =>
          `<button data-go="/${i}/about" class="txt"><b>${esc(H.name(i))}</b><small>${n} ${n === 1 ? 'fact' : 'facts'}</small></button>`,
      )
      .join(''),
  )}
  ${shelf(
    'farm',
    c.farm
      .slice(-8)
      .map(
        (k) =>
          `<span class="txt"><b>${esc(store.names?.[k] || k.replace(/^region:/, '').replace(/-/g, ' '))}</b></span>`,
      )
      .join(''),
  )}
  ${shelf(
    'sketch',
    c.sketch
      .slice(-10)
      .reverse()
      .map(
        (i) =>
          `<button data-do="sketch" data-v="${i}" class="skth">${painted(i, 'ani') || Signs.picture(i, 'ani', '', 1)}<b>${esc(Signs.title(i, 'ani'))}</b></button>`,
      )
      .join(''),
  )}
  ${shelf(
    'card',
    c.card
      .slice(-8)
      .reverse()
      .map(
        (i) =>
          `<button data-go="/journal/postcards/${i}" class="skth pcth">${front(i, { name: H.name(i) })}<b>${esc(H.name(i))}</b></button>`,
      )
      .join(''),
  )}
  ${shelf(
    'visit',
    c.visit
      .slice(-12)
      .reverse()
      .map(
        (i) =>
          `<button data-go="/${i}/guest" class="txt"><b>${esc(H.name(i))}</b><small>${store.guest[i]} of 100</small></button>`,
      )
      .join(''),
  )}
  ${shelf(
    'day',
    c.day
      .slice(-12)
      .reverse()
      .map((i) => `<button data-go="/${i}/about" class="txt"><b>${esc(H.name(i))}</b></button>`)
      .join(''),
  )}
  ${shelf(
    'stamp',
    c.stamp
      .slice(-12)
      .reverse()
      .map((i) => `<button data-go="/${i}" class="txt"><b>${esc(H.name(i))}</b></button>`)
      .join(''),
  )}
  ${shelf(
    'land',
    c.land
      .slice(-12)
      .reverse()
      .map((i) => `<button data-go="/${i}" class="txt"><b>${esc(H.name(i))}</b></button>`)
      .join(''),
    `<p class="note">${fmt(Math.round(store.km || 0))} km flown${store.km > 40075 ? `, or ${(store.km / 40075).toFixed(1)} times around the world` : ''}.</p>`,
  )}</div></section>`;
  thumbs(over);
  $('.x', over).focus();
}
