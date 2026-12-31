// "A day with coffee": a small cabinet on the About tab. Above is the sky over the capital as it
// really is today, below is what people do with coffee at that hour.
// data/days.json, per country: z time zone, at [lat, lon], c the city whose clock this is, s stops
// [hour or null, label, scene, its details, title, sentence, sources], o [places whose hours are
// known, how many of them are open in each half hour of a Wednesday], f and l [hour, id] of the
// place that opens first and the one that closes last.
import { $, $$, esc, clamp, lerp, smooth, hash, rng, calm, the } from '../engine/core.js';
import { sfx } from '../engine/audio.js';
import { store, save } from '../engine/store.js';
import { home, village } from '../history/houses.js';
import { relief, landmark } from '../art/engraved-views.js';
import { biome, colours } from '../art/scenery.js';
import { mix } from '../history/people.js';
import { HILL, TINT } from '../history/scenes.js';
import { acting } from '../customs/scene-cards.js';
import { land, whole } from '../history/transport.js';
import { mark } from './tabs.js';
import * as P from '../history/cutouts.js';
import * as Shops from './cafe-views.js';

let DAYS = {},
  going = null;
const load = () =>
  (going ||= Promise.all([
    fetch('data/days.json')
      .then((r) => (r.ok ? r.json() : {}))
      .then((j) => {
        DAYS = j;
      })
      .catch(() => {}),
    Shops.load(),
  ]));
const wait = (s, off = () => 0) =>
  new Promise((done) => {
    const t0 = performance.now(),
      f = (t) => (off() || t - t0 > s * 1000 ? done() : requestAnimationFrame(f));
    requestAnimationFrame(f);
  });

// ---- the sky: low-precision positions of the sun and the moon, good to about a degree
const RAD = Math.PI / 180,
  dayNo = (t) => (t - Date.UTC(2000, 0, 1, 12)) / 864e5,
  TILT = 23.4393 * RAD;
const sunAt = (n) => {
  const m = (357.5291 + 0.98560028 * n) * RAD;
  return [m + (1.9148 * Math.sin(m) + 0.02 * Math.sin(2 * m) + 0.0003 * Math.sin(3 * m) + 282.9372) * RAD, 0];
};
const moonAt = (n) => [
  (218.316 + 13.176396 * n + 6.289 * Math.sin((134.963 + 13.064993 * n) * RAD)) * RAD,
  5.128 * Math.sin((93.272 + 13.22935 * n) * RAD) * RAD,
];
const height = ([l, b], n, lat, lon) => {
  // degrees above the horizon
  const ra = Math.atan2(Math.sin(l) * Math.cos(TILT) - Math.tan(b) * Math.sin(TILT), Math.cos(l)),
    de = Math.asin(Math.sin(b) * Math.cos(TILT) + Math.cos(b) * Math.sin(TILT) * Math.sin(l)),
    h = (280.16 + 360.9856235 * n + lon) * RAD - ra;
  return Math.asin(Math.sin(lat * RAD) * Math.sin(de) + Math.cos(lat * RAD) * Math.cos(de) * Math.cos(h)) / RAD;
};
export function local(zone, lon, t = Date.now()) {
  // the hour on the clock there, and the instant of its last midnight
  let off = Math.round(lon / 15) * 36e5;
  try {
    const q = {};
    for (const x of new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    }).formatToParts(t))
      q[x.type] = +x.value;
    off = Date.UTC(q.year, q.month - 1, q.day, q.hour, q.minute) - Math.floor(t / 6e4) * 6e4;
  } catch {
    // an old browser that does not know this zone: by the sun
  }
  const midnight = Math.floor((t + off) / 864e5) * 864e5 - off;
  return { h: (t - midnight) / 36e5, midnight };
}
const clock = (h, short) => {
  const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440,
    H = Math.floor(m / 60),
    M = m % 60;
  return short && !M && H === 12
    ? 'noon'
    : short && !m
      ? 'midnight'
      : `${H % 12 || 12}${short && !M ? '' : ':' + String(M).padStart(2, '0')} ${H < 12 ? 'a.m.' : 'p.m.'}`;
};
const big = (t) => t[0].toUpperCase() + t.slice(1);
const moonPic = (n, lat) => {
  // its real phase today, 28 units wide, around 0 0
  const e = ((((moonAt(n)[0] - sunAt(n)[0]) / RAD) % 360) + 360) % 360,
    k = Math.cos(e * RAD),
    r = 10,
    lit =
      e < 180
        ? `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(k) * r} ${r} 0 0 ${k > 0 ? 0 : 1} 0 ${-r}Z`
        : `M0 ${-r}A${r} ${r} 0 0 0 0 ${r}A${Math.abs(k) * r} ${r} 0 0 ${k > 0 ? 1 : 0} 0 ${-r}Z`;
  return `<circle r="13" fill="#f8ecc8" opacity=".16"/><g transform="rotate(${Math.abs(lat) < 14 ? 65 : lat < 0 ? 180 : 0})"><circle r="${r}" fill="#4a5578" stroke="#0f1630" stroke-width="1"/><path d="${lit}" fill="#f8ecc8"/></g>`;
};

// ---- the street under that sky, as pictures: one by day and three with lamps, because not everybody goes to bed at the same time
const W = 900,
  HH = 270,
  BASE = 214;
let urls = [];
const pic = (s) => {
  const u = URL.createObjectURL(
    new Blob(
      [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}">${s}</svg>`],
      { type: 'image/svg+xml' },
    ),
  );
  urls.push(u);
  return u;
};
function street(d, sv, lat, mid, low) {
  // mid: where the sun is highest, low: how much the hills give way there, so that a low winter sun
  // can be seen
  const iso = d.iso,
    b = biome(iso, lat),
    C = colours(iso).filter((c) => c !== '#f7efdb' && c !== '#2a2220'),
    a1 = C[0] || '#a5382b',
    a2 = C[1] || '#d3a04a',
    F = Shops.spec(iso),
    r = rng(hash(iso + 'day')),
    n = d.sub === 'Micronesia' || d.sub === 'Polynesia' ? 6 : 8,
    L = [[], [], []],
    any = (a) => a[Math.floor(r() * a.length)];
  let out = '',
    trees = '';
  // houses of today, two older ones that still stand, and plain town houses where the research
  // names none
  const flat = /Western Asia|Northern Africa|Middle Africa|Eastern Africa/.test(d.sub || '') && iso !== 'TR',
    hut = village(F.h),
    tin = hut && /Africa|nesia|Caribbean|America/.test(d.sub || ''),
    plain = () => ({
      n: 1 + Math.floor(r() * 3),
      p: any(['row', 'rect']),
      w: 'plaster',
      c: any(WALL),
      o: any(['sash', 'shutter', 'wide']),
      r: flat ? 'flat' : any(['hip', 'gable', 'hip']),
      m: tin ? 'tin' : 'tile',
      t: any(tin ? ['#9aa3a3', '#a7adab', '#a5684a'] : ['#b4573a', '#9a4a34', '#a5684a']),
      z: any(['s', 'm']),
    });
  const old = ['1920', '1850']
      .flatMap((y) =>
        (F.o?.[y] || []).filter((s) => !/stall|tent/.test(s.p) && !(hut && village(s))).map((s) => [s, +y]),
      )
      .slice(0, 2),
    now = F.h || F.n ? [F.h || F.n, F.h || F.n, F.n || F.h] : [plain(), plain(), plain()],
    pool = (
      hut
        ? [plain(), old[0] || plain(), F.h, plain(), F.n || plain()]
        : [now[0], old[0] || now[1], now[1], now[2], old[1] || now[0]]
    ).map((s) => (Array.isArray(s) ? s : [s, 2008]));
  const X = Array.from({ length: n }, (_, i) => {
    const x = 62 + i * (776 / (n - 1)) + (r() - 0.5) * 22;
    return Math.abs(x - 640) < 78 ? null : x;
  });
  X.forEach((x, i) => {
    if (x == null) return;
    const cafe = i % 3 === 1,
      [sp, y] = cafe && F.n ? [F.n, 2008] : pool[i % 5],
      c = /plaster|concrete/.test(sp.w || 'plaster') && r() < 0.6 ? mix(sp.c || '#ecd9b4', any(WALL), 0.45) : sp.c,
      q = home(
        { ...sp, ...(c ? { c } : {}), z: cafe ? sp.z : 'sml'[Math.floor(r() * 3)] },
        i % 2 ? a2 : a1,
        i % 2 ? a1 : a2,
        '',
        3 + i * 7 + (hash(iso) % 60),
        y,
      );
    const z = Math.min(0.34, (cafe ? 96 : 84) / q[1]) * (0.92 + r() * 0.16),
      t = `<g transform="translate(${(x - 240 * z).toFixed(1)} ${(BASE + 7 - q[1] * z).toFixed(1)}) scale(${z.toFixed(3)})">`;
    out += t + q[2] + '</g>';
    L[(i * 2 + 1) % 3].push(t + (q[3] || '') + '</g>');
  });
  for (let i = 0; i < 9; i++) {
    const T = P.treeFor(b, 1 + (i % 5)),
      z = 0.2 + r() * 0.09,
      x = 14 + i * 108 + r() * 40;
    trees += `<g transform="translate(${(x - (T[0] * z) / 2).toFixed(1)} ${(BASE + 6 - T[1] * z).toFixed(1)}) scale(${z.toFixed(3)})">${T[2]}</g>`;
  }
  const hills = `<g transform="translate(0 ${BASE * 0.5}) scale(1 .50)">${relief(iso, sv, b, W, BASE, HH + 60, 'dyh', (x) => lerp(low, 1, smooth(0.07, 0.3, Math.abs(x - mid))))}</g>`,
    G = `M0 ${BASE}Q225 ${BASE - 5} 470 ${BASE}T900 ${BASE - 2}`;
  return [
    pic(
      hills +
        trees +
        landmark(iso, 640, BASE + 3, 118, 190, 'dyl') +
        out +
        `<path d="${G}V${HH}H0Z" fill="${HILL[b][2]}"/><path d="${G}" fill="none" stroke="#3a2415" stroke-width="1.5"/><path d="M-10 ${BASE + 15}Q230 ${BASE + 10} 470 ${BASE + 14}T910 ${BASE + 12}V${BASE + 44}Q640 ${BASE + 48} 430 ${BASE + 45}T-10 ${BASE + 46}Z" fill="#d9c08c" stroke="#3a2415" stroke-width="1.4"/><path d="M20 ${BASE + 30}Q240 ${BASE + 26} 470 ${BASE + 30}T890 ${BASE + 28}" fill="none" stroke="#fbf0d2" stroke-width="2" stroke-dasharray="17 13"/>`,
    ),
    ...L.map((g) => pic(g.join(''))),
  ];
}
const WALL = [
  '#ecd9b4',
  '#e3c48e',
  '#dfa79a',
  '#c9d3b8',
  '#b7c7c9',
  '#f1e4c6',
  '#d9b98a',
  '#e0b08a',
  '#c4d0d6',
  '#e8c7b0',
];
const STARS = Array.from({ length: 54 }, (_, i) => {
  const a = (i * 137.508) % 100,
    b = (i * 61.803 + 7) % 72;
  return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${[0.34, 0.5, 0.24, 0.4][i % 4]}"/>`;
}).join('');

// ---- small signs for the brass rail
const CUP =
  '<path d="M7 12h19v7a9 9 0 0 1-9 9h-1a9 9 0 0 1-9-9z" fill="var(--c)"/><path d="M26 14.5h2a3.5 3.5 0 0 1 0 7h-2.4M7 12h19v7a9 9 0 0 1-9 9h-1a9 9 0 0 1-9-9z" fill="none"/><path class="k" d="M9 14.5h15v2H9z"/><path class="st" d="M13 9q-2-2 0-4t0-4M20 9q-2-2 0-4t0-4" fill="none"/>';
const DOOR =
    '<path d="M8 29V6h17v23z" fill="#e9b45c"/><path d="M8 29V6l10 3.5V31z" fill="var(--c)"/><path d="M8 29V6h17v23M8 6l10 3.5V31L8 29M15 20h.1" fill="none"/>',
  LAMP =
    '<path d="M11 12h11l3 14H8z" fill="#f3c566"/><path d="M11 12h11l3 14H8zM10 26h13v3H10zM12.5 12q4-7 8 0M16.5 4V1" fill="none"/><path d="M16.5 24q-3.5-3 0-8q3.5 5 0 8z" fill="#c2562c"/>';
const PLAY =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="pl1" d="M7 4.5l13 7.5-13 7.5z"/><path class="pl2" d="M6.5 6.5h11v11h-11z"/></svg>';

// ---- the card
let H;
export const setupDay = (h) => {
  H = h;
};
export function open(d, root) {
  // built only when it is nearly in sight, so the tab itself opens as fast as before
  const el = $('.dayc', root);
  if (!el) return;
  const io = new IntersectionObserver(
    (E) => {
      if (!E.some((e) => e.isIntersecting)) return;
      io.disconnect();
      build(d, el).catch((e) => {
        console.error('day', d.iso, e);
        el.remove();
      });
    },
    { root, rootMargin: '420px' },
  );
  io.observe(el);
}
async function build(d, el) {
  const [A] = await Promise.all([acting(), load()]),
    D = DAYS[d.iso];
  if (!el.isConnected) return;
  if (!D) return el.remove();
  const cast = await A.cast(d);
  if (!el.isConnected) return;
  const [lat, lon] = D.at,
    [N, OPEN] = D.o || [0],
    all = N ? Math.min(...OPEN) : 0,
    place = (q) => {
      const p = q && d.places?.find((p) => p.id === q[1]);
      return (
        p && [p, `${H.short(p.n, 40)}${p.city && !p.n.includes(p.city) ? ' in ' + p.city.split(/[,(]/)[0].trim() : ''}`]
      );
    },
    first = place(D.f),
    last = place(D.l);
  // the stops of the day. Those without an hour stand on a tray and are shown after lunch when the
  // day plays by itself
  const S = [
    ...D.s.map((s, i) => ({
      k: 'h' + i,
      h: s[0],
      lab: s[1],
      act: s[2],
      o: s[3],
      t: s[4],
      x: s[5],
      src: s[6].map((j) => (typeof j === 'number' ? d.r?.src?.[j] : j)).filter(Boolean),
    })),
    first && {
      k: 'hf',
      h: D.f[0],
      lab: big(clock(D.f[0], 1)),
      p: first[0],
      sign: DOOR,
      t: 'The first doors open',
      x: `${first[1]} opens now. ${all ? 'Only places that never close are already serving.' : 'No place on our list opens earlier.'}`,
      src: [],
    },
    last && {
      k: 'hl',
      h: D.l[0],
      lab: big(clock(D.l[0], 1)),
      p: last[0],
      sign: LAMP,
      t: 'The last lamps go out',
      x: `${last[1]} closes now. ${all ? 'Only places that never close stay open longer.' : 'No place on our list closes later.'}`,
      src: [],
    },
  ]
    .filter(Boolean)
    .sort((a, b) => (a.h ?? 13.9) - (b.h ?? 13.9));
  const from = (D.l?.[0] || 0) > 26 && !(D.f?.[0] < 3) ? 3 : 2,
    norm = (h) => (h < from ? h + 24 : h),
    X = (h) => clamp((h - from) / 24),
    now = () => local(D.z, lon),
    start = now(),
    STEP = 0.1,
    n0 = dayNo(start.midnight),
    sun = [],
    moon = [];
  for (let h = 0; h <= 29; h += STEP) {
    const n = n0 + h / 24;
    sun.push(height(sunAt(n), n, lat, lon));
    moon.push(height(moonAt(n), n, lat, lon));
  }
  const val = (L, h) => {
      const i = clamp(h / STEP, 0, L.length - 1.001),
        j = Math.floor(i);
      return lerp(L[j], L[j + 1], i - j);
    },
    Y = (a) => (a >= 0 ? 0.7 - 0.57 * Math.pow(a / 90, 0.62) : 0.7 + 0.34 * Math.min(1, -a / 20));
  let up = null,
    down = null,
    top = 0;
  for (let i = 1; i < 240; i++) {
    if (sun[i] > sun[top]) top = i;
    if (sun[i - 1] < -0.833 && sun[i] >= -0.833) up ??= (i - (sun[i] + 0.833) / (sun[i] - sun[i - 1])) * STEP;
    if (sun[i - 1] >= -0.833 && sun[i] < -0.833) down = (i - (sun[i] + 0.833) / (sun[i] - sun[i - 1])) * STEP;
  }
  const light = up != null && down != null ? Math.round(((down - up + 24) % 24) * 60) : 0,
    seen = (k) => (store.seen?.[d.iso] || []).includes(k),
    timed = S.filter((s) => s.h != null),
    any = S.filter((s) => s.h == null),
    doors = Math.min(N, 20),
    F = colours(d.iso).filter((c) => c !== '#f7efdb'),
    DC = ['#7a4a2a', F[0] || '#a5382b', '#5a6b4a', F[1] || '#8a5a38', '#4d6470'];
  const cupB = (s) =>
      `<button class="dyk ${s.p ? 'dyq' : ''}" data-k="${s.k}" aria-label="${esc(`${s.lab}: ${s.t}`)}"><svg viewBox="0 0 33 33" aria-hidden="true">${s.sign || CUP}</svg></button>`,
    luna = moonPic(n0 + 0.9, lat),
    R = whole(land({ k: 'van', ...cast.ride }, cast.A[0], 2008));
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls = [];
  const img = street(d, H.look(d.iso), lat, X(top * STEP), clamp(sun[top] / 34, 0.22, 0.8)),
    t2 = TINT[biome(d.iso, lat)];
  el.innerHTML = `<div class="hd"><h2>A day with coffee</h2><span class="tally"><i></i><em></em></span></div>
  <div class="dyw"><div class="dyu">
    <div class="dys" role="slider" tabindex="0" aria-label="Time of day in ${esc(the(d))}. Drag to move the sun." aria-valuemin="0" aria-valuemax="24"><i class="sk" style="background:linear-gradient(${t2[0]},${t2[1]} 76%)"></i><i class="sk gold"></i><i class="sk dark"></i><svg class="str" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${STARS}</svg>
      <svg class="arc" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><path d="${Array.from(
        { length: 121 },
        (_, i) => {
          const h = from + i / 5;
          return `${i ? 'L' : 'M'}${((i / 120) * 1000).toFixed(1)} ${(Y(val(sun, h)) * 1000).toFixed(1)}`;
        },
      ).join('')}"/></svg>
      <b class="mo"><svg viewBox="-14 -14 28 28" aria-hidden="true">${luna}</svg></b><b class="su"><svg viewBox="0 0 220 220" aria-hidden="true">${P.sunny()[2]}</svg></b>
      <img class="ld" src="${img[0]}" alt="" draggable="false">${img
        .slice(1)
        .map((u) => `<img class="lt" src="${u}" alt="" draggable="false">`)
        .join(
          '',
        )}<b class="ca" style="aspect-ratio:${R[0]}/${R[1]}"><svg viewBox="0 0 ${R[0]} ${R[1]}" aria-hidden="true">${R[2]}</svg><i></i></b></div>
    <button class="dyc" title="Back to the time it is there now"><span><small>${D.c ? esc(D.c) : 'Local time'}</small><b>&nbsp;</b></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.3-5.2L4.5 9.5M4.5 4.5v5h5"/></svg></button><button class="dyl" data-g="live">${PLAY}<span>Live the day</span></button>
    <div class="dyr${timed.length ? '' : ' bare'}"><div class="dyh"></div><svg viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path class="ldr"/></svg>${[6, 12, 18, 24].map((h) => `<i style="left:${X(h) * 100}%">${clock(h, 1).replace(/\s([ap])\.m\.$/, ' $1m')}</i>`).join('')}${Array.from({ length: 23 }, (_, i) => ((from + i + 1) % 6 ? `<u style="left:${((i + 1) / 24) * 100}%"></u>` : '')).join('')}<b class="kn"></b>${timed.map(cupB).join('')}</div>
    ${any.length ? `<div class="dya"><span>At any hour</span>${any.map(cupB).join('')}</div>` : ''}</div>
  <div class="dyb"><div class="dyv"><i class="tg"></i><i class="tn"></i><div class="dyo"></div></div>
    <div class="dyp">${S.map(
      (s) =>
        `<div data-k="${s.k}"><small>${esc(s.lab)}</small><b>${esc(s.t)}</b><p>${esc(s.x)}</p>${
          s.p
            ? `<button class="lnk" data-do="place" data-v="${esc(s.p.id)}">Look inside</button>`
            : s.src
                .slice(0, 2)
                .map((u) => H.src(u))
                .join(' ')
        }</div>`,
    ).join('')}</div><span class="sr" aria-live="polite"></span></div>
  ${N ? `<div class="dyd"><div class="drs" aria-hidden="true">${Array.from({ length: doors }, (_, i) => `<i style="--d:${DC[(i * 2 + hash(d.iso)) % 5]}"></i>`).join('')}</div><p><b></b> <span></span></p></div>` : ''}</div>
  <p class="note">${light ? `This is today’s sky over the capital, with ${Math.floor(light / 60)} h ${light % 60} min of daylight. ` : ''}${N ? 'The doors follow the hours of a normal Wednesday.' : ''}</p>`;
  const q = (s) => $(s, el),
    G = q('.gold'),
    K = $$('.dark,.str,.ca i', el),
    warm = q('.tg'),
    blue = q('.tn'),
    hill = q('.ld'),
    word = q('.dyc b'),
    sky = q('.dys'),
    view = q('.dyv'),
    rail = q('.dyr'),
    glow = q('.dyo'),
    knob = q('.kn'),
    car = q('.ca'),
    sunB = q('.su'),
    moonB = q('.mo'),
    lamps = $$('.lt', el),
    B = Object.fromEntries($$('.dyk', el).map((b) => [b.dataset.k, b])),
    leaf = $$('.drs i', el),
    cap = Object.fromEntries($$('.dyp>div', el).map((b) => [b.dataset.k, b]));
  let T = norm(start.h),
    cur = null,
    run = 0,
    tw = 0,
    half = -1,
    w = 1,
    h = 1,
    rw = 1,
    cw = 1,
    was = T,
    dir = 1,
    shop = null;
  const measure = () => {
    w = sky.clientWidth || 1;
    h = sky.clientHeight || 1;
    rw = rail.clientWidth || 1;
    cw = car.offsetWidth;
    const gap = rw < 360 ? 36 : 42,
      L = timed.map((s) => ({ s, x: X(s.h) * rw, at: X(s.h) * rw }));
    for (let k = 0; k < 40; k++) {
      for (let i = 1; i < L.length; i++) {
        const o = gap - (L[i].x - L[i - 1].x);
        if (o > 0) {
          L[i].x += o / 2;
          L[i - 1].x -= o / 2;
        }
      }
      L.forEach((c, i) => {
        c.x = clamp(c.x, 19 + i * gap, rw - 19 - (L.length - 1 - i) * gap);
      });
    }
    let p = '';
    for (const c of L) {
      B[c.s.k].style.left = c.x.toFixed(1) + 'px';
      p += `M${((c.x / rw) * 1000).toFixed(1)} 0L${((c.at / rw) * 1000).toFixed(1)} 40`;
    }
    q('.ldr').setAttribute('d', p);
  };
  const shade = (t) => {
    const a = val(sun, t),
      night = 1 - smooth(-13, -2, a);
    return [a, night, clamp(1 - Math.abs(a - 1) / 13) * (1 - night * 0.5)];
  };
  const stage = () => {
    const t = cur?.h != null ? norm(cur.h) : T,
      [, n, g] = shade(t);
    warm.style.opacity = g.toFixed(3);
    blue.style.opacity = n.toFixed(3);
    if (shop) {
      shop[0].style.filter = n > 0.004 ? `brightness(${(1 - 0.5 * n).toFixed(3)})` : 'none';
      shop[1].style.opacity = 1 - n;
      glow.style.opacity = n.toFixed(3);
      shop[2].style.opacity = val(moon, t) > 0 ? 1 : 0;
    }
  };
  const paint = () => {
    const [a, night, gold] = shade(T),
      m = val(moon, T),
      x = X(T);
    if (Math.abs(T - was) > 0.004) {
      dir = T > was ? 1 : -1;
      was = T;
    }
    sunB.style.transform = `translate(${(x * w).toFixed(1)}px,${(Y(a) * h).toFixed(1)}px)`;
    sunB.style.opacity = a > -9 ? 1 : 0;
    moonB.style.transform = `translate(${(x * w).toFixed(1)}px,${(Y(Math.max(m, -20)) * h).toFixed(1)}px)`;
    moonB.style.opacity = m > -3 ? (0.25 + 0.75 * night) * smooth(0, 0.3, night) : 0;
    knob.style.transform = `translateX(${clamp(x * rw, 9, rw - 9).toFixed(1)}px)`;
    car.style.transform = `translateX(${(6 + x * (w - cw - 12)).toFixed(1)}px) scaleX(${dir})`;
    car.classList.toggle('rev', dir < 0);
    G.style.opacity = gold.toFixed(3);
    K.forEach((e) => {
      e.style.opacity = night.toFixed(3);
    });
    const dim =
      night > 0.004 ? `brightness(${(1 - 0.6 * night).toFixed(3)}) saturate(${(1 - 0.35 * night).toFixed(3)})` : 'none';
    hill.style.filter = car.firstChild.style.filter = dim;
    if (cur && cur.h == null) stage();
    const late = T % 24,
      on = (i) =>
        smooth(4 - i * 3, -3 - i * 3, a) * (late > 22.2 + i * 1.1 || late < 4.6 + i * 0.5 ? (i === 1 ? 0.5 : 0) : 1);
    lamps.forEach((e, i) => {
      e.style.opacity = on(i).toFixed(2);
    });
    const t = clock(T);
    word.firstChild.data = t;
    // no new node: the page watches for those
    q('.dyc').classList.toggle('far', Math.abs(T - norm(now().h)) > 0.2);
    sky.setAttribute('aria-valuenow', (T % 24).toFixed(2));
    const f = Math.floor((T % 24) * 2) % 48;
    if (N && f !== half) {
      half = f;
      const o = OPEN[f],
        k = o === N ? doors : Math.min(doors - 1, Math.max(o ? 1 : 0, Math.round((o / N) * doors))),
        c = [7, 11, 13, 3].find((z) => doors % z) || 1;
      leaf.forEach((e, i) => e.classList.toggle('on', (i * c + 3) % doors < k));
      q('.dyd b').textContent = `${o} of ${N}`;
      q('.dyd span').textContent =
        o === 1 ? 'listed places is open at this hour' : 'listed places are open at this hour';
    }
    sky.setAttribute('aria-valuetext', `${t}${N ? `, ${OPEN[f]} of ${N} places open` : ''}`);
  };
  const tally = () => {
    const n = S.filter((s) => seen(s.k)).length;
    q('.tally i').style.setProperty('--k', (n / S.length).toFixed(3));
    q('.tally em').textContent = `${n}/${S.length}`;
    S.forEach((s) => B[s.k].classList.toggle('had', seen(s.k)));
    if (n === S.length && !store.days?.[d.iso]) {
      (store.days ||= {})[d.iso] = Date.now();
      store.xp += 6;
      save();
      sfx.good();
    }
  };
  const show = (s) => {
    if (cur === s) return;
    cur = s;
    const old = $$('.dyi', view),
      v = document.createElement('div'),
      out = s.p || /street|wild|front/.test(s.o.bg || A.acts()[s.act]?.bg);
    v.className = 'dyi';
    shop = null;
    glow.innerHTML = '';
    if (s.p) {
      const [a, b] = Shops.draw(d.iso, s.p, lat, d.sub, 0, luna);
      v.innerHTML = a;
      glow.innerHTML = b;
      shop = [v.firstChild, $('.shs', v), $('.shm', glow)];
    } else v.innerHTML = A.scene(s.act, cast, s.o);
    view.prepend(v);
    if (!s.p) A.watch(v, cast, [s.o]);
    old.forEach((e) => {
      e.classList.add('off');
      setTimeout(() => e.remove(), 380);
    });
    view.classList.toggle('out', !!out);
    view.classList.toggle('shp', !!s.p);
    S.forEach((e) => {
      const o = e === s;
      B[e.k].classList.toggle('on', o);
      B[e.k].setAttribute('aria-pressed', o);
      cap[e.k].classList.toggle('on', o);
    });
    q('.sr').textContent = `${s.lab}. ${s.t}. ${s.x}`;
    stage();
  };
  const near = () => {
      let b = null;
      for (const s of timed) if (!b || Math.abs(s.h - T) < Math.abs(b.h - T)) b = s;
      return b;
    },
    had = (s) => {
      if (mark(d, s.k)) {
        B[s.k].classList.add('pop');
        setTimeout(() => B[s.k]?.classList.remove('pop'), 600);
      }
      tally();
    };
  const slide = (to) =>
    new Promise((done) => {
      const my = ++tw,
        a = T,
        t0 = performance.now(),
        D2 = calm ? 0 : clamp(Math.abs(to - a) * 0.16, 0.35, 1.5) * 1000;
      const f = (t) => {
        if (my !== tw || !el.isConnected) return done();
        const k = D2 ? clamp((t - t0) / D2) : 1;
        T = lerp(a, to, k * k * (3 - 2 * k));
        paint();
        if (k < 1) requestAnimationFrame(f);
        else done();
      };
      requestAnimationFrame(f);
    });
  const go = async (s) => {
    sfx.cup();
    const far = s.h != null && Math.abs(s.h - T) > 3,
      move = s.h != null ? slide(s.h) : 0;
    if (far && !calm) await wait(0.35);
    show(s);
    had(s);
    await move;
  };
  const button = (t, on) => {
      q('.dyl span').textContent = t;
      q('.dyl').classList.toggle('on', !!on);
      q('.dyl').setAttribute('aria-label', t);
    },
    stop = () => {
      if (!run) return;
      run = 0;
      button('Live the day');
    };
  const live = async () => {
    if (run) return stop();
    const my = (run = performance.now()),
      off = () => run !== my || !el.isConnected;
    button('Stop', 1);
    for (const s of S) {
      if (off()) return;
      await go(s);
      if (off()) return;
      await wait(calm ? 3 : 4.8, off);
    }
    if (off()) return;
    run = 0;
    button('Live it again');
  };
  const to = (e) => {
    const b = sky.getBoundingClientRect();
    el.classList.remove('new');
    T = clamp(from + ((e.clientX - b.left) / b.width) * 24, from, from + 23.99);
    tw++;
    paint();
    const s = near();
    if (s && s !== cur) {
      show(s);
      sfx.tap();
    }
    if (s) had(s);
  };
  for (const z of [sky, q('.dyh')]) {
    let x0 = null,
      held = false; // a finger that only scrolls the page past the sky must not move the sun
    z.onpointerdown = (e) => {
      if (e.button) return;
      stop();
      x0 = e.clientX;
      held = e.pointerType === 'mouse';
      z.setPointerCapture(e.pointerId);
      if (held) {
        sky.classList.add('held');
        to(e);
      }
    };
    z.onpointermove = (e) => {
      if (x0 == null) return;
      if (!held && Math.abs(e.clientX - x0) > 5) {
        held = true;
        sky.classList.add('held');
      }
      if (held) to(e);
    };
    z.onpointerup = (e) => {
      if (x0 != null && !held) to(e);
      x0 = null;
      sky.classList.remove('held');
    };
    z.onpointercancel = () => {
      x0 = null;
      sky.classList.remove('held');
    };
  }
  sky.onkeydown = (e) => {
    const k = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25, PageUp: 2, PageDown: -2 }[e.key];
    if (k == null) return;
    e.preventDefault();
    e.stopPropagation();
    stop();
    tw++;
    T = clamp(T + k, from, from + 23.99);
    paint();
    const s = near();
    if (s) {
      show(s);
      had(s);
    }
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.dyk,.dyc,.dyl');
    if (!b) return;
    if (b.classList.contains('dyl')) return void live();
    stop();
    if (b.classList.contains('dyc')) {
      sfx.tap();
      slide(norm(now().h)).then(() => {
        const s = near();
        if (s) show(s);
      });
      return;
    }
    go(S.find((s) => s.k === b.dataset.k));
  });
  const ro = new ResizeObserver(() => {
    if (!el.isConnected) return ro.disconnect();
    measure();
    paint();
  });
  measure();
  show(near() || S[0]);
  paint();
  tally();
  ro.observe(sky);
  el.classList.add('in', 'new');
  el.day = {
    S,
    go,
    show,
    live,
    set: (t) => {
      T = t;
      paint();
    },
    get T() {
      return T;
    },
    get cur() {
      return cur;
    },
    up,
    down,
    sun,
    moon,
    img,
    R,
  };
}
