// The pages about one growing region: a year of its real weather, the plants that grow beside its
// coffee, what the sources say about its land, and the person who shows you round, dressed for work
// the way people there do.
import { $, $$, esc, clamp } from '../engine/core.js';
import { MONTHS, phase, SAY } from './farm.js';
import { wet } from './weather.js';
import { NB } from './neighbour-plants.js';
import { th } from '../art/card-pictures.js';
import { people, figure, apart, rngOf } from '../history/people.js';
import { sfx } from '../engine/audio.js';
import { card } from './ripeness-tags.js';

const list = (L) => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L.at(-1)),
  low = (s) => s[0].toLowerCase() + s.slice(1);

// ---- the guide
const CROWN = { sun: ['straw', '#e3c583'] };
export function guide(d) {
  const G = d.r?.farm?.guide,
    r = rngOf(d.iso + 'guide'),
    base = { g: 'shirt', c: '#e6d9ba', s: 'l', l: 'trouser', d: '#5d5344' },
    s = {
      ...base,
      ...(G
        ? { g: G.g, c: G.c, s: G.s || 's', p: G.p, h: G.h || undefined, e: G.e, x: G.x }
        : { h: CROWN.sun[0], e: CROWN.sun[1], x: [['neck', '#a5382b']] }),
    };
  const p = people(d, 2020, 1, r, { look: G?.l ? { w: s } : { m: s }, only: G?.l ? 'w' : 'm' })[0];
  if (!p) return '';
  p.spec.c = apart(s.c, p.skin);
  p.old = false;
  p.hat = 1;
  return `<svg class="face" viewBox="22 26 76 76" aria-hidden="true"><defs><clipPath id="gcp"><circle cx="60" cy="64" r="35.5"/></clipPath></defs><circle cx="60" cy="64" r="36" fill="#dfe6cf"/><path d="M24 78q18-14 36-6t36-8v40H24z" fill="#a9bf86"/><g clip-path="url(#gcp)">${figure({ ...p, two: 1, hold: 'none' })[2]}</g><circle cx="60" cy="64" r="36" fill="none" stroke="#b98d4f" stroke-width="2.6"/></svg>`;
}

// ---- the year: a warmth line above, rain bars below, on one row of months
const X0 = 16,
  CW = 26,
  SVGW = 12 * CW + 32,
  cx = (m) => X0 + CW * (m + 0.5);
const flower = `<g fill="#fff" stroke="#8a7a5a" stroke-width=".6">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-4.3" rx="2.2" ry="3.9" transform="rotate(${a})"/>`).join('')}</g><circle r="1.6" fill="#e0b040"/>`,
  leaf = '<path d="M0 5C-6 2-5-4 0-7C5-4 6 2 0 5zM0 5V-4" fill="#7f9a5e" stroke="#3f5230" stroke-width=".7"/>';
const SIGN = {
  ripe: card('red', 'translate(0 2) scale(.72)'),
  turn: card('turn', 'translate(0 2) scale(.72)'),
  green: card('green', 'translate(0 2) scale(.72)'),
  bloom: flower,
  rest: leaf,
};
export function strip(X) {
  const { r, farm } = X,
    C = farm.clim,
    k = !!r.months?.length;
  let chart = '';
  if (C) {
    const lo = Math.min(...C.t),
      hi = Math.max(...C.t),
      pad = Math.max(1, (4 - (hi - lo)) / 2),
      a = Math.floor(lo - pad),
      b = Math.ceil(hi + pad),
      ty = (t) => 52 - ((t - a) / (b - a)) * 40,
      top = Math.max(120, Math.ceil(Math.max(...C.mm) / 50) * 50),
      ry = (v) => (v / top) * 56,
      P = C.t.map((t, i) => `${cx(i)} ${ty(t).toFixed(1)}`),
      im = C.t.indexOf(hi),
      il = C.t.indexOf(lo),
      rm = C.mm.indexOf(Math.max(...C.mm));
    chart = `<svg class="alc" viewBox="0 0 ${SVGW} 150" preserveAspectRatio="none" aria-hidden="true"><path class="ax" d="M${X0} 52.5H${SVGW - 16}M${X0} 132.5H${SVGW - 16}"/><path class="tm" d="M${P.join('L')}" vector-effect="non-scaling-stroke"/>${C.mm
      .map((v, i) => {
        const h = Math.max(1.5, ry(v));
        return `<path class="rn" data-i="${i}" d="M${cx(i) - 9} 132v-${Math.max(0, h - 3).toFixed(1)}q0-3 3-3h12q3 0 3 3v${Math.max(0, h - 3).toFixed(1)}z"/>`;
      })
      .join(
        '',
      )}</svg><div class="alt" aria-hidden="true"><i class="tdot"></i><b class="ta" style="left:${((cx(im) / SVGW) * 100).toFixed(2)}%;top:${((ty(hi) - 5) / 1.5).toFixed(1)}%">${Math.round(hi)}°</b>${im !== il && hi - lo >= 1.5 ? `<b class="tb" style="left:${((cx(il) / SVGW) * 100).toFixed(2)}%;top:${((ty(lo) + 5) / 1.5).toFixed(1)}%">${Math.round(lo)}°</b>` : ''}<b class="ta" style="left:${((cx(rm) / SVGW) * 100).toFixed(2)}%;top:${((132 - ry(C.mm[rm]) - 4) / 1.5).toFixed(1)}%">${C.mm[rm]} mm</b><em style="top:4%">Warmth</em><em style="top:43%">Rain</em></div>`;
    X.dot = (m) => [(cx(m) / SVGW) * 100, ty(C.t[m]) / 1.5];
  }
  const say = (m) =>
    `${MONTHS[m]}${C ? `: ${Math.round(C.t[m])} °C, ${C.mm[m]} mm` : ''}${k ? `, ${SAY[phase(r, m)][0].toLowerCase()}` : ''}`;
  return `<section class="alm sheet fade" aria-label="A year on this farm"><div class="alh"><div><h2 id="alm"></h2><p id="als" aria-live="polite"></p></div><button class="btn go sm" id="alp"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg><span>Play the year</span></button></div><div class="alg ${C ? '' : 'bare'}">${chart}<div class="alb" role="group" aria-label="Month">${MONTHS.map((n, m) => `<button data-y="${m}" aria-label="${say(m)}"><svg viewBox="-13 -13 26 26" aria-hidden="true">${k ? SIGN[phase(r, m)] : ''}</svg><span><b>${n[0]}</b><i>${n.slice(1, 3)}</i></span></button>`).join('')}</div></div><p class="note">${k ? '' : 'Harvest months are not on record here. '}${C ? 'Average of many years, from NASA POWER. The weather in the picture follows it.' : 'No weather record for this spot.'}</p></section>`;
}
export function year(X, set) {
  // set(m): turns the scene to that month
  const { r, farm } = X,
    C = farm.clim,
    box = $('.alm');
  let m = 0,
    timer = 0;
  const show = (j) => {
    m = j;
    const p = phase(r, m),
      k = !!r.months?.length;
    $('#alm').textContent = MONTHS[m];
    $('#als').textContent =
      `${C ? `${Math.round(C.t[m])}° and ${C.mm[m]} mm: ${wet(C.mm[m])}. ` : ''}${k ? SAY[p][1] : ''}`;
    $$('[data-y]', box).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.y === m));
    $$('.rn', box).forEach((b) => b.classList.toggle('on', +b.dataset.i === m));
    const d = $('.tdot', box);
    if (d && X.dot) {
      const [x, y] = X.dot(m);
      d.style.left = x + '%';
      d.style.top = y + '%';
    }
  };
  const stop = () => {
      clearInterval(timer);
      timer = 0;
      const s = $('#alp span');
      if (s) s.textContent = 'Play the year';
      $('#alp')?.classList.remove('on');
    },
    go = (j) => {
      show(j);
      set(j);
    };
  const play = () => {
    if (timer) return stop();
    $('#alp span').textContent = 'Stop';
    $('#alp').classList.add('on');
    let n = 0;
    const step = () => {
      if (!box.isConnected || document.body.dataset.farm !== 'year' || n++ >= 12) return stop();
      go((m + 1) % 12);
    };
    step();
    timer = setInterval(step, 2400);
  };
  let down = 0;
  const at = (e) => {
    const b = $('.alb', box).getBoundingClientRect(),
      j = clamp(Math.floor(((e.clientX - b.left) / b.width) * 12), 0, 11);
    if (j !== m) {
      go(j);
      sfx.tap();
    }
  };
  const g = $('.alg', box);
  g.onpointerdown = (e) => {
    stop();
    down = 1;
    g.setPointerCapture?.(e.pointerId);
    at(e);
  };
  g.onpointermove = (e) => {
    if (down) at(e);
  };
  g.onpointerup = g.onpointercancel = () => {
    down = 0;
  };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-y]');
    if (b && e.detail === 0) {
      stop();
      go(+b.dataset.y);
    }
    if (e.target.closest('#alp')) {
      sfx.tap();
      play();
    }
  });
  box.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: 11, ArrowRight: 1 }[e.key];
    if (!k || !e.target.closest?.('[data-y]')) return;
    e.preventDefault();
    e.stopPropagation();
    stop();
    go((m + k) % 12);
    $(`[data-y="${m}"]`, box).focus();
  });
  return {
    show,
    stop,
    step: (k) => {
      stop();
      go((m + k + 12) % 12);
    },
  };
}

// ---- the notebook
export function notes(X) {
  const { d, r, farm, H } = X,
    R = farm.rich || {},
    L = d.r?.land || {},
    same = d.r?.farm?.rid === r.id,
    src = (a) =>
      (a?.at(-1) || [])
        .map((i) => d.r.src[i])
        .filter(Boolean)
        .slice(0, 2)
        .map((u) => H.src(u))
        .join(' '),
    one = (t, a) => (a ? `<p><b>${t}</b> ${esc(a[0])} ${src(a)}</p>` : ''),
    P = farm.named || [];
  return `${R.look ? `<h3>What you see here</h3><p>${esc(R.look[0])} ${src(R.look)}</p>` : ''}${P.length ? `<h3>Also growing here</h3><div class="nbs">${P.map((k) => `<figure>${th('n:' + k)}<figcaption>${esc(NB[k][0])}</figcaption></figure>`).join('')}</div>` : ''}${same ? `${L.soil_look || L.light_look || L.climate || L.terroir ? '<h3>The land and its coffee</h3>' : ''}${one('Earth', L.soil_look)}${one('Light', L.light_look)}${one('Weather', L.climate)}${one('Why it suits coffee', L.terroir)}` : ''}`;
}
