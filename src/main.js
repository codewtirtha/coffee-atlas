// Screens, panels and rules of the game.
import {
  grab,
  THREE,
  $,
  $$,
  esc,
  clamp,
  lerp,
  fmt,
  fold,
  hash,
  app,
  REGION,
  start,
  setView,
  settle,
  addView,
  wait,
  tween,
  calm,
  canvas,
  pointer,
} from './engine/core.js';
import { store, save, reset, onChange, SEALS, seals, rank, award } from './engine/store.js';
import { Globe, RITUAL, km } from './world/globe.js';
import { CupView } from './country/relief-map.js';
import { Stage, Brew, brewPlan } from './brewing/bench.js';
import { Farm } from './farm/farm.js';
import * as Harvest from './farm/harvest.js';
import { SOILS } from './farm/plants.js';
import { riteOf, spec, cup3, key3, keyS, isCold, wayName } from './brewing/drinks.js';
import { play } from './customs/scene-cards.js';
import { setupDay, open as openDay } from './country/day.js';
import { setupFacts, open as openPack, next as nextFact, isOpen, total } from './country/facts.js';
import { SHAPES } from './art/models.js';
import {
  TABS,
  setup,
  mark,
  card,
  region as regionCard,
  recipe as recipeCard,
  tasteOf,
  place as placeCard,
  peaks,
  toolLook,
  beanQuest,
  labelPage,
} from './country/tabs.js';
import * as Labels from './country/coffee-labels.js';
import { survey, biome } from './art/scenery.js';
import { learn, parts, learnCard, lk, base, tools as toolIndex } from './brewing/tool-notes.js';
import { thumbs, th, drink } from './art/card-pictures.js';
import * as Bag from './player/bag.js';
import { paintSkins } from './engine/skin.js';
import { setupHub, hubHtml, mapNames, placeNames, setSel, stats, emblem, BR, blip } from './world/hub.js';
import * as Ledger from './player/ledger.js';
import { CupTable, openLab } from './lab/cupping.js';
import { record } from './lab/palate.js';
import { draw as drawOrigins } from './country/origins.js';
import { openBook, crew, routes } from './player/journal.js';
import * as Mystery from './world/postcard-mystery.js';
import { sfx, setSound, say, hush } from './engine/audio.js';
import { pilot, flyer, wings } from './player/pilot.js';
import { TimeView, openTime } from './history/book.js';
import { openWorld, closeWorld, pickWorld } from './history/world-timeline.js';
import * as Signs from './art/emblems.js';
import * as Rich from './country/research.js';
import { landing, setQuick } from './country/landing.js';
import { stamp } from './art/stamp.js';
import { setupSigns, open as openSign, photo as openPhoto } from './country/emblem-cards.js';
import * as Wild from './country/hidden-animal.js';
import * as Art from './country/paintings.js';

const ui = $('#ui'),
  over = $('#over'),
  tip = $('#tip'),
  labels = $('#labels'),
  veil = $('#veil');
let W,
  globe,
  cup,
  stage,
  farmV,
  tableV,
  timeV,
  cur = null,
  screen = 'load',
  brew = null,
  tab = 'about',
  token = 0;
const cache = {};
const I = {
  // small drawn icons
  back: '<path d="M14 5l-7 7 7 7"/>',
  x: '<path d="M5 5l14 14M19 5L5 19"/>',
  find: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  on: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a9 9 0 010 12"/>',
  off: '<path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/>',
  time: '<path d="M6 3h12M6 21h12M7.5 3c0 5 3.5 6 4.5 9-1 3-4.5 4-4.5 9M16.5 3c0 5-3.5 6-4.5 9 1 3 4.5 4 4.5 9M9.5 18.5h5"/>',
  leaf: '<path d="M5 20C4 10 10 4 20 4c0 10-6 16-15 16zM5 20l8-9"/>',
  cards:
    '<rect x="8" y="3" width="12" height="16" rx="2" transform="rotate(8 14 11)"/><path d="M6 6L4 6.6a2 2 0 00-1.3 2.5l3 10.5a2 2 0 002.4 1.4L15 19.5"/>',
  bean: '<ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(28 12 12)"/><path d="M15.5 4.5c-4.5 5 1.5 9-6.5 15"/>',
  place: '<path d="M12 21s7-6.5 7-11.5a7 7 0 10-14 0C5 14.5 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>',
  tool: '<path d="M7 9h9l-1 11H8zM7 9L5 5M16 11h2.5a2 2 0 010 5H15.5M9 5h5"/>',
  word: '<path d="M4 5h16v11h-8l-5 4v-4H4z"/>',
  brew: '<path d="M4 9h13v5a6 6 0 01-6 6h-1a6 6 0 01-6-6zM17 10.5h1.5a2.5 2.5 0 010 5H17M8 6c0-1.5 1.5-1.5 1.5-3M12 6c0-1.5 1.5-1.5 1.5-3"/>',
};
const ico = (k) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const host = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};
const safe = (u) => (/^https?:\/\//i.test(u || '') ? esc(u) : null);
const src = (u, t = 'Source') =>
  safe(u) ? `<a class="src" href="${safe(u)}" target="_blank" rel="noopener noreferrer">${t}: ${esc(host(u))}</a>` : '';
const toast = (m, s = 2.6) => {
  const t = $('#toast');
  t.textContent = m;
  t.classList.add('on');
  toast.at = performance.now();
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('on'), s * 1000);
};
const sky = (r) => {
  const c = REGION[r] || REGION.World,
    s = document.documentElement.style;
  s.setProperty('--a', c.a);
  s.setProperty('--b', c.b);
  s.setProperty('--ink', c.ink);
};
const get = async (iso) =>
  (cache[iso] ||= await Promise.all([
    fetch(`data/countries/${iso}.json`).then((r) => {
      if (!r.ok) throw new Error('missing');
      return r.json();
    }),
    Rich.load(iso),
    Signs.load(),
  ])
    .then(([d, [r, p]]) => Rich.join(d, r, p))
    .then((d) => {
      d.lat ??= W.c[iso]?.lat;
      Art.warm(d, 'landmark');
      return d;
    }));
const name = (iso) => W.c[iso]?.n || W.extra[iso]?.[2] || iso;
const grows = (g) =>
  ({ yes: 'Grows coffee', small: 'Grows a little coffee', trial: 'Trying to grow coffee', no: 'Grows no coffee' })[g];
const go = (h) => {
  if (location.hash === '#' + h) route();
  else location.hash = h;
};
const narrow = () => innerWidth <= 860;
const show = (s, html) => {
  screen = s;
  if (performance.now() - (toast.at || 0) > 700) $('#toast').classList.remove('on');
  document.body.dataset.screen = s;
  ui.innerHTML = html;
  labels.innerHTML = '';
  L = [];
  tip.classList.remove('on');
  hideLearn();
  canvas.classList.remove('hot');
  const lf = $('.life', ui);
  lifeRO.disconnect();
  if (lf) lifeRO.observe(lf);
};
// the list above it moves up and down with the panel
const lifeRO = new ResizeObserver((e) =>
  document.body.style.setProperty('--lifeh', Math.ceil(e[0].target.offsetHeight) + 'px'),
);

// ================= top bar =================
const NAME = 'Coffee Atlas',
  SUB = 'World Origin',
  FULL = `${NAME}: ${SUB}`;
const bar = (left = '', sub = '') =>
  `<header class="bar wooden">${left || `<a class="logo" href="#/" aria-label="${FULL}, title page">${emblem}<span><b>${FULL}</b><small>${esc(sub || 'The main map')}</small></span></a>`}<div class="sp"></div>${stats()}${Bag.button()}<button class="ico" data-do="sound" aria-label="Sound" aria-pressed="${store.sound}">${ico(store.sound ? 'on' : 'off')}</button><button class="pass" data-do="passport" aria-label="Passport, ${Object.keys(store.stamps).length} stamps"><b>${Object.keys(store.stamps).length}</b><span>${rank().name}</span></button></header>`;
const back = (t, h) => `<button class="btn lite" data-go="${h}">${ico('back')}<span>${esc(t)}</span></button>`;

// ================= title and world =================
function title() {
  setView(globe);
  globe.setGlobe(1, 1);
  globe.enabled = true;
  globe.sel = null;
  globe.spin = 4;
  globe.off = narrow() ? 0 : -0.17;
  globe.offY = narrow() ? 0.16 : 0;
  globe.gd = 9.2;
  globe.setMode('grow');
  globe.clearArcs();
  globe.traveller.visible = true;
  const been = store.started;
  show(
    'title',
    `<section class="title fade"><div class="crest">${emblem}</div><h1>${NAME}<small>${SUB}</small></h1><p>${been ? `Welcome back, ${rank().name.toLowerCase()}. ${Object.keys(store.stamps).length} of ${W.order.length} passport stamps are in, and your plane is waiting in ${esc(name(store.at))}.` : `An expedition through ${W.order.length} countries. Fly to where coffee grows, pick it ripe, cup the lot, brew it the local way and fill the atlas.`}</p>${ticket(been)}<div class="row">${been ? `<button class="cta" data-do="begin">${BR.roll}<span>Open the map</span></button>` : '<button class="btn brass" data-do="begin">Begin in Ethiopia</button>'}<button class="btn brass" data-go="/journal">Read the journal</button>${been && !store.tour?.at ? '<button class="btn brass" data-do="tour">Guided tour</button>' : ''}</div><p class="foot"><a class="crdl" href="guide/">Coffee guide</a><button class="crdl" data-do="credits">Credits and licences</button></p></section>`,
  );
  if (!been || store.tour?.at) setTimeout(() => import('./player/tour.js').catch(() => {}), 1200);
}
// the way into the guided tour: a ticket for newcomers, and for those who left it halfway
const ticket = (been) => {
  const at = store.tour?.at;
  if (been && !at) return '';
  return `<button class="tkt" data-do="tour">${pilot()}<span><small>${at ? 'Your tour is waiting' : 'First time here?'}</small><b>${at ? 'Continue the tour' : 'Take the guided tour'}</b><em>${at ? 'I kept your seat.' : 'Five minutes to your first passport stamp.'}</em></span><span class="go2">${flyer}${at ? 'Go on' : 'Fly'}</span></button>`;
};
async function credits() {
  try {
    over.innerHTML = (await import('./player/credits.js')).page(ico('x'));
    $('.x', over).focus();
  } catch {
    toast('This page could not be loaded. Check your connection.');
  }
}
let Tour = null; // player/tour.js, fetched when it is first wanted
async function tour(ask) {
  try {
    Tour ||= await import('./player/tour.js');
  } catch {
    return toast('The tour could not be loaded. Check your connection.');
  }
  if (Tour.active()) return;
  over.innerHTML = '';
  store.started = true;
  save();
  const at = store.tour?.at;
  const h = {
    go,
    name,
    ico,
    globe,
    cup,
    over,
    toast,
    stampSvg,
    pick,
    brew: () => brew,
    count: W.order.length,
    farm: () => (cur?.iso === 'ET' ? farmOf(cur) : 0),
    mystery: () => later(mystery),
    rest: Wild.rest,
    sound: () => DO.sound($('.bar [data-do=sound]') || document.createElement('button')),
    state: () => ({
      screen,
      tab,
      iso: cur?.iso,
      drinks: cur?.recipes?.length || 0,
      busy: veil.classList.contains('on') || !!$('.landing') || (screen === 'world' && globe.busy) || !ui.firstChild,
    }),
  };
  if (ask) return Tour.start(h, at, 1);
  if (!at) go('/world');
  else if (screen === 'title') go(TOURAT[at] || '/ET');
  Tour.start(h, at);
  if (window.__game) window.__game.tour = Tour;
}
const TOURAT = {
  hello: '/world',
  drag: '/world',
  pick: '/world',
  open: '/world',
  jebena: '/ET/tools',
  turn: '/ET/tool/0',
  menu: '/ET/brew',
  table: '/ET/brew',
  play: '/ET/brew',
};
function world(sel) {
  if (game || globe.mode === 'blind') endGame();
  const was = screen;
  setView(globe);
  hush();
  if (was !== 'world') globe.setGlobe(!!store.round, was === 'load');
  globe.enabled = true;
  globe.busy = false;
  globe.spin = calm ? 0 : 0.4;
  globe.year = null;
  globe.clearArcs();
  globe.trail = null;
  globe.traveller.visible = true;
  globe.setAt(store.at);
  globe.setMode(globe.mode);
  globe.sel = null;
  game = null;
  home();
  show(
    'world',
    `${bar()}${hubHtml()}<div class="find" id="find">${ico('find')}<input id="q" type="search" placeholder="Country, drink or brew" aria-label="Find a country, drink or way of brewing" autocomplete="off"><ul id="hits"></ul></div>`,
  );
  key();
  search();
  mapNames(true);
  setSel(sel);
  if (sel) {
    globe.sel = sel;
    globe.look(sel);
  } else if (was !== 'world') {
    const c = W.c[store.at];
    globe.lookAt(globe.wm ? c.lat : 14, globe.wm || narrow() ? c.lon : 10, 1.1, globe.wm && !narrow() ? 10.6 : 9);
  }
}
const home = () => {
  globe.off = 0;
  globe.offY = narrow() ? 0.1 : globe.wm ? 0.1 : 0.015;
};
function key() {
  const k = $('#key');
  if (!k) return;
  const d = (c, t) => `<span><i style="background:${c}"></i>${t}</span>`;
  k.innerHTML = {
    grow: d('#8fa55f', 'Yes') + d('#adb374', 'A little') + d('#c6b878', 'Trials only') + d('#dfc48e', 'None'),
    make:
      d('#e3c98c', 'Hundreds of tonnes') +
      d('#c07a34', 'Tens of thousands') +
      d('#5a2a14', 'Millions') +
      d('#d9c593', 'Not in the figures'),
    brew: Object.values(RITUAL)
      .map((r) => d(r[1], r[0]))
      .join(''),
    mine: d('#e0cea2', 'Not yet') + d('#d9b878', '1 seal') + d('#b0743a', '3 seals') + d('#6a3316', 'All 5'),
  }[globe.mode];
}
function search() {
  const q = $('#q'),
    h = $('#hits');
  let on = 0,
    R = [];
  const draw = () => {
    h.innerHTML =
      R.map(
        (r, i) =>
          `<li><button class="${i === on ? 'on' : ''}" data-do="choose" data-v="${r[0]}">${esc(name(r[0]))}<small>${esc(r[1])}</small></button></li>`,
      ).join('') ||
      (q.value
        ? '<li style="padding:10px 13px">Nothing by that name. Try a country, "jebena" or "espresso".</li>'
        : '');
  };
  q.oninput = () => {
    const s = fold(q.value.trim());
    on = 0;
    R = !s
      ? []
      : W.order
          .map((i) => {
            const c = W.c[i],
              n = fold(c.n),
              r = RITUAL[c.rit];
            return n.startsWith(s)
              ? [i, `${r[0]}${c.dish ? ', ' + c.dish : ''}`, 0]
              : n.includes(s)
                ? [i, r[0], 1]
                : fold(c.dish).includes(s)
                  ? [i, c.dish, 2]
                  : fold(r[0]).includes(s)
                    ? [i, r[0], 3]
                    : null;
          })
          .filter(Boolean)
          .sort((a, b) => a[2] - b[2])
          .slice(0, 12);
    draw();
  };
  q.onkeydown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      on = (on + (e.key === 'ArrowDown' ? 1 : R.length - 1)) % (R.length || 1);
      draw();
    }
    if (e.key === 'Enter' && R[on]) {
      q.blur();
      choose(R[on][0]);
    }
  };
  q.onblur = () =>
    setTimeout(() => {
      if (!$('#find')?.matches(':focus-within')) $('#find')?.classList.remove('on');
    }, 150);
}
function pick(iso) {
  globe.sel = iso;
  globe.spin = 0;
  if (screen !== 'world') return;
  setSel(iso);
}
function choose(iso) {
  $('#find')?.classList.remove('on');
  if ($('#q')) $('#q').value = '';
  if ($('#hits')) $('#hits').innerHTML = '';
  pick(iso);
  globe.look(iso);
  sfx.tap();
}
// ================= country =================
const breath = () => new Promise((r) => requestAnimationFrame(r)); // large pieces of work each get a picture of their own
async function country(iso, t = 'about') {
  const my = ++token,
    first = !store.visited.includes(iso);
  if (cur?.iso === iso && screen === 'country') {
    setTab(t);
    return;
  }
  let d;
  const ready = Promise.all([get(iso), survey(iso).then((v) => (LOOK[iso] = v))]).then((r) => r[0]);
  const old = screen,
    flew = app.view === globe && old !== 'load';
  if (flew) {
    // fly, then sink into the map
    ui.innerHTML = '';
    labels.innerHTML = '';
    tip.classList.remove('on');
    globe.sel = iso;
    globe.spin = 0;
    globe.off = globe.offY = 0;
    globe.enabled = false;
    if (store.at !== iso) {
      sfx.fly();
      const k = await globe.flyTo(iso);
      store.km += k;
    }
    if (my !== token) return;
    veil.classList.add('on');
    sfx.whoosh();
    await globe.dive(iso, 0.75);
  } else {
    veil.classList.add('on');
    await wait(0.35);
  }
  try {
    d = await ready;
  } catch {
    veil.classList.remove('on');
    toast('That country could not be loaded. Check your connection.');
    return go('/world');
  }
  if (my !== token) return;
  const LS = old !== 'load' && (flew || first) ? landing(d, LOOK[iso], W, first) : null;
  // its landmark passes below while the page is made ready
  if (LS) {
    sfx.fly();
    await LS.up;
  }
  store.at = iso;
  if (first) store.visited.push(iso);
  save();
  cur = d;
  sky(d.region);
  const leave = () => {
    LS?.off();
    veil.classList.remove('on');
  };
  if (cup.d?.iso !== iso) await cup.load(d, W.c[iso].lat);
  if (my !== token) return leave();
  setView(cup);
  Wild.map(cup, d);
  const warm = settle();
  await breath();
  if (my !== token) return leave();
  mapSide();
  cup.orbit.dist = 34;
  cup.orbit.ph = 0.35;
  cup.orbit.th = -0.5;
  cup.orbit.gd = 34;
  cup.orbit.target.set(0, 0.2, 0);
  cup.home = null;
  const near = (cup.near = () => cup.orbit.fly({ ...cup.clearView(), th: 0 }, 1.9));
  tab = t;
  const r = RITUAL[d.ritual.k],
    rec = recipeOf(d);
  show(
    'country',
    `${bar(back('World', '/world/' + iso))}<section class="head fade"><h1 class="${d.name.length > 11 ? 'long' : ''}">${esc(d.name)}</h1><button class="flagb" data-do="sign" data-v="flag" aria-label="Flag and arms of ${esc(d.name)}">${Signs.cloth(iso, 12)}</button></section><section class="acts fade"><div class="seals" id="seals"></div><div class="row"><button class="btn go" data-go="/${iso}/brew">${ico('brew')}Brew<i class="lng"> a drink</i></button>${d.regions?.length ? `<button class="btn" data-go="/${iso}/farm/${farmOf(d)}">${ico('leaf')}Visit a farm</button>` : ''}${d.history?.length ? `<button class="btn tt" data-go="/${iso}/time">${ico('time')}<span>Time travel</span></button>` : ''}<button class="btn" data-do="facts">${ico('cards')}<span>${total(d)}<i class="lng fun">&nbsp;fun</i>&nbsp;facts</span></button></div></section>
  <section class="sheet fade" aria-label="About coffee in ${esc(d.name)}"><div class="tabs" role="tablist">${Object.entries(
    TABS,
  )
    .map(
      ([k, v]) =>
        `<button role="tab" data-do="tab" data-v="${k}" aria-selected="${k === t}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${v[1]}</svg>${v[0]}</button>`,
    )
    .join('')}</div><div class="body" id="body" role="tabpanel" tabindex="0"></div></section>`,
  );
  drawSeals();
  hoist();
  setTab(t);
  await Promise.all([warm, LS?.done]);
  if (my !== token) return leave();
  near();
  leave();
  if (first) toast(`${d.name}. Three seals earn a stamp.`, 3.4);
}
const big = (n) => {
  const s = n.replace(/\s*[([].*$/, '') || n;
  return `<h1 class="${s.length > 15 ? 'long' : ''}">${esc(s)}</h1>`;
};
// cut at a comma if there is one, and leave no "of" hanging
const short = (s, n = 30) => {
  if (!s) return s;
  s = Rich.TWIN[s] || (s.replace(/\s*[([].*$/, '') || s).split(' / ')[0];
  const c = s.lastIndexOf(',', n),
    k = s.lastIndexOf(' ', n);
  return s.length <= n
    ? s
    : s
        .slice(0, c > 8 ? c : k > 8 ? k : n)
        .replace(
          /(?:[\s,;:–—&/+-]|\s(?:of|the|and|with|in|for|on|at|to|by|from|a|an|de|del|la|el|y|e|da|do|di|du|und))+$/i,
          '',
        );
};
const LOOK = {};
const recipeOf = (d) => d.recipes?.find((r) => r.id === d.ritual.recipe);
const HOW = {
  bean: ['From branch to roast', 'beans'],
  place: ['Open three places', 'places'],
  tool: ['Pick up a tool', 'tools'],
  word: ['Be the guest', 'guest'],
  brew: ['Brew a local drink', 'brew'],
};
function drawSeals() {
  const e = $('#seals');
  if (!e) return;
  const s = seals(cur.iso);
  e.innerHTML = Object.entries(SEALS)
    .map(
      ([k, v]) =>
        `<button class="seal ${s.includes(k) ? 'on' : ''}" data-go="/${cur.iso}/${HOW[k][1]}" title="${HOW[k][0]}" aria-label="${v} seal: ${s.includes(k) ? 'earned' : HOW[k][0]}">${ico(k)}${v}</button>`,
    )
    .join('');
}
function earn(k) {
  const r = award(cur.iso, k);
  if (!r) return;
  drawSeals();
  if (r === 'stamp') stampUp(cur.iso);
  else sfx.good();
  checkVoyages();
}
function setTab(t) {
  if (!TABS[t]) t = 'about';
  tab = t;
  $$('.tabs button').forEach((b) => {
    const on = b.dataset.v === t;
    b.setAttribute('aria-selected', on);
    if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  const b = $('#body');
  b.innerHTML = TABS[t][2](cur);
  b.scrollTop = 0;
  b.classList.remove('deal');
  void b.offsetWidth;
  b.classList.add('deal');
  thumbs(b);
  play(cur, b);
  cup.goHome();
  cup.route(t === 'visit' ? mine() : []);
  mapLabels();
  if (location.hash !== `#/${cur.iso}/${t}`) history.replaceState(null, '', `#/${cur.iso}/${t}`);
  AFTER[t]?.(cur);
}

const mine = (iso) => store.trip.filter((p) => p.iso === (iso || cur.iso));
const inTrip = (id) => store.trip.some((p) => p.id === id);
let shown = [],
  upto = 0;
const PAGE = 24;
function list(P, add) {
  const e = $('#plist');
  if (!e) return;
  if (!add) {
    shown = P;
    upto = 0;
    e.innerHTML = '<div class="grid2"></div>';
  }
  const g = e.firstChild;
  g.insertAdjacentHTML(
    'beforeend',
    shown
      .slice(upto, upto + PAGE)
      .map((p) => card(cur, p))
      .join(''),
  );
  upto += PAGE;
  $('#more', e)?.remove();
  if (upto < shown.length)
    e.insertAdjacentHTML(
      'beforeend',
      `<button class="btn sm line" id="more" data-do="morep" style="margin-top:14px">Show ${Math.min(PAGE, shown.length - upto)} more</button>`,
    );
  if (!P.length) g.innerHTML = '<p>Nothing of that kind here.</p>';
}
const AFTER = {
  about: (d) => openDay(d, $('#body')),
  beans: (d) => {
    mountains(null);
    drawOrigins($('#body'), { W, ids: () => globe.ids, name, from: () => d.r?.from });
  },
  places: (d) => list(d.places || []),
  customs: (d) => match(d),
};
function mountains(i) {
  const e = $('#pk');
  if (!e) return;
  const x = $('.peaks', e)?.scrollLeft || 0,
    R = cur.regions || [];
  e.innerHTML =
    peaks(R, i) +
    `<div class="types" style="margin-top:8px">${R.map((r, j) => (r.lo || r.hi ? '' : `<button data-do="region" data-v="${j}" aria-pressed="${j === i}">${esc(r.n)}</button>`)).join('')}</div>`;
  if ($('.peaks', e)) $('.peaks', e).scrollLeft = x;
  $('#rg').innerHTML = i == null ? '' : regionCard(cur, i);
  if (i != null) {
    cup.focusRegion(R[i]);
    if (mark(cur, 'g' + i)) sfx.cup();
    else sfx.tap();
  }
}
function place(id, from) {
  const p = cur.places.find((q) => q.id === id);
  if (!p) return;
  if (tab !== 'places') {
    tab = 'places';
    $$('.tabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.v === 'places'));
    mapLabels();
  }
  const b = $('#body');
  b.scrollTop = 0;
  b.innerHTML = placeCard(cur, p);
  thumbs(b);
  if (p.x != null && from !== 'map') cup.focusPlace(id);
  else if (cup.cups) cup.hotCup = cup.cups.find((c) => c.userData.p.id === id);
  sfx.cup();
  const s = ((store.places ||= {})[cur.iso] ||= []);
  if (!s.includes(id)) {
    s.push(id);
    store.xp += 2;
    save();
  }
  if (s.length >= Math.min(3, cur.places.length)) earn('place');
  Tour?.tell('place', id);
}
function match(d) {
  const e = $('#match');
  if (!e) return;
  const r = Math.random,
    W4 = d.words
      .filter((w) => w.d && w.d.length < 130)
      .sort(() => r() - 0.5)
      .slice(0, 4),
    D = W4.slice().sort(() => r() - 0.5);
  let a = null,
    left = W4.length;
  e.innerHTML = W4.map(
    (w, i) =>
      `<button class="w" data-w="${i}">${esc(w.n)}</button><button data-d="${W4.indexOf(D[i])}">${esc(D[i].d)}</button>`,
  ).join('');
  e.onclick = (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.w != null) {
      $$('.on', e).forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      a = b;
      say(W4[b.dataset.w].n, d.lang);
      sfx.tap();
      return;
    }
    if (!a) {
      toast('Pick a word on the left first.');
      return;
    }
    if (b.dataset.d === a.dataset.w) {
      a.className = 'w ok';
      b.className = 'ok';
      a = null;
      sfx.cup();
      left--;
      $$('#body .quest .slots i').forEach((x, i) => x.classList.toggle('on', i < W4.length - left));
      if (!left) {
        earn('word');
        const q = $('#body .quest');
        q?.classList.add('won');
        if (q) $('b', q).textContent = 'Word seal earned';
      }
    } else {
      b.classList.remove('no');
      void b.offsetWidth;
      b.classList.add('no');
      sfx.bad();
    }
  };
}

// ================= planning a real trip =================
const dist = (a, b) => km({ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon });
function order(L) {
  const A = L.filter((p) => p.lat != null),
    out = [];
  if (A.length) out.push(A.shift());
  while (A.length) {
    const l = out.at(-1);
    let k = 0;
    A.forEach((p, i) => {
      if (dist(l, p) < dist(l, A[k])) k = i;
    });
    out.push(A.splice(k, 1)[0]);
  }
  return [...out, ...L.filter((p) => p.lat == null)];
}
function file(n, t, mime) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([t], { type: mime }));
  a.download = n;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const kml = (d) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${esc('Coffee in ' + d.name)}</name>${mine(
    d.iso,
  )
    .filter((p) => p.lat != null)
    .map(
      (p) =>
        `<Placemark><name>${esc(p.n)}</name><description>${esc([p.addr, p.hours, p.order && 'Order: ' + p.order].filter(Boolean).join('\n'))}</description><Point><coordinates>${p.lon},${p.lat}</coordinates></Point></Placemark>`,
    )
    .join('')}</Document></kml>`;
const txt = (d) =>
  `COFFEE IN ${d.name.toUpperCase()}\n\n` +
  mine(d.iso)
    .map((p, i) =>
      [`${i + 1}. ${p.n}`, p.city, p.addr, p.hours && 'Hours: ' + p.hours, p.order && 'Order: ' + p.order, p.map]
        .filter(Boolean)
        .join('\n   '),
    )
    .join('\n\n') +
  `\n\nWORDS\n` +
  (d.words || []).map((w) => `${w.n}: ${w.d}`).join('\n') +
  '\n\nHours and prices change. Check before you go.\n';

// ================= labels over the 3D map =================
let L = [];
function mapLabels() {
  labels.innerHTML = '';
  L = [];
  blk = [];
  if (screen !== 'country') return;
  const reg = tab === 'beans';
  const A = reg
    ? cup.regs.map((r) => ({ x: r.x, z: -r.y, t: r.n, r, w: 1 }))
    : cup.towns.map((t) => ({ x: t.x, z: t.z, t: t.name, town: t, w: t.list.length }));
  for (const a of A.slice(0, 46)) {
    const b = document.createElement('button');
    b.textContent = a.t;
    if (reg) b.className = 'r';
    b.onclick = () => (a.town ? town(a.town) : region(a.r));
    labels.append(b);
    a.el = b;
    a.bw = 0;
    L.push(a);
  }
}
// the flag stands beside the wooden sign, or under it where a long name leaves no room
function hoist() {
  const h = $('.head'),
    f = $('.flagb');
  if (!h || !f) return;
  h.classList.remove('under');
  const r = h.getBoundingClientRect(),
    s = $('.sheet')?.getBoundingClientRect(),
    q = $('.acts .seals')?.getBoundingClientRect(),
    end = q?.height > q?.width && q.top < r.bottom + 26 ? q.left : s && s.left > r.right ? s.left : innerWidth;
  h.classList.toggle('under', r.right + f.offsetWidth + 30 > end);
}
let ln = 0,
  blk = [];
function placeLabels() {
  // each name stands above its houses, or beside or below them where another name or a panel is in
  // the way
  if (!L.length || app.view !== cup) return;
  const full = ++ln % 5 === 0 || !blk.length,
    boxes = [],
    h = innerWidth <= 560 ? 23 : 26,
    u = innerHeight / 2 / Math.tan((cup.camera.fov * Math.PI) / 360) / cup.orbit.dist;
  if (full) {
    blk = $$('.head h1,.flagb,.tsign,.acts .seals,.acts .row,.sheet,.sheet>.tabs')
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width)
      .map((r) => [r.left - 4, r.top - 4, r.right + 4, r.bottom + 4]);
    const w = Wild.box();
    if (w) blk.push(w);
  }
  const hit = (q, b, g = 0) => q[0] < b[2] + g && q[2] > b[0] - g && q[1] < b[3] + g && q[3] > b[1] - g;
  for (const a of L) {
    a.bw ||= a.el.offsetWidth;
    a.p = cup.screen(a.x, cup.ground(a.x, a.z) + (a.town ? 0.21 : 0.28), a.z);
    a.r = (a.town?.at?.length > 1 ? 0.24 : 0.1) * u;
  }
  const wide = innerWidth > 860,
    room = Math.round(
      clamp(((wide ? innerWidth * 0.55 : innerWidth) * innerHeight * (wide ? 0.8 : 0.36)) / 19000, 7, 20) *
        clamp((cup.rest?.dist || 1) / cup.orbit.dist, 1, 3) ** 2,
    );
  let shown = 0; // the biggest towns come first; more names appear as the map comes closer
  const at = (a, k) => {
    const [x, y] = a.p,
      w = a.bw;
    return k === 1
      ? [x + a.r + 7, y - h / 2 + 0.1 * u]
      : k === 2
        ? [x - w - a.r - 7, y - h / 2 + 0.1 * u]
        : k === 3
          ? [x - w / 2, y + 0.16 * u + a.r * 0.7 + 5]
          : [x - w / 2, y - h - 8];
  };
  for (const a of L) {
    if (full || a.off === undefined) {
      let q = null;
      if (a.p[2] <= 1 && !(cup.town && a.town) && shown < room)
        for (const kind of [0, 1]) {
          for (const k of [a.k || 0, 0, 1, 2, 3]) {
            const [l, t] = at(a, k),
              b = [l, t, l + a.bw, t + h];
            if (
              l < 4 ||
              b[2] > innerWidth - 4 ||
              t < 56 ||
              b[3] > innerHeight - 4 ||
              blk.some((c) => hit(b, c)) ||
              boxes.some((c) => hit(b, c, wide ? 6 : 4))
            )
              continue;
            if (
              !kind &&
              L.some(
                (o) => o !== a && o.town && o.p[0] > l - 5 && o.p[0] < b[2] + 5 && o.p[1] > t - 14 && o.p[1] < b[3] - 2,
              )
            )
              continue;
            // better not on top of a neighbour's houses
            a.k = k;
            q = b;
            break;
          }
          if (q) break;
        }
      a.off = !q;
      if (q) {
        boxes.push(q);
        shown++;
      }
      a.el.classList.toggle('hide', a.off);
      a.el.classList.toggle('sd', a.k > 0);
    }
    if (!a.off) {
      const [l, t] = at(a, a.k || 0);
      a.el.style.transform = `translate(${l.toFixed(1)}px,${t.toFixed(1)}px)`;
    }
  }
}
let hotEl = null;
function hotName() {
  // the name of the house whose card is open
  const c = app.view === cup && screen === 'country' ? cup.hotCup : null;
  if (!c) {
    if (hotEl) {
      hotEl.remove();
      hotEl = null;
    }
    return;
  }
  const n = c.userData.p.n;
  if (!hotEl?.isConnected || hotEl.n !== n) {
    hotEl?.remove();
    hotEl = document.createElement('b');
    hotEl.className = 'hot';
    hotEl.textContent = short(n, 34);
    hotEl.n = n;
    labels.append(hotEl);
    tip.classList.remove('on');
    hotEl.w = hotEl.offsetWidth;
  }
  const [x, y] = cup.spot(c);
  hotEl.style.transform = `translate(${clamp(x - hotEl.w / 2, 8, innerWidth - hotEl.w - 8).toFixed(1)}px,${(y - 38).toFixed(1)}px)`;
}
function town(t) {
  if (tab !== 'places') setTab('places');
  cup.openTown(t);
  sfx.cup();
  list(t.list);
  $$('#body .types button').forEach((c) => c.setAttribute('aria-pressed', false));
  const h = $('#body .hd h2');
  if (h) h.textContent = `${t.name}, ${t.list.length} ${t.list.length === 1 ? 'place' : 'places'}`;
  if (t.list.length === 1) place(t.list[0].id, 'map');
}
function region(r) {
  if (tab !== 'beans') setTab('beans');
  mountains(cur.regions.indexOf(r));
  $('#pk')?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
}

// ================= bench: beans, tools, brewing =================
async function bench(iso) {
  const my = ++token;
  veil.classList.add('on');
  hush();
  if (!cur || cur.iso !== iso) {
    try {
      cur = await get(iso);
    } catch {
      return go('/world');
    }
    store.at = iso;
    if (!store.visited.includes(iso)) store.visited.push(iso);
    save();
  }
  sky(cur.region);
  stage.tint(cur.region);
  await wait(calm ? 0 : 0.4);
  if (my !== token) return false;
  setView(stage);
  stage.orbit.off = stage.orbit.offY = 0;
  return true;
}
// the chosen card of a long row comes into view
const reveal = (k) => {
  const R = $('.rail'),
    b = R?.children[k];
  if (b)
    R.scrollTo({
      left: b.offsetLeft - (R.clientWidth - b.offsetWidth) / 2,
      top: b.offsetTop - (R.clientHeight - b.offsetHeight) / 2,
    });
};
// where a panel stands once it has slid in
const still = (e) => {
  const b = e.getBoundingClientRect();
  let y = 0;
  for (let p = e; p && p !== ui; p = p.parentElement) {
    const t = getComputedStyle(p).transform;
    if (t && t !== 'none') y += new DOMMatrix(t).m42;
  }
  return [b.left, b.top - y, b.right, b.bottom - y];
};
const panels = () =>
  $$('.bar,.head h1,.flagb,.tsign,.acts .seals,.acts .row,.sheet,.sheet>.tabs')
    .map(still)
    .filter((b) => b[2] > b[0] + 1 && b[3] > b[1] + 1); // everything that lies over the map
// the side of the screen the map keeps to
const mapSide = () => {
  cup.orbit.off = narrow() ? 0 : 0.15;
  cup.orbit.offY = innerWidth <= 480 ? 0.24 : narrow() ? 0.22 : -0.02;
};
const townSign = (t) => {
  document.body.classList.toggle('intown', !!t);
  $('.tsign')?.remove();
  if (t && screen === 'country')
    $('.head')?.insertAdjacentHTML(
      'beforeend',
      `<button class="tsign" data-do="untown" aria-label="${esc(t.name)}. Back to the map of ${esc(cur.name)}">${ico('back')}<span><b>${esc(t.name)}</b><small>${t.list.length} ${t.list.length === 1 ? 'place' : 'places'}</small></span></button>`,
    );
};
// the clouds part when the first picture is there
const part = async (my = token) => {
  await settle();
  if (my !== token) return false;
  veil.classList.remove('on');
  return true;
};
// one bean's printed label, opened in the Beans tab
async function lotLabel(iso, i) {
  if (!(cur?.iso === iso && screen === 'country' && tab === 'beans')) await country(iso, 'beans');
  if (cur?.iso === iso && screen === 'country' && tab === 'beans' && i != null) DO.beanpick({ dataset: { v: i } });
}
async function tool(iso, i) {
  if (!(await bench(iso))) return;
  const T = cur.tools || [];
  if (!T.length) return go(`/${iso}/tools`);
  i = clamp(+i || 0, 0, T.length - 1);
  const IX = await toolIndex();
  let dots = [];
  const draw = (k) => {
    const t = T[k],
      m = lk(t),
      [gn, how] = learn(m),
      P = parts(m),
      kin = (IX[base(m)] || []).filter((x) => x[0] !== iso),
      one = [...new Map(kin.map((x) => [x[0], x])).values()];
    $('.side').innerHTML =
      `${big(t.n)}${t.std && fold(t.std) !== fold(t.n) ? `<p class="note">${esc(t.std)}</p>` : ''}<p class="big">${esc(t.use || '')}</p>${toolLook(cur, t)}${how ? `<h3>${esc(gn)}</h3><p>${esc(how)}</p>` : ''}${P.length ? `<h3>Touch a part</h3><ul class="parts">${P.map((q, j) => `<li><button data-do="part" data-v="${j}"><b>${esc(q[0])}</b><span>${esc(q[1])}</span></button></li>`).join('')}</ul>` : ''}${
        one.length
          ? `<h3>Also used in</h3><div class="kin">${one
              .slice(0, 14)
              .map((x) => `<button data-go="/${x[0]}/tool/${x[1]}" title="${esc(x[2])}">${esc(name(x[0]))}</button>`)
              .join('')}${one.length > 14 ? `<span>and ${one.length - 14} more</span>` : ''}</div>`
          : ''
      }<p>${src(t.src)}</p>`;
    $('.side').scrollTop = 0;
    stage.tool(m);
    const box = $('#dots');
    box.innerHTML = P.map(
      (q, j) => `<button class="dot" data-do="part" data-v="${j}" aria-label="${esc(q[0])}"></button>`,
    ).join('');
    dots = [...box.children];
    tool.on = -1;
    tool.P = P;
    if (P.length)
      stage.anim.add(() =>
        dots.forEach((b, j) => {
          const [x, y, up] = stage.spot(...P[j].slice(2));
          b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
          b.classList.toggle('far', !up);
        }),
      );
    $$('.rail button').forEach((x, j) => {
      x.setAttribute('aria-pressed', j === k);
      if (j === k) x.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    store.tools[base(m)] = 1;
    mark(cur, 't' + k);
    save();
    setTimeout(() => {
      if (screen === 'tool' && cur.iso === iso) earn('tool');
    }, 1600);
  };
  tool.part = (j) => {
    tool.on = tool.on === j ? -1 : j;
    sfx.tap();
    const pt = tool.P[j],
      o = stage.toolO;
    if (tool.on < 0) stage.orbit.spin = 0.35;
    else if (o) {
      const p = o.localToWorld(new THREE.Vector3(...pt.slice(2)));
      stage.face(p.x, p.z);
    }
    const P = $$('.parts button');
    P.forEach((b, q) => b.setAttribute('aria-pressed', q === tool.on));
    P[j]?.scrollIntoView({ block: 'nearest' });
    dots.forEach((b, q) => {
      b.classList.toggle('on', q === tool.on);
      b.innerHTML = q === tool.on ? `<span>${esc(P[q].firstChild.textContent)}</span>` : '';
    });
  };
  show(
    'tool',
    `${bar(back(cur.name, `/${iso}/tools`))}<section class="side fade"></section><div id="dots"></div><nav class="rail fade" aria-label="Tools of ${esc(cur.name)}">${T.map((t, j) => `<button data-do="toolpick" data-v="${j}">${th(`t:${lk(t)}`)}<span>${esc(t.n)}<small>${esc(t.std || '')}</small></span></button>`).join('')}</nav>`,
  );
  grab($('#dots'));
  tool.pick = draw;
  draw(i);
  thumbs(ui);
  part();
}
// ---- the card that says what an instrument is: on hover, on keyboard focus, or on a tap
const lc = $('#learn');
const hideLearn = () => {
  lc.classList.remove('on', 'pin');
  lc.at = null;
};
function showLearn(k, t, r, pin, extra = '') {
  lc.innerHTML = learnCard(k, t, { more: extra });
  thumbs(lc);
  lc.classList.add('on');
  lc.classList.toggle('pin', !!pin);
  const w = lc.offsetWidth,
    h = lc.offsetHeight,
    m = 10;
  let x = r.right + 12,
    y = r.top + r.height / 2 - h / 2;
  if (x + w > innerWidth - m) x = r.left - w - 12;
  if (x < m) {
    x = clamp(r.left + r.width / 2 - w / 2, m, Math.max(m, innerWidth - w - m));
    y = r.top - h - 12;
    if (y < m) y = Math.min(r.bottom + 12, innerHeight - h - m);
  }
  lc.style.transform = `translate(${Math.round(x)}px,${Math.round(clamp(y, m, Math.max(m, innerHeight - h - m)))}px)`;
}
const learnAt = (b, pin) => {
  const [k, i] = b.dataset.learn.split('|');
  lc.at = b;
  showLearn(k, i ? cur?.tools?.[+i] : cur?.tools?.find((t) => t.m === k), b.getBoundingClientRect(), pin);
};
document.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse') return;
  const b = e.target.closest?.('[data-learn]');
  if (b) {
    if (lc.at !== b) learnAt(b);
  } else if (lc.at && !lc.classList.contains('pin')) hideLearn();
});
document.addEventListener('focusin', (e) => {
  const b = e.target.closest?.('[data-learn]');
  if (b?.matches(':focus-visible')) learnAt(b);
});
document.addEventListener('focusout', () => {
  if (lc.at) hideLearn();
});
document.addEventListener(
  'pointerdown',
  (e) => {
    if (lc.classList.contains('on') && !e.target.closest?.('#learn,[data-do=learn]')) hideLearn();
  },
  true,
);
document.addEventListener(
  'scroll',
  () => {
    if (lc.at) hideLearn();
  },
  true,
);
const farmOf = (d) => {
  const R = d.regions || [],
    T = R.map((r, i) => [i, (r.rough ? 0 : 2) + (r.months?.length ? 1 : 0) + (r.visit ? 1 : 0) + (r.lo ? 1 : 0)]).sort(
      (a, b) => b[1] - a[1],
    );
  return T[0]?.[0] ?? 0;
};
async function menu(iso) {
  // choose what to brew
  const my = ++token;
  veil.classList.add('on');
  hush();
  if (!cur || cur.iso !== iso) {
    try {
      cur = await get(iso);
    } catch {
      return go('/world');
    }
  }
  store.at = iso;
  if (!store.visited.includes(iso)) store.visited.push(iso);
  save();
  const d = cur;
  if ((d.recipes || []).length < 2) return go(`/${iso}/brew/local`);
  if (!LOOK[iso]) LOOK[iso] = await survey(iso);
  sky(d.region);
  stage.tint(d.region);
  stage.clear();
  await wait(calm ? 0 : 0.35);
  if (my !== token) return;
  setView(stage);
  stage.mode = null;
  const m = recipeOf(d) || d.recipes[0],
    L = d.recipes.filter((r) => r !== m),
    best = (r) => store.made?.[iso + r.id],
    stars = (v) =>
      v == null
        ? ''
        : `<span class="cupsv" title="Best score ${v}">${[1, 2, 3].map((q) => `<i class="${v >= [40, 70, 90][q - 1] ? 'on' : ''}"></i>`).join('')}</span>`;
  show(
    'menu',
    `${bar(back(d.name, `/${iso}/recipes`))}<section class="menu fade"><h1>What will you brew?</h1><div class="mgrid"><button class="dr first" data-go="/${iso}/brew/${esc(m.id)}"><span class="ribbon">Suggested for ${esc(d.name)}</span>${cup3(d, m)}<b>${esc(short(m.n, 40))}</b><small>${esc(wayName(riteOf(d, m)))}</small>${stars(best(m))}<span class="btn go">Brew this one</span></button>${L.map((r) => `<button class="dr" data-go="/${iso}/brew/${esc(r.id)}">${cup3(d, r)}<b>${esc(short(r.n, 34))}</b><small>${esc(wayName(riteOf(d, r)))}</small>${stars(best(r))}</button>`).join('')}</div></section>`,
  );
  thumbs(ui);
  await part(my);
}
async function farm(iso, i) {
  // a visit to a growing region
  const my = ++token;
  veil.classList.add('on');
  hush();
  if (!cur || cur.iso !== iso) {
    try {
      cur = await get(iso);
    } catch {
      return go('/world');
    }
  }
  const d = cur,
    R = d.regions || [];
  if (!R.length) {
    veil.classList.remove('on');
    return go(`/${iso}/beans`);
  }
  store.at = iso;
  if (!store.visited.includes(iso)) store.visited.push(iso);
  save();
  sky(d.region);
  sfx.whoosh();
  i = clamp(+i || 0, 0, R.length - 1);
  const r = R[i],
    P = await farmV.load(d, i, W.c[iso].lat);
  await wait(calm ? 0 : 0.35);
  if (my !== token) return;
  setView(farmV);
  const SO = SOILS[farmV.soil];
  const sh = P
    ? [
        ['tree', 'Trees', '#3a8250'],
        ['crop', 'Crops', '#d2b444'],
        ['grass', 'Grass', '#a3bb5c'],
        ['town', 'Towns', '#c29a7c'],
        ['water', 'Water', '#4a98b8'],
      ]
        .map(([k, n, c]) => [n, c, P.share[k] || 0])
        .concat([['Shrub and other', '#7f9150', 1 - Object.values(P.share).reduce((a, b) => a + b, 0)]])
        .filter((x) => x[2] > (x[0][0] === 'S' ? 0.015 : 0.004))
    : [];
  const note = `${sh.length ? `<div class="cover" role="img" aria-label="${sh.map((x) => `${x[0]} ${Math.round(x[2] * 100)}%`).join(', ')}">${sh.map((x) => `<i style="flex:${x[2].toFixed(3)};background:${x[1]}" title="${x[0]} ${Math.round(x[2] * 100)}%"></i>`).join('')}</div><ul class="covl">${sh.map((x) => `<li><i style="background:${x[1]}"></i>${x[0]} <b>${x[2] < 0.01 ? 'under 1' : Math.round(x[2] * 100)}%</b></li>`).join('')}</ul>` : ''}<button class="soilb" data-f="soil"><svg viewBox="0 0 34 60" aria-hidden="true">${SO.h.map((c, j) => `<rect y="${[0, 8, 24, 43][j]}" width="34" height="${[9, 17, 20, 17][j]}" fill="${c}"/>`).join('')}<path d="M17 0c1 14-3 22 0 38M17 9c-6 2-8 7-12 9M17 14c6 1 7 6 12 7M17 24c-4 2-5 5-9 7" fill="none" stroke="#ecd3a6" stroke-width="1.6"/></svg><span><small>${farmV.known ? 'Likely soil' : 'Typical soil'}</small><b>${SO.n}</b>${SO.say}</span></button>${farmV.way.say ? `<p><b>How it grows</b> ${esc(farmV.way.say)}${farmV.way.src ? ` ${src(farmV.way.src)}` : ''}</p>` : ''}${record(d, d.r?.regions?.[r.id]?.taste, { src }, { title: 'In the cup' }) || (r.cup ? `<p><b>In the cup</b> ${esc(r.cup)}</p>` : '')}${r.vars ? `<p><b>Beans</b> ${esc(r.vars)}</p>` : ''}${r.visit ? `<p><b>Go there</b> ${esc(r.visit)}</p>` : ''}<p class="note">${P ? `The land is real: 16 by 16 km around ${P.town ? 'the nearest town' : 'the recorded point'}, with heights ${P.k > ((P.hi - P.lo) / 1600) * 1.05 ? 'stretched to show the hills' : 'true to scale'} and land cover from ESA WorldCover 2021. Coffee under shade trees counts as trees there. The hills behind the field come from the same heights. The coffee plot itself is drawn by the game.` : 'The exact spot is not known, so this uses a typical farm for the region, not a real view.'}</p>${src(r.src)}`,
    rail = `<nav class="frms" aria-label="Growing regions of ${esc(d.name)}">${R.map((q, j) => `<button data-go="/${iso}/farm/${j}" aria-pressed="${j === i}">${esc(q.n)}<small>${esc((q.alt || '').replace(/\s*\([^)]*(ft|feet)[^)]*\)/i, ''))}</small></button>`).join('')}</nav>`;
  const X = {
    d,
    r,
    i,
    iso,
    P,
    farm: farmV,
    note,
    rail,
    H: {
      ico,
      short,
      toast,
      over,
      src,
      go: (h, same) => {
        if (same) route();
        else go(h);
      },
    },
  };
  show('farm', bar(back(d.name, `/${iso}/beans`)) + Harvest.hud(X));
  mark(d, 'g' + i);
  Harvest.run(X);
  thumbs(ui);
  await part(my);
}
const toolOf = (d, k) => {
    const i = (d.tools || []).findIndex((t) => t.m === k);
    return i < 0 ? '' : i;
  },
  lookOf = (d, k) => {
    const t = d.tools?.[toolOf(d, k)];
    return t ? lk(t) : k;
  };
async function brewing(iso, id) {
  if (!(await bench(iso))) return;
  const d = cur,
    rec = d.recipes?.find((r) => r.id === id) || recipeOf(d) || d.recipes?.[0],
    way = riteOf(d, rec),
    rit = RITUAL[way] || [wayName(way)],
    sp = spec(d, rec),
    dk = key3(d, rec),
    pics = { cup: dk, all: sp.w?.length ? keyS(d, ...sp.w[0]) : dk };
  brewing.id = rec?.id || 'local';
  brew?.end();
  stage.orbit.offY = narrow() ? 0.1 : 0.15;
  const plan = brewPlan(way, sp, pics, rec);
  show(
    'brew',
    `${bar(back(d.recipes?.length > 1 ? 'Menu' : d.name, d.recipes?.length > 1 ? `/${iso}/brew` : `/${iso}/recipes`))}<section class="head fade"><h1 class="${(short(rec?.n) || rit[0]).length > 11 ? 'long' : ''}">${esc(short(rec?.n) || rit[0])}</h1></section><section class="brewui"><div class="whole" id="wh" role="progressbar" aria-label="How far the drink has come" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" hidden><svg viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="wc"><path d="M7 10h28l-2.5 26a5 5 0 01-5 4.5h-13a5 5 0 01-5-4.5z"/></clipPath></defs><path d="M34 16h4.5a5.5 5.5 0 010 11H33" fill="none" stroke="#24130c" stroke-width="3"/><path d="M7 10h28l-2.5 26a5 5 0 01-5 4.5h-13a5 5 0 01-5-4.5z" fill="#fff"/><g clip-path="url(#wc)"><g id="wf"><path d="M-30 0q7.5-3 15 0t15 0 15 0 15 0 15 0 15 0v44H-30z" fill="#5a2a14"/><path d="M-30 0q7.5-3 15 0t15 0 15 0 15 0 15 0 15 0v3H-30z" fill="#d8a05c"/></g></g><path d="M7 10h28l-2.5 26a5 5 0 01-5 4.5h-13a5 5 0 01-5-4.5z" fill="none" stroke="#24130c" stroke-width="3" stroke-linejoin="round"/></svg><p><b id="wn"></b><span id="ws"></span></p><strong id="wp">0%</strong></div><ol class="path">${plan.map((p) => `<li><button data-do="learn" aria-label="${esc(p.title)}" ${p.pic ? 'disabled' : `data-learn="${lookOf(d, p.k)}|${toolOf(d, p.k)}"`}>${th(p.pic || 't:' + lookOf(d, p.k))}</button><b></b></li>`).join('')}</ol><h2 class="show" id="bt"></h2><p id="bs"></p><div class="meter" id="mt"><i></i><u></u><s></s></div><p class="mt" id="mx"></p><div id="bb"></div></section><div id="tags"></div>`,
  );
  thumbs(ui);
  const N = plan.length,
    cheer = (q) =>
      q >= 1
        ? 'Ready to drink'
        : q > 0.82
          ? 'Nearly ready'
          : q > 0.6
            ? 'Smelling good'
            : q > 0.45
              ? 'Halfway there'
              : q > 0.2
                ? 'Coming along nicely'
                : 'Just getting started';
  let at = -1,
    peak = 0;
  const prog = (i, p) => {
    if (i < 0) return;
    if (i !== at) {
      at = i;
      peak = 0;
    }
    peak = Math.max(peak, clamp(p || 0));
    const q = clamp((i + peak) / N),
      w = $('#wh');
    if (!w) return;
    const pc = Math.round(q * 100);
    if (prog.pc === pc && prog.i === i && prog.w === w) return;
    prog.pc = pc;
    prog.i = i;
    prog.w = w;
    w.hidden = false;
    w.setAttribute('aria-valuenow', pc);
    $('#wn').textContent = i < N ? `Step ${i + 1} of ${N}` : 'All steps done';
    $('#ws').textContent = cheer(q);
    $('#wp').textContent = pc + '%';
    $('#wf').style.transform = `translateY(${(41 - q * 30).toFixed(1)}px)`;
    const li = $$('.path li')[i];
    if (li) li.style.setProperty('--p', peak.toFixed(3));
  };
  const m = $('#mt'),
    UI = {
      about: (u, p, pin) => {
        if (!u) return hideLearn();
        const i = toolOf(d, u.k);
        lc.at = null;
        showLearn(
          u.m,
          u.t || { n: u.n, use: u.u },
          { left: p[0] - 46, right: p[0] + 46, top: p[1] - 46, bottom: p[1] + 46, width: 92, height: 92 },
          pin,
          pin && i !== '' ? `<button class="btn sm" data-go="/${iso}/tool/${i}">Look closer</button>` : '',
        );
      },
      step: (o) => {
        if (!$('#bt')) return;
        if (o.title) $('#bt').textContent = o.title;
        if (o.say != null || o.n) $('#bs').textContent = o.say || '';
        if (o.n) prog(o.i, 0);
        if (o.n)
          $$('.path li').forEach((e, j) => {
            e.className = j < o.i ? 'ok' : j === o.i ? 'on' : '';
            if (j === o.i) e.scrollIntoView({ block: 'nearest', inline: 'center' });
          });
        if (!o.keep) UI.button(null);
        UI.label = o.btn;
      },
      say: (t) => {
        $('#bs').textContent = t;
      },
      meter: (o) => {
        if (o?.p != null) prog(at, o.p);
        if (!o) {
          m.hidden = true;
          $('#mx').textContent = '';
          return;
        }
        m.hidden = false;
        const [i, u, s] = m.children,
          v = clamp(o.v);
        m.classList.toggle('roast', !!o.roast);
        i.style.transform = `scaleX(${v})`;
        s.style.left = v * 100 + '%';
        u.hidden = o.lo == null;
        if (o.lo != null) {
          u.style.left = o.lo * 100 + '%';
          u.style.width = (o.hi - o.lo) * 100 + '%';
        }
        if ($('#mx').textContent !== o.text) $('#mx').textContent = o.text;
      },
      button: (f) => {
        const b = $('#bb');
        if (!b) return;
        b.innerHTML = f ? `<button class="btn go" style="margin-top:12px">${esc(UI.label || 'Done')}</button>` : '';
        if (f) b.firstChild.onclick = f;
      },
      tags: (L, f) => {
        const t = $('#tags');
        if (!t) return [];
        t.innerHTML = L.map(
          (x) =>
            `<button lang="${{ DK: 'da', DE: 'de', AT: 'de', CH: 'de', LI: 'de', SE: 'sv', NO: 'nb', FI: 'fi', NL: 'nl', BE: 'nl', HU: 'hu', IS: 'is' }[iso] || 'en'}" class="tag${x.length > 26 || /\S{12}/.test(x) ? ' wide' : ''}">${esc(x)}</button>`,
        ).join('');
        [...t.children].forEach((b, i) => (b.onclick = () => f(i)));
        return [...t.children];
      },
      scored: (v) => {
        prog(at, 1);
        const li = $('.path li.on');
        if (li) {
          li.style.setProperty('--v', v / 100);
          $('b', li).textContent = v;
          li.className = 'ok';
        }
        const e = document.createElement('div');
        e.className = 'score';
        e.textContent = v >= 92 ? 'Perfect' : v >= 75 ? 'Lovely' : v >= 50 ? 'Drinkable' : 'Oh dear';
        ui.append(e);
        setTimeout(() => e.remove(), 950);
      },
    };
  const b = (brew = new Brew(stage, UI));
  let out;
  try {
    const all = b.run(way, d, rec, sp, pics, isCold(rec, sp, way));
    part();
    out = await all;
  } catch (e) {
    if (e.message !== 'stopped') {
      console.error(e);
      toast('Something went wrong with the brew. Try again.');
      go(`/${iso}/recipes`);
    }
    return;
  }
  b.end();
  const v = Math.round(out.reduce((a, x) => a + x[1], 0) / out.length),
    best = store.brews[iso] || 0;
  store.last = [iso, rec?.id, v, short(rec?.n) || rit[0], dk];
  store.brews[iso] = Math.max(best, v);
  store.cups = (store.cups || 0) + 1;
  if (rec) {
    const M = (store.made ||= {});
    M[iso + rec.id] = Math.max(M[iso + rec.id] || 0, v);
  }
  save();
  if (!narrow()) {
    stage.orbit.off = 0.15;
    stage.orbit.offY = 0;
  } else stage.orbit.offY = 0.25;
  const word =
    v >= 90 ? 'A perfect cup' : v >= 75 ? 'A lovely cup' : v >= 50 ? 'A drinkable cup' : 'One for the plants';
  show(
    'done',
    `${bar(back(d.name, `/${iso}/recipes`))}<section class="card done fade"><h1>${word}</h1><p>${v} out of 100${best && v > best ? `, your best here so far` : best ? `. Your best here is ${Math.max(best, v)}` : ''}.${v < 40 ? ' You need 40 for the Brew seal.' : ''}</p>${tasteOf(d, rec)}<ol class="sum">${out.map(([a, c, k]) => `<li>${th(k.includes(':') ? k : 't:' + lookOf(d, k))}<span>${esc(a)}</span><em aria-hidden="true">${[0, 1, 2, 3, 4].map((q) => `<i class="${c >= q * 20 + 10 ? 'on' : ''}"></i>`).join('')}</em><b>${c}</b></li>`).join('')}</ol><div class="row"><button class="btn go" data-do="again">Brew again</button>${d.recipes?.length > 1 ? `<button class="btn" data-go="/${iso}/brew">Another drink</button>` : ''}<button class="btn line" data-go="/${iso}/places">Find one in ${esc(d.name)}</button></div>${rec ? `<h2>Make it at home</h2><h3>${esc(rec.n)}</h3>${recipeCard(d, rec, 1)}` : ''}<p class="note" style="margin-top:14px">The game follows the general steps for this kind of drink. The recipe above is what the source records for ${esc(d.name)}.</p></section>`,
  );
  thumbs(ui);
  if (v >= 40) {
    await wait(0.5);
    earn('brew');
  }
}

// ================= passport and stamps =================
const outline = {};
async function shapeOf(iso) {
  if (outline[iso]) return outline[iso];
  const g = await fetch(`data/relief/${iso}.json`).then((r) => r.json());
  return (outline[iso] = g.c
    .filter((c) => c.m)
    .flatMap((c) =>
      c.rings.map(
        (r) =>
          'M' +
          r[0]
            .reduce(
              (s, v, i, a) => (i % 2 ? s : s + `${(a[i] / 1000).toFixed(2)} ${(-a[i + 1] / 1000).toFixed(2)}L`),
              '',
            )
            .slice(0, -1) +
          'Z',
      ),
    )
    .join(''));
}
const stampSvg = (iso) => stamp(iso, W.c[iso], store.stamps[iso], shapeOf);
async function stampUp(iso) {
  const s = await stampSvg(iso);
  over.innerHTML = `<section class="modal slam" role="dialog" aria-modal="true" aria-label="New stamp">${s}<p>${esc(name(iso))} is in your passport. ${5 - seals(iso).length ? `${5 - seals(iso).length} more seals would complete it.` : ''}</p><button class="btn go" data-do="close">Keep going</button></section>`;
  sfx.stamp();
  $('.btn', over).focus();
}
async function passport() {
  const S = Object.entries(store.stamps).sort((a, b) => b[1] - a[1]),
    r = rank();
  over.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-label="Passport"><button class="x" data-do="close" aria-label="Close">${ico('x')}</button><h1${store.tour?.done ? ' class="flown"' : ''}>${r.name}${store.tour?.done ? `<span class="wingb" role="img" aria-label="Pilot’s wings, earned on the guided tour" title="Earned on the guided tour">${wings}</span>` : ''}</h1><dl class="stats"><div><dt>stamps of ${W.order.length}</dt><dd>${S.length}</dd></div><div><dt>countries seen</dt><dd>${store.visited.length}</dd></div><div><dt>km flown</dt><dd>${fmt(Math.round(store.km))}</dd></div><div><dt>cups brewed</dt><dd>${store.cups || 0}</dd></div><div><dt>kinds of coffee met, of ${Object.keys(SHAPES).length}</dt><dd>${Object.keys(store.beans).length}</dd></div><div><dt>tools handled</dt><dd>${Object.keys(store.tools).length}</dd></div>${store.blind ? `<div><dt>best Blind Cup</dt><dd>${store.blind}</dd></div>` : ''}</dl><p class="note">${r.next ? `${r.left} points to ${r.next}.` : 'There is no higher rank.'}</p><div class="xp"><i style="transform:scaleX(${r.k.toFixed(3)})"></i></div>${S.length ? `<div class="stamps">${S.map(([i]) => `<button data-go="/${i}" data-st="${i}" style="--r:${(hash(i) % 15) - 7}deg" aria-label="${esc(name(i))}"><span class="pfl">${Signs.flag(i)}</span></button>`).join('')}</div>` : '<p class="empty">No stamps yet. Earn three of the five seals in any country to get its stamp.</p>'}${store.trip.length ? `<h2 class="show" style="font-size:30px;margin:30px 0 8px">Places you plan to visit</h2>${store.trip.map((p) => `<div class="li"><h3>${esc(p.n)}</h3><p>${esc([p.city, name(p.iso)].filter(Boolean).join(', '))}</p></div>`).join('')}` : ''}<div class="row" style="margin-top:26px">${Tour?.active() ? '' : `<button class="btn sm" data-do="tour">${store.tour?.at ? 'Continue the tour' : 'Guided tour'}</button>`}<button class="btn sm line" data-do="credits">Credits</button><button class="btn sm line" data-do="reset">Erase my progress</button></div></section>`;
  $('.x', over).focus(); // the stamps are inked one after the other, so a full passport opens at once
  for (const b of $$('[data-st]', over)) {
    const s = await stampSvg(b.dataset.st);
    if (!b.isConnected) return;
    b.insertAdjacentHTML('afterbegin', s);
  }
}

// ================= voyages =================
const VOY = [
  [
    'Seven Beans',
    'Coffee was a guarded crop in Yemen until the pilgrim Baba Budan is said to have carried seven seeds home to India, around 1670.',
    ['ET', 'YE', 'IN'],
  ],
  [
    'The Dutch Relay',
    'From India to Java in 1696, then from Amsterdam to Suriname in 1712, and on to its neighbours by 1721.',
    ['IN', 'ID', 'NL', 'SR', 'GY'],
  ],
  [
    'Island Hoppers',
    'Haiti passed coffee to Cuba in 1748 and Nicaragua in 1796. Cuba passed it to Guatemala in 1773 and Honduras in 1799.',
    ['HT', 'CU', 'GT', 'NI', 'HN'],
  ],
  [
    'Foam and Copper',
    'One small pot, many names: cezve, briki, džezva, rakwa, kanaka.',
    ['TR', 'GR', 'BA', 'LB', 'EG', 'AM'],
  ],
  ['The Clay Pot', 'The jebena and its ceremonies, around the Red Sea.', ['ET', 'ER', 'SD', 'DJ', 'SO']],
  [
    'The Third of a Cup',
    'Pale coffee, cardamom, and a cup that is never filled.',
    ['SA', 'AE', 'OM', 'QA', 'KW', 'BH'],
  ],
  ['Cloth and Gravity', 'A cotton sock, a wooden stand and patience.', ['CR', 'BR', 'VE', 'MG', 'TH']],
  ['The Long Pour', 'Coffee thrown through the air to cool it and raise a froth.', ['IN', 'MY', 'SG', 'BN']],
  [
    'Far From Any Farm',
    'None of these countries grows coffee, and all of them have a way with it.',
    ['FI', 'IS', 'MN', 'LT', 'BY'],
  ],
  ['Small Islands', 'Tiny growers in big oceans.', ['JM', 'CV', 'ST', 'WS', 'VU', 'TL']],
];
const brewed = (i) => seals(i).includes('brew');
function voyages() {
  over.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-label="Voyages"><button class="x" data-do="close" aria-label="Close">${ico('x')}</button><h1>Voyages</h1><p style="margin-top:12px;max-width:40em">Brew the local cup at every stop to finish a voyage. Each one is worth 100 points.</p><div class="voy">${VOY.map(([n, t, s]) => `<article><h2>${n}</h2><p>${t}</p><div class="legs">${s.map((i) => `<button class="chip ${brewed(i) ? 'ok' : ''}" data-go="/${i}">${esc(name(i))}</button>`).join('')}</div>${store.voyages[n] ? '<p class="note" style="margin-top:8px">Finished</p>' : ''}</article>`).join('')}</div></section>`;
  $('.x', over).focus();
}
function checkVoyages() {
  for (const [n, , s] of VOY)
    if (!store.voyages[n] && s.every(brewed)) {
      store.voyages[n] = 1;
      store.xp += 100;
      save();
      setTimeout(() => {
        toast(`Voyage finished: ${n}. 100 points.`, 4);
        sfx.good();
      }, 1500);
    }
}

// ================= follow the bean =================
function spread() {
  go('/world/time');
}
spread.stop = () => {
  closeWorld();
  if (globe.mode === 'era') globe.mode = 'grow';
};
async function eras(y) {
  // twelve centuries of coffee, played across the map
  const my = ++token,
    was = screen;
  if (game || globe.mode === 'blind') endGame();
  setView(globe);
  hush();
  veil.classList.remove('on');
  if (was !== 'world') globe.setGlobe(!!store.round, was === 'load');
  mapNames(false);
  globe.enabled = true;
  globe.busy = false;
  globe.spin = 0;
  globe.sel = null;
  globe.clearArcs();
  globe.trail = null;
  globe.traveller.visible = globe.shrubs.visible = false;
  globe.shadow.visible = false;
  if (globe.mode === 'grow') globe.mode = 'era';
  let v;
  try {
    v = await openWorld(hx(), globe, y);
  } catch (e) {
    console.error(e);
    toast('The timeline could not be loaded. Check your connection.');
    return go('/world');
  }
  if (my !== token) return closeWorld();
  if (window.__game) window.__game.era = v;
}

// ================= blind cup =================
let game = null;
const HUB = '.hubp,.lens,.props,.find';
function blind() {
  globe.sel = null;
  mapNames(false);
  $$(HUB, ui).forEach((e) => e.remove());
  globe.setMode('brew');
  globe.mode = 'blind';
  globe.color = blindColor;
  globe.recolor();
  globe.traveller.visible = false;
  globe.off = narrow() ? 0 : -0.08;
  globe.offY = narrow() ? 0.2 : 0;
  globe.spin = 0;
  const P = W.order
    .filter((i) => W.c[i].clues?.length >= 4 && W.c[i].k[0] >= 14)
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);
  game = { P, n: 0, pts: 0, clue: 1, tries: 0, over: false };
  ask();
}
const baseColor = Globe.prototype.color;
function blindColor(i) {
  return '#d9c79a';
}
function ask(note) {
  const g = game,
    iso = g.P[g.n],
    c = W.c[iso],
    worth = [100, 75, 50, 30, 20][g.clue - 1];
  $('.quiz')?.remove();
  ui.insertAdjacentHTML(
    'beforeend',
    `<section class="card quiz ${note ? '' : 'fade'}"><h2 class="show">Blind Cup, ${g.n + 1} of 5</h2><p style="margin-top:8px">${note || 'Whose coffee is this? Find the country on the map and pick it.'}</p><ol>${c.clues
      .slice(0, g.clue)
      .map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`)
      .join(
        '',
      )}</ol><div class="row">${g.done ? `<button class="btn go sm" data-do="nextq">${g.n < 4 ? 'Next cup' : 'See my score'}</button><button class="btn line sm" data-go="/${iso}">Fly there</button>` : `${g.clue < c.clues.length ? `<button class="btn sm" data-do="clue">Another clue</button>` : `<button class="btn sm line" data-do="giveup">Tell me</button>`}<span class="note">Worth ${worth} now. You have ${g.pts}.</span>`}<button class="btn line sm" data-do="endblind">Stop</button></div></section>`,
  );
}
function mystery() {
  globe.sel = null;
  mapNames(false);
  $$(HUB + ',.quiz', ui).forEach((e) => e.remove());
  globe.setMode('brew');
  globe.mode = 'blind';
  globe.spin = 0;
  globe.traveller.visible = false;
  game = { post: 1 };
  Mystery.start({ W, globe, ico, name, toast, go });
  if (window.__game) window.__game.post = Mystery;
}
function guess(iso) {
  if (game.post) return Mystery.guess(iso);
  const g = game;
  if (!iso || g.done) return;
  const t = g.P[g.n],
    c = W.c[t];
  if (iso === t) {
    const w = [100, 75, 50, 30, 20][g.clue - 1];
    g.pts += w;
    g.done = 1;
    globe.sel = t;
    sfx.good();
    globe.look(t);
    ask(`Yes, ${esc(c.n)}. ${w} points.`);
  } else {
    const d = Math.round(km(W.c[iso], c));
    sfx.bad();
    g.tries++;
    if (g.clue < c.clues.length) {
      g.clue++;
      ask(`Not ${esc(name(iso))}. It is ${fmt(d)} km from there. Here is another clue.`);
    } else {
      g.done = 1;
      globe.sel = t;
      globe.look(t);
      ask(`Not ${esc(name(iso))}. It was ${esc(c.n)}, ${fmt(d)} km away.`);
    }
  }
}
function nextq() {
  const g = game;
  g.n++;
  g.clue = 1;
  g.done = 0;
  globe.sel = null;
  if (g.n < 5) return ask();
  const best = g.pts > store.blind;
  if (best) store.blind = g.pts;
  store.xp += Math.round(g.pts / 10);
  save();
  $('.quiz').innerHTML =
    `<h2 class="show">${g.pts} of 500</h2><p style="margin:12px 0 18px">${g.pts >= 400 ? 'You could order anywhere.' : g.pts >= 200 ? 'A well-travelled palate.' : 'The globe is large. Another round will help.'}${best ? ' That is your best score.' : ''}</p><div class="row"><button class="btn go sm" data-do="blind">Play again</button><button class="btn line sm" data-do="endblind">Back to the globe</button></div>`;
}
function endGame() {
  if (game?.post) {
    Mystery.stop();
    globe.traveller.visible = true;
    globe.setAt?.(store.at);
  }
  globe.color = baseColor;
  globe.mode = 'grow';
  game = null;
}

// the display face has no Arabic, Greek, Cyrillic or East Asian letters; such words use the text
// face throughout
const NOFACE = /[\u0250-\u02af\u0370-\u1dff\u2c00-\uffff]/,
  SHOWN = 'h1,h2,.yy,.bubble b,.first b,.words .w,.num,.show,.yr,.bub,.leafy b,.huge';
const face = () => {
  for (const r of [ui, over]) $$(SHOWN, r).forEach((e) => e.classList.toggle('plain', NOFACE.test(e.textContent)));
};
for (const r of [ui, over]) new MutationObserver(face).observe(r, { childList: true, subtree: true });

// ================= actions =================
const DO = {
  spot: () => Wild.spot(),
  sketch: (b) => Wild.open(b.dataset.v),
  whistle: () => {
    if (!Wild.call()) {
      over.innerHTML = '';
      toast('Look for it on the map of this country.');
    }
  },
  follow: spread,
  blind2: () => later(blind),
  mystery: () => (screen === 'world' ? mystery() : later(mystery)),
  begin: () => {
    store.started = true;
    save();
    go('/' + store.at);
  },
  tour: () => tour(),
  credits: () => credits(),
  sound: (b) => {
    setSound(!store.sound);
    save();
    b.innerHTML = ico(store.sound ? 'on' : 'off');
    b.setAttribute('aria-pressed', store.sound);
    if (store.sound) sfx.cup();
  },
  bag: () => {
    sfx.cup();
    Bag.open();
  },
  passport,
  voyages,
  lens: () => {
    const f = $('#find');
    f.classList.toggle('on');
    if (f.classList.contains('on')) $('#q').focus();
  },
  legend: (b) => {
    const p = $('.lgp'),
      o = p.hidden;
    p.hidden = !o;
    b.setAttribute('aria-expanded', o);
    sfx.tap();
  },
  roll: (b) => {
    const on = !globe.wm;
    store.round = on;
    save();
    globe.setGlobe(on);
    globe.gd = 9;
    if (on) {
      const c = W.c[globe.sel || store.at];
      globe.lookAt(c.lat, c.lon, 1.2, narrow() ? 9 : 10.6);
    } else globe.lookAt(14, narrow() ? W.c[globe.sel || store.at].lon : 10, 1.2, 9);
    home();
    b.innerHTML = on ? BR.sheet : BR.roll;
    b.title = on ? 'Spread the map flat' : 'Roll the map into a globe';
    b.setAttribute('aria-label', b.title);
    sfx.whoosh();
  },
  close: () => {
    const d = isOpen();
    over.innerHTML = '';
    if (d && screen === 'country' && $('.pack')) {
      const b = $('#body'),
        t = b.scrollTop,
        on = !b.querySelector('.bigt');
      if (on) {
        b.innerHTML = TABS[tab][2](cur);
        thumbs(b);
        AFTER[tab]?.(cur);
        b.scrollTop = t;
      }
    }
  },
  mode: (b) => {
    globe.setMode(b.dataset.v);
    $$('.modes button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    key();
    sfx.tap();
  },
  choose: (b) => choose(b.dataset.v),
  unpick: () => pick(null),
  surprise: () => {
    const n = W.order.filter((i) => !store.visited.includes(i)),
      P = n.length ? n : W.order;
    choose(P[Math.floor(Math.random() * P.length)]);
  },
  spread,
  blind: () => {
    $('.quiz')?.remove();
    blind();
  },
  clue: () => {
    game.clue++;
    ask();
  },
  giveup: () => {
    game.done = 1;
    const t = game.P[game.n];
    globe.sel = t;
    globe.look(t);
    ask(`It was ${esc(name(t))}.`);
  },
  nextq,
  endblind: () => {
    endGame();
    world();
  },
  sign: (b) => {
    sfx.tap();
    openSign(cur, b.dataset.v);
  },
  photo: async (b) => {
    sfx.tap();
    const k = b.dataset.iso,
      d = k && k !== cur?.iso ? await get(k).catch(() => null) : cur;
    if (d) openPhoto(d, +b.dataset.v);
  },
  art: () => {
    const off = Art.swap(),
      b = $('#body'),
      y = b?.scrollTop || 0,
      k = $('.sgc .sgnav [aria-pressed=true]')?.dataset.v;
    sfx.tap();
    if (screen === 'country') {
      setTab(tab);
      b.scrollTop = y;
    }
    if (k) openSign(cur, k);
    toast(off ? 'Drawings everywhere now. Tap the label again for the paintings.' : 'The paintings are back.');
  },
  flip: (b) => {
    const o = b.classList.toggle('open');
    b.setAttribute('aria-expanded', o);
    sfx.tap();
    if (mark(cur, b.dataset.v)) b.classList.add('seen');
  },
  recipe: (b) => {
    const r = cur.recipes.find((r) => r.id === b.dataset.v),
      e = $('#body');
    mark(cur, 'r:' + r.id);
    e.innerHTML = recipeCard(cur, r);
    e.scrollTop = 0;
    sfx.cup();
  },
  region: (b) => mountains(+b.dataset.v),
  morep: () => list(null, 1),
  untown: () => cup.onPick(null),
  tab: (b) => (b.dataset.v === 'beans' && history.state?.lot ? history.back() : setTab(b.dataset.v)),
  type: (b) => {
    $$('#body .types button').forEach((c) => c.setAttribute('aria-pressed', c === b));
    cup.closeTown(true);
    list(cur.places.filter((p) => !b.dataset.v || p.t === b.dataset.v));
  },
  place: (b) => place(b.dataset.v),
  say: (b) => {
    if (!say(b.dataset.v, cur.lang)) toast('This device has no voice for that language.');
  },
  trip: (b) => {
    const id = b.dataset.v;
    if (inTrip(id)) store.trip = store.trip.filter((p) => p.id !== id);
    else {
      const p = cur.places.find((q) => q.id === id);
      store.trip.push({
        iso: cur.iso,
        id,
        n: p.n,
        city: p.city,
        lat: p.lat,
        lon: p.lon,
        x: p.x,
        y: p.y,
        hours: p.hours,
        addr: p.addr,
        order: p.order,
        map: p.map,
      });
      toast(`${p.n} added. See the Visit tab.`);
    }
    save();
    place(id);
  },
  untrip: (b) => {
    store.trip = store.trip.filter((p) => p.id !== b.dataset.v);
    save();
    setTab('visit');
  },
  kml: () => file(`coffee-${cur.iso}.kml`, kml(cur), 'application/vnd.google-earth.kml+xml'),
  txt: () => file(`coffee-${cur.iso}.txt`, txt(cur), 'text/plain'),
  stage: (b) => {
    const n = Labels.tapStage(cur, b);
    sfx.tap();
    if (n >= 5) earn('bean');
    const q = $('#bq');
    if (q) q.innerHTML = beanQuest(cur);
  },
  beanpick: (b) => {
    const e = $('#body'),
      i = clamp(+b.dataset.v || 0, 0, Labels.list(cur).length - 1);
    e.innerHTML = labelPage(cur, i);
    e.scrollTop = 0;
    sfx.cup();
    const h = `#/${cur.iso}/lab/${i}`;
    if (location.hash.includes('/lab/')) history.replaceState(history.state, '', h);
    else history.pushState({ lot: 1 }, '', h); // its own address, so that Back returns to all labels
  },
  lots: () => (history.state?.lot ? history.back() : setTab('beans')),
  toolpick: (b) => tool.pick(+b.dataset.v),
  part: (b) => tool.part(+b.dataset.v),
  learn: (b) => {
    if (lc.at === b && lc.classList.contains('pin')) hideLearn();
    else learnAt(b, 1);
  },
  again: () => brewing(cur.iso, brewing.id),
  facts: () => openPack(cur, 'know'),
  pack: (b) => (b.dataset.v === 'story' ? go(`/${cur.iso}/time`) : openPack(cur, b.dataset.v)),
  ...Object.fromEntries(
    ['tprev', 'tnext', 'tgo', 'tplay', 'tcard', 'thear'].map((k) => [
      k,
      (b) => {
        sfx.tap();
        timeV?.act?.[k]?.(b.dataset.v);
      },
    ]),
  ),
  factnext: () => nextFact(1),
  factprev: () => nextFact(-1),
  factplace: (b) => {
    const id = b.dataset.v;
    over.innerHTML = '';
    place(id);
  },
  reset: (b) => {
    if (b.dataset.sure) {
      reset();
      location.hash = '';
      location.reload();
    } else {
      b.dataset.sure = 1;
      b.textContent = 'Press again to erase stamps, trips and scores';
    }
  },
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do],[data-go]');
  if (e.target === over) over.innerHTML = '';
  if (!b) return;
  if (b.dataset.go) {
    over.innerHTML = '';
    go(b.dataset.go);
  } else DO[b.dataset.do]?.(b);
});
addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-do]')) {
    e.preventDefault();
    DO[e.target.dataset.do](e.target);
  }
  if (isOpen() && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    e.preventDefault();
    nextFact(e.key === 'ArrowRight' ? 1 : -1);
  }
  if (e.key === 'Escape') {
    if (over.innerHTML) over.innerHTML = '';
    else if (screen === 'world') pick(null);
    else if (screen === 'wtime' && !$('.wc')) go('/world');
    else if (screen === 'country' && $('#body .lotl')) DO.lots();
    else if (screen === 'country' && cup.town) cup.closeTown(true);
    else if (screen === 'country') go('/world/' + cur.iso);
    else if (cur && screen === 'guest') go(`/${cur.iso}/customs`);
    else if (cur && ['lab', 'tool', 'brew', 'done', 'menu', 'farm', 'time'].includes(screen)) go('/' + cur.iso);
  }
  // the search field is hidden until the magnifying glass has been pressed
  if (e.key === '/' && $('#q') && document.activeElement !== $('#q')) {
    e.preventDefault();
    if ($('#find').classList.contains('on')) $('#q').focus();
    else DO.lens();
  }
});

// ================= routing =================
// how a new thing is written down in the coffee bag
function label(k, x) {
  const i = String(x).slice(0, 2),
    r = String(x).slice(3),
    here = cur?.name;
  switch (k) {
    case 'cup': {
      const L = store.last || [];
      return {
        n: L[3] || 'A cup of coffee',
        v: L[2],
        rk: L[1] ? L[0] + L[1] : null,
        th: L[4],
        s: `${name(L[0])}, ${L[2]} out of 100`,
      };
    }
    case 'tool':
      return { n: cur?.tools?.find((t) => lk(t) === x)?.n || learn(x)[0], th: 't:' + x, s: here };
    case 'bean':
      return { n: `${x[0].toUpperCase()}${x.slice(1)} label`, th: `b:${x}`, s: here };
    case 'place': {
      const p = cur?.places?.find((q) => q.id === r);
      return { n: p?.n || 'A new place', s: p?.city || name(i) };
    }
    case 'land':
      return { n: name(x), s: 'Landed' };
    case 'farm':
      return { n: cur?.regions?.find((q) => q.id === x)?.n || 'A farm', s: 'Basket filled' };
    case 'visit':
      return { n: `Guest in ${name(x)}`, v: store.guest?.[x], s: `${store.guest?.[x]} of 100 for manners` };
    case 'day':
      return { n: `A day in ${name(x)}`, s: 'Lived from first cup to last' };
    case 'sketch':
      return { n: Signs.title(x, 'ani') || 'A field sketch', s: name(x) };
    case 'seal':
      return { n: `${SEALS[r]} seal`, s: name(i) };
    case 'stamp':
      return { n: `${name(x)} stamp`, s: 'In your passport' };
    case 'trip':
      return { n: store.trip.find((p) => p.id === x)?.n, s: 'On your trip list' };
    default:
      return { n: '', s: name(i) };
  }
}
// the dock's own screens: a lab, a crew, the trade routes and the journal
const hx = () => ({
  W,
  ico,
  short,
  toast,
  over,
  go,
  get,
  bar,
  back,
  show,
  src,
  host,
  name,
  farmOf,
  label,
  view: setView,
  blip,
  ids: () => globe.ids,
  stampSvg,
  stats: () => {
    const l = $('.bar .led');
    if (l) l.outerHTML = stats();
  },
});
async function cupping(id) {
  const my = ++token;
  veil.classList.add('on');
  hush();
  await wait(calm ? 0 : 0.3);
  if (my !== token) return;
  const h = await openLab(hx(), tableV, id);
  if (my !== token) return;
  if (window.__game) window.__game.lab = h;
  await part(my);
}
async function years(iso, i) {
  // the pop-up book of a country's coffee history
  const my = ++token;
  if (screen === 'time' && cur?.iso === iso && app.view === timeV && timeV.stage)
    return timeV.show(clamp(+i || 0, 0, timeV.stops.length - 1));
  veil.classList.add('on');
  hush();
  hideLearn();
  let d, sv;
  try {
    [d, sv] = await Promise.all([get(iso), survey(iso), wait(calm ? 0 : 0.3)]);
  } catch {
    veil.classList.remove('on');
    toast('That country could not be loaded. Check your connection.');
    return go('/world');
  }
  if (my !== token) return;
  cur = d;
  LOOK[iso] = sv;
  sky(d.region);
  store.at = iso;
  if (!store.visited.includes(iso)) store.visited.push(iso);
  save();
  timeV ||= addView(new TimeView());
  if (app.view === timeV) timeV.leave();
  setView(timeV);
  Wild.history(timeV, d);
  const begin = await openTime({ ...hx(), mark, recipeOf }, timeV, d, sv, i);
  if (my !== token) return;
  if (window.__game) window.__game.time = timeV;
  if (!begin) {
    veil.classList.remove('on');
    return go(`/${iso}/about`);
  }
  if (await part(my)) begin();
}
async function guest(iso) {
  // "Be the guest": a visit to a home or a café, custom by custom
  const my = ++token;
  veil.classList.add('on');
  hush();
  hideLearn();
  let d, G;
  try {
    [d, G] = await Promise.all([get(iso), import('./customs/guest.js'), wait(calm ? 0 : 0.35)]);
  } catch (e) {
    console.error(e);
    veil.classList.remove('on');
    toast('That country could not be loaded. Check your connection.');
    return go('/world');
  }
  if (my !== token) return;
  cur = d;
  store.at = iso;
  if (!store.visited.includes(iso)) store.visited.push(iso);
  save();
  sky(d.region);
  const begin = await G.open({ d, toast, earn, again: () => guest(iso) });
  if (my !== token) return G.end();
  brew?.end();
  stage.clear();
  setView(stage);
  stage.mode = null;
  show('guest', G.screen(d, bar(back(d.name, `/${iso}/customs`))));
  if (window.__game) window.__game.guest = G;
  if (await part(my)) begin();
  else G.end();
}
function desk() {
  setView(globe);
  globe.setGlobe(false, true);
  globe.enabled = false;
  globe.sel = null;
  globe.spin = 0;
  globe.busy = false;
  globe.year = null;
  globe.clearArcs();
  globe.trail = null;
  globe.traveller.visible = false;
  globe.off = globe.offY = 0;
  mapNames(false);
}
async function dock(a, b, c) {
  const my = ++token;
  hush();
  veil.classList.remove('on');
  if (a === 'team') {
    setView(tableV);
    return crew(hx());
  }
  desk();
  if (a === 'routes') return routes(hx(), VOY, brewed);
  await openBook(hx(), b || 'varieties', c);
  if (my === token) thumbs(ui);
}
const later = (f) => {
  go('/world');
  const t = setInterval(() => {
    if (screen === 'world' && !veil.classList.contains('on')) {
      clearInterval(t);
      f();
    }
  }, 60);
  setTimeout(() => clearInterval(t), 4000);
};
function route() {
  if (route.last !== undefined && route.last !== location.hash.split('/').slice(0, 3).join('/')) over.innerHTML = '';
  route.last = location.hash.split('/').slice(0, 3).join('/');
  const [a, b, c] = location.hash.replace(/^#\/?/, '').split('/');
  if (screen === 'brew') {
    brew?.end();
    brew = null;
  }
  Harvest.run.stop?.();
  spread.stop?.();
  if (a !== 'world' && game) endGame();
  if (!a) {
    token++;
    return title();
  }
  if (a === 'tour') {
    history.replaceState(null, '', '#/world');
    route();
    return tour();
  }
  if (a === 'credits') {
    history.replaceState(null, '', '#/');
    route();
    return credits();
  }
  if (a === 'world' && b === 'time') return eras(c);
  if (a === 'world') {
    token++;
    return world(W.c[b] ? b : null);
  }
  if (a === 'lab') return cupping(b);
  if (a === 'journal' || a === 'team' || a === 'routes') return dock(a, b, c);
  if (!W.c[a]) return go('/world');
  store.started = true;
  if (b === 'time') return years(a, c);
  if (b === 'guest') return guest(a);
  if (b === 'lab') return lotLabel(a, c);
  if (b === 'tool') return tool(a, c);
  if (b === 'farm') return farm(a, c);
  if (b === 'brew') return c ? brewing(a, decodeURIComponent(c)) : menu(a);
  return country(a, b || 'about');
}
const tipAt = (x, y, h, s) => {
  tip.innerHTML = h;
  tip.className = 'on' + (s ? ' small' : '');
  const w = tip.offsetWidth,
    k = tip.offsetHeight;
  tip.style.transform = `translate(${clamp(x + 16, 6, innerWidth - w - 6)}px,${clamp(y - k - 12, 6, innerHeight - k - 6)}px)`;
};
(async () => {
  try {
    [W] = await Promise.all([fetch('data/world.json').then((r) => r.json()), paintSkins(), Art.load()]);
    Signs.setNames(W);
    globe = addView(new Globe(W));
    $('#loadmsg').textContent = 'Unrolling the map';
    await globe.load();
    await Promise.all([document.fonts.load('600 20px Vollkorn'), document.fonts.load('16px Asap')]).catch(() => {});
    {
      const h = {
        ico,
        src,
        safe,
        host,
        recipeOf,
        inTrip,
        mine,
        W,
        name,
        short,
        order,
        dist,
        farmOf,
        over,
        look: (i) => LOOK[i],
      };
      setup(h);
      setupDay(h);
      setupFacts(h);
      setupSigns(h);
      Wild.setupWild({
        ...h,
        get,
        go,
        changed: (iso) => {
          drawSeals();
          if (screen === 'country' && cur?.iso === iso && tab === 'about' && $('#body .signs')) {
            const b = $('#body'),
              t = b.scrollTop;
            b.innerHTML = TABS.about[2](cur);
            thumbs(b);
            AFTER.about(cur);
            b.scrollTop = t;
          }
        },
      });
      Bag.init({ ico, name, short, get, cup3, toolIndex, label });
      setupHub({ ...h, get, globe, biome, thumbs });
    }
    farmV = addView(new Farm());
    farmV.onWalk = () => cur && Wild.farm(farmV, cur);
    cup = addView(new CupView());
    stage = addView(new Stage());
    tableV = addView(new CupTable());
    globe.onHover = (i) => {
      canvas.classList.toggle('hot', !!i);
      if (!i || screen === 'title') return tip.classList.remove('on');
      if (game) return tipAt(pointer.x, pointer.y, `<b>${esc(name(i))}</b>`);
      tipAt(pointer.x, pointer.y, `<b>${esc(name(i))}</b>${esc(grows(W.c[i].g))}. ${esc(RITUAL[W.c[i].rit][0])}.`);
    };
    globe.onPick = (i) => {
      if (screen === 'title') {
        if (i) go('/world/' + i);
        return;
      }
      if (screen === 'wtime') return pickWorld(i);
      if (screen !== 'world') return;
      if (game) return guess(i);
      if (i) {
        pick(i);
        if (globe.wm || globe.gd < 6) globe.look(i, 0.9);
        sfx.tap();
      } else pick(null);
    };
    cup.onHover = (h, e) => {
      canvas.classList.toggle('hot', !!h);
      if (!h || (h.place && h.place === cup.hotCup)) return tip.classList.remove('on');
      // the open house wears its name already
      const t = h.place ? h.place.userData.p.n : h.town ? h.town.name : h.region.n;
      tipAt(e.clientX, e.clientY, `<b>${esc(t)}</b>`, 1);
    };
    cup.boxes = panels;
    cup.onTown = townSign;
    {
      let w = innerWidth,
        h = innerHeight,
        id;
      addEventListener('resize', () => {
        if (screen !== 'country' || (Math.abs(innerWidth - w) < 24 && Math.abs(innerHeight - h) < 130)) return;
        clearTimeout(id);
        id = setTimeout(() => {
          w = innerWidth;
          h = innerHeight;
          if (screen !== 'country') return;
          mapSide();
          if (cup.town) {
            cup.home = cup.clearView();
            cup.orbit.fly(cup.square(), 0.8);
          } else cup.near?.();
        }, 160);
      });
    }
    cup.onPick = (h) => {
      if (!h) {
        if (cup.town) {
          cup.closeTown(true);
          if (tab === 'places') setTab('places');
        }
        return;
      }
      if (h.place) place(h.place.userData.p.id, 'map');
      else if (h.town) town(h.town);
      else region(h.region);
    };
    globe.update = ((u) =>
      function (dt, t) {
        u.call(this, dt, t);
        if (tip.classList.contains('on') && this.hot) {
          const w = tip.offsetWidth,
            k = tip.offsetHeight;
          tip.style.transform = `translate(${clamp(pointer.x + 16, 6, innerWidth - w - 6)}px,${clamp(pointer.y - k - 12, 6, innerHeight - k - 6)}px)`;
        }
        if (screen === 'world') placeNames();
      })(globe.update);
    cup.update = ((u) =>
      function (dt, t) {
        u.call(this, dt, t);
        placeLabels();
        hotName();
      })(cup.update);
    {
      let q = 0;
      new MutationObserver(() => {
        q ||= requestAnimationFrame(() => {
          q = 0;
          thumbs();
        });
      }).observe(document.body, { childList: true, subtree: true });
    } // draw any new picture as soon as it appears
    onChange(() => {
      const p = $('.pass b');
      if (p) p.textContent = Object.keys(store.stamps).length;
      const s = $('.pass span');
      if (s) s.textContent = rank().name;
    });
    addEventListener('hashchange', route);
    let was = narrow();
    addEventListener('resize', hoist);
    document.fonts?.ready.then(hoist);
    addEventListener('resize', () => {
      // a turned tablet or a resized window crosses into the other layout
      const n = narrow();
      if (n === was) return;
      was = n;
      if (game) {
        globe.off = n ? 0 : -0.08;
        globe.offY = n ? 0.2 : 0;
      } else if (screen === 'title') {
        globe.off = n ? 0 : -0.17;
        globe.offY = n ? 0.16 : 0;
      } else if (screen === 'world') {
        home();
      } else if (screen === 'country')
        return; // the map fits itself, see above
      else if (screen === 'farm') route();
      else if (screen === 'cupping' || screen === 'guest') return;
      else if (screen === 'done') {
        stage.orbit.off = n ? 0 : 0.15;
        stage.orbit.offY = n ? 0.25 : 0;
      } else if (screen === 'brew') setTimeout(() => (brew?.table ? route() : brew?.refit?.()), 60);
      else route();
    });
    if (/[?&]test\b/.test(location.search))
      window.__game = {
        quick: setQuick,
        wild: Wild,
        globe,
        cup,
        farm: farmV,
        stage,
        store,
        W,
        get,
        go,
        get brew() {
          return brew;
        },
        get cur() {
          return cur;
        },
      };
    start();
    setView(globe);
    if (/^#?\/?(world)?$/.test(location.hash)) await settle();
    route();
    if (store.tour?.on && screen !== 'title') tour(1);
    try {
      sessionStorage.removeItem('tries');
    } catch {
      // no storage, no harm
    }
    setTimeout(() => Signs.load(), 1500); // the drawings of all countries, fetched while the map is being looked at
  } catch (e) {
    console.error(e);
    if (/fetch|load failed|network/i.test(e.message) && location.protocol !== 'file:') return window.lost();
    $('#load').innerHTML =
      `<div class="err"><h1>${NAME}</h1><p>${location.protocol === 'file:' ? 'The game has to be opened through a small web server. Run serve.py in the game folder.' : 'The globe could not be drawn. Your browser may have WebGL turned off, or a file is missing.'}</p></div>`;
  }
})();
