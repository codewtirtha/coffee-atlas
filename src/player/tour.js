// The guided tour for someone who plays for the first time: the pilot of the red plane leads from
// the map to the first passport stamp.
// Nothing here is staged. Every stop is a real action in the real game, so the seals and the stamp
// belong to the player.
// Meanwhile only the action of the stop works. Everything else is locked until the tour is over
// (tour-lock.js).
import { $, $$, esc, clamp, lerp, fmt, pointer, calm } from '../engine/core.js';
import { store, save, seals } from '../engine/store.js';
import { sfx } from '../engine/audio.js';
import { hand } from '../art/hands.js';
import { pic } from '../country/paintings.js';
import { pilot, flyer, wings } from './pilot.js';
import { lock, unlock, renew, tend } from './tour-lock.js';

const HOME = 'ET'; // the tour is flown in Ethiopia
const touch = matchMedia('(pointer: coarse)').matches,
  Tap = touch ? 'Tap' : 'Click',
  tap = Tap.toLowerCase();
let H = null; // what main.js lends: go, name, ico, globe, cup, state(), stampSvg, toast, over, rest(), sound() and more

// ================= the route =================
const ICON = {
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  land: '<path d="M5 21V4M5 5c4-2.5 7 2 14-.5v9c-7 2.5-10-2-14 .5"/>',
  stamp: '<path d="M9.5 13V9.5a3.5 3.5 0 115 0V13M5 17v-1.5A2.5 2.5 0 017.5 13h9a2.5 2.5 0 012.5 2.5V17zM5 20.5h14"/>',
  star: '<circle cx="12" cy="12" r="9"/><path d="M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3z"/>',
  ok: '<path d="M5 12.5l4.5 4.5L19 7"/>',
};
const ico = (k) =>
  ICON[k]
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`
    : H.ico(k);
const WAY = [
  ['map', 'The map'],
  ['land', 'Ethiopia'],
  ['place', 'Place seal'],
  ['tool', 'Tool seal'],
  ['brew', 'Brew seal'],
  ['stamp', 'The stamp'],
  ['star', 'Where next'],
];

// ================= the stops =================
// way    its place on the route line      say    what the pilot says (HTML)
// spot   what to look at: an element, or a box on the map [left, top, right, bottom]
// first  what happens when the stop begins
// done   has it happened? May name another stop to go to
// yes    [seal, praise]
// What the player may do has to be named here. All the rest is locked:
// spot   may be pressed itself, unless the card has a button of its own (next)
// free   more buttons: a selector, or a function that returns a list
// press  things in the 3D view: 1 for all of them, or (x, y) => true
// take   does the step when something is pressed in the bright box on the map, or where press says so
// drag   the 3D view can be dragged       zoom   and brought closer
// roll   a list that can be scrolled: a selector
const on = (S, ...k) => k.includes(S.screen) && (S.screen === 'world' || S.iso === HOME);
const world = { here: (S) => S.screen === 'world', enter: () => H.go('/world') },
  land = { here: (S) => on(S, 'country'), enter: () => H.go(`/${HOME}`) };
const count = () => seals(HOME).length,
  big = (w) => ['No', 'One', 'Two', 'Three', 'Four', 'Five'][w];
let seen = new Set(),
  turned = 0,
  zoom = 0,
  slam = 0,
  folded = false,
  best = -1,
  since = 0,
  aid = ''; // what the player has done at this stop

const STOPS = [
  {
    id: 'hello',
    way: 0,
    ...world,
    dim: 1,
    mid: 1,
    title: 'Welcome aboard',
    next: 'Take off',
    say: () =>
      `I fly the little red plane. <b>Three seals make a passport stamp</b>, ${store.stamps[HOME] ? 'and I show you how to earn them.' : 'and we earn your first one together.'} It takes about five minutes. On the way, only what I show you can be ${touch ? 'tapped' : 'clicked'}.`,
    more: () =>
      `<div class="tr-goal"><i class="tr-seal">${ico('place')}</i><i class="tr-seal">${ico('tool')}</i><i class="tr-seal">${ico('brew')}</i><svg class="tr-to" viewBox="0 0 34 16" aria-hidden="true"><path d="M1 8h28M23 2l7 6-7 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="tr-stamp"></span></div>`,
    first: async () => {
      const s = await H.stampSvg(HOME).catch(() => ''),
        e = $('.tr-stamp', box);
      if (e) e.innerHTML = s;
    },
  },
  {
    id: 'drag',
    way: 0,
    ...world,
    quiet: 1,
    drag: 1,
    zoom: 1,
    title: 'Your map',
    say: () =>
      `<b>Drag the map</b> to look around. ${touch ? 'Two fingers bring it closer.' : 'Scroll to come closer.'}`,
    first: () => {
      turned = 0;
      zoom = H.globe.gd;
      H.globe.spin = 0;
    },
    done: () => {
      if (pointer.down && pointer.moved > 90) turned = 1;
      if (Math.abs(H.globe.gd - zoom) > 0.7) turned = 1;
      return turned && !pointer.down && clock > 0.8;
    },
    yes: ['map', 'Good flying!'],
  },
  {
    id: 'pick',
    way: 0,
    ...world,
    quiet: 1,
    free: `#labels [data-v=${HOME}]`,
    press: (x, y) => H.globe.at(x, y) === HOME,
    take: () => H.globe.onPick(HOME),
    title: 'Pick a country',
    say: () => `${fmt(H.count)} countries wait here. <b>${Tap} Ethiopia</b>, the home of coffee.`,
    first: () => {
      H.globe.sel = null;
      H.globe.spin = 0;
      H.globe.look(HOME, calm ? 0.01 : 1.2);
    },
    spot: () => {
      const p = H.globe.screen(HOME),
        r = 40;
      return p.front && p.x > r && p.x < innerWidth - r && p.y > 70 && p.y < innerHeight - r
        ? around([p.x - r, p.y - r, p.x + r, p.y + r], $$(`#labels [data-v=${HOME}]`))
        : null;
    },
    done: () => H.globe.sel === HOME,
  },
  {
    id: 'open',
    way: 0,
    ...world,
    title: 'Your expedition',
    say: () =>
      store.at === HOME
        ? `This card shows how far you are in a country. <b>Open the country.</b>`
        : `This card shows how far you are in a country. <b>Set out</b>, and I fly you there.`,
    first: () => {
      if (H.globe.sel !== HOME) H.pick(HOME);
    },
    spot: () => $(`#expo [data-go="/${HOME}"]`),
    lit: () => $('#expo'),
    done: (S) => S.screen !== 'world' && S.iso === HOME,
  },

  {
    id: 'goal',
    way: 1,
    ...land,
    title: 'Five seals',
    next: 'Let us start',
    spot: () => $('#seals'),
    say: () =>
      `Every country has five seals. <b>Any three put its stamp in your passport.</b> We go for Place, Tool and Brew.`,
  },

  {
    id: 'town',
    way: 2,
    ...land,
    title: 'Find a café',
    free: () => $$('#labels button').filter((e) => e.textContent === capital()?.name),
    take: () => H.cup.onPick({ town: capital() }),
    say: () => `Each little house is a place to drink coffee. <b>${Tap} Addis Ababa</b>, the capital.`,
    first: () => {
      if (H.cup.town) H.cup.closeTown(true);
    },
    spot: addis,
    done: () => !!H.cup.town,
  },
  {
    id: 'cafes',
    way: 2,
    ...land,
    slim: 1,
    at: (w, h, W, V) => (W > 860 ? [20, V - h - 20] : [(W - w) / 2, W > 700 ? V - h - 20 : 4]),
    // "All places" leads back to the whole country: from there a town is the way to the next house
    free: () => $$(`#body [data-do=place],#body [data-do=tab][data-v=places]${H.cup.town ? '' : ',#labels button'}`),
    press: (x, y) => {
      const p = H.cup.pick(x, y);
      return !!(p?.place || (!H.cup.town && p?.town));
    },
    roll: '#body',
    slots: ['place', 3],
    say: () =>
      seen.size
        ? `${seen.size === 1 ? 'Nice.' : 'One more.'} <b>${Tap} another house.</b>`
        : `<b>Look into three places.</b> ${Tap} a house, or a card in the list.`,
    first: () => {
      seen = new Set();
    },
    done: () => seen.size >= 3,
    yes: ['place', 'The Place seal is yours!'],
  },

  {
    id: 'tools',
    way: 3,
    ...land,
    title: 'Pots and tools',
    spot: () => $('.tabs [data-v=tools]'),
    say: () => `Every country brews in its own way. <b>Open Tools.</b>`,
    done: (S) => S.tab === 'tools' && S.screen === 'country',
  },
  {
    id: 'jebena',
    way: 3,
    here: (S) => on(S, 'country', 'tool'),
    enter: () => H.go(`/${HOME}/tools`),
    title: 'The jebena',
    spot: pot,
    say: () => `This is Ethiopia’s clay coffee pot. <b>Pick it up.</b>`,
    first: () => {
      if (H.state().tab !== 'tools') H.go(`/${HOME}/tools`);
    },
    done: (S) => S.screen === 'tool',
  },
  {
    id: 'turn',
    way: 3,
    here: (S) => on(S, 'tool'),
    enter: () => H.go(`/${HOME}/tool/0`),
    slim: 1,
    drag: 1,
    at: (w, h, W, V, bar) => [(W - w) / 2, W > 860 ? V - h - 24 : W > 700 ? bar + 12 : 4],
    free: '.dot,.parts button',
    roll: '.side',
    title: '',
    say: () => `<b>Drag the pot</b> to turn it. ${Tap} a brass dot to learn about a part.`,
    first: () => {
      turned = 0;
    },
    done: () => {
      if ((pointer.down && pointer.moved > 50) || $('.dot.on')) turned = 1;
      return turned && !pointer.down && clock > 2.4;
    },
    yes: ['tool', 'The Tool seal is yours!'],
  },

  {
    id: 'back',
    way: 4,
    here: (S) => on(S, 'tool', 'country'),
    enter: () => H.go(`/${HOME}`),
    title: 'Now we brew',
    spot: () => $('.bar .btn.lite'),
    say: () => `This button always brings you back. <b>Return to Ethiopia.</b>`,
    done: (S) => S.screen === 'country',
  },
  {
    id: 'brew',
    way: 4,
    here: (S) => on(S, 'country', 'menu'),
    enter: () => H.go(`/${HOME}`),
    title: 'Now we brew',
    spot: () => $('.acts .row [data-go$="/brew"]'),
    say: () => `You find this button in every country. <b>${Tap} Brew.</b>`,
    done: (S) => S.screen === 'menu',
  },
  {
    id: 'menu',
    way: 4,
    here: (S) => on(S, 'menu', 'brew'),
    enter: () => H.go(`/${HOME}/brew`),
    title: 'Choose a drink',
    spot: () => $('.dr.first .btn'),
    lit: () => $('.dr.first'),
    say: (S) => `You can brew ${S.drinks} drinks here. <b>Take the suggested one.</b>`,
    done: (S) => S.screen === 'brew',
  },
  {
    id: 'table',
    way: 4,
    here: (S) => on(S, 'brew'),
    enter: () => H.go(`/${HOME}/brew`),
    slim: 1,
    soft: 1,
    at: (w, h, W, V, bar) => (W > 700 ? [W - w - 20, bar + 14] : [(W - w) / 2, 4]),
    free: '#tags button',
    press: 1,
    spot: () => $('#bb .btn'),
    title: '',
    say: () => `Your table is laid. ${Tap} a tool to learn its name, then <b>start brewing.</b>`,
    done: () => H.brew()?.table === null,
  },
  {
    id: 'play',
    way: 4,
    here: (S) => on(S, 'brew', 'done'),
    enter: () => H.go(`/${HOME}/brew`),
    mini: 1,
    free: '#bb button',
    press: 1,
    drag: 1,
    at: (w, h, W, V, bar) => [W - w - (W > 700 ? 20 : 6), shut || W > 700 ? bar + 10 : 4],
    first: () => {
      folded = false;
      best = -1;
      aid = '';
    },
    say: () => aid || `The panel tells you each step. <b>The bright zone marks the right moment.</b> I wait up here.`,
    more: () => (aid ? '<button class="tr-skip" data-t="skip">Skip the brewing</button>' : ''),
    done: (S) => {
      if (S.screen === 'done') return true;
      help();
    },
  },
  {
    id: 'stamp',
    way: 5,
    here: (S) => on(S, 'done'),
    enter: () => next('pass'),
    title: '',
    slim: 1,
    spot: () => $('.slam .btn'),
    lit: () => $('.slam'),
    soft: 1,
    hush: () => !$('.slam'),
    first: () => {
      slam = 0;
      sfx.fly();
    },
    say: () => `Three seals, one stamp. <b>${esc(H.name(HOME))} is in your passport.</b>`,
    done: () => {
      if ($('.slam')) slam = 1;
      else if (slam) return 'pass';
      else if (clock > 2.6) return seals(HOME).includes('brew') ? 'soon' : 'again';
    },
  },
  {
    id: 'again',
    way: 4,
    side: 1,
    here: (S) => on(S, 'done', 'brew'),
    title: 'So close',
    spot: () => $('[data-do=again]'),
    say: () =>
      `${store.last?.[2] ?? 0} points, and the seal needs 40. The first cup is always practice. <b>Brew again.</b>`,
    enter: () => next('pass'),
    done: (S) => S.screen === 'brew' && 'table',
  },
  {
    id: 'soon',
    way: 5,
    side: 1,
    here: (S) => on(S, 'done'),
    title: 'The Brew seal is yours',
    next: 'Go on',
    enter: () => next('pass'),
    to: 'pass',
    say: () =>
      store.stamps[HOME]
        ? `Ethiopia’s stamp is already in your passport, now with <b>${big(count()).toLowerCase()} of five seals.</b>`
        : `${big(count())} of the five seals so far. <b>${count() === 2 ? 'One more puts' : 'Three put'} the stamp in your passport.</b>`,
  },

  {
    id: 'pass',
    way: 5,
    here: () => !!$('.bar .pass'),
    enter: () => H.go(`/${HOME}`),
    title: 'Your passport',
    spot: () => $('.bar .pass'),
    say: () => `It keeps every stamp you earn. <b>Open it.</b>`,
    first: () => {
      H.over.innerHTML = '';
    },
    done: () => !!$('.modal .stats'),
  },
  {
    id: 'inside',
    way: 5,
    here: () => true,
    next: 'Go on',
    title: 'Your passport',
    spot: () => $('.modal .stamps button') || $('.modal .stats'),
    say: () => {
      const n = Object.keys(store.stamps).length;
      return n
        ? `${n === 1 ? 'Here is your first stamp.' : `${n} stamps so far.`} <b>${fmt(H.count - n)} more countries have one for you.</b>`
        : `Your stamps will stand here. <b>${fmt(H.count)} countries have one for you.</b>`;
    },
    done: () => clock > 0.3 && !$('.modal .stats'),
    last: () => {
      H.over.innerHTML = '';
    },
  },
  {
    id: 'bag',
    way: 5,
    here: () => !!$('.bar .sack'),
    enter: () => H.go(`/${HOME}`),
    next: 'Go on',
    title: 'Your coffee bag',
    spot: () => $('.bar .sack'),
    say: () => `Cups, tools, places and sketches: <b>all you have found is in here.</b>`,
  },
  {
    id: 'next',
    way: 6,
    here: () => true,
    dim: 1,
    mid: 1,
    fan: 1,
    title: 'You have earned your wings',
    say: () => `From now on, the whole atlas is open to you. <b>Where would you like to go?</b>`,
    more: fan,
    first: () => {
      sfx.good();
      finish();
    },
  },
];
const BY = Object.fromEntries(STOPS.map((s, i) => [s.id, i]));

// nobody should hang at a step of the brewing: when it has not moved on for a while, the pilot says
// what the hands have to do
function help() {
  const v = +($('#wh')?.getAttribute('aria-valuenow') || 0),
    t = $('#bs')?.textContent || '',
    key = touch ? '' : ' The space bar works too.';
  if (v > best) {
    best = v;
    since = clock;
    if (aid) {
      aid = '';
      shut = folded = true;
      seatT = 0;
      draw(true);
    }
  }
  if (aid || clock - since < 14) return;
  aid = $('#bb .btn')
    ? `Take your time. <b>${Tap} the button</b> when the bar is in the bright zone.`
    : /^Drag/.test(t)
      ? `Keep ${touch ? 'your finger' : 'the mouse button'} down and <b>move from side to side.</b>`
      : /^(Tap|Click|Now|Set|The)/.test(t)
        ? `Short taps are enough here. <b>${Tap} the table</b>${/zone/.test(t) ? ' each time the marker is in the bright zone' : ''}.${key}`
        : `<b>Press the table and keep holding.</b> Let go when the bar reaches the bright zone.${key}`;
  shut = false;
  seatT = 0;
  draw();
}
// a place on a map together with its name: one opening for both, if the name stands there and
// leaves room on the screen
function around(b, names) {
  const R = names
    .filter((e) => !e.classList.contains('hide'))
    .map((e) => [e, ...e.children])
    .flat()
    .map((e) => e.getBoundingClientRect())
    .filter((r) => r.width > 2 && r.height > 2 && r.left > 4 && r.right < innerWidth - 4);
  const q = R.reduce(
    (a, r) => [
      Math.min(a[0], r.left - 7),
      Math.min(a[1], r.top - 6),
      Math.max(a[2], r.right + 7),
      Math.max(a[3], r.bottom + 6),
    ],
    b,
  );
  return R.length ? [...q, 18] : [...b, (b[2] - b[0]) / 2];
}
// Addis Ababa on the relief map
const capital = () => H.cup.towns?.find((t) => t.name === 'Addis Ababa') || H.cup.towns?.[0];
function addis() {
  const c = H.cup,
    t = capital();
  if (!t) return null;
  const [x, y, z] = c.screen(t.x, c.ground(t.x, t.z) + 0.1, t.z);
  if (z > 1) return null;
  return around(
    [x - 30, y - 28, x + 30, y + 26],
    $$('#labels button').filter((e) => e.textContent === t.name),
  );
}
function pot() {
  return $('.tool[data-learn^="jebena"]') || $('.tool');
}

// the last card: where to go from here
function fan() {
  const N = ['TR', 'YE', 'JP', 'CO', 'IT', 'VN', 'IN', 'MX', 'SE', 'BR'],
    to = N.find((i) => !store.visited.includes(i)) || 'TR';
  const C = [
    [`/${HOME}/farm/${H.farm()}`, HOME, 'farm', 'leaf', 'Pick ripe coffee', 'Walk a farm and fill a basket'],
    [`/${HOME}/guest`, HOME, 'moment', 'word', 'Be the guest', 'Good manners earn the Word seal'],
    [`/${HOME}/time`, HOME, 'landmark', 'time', 'Travel in time', 'Coffee history as a pop-up book'],
    ['/lab', HOME, 'beans', 'bean', 'Roast and taste', 'Your own lot in the roastery lab'],
    ['mystery', 'JP', 'landmark', 'find', 'Postcard mystery', 'Which country is on the card?'],
    [`/world/${to}`, to, 'landmark', 'place', `Fly to ${H.name(to)}`, 'A new country, five new seals'],
  ];
  return `<div class="tr-fan">${C.map(([h, iso, slot, icon, t, d]) => `<button data-to="${h}"><span class="tr-pic${h === 'mystery' ? ' veil' : ''}">${pic(iso, slot, '', 1) || ico(icon)}${h === 'mystery' ? '<em aria-hidden="true">?</em>' : ''}</span><b>${esc(t)}</b><small>${esc(d)}</small></button>`).join('')}</div><button class="btn line tr-own" data-to="/world">I will look around on my own</button>`;
}

// ================= running it =================
let box = null,
  running = false,
  flown = false,
  at = -1,
  stop = null,
  clock = 0,
  last = 0,
  raf = 0,
  off = 0,
  praise = 0,
  asking = '',
  hole = null,
  halo = null,
  seatAt = null,
  seatT = 0,
  sayNow = '',
  shut = false;
export const active = () => running;
// the stop that is open for the player. None before it has begun, or while the pilot asks something
const shown = () => (stop?.begun && !asking ? stop : null);
// main.js reports what the player does
export const tell = (what, id) => {
  if (!running) return;
  if (what === 'place') {
    seen.add(id);
    if (stop?.id === 'cafes') draw(true);
  }
};

// stops that cannot be taken up in the middle
const BACK = { cafes: 'town', play: 'table', stamp: 'pass', inside: 'pass' };
export function start(h, from, ask) {
  // ask: the page was loaded again in the middle of the tour, so the pilot asks before going on
  H = h;
  if (running) return;
  running = true;
  flown = false;
  if (!box) build();
  box.classList.add('away');
  document.body.append(box);
  document.body.classList.add('touring');
  H.rest(true);
  tone();
  lock({
    box,
    now: () => (shown() && !praise && !box.classList.contains('away') ? stop : null),
    shown,
    state: () => H.state(),
    hole: () => hole,
    dialog: () => !!H.over.innerHTML,
    wrong: () => praise || nudge(),
    leave,
  });
  last = performance.now();
  raf = requestAnimationFrame(frame);
  const i = BY[BACK[from] || from] ?? 0;
  if (!ask) return go(i);
  at = i;
  stop = STOPS[i];
  asking = 'back';
  praise = 0;
  draw();
}
function end() {
  running = false;
  cancelAnimationFrame(raf);
  unlock();
  H.rest(false);
  document.body.classList.remove('touring', 'tr-quiet', 'tr-veil');
  box?.remove();
  stop = null;
  at = -1;
  hole = halo = seatAt = null;
}
const keep = (o) => {
  store.tour = { ...(store.tour || {}), ...o };
  save();
};
export function leave(say = true) {
  if (!running) return;
  const s = stop?.id;
  end();
  if (s === 'next') return;
  keep({ on: 0, at: s });
  if (say) H.toast('You can go on with the tour from the title page or from your passport.', 4.5);
}
function finish() {
  if (!store.tour?.done) {
    store.xp += 20;
  }
  keep({ on: 0, at: null, done: store.tour?.done || Date.now() });
}

function go(i) {
  stop?.last?.();
  at = i;
  stop = STOPS[i];
  clock = off = praise = 0;
  asking = '';
  hole = halo = null;
  shut = false;
  seatT = 0;
  if (!stop.side) keep({ on: 1, at: stop.id });
  document.body.classList.toggle('tr-quiet', !!stop.quiet);
  if (!stop.here(H.state())) stop.enter?.();
  if (stop && STOPS[at] === stop) {
    stop.begun = false;
    draw();
  }
}
function next(id) {
  let i = id ? BY[id] : (BY[stop.to] ?? at + 1);
  while (!id && STOPS[i]?.side) i++;
  go(Math.min(i, STOPS.length - 1));
}
// on to the next stop on the route line
function skip() {
  if (stop.id === 'again') return go(BY.pass);
  let i = at;
  const w = stop.way;
  while (i < STOPS.length - 1 && (STOPS[i].way <= w || STOPS[i].side)) i++;
  sfx.tap();
  go(i);
}

function frame(t) {
  if (!running) return;
  raf = requestAnimationFrame(frame);
  tend();
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  const S = H.state();
  if (S.screen !== 'title') flown = true;
  else if (flown) return leave(false); // on the title page the tour waits to be continued
  const away = S.busy || !flown;
  box.classList.toggle('away', away);
  if (away) {
    hole = halo = null;
    return;
  }
  if (asking) return place(dt, null);
  if (!stop.begun) {
    if (!stop.here(S)) {
      if ((off += dt) > 3) lost();
      return place(dt, null);
    }
    stop.begun = true;
    off = 0;
    clock = 0;
    stop.first?.();
    draw();
    bring(stop.spot?.(S));
  }
  clock += dt;
  if (praise) {
    if ((praise -= dt) <= 0) {
      praise = 0;
      next();
    }
    return place(dt, null);
  }
  const r = stop.done?.(S);
  if (r) {
    if (stop.yes) {
      praise = calm ? 1.3 : 1.7;
      draw();
      return;
    }
    return next(typeof r === 'string' ? r : '');
  }
  // the hint folds itself away
  if (stop.mini && !shut && !folded && clock > 12) {
    shut = folded = true;
    seatT = 0;
    draw(true);
  }
  if (stop.here(S)) off = 0;
  else if ((off += dt) > 2.5) return lost();
  place(dt, S);
}
function lost() {
  off = 0;
  asking = 'lost';
  draw();
}

// the player cannot scroll to a target, so it is brought into view
const LIST = '.body,.modal,.mgrid,.done';
function bring(e) {
  if (e?.closest?.(LIST)) e.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
}
const gone = (e) => {
  const p = e?.closest?.(LIST)?.getBoundingClientRect(),
    r = p && e.getBoundingClientRect(),
    y = p && (r.top + r.bottom) / 2;
  return !!p && (y < p.top || y > p.bottom);
};
// a press on something else: the card shakes and the ring flashes
function nudge() {
  for (const [e, k] of [
    [$('.tr-card', box), 'no'],
    [$('.tr-ring', box), 'no'],
  ]) {
    e.classList.remove(k);
    void e.offsetWidth;
    e.classList.add(k);
  }
}

// ================= drawing it =================
function build() {
  const F = hand('point', '#f9eccd', '#8a5a34 c', 38).join('');
  box = document.createElement('section');
  box.id = 'tour';
  box.setAttribute('aria-label', 'Guided tour');
  box.innerHTML = `<div class="tr-dim"></div><div class="tr-ring"></div><div class="tr-hand" aria-hidden="true"><div><i></i><svg viewBox="-20 -20 150 240" width="150" height="240">${F}</svg></div></div>
  <div class="tr-card"><button class="tr-face" aria-label="Your pilot">${pilot()}</button><button class="tr-snd" data-t="sound" aria-label="Sound" title="Sound"></button><div class="tr-body"><div class="tr-say" aria-live="polite"></div><div class="tr-act"></div></div><button class="tr-x" data-t="leave" aria-label="Leave the tour" title="Leave the tour">${H.ico('x')}</button><div class="tr-foot"><ol class="tr-way">${WAY.map(([k, n]) => `<li title="${n}">${ico(k)}</li>`).join('')}<span class="tr-fly">${flyer}</span></ol><button class="tr-skip" data-t="skip">Skip this stop</button></div></div>`;
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) {
      if (e.target.classList.contains('tr-dim')) nudge();
      return;
    }
    e.stopPropagation();
    const t = b.dataset.t;
    if (t === 'leave') {
      sfx.tap();
      leave();
    } else if (t === 'sound') {
      H.sound();
      tone();
    } else if (t === 'skip') skip();
    else if (t === 'next') {
      sfx.tap();
      next();
    } else if (t === 'on') {
      sfx.tap();
      go(BY[BACK[stop.id]] ?? at);
    } else if (b.classList.contains('tr-face') && stop.mini) {
      shut = !shut;
      seatT = 0;
      draw(true);
    } else if (b.dataset.to) {
      const h = b.dataset.to;
      sfx.tap();
      end();
      if (h === 'mystery') H.mystery();
      else H.go(h);
    }
  });
}
function tone() {
  const b = $('.tr-snd', box);
  b.innerHTML = H.ico(store.sound ? 'on' : 'off');
  b.setAttribute('aria-pressed', store.sound);
}
function draw(same) {
  box.dataset.stop = asking || stop.id;
  const c = $('.tr-card', box),
    S = H.state(),
    s = stop,
    say = $('.tr-say', box),
    act = $('.tr-act', box);
  let title = s.title || '',
    text = s.say(S),
    btn = s.next ? `<button class="btn go" data-t="next">${s.next}</button>` : '',
    more = s.more?.() || '',
    slim = s.slim,
    mid = s.mid;
  if (asking === 'back') {
    title = 'Shall we go on?';
    text = `Your tour is not finished. The next stop is <b>${WAY[s.way][1]}</b>.`;
    btn = '<button class="btn go" data-t="on">Go on</button><button class="btn line" data-t="leave">Not now</button>';
    more = '';
    slim = 0;
    mid = 1;
  }
  if (asking === 'lost') {
    title = 'Off the route';
    text = `The tour goes on somewhere else. <b>Shall I bring you back?</b>`;
    btn = '<button class="btn go" data-t="on">Bring me back</button>';
    more = '';
    slim = mid = 0;
  }
  if (praise) {
    title = '';
    text = `<b>${s.yes[1]}</b>`;
    btn = more = '';
  }
  if (s.slots && !praise && !asking)
    more = `<span class="tr-slots" role="img" aria-label="${seen.size} of ${s.slots[1]}">${Array.from({ length: s.slots[1] }, (_, i) => `<i class="tr-seal${i < seen.size ? ' on' : ''}">${ico(s.slots[0])}</i>`).join('')}</span>`;
  if (praise) more = `<i class="tr-seal on pop">${ico(s.yes[0])}</i>`;
  const h = `${title ? `<h2>${title}</h2>` : ''}<p>${text}</p>`;
  if (h !== sayNow || !same) {
    sayNow = h;
    say.innerHTML = h;
  }
  act.innerHTML = more + btn;
  c.className = `tr-card${slim ? ' slim' : ''}${mid ? ' mid' : ''}${s.fan && !asking ? ' fan' : ''}${s.mini && !asking ? ' mini' : ''}${s.mini && shut ? ' shut' : ''}${praise ? ' yay' : ''}`;
  if (s.fan && !asking && !$('.tr-wings', c))
    c.insertAdjacentHTML('afterbegin', `<div class="tr-wings">${wings}</div>`);
  else if (!s.fan) $('.tr-wings', c)?.remove();
  $('.tr-skip', box).hidden = !!(s.next || s.fan || asking || praise);
  $('.tr-face', box).tabIndex = s.mini ? 0 : -1;
  $('.tr-face', box).setAttribute('aria-label', s.mini ? (shut ? 'Show the hint' : 'Hide the hint') : 'Your pilot');
  // the plane moves along the route line, a little further with every task
  const G = STOPS.filter((q) => q.way === s.way && !q.side),
    k = Math.max(0, G.indexOf(s)),
    pos = s.way + (s.way < WAY.length - 1 ? ((k + (praise ? 0.7 : 0)) / G.length) * 0.8 : 0);
  $$('.tr-way li', box).forEach((e, i) => {
    e.className = i < s.way || (praise && i === s.way && s.yes[0] === WAY[i][0]) ? 'ok' : i === s.way ? 'on' : '';
  });
  $('.tr-way', box).style.setProperty('--k', (pos / (WAY.length - 1)).toFixed(4));
  $('.tr-way', box).setAttribute('aria-label', `Stop ${s.way + 1} of ${WAY.length}: ${WAY[s.way][1]}`);
  if (!same) {
    if (!praise) renew();
    seatT = 0;
    c.classList.remove('in');
    void c.offsetWidth;
    c.classList.add('in');
    $('[data-t=next],[data-t=on],.tr-fan button', act)?.focus({ preventScroll: true });
    if (praise) sfx.good();
  }
}

// the bright opening, the ring, the hand and the card follow whatever they point at
const round = (x, y, w, h, r) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
function look(S, key) {
  // -> [x, y, width, height, corner]
  const q = S && !praise && !asking && !stop.hush?.() ? stop[key]?.(S) : null;
  if (!q) return null;
  if (Array.isArray(q)) return [q[0], q[1], q[2] - q[0], q[3] - q[1], q[4] || 16];
  const b = q.getBoundingClientRect(),
    p = 7;
  if (b.width < 2 || b.bottom < 8 || b.top > innerHeight - 8) return null;
  const w = b.width + 2 * p,
    h = b.height + 2 * p;
  return [
    b.left - p,
    b.top - p,
    w,
    h,
    Math.min(h / 2, w / 2, (parseFloat(getComputedStyle(q).borderTopLeftRadius) || 6) + p),
  ];
}
const glide = (a, T, dt) =>
  !T
    ? null
    : calm
      ? T
      : a
        ? a.map((v, i) => (Math.abs(v - T[i]) < 0.6 ? T[i] : lerp(v, T[i], 1 - Math.exp(-dt * 14))))
        : T.map((v, i) => (i < 2 ? v - 26 : i < 4 ? v + 52 : v + 20)); // it closes in from a little outside
const half = (v) => Math.round(v * 2) / 2;
function place(dt, S) {
  const W = innerWidth,
    V = innerHeight,
    T = look(S, 'spot'),
    L = T && stop.lit ? look(S, 'lit') || T : T,
    dim = $('.tr-dim', box),
    ring = $('.tr-ring', box),
    hd = $('.tr-hand', box),
    c = $('.tr-card', box);
  c.classList.toggle('gone', !!(S && stop.hush?.()) && !asking);
  hole = glide(hole, L, dt);
  halo = glide(halo, T, dt);
  const veil = !!((T && !stop.soft) || ((stop.dim || asking === 'back') && !praise));
  dim.classList.toggle('on', veil);
  dim.classList.toggle('hold', veil);
  document.body.classList.toggle('tr-veil', veil);
  box.classList.toggle('eye', !!T);
  const hk = hole ? [...hole.slice(0, 4), Math.min(hole[4], hole[2] / 2, hole[3] / 2)].map(half) : null,
    key = hk ? hk.join() + W + V : '';
  if (place.k !== key) {
    place.k = key;
    dim.style.clipPath = hk ? `path(evenodd,"M0 0H${W}V${V}H0Z${round(...hk)}")` : 'none';
  }
  if (halo) {
    const r = halo.map(half);
    ring.style.cssText = `transform:translate(${r[0]}px,${r[1]}px);width:${r[2]}px;height:${r[3]}px;border-radius:${r[4]}px`;
  }
  // the card: a new seat when the stop begins, when the target has moved under it, or when the
  // window changes
  if ((seatT -= dt) <= 0) {
    seatT = 0.4;
    if (T && gone(stop.spot(S))) bring(stop.spot(S));
    const p = seat(c.offsetWidth, c.offsetHeight, L, W, V),
      k = [...p, W, V];
    if (!seatAt || Math.hypot(p[0] - seatAt[0], p[1] - seatAt[1]) > 8 || k[2] !== seatAt[2] || k[3] !== seatAt[3]) {
      seatAt = k;
      c.style.transform = `translate(${Math.round(p[0])}px,${Math.round(p[1])}px)`;
    }
  }
  // the hand taps at the target, or draws the map along. Where nothing is to be tapped there is
  // none
  const tapping = T && !stop.next,
    pull = !T && stop.drag && S && !praise && !asking && !turned;
  hd.classList.toggle('on', !!(tapping || pull));
  hd.classList.toggle('drag', !!pull);
  if (tapping) aim(hd, T, seatAt && [seatAt[0], seatAt[1], c.offsetWidth, c.offsetHeight], W, V);
  else if (pull) {
    const [x, y] = mid(W, V);
    hd.style.transform = `translate(${x}px,${y}px)`;
    hd.style.setProperty('--s', 1);
    hd.style.setProperty('--r', '0deg');
  }
}
// the hand comes from the first side where it is whole, leaves the card free and does not hide what
// it points at: from below, from the side, from above
function aim(e, T, card, W, V) {
  const k = W <= 700 ? 0.62 : 0.8,
    a = 122 * k,
    b = 212 * k,
    [x, y, w, h] = T,
    big = h > 120,
    X = x + w * (big ? 0.76 : w > 90 ? 0.74 : 0.6),
    Y = y + h * (big ? 0.64 : 0.7);
  const P = [
    [X, Y, 1, 0, X - 6, Y - 6, a, b],
    [X, Y, -1, 0, X - a + 6, Y - 6, a, b],
    [x + w - 15, y + h * 0.55, 1, -62, x + w - 20, y + h * 0.55 - a * 0.2, b, a * 0.5],
    [x + 15, y + h * 0.55, -1, -62, x + 20 - b, y + h * 0.55 - a * 0.2, b, a * 0.5],
    [X, y + h * 0.4, 1, -128, X - a * 0.4, y + h * 0.4 - b, a, b],
  ];
  const p =
    P.find(
      (q) =>
        q[4] > -10 &&
        q[5] > -10 &&
        q[4] + q[6] < W + 14 &&
        q[5] + q[7] < V + 14 &&
        !(card && over(q.slice(4), card, 0)),
    ) || P[0];
  e.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;
  e.style.setProperty('--s', p[2]);
  e.style.setProperty('--r', p[3] + 'deg');
}
const mid = (W, V) =>
  W > 860
    ? stop.id === 'turn'
      ? [W * 0.6, V * 0.5]
      : [W * 0.5, V * 0.5]
    : [W * 0.5, V * (stop.id === 'turn' ? 0.34 : 0.42)];
const over = (a, b, g) =>
  a[0] < b[0] + b[2] + g && a[0] + a[2] > b[0] - g && a[1] < b[1] + b[3] + g && a[1] + a[3] > b[1] - g;
function seat(w, h, T, W, V) {
  const small = W <= 700,
    m = small ? 8 : 20,
    bar = $('.bar')?.offsetHeight || 0,
    top = bar + (small ? 6 : 16),
    low = V - h - m - (small ? 0 : 6),
    x0 = (W - w) / 2,
    own = !asking && stop.at?.(w, h, W, V, bar);
  if ($('.tr-card', box).classList.contains('mid')) return [x0, Math.max(m, (V - h) / 2 + (small ? 14 : 0))];
  if (own) return own;
  if (!T) return [x0, low];
  if (small) {
    if (!over([x0, low, w, h], T, 8)) return [x0, low];
    if (!over([x0, top, w, h], T, 8)) return [x0, top];
    return [x0, T[1] > V - T[1] - T[3] ? Math.max(4, T[1] - h - 12) : Math.min(V - h - 4, T[1] + T[3] + 12)];
  }
  const cx = T[0] + T[2] / 2,
    cy = T[1] + T[3] / 2,
    g = 40,
    C = [
      [T[0] + T[2] + g, cy - h * 0.5],
      [T[0] - g - w, cy - h * 0.5],
      [cx - w / 2, T[1] + T[3] + (stop.next ? 24 : g + 60)],
      [cx - w / 2, T[1] - g - h],
      [cx - w / 2, T[1] + T[3] + 20],
    ].map(([x, y]) => [clamp(x, m, W - w - m), clamp(y, top, low)]);
  return C.find((p) => !over([...p, w, h], T, 16)) || [x0, low];
}
