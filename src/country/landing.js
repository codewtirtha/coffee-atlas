// Coming in to land: the plane passes low over the country's own landmark before its page opens.
// Any key or tap skips it.
import { esc, hash, rng, clamp, calm } from '../engine/core.js';
import * as S from '../art/emblems.js';
import { biome, colours, weave, caps } from '../art/scenery.js';
import { INNER, SOFT, WET } from '../art/engraved-views.js';
import { HILL, TINT } from '../history/scenes.js';
import * as P from '../history/cutouts.js';
import * as Art from './paintings.js';

const INK = P.INK,
  svg = ([w, h, s], c = '', x = '') => `<svg class="${c}" viewBox="0 0 ${w} ${h}" aria-hidden="true" ${x}>${s}</svg>`;
const p = (d, f, w = 1.8, x = '') =>
    `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`,
  l = (d, w = 1.1, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const range = (iso, sv, b) => {
  // three strips of the country's real relief, west to east
  const W = 1200,
    flat = (sv.top || 100) < 130 && !INNER.has(iso),
    amp = 22 + 208 * clamp(Math.sqrt((sv.top || 100) / 4200)),
    C = HILL[b],
    snow = sv.snow,
    r = rng(hash(iso));
  return [0, 1, 2]
    .map((j) => {
      // a low island: the sea all round
      if (flat && j < 2)
        return svg(
          [
            W,
            90,
            `<path d="M0 ${j ? 12 : 3}H${W}V90H0Z" fill="${j ? '#5f9aa0' : '#83b1b0'}"/><path d="M0 ${j ? 12 : 3}H${W}" fill="none" stroke="${INK}" stroke-width="1.7" vector-effect="non-scaling-stroke"/><path d="${Array.from({ length: 26 }, (_, i) => `M${(i * 97 + 13) % 1150} ${24 + ((i * 23) % 56)}q14 -6 28 0t28 0`).join('')}" fill="none" stroke="#f4ead2" stroke-width="1.5" opacity=".7" vector-effect="non-scaling-stroke"/>`,
          ],
          `lhill sea h${j}`,
          'preserveAspectRatio="none"',
        );
      const a = sv.L?.[j]?.length ? sv.L[j] : Array(56).fill(0.15),
        base = [96, 74, 52][j],
        H = Math.round(base + amp * [1, 0.62, 0.34][j] + 20),
        n = a.length,
        m = Math.max(...a, 0.2),
        q = a.map((v, i) => [
          (i / (n - 1)) * W,
          H - base - (v / m) * amp * [1, 0.62, 0.34][j] * (0.55 + 0.45 * m) - Math.sin(i * 0.8 + j * 2) * 3,
        ]);
      let e = `M${q[0][0].toFixed(1)} ${q[0][1].toFixed(1)}`;
      for (let i = 1; i < n; i++)
        e += `Q${q[i - 1][0].toFixed(1)} ${q[i - 1][1].toFixed(1)} ${((q[i - 1][0] + q[i][0]) / 2).toFixed(1)} ${((q[i - 1][1] + q[i][1]) / 2).toFixed(1)}`;
      e += `L${W} ${q.at(-1)[1].toFixed(1)}`;
      const lines = q
          .map(([x, y], i) =>
            i % 2
              ? ''
              : `M${x.toFixed(0)} ${(y + 10).toFixed(0)}q${(5 + r() * 9).toFixed(0)} ${(12 + r() * 14).toFixed(0)} ${(2 + r() * 7).toFixed(0)} ${(24 + r() * 32).toFixed(0)}`,
          )
          .join(''),
        id = `lr${j}`;
      return svg(
        [
          W,
          H,
          `<defs><clipPath id="${id}"><path d="${e}V${H}H0Z"/></clipPath></defs><path d="${e}V${H}H0Z" fill="${C[j]}"/><g clip-path="url(#${id})">${snow && !j ? `<path d="${caps(q, 1.4, snow)}" fill="#fbf6ea" stroke="${INK}" stroke-width="1" stroke-opacity=".4"/>` : ''}<path d="${lines}" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".26" vector-effect="non-scaling-stroke"/></g><path d="${e}" fill="none" stroke="${INK}" stroke-width="1.9" vector-effect="non-scaling-stroke"/>`,
        ],
        `lhill h${j}`,
        'preserveAspectRatio="none"',
      );
    })
    .join('');
};

export let quick = false;
export const setQuick = (v) => (quick = v); // the test scripts turn the scene off
export function landing(d, sv, W, first) {
  // returns { up: drawn, done: over, end: skip }
  const iso = d.iso,
    art = S.art(iso, 'land');
  if (quick || !art) return { up: Promise.resolve(), done: Promise.resolve(), end() {}, off() {} };
  const b = biome(iso, W.c[iso].lat),
    how = S.how(iso),
    ani = S.art(iso, 'ani'),
    flo = S.art(iso, 'flo'),
    k = hash(iso),
    G = HILL[b],
    T = TINT[b],
    C = colours(iso).filter((c) => c !== '#f7efdb'),
    secs = calm ? 1.6 : first ? 3.7 : 2,
    grow = d.grows === 'yes' || d.grows === 'small';
  const shrubs = grow
    ? Array.from(
        { length: 7 },
        (_, i) =>
          `<span style="left:${(i * 15.5 - 2 + ((k >> i) % 4)).toFixed(1)}%;--s:${(0.86 + ((k >> i) % 5) * 0.06).toFixed(2)}">${svg(P.coffeeTree(1 + ((k + i) % 5)))}</span>`,
      ).join('')
    : '';
  const ptd = Art.has(d, 'landmark'),
    e = document.createElement('section');
  e.className = `landing ${WET.has(iso) ? 'swim' : how} ${first ? 'new' : 'again'} ${b}${ptd ? ' ptd' : ''}`;
  e.style.cssText = `--d:${secs}s;--t0:${T[0]};--t1:${T[1]};--g:${G[2]};--g0:${G[1]};--c:${C[0] || '#a5382b'}`;
  e.setAttribute('aria-label', `Landing in ${d.name}, over ${S.title(iso, 'land')}`);
  // with a painting of the landmark, that is the whole scene: only the plane, the flag and a little
  // mist move in front of it
  const scene = ptd
    ? `<div class="lpt">${Art.pic(d, 'landmark', '', 1)}</div><i class="mist a"></i><i class="mist b"></i>`
    : `<i class="lray"></i><div class="lsun">${svg(P.sunny())}</div>${[0, 1, 2].map((i) => `<div class="lcl c${i}">${svg(P.cloud())}</div>`).join('')}${range(iso, sv || { L: [] }, b)}
    <div class="lland ${SOFT.has(iso) ? 'soft' : ''}" style="--mt:${(S.box(iso, 'land')[1] / 3).toFixed(1)}%">${svg(art)}</div>`;
  e.innerHTML = `<div class="lpic">${scene}${how === 'fly' && ani && !ptd ? `<div class="lani"><div>${svg(ani, 'go')}</div></div>` : ''}<div class="lplane"><div><div>${svg(S.PLANE)}</div></div></div><i class="lsh"></i>
    ${ptd ? '' : `<div class="ltr a">${svg(P.treeFor(b, 1 + (k % 5)))}</div><div class="ltr b">${svg(P.treeFor(b, 1 + ((k >> 3) % 5)))}</div><div class="lgr">${svg([1200, 120, `<path d="M0 26Q300 4 640 18T1200 14V120H0Z" fill="${G[2]}"/><path d="M0 26Q300 4 640 18T1200 14" fill="none" stroke="${INK}" stroke-width="1.9" vector-effect="non-scaling-stroke"/><path d="${Array.from({ length: 46 }, (_, i) => `M${(i * 53 + 17) % 1190} ${40 + ((i * 29) % 70)}q8 -9 3 -13M${(i * 53 + 21) % 1190} ${40 + ((i * 29) % 70)}q4 -9 11 -11`).join('')}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".35" vector-effect="non-scaling-stroke"/>`], '', 'preserveAspectRatio="none"')}</div>`}
    <div class="lpole"><i></i>${S.cloth(iso)}</div>${ptd ? '' : `${shrubs ? `<div class="lrow">${shrubs}</div>` : ''}${flo ? `<div class="lflo">${svg(flo)}</div>` : ''}${WET.has(iso) ? `<div class="lpond">${svg(P.waves(700, 130, '#6fa3a6', 2), '', 'preserveAspectRatio="none"')}</div>` : ''}${ani && how !== 'fly' ? `<div class="lani"><div>${svg(ani, 'go')}</div></div>` : ''}`}${ptd ? Art.tag(iso, 'landmark') : ''}</div>
    <div class="lbor">${S.hasBorder(iso) ? `<svg viewBox="0 0 1600 30" preserveAspectRatio="xMinYMid slice" aria-hidden="true">${S.strip(iso, 1600, 30)}</svg>` : weave(iso, d, 1600, 30)}</div><div class="lcap${d.name.length > 23 ? ' long' : ''}"><h2>${esc(d.name)}</h2><p><i>${esc(S.title(iso, 'land'))}</i>${ani ? `<span>Look out for ${esc(the(S.title(iso, 'ani')))} while you are here</span>` : ''}</p><button class="btn sm lite" data-skip>Skip</button></div>`;
  document.body.append(e);
  let end;
  const done = new Promise((r) => (end = r)),
    stop = (ev) => {
      if (ev) {
        ev.preventDefault();
        ev.stopPropagation();
      }
      if (e.classList.contains('off')) return;
      clearTimeout(tm);
      removeEventListener('keydown', key, true);
      end();
    },
    key = (ev) => {
      if (!ev.metaKey && !ev.ctrlKey && ev.key !== 'Tab') stop(ev);
    },
    tm = setTimeout(stop, secs * 1000);
  e.addEventListener('click', stop);
  addEventListener('keydown', key, true);
  requestAnimationFrame(() => e.classList.add('on'));
  return {
    up: new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60)))),
    done,
    end: stop,
    off() {
      clearTimeout(tm);
      removeEventListener('keydown', key, true);
      end();
      e.classList.add('off');
      setTimeout(() => e.remove(), 600);
    },
  };
}
// "Abyssinian lion" keeps its capital, "Grey wolf" becomes "grey wolf"
const KEEP =
  /^(Abyssinian|African|American|Amur|Andean|Arabian|Asian|Asiatic|Atlas|Baird|Balkan|Barbary|Barcelos|Bengal|Bhutan|Canje|Congo|Cuban|Cyprus|Djibouti|Eurasian|European|Gallic|Grenada|Himalayan|Hispaniolan|Italian|Karabakh|Komodo|Korean|Lipizzaner|Malayan|Maldivian|Mali|Marco|Masai|Mauritius|Mazaalai|Palau|Palestine|Philippine|Pohnpei|Pyrenean|Raggiana|Royal Bengal|Sahelian|Saint|São|Sinai|Spanish|Sri|Swiss|Taiwan|Thai|Tongan|Tornjak|Venezuelan|West (?:African|Indian)|Akhal|Yigüirro)/;
export const low = (t) => (KEEP.test(t) ? t : t[0].toLowerCase() + t.slice(1)),
  the = (t) => (/^[A-ZÀ-Ý][^ ]*['’]s /.test(t) ? '' : 'the ') + low(t); // "the grey wolf", but "Baird's tapir"
