// The harvest challenge: a field bag, a ripeness dial, four tools, a clock and a guide, laid over
// the farm scene.
import { $, $$, esc, clamp, canvas, pointer, calm } from '../engine/core.js';
import { store, save } from '../engine/store.js';
import { MONTHS, phase, SAY } from './farm.js';
import { th } from '../art/card-pictures.js';
import { sfx } from '../engine/audio.js';
import { BR, metres } from '../world/hub.js';
import { has, addLot } from '../player/ledger.js';
import * as Year from './almanac.js';
import * as Yard from './drying-yard.js';
import { card, fan } from './ripeness-tags.js';

export const NEED = 50;
const TIME = 90,
  KINDS = {
    red: ['Perfect', '#a3121f', '#e8606a'],
    under: ['Underripe', '#8fa53a', '#dbe58e'],
    over: ['Overripe', '#2c1016', '#7a5560'],
  };
const T = { red: 'red', under: 'green', over: 'over' }; // the paper tag that stands for each group
const dial = (k) => {
  const a = { red: 32, under: -52, over: 74 }[k],
    seg = (f, t, c) => {
      const p = (d) =>
        [32 + 25 * Math.sin((d * Math.PI) / 180), 33 - 25 * Math.cos((d * Math.PI) / 180)]
          .map((v) => v.toFixed(1))
          .join(' ');
      return `<path d="M${p(f)}A25 25 0 0 1 ${p(t)}" stroke="${c}" stroke-width="7" fill="none"/>`;
    };
  return `<svg viewBox="0 0 64 48" aria-hidden="true">${seg(-88, -48, '#6f9440')}${seg(-46, -4, '#d9b545')}${seg(-2, 48, '#c5402c')}${seg(50, 88, '#4a1c1e')}<g transform="rotate(${a} 32 33)"><path d="M30.5 33L32 7l1.5 26z" fill="#f6e6c4" stroke="#1a0a06" stroke-width=".8"/></g>${card(T[k], 'translate(32 35) scale(.78)', 0)}</svg>`;
};
// the guide: a portrait in the manner of an old engraving
export const portrait = `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#e9d7ae" stroke="#b98d4f" stroke-width="3"/><g stroke="#3a2415" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M12 76c2-14 13-19 28-19s26 5 28 19" fill="#8a5a34"/><path d="M31 56l9 9 9-9-2 14H33z" fill="#f0e2c0"/><path d="M27 34c0 15 5 25 13 25s13-10 13-25z" fill="#b57c50"/><path d="M6 33c8-5 14-6 17-7 1-11 8-17 17-17s16 6 17 17c3 1 9 2 17 7-10 6-22 7-34 7s-24-1-34-7z" fill="#e0bd78"/><path d="M23 27c8 5 26 5 34 0" fill="none" stroke="#7a3a1c" stroke-width="4"/><path d="M27 14c6 5 20 5 26 0M24 21c8 5 24 5 32 0M12 32q28 9 56 0" fill="none" stroke-width=".9"/><path d="M33 43q2-2 4 0M43 43q2-2 4 0" fill="none" stroke-width="2"/><path d="M40 43l-2 6h4" fill="none"/><path d="M33 52c3-3 5-2 7-1 2-1 4-2 7 1-3 2-11 2-14 0z" fill="#3a2415"/><path d="M29 38l3 9M51 38l-3 9M20 62l5 10M60 62l-5 10M27 60l4 12M53 60l-4 12" fill="none" stroke-width=".8"/></g></svg>`;
const PROC = {
  washed: ['Washed', 'Pulp off, soaked, then dried. Clean and bright.', /wash|wet process|lavado/i],
  natural: ['Natural', 'Dried whole in the sun. Sweet and fruity.', /natural|dry process|sun.?dr/i],
  honey: ['Honey', 'Dried in its sticky pulp. Round and sugary.', /honey|pulped|semi/i],
};
export const TOOLS = [
  ['shears', 'Pruning shears', 'Cut leaves away'],
  ['refractometer', 'Refractometer', 'Read the sugar'],
  ['notebook', 'Field notebook', 'Facts and seasons'],
  ['basket', 'Sampling basket', 'Pick into it'],
];
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function hud(X) {
  // the page over the scene; X = { H, d, r, i, iso, P, farm, note, rail }
  const { d, r, P } = X,
    alt = metres(r);
  return `<h1 class="fbanner"><span>Expedition: ${esc(X.H.short(r.n, 30))}, ${esc(d.name)}${alt ? `<i> Altitude ${alt}</i>` : ''}</span></h1>
  <section class="fbag wooden fld fade"><h2>Field bag</h2><button class="x" data-h="bag" aria-label="Fold the bag away">${BR.tick}</button><div class="fslots" aria-live="off"></div></section>
  <div class="gauges fld fade">${Object.keys(KINDS)
    .map((k) => `<div class="wooden" data-k="${k}">${dial(k)}<b>${KINDS[k][0]}</b><em>0</em></div>`)
    .join('')}</div>
  <section class="chal wooden fld fade" aria-live="off"><h2>${BR.tick}<span>Harvest challenge<small>Selective picking</small></span></h2><p><b id="hp">0/${NEED}</b> ripe cherries picked</p><div class="barb"><i style="width:0"></i></div><p id="ht">The clock starts with your first pick</p><button class="btn go sm" data-h="deliver" hidden>Weigh the harvest</button></section>
  <nav class="views fade" aria-label="Views of this farm">${[
    P && [
      'land',
      'From the air',
      '<path d="M12 3l9 5-9 5-9-5z" fill="currentColor"/><path d="M3 13l9 5 9-5M3 17.5l9 5 9-5" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    ],
    [
      'rows',
      'In the field',
      '<path d="M12 21V9M12 13c-5 1-8-2-8-7 5 0 8 2 8 7zM12 11c0-5 3-8 8-8 0 5-3 8-8 8z" fill="currentColor" stroke="currentColor" stroke-width="1.7"/>',
    ],
    [
      'soil',
      'Into the soil',
      '<path d="M3 4h18v4H3z" fill="currentColor"/><path d="M3 10h18v5H3z" fill="currentColor" opacity=".65"/><path d="M3 17h18v4H3z" fill="currentColor" opacity=".35"/>',
    ],
    [
      'year',
      'A year here',
      '<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    ],
    [
      'yard',
      'Drying yard',
      '<path d="M2 13h20v3H2z" fill="currentColor"/><path d="M4 16v6M20 16v6M12 16v6" stroke="currentColor" stroke-width="2"/><path d="M5 11c1-3 4-4 7-4s6 1 7 4z" fill="currentColor" opacity=".6"/>',
    ],
  ]
    .filter(Boolean)
    .map(
      ([k, t, p]) =>
        `<button data-f="${k}" title="${t}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg><span>${t}</span></button>`,
    )
    .join('')}</nav>
  <nav class="tools4 fld fade" aria-label="Tools">${TOOLS.map(([k, n, s], j) => `<button data-t="${k}" aria-pressed="${k === 'basket'}"><u>${j + 1}</u>${th(k === 'basket' ? `k:${X.farm.pick[0]}:${X.farm.pick[1].slice(1)}` : 't:' + k)}<b>${k === 'basket' ? esc(X.farm.pick[2]) : n}</b><small>${s}</small></button>`).join('')}</nav>
  <div class="fcmp fld fade" aria-hidden="true"><div class="dialc"><svg viewBox="0 0 90 90"><circle cx="45" cy="45" r="42" fill="#3a2417" stroke="#b98d4f" stroke-width="4"/><circle cx="45" cy="45" r="31" fill="none" stroke="#8a653c"/><g fill="#ecd3a0" font-family="Asap,sans-serif" font-weight="600" font-size="11" text-anchor="middle"><text x="45" y="17">N</text><text x="45" y="83">S</text><text x="12" y="49">W</text><text x="78" y="49">E</text></g><path d="M45 20l4 21 21 4-21 4-4 21-4-21-21-4 21-4z" fill="#8a653c" opacity=".7"/><g id="ndl"><path d="M45 17l6 28h-12z" fill="#c4452c"/><path d="M45 73l6-28h-12z" fill="#e8dcc0"/></g><circle cx="45" cy="45" r="4" fill="#ecd3a0" stroke="#1a0a06"/></svg></div><div class="elev"><i style="height:${clamp(((r.lo + r.hi) / 2 || r.lo || r.hi || 0) / 26, 4, 100)}%"></i><span>Elevation</span></div></div>
  <section class="guide wooden fld fade" aria-live="polite">${Year.guide(d) || portrait}<div><b>Your farm guide</b><small>${esc(X.H.short(r.n, 26))}</small><p id="gs"></p></div><button class="x" data-h="guide" aria-label="Hide the guide">${X.H.ico('x')}</button></section>
  <section class="fnote sheet fade" hidden><button class="x" data-h="note" aria-label="Close the notebook">${X.H.ico('x')}</button><div class="ns"><div class="yearb" role="group" aria-label="Month">${MONTHS.map((n, j) => `<button data-m="${j}" class="${r.months?.length ? phase(r, j) : 'none'}" aria-label="${n}, ${r.months?.length ? SAY[phase(r, j)][0].toLowerCase() : 'season not recorded'}"><i></i>${n.slice(0, 3)}</button>`).join('')}</div><p id="ms" class="note"></p>${Year.notes(X)}<h3>Good to know</h3>${X.note}<h3>Other farms in ${esc(d.name)}</h3>${X.rail}</div></section>
  ${Year.strip(X)}<section class="yhow sheet fade" aria-label="How coffee is dried here"></section><section class="yardp sheet fade" aria-label="Drying yard" aria-live="polite"></section>
  <div class="ring" hidden><i></i><span></span></div>`;
}

export function run(X) {
  const { r, farm, iso, d, H } = X,
    box = $('#ui'),
    S = {
      red: 0,
      under: 0,
      over: 0,
      left: TIME + (has('picker') ? 20 : 0),
      on: false,
      end: false,
      tool: 'basket',
      seq: [],
    };
  let m =
      (r.months?.length
        ? r.months.find((q) => !r.months.includes(((q + 10) % 12) + 1)) || r.months[0]
        : new Date().getMonth() + 1) - 1,
    hint = null,
    said = '',
    live = true,
    hot = null,
    pend = null;
  run.stop?.(); // pend: a lot that is still drying in the yard
  const say = (t) => {
      if (t === said) return;
      said = t;
      const g = $('#gs');
      if (g) {
        g.textContent = t;
        $('.guide')?.classList.remove('off');
      }
    },
    ripe = () => ['ripe', 'turn'].includes(phase(r, m));
  const bag = () => {
    const st = [];
    for (const k of ['red', 'under', 'over'])
      for (let n = S[k], v = 0; n > 0; n -= 9, v++) st.push([k, Math.min(9, n), v]);
    const e = $('.fslots');
    if (e)
      e.innerHTML = Array.from({ length: Math.max(20, Math.ceil(st.length / 5) * 5) }, (_, i) =>
        st[i] ? `<i>${fan(T[st[i][0]], st[i][2])}<b>x${st[i][1]}</b></i>` : '<i></i>',
      ).join('');
    for (const k in KINDS) {
      const q = $(`.gauges [data-k=${k}] em`);
      if (q && q.textContent !== String(S[k])) {
        q.textContent = S[k];
        if (S.on && !calm) q.parentNode.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], 260);
      }
    }
    $('#hp').textContent = `${S.red}/${NEED}`;
    $('.chal .barb i').style.width = Math.min(100, (S.red / NEED) * 100) + '%';
    $('[data-h=deliver]').hidden = S.red + S.under + S.over < 12;
  };
  const tick = () => {
    const t = $('#ht');
    if (!t) return;
    t.innerHTML = S.on
      ? `Time remaining <b class="${S.left < 11 ? 'low' : ''}">${clock(Math.max(0, S.left))}</b>`
      : S.end
        ? 'The basket is on the scale'
        : ripe()
          ? 'The clock starts with your first pick'
          : 'Nothing is ripe in this month';
  };
  // the label stays on the screen
  const ring = $('.ring'),
    rs = $('span', ring),
    place = (b, txt, cls) => {
      if (!b) {
        ring.hidden = true;
        return;
      }
      ring.hidden = false;
      ring.className = 'ring ' + (cls || '');
      ring.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px)`;
      ring.style.setProperty('--r', clamp(250 / b.dep, 28, 50) + 'px');
      if (rs.textContent !== (txt || '')) {
        rs.textContent = txt || '';
        rs.hidden = !txt;
        rs.w = rs.offsetWidth / 2 + 10;
      }
      rs.style.left = (clamp(b.x, rs.w, innerWidth - rs.w) - b.x).toFixed(1) + 'px';
    };
  const brix = (c) =>
      ({
        red: 18 + Math.round(c.k * 6),
        turn: 14 + Math.round(c.k * 3),
        green: 9 + Math.round(c.k * 3),
        over: 24 + Math.round(c.k * 3),
      })[c.t],
    word = (c) => ({ red: 'Ripe', turn: 'Not quite', green: 'Unripe', over: 'Overripe' })[c.t];
  const pick = (x, y) => {
    if (S.end || document.body.dataset.farm !== 'rows') return;
    if (S.tool === 'shears') {
      const n = farm.snip(x, y);
      if (n) {
        sfx.tap();
        if (!S.cut) {
          S.cut = 1;
          say('Good. A little light on the branch, but leave most of the leaves: they feed the fruit.');
        }
      }
      return;
    }
    const b = farm.near(x, y);
    if (!b) {
      place(null);
      return;
    }
    if (S.tool === 'refractometer') {
      const q = brix(b.c);
      sfx.tap();
      $('[data-t=refractometer] small').textContent = `Brix: ${q}°`;
      S.read = { b, until: performance.now() + 2600, t: `${q}° Brix. ${word(b.c)}` };
      place(b, S.read.t, b.c.t === 'red' ? 'good' : 'bad');
      return;
    }
    if (!ripe()) {
      sfx.bad();
      H.toast(`${MONTHS[m]} is too early. Open the notebook to change the month.`);
      return;
    }
    hint = null;
    if (!S.on) {
      S.on = true;
      say(
        'The dew is still on the leaves. Take only the deep red tags with three bars, and leave green, orange and black on the branch.',
      );
    }
    const t = farm.pluck(b).t,
      n = t === 'red' ? (innerWidth > 860 ? 3 : 4) : 1;
    sfx.cup();
    S[t === 'red' ? 'red' : t === 'over' ? 'over' : 'under'] += n;
    plus(b, n, t === 'red');
    // a ripe tag stands for three cherries, four where the screen is narrow
    if (t !== 'red') {
      sfx.bad();
      S.bad = (S.bad || 0) + 1;
      say(
        t === 'over'
          ? 'Four bars: that bunch stayed too long. Black fruit tastes of vinegar in the cup.'
          : t === 'turn'
            ? 'Orange with two bars means another week. Unripe fruit leaves the cup thin and sharp.'
            : 'Green with one bar is far too early. Unripe fruit makes a grassy cup.',
      );
    } else if (S.red >= 25 && !S.half) {
      S.half = 1;
      say(
        S.bad
          ? 'Halfway. Slow hands pick a sweeter lot.'
          : 'Halfway, and not one wrong tag. That is a picker\u2019s eye.',
      );
    }
    bag();
    if (S.red >= NEED) weigh();
  };
  const plus = (b, n, ok) => {
    const e = document.createElement('b');
    e.className = 'plus' + (ok ? '' : ' no');
    e.textContent = '+' + n;
    e.style.left = Math.min(b.x, innerWidth - 58) + 'px';
    e.style.top = b.y + 'px';
    box.append(e);
    setTimeout(() => e.remove(), 900);
  };
  const weigh = () => {
    if (S.end) return;
    S.on = false;
    S.end = true;
    place(null);
    tick();
    const n = S.red + S.under + S.over,
      q = n ? S.red / n : 0,
      g = Math.round((S.red * 12 + (S.under + S.over) * 5) / 5) * 5,
      use = Object.keys(PROC).filter((k) => PROC[k][2].test(r.proc || '')),
      first = use[0] || (farm.bio === 'dry' ? 'natural' : 'washed');
    sfx.good();
    say(
      q > 0.94
        ? 'I would buy this lot myself.'
        : q > 0.8
          ? 'A good basket. The sorters will take out the rest.'
          : 'We will float these in water and see what sinks.',
    );
    H.over.innerHTML = `<section class="modal weigh" role="dialog" aria-modal="true" aria-label="Harvest weighed"><h1>${q > 0.94 ? 'A picker\u2019s basket' : q > 0.8 ? 'A good basket' : 'A mixed basket'}</h1><div class="wg">${Object.keys(
      KINDS,
    )
      .map((k) => `<div>${dial(k)}<b>${S[k]}</b><span>${KINDS[k][0]}</span></div>`)
      .join(
        '',
      )}</div><p class="wt">${Math.round(q * 100)}% ripe. Dried and hulled, it comes to <b>${g} g</b> of green coffee.</p><h2>How should the mill dry it?</h2><div class="procs" role="group">${Object.entries(
      PROC,
    )
      .map(
        ([k, [t, s]]) =>
          `<button data-p="${k}" aria-pressed="${k === first}"><b>${t}</b><small>${s}</small>${use.includes(k) ? '<em>Usual here</em>' : ''}</button>`,
      )
      .join(
        '',
      )}</div><div class="row"><button class="cta" data-p="sun"><span>Dry it in the sun</span></button><button class="btn line" data-p="send">Let the mill do it</button><button class="btn line" data-p="again">Pick again</button></div></section>`;
    let proc = first;
    H.over.firstElementChild.onclick = (e) => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      const k = b.dataset.p;
      sfx.tap();
      if (k === 'again') {
        H.over.innerHTML = '';
        return H.go(`/${iso}/farm/${X.i}`, 1);
      }
      if (k !== 'send' && k !== 'sun') {
        proc = k;
        $$('.procs button', H.over).forEach((x) => x.setAttribute('aria-pressed', x === b));
        return;
      }
      b.disabled = true;
      const keepLot = (care, stay) => {
        pend = null;
        const lot = addLot({
            ...(care != null ? { care: +care.toFixed(3) } : {}),
            iso,
            i: X.i,
            rid: r.id,
            rn: H.short(r.n, 40),
            c: d.name,
            vars: (r.vars || '').split(/[;]/)[0].slice(0, 60),
            cup: r.cup || '',
            sp: farm.way.sp,
            alt: Math.round((r.lo + r.hi) / 2 || r.lo || r.hi || 0),
            proc,
            ripe: +q.toFixed(3),
            g: g + (has('miller') ? 40 : 0),
          }),
          F = (store.farms ||= []);
        if (!F.includes(r.id)) {
          F.push(r.id);
          store.xp += q > 0.9 ? 20 : 12;
        }
        save();
        H.over.innerHTML = '';
        if (stay) H.toast('The mill finishes drying your coffee. It waits for you in the lab.', 3.4);
        else H.go('/lab/' + lot.id);
      };
      if (k === 'send') return keepLot(null);
      H.over.innerHTML = '';
      mode('yard', { proc, lot: 1, done: (q) => keepLot(q) });
      pend = () => keepLot(null, 1);
    };
  };
  const month = (j) => {
    m = j;
    farm.grow(m);
    $$('[data-m]', box).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.m === m));
    const p = phase(r, m);
    $('#ms').textContent = !r.months?.length
      ? 'Harvest months are not on record here, so you can pick in any month.'
      : p === 'ripe'
        ? `${MONTHS[m]}: harvest here. ${SAY.ripe[1]}`
        : `${MONTHS[m]}: ${SAY[p][1]}`;
    hint = null;
    if (!ripe())
      say(
        {
          green: 'All the tags are green now, with one bar. Come back when they turn.',
          bloom: 'Smell that? The whole hill is in flower for a few days only.',
          rest: 'The trees are resting. We prune and feed them now.',
        }[p] || SAY[p][1],
      );
    tick();
  };
  const cal = Year.year(X, (j) => {
    m = j;
    farm.grow(m);
    $$('[data-m]', box).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.m === m));
  });
  const mode = (k, o = {}) => {
    // one of five views: land, rows, soil, year, yard
    if (pend) pend();
    if (S.end && k === 'rows') return H.go(`/${iso}/farm/${X.i}`, 1);
    // the basket was weighed: a new day starts
    const was = document.body.dataset.farm;
    Yard.play.stop?.();
    cal.stop();
    document.body.dataset.farm = k;
    $$('[data-f]', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === k));
    place(null);
    hot = null;
    canvas.classList.remove('hot');
    const n = $('.fnote'),
      field = ['rows', 'year'].includes(was) && farm.mode === 'rows' && !farm.yard;
    farm.view = k;
    if (k === 'rows') {
      if (field) farm.wx.set(m, false);
      else farm.walk(m);
      month(m);
      n.hidden = true;
    } else if (k === 'year') {
      n.hidden = true;
      if (field) farm.wx.set(m, true);
      else farm.walk(m);
      cal.show(m);
    } else if (k === 'yard') {
      n.hidden = true;
      const dry =
        (r.months?.length
          ? r.months.slice().sort((a, b) => (farm.clim?.mm[a - 1] ?? 0) - (farm.clim?.mm[b - 1] ?? 0))[0]
          : 1) - 1;
      farm.walk(dry, { yard: 1 });
      Yard.play(
        { ...X, view: (q) => mode(q) },
        {
          proc:
            Object.keys(PROC).find((k) => PROC[k][2].test(r.proc || '')) || (farm.bio === 'dry' ? 'natural' : 'washed'),
          ...o,
        },
      );
    } else {
      n.hidden = innerWidth <= 860;
      if (k === 'land') farm.land();
      else farm.dig();
    }
    farm.orbit.off = innerWidth > 860 ? -0.13 : 0;
    farm.orbit.offY = innerWidth > 860 ? 0.02 : -0.04;
  };
  const tool = (k) => {
    if (k === 'notebook') {
      const n = $('.fnote');
      n.hidden = !n.hidden;
      $('[data-t=notebook]').setAttribute('aria-pressed', !n.hidden);
      return;
    }
    S.tool = k;
    $$('[data-t]').forEach((b) => {
      if (b.dataset.t !== 'notebook') b.setAttribute('aria-pressed', b.dataset.t === k);
    });
    say(
      {
        shears: 'Click where leaves hide a tag. A few at a time.',
        refractometer:
          'Click any tag and the glass reads the sugar of that bunch. Ripe fruit sits near 18 to 24 degrees.',
        basket: 'Back to picking. Deep red with three bars only.',
      }[k],
    );
    canvas.dataset.tool = k;
  };
  box.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const D = b.dataset;
    if (D.f) {
      sfx.tap();
      mode(D.f);
    } else if (D.m) {
      sfx.tap();
      if (document.body.dataset.farm !== 'rows') {
        m = +D.m;
        mode('rows');
        $('.fnote').hidden = false;
      } else if (S.on) H.toast('Finish this picking first.');
      else month(+D.m);
    } else if (D.t) {
      sfx.tap();
      tool(D.t);
    } else if (D.h === 'deliver') weigh();
    else if (D.h === 'bag') $('.fbag').classList.toggle('shut');
    else if (D.h === 'guide') $('.guide').classList.add('off');
    else if (D.h === 'note') {
      $('.fnote').hidden = true;
      $('[data-t=notebook]')?.setAttribute('aria-pressed', false);
    }
  };
  const keys = (e) => {
    if (e.target.matches?.('input')) return;
    if (document.body.dataset.farm === 'year' && /^Arrow(Left|Right)$/.test(e.key) && !H.over.firstChild) {
      e.preventDefault();
      return cal.step(e.key === 'ArrowLeft' ? -1 : 1);
    }
    const t = TOOLS[+e.key - 1];
    if (t && document.body.dataset.farm === 'rows') {
      sfx.tap();
      tool(t[0]);
    }
  };
  addEventListener('keydown', keys);
  farm.panels = () =>
    $$('.fbag,.gauges,.chal,.views,.guide,.tools4,.fcmp,.fbanner', box)
      .filter((e) => e.offsetWidth)
      .map((e) => e.getBoundingClientRect());
  farm.onTap = pick;
  farm.onHot = (b) => {
    hot = b;
    canvas.classList.toggle('hot', !!b);
  };
  let last = performance.now(),
    q = 0;
  const loop = (now) => {
    if (!live) return;
    requestAnimationFrame(loop);
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (document.body.dataset.screen !== 'farm') return;
    if (document.body.dataset.farm !== 'rows') return;
    const e = farm.eye;
    if (e) $('#ndl')?.setAttribute('transform', `rotate(${(-(e.y || 0) * 57.3 * 1.6).toFixed(1)} 45 45)`);
    if (S.on) {
      S.left -= dt;
      if (S.left < 10 && !S.late) {
        S.late = 1;
        say('The truck is leaving. Last few!');
      }
      if (S.left <= 0) weigh();
      if (Math.floor(S.left) !== q) {
        q = Math.floor(S.left);
        tick();
      }
    }
    if (S.end) return;
    if (S.read && now < S.read.until && S.read.b.c.on) {
      const b = farm.at(S.read.b);
      place(b, S.read.t, S.read.b.c.t === 'red' ? 'good' : 'bad');
    } else if (hot && pointer.over && !pointer.down) {
      const b = farm.near(pointer.x, pointer.y);
      place(
        b,
        b &&
          (S.tool === 'shears'
            ? 'Cut the leaves'
            : S.tool === 'refractometer'
              ? 'Read the sugar'
              : has('agronomist')
                ? `Pluck. ${word(b.c)}, ${brix(b.c)}° Brix`
                : 'Pluck (selective)'),
      );
    } else if (!S.on && ripe()) {
      if (!hint?.c.on) hint = farm.near(innerWidth * (innerWidth > 860 ? 0.7 : 0.74), innerHeight * 0.52, 190, 'red');
      place(hint && farm.at(hint), 'Pluck (selective)', 'hint');
    } else place(null);
  };
  requestAnimationFrame(loop);
  run.view = mode;
  run.stop = () => {
    live = false;
    if (pend) pend();
    Yard.play.stop?.();
    cal.stop();
    farm.view = null;
    removeEventListener('keydown', keys);
    box.onclick = null;
    farm.onTap = farm.onHot = farm.panels = null;
    delete canvas.dataset.tool;
    delete document.body.dataset.farm;
    run.stop = null;
  };
  bag();
  mode('rows');
  tick();
  say(
    r.months?.length
      ? `Welcome. We pick here from ${span(r.months)}. Every paper tag marks a small bunch. Pick the deep red ones with three bars.`
      : 'Welcome. Every paper tag marks a small bunch. Pick the deep red ones with three bars, and leave the rest to ripen.',
  );
}
const span = (L) => {
  const s = L.find((q) => !L.includes(((q + 10) % 12) + 1)) || L[0];
  let e = s;
  while (L.includes((e % 12) + 1) && (e % 12) + 1 !== s) e = (e % 12) + 1;
  return s === e ? MONTHS[s - 1] : `${MONTHS[s - 1]} to ${MONTHS[e - 1]}`;
};
