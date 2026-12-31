// Where a country without coffee farms gets its beans: a small old map with the places its story
// names.
import { esc, clamp, lerp, calm } from '../engine/core.js';
import { flag } from '../art/emblems.js';

const R = Math.PI / 180,
  Y = 1.7071,
  X = 0.7071,
  fy = (la) => Y * Math.tan((la * R) / 2),
  uy = (y) => (2 * Math.atan(y / Y)) / R,
  wrap = (v) => ((v + 540) % 360) - 180,
  W0 = 1080;
// the map is drawn on the shortest arc round the globe that holds every place
function frame(P, wide) {
  const L = P.map((p) => (p.lon + 360) % 360).sort((a, b) => a - b);
  let g = -1,
    at = 0;
  L.forEach((v, i) => {
    const d = i ? v - L[i - 1] : v + 360 - L.at(-1);
    if (d > g) {
      g = d;
      at = i;
    }
  });
  const span = L.length > 1 ? 360 - g : 0,
    c = wrap(L[at] + span / 2),
    y = P.map((p) => fy(p.lat)),
    y0 = Math.min(...y, fy(-24)),
    y1 = Math.max(...y, fy(26));
  const w = wide ? 1.62 : 1.24,
    sx = Math.max(span * 1.16 + 34, 120) * R * X,
    sy = (y1 - y0) * 1.12 + 0.34,
    s = Math.min(Math.max(sx, sy * w), 360 * R * X),
    h = s / w,
    top = clamp((y0 + y1) / 2 + h / 2, h * 0.5 - 0.2, Math.max(fy(80), h * 0.5 + 0.2)); // s: width in map units
  return { c, s, h, w, top, at: (la, lo) => [(0.5 + (wrap(lo - c) * R * X) / s) * 100, ((top - fy(la)) / h) * 100] };
}
function paint(cv, ids, F, W, tone) {
  const w = (cv.width = W0),
    h = (cv.height = Math.round(W0 / F.w)),
    x = cv.getContext('2d'),
    I = x.createImageData(w, h),
    d = I.data,
    id = new Uint8Array(w * h),
    k = F.s / w,
    col = new Int32Array(w);
  for (let q = 0; q < w; q++) {
    const lo = ((q - w / 2) * k) / X / R;
    col[q] = Math.abs(lo) > 180 ? -1 : Math.floor((((((lo + F.c + 180) % 360) + 360) % 360) / 360) * ids.w);
  }
  for (let y = 0; y < h; y++) {
    const la = uy(F.top - y * k);
    if (Math.abs(la) > 89) continue;
    const r = clamp(Math.floor(((90 - la) / 180) * ids.h), 0, ids.h - 1) * ids.w;
    for (let q = 0; q < w; q++) if (col[q] >= 0) id[y * w + q] = ids.d[r + col[q]];
  }
  const D = new Float32Array(w * h).fill(99);
  for (let i = 0; i < D.length; i++) if (id[i]) D[i] = 0; // how far the shore is, for the engraver's water lines
  for (let y = 0; y < h; y++)
    for (let q = 0; q < w; q++) {
      const i = y * w + q;
      if (q) D[i] = Math.min(D[i], D[i - 1] + 1);
      if (y) {
        D[i] = Math.min(D[i], D[i - w] + 1);
        if (q) D[i] = Math.min(D[i], D[i - w - 1] + 1.41);
        if (q < w - 1) D[i] = Math.min(D[i], D[i - w + 1] + 1.41);
      }
    }
  for (let y = h - 1; y >= 0; y--)
    for (let q = w - 1; q >= 0; q--) {
      const i = y * w + q;
      if (q < w - 1) D[i] = Math.min(D[i], D[i + 1] + 1);
      if (y < h - 1) {
        D[i] = Math.min(D[i], D[i + w] + 1);
        if (q) D[i] = Math.min(D[i], D[i + w - 1] + 1.41);
        if (q < w - 1) D[i] = Math.min(D[i], D[i + w + 1] + 1.41);
      }
    }
  const T = W.order.map(tone),
    sea = [201, 208, 184],
    ink = [74, 46, 24];
  for (let y = 0, i = 0; y < h; y++)
    for (let q = 0; q < w; q++, i++) {
      const j = i * 4,
        v = id[i];
      let c,
        m = 0;
      if (v) {
        c = T[v - 1] || RGB.land;
        const a = q < w - 1 ? id[i + 1] : v,
          b = y < h - 1 ? id[i + w] : v;
        if (a !== v || b !== v) m = !a || !b ? 0.8 : 0.34;
        else if ((q + y * 2) % 7 === 0 && c.hatch) m = 0.16;
      } else {
        const e = D[i];
        c = sea;
        m =
          e < 1.5
            ? 0.8
            : [6, 13, 21, 30].reduce(
                (s, l, n) => Math.max(s, (1 - clamp(Math.abs(e - l))) * [0.34, 0.24, 0.16, 0.09][n]),
                0,
              );
      }
      d[j] = lerp(c[0], ink[0], m);
      d[j + 1] = lerp(c[1], ink[1], m);
      d[j + 2] = lerp(c[2], ink[2], m);
      d[j + 3] = 255;
    }
  x.putImageData(I, 0, 0);
  x.strokeStyle = '#4a2e1826';
  x.lineWidth = 1;
  const line = (a, b) => {
      x.beginPath();
      x.moveTo(...a);
      x.lineTo(...b);
      x.stroke();
    },
    px = (la, lo) => {
      const [a, b] = F.at(la, lo);
      return [(a / 100) * w, (b / 100) * h];
    };
  for (let g = -60; g <= 75; g += 15) line([0, px(g, F.c)[1]], [w, px(g, F.c)[1]]);
  for (let g = -180; g < 180; g += 15) {
    const p = px(0, g)[0];
    if (p > 1 && p < w - 1) line([p, 0], [p, h]);
  }
  x.fillStyle = '#a2431b1c';
  const a = px(23.4, F.c)[1],
    b = px(-23.4, F.c)[1];
  x.fillRect(0, a, w, b - a);
  x.setLineDash([12, 9]);
  x.strokeStyle = '#8a431d99';
  x.lineWidth = 2;
  line([0, a], [w, a]);
  line([0, b], [w, b]);
  x.setLineDash([]); // the band where coffee can grow
}
const RGB = {
  land: [222, 205, 166],
  grow: [196, 160, 104],
  from: [150, 84, 38],
  via: [198, 150, 84],
  home: [122, 134, 72],
};
const N = (H, i) => H.W.c[i]?.n || i,
  chip = (H, i, c = '') =>
    `<button class="ofc ${c}" data-go="/world/${i}" data-o="${i}">${flag(i)}<span>${esc(N(H, i))}</span></button>`;

// the card in the Beans tab
export function origins(d, H) {
  if (d.regions?.length) return '';
  const [G, V] = d.r?.from || [[], []],
    any = G.length || V.length;
  return `<section class="orig" data-orig="${d.iso}"><h2>Where their beans come from</h2><div class="omap"><canvas role="img" aria-label="${any ? `Map of coffee on its way to ${esc(d.name)}` : `Map of the belt where coffee grows, and ${esc(d.name)}`}"></canvas><svg class="oarc" aria-hidden="true"></svg><div class="opin"></div></div>${G.length ? `<p class="ofh"><i class="on"></i>Grown in</p><div class="ofcs">${G.map((i) => chip(H, i)).join('')}</div>` : ''}${V.length ? `<p class="ofh"><i class="via"></i>Shipped or roasted in</p><div class="ofcs">${V.map((i) => chip(H, i, 'via')).join('')}</div>` : ''}<p class="note">${G.length ? 'Tap a country to fly there. These are the ones our sources name, not a full list.' : V.length ? 'Our sources name who sent the coffee, not where the beans grew.' : 'Coffee grows in the shaded belt. Our sources do not name the countries that sent these beans.'}</p>${any ? '' : '<button class="btn sm line" data-go="/journal/map">See who grows coffee</button>'}</section>`;
}
export function draw(root, H) {
  const E = root.querySelector('.orig');
  if (!E) return;
  const iso = E.dataset.orig,
    C = H.W.c,
    me = C[iso],
    ids = H.ids?.();
  if (!ids || !me) return;
  const [G, V] = H.from?.(iso) || [[], []],
    box = E.querySelector('.omap'),
    cw = box.clientWidth || 480,
    F = frame(
      [
        me,
        ...G.map((i) => C[i]),
        ...V.map((i) => C[i]),
        ...(G.length || V.length
          ? []
          : [
              { lat: 0, lon: me.lon - 62 },
              { lat: 0, lon: me.lon + 62 },
            ]),
      ],
      cw > 440,
    ),
    ch = cw / F.w;
  box.style.aspectRatio = F.w;
  const tone = (i) =>
    i === iso
      ? RGB.home
      : G.includes(i)
        ? RGB.from
        : V.includes(i)
          ? RGB.via
          : C[i].g === 'yes' || C[i].g === 'small'
            ? RGB.grow
            : RGB.land;
  paint(E.querySelector('canvas'), ids, F, H.W, tone);
  const P = (i) => {
      const [a, b] = F.at(C[i].lat, C[i].lon);
      return [(a / 100) * cw, (b / 100) * ch];
    },
    home = P(iso),
    S = E.querySelector('.oarc');
  S.setAttribute('viewBox', `0 0 ${cw} ${ch.toFixed(1)}`);
  const arc = (i) => {
      const [x, y] = P(i),
        [u, v] = home,
        l = Math.hypot(u - x, v - y) || 1,
        k = Math.min(l * 0.26, 70);
      return `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + u) / 2 + (((x < u ? 1 : -1) * (v - y)) / l) * k * 0.6).toFixed(1)} ${Math.max(12, (y + v) / 2 - k).toFixed(1)} ${u.toFixed(1)} ${v.toFixed(1)}`;
    },
    bean =
      '<g transform="rotate(60)"><ellipse rx="4.6" ry="6.6" fill="#5b2f16" stroke="#f7ead0" stroke-width="1.3"/><path d="M.4-6C-2.6-2 2.6 2-.4 6" fill="none" stroke="#f7ead0" stroke-width="1"/></g>';
  S.innerHTML = [...G.map((i) => [i, 0]), ...V.map((i) => [i, 1])]
    .map(([i, via], n) => {
      const p = arc(i),
        t = (4.6 + n * 0.55).toFixed(2);
      return `<g data-o="${i}" class="${via ? 'via' : ''}"><path class="bk" d="${p}"/><path class="ln" pathLength="100" style="--n:${n}" d="${p}"/>${calm || via ? '' : `<g class="go">${bean}<animateMotion dur="${t}s" begin="${(1 + n * 0.5).toFixed(1)}s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" keyTimes="0;.8;1" calcMode="linear" path="${p}"/></g>`}</g>`;
    })
    .join('');
  // names: tried right, left, above and below each place, and left out where they would touch
  const m = document.createElement('canvas').getContext('2d');
  m.font = '600 14px ' + getComputedStyle(E).fontFamily;
  const used = [],
    hit = (b) =>
      b[0] < 4 ||
      b[1] < 4 ||
      b[2] > cw - 4 ||
      b[3] > ch - 4 ||
      used.some((u) => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1]),
    dots = [iso, ...G, ...V].filter((v, i, a) => a.indexOf(v) === i);
  for (const i of dots) {
    const [x, y] = P(i);
    used.push([x - 8, y - 8, x + 8, y + 8]);
  }
  const tag = (i) => {
    const [x, y] = P(i),
      w = m.measureText(H.name(i)).width + 14,
      h = 22;
    for (const [a, b] of [
      [12, -h / 2],
      [-w - 12, -h / 2],
      [-w / 2, -h - 11],
      [-w / 2, 11],
      [9, -h - 7],
      [-w - 9, -h - 7],
      [9, 7],
      [-w - 9, 7],
      ...(i === iso
        ? [
            [cw - 5 - x - w, 11],
            [cw - 5 - x - w, -h - 11],
            [5 - x, 11],
            [5 - x, -h - 11],
            [cw - 5 - x - w, 26],
            [-w / 2, 26],
            [-w - 9, 24],
            [9, 24],
            [-w / 2, -h - 26],
          ]
        : []),
    ]) {
      const B = [x + a, y + b, x + a + w, y + b + h];
      if (!hit(B)) {
        used.push(B);
        return `<span class="otg${i === iso ? ' home' : ''}" style="left:${B[0].toFixed(1)}px;top:${B[1].toFixed(1)}px;width:${w.toFixed(1)}px">${esc(H.name(i))}</span>`;
      }
    }
    return '';
  };
  E.querySelector('.opin').innerHTML =
    dots
      .map((i) => {
        const [x, y] = P(i),
          k = i === iso ? 'home' : G.includes(i) ? '' : 'via';
        return `${k === 'home' ? `<span class="omk home" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px"></span>` : `<button class="omk ${k}" data-go="/world/${i}" data-o="${i}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" aria-label="Fly to ${esc(N(H, i))}" tabindex="-1"></button>`}`;
      })
      .join('') +
    dots.map(tag).join('') +
    (() => {
      const y = F.at(0, 0)[1];
      return y > 6 && y < 94 && !(G.length || V.length)
        ? `<span class="obl" style="top:${y.toFixed(1)}%">The coffee belt</span>`
        : '';
    })();
  const lit = (o) => E.querySelectorAll('[data-o]').forEach((e) => e.classList.toggle('lit', !!o && e.dataset.o === o));
  E.onpointerover = (e) => lit(e.target.closest('[data-o]')?.dataset.o);
  E.onpointerleave = () => lit();
  E.onfocusin = (e) => lit(e.target.closest('[data-o]')?.dataset.o);
  E.classList.add('on');
}
