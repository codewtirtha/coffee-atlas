// Postcard mystery: a card without a country on it. The landmark and the woven border are free,
// every other clue costs points.
// The player flies to the right place on the map. Wrong guesses colour the map: red is near, blue
// is far.
import { $, $$, esc, clamp, fmt, wait } from '../engine/core.js';
import { store, save } from '../engine/store.js';
import { km } from './globe.js';
import * as S from '../art/emblems.js';
import { stamp } from '../art/stamp.js';
import { sfx } from '../engine/audio.js';

let H,
  G,
  W,
  g = null,
  extra = null;
export const on = () => !!g;
// landmarks most people have seen in a picture: every round opens with one of these
const KNOWN = 'FR EG IT US GB KH GR RU JP MY DE SG TR CN DK NL BE TW CH ZA LC KW CZ AT VA AU IN BR'.split(' '),
  COLD = [
    [800, '#a3200f'],
    [2000, '#d0471d'],
    [4000, '#e8842c'],
    [7000, '#dcb02f'],
    [11000, '#6fa0b4'],
    [1e9, '#3d6c95'],
  ],
  DIR = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],
  D = Math.PI / 180;
const I = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const CLUE = {
  ani: [
    'Animal',
    10,
    I(
      '<g fill="currentColor"><ellipse cx="6" cy="10.5" rx="2" ry="2.8"/><ellipse cx="10" cy="6.5" rx="2" ry="3"/><ellipse cx="14.5" cy="6.5" rx="2" ry="3"/><ellipse cx="18.5" cy="10.5" rx="2" ry="2.8"/><path d="M12.3 11.5c3 0 5.5 3.2 5.5 5.7 0 3-3 2.6-5.5 2.6s-5.5.4-5.5-2.6c0-2.5 2.5-5.7 5.5-5.7z"/></g>',
    ),
  ],
  flo: [
    'Plant',
    10,
    I(
      '<g fill="currentColor"><circle cx="12" cy="5.8" r="2.7"/><circle cx="16.2" cy="9" r="2.7"/><circle cx="14.6" cy="13.7" r="2.7"/><circle cx="9.4" cy="13.7" r="2.7"/><circle cx="7.8" cy="9" r="2.7"/><path d="M11.2 14h1.6v8h-1.6z"/></g><circle cx="12" cy="10" r="2.2" fill="var(--wood,#3a2415)"/>',
    ),
  ],
  say: [
    'A custom',
    15,
    I(
      '<path d="M3 9.5h13v4.5a5.5 5.5 0 01-5.5 5.5h-2A5.5 5.5 0 013 14z" fill="currentColor"/><path d="M16 11h1.8a2.5 2.5 0 010 5H15.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M7 3c-1.3 1.7 1.3 2.5 0 4.3M11 3c-1.3 1.7 1.3 2.5 0 4.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    ),
  ],
  word: [
    'A word',
    20,
    I(
      '<path d="M3 4h18v12H11l-5 4.5V16H3z" fill="currentColor"/><path d="M7 8.5h10M7 12h6" stroke="var(--wood,#3a2415)" stroke-width="1.5"/>',
    ),
  ],
  flag: [
    'The flag',
    40,
    I(
      '<path d="M5 2.5v19" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M6 4c4-2.5 7 2 13 0v9c-6 2-9-2.5-13 0z" fill="currentColor"/>',
    ),
  ],
};
const has = (i, k) => k === 'flag' || (k === 'ani' || k === 'flo' ? !!(S.title(i, k) && S.art(i, k)) : !!text(i, k)),
  text = (i, k) =>
    (W.c[i].clues || [])
      .find((c) => (k === 'say' ? /custom/i.test(c[0]) : /word/i.test(c[0])))?.[1]
      ?.replace(TELLS[i] || /$^/, '████'),
  TELLS = { PL: /\bPoles?\b/g, VC: /\bGrenadines?\b/g }; // two clues named the people of the country
const good = (i) => !!S.art(i, 'land') && !!S.title(i, 'land'),
  pick = (L) => L[Math.floor(Math.random() * L.length)],
  worth = (c) => clamp(100 - c.open.reduce((s, k) => s + CLUE[k][1], 0) - c.bad.length * 10, 10, 100);
const flip = () => (sfx.page || sfx.tap)();
export const heat = (d) => COLD.find((e) => d <= e[0])[1];

// ---- the card: a picture side and a writing side
export function front(iso, { name, got, h = 300, stampSvg } = {}) {
  const a = S.art(iso, 'land'),
    b = S.hasBorder(iso),
    y = b ? 26 : 9,
    id = 'pm' + iso + (front.n = (front.n || 0) + 1);
  return `<div class="pcf ${got ? 'got' : ''}"><svg viewBox="0 0 480 ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${name ? esc(S.title(iso, 'land')) : 'A landmark'}"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#a9cdc9"/><stop offset=".62" stop-color="#f0dfb4"/><stop offset="1" stop-color="#e9c893"/></linearGradient><clipPath id="${id}c"><rect x="9" y="${y}" width="462" height="${h - y * 2}"/></clipPath></defs><rect width="480" height="${h}" fill="#f6ead0"/><g clip-path="url(#${id}c)"><rect width="480" height="${h}" fill="url(#${id})"/><circle cx="396" cy="78" r="25" fill="#f6d98c" opacity=".9"/><g stroke="#4a2e18" stroke-opacity=".13" fill="none">${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${40 + i * 15}q60-7 120 0t120 0 120 0 120 0"/>`).join('')}</g><g transform="translate(0 ${h - y - 300 + 4})">${a ? a[2] : ''}</g></g>${b ? `<g>${S.strip(iso, 480, y - 3)}</g><g transform="translate(0 ${h - y + 3})">${S.strip(iso, 480, y - 3)}</g>` : ''}<rect x="8" y="${y - 1}" width="464" height="${h - y * 2 + 2}" fill="none" stroke="#4a2e18" stroke-width="1.6"/><rect x=".8" y=".8" width="478.4" height="${h - 1.6}" fill="none" stroke="#4a2e18" stroke-width="1.6"/></svg><span class="pgreet">Greetings from <b>${name ? esc(name) : '<i></i>'}</b></span>${stampSvg ? `<span class="pps">${stampSvg}</span>` : ''}</div>`;
}
function back(c, k) {
  const i = c.iso,
    pic =
      k === 'ani' || k === 'flo'
        ? `<div class="pbi">${S.picture(i, k, '', 1).replace(/aria-label="[^"]*"/, `aria-label="${k === 'ani' ? 'An animal of this country' : 'A plant of this country'}"`)}</div>`
        : k === 'flag'
          ? `<div class="pbi fl"><img src="assets/flags/${i}.webp" alt="The flag of this country"></div>`
          : `<p class="pbt ${(text(i, k) || '').length > 112 ? 'long' : ''}">${esc(text(i, k) || '').replace(/█+/g, '<i class="blot" aria-label="hidden"></i>')}</p>`;
  return `<div class="pcb ${k === 'say' || k === 'word' ? 'txt' : ''}"><div class="pbl"><small>${k === 'ani' ? 'It lives here' : k === 'flo' ? 'It grows here' : k === 'say' ? 'What people do here' : k === 'word' ? 'Heard at the counter' : 'It flies here'}</small>${pic}</div><div class="pbr" aria-hidden="true"><span class="pbs">?</span><em>To the explorer</em><em>Coffee Atlas</em><em>World Origin</em></div></div>`;
}

// ---- a round of five
export function start(h, only) {
  // only: a fixed list of countries, for tests
  if (h) {
    H = h;
    G = h.globe;
    W = h.W;
  }
  const got = store.cards || {},
    L = W.order.filter(good),
    fresh = (A) => {
      const F = A.filter((i) => good(i) && !got[i]);
      return F.length ? F : A.filter(good);
    },
    P = [],
    add = (A) => {
      const F = fresh(A).filter((i) => !P.includes(i));
      P.push(pick(F.length ? F : L.filter((i) => !P.includes(i))));
    };
  add(KNOWN);
  add(W.order.filter((i) => W.c[i].k?.[0] >= 40));
  add(W.order.filter((i) => W.c[i].k?.[0] >= 26));
  add(L);
  add(L);
  if (only) P.splice(0, 5, ...only);
  g = { L: P.map((iso) => ({ iso, open: [], bad: [], pts: null })), n: 0, side: null, busy: false };
  extra = G.extra;
  G.extra = (dt, t) => {
    extra?.(dt, t);
    tags();
  };
  G.color = colour;
  G.recolor();
  draw(1);
  return g;
}
export function stop() {
  if (!g) return;
  g = null;
  G.extra = extra;
  extra = null;
  $$('#labels .ptag').forEach((e) => e.remove());
}
const now = () => g.L[g.n];
function colour(i) {
  const c = g && now();
  if (!c) return '#d9c79a';
  if (c.pts != null && i === c.iso) return '#6f8f45';
  const b = c.bad.find((e) => e.iso === i);
  return b ? heat(b.d) : '#dccaa0';
}
function tags() {
  const L = $$('#labels .ptag');
  for (const e of L) {
    const w = W.c[e.dataset.i],
      p = G.screenAt(w.lat, w.lon);
    const x = clamp(p.x, 46, innerWidth - 46),
      y = clamp(p.y, 84, innerHeight - 20);
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    e.classList.toggle('away', Math.abs(x - p.x) > 30 || Math.abs(y - p.y) > 30);
    e.style.visibility = p.front ? 'visible' : 'hidden';
  }
}
const pins = () => {
  $$('#labels .ptag').forEach((e) => e.remove());
  $('#labels').insertAdjacentHTML(
    'beforeend',
    now()
      .bad.map((b) => `<span class="ptag" data-i="${b.iso}" style="--c:${heat(b.d)}">${fmt(b.d)} km</span>`)
      .join(''),
  );
};
const course = (a, b) => {
  const p = a.lat * D,
    q = b.lat * D,
    l = (b.lon - a.lon) * D;
  return (
    (Math.atan2(Math.sin(l) * Math.cos(q), Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(l)) / D +
      360) %
    360
  );
};

function draw(first, say) {
  const c = now(),
    i = c.iso,
    done = c.pts != null,
    n = W.c[i],
    o = $('.postq'),
    fold = o?.classList.contains('fold'),
    K = Object.keys(CLUE).filter((k) => has(i, k)),
    last = g.n === g.L.length - 1,
    val = $('#pq')?.value || '';
  const html = `<header><h2>Postcard mystery</h2><span class="pdots" role="img" aria-label="Card ${g.n + 1} of 5">${g.L.map((e, j) => `<i class="${e.pts > 0 ? 'ok' : e.pts === 0 ? 'no' : j === g.n ? 'cur' : ''}"></i>`).join('')}</span><button class="pfold" data-pm="fold" aria-label="Fold the card away, or open it"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="x" data-do="endblind" aria-label="Stop the game">${H.ico('x')}</button></header>
  <div class="pbody"><div class="pcard ${g.side && !done ? 'turned' : ''}" data-pm="turn">${front(i, done && c.pts !== null ? { name: n.n, got: c.pts > 0, stampSvg: c.stamp } : {})}${g.side && !done ? back(c, g.side) : '<div class="pcb"></div>'}</div>
  ${
    done
      ? `<dl class="psee">${[
          ['land', 'Landmark'],
          ['ani', 'Animal'],
          ['flo', 'Plant'],
          ['bor', 'Border'],
        ]
          .filter(([k]) => S.title(i, k))
          .map(([k, t]) => `<div><dt>${t}</dt><dd>${esc(S.title(i, k))}</dd></div>`)
          .join('')}</dl>`
      : `<div class="ptiles">${K.map((k) => `<button data-pm="${k}" class="${c.open.includes(k) ? 'open' : ''}" aria-pressed="${g.side === k}">${CLUE[k][2]}<b>${CLUE[k][0]}</b><small>${c.open.includes(k) ? 'Open' : `−${CLUE[k][1]}`}</small></button>`).join('')}</div>`
  }</div>
  <p class="pmsg" role="status">${say || 'Where was this card posted? Tap that country on the map.'}</p>
  ${done ? `<div class="row"><button class="btn go sm" data-pm="next">${last ? 'See my score' : 'Next postcard'}</button><button class="btn line sm" data-go="/${i}">Visit ${esc(H.name(i))}</button></div>` : `<form class="pfind" data-pm="form"><input id="pq" type="text" autocomplete="off" spellcheck="false" placeholder="Or type a country" aria-label="Type a country" value="${esc(val)}"><div class="phits"></div><span class="pworth">Worth <b>${worth(c)}</b></span>${c.bad.length > 2 || c.open.length === K.length ? '<button type="button" class="btn line sm" data-pm="tell">Tell me</button>' : ''}</form>`}`;
  if (o) o.innerHTML = html;
  else
    $('#ui').insertAdjacentHTML(
      'beforeend',
      `<section class="card quiz postq ${first ? 'fade' : ''}" aria-label="Postcard mystery">${html}</section>`,
    );
  const e = $('.postq');
  e.onclick = click;
  e.oninput = hits;
  e.onsubmit = (ev) => {
    ev.preventDefault();
    const b = $('.phits button', e);
    if (b) guess(b.dataset.i);
  };
  e.classList.toggle('fold', !!fold && !done);
  if (first !== 2) pins();
  place();
}
function place() {
  const e = $('.postq');
  if (!e) return;
  const nar = innerWidth <= 860,
    r = e.getBoundingClientRect();
  G.off = nar ? 0 : (-(r.right + 10) / 2 / innerWidth) * 0.9;
  G.offY = nar ? ((innerHeight - r.top) / 2 / innerHeight) * 0.86 : 0;
}
const flat = (t) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’.]/g, '');
function hits(e) {
  if (e.target.id !== 'pq') return;
  const q = flat(e.target.value.trim()),
    b = $('.phits');
  if (q.length < 2) {
    b.innerHTML = '';
    return;
  }
  const L = W.order
    .map((i) => [i, flat(W.c[i].n)])
    .filter(([, n]) => n.includes(q))
    .sort((a, c) => c[1].startsWith(q) - a[1].startsWith(q) || a[1].length - c[1].length)
    .slice(0, 4);
  b.innerHTML = L.map(([i]) => `<button type="button" data-i="${i}">${esc(W.c[i].n)}</button>`).join('');
}
function click(e) {
  const p = e.target.closest('.phits button');
  if (p) {
    e.preventDefault();
    return guess(p.dataset.i);
  }
  const b = e.target.closest('[data-pm]');
  if (!b || b.dataset.pm === 'form' || g.busy) return;
  const k = b.dataset.pm,
    c = now();
  if (k === 'fold') {
    sfx.tap();
    $('.postq').classList.toggle('fold');
    return place();
  }
  if (k === 'turn') {
    if (c.pts == null && c.open.length) {
      g.side = g.side ? null : c.open.at(-1);
      flip();
      draw();
    }
    return;
  }
  if (k === 'next') {
    flip();
    g.n++;
    g.side = null;
    G.sel = null;
    if (g.n >= g.L.length) return finish();
    G.recolor();
    $('.postq').remove();
    draw(1);
    return;
  }
  if (k === 'tell') return solve(false);
  if (CLUE[k]) {
    if (c.open.includes(k)) g.side = g.side === k ? null : k;
    else {
      c.open.push(k);
      g.side = k;
    }
    flip();
    draw();
  }
}
export async function guess(i) {
  const c = g && now();
  if (!c || g.busy || c.pts != null || !i) return;
  const t = W.c[c.iso],
    w = W.c[i];
  if ($('#pq')) $('#pq').value = '';
  if (i === c.iso) return solve(true);
  if (c.bad.some((b) => b.iso === i)) return H.toast(`You tried ${H.name(i)} already.`);
  const d = Math.round(km(w, t) / 10) * 10,
    a = course(w, t);
  c.bad.push({ iso: i, d });
  sfx.bad();
  G.recolor();
  draw(
    0,
    `<svg class="pdir" viewBox="0 0 24 24" style="--dir:${a.toFixed(0)}deg" aria-hidden="true"><path d="M12 2l7 9h-4.5v11h-5V11H5z" fill="${heat(d)}" stroke="#3a2415" stroke-width="1.3" stroke-linejoin="round"/></svg><span><b>Not ${esc(H.name(i))}.</b> Fly ${fmt(d)} km further ${DIR[Math.round(a / 45) % 8]}. ${d < 800 ? 'You are very close.' : d < 2000 ? 'Warm.' : d < 7000 ? 'Getting there.' : 'Cold.'}</span>`,
  );
}
async function solve(won) {
  const c = now(),
    i = c.iso,
    run = g;
  g.busy = true;
  g.side = null;
  const p = won ? worth(c) : 0;
  c.stamp = won ? await stamp(i, W.c[i], Date.now(), null).catch(() => '') : '';
  if (g !== run) return;
  if (won) sfx.fly();
  $('.postq')?.classList.add('busy');
  G.traveller.visible = true;
  await Promise.race([G.flyTo(i), wait(6)]);
  if (g !== run) return;
  G.traveller.visible = false;
  G.sel = i;
  c.pts = p;
  g.busy = false;
  $('.postq')?.classList.remove('busy');
  if (won) {
    const S0 = (store.cards ||= {});
    if (!S0[i] || S0[i].p < p) S0[i] = { p, t: S0[i]?.t || Date.now() };
    store.xp += Math.round(p / 10);
    save();
    sfx.good();
  }
  G.recolor();
  draw(
    0,
    won
      ? `<b>Yes, ${esc(W.c[i].n)}.</b> ${p} points${c.bad.length || c.open.length ? '' : ', and no clue needed'}. The card is in your journal.`
      : `<b>It was ${esc(W.c[i].n)}.</b> The card goes back in the post, so you can meet it again.`,
  );
}
function finish() {
  const n = g.L.reduce((s, c) => s + c.pts, 0),
    best = n > (store.postBest || 0),
    k = g.L.filter((c) => c.pts > 0).length;
  if (best) store.postBest = n;
  save();
  if (n >= 200) sfx.good();
  else sfx.cup();
  G.recolor();
  $$('#labels .ptag').forEach((e) => e.remove());
  g.over = true;
  const e = $('.postq');
  e.innerHTML = `<header><h2>${n} of 500</h2><button class="x" data-do="endblind" aria-label="Stop the game">${H.ico('x')}</button></header><p class="pmsg">${k === 5 ? 'Every card found its way home.' : k > 2 ? `${k} of 5 cards found their way home.` : 'The post is slow today. Another round will help.'}${best && n ? ' That is your best score.' : store.postBest ? ` Your best is ${store.postBest}.` : ''}</p><div class="pfan">${g.L.map((c, j) => `<button data-go="/${c.iso}" class="${c.pts ? '' : 'no'}" style="--j:${j}">${front(c.iso, { name: H.name(c.iso) })}<b>${c.pts}</b></button>`).join('')}</div><div class="row"><button class="btn go sm" data-do="mystery">Play again</button><button class="btn line sm" data-go="/journal/postcards">See my postcards</button><button class="btn line sm" data-do="endblind">Back to the map</button></div>`;
  e.classList.remove('fold');
  place();
}
export const redraw = () => draw(1);
export const state = () =>
  g && {
    n: g.n,
    iso: now()?.iso,
    worth: now() ? worth(now()) : 0,
    bad: now()?.bad,
    open: now()?.open,
    side: g.side,
    busy: g.busy,
    pts: g.L.map((c) => c.pts),
    over: !!g.over,
  };
