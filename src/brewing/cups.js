// The finished drink as it comes to the table: the right cup, its layers, what lies on top. Drawn
// from the short instructions in data/research (field o of every drink). One unit is 6 cm.
import { THREE, rng, lerp } from '../engine/core.js';
import {
  P,
  mesh,
  G,
  ring,
  cyl,
  tube,
  lathe,
  ball,
  pot,
  V,
  taper,
  handle,
  saucer,
  disc,
  radiusAt,
  coffeeBed,
} from '../art/models.js';

const M = (c, o = {}) => P({ color: c, roughness: 0.3, ...o }),
  china = (c) => P({ color: c, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }),
  col = (h) => new THREE.Color(h),
  mixc = (a, b, t) => '#' + col(a).lerp(col(b), t).getHexString();
// outer profile from the bottom up, wall, handle [x, y0, y1, out, thickness], saucer radius
const T = {
  finjan: {
    p: [
      [0.2, 0],
      [0.25, 0.04],
      [0.38, 0.25],
      [0.48, 0.55],
      [0.52, 0.76],
    ],
    band: 1,
  },
  fincan: {
    p: [
      [0.22, 0],
      [0.28, 0.05],
      [0.42, 0.25],
      [0.47, 0.6],
      [0.51, 0.84],
    ],
    h: [0.45, 0.24, 0.66, 0.24, 0.032],
    d: 0.94,
    band: 1,
  },
  demi: {
    p: [
      [0.24, 0],
      [0.3, 0.05],
      [0.46, 0.26],
      [0.51, 0.6],
      [0.53, 0.86],
    ],
    h: [0.48, 0.24, 0.64, 0.26, 0.04],
    d: 0.98,
  },
  small: {
    p: [
      [0.26, 0],
      [0.32, 0.05],
      [0.48, 0.26],
      [0.55, 0.6],
      [0.58, 0.92],
    ],
    h: [0.52, 0.26, 0.7, 0.28, 0.042],
    d: 1.02,
  },
  cup: {
    p: [
      [0.32, 0],
      [0.38, 0.05],
      [0.6, 0.34],
      [0.71, 0.76],
      [0.75, 1.05],
    ],
    h: [0.68, 0.32, 0.82, 0.32, 0.05],
    d: 1.25,
  },
  big: {
    p: [
      [0.38, 0],
      [0.46, 0.06],
      [0.74, 0.42],
      [0.9, 0.95],
      [0.94, 1.2],
    ],
    h: [0.86, 0.4, 0.98, 0.36, 0.055],
    d: 1.5,
  },
  bol: {
    p: [
      [0.42, 0],
      [0.44, 0.12],
      [0.8, 0.38],
      [1.08, 0.85],
      [1.16, 1.2],
    ],
    t: 0.05,
  },
  mug: {
    p: [
      [0.58, 0],
      [0.64, 0.05],
      [0.66, 0.8],
      [0.66, 1.45],
    ],
    h: [0.64, 0.34, 1.14, 0.42, 0.065],
    t: 0.05,
  },
  enamel: {
    p: [
      [0.62, 0],
      [0.67, 0.05],
      [0.68, 1.22],
    ],
    h: [0.66, 0.3, 0.98, 0.36, 0.045],
    kind: 'enamel',
  },
  tin: {
    p: [
      [0.5, 0],
      [0.53, 0.04],
      [0.56, 0.95],
    ],
    h: [0.54, 0.24, 0.74, 0.3, 0.03],
    m: 'alu',
    t: 0.025,
    soft: false,
  },
  clay: {
    p: [
      [0.4, 0],
      [0.56, 0.12],
      [0.67, 0.5],
      [0.57, 0.92],
      [0.62, 1.14],
    ],
    h: [0.6, 0.3, 0.86, 0.34, 0.06],
    m: 'clay',
    t: 0.05,
  },
  kulhad: {
    p: [
      [0.36, 0],
      [0.45, 0.28],
      [0.55, 0.75],
      [0.6, 1.02],
    ],
    m: 'clay',
    t: 0.055,
  },
  short: {
    p: [
      [0.36, 0],
      [0.39, 0.05],
      [0.47, 1.05],
    ],
    clear: 1,
  },
  glass: {
    p: [
      [0.46, 0],
      [0.49, 0.06],
      [0.58, 1.45],
    ],
    clear: 1,
  },
  rocks: {
    p: [
      [0.6, 0],
      [0.64, 0.06],
      [0.68, 1.25],
    ],
    clear: 1,
    t: 0.05,
  },
  tall: {
    p: [
      [0.43, 0],
      [0.47, 0.06],
      [0.63, 2.35],
    ],
    clear: 1,
  },
  highball: {
    p: [
      [0.49, 0],
      [0.53, 0.06],
      [0.55, 2.4],
    ],
    clear: 1,
  },
  istikan: {
    p: [
      [0.28, 0],
      [0.4, 0.08],
      [0.47, 0.34],
      [0.37, 0.78],
      [0.47, 1.36],
    ],
    clear: 1,
    d: 0.86,
    glassdish: 1,
  },
  irish: {
    p: [
      [0.1, 0.52],
      [0.4, 0.7],
      [0.58, 1.2],
      [0.55, 2.25],
    ],
    clear: 1,
    foot: 0.56,
    h: [0.55, 1.05, 1.75, 0.32, 0.045],
  },
  wine: {
    p: [
      [0.08, 1.15],
      [0.5, 1.38],
      [0.7, 1.85],
      [0.58, 2.55],
    ],
    clear: 1,
    foot: 0.58,
  },
  coupe: {
    p: [
      [0.06, 0.78],
      [0.48, 0.92],
      [0.9, 1.38],
    ],
    clear: 1,
    foot: 0.55,
  },
  footed: {
    p: [
      [0.12, 0.34],
      [0.44, 0.56],
      [0.68, 1.95],
    ],
    clear: 1,
    foot: 0.56,
  },
  handled: {
    p: [
      [0.52, 0],
      [0.56, 0.06],
      [0.6, 1.62],
    ],
    clear: 1,
    h: [0.58, 0.36, 1.24, 0.38, 0.055],
  },
  holder: {
    p: [
      [0.5, 0],
      [0.54, 0.06],
      [0.57, 2.0],
    ],
    clear: 1,
    hold: 1,
  },
  paper: {
    p: [
      [0.36, 0],
      [0.4, 0.02],
      [0.52, 1.35],
    ],
    kind: 'paper',
    soft: false,
    t: 0.015,
  },
  togo: {
    p: [
      [0.46, 0],
      [0.49, 0.02],
      [0.64, 1.75],
    ],
    kind: 'paper',
    soft: false,
    lid: 1,
    t: 0.015,
  },
  plastic: {
    p: [
      [0.45, 0],
      [0.48, 0.04],
      [0.68, 2.1],
    ],
    clear: 1,
    soft: false,
    t: 0.02,
  },
  disp: {
    p: [
      [0.32, 0],
      [0.35, 0.03],
      [0.48, 0.98],
    ],
    kind: 'disp',
    soft: false,
    t: 0.02,
  },
  steel: {
    p: [
      [0.4, 0],
      [0.42, 0.04],
      [0.46, 1.15],
      [0.56, 1.24],
    ],
    m: 'steel',
    soft: false,
    t: 0.025,
  },
  davara: {
    p: [
      [0.34, 0.06],
      [0.36, 0.1],
      [0.4, 1.05],
      [0.52, 1.12],
    ],
    m: 'steel',
    soft: false,
    t: 0.025,
    davara: 1,
  },
  shell: {
    p: [
      [0.12, 0.12],
      [0.62, 0.26],
      [0.92, 0.62],
      [1.0, 0.98],
    ],
    kind: 'shell',
    t: 0.07,
  },
  gourd: {
    p: [
      [0.12, 0.06],
      [0.62, 0.2],
      [0.88, 0.6],
      [0.82, 0.98],
    ],
    m: 'gourd',
    t: 0.05,
  },
  grolla: {
    p: [
      [0.6, 0],
      [0.95, 0.16],
      [1.1, 0.5],
      [1.0, 0.82],
      [0.72, 0.98],
    ],
    m: 'wood',
    t: 0.08,
    spouts: 1,
  },
  bottle: {
    p: [
      [0.5, 0],
      [0.54, 0.06],
      [0.54, 1.75],
      [0.24, 2.35],
      [0.22, 2.7],
    ],
    clear: 1,
    soft: false,
  },
  carafe: {
    p: [
      [0.6, 0],
      [0.74, 0.08],
      [0.78, 0.45],
      [0.58, 1.05],
      [0.5, 1.25],
      [0.56, 1.42],
    ],
    clear: 1,
    h: [0.58, 0.4, 1.25, 0.42, 0.05],
  },
};
export const VESSELS = Object.keys(T);
export const VNAME = {
  finjan: 'Small cup, no handle',
  fincan: 'Small coffee cup',
  demi: 'Espresso cup',
  small: 'Small cup',
  cup: 'Cup and saucer',
  big: 'Large cup',
  bol: 'Bowl',
  mug: 'Mug',
  enamel: 'Enamel mug',
  tin: 'Tin cup',
  clay: 'Clay mug',
  kulhad: 'Clay cup',
  short: 'Small glass',
  glass: 'Glass',
  rocks: 'Short glass',
  tall: 'Tall glass',
  highball: 'Tall straight glass',
  istikan: 'Tea glass',
  irish: 'Stemmed glass',
  wine: 'Wine glass',
  coupe: 'Cocktail glass',
  footed: 'Footed glass',
  handled: 'Glass with a handle',
  holder: 'Glass in a metal holder',
  paper: 'Paper cup',
  togo: 'Takeaway cup',
  plastic: 'Clear takeaway cup',
  disp: 'Plastic cup',
  steel: 'Steel tumbler',
  davara: 'Tumbler and bowl',
  shell: 'Coconut shell',
  gourd: 'Calabash',
  grolla: 'Friendship cup',
  bottle: 'Bottle',
  carafe: 'Glass carafe',
};
// kept for the brewing screen: the vessel alone, with the profile of its inside
export function vessel(o) {
  const t = T[o.v] || T.cup,
    g = new THREE.Group(),
    c = o.c || '#f7efdb',
    A = o.k2 || '#a5382b',
    soft = t.soft !== false;
  let m = t.clear
    ? 'glass'
    : t.m ||
      (t.kind === 'paper'
        ? M('#f7f3e8', { roughness: 0.85 })
        : t.kind === 'disp'
          ? M('#fbfaf5', { roughness: 0.5 })
          : t.kind === 'shell'
            ? M('#6b4527', { roughness: 0.85 })
            : t.kind === 'enamel'
              ? china('#f8f5ec')
              : china(c));
  if (o.v === 'mug' || (o.v === 'clay' && o.c)) m = o.v === 'clay' ? M(o.c, { roughness: 0.6 }) : china(o.c || c);
  const b = pot(t.p, m, t.t || 0.04, { soft });
  g.add(b);
  const X = t.p.at(-1),
    top = X[1];
  if (t.clear) {
    b.renderOrder = 5;
    const f = t.p[0],
      base = new THREE.Mesh(
        new THREE.CylinderGeometry(t.foot ? 0.05 : f[0], t.foot ? 0.05 : f[0], 0.05, 40),
        M('#e6f2f4', { transparent: true, opacity: 0.55, roughness: 0.05, depthWrite: false }),
      );
    base.position.y = f[1] + 0.025;
    if (!t.foot) g.add(base);
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(X[0] - 0.015, 0.016, 10, 64),
      M('#ffffff', { transparent: true, opacity: 0.7, roughness: 0.05 }),
    );
    r.rotation.x = Math.PI / 2;
    r.position.y = top + 0.008;
    r.renderOrder = 6;
    g.add(r);
  }
  if (t.foot)
    g.add(
      lathe(
        [
          [0, 0],
          [t.foot, 0.012],
          [t.foot, 0.035],
          [0.14, 0.07],
          [0.055, 0.16],
          [0.05, t.p[0][1] * 0.7],
          [0.1, t.p[0][1] + 0.02],
        ],
        M('#eef6f7', { transparent: true, opacity: 0.5, roughness: 0.04, side: 2, depthWrite: false }),
        { soft: false },
      ),
    );
  if (t.h)
    g.add(
      handle(
        ...t.h,
        t.clear
          ? M('#e9f4f6', { transparent: true, opacity: 0.62, roughness: 0.05, depthWrite: false })
          : t.kind === 'enamel'
            ? china('#f8f5ec')
            : m,
      ),
    );
  if (t.kind === 'enamel') {
    const e = ring(X[0] - 0.012, 0.028, china(o.c && o.c !== '#fbf8f0' ? o.c : '#2d3f5c'), top + 0.01);
    g.add(e);
  }
  if (t.kind === 'shell') {
    const w = pot(
      t.p.map(([r, y]) => [r - 0.055, y + 0.05]),
      M('#f6efdf', { roughness: 0.7 }),
      0.02,
    );
    w.position.y = -0.035;
    g.add(w, ring(0.46, 0.07, 'wood', 0.07));
  }
  if (t.band && !t.clear) {
    const y = top * 0.8,
      r = radiusAt(t.p, y);
    g.add(ring(r + 0.002, 0.016, 'brass', top + 0.004));
    const B = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusAt(t.p, y + 0.07) + 0.006, radiusAt(t.p, y - 0.07) + 0.006, 0.14, 48, 1, true),
      M(A, { roughness: 0.3, clearcoat: 0.8 }),
    );
    B.position.y = y;
    g.add(B);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283,
        d = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), M('#f3e3bd', { roughness: 0.4 }));
      d.scale.set(1, 1.2, 0.35);
      d.position.set(Math.sin(a) * (r + 0.008), y, Math.cos(a) * (r + 0.008));
      d.rotation.y = a;
      g.add(d);
    }
  }
  if (t.kind === 'paper') {
    const y0 = top * 0.24,
      y1 = top * 0.72,
      S = new THREE.Mesh(
        new THREE.CylinderGeometry(radiusAt(t.p, y1) + 0.012, radiusAt(t.p, y0) + 0.012, y1 - y0, 48, 1, true),
        M(t.lid ? o.c || A : A, { roughness: 0.9 }),
      );
    S.position.y = (y0 + y1) / 2;
    g.add(S, ring(X[0], 0.022, M('#fffdf6', { roughness: 0.8 }), top));
  }
  if (t.kind === 'disp')
    for (const y of [0.3, 0.45, 0.6]) g.add(ring(radiusAt(t.p, y), 0.012, M('#ffffff', { roughness: 0.4 }), y));
  if (t.hold) {
    const h = M('#b9b4a6', { metalness: 0.75, roughness: 0.3 });
    g.add(
      pot(
        [
          [0.58, 0],
          [0.6, 0.02],
          [0.61, 1.05],
        ],
        h,
        0.02,
        { soft: false },
      ),
      handle(0.6, 0.3, 1.0, 0.4, 0.05, h),
      ring(0.615, 0.022, h, 0.55),
      ring(0.615, 0.022, h, 1.04),
    );
  }
  if (t.davara)
    g.add(
      pot(
        [
          [0.62, 0],
          [0.74, 0.05],
          [0.8, 0.42],
          [1.0, 0.5],
        ],
        'steel',
        0.03,
        { soft: false },
      ),
    );
  if (t.spouts) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283 + 0.35,
        s = taper(
          [
            [0.82, 0.7, 0],
            [1.1, 0.86, 0],
            [1.3, 1.08, 0],
          ],
          0.2,
          0.085,
          'wood',
        );
      s.rotation.y = a;
      g.add(s, ring(0.95, 0.02, 'dark', 0.3));
    }
  }
  if ((t.d || o.p) && !t.davara && !['paper', 'togo', 'plastic', 'disp', 'mug', 'enamel', 'tin'].includes(o.v)) {
    const r = Math.max(t.d || 0, X[0] + 0.42),
      s = saucer(r, t.clear ? china('#f8f3e6') : china(o.dish || c));
    s.position.y = -0.05;
    g.add(
      s,
      ring(
        r * (t.band ? 0.972 : 0.9),
        t.band ? 0.012 : 0.01,
        t.band ? 'brass' : M(A, { roughness: 0.3 }),
        t.band ? 0.115 : 0.083,
      ),
    );
    g.userData.dish = r;
  }
  g.userData.main = b;
  g.userData.rim = X[0];
  g.userData.top = top;
  g.userData.t = t;
  g.userData.wide = Math.max(X[0], t.d || 0, g.userData.dish || 0, ...t.p.map((a) => a[0]));
  return g;
}

const band = (rad, y0, y1, m, cut = 0) => {
  const L = [new THREE.Vector2(0.001, y0)];
  for (let i = 0; i <= 10; i++) {
    const y = lerp(y0, y1, i / 10);
    L.push(new THREE.Vector2(Math.max(0.01, rad(y) - cut), y));
  }
  L.push(new THREE.Vector2(0.001, y1));
  const mid = (y0 + y1) / 2;
  L.forEach((v) => {
    v.y -= mid;
  });
  const o = new THREE.Mesh(new THREE.LatheGeometry(L, 56), m);
  o.position.y = mid;
  return o;
};
const dome = (r, h, y, m) => {
  const L = [];
  for (let j = 0; j <= 18; j++) {
    const a = ((j / 18) * Math.PI) / 2;
    L.push(new THREE.Vector2(Math.max(0.0005, Math.sin(a)), Math.cos(a)));
  }
  const o = new THREE.Mesh(new THREE.LatheGeometry(L.reverse(), 56), m);
  o.scale.set(r, h, r);
  o.position.y = y;
  return o;
};
let emb = null;
function ember() {
  if (emb) return emb;
  const e = document.createElement('canvas');
  e.width = e.height = 128;
  const x = e.getContext('2d');
  x.fillStyle = '#17100d';
  x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 26; i++) {
    x.strokeStyle = i % 3 ? '#ff6a1c' : '#ffb347';
    x.lineWidth = 0.8 + (i % 4) * 0.9;
    x.beginPath();
    let a = (i * 53) % 128,
      b = (i * 91) % 128;
    x.moveTo(a, b);
    for (let j = 0; j < 4; j++) {
      a += ((i * 31 + j * 47) % 34) - 17;
      b += ((i * 17 + j * 61) % 34) - 17;
      x.lineTo(a, b);
    }
    x.stroke();
  }
  const T = new THREE.CanvasTexture(e);
  T.colorSpace = THREE.SRGBColorSpace;
  emb = new THREE.MeshStandardMaterial({
    map: T,
    emissiveMap: T,
    emissive: '#ff7a2a',
    emissiveIntensity: 0.75,
    roughness: 0.9,
    flatShading: true,
  });
  emb.userData.shared = 1;
  return emb;
}
const halos = {};
function halo(c) {
  if (halos[c]) return halos[c];
  const e = document.createElement('canvas');
  e.width = 4;
  e.height = 128;
  const x = e.getContext('2d'),
    g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, c);
  g.addColorStop(0.42, c);
  g.addColorStop(0.6, mixc(c, '#c08a52', 0.55));
  g.addColorStop(0.74, '#b0713a');
  g.addColorStop(1, '#8a4f24');
  x.fillStyle = g;
  x.fillRect(0, 0, 4, 128);
  const T = new THREE.CanvasTexture(e);
  T.colorSpace = THREE.SRGBColorSpace;
  T.userData = { keep: 1 };
  return (halos[c] = T);
}
// bubbles on a foam, seen from above
function bubbles(g, r, y, c, k, n = 26, s = 1) {
  const geo = new THREE.SphereGeometry(1, 8, 6),
    m = M(mixc(c, '#ffffff', 0.32), { roughness: 0.35, transparent: true, opacity: 0.75 }),
    im = new THREE.InstancedMesh(geo, m, n),
    A = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const a = k() * 6.283,
      q = Math.sqrt(k()) * r * 0.93,
      z = (0.012 + k() * k() * 0.03) * s;
    A.makeScale(z, z * 0.5, z).setPosition(Math.cos(a) * q, y(q), Math.sin(a) * q);
    im.setMatrixAt(i, A);
  }
  im.userData.noink = 1;
  g.add(im);
}

// o: v vessel, s size, c colour, f how full, L layers [[colour, share, name]], t top [kind, colour,
// thickness], a latte art, i ice, g grounds, d dust, x garnish, st straw, r rim
const wet = (c, o = {}) => {
  const k = col(c),
    dark = k.r + k.g + k.b < 0.5;
  return P({
    color: c,
    roughness: dark ? 0.16 : 0.3,
    specularIntensity: dark ? 0.38 : 0.5,
    specularColor: dark ? '#d8924f' : '#ffffff',
    clearcoat: 0,
    ...o,
  });
};
export function cup(o) {
  const g = new THREE.Group(),
    W = vessel(o),
    t = W.userData.t,
    k = rng(o.seed || 7),
    top = W.userData.top,
    wall = t.t || 0.04,
    inn = (y) => radiusAt(t.p, y) - wall + (t.clear ? 0.022 : 0.004),
    y0 = t.p[0][1] + (t.foot ? 0.05 : 0.06),
    add = (m, dress = 1) => {
      g.add(m);
      if (dress) {
        D.push(m);
        m.userData.part = tag;
      }
      return m;
    },
    D = [];
  let tag = 'g';
  g.add(W);
  const T0 = o.t?.[0],
    big =
      {
        cream: 0.16,
        float: 0.15,
        milk: 0.13 * (o.t?.[2] ?? 1),
        foam: 0.11 * (o.t?.[2] ?? 1),
        whip: 0.2,
        egg: 0.2,
        crema: 0.03,
        scoop: 0.02,
        butter: 0,
      }[T0] || 0;
  const room = o.f
      ? (top - y0) * (t.clear ? o.f : Math.max(o.f, 0.4))
      : (top - y0) * (t.clear ? (T0 === 'scoop' ? 0.8 : 0.9) : 0.87),
    capH = t.clear ? (top - y0) * big : Math.min(0.12, (top - y0) * big * 0.6),
    full = room - capH;
  const sum = o.L.reduce((s, l) => s + l[1], 0) || 1,
    lay = [];
  let y = y0;
  const slush = o.i === 'slush';
  o.L.forEach(([c, w], i) => {
    const h = (w / sum) * full,
      m = band(inn, y, y + h, slush ? M(c, { roughness: 0.75 }) : wet(c));
    m.position.y = y + h / 2;
    g.add(m);
    lay.push({ m, h, mid: (inn(y) + inn(y + h)) / 2, i });
    if (i && t.clear && !slush) {
      const b = Math.min(0.09, h * 0.35),
        q = band((z) => inn(z) + 0.002, y - b * 0.4, y + b, M(mixc(c, o.L[i - 1][0], 0.5), { roughness: 0.3 }));
      q.position.y -= y + h / 2;
      m.add(q);
    }
    y += h;
  });
  if (o.g && t.clear) {
    const m = band((z) => inn(z) + 0.003, y0 - 0.005, y0 + 0.1, M('#170904', { roughness: 1 }));
    add(m, 0);
  }
  const r = inn(y) - 0.004;
  let ys = y; // the surface of the drink
  tag = 'b';
  // fried in butter: one brown layer with golden drops
  if (o.b) {
    const m = add(coffeeBed(r * 0.97, 0.15, o.b, { roughness: 0.42 }));
    m.position.y = y;
    for (let i = 0; i < 7; i++) {
      const a = k() * 6.28,
        q = r * (0.15 + k() * 0.6),
        s = add(disc(0.04 + k() * 0.07, M('#e0a93c', { roughness: 0.12, clearcoat: 1 })));
      s.position.set(Math.cos(a) * q, y + 0.15 * (1 - (q / r) ** 2) ** 0.8 + 0.012, Math.sin(a) * q);
    }
  }
  if (o.j) {
    lay.forEach((l) => {
      l.m.visible = false;
    });
    const m = P({ color: '#241009', roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.9 }),
      z = 0.24;
    for (let i = 0; i < 70; i++) {
      const h = lerp(y0 + z / 2, y0 + full * 0.98, i / 70),
        a = i * 2.4,
        R = Math.max(0, inn(h) - z * 0.74) * (i % 3 ? 1 : 0.35),
        b = add(new THREE.Mesh(new THREE.BoxGeometry(z, z, z), m));
      b.position.set(Math.cos(a) * R, h, Math.sin(a) * R);
      b.rotation.set(k() * 0.9, k() * 3, k() * 0.9);
    }
  }
  tag = 'edge';
  if (!T0 && !o.a && !o.i && !o.b && !o.j) {
    const e = add(
      new THREE.Mesh(
        new THREE.RingGeometry(r * 0.93, r, 56),
        M(mixc(o.L.at(-1)[0], '#c98a4e', 0.34), { roughness: 0.4, transparent: true, opacity: 0.8 }),
      ),
    );
    e.rotation.x = -Math.PI / 2;
    e.position.y = y + 0.004;
  }
  tag = 'top';
  if (T0 === 'crema') {
    const m = add(disc(r, M(o.t[1], { roughness: 0.5 })));
    m.position.y = y + 0.004;
    const e = add(
      new THREE.Mesh(new THREE.RingGeometry(r * 0.72, r, 48), M(mixc(o.t[1], '#5a2d12', 0.35), { roughness: 0.5 })),
    );
    e.rotation.x = -Math.PI / 2;
    e.position.y = y + 0.006;
    for (let i = 0; i < 5; i++) {
      const a = k() * 6.28,
        s = add(
          new THREE.Mesh(
            new THREE.TorusGeometry(r * (0.2 + k() * 0.4), 0.012, 5, 24, 1.2 + k() * 1.6),
            M(mixc(o.t[1], '#f0cf98', 0.5), { roughness: 0.5 }),
          ),
        );
      s.rotation.set(-Math.PI / 2, 0, a);
      s.position.y = y + 0.008;
    }
    ys = y + 0.01;
  } else if (['foam', 'milk', 'whip', 'egg', 'float'].includes(T0)) {
    const c = o.t[1],
      h = capH,
      m = M(c, { roughness: T0 === 'float' ? 0.35 : 0.72, clearcoat: T0 === 'float' ? 0.4 : 0 });
    if (h > 0.02) {
      add(band(inn, y, y + h, m));
      y += h;
    }
    const R = inn(y) - 0.003;
    if (T0 === 'milk' && !o.a) ((m.map = halo(c)), m.color.set('#ffffff'));
    const H = T0 === 'float' ? 0.012 : T0 === 'whip' ? 0.13 : T0 === 'egg' ? 0.11 : 0.03 + 0.05 * (o.t[2] ?? 1);
    add(dome(R, H, y, m));
    if (T0 !== 'float')
      bubbles(
        { add: (x) => add(x) },
        R,
        (q) => y + H * Math.sqrt(Math.max(0, 1 - (q / R) ** 2)) - 0.002,
        c,
        k,
        T0 === 'whip' ? 14 : 34,
        T0 === 'egg' ? 0.8 : 1,
      );
    if (T0 === 'whip')
      for (let i = 0; i < 3; i++) {
        const s = add(
          new THREE.Mesh(
            new THREE.TorusGeometry(R * (0.66 - i * 0.22), 0.035, 8, 40, 5),
            M(mixc(c, '#f3ddb4', 0.3), { roughness: 0.7 }),
          ),
        );
        s.rotation.set(-Math.PI / 2, 0, i * 1.7);
        s.position.y = y + H * (0.72 + i * 0.13);
      }
    ys = y + H * 0.92;
    if (T0 === 'foam' && c !== '#fbf1de') {
      const e = add(
        new THREE.Mesh(new THREE.TorusGeometry(R * 0.96, 0.02, 6, 48), M(mixc(c, '#7a4a22', 0.3), { roughness: 0.7 })),
      );
      e.rotation.x = Math.PI / 2;
      e.position.y = y + 0.012;
    }
  } else if (T0 === 'cream') {
    const m = M(o.t[1], { roughness: 0.55 }),
      R = o.v === 'coupe' ? r * 0.62 : r;
    if (t.clear && capH > 0.03) {
      add(band(inn, y, y + capH, m));
      y += capH;
    }
    const n = [
      [0.62, 0.3, 0],
      [0.44, 0.27, 0.17],
      [0.24, 0.23, 0.33],
      [0.08, 0.16, 0.46],
    ];
    for (const [a, b, h] of n) {
      const q = add(new THREE.Mesh(new THREE.TorusGeometry(R * a, R * b, 12, 40), m));
      q.rotation.x = Math.PI / 2;
      q.position.y = y + R * (h + 0.06);
      q.scale.z = 0.82;
    }
    const tip = add(new THREE.Mesh(new THREE.ConeGeometry(R * 0.13, R * 0.3, 16), m));
    tip.position.y = y + R * 0.74;
    ys = y + R * 0.5;
  } else if (T0 === 'scoop') {
    const n = r > 0.55 ? 2 : 1,
      R = Math.min(0.42, r * 0.72);
    for (let i = 0; i < n; i++) {
      const m = add(
        new THREE.Mesh(
          new THREE.SphereGeometry(R * (i ? 0.92 : 1), 36, 24),
          M(i ? mixc(o.t[1], '#e8c98f', 0.35) : o.t[1], { roughness: 0.8 }),
        ),
      );
      m.position.set((n > 1 ? (i ? 0.5 : -0.42) : 0) * R, y + R * 0.42, (i ? -0.35 : 0.2) * R);
      m.scale.y = 0.94;
      for (let j = 0; j < 7; j++) {
        const a = k() * 6.28,
          b = add(new THREE.Mesh(new THREE.SphereGeometry(0.05 + k() * 0.05, 10, 8), m.material));
        b.position.set(
          m.position.x + Math.cos(a) * R * 0.93,
          m.position.y - R * 0.28 + k() * 0.1,
          m.position.z + Math.sin(a) * R * 0.93,
        );
      }
    }
    ys = y + R * 1.1;
  } else if (T0 === 'butter') {
    const m = add(
      new THREE.Mesh(new THREE.BoxGeometry(r * 0.72, 0.09, r * 0.6), M(o.t[1], { roughness: 0.3, clearcoat: 0.8 })),
    );
    m.position.y = y + 0.04;
    m.rotation.y = 0.5;
    for (let i = 0; i < 6; i++) {
      const a = k() * 6.28,
        q = r * (0.45 + k() * 0.4),
        s = add(disc(0.05 + k() * 0.06, M('#e9b23a', { roughness: 0.1, clearcoat: 1 })));
      s.position.set(Math.cos(a) * q, y + 0.008, Math.sin(a) * q);
    }
    ys = y + 0.06;
  }
  if (o.a) {
    const yy = ys + 0.004,
      base = M('#a9693a', { roughness: 0.45 }),
      wh = M('#fff5e0', { roughness: 0.45 }),
      R = inn(Math.min(y, top - 0.02)) * 0.95;
    const b = add(disc(R, base));
    b.position.y = yy;
    for (let i = 0; i < 5; i++) {
      const f = new THREE.Shape(),
        s = R * (0.72 - i * 0.14);
      f.moveTo(0, -s);
      f.bezierCurveTo(-s * 1.5, 0, -s * 0.7, s, 0, s * 0.45);
      f.bezierCurveTo(s * 0.7, s, s * 1.5, 0, 0, -s);
      const h = add(new THREE.Mesh(new THREE.ShapeGeometry(f, 20), i % 2 ? base : wh));
      h.rotation.x = -Math.PI / 2;
      h.position.y = yy + 0.003 + i * 0.0025;
    }
    ys = yy + 0.01;
  }
  const R = Math.max(0.12, (T0 === 'cream' ? 0.62 : 0.84) * (inn(Math.min(y, top)) - 0.02)),
    on = (q) => (T0 === 'cream' ? ys + (1 - q / R) * R * 0.42 - 0.02 : ys + 0.006);
  // ice: cubes stand in the drink and rise above it
  tag = 'ice';
  if (o.i === 'cubes') {
    const n = t.clear ? 7 : 4,
      m = M('#eef8fb', { roughness: 0.1, transparent: true, opacity: 0.58, clearcoat: 1, depthWrite: false }),
      z = Math.min(0.36, r * 0.62);
    for (let i = 0; i < n; i++) {
      const up = i < 4,
        q = up ? z : z * 0.66,
        b = add(new THREE.Mesh(new THREE.BoxGeometry(q, q, q), m)),
        a = i * 2.4 + 0.6;
      b.userData.ice = 1;
      b.position.set(
        Math.cos(a) * r * 0.46,
        up ? (T0 && big > 0.05 ? y - capH - z * 0.3 : y + z * 0.12) : y - z * (1.05 + (i - 4) * 0.9),
        Math.sin(a) * r * 0.46,
      );
      b.rotation.set(k() * 0.8, k() * 3, k() * 0.8);
      b.renderOrder = 4;
      if (!up) {
        const h = lerp(y0 + full * 0.16, y0 + full * 0.8, (i - 4) / 2),
          R = inn(h) + 0.006 - q / 2,
          w = [0.5, 1.5, 2.5][i - 4];
        b.position.set(Math.cos(w) * R, h, Math.sin(w) * R);
        b.rotation.set(0, -w, 0);
        b.rotateX((k() - 0.5) * 0.9);
      }
    }
  }
  if (o.i === 'crushed' || slush) {
    const n = 46,
      m = M(slush ? mixc(o.L.at(-1)[0], '#ffffff', 0.25) : '#eef8fa', {
        roughness: slush ? 0.8 : 0.15,
        transparent: !slush,
        opacity: slush ? 1 : 0.72,
        flatShading: true,
      }),
      im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.085, 0), m, n),
      A = new THREE.Matrix4(),
      E = new THREE.Euler(),
      Q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) {
      const a = k() * 6.283,
        q = Math.sqrt(k()) * r * 0.9,
        h = (1 - q / r) * 0.16;
      E.set(k() * 3, k() * 3, 0);
      const s = 0.6 + k() * 0.9;
      A.compose(V(Math.cos(a) * q, y + h + 0.01, Math.sin(a) * q), Q.setFromEuler(E), V(s, s, s));
      im.setMatrixAt(i, A);
    }
    im.userData.ice = 1;
    if (!T0 || T0 === 'crema') {
      add(im);
      ys = y + 0.1;
    }
  }
  // what is dusted or strewn over it
  tag = 'dust';
  (o.d || []).forEach(([kind, c], j) => {
    const fine = ['cinnamon', 'cocoa', 'nutmeg', 'cardamom', 'sugar', 'salt', 'powder'].includes(kind),
      n = kind === 'drizzle' ? 0 : fine ? 70 : kind === 'shave' ? 18 : 38,
      geo = fine
        ? new THREE.IcosahedronGeometry(0.016, 0)
        : kind === 'shave'
          ? new THREE.BoxGeometry(0.13, 0.012, 0.035)
          : kind === 'coco'
            ? new THREE.BoxGeometry(0.12, 0.012, 0.03)
            : new THREE.DodecahedronGeometry(0.027, 0);
    if (n) {
      const im = new THREE.InstancedMesh(geo, M(c, { roughness: 0.85 }), n),
        A = new THREE.Matrix4(),
        E = new THREE.Euler(),
        Q = new THREE.Quaternion();
      for (let i = 0; i < n; i++) {
        const a = k() * 6.283,
          q = Math.sqrt(k()) * R * (fine ? 0.92 : 0.8);
        E.set(fine ? 0 : k() * 0.7, k() * 6, fine ? 0 : k() * 0.5);
        const s = 0.6 + k() * 0.8;
        A.compose(V(Math.cos(a) * q, on(q) + (fine ? 0 : 0.015), Math.sin(a) * q), Q.setFromEuler(E), V(s, s, s));
        im.setMatrixAt(i, A);
      }
      add(im);
    } else {
      const p = [];
      for (let i = 0; i <= 16; i++) {
        const u = (i / 16) * 2 - 1,
          q = Math.abs(u) * R * 0.8;
        p.push([u * R * 0.8, on(q) + 0.02, (i % 2 ? 1 : -1) * Math.sqrt(Math.max(0, 1 - u * u)) * R * 0.62]);
      }
      add(tube(p, 0.022, M(c, { roughness: 0.2, clearcoat: 1 }), 90));
    }
  });
  const rx = W.userData.rim;
  (o.x || []).forEach(([kind, name = '', w], j) => {
    const s = j ? -1 : 1;
    tag = 'x' + j;
    if (kind === 'stick') {
      const q = add(
        G(
          [0, 1].map((i) => {
            const c = cyl(0.045, 0.045, 1.35, M('#a3542a', { roughness: 0.85 }), (i - 0.5) * 0.07, 0, 0, 14);
            return c;
          }),
        ),
      );
      q.position.set(rx * 0.25, top - 0.72, 0.05);
      q.rotation.z = -0.42;
    } else if (kind === 'slice') {
      const c = { lime: ['#7fae3a', '#dbe8a8'], orange: ['#e8861e', '#f8c06a'], lemon: ['#eec52b', '#f9e88f'] }[w] || [
          '#eec52b',
          '#f9e88f',
        ],
        q = add(
          G(
            mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 36), M(c[0], { roughness: 0.5 })),
            mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.056, 36), M(c[1], { roughness: 0.35, clearcoat: 0.6 })),
            [0, 1, 2, 3].map((i) => {
              const b = mesh(new THREE.BoxGeometry(0.56, 0.06, 0.014), M('#fffbe6'));
              b.rotation.y = i * 0.785;
              return b;
            }),
          ),
        );
      q.rotation.x = Math.PI / 2;
      q.rotation.y = 0.1;
      q.position.set(s * rx * 0.93, top + 0.1, 0.06);
    } else if (kind === 'zest') {
      const c = { lime: '#7fae3a', orange: '#ea8a24', lemon: '#efc93a' }[w] || '#efc93a';
      add(
        tube(
          [
            [s * rx * 0.5, ys + 0.06, 0.1],
            [s * rx * 0.75, top + 0.12, 0.16],
            [s * rx * 1.02, top + 0.06, 0.04],
            [s * rx * 1.12, top - 0.18, -0.06],
            [s * rx * 1.02, top - 0.36, 0.05],
          ],
          0.034,
          M(c, { roughness: 0.5 }),
          40,
        ),
      );
    } else if (kind === 'mint' || kind === 'rue' || kind === 'leaf') {
      const m = M(kind === 'rue' ? '#7d9a6a' : '#4f8a3a', { roughness: 0.5, side: 2 });
      for (let i = 0; i < (kind === 'mint' ? 5 : 11); i++) {
        const L = add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), m)),
          a = i * 2.4,
          q = kind === 'mint' ? 0.1 : R * (0.2 + (i % 4) * 0.2);
        L.scale.set(kind === 'mint' ? 0.15 : 0.06, 0.018, kind === 'mint' ? 0.085 : 0.032);
        L.position.set(Math.cos(a) * q, on(q) + 0.05 + (i % 3) * 0.035, Math.sin(a) * q);
        L.rotation.set(0, -a, 0.45);
      }
      if (kind === 'rue')
        add(
          tube(
            [
              [-0.1, on(0), 0.1],
              [0.12, top + 0.1, 0],
              [0.3, top + 0.5, -0.1],
            ],
            0.016,
            m,
            12,
          ),
        );
    } else if (kind === 'jelly') {
      const m = M('#1b0a05', { roughness: 0.08, clearcoat: 1 });
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4,
          z = 0.17,
          h = lerp(y0 + 0.12, y0 + full * 0.66, (i + 0.5) / 22),
          b = add(new THREE.Mesh(new THREE.BoxGeometry(z, z, z), m)),
          R = inn(h) + 0.008 - z / 2;
        b.position.set(Math.cos(a) * R, h, Math.sin(a) * R);
        b.rotation.set(0, -a, 0);
        b.rotateX((k() - 0.5) * 1.1);
      }
    } else if (kind === 'coal') {
      for (let i = 0; i < 2; i++) {
        const b = add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 1), ember()));
        b.position.set(i ? 0.14 : -0.12, ys + 0.06, i ? -0.1 : 0.08);
        b.rotation.set(i, 1, 0);
      }
    } else if (kind === 'raisin') {
      const m = M('#2a1520', { roughness: 0.5 });
      for (let i = 0; i < 7; i++) {
        const a = k() * 6.28,
          q = Math.sqrt(k()) * R * 0.8,
          b = add(ball(0.055, m, Math.cos(a) * q, ys + 0.02, Math.sin(a) * q));
        b.scale.set(1.2, 0.7, 0.9);
      }
    } else if (kind === 'cheese') {
      const m = M('#f7e7bd', { roughness: 0.5 });
      for (let i = 0; i < 4; i++) {
        const a = i * 1.6,
          b = add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.2), m));
        b.position.set(Math.cos(a) * R * 0.45, ys + 0.03, Math.sin(a) * R * 0.45);
        b.rotation.y = a;
      }
    }
  });
  tag = 'r';
  if (o.r) {
    const m = M(o.r === 'salt' ? '#ffffff' : '#fff6e2', { roughness: 1 }),
      n = 90,
      im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.022, 0), m, n),
      A = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283,
        z = 0.7 + k() * 0.8;
      A.makeScale(z, z, z).setPosition(
        Math.cos(a) * (rx - 0.01 + (k() - 0.5) * 0.03),
        top + 0.012 - k() * 0.07,
        Math.sin(a) * (rx - 0.01 + (k() - 0.5) * 0.03),
      );
      im.setMatrixAt(i, A);
    }
    add(im);
  }
  tag = 'st';
  if (o.st) {
    const m = add(
      cyl(0.035, 0.035, top + 0.75, M(o.v === 'bottle' ? '#f2ead8' : '#c8452f', { roughness: 0.4 }), 0, 0, 0, 14),
    );
    m.position.set(-rx * 0.3, (top + 0.75) / 2 + y0 * 0.5 + 0.02, -0.08);
    m.rotation.z = 0.17;
  }
  tag = 'lid';
  if (t.lid && !o.open) {
    const q = M('#3a2013', { roughness: 0.5 });
    D.forEach((m) => {
      m.visible = false;
    });
    const l = G(
      cyl(rx + 0.03, rx + 0.035, 0.1, q, 0, top - 0.02),
      cyl(rx - 0.06, rx - 0.02, 0.09, q, 0, top + 0.08),
      mesh(new THREE.BoxGeometry(0.16, 0.02, 0.05), M('#1d0f08'), 0, top + 0.18, rx * 0.55),
    );
    add(l);
  }
  // the brewing game fills the cup bit by bit: am holds how much of each layer is in, 0 to 1
  const yF = y0 + full,
    cold = D.filter((m) => m.userData.part === 'ice');
  cold.forEach((m) => {
    m.userData.home = m.position.clone();
  });
  const set = (am) => {
    let z = y0;
    const done = am.every((a) => Math.abs(a - 1) < 0.02);
    lay.forEach((l, i) => {
      const h = l.h * am[i],
        on = h > 0.004;
      l.m.visible = on;
      if (on && Math.abs(h - (l.now ?? -9)) + Math.abs(z - (l.at ?? -9)) > 0.0015) {
        const n = band(inn, z, z + h, l.m.material);
        l.m.geometry.dispose();
        l.m.geometry = n.geometry;
        l.m.position.y = z + h / 2;
        l.now = h;
        l.at = z;
      }
      l.m.children.forEach((q) => {
        q.visible = done;
      });
      z += h;
    });
    cold.forEach((m) => {
      const H = m.userData.home,
        dy = Math.min(0, z - yF);
      if (m.isInstancedMesh) {
        const Y = Math.max(y0 + 0.04, yF + dy),
          q = Math.min(1, inn(Y) / inn(yF));
        m.position.y = Y - yF * 1;
        m.scale.set(q, 1, q);
      } else {
        const Y = Math.max(y0 + 0.16 + (m.userData.up || 0), H.y + dy),
          q = Math.min(1, inn(Y) / inn(Math.min(H.y, top)));
        m.position.set(H.x * q, Y, H.z * q);
      }
    });
    return z;
  };
  const s = o.s || 1;
  g.scale.setScalar(s);
  const w = new THREE.Group();
  w.add(g);
  Object.assign(w.userData, {
    lay,
    set,
    tall: top,
    at: (y) => (top - 0.04 - y0) / (full || 1),
    base: y0,
    full,
    rad: (z) => inn(z) + 0.045,
    top: top * s,
    dress: D,
    o,
    inner: g,
    s,
    wide: W.userData.wide * s,
    main: W.userData.main,
    body: W,
  });
  return w;
}
