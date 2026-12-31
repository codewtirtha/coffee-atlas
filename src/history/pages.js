// The researched pages of the history book. data/ages tells for every page where it happened, who
// was there, what they did and held, which things lay about, how the light fell and what the
// weather was. This file sets that as a scene; the kind of event gives it its movement.
import { THREE, clamp, lerp, ease, smooth, calm, hash } from '../engine/core.js';
import * as P from './cutouts.js';
import * as Signs from '../art/emblems.js';
import { people, mix } from './people.js';
import * as Rooms from './rooms.js';
import { ON, BIG, still, lay } from './props.js';
import { MODELS } from '../art/models.js';
import { SKIES, HILL, TINT, rails, aeroplane, boiler } from './scenes.js';

const N = (n, f) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i)),
  place = (c) => {
    const L = (c.p?.nm || c.at || c.d.name)
        .split(/[,(:]/)
        .map((s) => s.trim())
        .filter(Boolean),
      a =
        L.find(
          (s) => s.length < 15 && !/\b(?:estate|farm|quay|station|office|street|road|house|shop|hall|port)\b/i.test(s),
        ) ||
        L[L.length - 1] ||
        c.d.name;
    return a.length < 17 ? a : a.slice(0, 16).replace(/\s\S*$/, '');
  };
// these keep their own stage, in the right clothes and houses
const KEEP = new Set(['legend', 'storm', 'rail', 'today']);
export const plays = (k, p, c) =>
  p &&
  !KEEP.has(k) &&
  !(k === 'free' && c.y < 1900 && c.has(/slave|slavery|revolt|rebell|uprising|forced/)) &&
  !(k === 'blight' && !p.in);

// ---------------------------------------------------------------- who does what: angles of the arm and of the body, over time
const pulse = (t, T, a, b) => {
  const k = (t % T) / T;
  return smooth(0, a, k) * (1 - smooth(b, 1, k));
};
export const GEST = {
  point: (t) => [0.22 + 0.09 * Math.sin(t * 1.3), 0.012 * Math.sin(t * 1.1)],
  wave: (t) => [1.0 + 0.28 * Math.sin(t * 5), 0.02 * Math.sin(t * 2.5)],
  serve: (t) => {
    const k = pulse(t, 5, 0.3, 0.62);
    return [-0.1 + 0.26 * k, -0.09 * k];
  },
  lift: (t) => {
    const k = pulse(t, 3.6, 0.35, 0.7);
    return [-0.62 + 0.95 * k, -0.1 + 0.1 * k, 0.05 * k];
  },
  pour: (t) => {
    const k = pulse(t, 4.6, 0.25, 0.75);
    return [0.05 + 0.3 * k + 0.02 * Math.sin(t * 6) * k, -0.04 * k];
  },
  plant: (t) => {
    const k = pulse(t, 4.4, 0.3, 0.68);
    return [-0.35 - 0.55 * k, -0.3 * k, -0.02 * k];
  },
  write: (t) => [-0.4 + 0.045 * Math.sin(t * 9) + 0.05 * Math.sin(t * 1.1), -0.05],
  drink: (t) => {
    const k = pulse(t, 5.4, 0.22, 0.6);
    return [-0.06 + 0.92 * k, 0.05 * k];
  },
  read: (t) => [-0.05 + 0.03 * Math.sin(t * 0.8), -0.03 + 0.01 * Math.sin(t * 0.8)],
  hoe: (t) => {
    const k = (t % 1.9) / 1.9,
      q = k < 0.55 ? smooth(0, 0.55, k) : 1 - smooth(0.55, 0.72, k);
    return [-0.42 + 1.3 * q, 0.05 * q - 0.2 * (1 - q)];
  },
  pick: (t) => [0.72 + 0.13 * Math.sin(t * 4.2) * pulse(t, 3.4, 0.1, 0.7), 0.03],
  crank: (t) => [-0.16 + 0.4 * Math.sin(t * 3.6), -0.04 + 0.03 * Math.sin(t * 3.6), 0, 0.05 * Math.cos(t * 3.6)],
  rake: (t) => [-0.52 + 0.12 * Math.sin(t * 1.9), -0.12 + 0.08 * Math.sin(t * 1.9), 0, 0.1 * Math.sin(t * 1.9)],
  weigh: (t) => [0.1 + 0.09 * Math.sin(t * 1.2), -0.02],
  stamp: (t) => {
    const k = (t % 2.6) / 2.6,
      q = smooth(0, 0.4, k) * (1 - smooth(0.44, 0.5, k));
    return [-0.42 + 0.95 * q, -0.04 - 0.05 * (1 - q)];
  },
  shake: (t) => [0.34 + (calm ? 0 : 0.16 * Math.sin(t * 13)), 0.02 * Math.sin(t * 6.5)],
  clap: (t) => [0.08 + 0.13 * Math.abs(Math.sin(t * 6)), 0.01 * Math.sin(t * 3)],
  walk: (t) => [-0.05 + 0.1 * Math.sin(t * 5), 0],
  hold: (t) => [-0.02 + 0.04 * Math.sin(t * 1.2), 0.015 * Math.sin(t * 0.9)],
};

// ---------------------------------------------------------------- free places: how much of each row is taken
class Rows {
  constructor(w) {
    this.w = w;
    this.r = { back: [], mid: [], cast: [], front: [] };
  }
  take(k, x, h) {
    this.r[k].push([x - h, x + h]);
    return x;
  }
  over(k, x, h) {
    return this.r[k].reduce((a, [p, q]) => a + Math.max(0, Math.min(q, x + h) - Math.max(p, x - h)), 0);
  }
  room(ks, h, prefs, max = 0.35) {
    let best;
    const lim = Math.max(0, this.w - h - 0.12);
    for (const f of prefs) {
      const x = clamp(f * this.w, -lim, lim),
        o = ks.reduce((a, [k, m]) => a + m * this.over(k, x, h), 0);
      if (!best || o < best[1] - 0.01) best = [x, o];
      if (o < 0.02) break;
    }
    return best && best[1] <= max * h * 2 ? best[0] : null;
  }
}

// ================= the place =================
const SKY = { late: 'late', grey: 'grey' };
function outdoors(c, p, K) {
  const w = c.w,
    y = c.y,
    k = p.out || 'street',
    X = K.X,
    b = K.big,
    r = c.r;
  K.wet = k === 'quay' || k === 'beach';
  c.back(SKY[p.sky] || p.sky || 'day');
  const wet = k === 'quay' || k === 'beach',
    farm = k === 'farm' || k === 'nursery',
    town = /street|square|market/.test(k);
  c.hills({ low: wet ? 0.8 : 1, to: farm || wet ? 2 : 3, k: town ? 0.8 : 1 });
  // the building of this page, then its neighbours
  const B = p.b,
    shop = /cafe|works|ban|machine/.test(c.k),
    far = farm || k === 'road' || k === 'forest' || k === 'rail',
    low = far && c.look?.h?.n > 2,
    sp =
      B ||
      (town || !far ? (shop ? c.look?.s || c.look?.h : c.look?.h || c.look?.s) : null) ||
      (far
        ? low
          ? { ...c.look.h, n: 1, p: 'rect', r: c.look.h.r === 'flat' ? 'flat' : 'gable', z: 'm' }
          : c.look?.h
        : null); // no blocks of flats among the fields
  const main = (x, z, s) => {
    if (k === 'camp' && (!B || B.p !== 'tent')) return;
    if (sp) {
      const q = c.home(sp, x, z, s, { sign: K.sign, tag: 'place' });
      K.rows.take('back', x, q.userData.half);
      K.main = q;
      if (low && sp !== B) q.userData.alt = 1;
      return q;
    }
    if (!far && k !== 'beach') {
      const q = c.house(x, z, s, { sign: K.sign });
      K.rows.take('back', x, 1.3 * s);
      K.main = q;
      return q;
    }
  };
  const near = (xs, z, s) => {
    for (const [i, f] of xs.entries())
      if (K.rows.over('back', f * w, 0.95) < 0.5) {
        c.house(f * w + (r() - 0.5) * 0.2, z + (i % 2) * 0.14, s * (0.9 + r() * 0.22), { c: i % 2 });
        K.rows.take('back', f * w, 0.8);
      }
  };
  if (town) {
    c.floor = y < 1800 ? '#b9a27c' : '#b5a688';
    c.pave = k === 'market' || y < 1700 ? ['earth', '#b99a6c'] : y < 1935 ? ['cobble', '#a99a80'] : ['road', '#9d9a90'];
    main(k === 'square' ? 0 : -0.3 * w * X * (b ? 1 : 0.55), k === 'square' ? -1.15 : -0.85, b ? 1.0 : 0.92);
    near(b ? [0.8 * X, 0.46 * X, -0.84 * X, 0.12 * X, -0.6 * X] : [0.74 * X, -0.86 * X], -1.72, 0.72);
    if (!b || k === 'square') c.stand(0.5);
    if (k !== 'market' && y > 1750)
      for (const x of b ? [-0.6, 0.6] : [0.62 * X]) {
        c.put(P.lampPost(), { x: x * w, z: 0.15, s: 0.82 });
        K.rows.take('mid', x * w, 0.2);
      }
    if (k === 'market') {
      const st = c.put(P.stall(c.A[0], '#f3e3bf'), { x: 0.5 * w * X, z: -0.25, s: b ? 0.92 : 0.72 });
      K.rows.take('mid', 0.5 * w * X, b ? 1.9 : 1.4);
      if (b) {
        const s2 = c.put(P.stall(c.A[1], '#f3e3bf'), { x: -0.78 * w * X, z: -0.5, s: 0.74 });
      }
    }
    if (k === 'street' && p.sky !== 'night' && !/war|ban/.test(c.k))
      c.haul(p.l_l || c.look?.l, -w * 0.6, 0.32, 0.84, { drive: 1 });
    else if (c.haul && k === 'market' && b) {
      const q = c.haul(p.l_l || c.look?.l, -0.4 * w * X, 0.1, 0.8, { still: 1, flip: X > 0 });
      if (q) K.rows.take('mid', -0.4 * w * X, 1.3);
    }
  } else if (farm) {
    const drop = K.drop,
      grows = !/^(no|trial)$/.test(c.d.grows || '') || /coffee|cafe|plant/.test(c.t);
    const bare =
      K.no('rows') ||
      c.k === 'arrive' ||
      c.has(/first (?:coffee )?(?:tree|plant|seed|cutting)|single tree|one tree|garden/);
    if (bare) {
      c.put(beds(Math.round(w * 200), c.b), { z: -1.5, s: 1, hop: false });
      c.stand(0.8);
    } else if (grows)
      c.put(
        P.rows(Math.round(w * 204), k === 'nursery' ? 190 : 250, {
          seed: c.y,
          k: c.n % 3,
          soil: { dry: '#c99a63', trop: '#a8653f', sav: '#b36c42' }[c.b] || '#b08a5c',
          bare: drop ? 'dead' : '',
          n: 3,
        }),
        { z: -1.75, s: 1, hop: false },
      );
    c.stand(1.1);
    main(0.6 * w * X, -1.05, b ? 0.84 : 0.7);
    K.fx = X;
    if (c.k !== 'grow')
      [
        [-0.8, 0.1],
        [-0.58, 0.5],
      ]
        .slice(0, b ? 2 : 1)
        .forEach(([x, z], i) => c.shoot(x * w * X, z, 0.94, 0.2 + i * 0.4, i + 2));
    if (p.l_l && !/^(porter|bike|none|train)$/.test(p.l_l.k)) {
      const q = c.haul(p.l_l, 0.52 * w * X, 0.35, 0.78, { still: 1, flip: X > 0 });
      if (q) K.rows.take('mid', 0.52 * w * X, 1.3);
    }
  } else if (wet) {
    // we stand on the quay or on the sand and look over the water
    const L = k === 'quay',
      E = L ? 0.62 : 0.3;
    c.sea({ to: 2 });
    {
      const q = c.put(P.waves(Math.round(w * 200 + 160), 84, c.b === 'nor' ? '#50788b' : '#3f7f8e', 5), {
        z: E - 0.28,
        s: 0.74,
        hop: false,
        at: 1,
      });
      c.tick((t) => {
        q.position.x = Math.sin(t * 0.5 + 2) * 0.4;
        q.position.y = -0.1 + Math.sin(t * 1.1) * 0.06;
      });
    }
    if (L) near(b ? [0.88 * X, 0.52 * X, -0.9 * X] : [0.8 * X], -2.05, 0.42);
    K.rows.r.back.length = 0;
    const v = c.vessel(p.l_b || (y < 1500 && c.has(/arab|yemen|mocha|indian ocean/) ? { k: 'dhow' } : c.look?.b), {
      x: -0.22 * w * X,
      z: E - 0.55,
      flip: X < 0,
    });
    K.rows.take('mid', -0.22 * w * X, 0.1);
    c.pave = L
      ? [y < 1880 || c.r() < 0.5 ? 'stone' : 'plank', y < 1880 ? '#cdb88f' : '#bda784']
      : ['earth', c.b === 'nor' ? '#a9a58c' : '#e8d2a0'];
    c.pave.z = [E, 3.95];
    c.pave.open = 1;
    if (L) c.put(kerb(Math.round(w * 200 - 40)), { z: E, s: 1, hop: false, at: 2 });
    if (B) {
      const q = c.home(B, 0.68 * w * X, 0.74, b ? 0.8 : 0.6, { sign: K.sign, tag: 'place' });
      K.main = q;
      K.rows.take('mid', 0.68 * w * X, q.userData.half);
    }
    if (!L || (c.b === 'trop' && r() < 0.6))
      for (const [i, f] of (B ? [-0.9] : [0.9, 0.68, -0.92]).entries()) {
        const q = c.put(P.treeFor(c.b === 'nor' ? 'nor' : c.b === 'temp' ? 'temp' : 'dry', 2 + i), {
          x: f * w * X,
          z: 0.72,
          s: b ? 0.92 : 0.74,
        });
        K.rows.take('mid', f * w * X, 0.5);
        c.tick((t) => {
          q.userData.h.rotation.z = Math.sin(t * 0.8 + i) * 0.02 * (c.wind || 1);
        });
      }
    if (L && y >= 1870 && b) {
      const q = c.put(P.crane(c.A[2]), { x: 0.2 * w * X, z: 0.8, s: 0.74, flip: X < 0 }),
        l = c.part(q, P.load(), { x: -1.2, y: 2.62, z: 0.06, ax: 60, ay: 0 });
      K.rows.take('mid', 0.2 * w * X, 0.7);
      K.skip.add('crane');
      c.tick((t) => {
        const e = (Math.sin(t * 0.5) + 1) / 2;
        l.position.y = 2.62 - e * 0.3;
        l.rotation.z = Math.sin(t * 1.6) * 0.06;
        l.scale.y = 0.8 + e * 0.28;
      });
    }
    c.birds(4, 4.5);
  } else if (k === 'road') {
    c.stand(1);
    c.pave = y < 1930 ? ['earth', '#b08a58'] : ['road', '#9d9a90'];
    if (b) near([0.84 * X], -1.9, 0.5);
    main(-0.62 * w * X, -1.5, b ? 0.72 : 0.6);
    const sp2 = p.l_l || c.look?.l;
    if (sp2) {
      c.haul(sp2, -w * 0.4, 0.25, 0.92, { drive: 1 });
      if (b && !/train|artic|truck|van/.test(sp2.k)) {
        c.haul(sp2, w * 0.35, 0.22, 0.92, { drive: 1 });
        c.haul(sp2, w * 1.1, 0.28, 0.92, { drive: 1 });
      }
    } else c.cart(c.b === 'dry' || c.b === 'step' ? 'camel' : 'mule', 0, 0.25, 0.9, { drive: 0.6 });
  } else if (k === 'rail') {
    c.stand(1);
    main(0.55 * w * X, -1.35, b ? 0.86 : 0.7);
    rails(c, -0.1);
    train(c, -0.2, 0.92);
  } else if (k === 'camp') {
    c.stand(0.5);
    if (B) main(-0.42 * w * X, -0.9, 0.95);
    for (const [x, z, s] of b
      ? [
          [0.44, -0.6, 1.2],
          [0.8, -1.3, 0.95],
          [-0.8, -1.4, 0.9],
        ]
      : [[0.42, -0.7, 1.05]])
      c.put(P.tent(c.A[x > 0.5 ? 1 : 0]), { x: x * w * X, z, s });
    K.rows.take('mid', 0.44 * w * X, 1.3);
  } else {
    c.stand(2.2);
    main(0.58 * w * X, -1.4, b ? 0.7 : 0.58);
    [
      [-0.72, -0.2],
      [-0.4, -0.6],
      [0.3, -0.5],
      [0.8, 0.2],
      [-0.86, 0.7],
    ]
      .slice(0, b ? 5 : 3)
      .forEach(([x, z], i) => c.shoot(x * w * X, z, 1.02 - i * 0.04, 0.15 + i * 0.22, i + 3));
  }
  if (!wet && p.sky !== 'night' && p.sky !== 'storm') c.birds(town ? 3 : 4, town ? 5 : 4.7);
}
const beds = (W, b) => {
  const n = Math.max(3, Math.round(W / 260)),
    s = W / n,
    col = { dry: '#b98a56', trop: '#9a5f3c', nor: '#8a7a5c' }[b] || '#a5784c',
    I = P.INK;
  return [
    W,
    96,
    N(
      n,
      (i) =>
        `<path d="M${(i * s + 8).toFixed(0)} 94Q${(i * s + 14).toFixed(0)} 70 ${(i * s + 40).toFixed(0)} 68H${((i + 1) * s - 40).toFixed(0)}Q${((i + 1) * s - 14).toFixed(0)} 70 ${((i + 1) * s - 8).toFixed(0)} 94Z" fill="${col}" stroke="${I}" stroke-width="2.2"/>` +
        N(Math.floor((s - 70) / 40), (j) => {
          const x = i * s + 52 + j * 40,
            h = 22 + ((i * 3 + j * 7) % 4) * 6;
          return `<path d="M${x} 70V${70 - h}M${x} ${70 - h * 0.4}q-12 -8 -16 2q8 8 16 -2M${x} ${70 - h * 0.5}q12 -8 16 2q-8 8 -16 -2M${x} ${70 - h}q-7 -10 0 -16q7 6 0 16" fill="${i % 2 ? '#7f9a52' : '#5f8a4c'}" stroke="${I}" stroke-width="1.5"/>`;
        }).join(''),
    ).join(''),
  ];
};
const fence = () => [
  230,
  62,
  N(
    5,
    (i) => `<path d="M${14 + i * 48} 60V14l5 -8 5 8V60Z" fill="#b98b52" stroke="${P.INK}" stroke-width="1.8"/>`,
  ).join('') +
    `<path d="M4 26H226M4 46H226" stroke="${P.INK}" stroke-width="7" stroke-linecap="round"/><path d="M4 26H226M4 46H226" stroke="#a87a4c" stroke-width="4" stroke-linecap="round"/>`,
];
const kerb = (W) => [
  W,
  60,
  `<path d="M0 36H${W}V58H0Z" fill="#d6c096" stroke="${P.INK}" stroke-width="2.2"/><path d="${N(Math.floor(W / 74), (i) => `M${40 + i * 74} 36V58`).join('')}" stroke="${P.INK}" stroke-width="1.4" opacity=".5"/>` +
    N(
      Math.floor(W / 230),
      (i) =>
        `<path d="M${88 + i * 230} 38q-5 -22 -10 -28h36q-5 6 -10 28z" fill="#4a4440" stroke="${P.INK}" stroke-width="2"/><path d="M${112 + i * 230} 28q60 26 130 4" fill="none" stroke="#c9b08a" stroke-width="3.6"/>`,
    ).join(''),
];
function train(c, z, s) {
  const sp = c.p?.l_l?.k === 'train' ? c.p.l_l : c.look?.l?.k === 'train' ? c.look.l : {},
    e = c.engine(sp);
  if (e) {
    c.engineAt(e, 1, z, s);
    for (const x of [-2.9, -5.3, -7.7].slice(0, c.w > 5 ? 3 : 2))
      c.cart('wagon', x, z - 0.01, s, { drive: 1.5, at: z });
  } else {
    c.cart('loco', 1, z, s, { drive: 1.5, at: z });
    for (const x of [-2.55, -5.05].slice(0, c.w > 5 ? 2 : 1)) c.cart('wagon', x, z - 0.01, s, { drive: 1.5, at: z });
  }
}

function indoors(c, p, K) {
  // a doll's house: the back wall with its windows, two sides folded forward, a floor of its own
  const w = c.w,
    y = c.y,
    sky = SKY[p.sky] || p.sky || 'day';
  c.sky = sky;
  c.inside = p.in;
  const S = SKIES[sky],
    [a, b] = sky === 'day' ? TINT[c.b] : S,
    lit = S[5],
    W = Math.round(w * 200 - 34),
    iso = c.d.iso,
    sub = /Western Asia|Northern Africa/.test(c.d.sub || '')
      ? 'med'
      : /Eastern Asia/.test(c.d.sub || '') && !/South/.test(c.d.sub)
        ? 'east'
        : c.d.region === 'Europe'
          ? 'west'
          : '';
  const D = sky === 'night' ? 0.55 : sky === 'storm' ? 0.7 : sky === 'dusk' ? 0.82 : 1,
    dim = (q) => '#' + new THREE.Color(q).multiplyScalar(D).getHexString(),
    wx = p.wx || [];
  const o = {
    kind: p.in,
    W,
    y,
    A: c.A,
    b: p.b,
    sub,
    sky: [a, b, lit],
    hills: HILL[c.b].map(dim),
    zone: c.b,
    view: c.has(/harbou?r|\bport\b|ship|sea\b/)
      ? 'sea'
      : p.b?.n > 3 || (/cafe|office|hall/.test(p.in) && y > 1850)
        ? 'town'
        : 'hills',
    wet: wx.includes('rain') || wx.includes('snow'),
    seed: 20 + (hash(iso + y + c.n) % 900),
    words: K.R2 ? K.sign || '' : p.in === 'cafe' ? p.sg || c.word : p.in === 'press' ? p.wd : '',
    strip: Signs.hasBorder(iso) ? (sw, sh, sy) => Signs.strip(iso, sw, sh, { y: sy }) : null,
  };
  const art = Rooms.wall(o),
    Z = -2.3;
  const q = c.put(art.slice(0, 3), { z: Z, s: 1, hop: true, at: -6 });
  q.userData.tag = 'place';
  const info = art[4],
    sd = 300;
  for (const s of [-1, 1]) {
    const m = c.put(Rooms.side(sd, info, { door: s === (K.X > 0 ? -1 : 1), seed: o.seed, dc: p.b?.d }), {
      x: s * (w - 0.14),
      z: Z + sd / 200,
      s: 1,
      hop: false,
      hang: 1,
      at: -5,
    });
    m.rotation.y = (-s * Math.PI) / 2;
  }
  c.pave = {
    cafe:
      y < 1700
        ? ['earth', '#b08d5e']
        : y < 1880
          ? ['plank', '#a87a4c']
          : ['tile', '#cdb890', mix(c.A[1], '#f3e3bf', 0.45)],
    office: ['plank', '#a3764a'],
    hall: ['plank', '#b08552'],
    lab: ['tile', '#d9d3bf', '#bcc8bf'],
    works: ['stone', '#b3a790'],
    press: ['plank', '#94693f'],
    store: info.rough || y < 1900 ? ['earth', '#ab8757'] : ['stone', '#b5a992'],
    home: info.rough ? ['earth', '#ad8859'] : ['plank', '#a87a4c'],
    palace: ['tile', '#e0c89a', '#b98f6a'],
    chapel: ['stone', '#c9b893'],
  }[p.in];
  c.pave.z = [Z, 3.95];
  c.floor = c.pave[1];
  if (/palace|home|office|hall/.test(p.in) && y > 1500 && p.in !== 'office') c.rug = [c.A[0], c.A[1], c.A[2]];
  if (lit)
    for (const [x, ly] of art[3]) {
      const g = c.put(Rooms.glow([x, ly]), {
        x: (x - W / 2) / 100,
        y: (Rooms.H - ly) / 100 - 2.1,
        z: Z + 0.12,
        s: 1,
        bare: 1,
        glow: 1,
        hang: 1,
        at: 2,
      });
      c.tick((t, dt, u) => {
        g.userData.m.material.opacity = lit * clamp(u - 1) * (0.84 + 0.06 * Math.sin(t * 6.3 + x));
      });
    }
}

// ================= what happens =================
const roast = (c, K, x, z, s) => {
  const q = c.put(P.roaster(c.A[0]), { x, z, s }),
    d = c.part(q, P.drum(), { x: -0.11, y: 1.26, z: 0.05 });
  q.userData.tag = 'things';
  c.tick((t) => {
    d.rotation.z = -t * 1.7;
    q.position.y = calm ? 0 : Math.abs(Math.sin(t * 11)) * 0.008;
  });
  c.steam(q.userData.h, 1, 2.4, 0.1, { h: 1.6, size: 0.8 });
  K.rows.take('mid', x, 1.25 * s);
  return q;
};
const table = (c, K, x, z, s = 0.78) => {
  const q = c.put(P.table(c.A[1], c.y), { x, z, s });
  c.steam(q.userData.h, -0.38, 1.0, 0.1);
  c.steam(q.userData.h, 0.36, 1.0, 0.1);
  K.rows.take('mid', x, 0.8 * s);
  return q;
};
const bunting = (c, y, z, A) => {
  const b = c.put(P.bunting(Math.round(c.w * 192), A), { y, z, s: 1, hang: 1, at: -1 });
  c.tick((t) => {
    b.userData.h.rotation.x = Math.sin(t * 1.2 + y) * 0.12;
  });
  return b;
};
const MOTIF = {
  arrive(c, p, K) {
    const w = c.w,
      X = K.X,
      seed = c.has(/seed|plant|sapling|cutting|cultivar|arabica|robusta|introduc|grow/),
      from = c.from || 'COFFEE';
    if (!K.R) {
      const x = K.rows.take('front', -0.78 * w * X, 0.85);
      c.sign(x, 2.5, from === 'COFFEE' ? 'COFFEE' : from, place(c), 0.92);
    } else {
      const m = BIG.map(c.A[0], c.y),
        x = K.rows.take('mid', -0.62 * w * X, 0.9);
      c.put(m, { x, z: -0.8, s: 1.0 });
    }
    if (seed) {
      const q = c.put(c.y < 1900 ? P.glassCase() : BIG.seedling(), {
        x: K.rows.take('front', 0.02 * w * X, 0.75),
        z: 2.7,
        s: c.y < 1900 ? 0.92 : 0.8,
      });
      q.userData.tag = 'things';
      c.tick((t) => {
        q.userData.h.rotation.z = Math.sin(t * 1.2) * 0.02;
      });
      K.skip.add('seedling');
      return [[0.3 * w * X, 1.35]];
    }
  },
  grow(c, p, K) {
    const w = c.w,
      X = K.X,
      v = c.n % 3;
    if (K.R) {
      const b = c.put(BIG.branch(), {
        x: K.rows.take('mid', -0.42 * w * X, 1),
        y: 0.2,
        z: -0.4,
        s: 1.7,
        hang: 1,
        at: 1,
      });
      c.tick((t) => {
        b.userData.h.rotation.z = Math.sin(t * 0.8) * 0.035;
      });
      K.skip.add('branch');
      return;
    }
    if (K.no('rows') || c.has(/first (?:coffee )?(?:tree|plant|seed|cutting)|single tree|one tree/)) {
      const x = K.rows.take('mid', -0.22 * w * X, 1),
        q = c.put(P.sapling(), { x, z: 0.5, s: 1.35 });
      c.put(fence(), { x, z: 0.78, s: 1 });
      q.userData.tag = 'things';
      c.tick((t, dt, u) => {
        const k = calm ? 1 : ease.out(clamp((u - 1.1) / 2));
        q.userData.m.scale.set(0.6 + 0.4 * k, 0.45 + 0.55 * k, 1);
        q.userData.m.position.y = 0.6 * q.userData.m.scale.y;
        q.userData.h.rotation.z = Math.sin(t * 1.3) * 0.03;
      });
      ['seedling', 'shrub', 'branch'].forEach((s) => K.skip.add(s));
      c.butter = 1;
      return [
        [x - 1.25, 1.05, 1],
        [x + 1.35, 1.05, -1],
      ];
    }
    if (v === 1) {
      const b = c.put(P.branch(K.drop), {
        x: K.rows.take('mid', -0.38 * w * X, 1.5),
        y: 0.9,
        z: 0.3,
        s: K.big ? 1.0 : 0.86,
        hang: 1,
        at: 1,
      });
      b.userData.tag = 'things';
      K.skip.add('branch');
      c.tick((t) => {
        b.userData.h.rotation.z = Math.sin(t * 0.8) * 0.035;
      });
      [
        [-0.84, 0.8],
        [0.12, 0.1],
      ].forEach(([x, z], i) => c.shoot(x * w * X, z, 0.98, 0.3 + i * 0.4, i + 5));
    } else if (v === 0)
      [
        [-0.82, 0.2],
        [-0.56, 0.7],
        [-0.28, 0.1],
        [0.06, 0.6],
      ]
        .slice(0, K.big ? 4 : 3)
        .forEach(([x, z], i) => {
          c.shoot(x * w * X, z, 0.94 + (i % 2) * 0.12, 0.2 + i * 0.45, i + 1);
        });
    else {
      N(K.big ? 7 : 5, (i) => {
        const x = lerp(-0.86, 0.28, i / (K.big ? 6 : 4)) * w * X,
          q = c.put(P.sapling(), { x, z: 0.3 + (i % 2) * 0.6, s: 0.84 });
        c.tick((t, dt, u) => {
          const k = calm ? 1 : ease.out(clamp((u - 0.9 - i * 0.22) / 1.6));
          q.userData.m.scale.set(0.6 + 0.4 * k, 0.45 + 0.55 * k, 1);
          q.userData.m.position.y = 0.6 * q.userData.m.scale.y;
          q.userData.h.rotation.z = Math.sin(t * 1.4 + i) * 0.03;
        });
      });
      K.skip.add('seedling');
    }
    c.butter = 1;
    if (K.drop)
      c.fall(
        N(4, (i) => P.leafBit(i)),
        12,
        { v: 0.1 },
      );
  },
  cafe(c, p, K) {
    const w = c.w,
      X = K.X,
      b = K.big,
      none = c.has(/no cafe|not observed|no café/);
    if (K.R) {
      const y = c.y,
        pot = K.pick(
          ['espresso', 'dallah', 'samovar', 'cezve', 'jebena', 'sock', 'siphon', 'moka', 'filter', 'kettle', 'pot'],
          (y < 1948
            ? /cezve|jebena|dallah|sock|samovar|siphon|kettle|filter|pot/
            : /cezve|jebena|dallah|sock|samovar|siphon/
          ).test(c.look?.t?.[0])
            ? c.look.t[0]
            : y >= 1948
              ? 'espresso'
              : 'pot',
        ),
        it = [
          pot,
          K.pick(['grinder2', 'handmill', 'tins'], y >= 1950 ? 'grinder2' : y >= 1700 ? 'handmill' : 'sugar'),
          'cups',
          K.pick(['cake', 'bottle', 'sugar'], 'sugar'),
        ],
        a = still(b ? it : it.slice(0, 3), { y, A: c.A[0], kind: 'counter' });
      it.forEach((k) => K.skip.add(k));
      K.skip.add('tray');
      const q = c.put(a, { x: K.rows.take('mid', 0.3 * w * X, (a[0] / 200) * 1.12), z: -0.85, s: 1.12 });
      q.userData.tag = 'things';
      c.steam(q.userData.h, -a[0] / 200 + 0.8, 1.9, 0.1);
      K.host = [0.3 * w * X, -0.35];
    }
    const seats = b
      ? [
          [-0.46 * X, 1.0],
          [0.6 * X, 1.35],
        ]
      : [[-0.44 * X, 1.15]];
    for (const [f, z] of seats) table(c, K, f * w, z, b ? 0.84 : 0.76);
    K.seats = seats.map(([f, z]) => [f * w, z]);
    if (!none && !K.quiet) K.waiter = 1;
    const x0 = seats[0][0] * w;
    return [
      [x0 - 1.0, seats[0][1] - 0.2, 1],
      [x0 + 1.0, seats[0][1] - 0.2, -1],
      ...(b ? [[seats[1][0] * w + 1.0 * X, seats[1][1] - 0.2, -X]] : []),
    ];
  },
  trade(c, p, K) {
    const w = c.w,
      X = K.X,
      b = K.big,
      fall = K.fall,
      L = N(b ? 4 : 3, (i) => (fall ? 5 - i * 0.5 : 1.4 + i * 1.1)),
      x0 = (K.wet ? 0.3 : 0.3) * w * X,
      st = (b ? 0.84 : 0.6) * X,
      z = K.R ? 0.4 : K.wet ? 1.5 : 1.1,
      s = b ? 0.84 : 0.66;
    c.pile(L, x0, st, z, fall, s);
    K.rows.take('mid', x0 + st * 1.5, b ? 1.7 : 1.1);
    K.rows.take('cast', x0 + st * 1.5, b ? 1.5 : 1);
    K.skip.add('sack');
    const sx = -0.44 * w * X;
    if ((p.th || []).includes('scale') || K.R || c.n % 2 === 0) {
      const q = c.put(P.scales(), {
          x: K.rows.take('mid', sx, 0.9),
          z: K.R ? -0.3 : K.wet ? 1.1 : 0.5,
          s: b ? 1 : 0.84,
        }),
        a = c.part(q, P.beam(), { x: 0, y: 1.9, z: 0.05, ax: 130, ay: 14 });
      q.userData.tag = 'things';
      c.tick((t) => {
        a.rotation.z = (fall ? 0.16 : -0.1) + Math.sin(t * 1.1) * 0.07;
      });
      K.skip.add('scale');
      return [
        [sx + 1.45 * X, 1.0, -X],
        [sx - 1.3 * X, 1.1, X],
      ];
    }
  },
  org(c, p, K) {
    const w = c.w,
      X = K.X,
      b = K.big,
      y = c.y,
      wd = p.wd || '',
      x = K.R ? -0.4 * w * X : 0.3 * w * X,
      q = c.scroll(
        K.rows.take('mid', x, 1.4),
        K.R ? -0.5 : -0.1,
        Rooms.decree(wd || String(c.yt).slice(0, 14), wd ? String(c.yt).slice(0, 12) : '', c.A[0]),
        b ? 1.02 : 0.84,
      );
    q.userData.tag = 'things';
    K.skip.add('scroll');
    K.skip.add('sign');
    K.skip.add('certificate');
    K.pole = K.R ? -0.0 : 1;
    if (K.R && y > 1650) {
      const a = still(
        y >= 1925 ? ['microphone0', 'cups', 'ledger'].filter((k) => ON[k]).concat('bottle') : ['ink', 'ledger', 'lamp'],
        { y, A: c.A[0], kind: 'cloth' },
      );
      if (a) {
        c.put(a, { x: K.rows.take('mid', 0.3 * w * X, (a[0] / 200) * 1.1), z: 0.1, s: 1.1 });
        ['ink', 'ledger', 'lamp', 'bottle'].forEach((k) => K.skip.add(k));
      }
      return [
        [0.3 * w * X - 0.9, -0.35, 1],
        [0.3 * w * X + 0.9, -0.35, -1],
      ];
    }
    return [[x - 1.7 * X, 0.9, X]];
  },
  science(c, p, K) {
    const w = c.w,
      X = K.X,
      b = K.big,
      x = -0.4 * w * X;
    if (!K.R) {
      const g = c.put(P.greenhouse(c.A[1]), { x: 0.56 * w * X, z: -1.2, s: b ? 0.9 : 0.7 });
    }
    const z = K.R ? -0.45 : -0.2;
    K.rows.take('mid', x, 1.3);
    const e = c.put(P.easel(), { x, z: z - 0.06, s: 1.16 }),
      pl = c.put(P.plate(c.d.iso, 'yes'), { x, y: 0.44, z, s: 1.04, at: -0.2 }),
      ln = c.put(P.lens(), { x, y: 1.0, z: z + 0.24, s: 0.92, hang: 1, at: 0.4 });
    c.tick((t) => {
      ln.position.x = x + Math.sin(t * 0.7) * 0.55;
      ln.position.y = 1.15 + Math.sin(t * 1.13) * 0.55;
    });
    K.skip.add('specimen');
    N(b ? 5 : 3, (i) => {
      const X2 = lerp(0.2, 0.88, i / (b ? 4 : 2)) * w * X,
        q = c.put(P.sapling(), { x: X2, z: K.R ? -0.9 : 0.4 + (i % 2) * 0.3, s: 0.62 });
      c.tick((t, dt, u) => {
        const k = calm ? 1 : ease.out(clamp((u - 1 - i * 0.25) / 1.8));
        q.scale.setScalar(0.62 * (0.45 + 0.55 * k));
        q.userData.h.rotation.z = Math.sin(t * 1.3 + i) * 0.03;
      });
    });
    return [[x + 1.7 * X, 0.9, -X]];
  },
  works(c, p, K) {
    const w = c.w,
      X = K.X,
      b = K.big,
      y = c.y,
      gear = (x, h, z, r, d) => {
        const g = c.put(P.gear(r), { x, y: h, z, s: 1, hang: 1, at: z + 1 });
        g.userData.m.position.y = 0;
        c.tick((t) => {
          g.userData.m.rotation.z = (d * t * 60) / r;
        });
      };
    let F0;
    K.skip.add('roaster');
    if (y < 1850 || ((p.th || []).some((k) => /^(pan|mortar)$/.test(k)) && y < 1900)) {
      const f = c.put(BIG.fire(), { x: K.rows.take('mid', -0.42 * w * X, 0.8), z: 0.1, s: 1.3 });
      c.put(ON.pan ? [150, 70, `<g transform="translate(62 50) scale(1.3)">${ON.pan()[1]}</g>`] : BIG.fire(), {
        x: -0.42 * w * X,
        y: 1.02,
        z: 0.16,
        s: 1,
        hang: 1,
        at: 1,
      });
      c.steam(f.userData.h, 0, 1.6, 0.2, { h: 1.6, size: 0.9 });
      K.skip.add('fire');
      K.skip.add('pan');
      F0 = [-0.42 * w * X + 1.35 * X, 0.65, -X];
    } else if (K.no('roaster')) {
      const a = still(
        [...(p.th || []).filter((k) => ON[k] && !GROUND.has(k)), y > 1900 ? 'money' : 'scale', 'basketS', 'cups']
          .filter((k, i, L) => L.indexOf(k) === i && !K.no(k))
          .slice(0, b ? 4 : 3),
        { y, A: c.A[0], kind: 'counter' },
      );
      (p.th || []).forEach((k) => ON[k] && !GROUND.has(k) && K.skip.add(k));
      const q = c.put(a, { x: K.rows.take('mid', -0.34 * w * X, (a[0] / 200) * 1.1), z: -0.4, s: 1.1 });
      q.userData.tag = 'things';
      K.host = [-0.34 * w * X, -0.4];
      F0 = [0.1 * w * X, 0.8, -X];
    } else {
      const s = b ? 1.3 : 1.0;
      roast(c, K, -0.42 * w * X, -0.35, s);
      F0 = [-0.42 * w * X + 1.75 * X, 0.7, -X];
      if (K.R && b) {
        gear(0.16 * w * X, 1.5, -1.5, 62, 1);
        gear((0.16 * w + 1.02) * X, 2.3, -1.46, 40, -1);
      }
    }
    if (y >= 1900 && !K.no('roaster') && !K.no('packets')) {
      const bw = w * (b ? 0.92 : 1.0),
        x0 = 0.42 * w * X,
        bz = K.R ? 0.5 : 1.0;
      c.put(P.belt(Math.round(bw * 100)), { x: x0, z: bz, s: 1, at: bz, hop: false });
      K.rows.take('mid', x0, bw / 2);
      K.rows.take('cast', x0, bw / 2 - 0.4);
      const n = b ? 5 : 4;
      N(n, (i) => {
        const q = c.put(y < 1960 && i % 2 ? P.tin(c.A[i % 3]) : P.tin(c.A[(i + 1) % 3], 1), {
          x: x0,
          y: 0.62,
          z: bz + 0.05,
          s: 0.8,
          hang: 1,
          at: 2.4,
        });
        c.tick((t) => {
          const k = (t * 0.075 + i / n) % 1,
            e = Math.min(1, k * 14, (1 - k) * 14);
          q.position.x = x0 + (k - 0.5) * bw * 0.92;
          q.scale.setScalar(Math.max(0.001, 0.8 * e));
          q.userData.h.rotation.z = Math.sin(t * 6 + i) * 0.02;
        });
      });
      K.skip.add('tins');
      K.skip.add('packets');
    }
    return [F0];
  },
  award(c, p, K) {
    const w = c.w,
      X = K.X,
      b = K.big,
      sz = K.R ? -0.35 : 0.2;
    if (!K.R && b && !K.main) c.stand(1);
    bunting(c, K.R ? 5.1 : 4.6, K.R ? -2.0 : -0.9, [c.A[0], c.A[1], '#f3e3bf', c.A[2]]);
    c.put(P.podium(c.A[0]), { x: 0, z: sz, s: 1 }).userData.tag = 'things';
    K.rows.take('mid', 0, 2.1);
    K.rows.take('cast', 0, 1.5);
    const l = c.put(P.laurel(), { x: 0, y: 1.24, z: sz - 0.55, s: 1.1, hang: 1, at: 0.4 }),
      q = c.put(P.cupPrize(c.A[0]), { x: 0, y: 1.1, z: sz + 0.06, s: 0.82, hang: 1, at: 1 });
    c.tick((t, dt, u) => {
      const k = calm ? 1 : ease.back(clamp((u - 1.4) / 0.9));
      q.scale.setScalar(Math.max(0.001, 0.82 * k));
      q.rotation.y = Math.sin(t * 0.9) * 0.5;
      l.userData.h.rotation.z = Math.sin(t * 0.8) * 0.04;
    });
    ['trophy', 'medal'].forEach((k) => K.skip.add(k));
    c.fall([c.A[0], c.A[1], c.A[2], '#f3e3bf'].map(P.bit), 30, { v: 0.13, s: 0.9 });
    if (K.R)
      [-0.56, 0.56].forEach((x, i) => {
        const r = c.put(P.rosette(c.A[i]), { x: x * w, y: 2.9, z: -2.1, s: 1, hang: 1, at: 1 });
        c.tick((t) => {
          r.userData.h.rotation.z = Math.sin(t * 1.4 + i) * 0.12;
        });
      });
    K.joy = 1;
    K.steps = [
      [-1.4, sz + 0.1, 0.7, 1],
      [1.4, sz + 0.1, 0.52, -1],
    ];
    return [];
  },
  book(c, p, K) {
    const w = c.w,
      X = K.X,
      b = K.big,
      s = b ? 1.18 : 0.92,
      x = K.R ? -0.3 * w * X : 0,
      z = K.R ? -0.15 : 0.1,
      q = c.put(P.openBook(), { x: K.rows.take('mid', x, 2.1 * s), z, s }),
      pen = c.put(P.quill(), { x: x + 0.4, y: 0.7, z: z + 0.3, s: 1.0, hang: 1, at: 1 });
    q.userData.tag = 'things';
    ['book', 'ledger', 'ink', 'newspaper'].forEach((k) => K.skip.add(k));
    c.tick((t) => {
      const k = (t * 0.35) % 1,
        row = Math.floor(t * 0.35) % 5;
      pen.position.x = x - 1.9 * s * 0.8 + k * 1.5 * s;
      pen.position.y = 1.35 * s - row * 0.17 * s;
      pen.userData.h.rotation.z = -0.18 + Math.sin(t * 9) * 0.05;
    });
    N(b ? 6 : 4, (i) => {
      const n = c.put(P.note(i), { x, y: 2, z: z + 0.1 + i * 0.06, s: 0.62, hang: 1, at: 1 });
      c.tick((t) => {
        const k = (t * 0.09 + i / 7) % 1,
          e = Math.sin(k * Math.PI);
        n.position.set(
          clamp(x + (i % 2 ? 1 : -1) * k * w * 0.82, -w * 0.94, w * 0.94),
          1.5 + e * 3.1,
          z + 0.1 + i * 0.06,
        );
        n.rotation.z = Math.sin(t * 1.3 + i) * 0.5;
        n.scale.setScalar(Math.max(0.001, 0.62 * Math.min(1, e * 2.2)));
      });
    });
    if (c.y < 1925) {
      const cx = K.rows.take('mid', x + 2.9 * s * X, 0.3),
        n = c.put(P.candle(), { x: cx, z: z + 0.5, s: 1.0 }),
        f = c.part(n, P.flameBit(), { x: 0, y: 0.92, z: 0.04, ax: 20, ay: 56, s: 0.8 });
      c.tick((t) => {
        f.scale.set(0.8 + Math.sin(t * 11) * 0.06, 0.8 + Math.sin(t * 8.3) * 0.12, 1);
        f.rotation.z = Math.sin(t * 5) * 0.08;
      });
      K.skip.add('lamp');
    }
    return [[x - (K.R ? -2.5 * s * X : 2.6 * s), 0.85, K.R ? -X : 1]];
  },
  fest(c, p, K) {
    const w = c.w,
      X = K.X,
      b = K.big;
    [
      [4.9, -1.5, [c.A[0], '#f3e3bf', c.A[1]]],
      [4.1, -0.3, [c.A[1], '#f3e3bf', c.A[2]]],
    ]
      .slice(0, K.R ? 1 : 2)
      .forEach(([y, z, A]) => bunting(c, y + (K.R ? 0.4 : 0), K.R ? -2.0 : z, A));
    if (!K.R && !K.stall) {
      const st = c.put(P.stall(c.A[0], '#f3e3bf'), {
        x: K.rows.take('mid', 0.42 * w * X, b ? 2 : 1.5),
        z: -0.2,
        s: b ? 1.0 : 0.8,
      });
      N(3, (i) => c.steam(st.userData.h, -1.2 + i * 1.2, 1.3, 0.1));
      if (b) c.put(P.tent(c.A[1]), { x: -0.72 * w * X, z: -0.9, s: 1.15 });
    }
    if (!K.R && p.sky !== 'storm')
      N(b ? 3 : 2, (i) => {
        const q = c.put(P.balloon(c.A[i % 3]), {
          x: (i - 1) * w * 0.55,
          y: 3.6,
          z: -2.4 + i * 0.1,
          s: 0.9 - i * 0.12,
          hang: 1,
          at: 1 + i * 0.3,
        });
        c.tick((t) => {
          q.position.y = 3.7 + i * 0.35 + Math.sin(t * 0.6 + i * 2) * 0.3;
          q.position.x = (i - 1) * w * 0.55 + Math.sin(t * 0.23 + i) * 0.7;
        });
      });
    K.joy = 1;
    c.fall([c.A[0], c.A[1], c.A[2], '#f3e3bf'].map(P.bit), 28, { v: 0.12, s: 0.9 });
  },
  war(c, p, K) {
    // sober: closed shutters, ration cards, a light left on
    const w = c.w,
      X = K.X,
      b = K.big;
    c.wind = 2;
    if (K.main && !K.R && p.b?.p !== 'tent' && p.out !== 'camp') {
      const m = K.main.position;
      c.put(P.shutters('#7d756a'), { x: m.x, y: m.y, z: m.z + 0.3, s: 0.8 });
    }
    if (c.y >= 1914 && c.has(/ration|shortage|coupon|control|scarc|blockade|import|ersatz|surrogate/)) {
      const r = c.put(P.ration(), {
        x: K.rows.take('mid', 0.44 * w * X, 1.2),
        y: 0.1,
        z: 0.3,
        s: b ? 1.08 : 0.86,
        hang: 1,
        at: 1,
      });
      c.tick((t) => {
        r.userData.h.rotation.z = Math.sin(t * 0.7) * 0.03;
      });
    }
    if (c.has(/sacks?\b|\bbags\b/)) {
      c.pile([3, 2], -0.1 * w * X, 0.84 * X, 0.9, 0, b ? 0.84 : 0.66);
      K.rows.take('cast', -0.02 * w * X, 0.9);
      K.skip.add('sack');
    }
    const n = c.put(P.candle(), { x: K.rows.take('front', 0.1 * w, 0.3), z: 2.3, s: 0.9 }),
      f = c.part(n, P.flameBit(), { x: 0, y: 0.92, z: 0.04, ax: 20, ay: 56, s: 0.7 });
    c.tick((t) => {
      f.scale.y = 0.7 + Math.sin(t * 9) * 0.1;
    });
  },
  free(c, p, K) {
    const w = c.w;
    if (c.sun) {
      const y = c.sun.position.y;
      c.tick((t, dt, u) => {
        c.sun.position.y = y - 2.0 * (1 - ease.out(clamp((u - 0.8) / 4)));
      });
    }
    K.pole = 2;
    K.joy = !c.has(/collaps|abandon|fell|disrupt|civil war|nationali|genocide|massacre/);
    if (K.joy) {
      c.fall([c.A[0], c.A[1], '#f3e3bf'].map(P.bit), 16, { v: 0.1 });
      c.birds(5, 5.1);
    }
  },
  machine(c, p, K) {
    const w = c.w,
      X = K.X,
      b = K.big,
      id = c.has(/moka|bialetti|stovetop/)
        ? 'moka'
        : c.has(/filter|melitta|paper/)
          ? 'v60'
          : c.has(/instant|soluble|nescaf/)
            ? 'tin'
            : c.has(/syphon|siphon|vacuum|balance/)
              ? 'siphon'
              : c.has(/percolat/)
                ? 'percolator'
                : c.has(/press|plunger/)
                  ? 'press'
                  : c.has(/grind|mill/)
                    ? 'handmill'
                    : c.has(/ibrik|cezve|briki/)
                      ? 'cezve'
                      : c.has(/drip machine|brewer|wigomat/)
                        ? 'dripmachine'
                        : 'espresso',
      x = -0.2 * w * X,
      z = K.R ? 0.5 : 0.9;
    const bg = c.put(blueprint(), { x, y: 1.3, z: -1.2, s: b ? 1.02 : 0.82, hang: 1, at: -0.4 });
    c.tick((t) => {
      bg.userData.h.rotation.z = Math.sin(t * 0.5) * 0.012;
    });
    const G2 = (dx, y, r, d) => {
      const g = c.put(P.gear(r, r > 50 ? '#c9954a' : '#b98a5a'), { x: x + dx, y, z: -0.75, s: 1, hang: 1, at: 0.4 });
      g.userData.m.position.y = 0;
      c.tick((t) => {
        g.userData.m.rotation.z = (d * t * 46) / r;
      });
    };
    const g = b ? 3.0 : 2.3;
    G2(-g, 2.3, 70, 1);
    G2(-g + 1.06, 3.3, 44, -1);
    G2(g, 2.5, 62, -1);
    K.rows.take('mid', x, 2.2);
    K.rows.take('cast', x, 1.0);
    if (id === 'tin') {
      const t = c.put(P.tin(c.A[0]), { x, z, s: 2.4 });
      c.tick((k) => {
        t.rotation.y = Math.sin(k * 0.7) * 0.35;
      });
    } else {
      const early = id === 'espresso' && c.y < 1948,
        m = c.prop(
          early ? boiler() : MODELS[id](),
          x,
          z,
          early ? (b ? 0.88 : 0.72) : id === 'espresso' ? (b ? 0.94 : 0.74) : 1.1,
          -0.35,
        );
      c.tick((t) => {
        m.rotation.y = -0.35 + Math.sin(t * 0.4) * 0.35;
      });
      c.steam(m, early ? 0 : 0.3, early ? 4.3 : 2.6, 0, { h: 2, size: 1.1, n: 10 });
    }
    ['espresso', 'moka', 'filter', 'siphon', 'handmill', 'grinder2'].forEach((k) => K.skip.add(k));
    return [
      [x + 2.4 * X, 1.0, -X],
      [x - 2.3 * X, 1.0, X],
    ];
  },
  blight(c, p, K) {
    const w = c.w,
      X = K.X,
      x = -0.38 * w * X,
      b = c.put(P.branch(1), { x: K.rows.take('mid', x, 1.7), y: 0.8, z: -0.2, s: K.big ? 1.2 : 0.95, hang: 1, at: 1 });
    c.tick((t) => {
      b.userData.h.rotation.z = Math.sin(t * 1.5) * 0.04;
    });
    const l = c.put(P.lens(), { x, y: 1.2, z: 0.2, s: 1.15, hang: 1, at: 1.4 });
    c.tick((t) => {
      l.position.x = x + Math.sin(t * 0.6) * 1.1;
      l.position.y = 1.35 + Math.sin(t * 0.9) * 0.4;
    });
    K.skip.add('branch');
    return [[x + 2.1 * X, 0.8, -X]];
  },
  ban(c, p, K) {
    const w = c.w,
      X = K.X,
      b = K.big,
      open = c.has(/repeal|ended|lifted|withdrawn|reopen|final/),
      M = K.main;
    if (M && !K.R) {
      const m = M.position,
        g = c.put(P.shutters('#7a5a44'), { x: m.x, y: m.y, z: m.z + 0.25, s: 0.8 });
      if (open)
        c.tick((t, dt, u) => {
          const k = ease.io(clamp((u - 3) / 1.3));
          g.scale.x = Math.max(0.001, 0.8 * (1 - k));
          g.visible = k < 0.99;
        });
    }
    const e = c.scroll(
      K.rows.take('mid', 0.36 * w * X, 1.2),
      K.R ? -0.4 : 0.3,
      p.wd ? Rooms.decree(p.wd, String(c.yt).slice(0, 12), c.A[0]) : P.edict({ no: 1 }),
      b ? 1.0 : 0.86,
    );
    e.userData.tag = 'things';
    K.skip.add('scroll');
    if (open)
      c.tick((t, dt, u) => {
        if (u > 4.6) {
          const k = clamp((u - 4.6) / 1.4);
          e.userData.h.rotation.z = -k * 1.1;
          e.position.y = -k * 0.3;
        }
      });
    if (!open) {
      c.put(P.shard(), { x: K.rows.take('front', 0.66 * w * X, 0.5), z: 2.6, s: 0.92 });
    }
    K.joy = open;
  },
  visit(c, p, K) {
    K.pole = K.R ? 0 : 1;
    if (!K.R) {
      c.sign(K.rows.take('front', 0.74 * c.w * K.X, 0.85), 2.4, 'COFFEE', place(c), 0.92);
      if (c.y > 1935) aeroplane(c);
    }
  },
};
const blueprint = () =>
  P.sheet(
    520,
    340,
    `<path d="M4 4H516V336H4Z" fill="#35566b"/><g stroke="#cfe3e6" stroke-width="1" opacity=".35"><path d="${N(12, (i) => `M${43 * (i + 1)} 6V334`).join('')}${N(7, (i) => `M6 ${42 * (i + 1)}H514`).join('')}"/></g><g fill="none" stroke="#e9f3f2" stroke-width="3.5"><circle cx="150" cy="170" r="92"/><circle cx="150" cy="170" r="60"/><circle cx="150" cy="170" r="12"/><path d="M150 60V280M40 170H260M320 90H470V250H320ZM345 250V285H445V250M350 120H440M395 90V55"/></g>`,
  );

// ================= people =================
function dressed(c, p, q, i) {
  // one person of the page: own clothes, else those of the page, else those of the age
  const look = { w: p.pw || c.look?.w, m: p.pm || c.look?.m },
    lady = q.w ?? (p.sex === 'w' ? 1 : p.sex === 'm' || (c.k === 'war' && c.y < 1960) || p.out === 'camp' ? 0 : null);
  if (q.s) {
    if (lady === 0) look.m = q.s;
    else if (lady === 1) look.w = q.s;
    else look[i % 2 ? 'w' : 'm'] = q.s;
  }
  if (!look.w && !look.m)
    return P.folk(c.d, c.y, 1, 'w' + i, { hold: [q.h || 'none'], ...(q.a ? { wear: 'apron' } : {}) })[0];
  const only = lady === null || lady === undefined ? undefined : lady ? 'w' : 'm',
    o = people(c.d, c.y, 1, c.r, {
      look,
      only: only && look[only] ? only : undefined,
      wear: q.a ? 'apron' : undefined,
      hold: [q.h && q.h !== 'none' ? q.h : 'none'],
      c: c.A[0],
    })[0];
  return o;
}
function cast(c, p, K, marks) {
  if (p.q || K.quiet) return;
  const w = c.w,
    b = K.big,
    s0 = K.R ? 0.92 : 0.8,
    who = (p.who || []).slice(0, b ? 4 : 3),
    H = 0.46,
    used = [];
  const spots = [...(marks || []).filter(Boolean)];
  const go = (o, x, z, k, s = s0) => {
    const q = c.actor(o, x, z, s * (0.96 + c.r() * 0.08), k);
    q.userData.tag = 'people';
    used.push(x);
    K.rows.take('cast', x, H);
    return q;
  };
  who.forEach((q, i) => {
    const o = dressed(c, p, q, i);
    if (!o) return;
    let g = q.g || (o.hold !== 'none' ? 'hold' : 'none');
    if (K.steps?.length && i < 2) {
      const [x, z, y, f] = K.steps.shift();
      const a = c.actor({ ...o, hold: o.hold === 'none' ? 'medal' : o.hold }, x, z, 0.74, {
        g: i ? 'hold' : 'wave',
        flip: f < 0,
        y,
      });
      a.userData.tag = 'people';
      return;
    }
    if (g === 'serve' && K.waiter) {
      K.waiter = 0;
      const a = go(o, 0, 0.62, { g: 'hold' }, s0 * 0.94);
      K.rows.r.cast.pop();
      c.tick((t, dt, u) => {
        const k = Math.sin(t * 0.42),
          d = Math.cos(t * 0.42);
        a.position.x = k * w * 0.28;
        a.scale.x = (d > 0 ? 1 : -1) * Math.abs(a.scale.y);
        a.position.y = calm ? 0 : Math.abs(Math.sin(t * 5)) * 0.035;
      });
      return;
    }
    if (K.host && /serve|pour|crank|lift/.test(g)) {
      const [x, z] = K.host;
      K.host = null;
      go(o, x + 0.25 * K.X, -1.25, { g, flip: K.X > 0 });
      return;
    }
    if (g === 'walk') {
      const z = 1.75,
        a = go(o, -w * 0.3 + i, z, { g: o.hold === 'none' ? 'walk' : 'hold' });
      K.rows.r.cast.pop();
      const m = w * (K.R ? 0.72 : 1.25),
        f = i * 1.9;
      c.tick((t, dt) => {
        const v = (t * 0.5) / m + f,
          k = Math.sin(v);
        a.position.x = k * m;
        a.scale.x = (Math.cos(v) > 0 ? 1 : -1) * a.scale.y;
        a.position.y = calm ? 0 : Math.abs(Math.sin(t * 5)) * 0.035;
      });
      return;
    }
    let m = spots.shift(),
      x,
      z = 1.3 + (i % 2) * 0.22,
      f;
    if (m && K.rows.over('cast', m[0], H) < 0.3) {
      [x, z, f] = m;
    } else {
      x = K.rows.room(
        [
          ['cast', 1],
          ['front', 0.4],
          ['mid', 0.15],
        ],
        H,
        /plant|hoe|pick|rake/.test(g)
          ? [-0.3 * K.X, 0.16 * K.X, -0.62 * K.X, 0.4 * K.X, 0.8 * K.X]
          : [0.08 * K.X, -0.24 * K.X, 0.3 * K.X, -0.52 * K.X, 0.56 * K.X, -0.8 * K.X, 0.82 * K.X],
        0.5,
      );
      if (x === null) return;
    }
    go(o, x, z, { g, flip: f ? f < 0 : x > 0.06 * w });
  });
  // a few more people where the page is a busy one
  const busy = K.joy
    ? 1
    : /market|square/.test(p.out || '') || (/cafe|hall/.test(p.in || '') && c.k !== 'war')
      ? 0.7
      : /street/.test(p.out || '') && c.k === 'cafe'
        ? 0.7
        : 0;
  if (!busy) return;
  const n = Math.max(0, Math.round((b ? 7 : 4) * busy) - who.length),
    L = c.folk(n, 'x', {
      hold: K.joy ? ['flag', 'none', 'cup', 'none'] : ['cup', 'none', 'none'],
      c: c.A[1],
      ...(p.sex && !K.joy ? { only: p.sex } : {}),
      look: { w: p.pw || c.look?.w, m: p.pm || c.look?.m },
    });
  for (const o of L) {
    const m = spots.shift();
    let x,
      z = 1.0,
      f;
    if (m && K.rows.over('cast', m[0], H) < 0.3) [x, z, f] = m;
    else
      x = K.rows.room(
        [
          ['cast', 1],
          ['mid', 0.3],
          ['front', 0.2],
        ],
        H,
        [-0.9, 0.9, -0.7, 0.7, -0.12, 0.22, -0.34, 0.46],
        0.5,
      );
    if (x === null) continue;
    const q = K.joy ? { hold: o.hold } : { hold: o.hold };
    go(
      { ...o, ...q },
      x,
      z,
      {
        g: K.joy ? (o.hold === 'cup' ? 'drink' : 'wave') : o.hold === 'cup' ? 'drink' : 'none',
        flip: f ? f < 0 : x > 0,
        dance: K.joy && c.r() < 0.5,
      },
      s0 * 0.94,
    );
  }
  if (K.waiter) {
    const [o] = c.folk(1, 'wt', {
      hold: ['tray'],
      wear: c.y > 1880 ? 'apron' : undefined,
      look: { w: p.pw || c.look?.w, m: p.pm || c.look?.m },
      ...(p.sex ? { only: p.sex } : {}),
    });
    if (o) {
      const a = c.actor(o, 0, 0.62, s0 * 0.94, { g: 'hold' });
      a.userData.tag = 'people';
      c.tick((t) => {
        const k = Math.sin(t * 0.42),
          d = Math.cos(t * 0.42);
        a.position.x = k * w * 0.28;
        a.scale.x = (d > 0 ? 1 : -1) * Math.abs(a.scale.y);
        a.position.y = calm ? 0 : Math.abs(Math.sin(t * 5)) * 0.035;
      });
    }
  }
}

function fill(c, p, K) {
  // furniture where the back of the room is still empty
  const sub = /Western Asia|Northern Africa/.test(c.d.sub || '') ? 'med' : '',
    n = K.wide ? 3 : K.big ? 2 : 1;
  let k = 0;
  for (const a of Rooms.furnish(p.in, c.y, sub, c.A, c.r)) {
    if (k >= n) break;
    if (K.skip.has('ledger') && a[0] === 250) continue;
    const s = (a[3] || 1) * (K.big ? 1.06 : 0.86),
      h = (a[0] / 200) * s,
      x = K.rows.room(
        [['mid', 1]],
        h,
        [0.78, -0.78, 0.34, -0.34, 0.56, -0.56, 0.04].map((v) => v * -K.X),
        0.22,
      );
    if (x === null) continue;
    const q = c.put(a.slice(0, 3), { x: K.rows.take('mid', x, h), z: -1.72 + k * 0.02, s, at: -1 });
    q.userData.tag = 'place';
    k++;
  }
}
// ================= the things of the page =================
const GROUND = new Set([
  'sack',
  'crate',
  'barrel',
  'basket',
  'seedling',
  'branch',
  'shrub',
  'hoe',
  'drying',
  'tank',
  'pulper',
  'mortar',
  'presswork',
  'roaster',
  'fire',
  'drum',
  'bee',
  'goat',
  'bike',
  'microphone',
  'sign',
  'chairs',
]);
function things(c, p, K) {
  const w = c.w,
    b = K.big,
    X = K.X,
    ids = (p.th || []).filter((k) => !K.skip.has(k) && !/^(mule|horse|camel|crane|tent|flag|siphon0)$/.test(k)),
    S = ids.filter((k) => ON[k] && !GROUND.has(k)),
    G = ids.filter(
      (k) => GROUND.has(k) && !(K.R && /drying|tank|shrub|bee|goat|hoe/.test(k)) && !(K.wet && /drying|tank/.test(k)),
    );
  const words = p.wd || p.sg || '';
  if (S.length) {
    const take = S.slice(0, b ? 4 : 3),
      a = still(take, {
        y: c.y,
        A: c.A[0],
        words,
        kind: K.R
          ? {
              cafe: 'cloth',
              store: 'plank',
              works: 'steel',
              palace: 'cloth',
              hall: 'cloth',
              home: c.y > 1955 ? 'steel' : 'plank',
            }[p.in]
          : c.y < 1900 || /farm|market|nursery|camp|forest/.test(p.out || '')
            ? 'plank'
            : 'steel',
      }),
      s = Math.min(b ? 1.12 : 0.92, (b ? 4.6 : 4.0) / (a[0] / 100)),
      h = (a[0] / 200) * s,
      x = K.rows.room([['front', 1]], h, [0.46 * X, -0.4 * X, 0.1 * X, 0.7 * X, -0.72 * X], 0.6);
    if (x !== null) {
      const q = c.put(a, { x: K.rows.take('front', x, h), z: 2.35, s, at: 3 });
      q.userData.tag = 'things';
      if (take.some((k) => /pot|cups|kettle|cezve|jebena|dallah|samovar|filter|espresso/.test(k)))
        c.steam(q.userData.h, 0, 1.7, 0.1, { size: 0.6 });
    }
  }
  for (const [i, k] of G.slice(0, b ? 3 : S.length ? 1 : 2).entries()) {
    const a = BIG[k](c.A[i % 3], c.y, words),
      sc = a[3] * (b ? 1.1 : 0.92),
      h = (a[0] / 200) * sc,
      rowf = [
        ['front', 1],
        ['cast', 0.25],
      ],
      x = K.rows.room(rowf, h, [-0.66 * X, 0.74 * X, -0.3 * X, 0.24 * X, -0.86 * X, 0.5 * X], 0.45);
    if (x === null) continue;
    const low = h > 1.2 || k === 'roaster' || k === 'presswork',
      q = c.put(a.slice(0, 3), { x: K.rows.take('front', x, h), z: low ? 2.0 : 2.75, s: sc, at: 3.2 + i * 0.1, y: 0 });
    q.userData.tag = 'things';
    if (k === 'branch' || k === 'shrub')
      c.tick((t) => {
        q.userData.h.rotation.z = Math.sin(t * 0.9 + i) * 0.03;
      });
    if (k === 'fire') c.steam(q.userData.h, 0, 1, 0.1, { size: 0.6 });
  }
}

// ================= light and weather over all =================
function weather(c, p, K) {
  const wx = p.wx || [],
    w = c.w,
    out = !K.R;
  if (out && wx.includes('rain')) {
    c.rain(120);
    c.wetf = 1;
  }
  if (wx.includes('wet')) c.wetf = 1;
  if (out && wx.includes('snow')) {
    c.snowf = 1;
    c.fall([P.flake()], 34, { v: 0.07, s: 0.8, turn: 0, sway: 0.8 });
  }
  if (wx.includes('wind')) {
    c.wind = Math.max(c.wind || 1, 3);
    if (out && c.b !== 'nor')
      c.fall(
        N(3, (i) => P.leafBit(i)),
        7,
        { v: 0.14, drift: -4, s: 0.8 },
      );
  }
  if (out && (wx.includes('mist') || wx.includes('haze'))) {
    const hz = wx.includes('haze') && !wx.includes('mist'),
      col = hz ? '#f3dfae' : '#f4f1e6',
      W = Math.round(w * 230),
      art = [
        W,
        150,
        `<defs><radialGradient id="m"><stop stop-color="${col}" stop-opacity=".62"/><stop offset=".6" stop-color="${col}" stop-opacity=".28"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>${N(6, (i) => `<ellipse cx="${W * (0.08 + i * 0.17)}" cy="${72 + (i % 2) * 14}" rx="${W * 0.15}" ry="${46 + (i % 3) * 10}" fill="url(#m)"/>`).join('')}`,
      ];
    [
      [-2.55, 0.85],
      [-1.45, 0.45],
      [0.5, 0.05],
    ]
      .slice(0, hz ? 2 : 3)
      .forEach(([z, y], i) => {
        const q = c.put(art, { y, z, s: 1, bare: 1, hop: false, hang: 1, at: 4, mist: 1 });
        c.tick((t, dt, u) => {
          q.position.x = Math.sin(t * 0.1 + i * 2.4) * 0.8;
          q.userData.m.material.opacity = clamp((u - 0.8) * 0.7) * (hz ? 0.55 : 0.75);
        });
      });
  }
}

const USUAL = (c) => {
  const k = c.k,
    dry = c.inland,
    y = c.y;
  return (
    {
      grow: { out: 'farm' },
      blight: { out: 'farm' },
      arrive: { out: dry || y > 1965 ? 'nursery' : 'quay' },
      trade: dry ? { in: 'store' } : { out: 'quay' },
      cafe: c.n % 2 ? { out: 'street' } : { in: 'cafe' },
      org: { in: 'office' },
      science: { in: 'lab' },
      works: {
        in:
          (c.p?.no || []).includes('roaster') || (/\bshop|store|retail|grocer/.test(c.t) && !/roast/.test(c.t))
            ? 'cafe'
            : 'works',
      },
      award: { in: 'hall' },
      book: { in: y < 1900 ? 'press' : 'office' },
      fest: { out: 'square' },
      war: { out: 'street' },
      free: { out: 'square' },
      machine: { in: 'works' },
    }[k] || { out: 'street' }
  );
};
export function play(c, p) {
  if (!p.in && !p.out) p = { ...p, ...USUAL(c) };
  lay(c.look?.t);
  const w = c.w,
    k = c.k,
    X = c.n % 2 ? -1 : 1,
    K = {
      X,
      big: w > 5,
      wide: w > 7,
      R: !!p.in,
      rows: new Rows(w),
      skip: new Set(),
      pole: 0,
      joy: 0,
      quiet: c.quiet && !/office|press|lab|palace|hall|chapel|cafe/.test(p.in || ''),
      no: (k) => (p.no || []).includes(k),
      drop: c.has(/abandon|declin|fell|lost|collaps|extinct|disappear|failed|destroy|displac/),
      fall: c.has(
        /declin|fell|\bfall|collaps|crash|slump|crisis|\blost|drop|halt|ceas|\bended|end of|low point|shr[ia]nk|loss/,
      ),
    };
  for (const k of p.no || []) K.skip.add(k);
  K.pick = (L, d) => L.find((x) => (p.th || []).includes(x)) || d;
  K.sign = p.sg || (/cafe|ban|machine/.test(k) || (k === 'works' && p.b?.sh) ? c.word : '');
  K.R2 = p.in === 'hall' && (p.sg || p.wd) ? 1 : 0;
  if (K.R2) K.sign = p.sg || p.wd;
  c.quiet = K.quiet || !!p.q;
  (K.R ? indoors : outdoors)(c, p, K);
  const m = (MOTIF[k] || MOTIF.book)(c, p, K);
  // the flag of that very year, on a pole outside or on a stand in the room
  const F = c.flagOf();
  if (F && (K.pole || /square/.test(p.out || '') || (K.R && /office|hall/.test(p.in) && c.y >= 1850))) {
    const n = K.pole === 2 && K.wide ? 1 : 1;
    if (K.R) c.flagpole(K.rows.take('mid', -0.9 * w * X, 0.3), -1.75, 3.0, F, 1);
    else {
      const x = K.rows.room(
        [['mid', 1]],
        0.5,
        K.pole === 2 ? [0.06 * X, 0.34 * X, -0.5 * X] : [0.12 * X, 0.56 * X, -0.62 * X, 0.84 * X],
        1,
      );
      c.flagpole(K.rows.take('mid', x ?? 0.1 * w, 0.3), -0.35, K.pole === 2 ? 4.7 : 4.0, F, 1);
    }
  }
  if (K.R) fill(c, p, K);
  things(c, p, K);
  cast(c, p, K, m);
  weather(c, p, K);
}
