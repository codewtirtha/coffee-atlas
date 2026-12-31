// What grows beside the coffee: palms, pines, bamboo, enset, maize, tea and other crops, each one
// unit tall and baked into one mesh.
// Which of them stand on a farm comes from the researched look of the region (field pl in
// data/research).
import { THREE, clamp, lerp, rng } from '../engine/core.js';
import { Baker, V, col, h2, seat, once, Q, ballOf, shadeTree, farTree } from './plants.js';

const TAU = Math.PI * 2,
  UP = V(0, 1, 0),
  M = () => new THREE.Matrix4(),
  flat = [0.2, 0.2],
  quad = () => once('quad', () => new THREE.PlaneGeometry(1, 1, 1, 1));
// kind: [name for the notebook, height in metres from, to, a field crop]
export const NB = {
  enset: ['Enset, the false banana', 3.8, 5.2],
  banana: ['Bananas', 3.6, 4.8],
  waxpalm: ['Wax palms', 24, 34],
  oilpalm: ['Oil palms', 7, 10],
  coco: ['Coconut palms', 9, 13],
  datepalm: ['Date palms', 7, 10],
  betel: ['Areca palms', 9, 12],
  palm: ['Palms', 7, 10],
  pine: ['Pines', 12, 18],
  cypress: ['Cypress and juniper', 7, 11],
  bamboo: ['Bamboo', 7, 10],
  euca: ['Eucalyptus', 14, 20],
  grevillea: ['Silver oak', 8, 11],
  albizia: ['Albizia and Cordia', 7, 9.5],
  inga: ['Inga trees', 5.5, 7.5],
  acacia: ['Acacia', 3.6, 5],
  temp: ['Broadleaf trees', 7, 10],
  cacao: ['Cocoa', 3.6, 4.8],
  citrus: ['Citrus trees', 3, 4],
  papaya: ['Papaya', 3.2, 4.6],
  mango: ['Fruit trees', 6, 8.5],
  rubber: ['Rubber trees', 10, 14],
  fern: ['Tree ferns', 3.2, 5],
  pepper: ['Pepper vines', 6.5, 9],
  forest: ['Forest trees', 8, 12],
  maize: ['Maize', 1.9, 2.4, 1],
  cane: ['Sugar cane', 2.5, 3.3, 1],
  cassava: ['Cassava', 1.5, 2, 1],
  taro: ['Taro and yams', 0.8, 1.2, 1],
  pineapple: ['Pineapples', 0.7, 0.9, 1],
  tea: ['Tea', 0.8, 1, 1],
  rice: ['Rice', 0.55, 0.7, 1],
  spice: ['Cardamom and spices', 1.6, 2.3, 1],
  qat: ['Khat', 1.7, 2.3, 1],
  beans: ['Beans and roots', 0.45, 0.6, 1],
};

// a leaf that arches out from c in direction a: up is how steeply it leaves the stem, sag how far
// it falls
function arc(
  B,
  c,
  a,
  { L, up, sag, out = 0.55, w, seg = 7, rect = Q.banana, tone, fold = 0.5, from, k = 0.5, twist = 0, prof },
) {
  const p = [],
    u = [],
    f = [],
    dx = Math.cos(a),
    dz = Math.sin(a);
  for (let j = 0; j <= seg; j++) {
    const t = j / seg,
      W = w * (prof ? prof(t) : Math.sin(Math.PI * (0.14 + t * 0.82))),
      h = L * (t * Math.sin(up) - t * t * sag),
      o = L * t * (Math.cos(up) * 0.62 + out * (0.4 + t * 0.6)),
      tw = twist * t;
    for (const e of [-1, 0, 1]) {
      p.push(c.x + dx * o - dz * e * W, c.y + h - Math.abs(e) * W * fold + e * tw * W, c.z + dz * o + dx * e * W);
      u.push(0.5 + e * 0.47, 0.03 + t * 0.94);
    }
  }
  for (let j = 0; j < seg; j++)
    for (const e of [0, 1]) {
      const q = j * 3 + e;
      f.push(q, q + 3, q + 1, q + 3, q + 4, q + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setIndex(f);
  g.computeVertexNormals();
  const N = g.attributes.normal;
  for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i));
  B.add(g, M(), tone, { rect, from: from || V(c.x, c.y - 0.25, c.z), k });
}
const spray = (B, p, d, n, s, tone, rect, from, k = 0.8) => {
  const m = M();
  seat(p, d, n, s, m);
  B.add(quad(), m, tone, { rect, from, k });
};
const ball = (B, x, y, z, sx, sy, sz, c, o = {}) => {
  const m = M().makeScale(sx, sy, sz).setPosition(x, y, z);
  B.add(ballOf(o.d ?? 1), m, col(c), { uv: flat, shade: o.shade });
};
const mixc = (a, b, k) => col(a).lerp(col(b), k);

// palms: trunk height, radius, colours, lean, number and length of fronds, their colours, fruit
const PALM = {
  waxpalm: {
    t: 0.9,
    r: [0.0075, 0.0055],
    c: ['#b9b3a2', '#dcd7c8'],
    ring: 1,
    n: 22,
    L: 0.125,
    w: 0.028,
    up: 1.2,
    sag: 0.75,
    g: ['#3f6b4a', '#7fa07a'],
  },
  coco: {
    t: 0.74,
    r: [0.022, 0.013],
    c: ['#7f705b', '#a39680'],
    lean: 0.2,
    n: 22,
    L: 0.34,
    w: 0.066,
    up: 1.05,
    sag: 1.0,
    g: ['#4a7d2c', '#a3b84a'],
    nut: ['#8f9a3c', 7, 0.026],
  },
  oilpalm: {
    t: 0.4,
    r: [0.052, 0.046],
    c: ['#4d4032', '#6f5f48'],
    n: 34,
    L: 0.5,
    w: 0.08,
    up: 1.25,
    sag: 1.0,
    g: ['#27521f', '#6b9438'],
    nut: ['#8f2f1c', 5, 0.034],
  },
  datepalm: {
    t: 0.62,
    r: [0.03, 0.027],
    c: ['#6f5a42', '#94795a'],
    n: 30,
    L: 0.34,
    w: 0.05,
    up: 1.35,
    sag: 0.95,
    g: ['#5f7a58', '#9db088'],
    nut: ['#c8752a', 6, 0.03],
  },
  betel: {
    t: 0.82,
    r: [0.0095, 0.0075],
    c: ['#a7ab94', '#7f9a58'],
    ring: 1,
    n: 10,
    L: 0.2,
    w: 0.045,
    up: 1.25,
    sag: 0.85,
    g: ['#2f6a2c', '#7fa544'],
  },
};
function palms(kind, lite) {
  const K = PALM[kind],
    B = new Baker(),
    r = rng(kind.length * 7 + 3),
    lean = K.lean || 0,
    T = (t) => V(Math.sin(t * 1.5) * lean * 0.9 - t * lean * 0.15, t * K.t, Math.sin(t * 2) * 0.008);
  B.limb(
    T,
    K.r[0],
    K.r[1],
    lite ? 3 : 22,
    lite ? 4 : 8,
    col(K.c[0]),
    col(K.c[1]),
    Q.bark,
    lite ? 0 : K.ring ? 0.16 : 0.07,
  );
  const c = T(1),
    n = lite ? Math.round(K.n * 0.5) : K.n;
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996,
      k = i / n;
    arc(B, c, a, {
      L: K.L * (0.88 + r() * 0.24),
      up: K.up - k * 1.55,
      sag: K.sag * (0.75 + r() * 0.4),
      w: K.w * (lite ? 1.6 : 1.25),
      rect: Q.frond,
      prof: () => 1,
      seg: lite ? 3 : 7,
      tone: mixc(K.g[0], K.g[1], r() * 0.85).multiplyScalar(1 - k * 0.18),
      fold: 0.55,
      k: 0.45,
    });
  }
  if (K.nut && !lite)
    for (let i = 0; i < K.nut[1]; i++) {
      const a = i * 2.4 + 0.4,
        q = K.nut[2] * 1.5;
      ball(
        B,
        c.x + Math.cos(a) * q,
        c.y - K.nut[2] * (1.1 + r()),
        c.z + Math.sin(a) * q,
        K.nut[2],
        K.nut[2] * 1.15,
        K.nut[2],
        K.nut[0],
      );
    }
  return B.done();
}
function enset(lite) {
  // a stout reddish false stem and huge upright leaves
  const B = new Baker(),
    r = rng(21),
    n = lite ? 7 : 13;
  B.limb(
    (t) => V(Math.sin(t * 2) * 0.008, t * 0.3, 0),
    0.08,
    0.052,
    lite ? 2 : 9,
    lite ? 6 : 12,
    col('#6f4a34'),
    col('#8aa04e'),
    Q.bark,
    lite ? 0 : 0.04,
  );
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996,
      k = i / n;
    arc(B, V(Math.cos(a) * 0.02, 0.27, Math.sin(a) * 0.02), a, {
      L: 0.72 - k * 0.16 + r() * 0.05,
      up: 1.46 - k * 0.75,
      sag: 0.2 + k * 0.62,
      out: 0.42,
      w: 0.098 - k * 0.012,
      seg: lite ? 3 : 10,
      tone: mixc('#5d9434', '#a5cc58', r() * 0.7).multiplyScalar(1 - k * 0.15),
      fold: 0.35,
      k: 0.4,
      prof: (t) => Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.9)) ** 0.62 * (t < 0.12 ? 0.25 + t * 6 : 1),
    });
  }
  return B.done();
}
function pine(lite) {
  // a bare lower trunk, then whorls of drooping branches full of needles
  const B = new Baker(),
    r = rng(33),
    bk = col('#7a5a42');
  B.limb(
    (t) => V(Math.sin(t * 3) * 0.006, t * 0.97, 0),
    0.021,
    0.004,
    lite ? 3 : 12,
    lite ? 4 : 8,
    col('#5d4433'),
    bk,
    Q.bark,
    lite ? 0 : 0.06,
  );
  const G = ['#1f4229', '#37603a', '#6b8c50'].map(col),
    tiers = lite ? 6 : 13;
  for (let j = 0; j < tiers; j++) {
    const t = j / (tiers - 1),
      y = 0.3 + t * 0.64,
      R = 0.185 * (1 - t) ** 0.75 * (0.55 + 0.45 * Math.min(1, t * 5 + 0.4)) + 0.022,
      n = lite ? 5 : 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + j * 1.1 + r() * 0.4,
        L = R * (0.8 + r() * 0.4),
        e = V(Math.cos(a), 0, Math.sin(a));
      if (!lite)
        B.limb(
          (q) => V(e.x * L * q, y + L * 0.12 * Math.sin(q * 3) - L * 0.2 * q * q, e.z * L * q),
          0.0035,
          0.001,
          3,
          3,
          bk,
          bk,
          Q.bark,
        );
      for (let k = lite ? 1 : 0; k < 3; k++) {
        const q = 0.3 + k * 0.32,
          p = V(e.x * L * q, y - L * 0.16 * q * q + 0.006, e.z * L * q),
          s = L * (lite ? 1.0 : 0.72) + 0.012;
        spray(
          B,
          p,
          V(e.x + (r() - 0.5) * 0.5, -0.12, e.z + (r() - 0.5) * 0.5),
          V((r() - 0.5) * 0.7, 1, (r() - 0.5) * 0.7),
          s,
          G[Math.floor(r() * 2.6)].clone().multiplyScalar(0.78 + t * 0.4),
          Q.feather,
          V(0, y - 0.1, 0),
          0.75,
        );
      }
    }
  }
  spray(B, V(0, 0.96, 0), V(0, 1, 0), V(1, 0.2, 0), 0.07, G[2], Q.feather, V(0, 0.8, 0));
  return B.done();
}
function cypress(lite) {
  const B = new Baker(),
    r = rng(17),
    C = ['#23402a', '#38592f', '#668049'].map(col),
    W = (t) => 0.098 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) ** 0.8 + 0.006;
  B.limb((t) => V(0, t * 0.2, 0), 0.022, 0.018, 2, 6, col('#5f4a38'), col('#7a624c'), Q.bark);
  B.limb((t) => V(0, 0.09 + t * 0.87, 0), 0.075, 0.004, lite ? 4 : 9, lite ? 6 : 10, C[0], C[1], flat);
  const n = lite ? 46 : 330;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      a = i * 2.39996,
      R = W(t),
      y = 0.1 + t * 0.87;
    spray(
      B,
      V(Math.cos(a) * R * 0.8, y, Math.sin(a) * R * 0.8),
      V(Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35),
      V(Math.cos(a), 0.25, Math.sin(a)),
      (lite ? 0.15 : 0.085) * (1.15 - t * 0.4),
      C[r() < 0.5 ? 1 : r() < 0.7 ? 0 : 2].clone().multiplyScalar(0.8 + r() * 0.35),
      Q.feather,
      V(0, y - 0.06, 0),
      0.85,
    );
  }
  return B.done();
}
function bamboo(lite) {
  // a clump of canes that lean out and nod
  const B = new Baker(),
    r = rng(41),
    n = lite ? 7 : 19;
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996,
      d = 0.012 + Math.sqrt(i / n) * 0.075,
      H = 0.7 + r() * 0.28,
      lean = 0.1 + r() * 0.22,
      P = (t) => V(Math.cos(a) * (d + lean * t * t * t), H * (t - t ** 4 * 0.16), Math.sin(a) * (d + lean * t * t * t)),
      g = mixc('#6f8a3a', '#b5b45c', r());
    B.limb(P, 0.0085, 0.002, lite ? 3 : 12, lite ? 3 : 6, g.clone().multiplyScalar(0.85), g, flat, lite ? 0 : 0.14);
    const L = lite ? 4 : 15;
    for (let k = 0; k < L; k++) {
      const t = 0.42 + (k / L) * 0.58,
        p = P(t),
        w = r() * TAU;
      spray(
        B,
        p.clone().add(V(Math.cos(w) * 0.03, 0, Math.sin(w) * 0.03)),
        V(Math.cos(w), -0.35, Math.sin(w)),
        V((r() - 0.5) * 0.8, 1, (r() - 0.5) * 0.8),
        (lite ? 0.22 : 0.13) * (1.1 - t * 0.4),
        mixc('#4a7a2c', '#a9c25a', r()),
        Q.feather,
        V(0, p.y - 0.3, 0),
        0.6,
      );
    }
  }
  return B.done();
}
function papaya(lite) {
  const B = new Baker(),
    r = rng(8),
    T = (t) => V(Math.sin(t * 2) * 0.012, t * 0.7, 0);
  B.limb(T, 0.026, 0.02, lite ? 2 : 14, lite ? 4 : 8, col('#8d8268'), col('#9aa06a'), Q.bark, lite ? 0 : 0.07);
  const c = T(1),
    n = lite ? 8 : 17;
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996,
      up = 1.2 - (i / n) * 1.25,
      L = 0.2 + r() * 0.06,
      e = V(
        c.x + Math.cos(a) * L * (Math.cos(up) * 0.8 + 0.2),
        c.y + Math.sin(up) * L * 0.9,
        c.z + Math.sin(a) * L * (Math.cos(up) * 0.8 + 0.2),
      );
    if (!lite)
      B.limb(
        (t) =>
          c
            .clone()
            .lerp(e, t)
            .add(V(0, Math.sin(t * 3.1) * 0.02, 0)),
        0.0045,
        0.003,
        4,
        4,
        col('#a8b86a'),
        col('#8fae50'),
        flat,
      );
    spray(
      B,
      e,
      V(Math.cos(a), -0.35, Math.sin(a)),
      V(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4),
      0.2,
      mixc('#3f7a2f', '#8bb04a', r()),
      Q.broad,
      V(c.x, c.y - 0.2, c.z),
      0.6,
    );
  }
  if (!lite)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      ball(
        B,
        c.x + Math.cos(a) * 0.036,
        c.y - 0.035 - i * 0.013,
        c.z + Math.sin(a) * 0.036,
        0.022,
        0.036,
        0.022,
        i < 3 ? '#e0a23a' : '#7f9a3c',
      );
    }
  return B.done();
}
function fern(lite) {
  const B = new Baker(),
    r = rng(13),
    T = (t) => V(Math.sin(t * 2) * 0.02, t * 0.62, 0);
  B.limb(T, 0.04, 0.03, lite ? 2 : 14, lite ? 5 : 9, col('#2f261f'), col('#5a4636'), Q.bark, lite ? 0 : 0.12);
  const c = T(1),
    n = lite ? 11 : 22;
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996,
      k = i / n;
    arc(B, c, a, {
      L: 0.46 + r() * 0.06,
      up: 1.15 - k * 0.75,
      sag: 0.78,
      w: 0.105,
      rect: Q.frond,
      prof: () => 1,
      seg: lite ? 3 : 7,
      tone: mixc('#3f7a2c', '#96be4a', r() * 0.8),
      fold: 0.25,
      k: 0.5,
    });
  }
  return B.done();
}

// ---- field crops, seen in rows
function maize(lite) {
  const B = new Baker(),
    r = rng(5),
    n = lite ? 1 : 3;
  for (let s = 0; s < n; s++) {
    const x = n > 1 ? Math.cos(s * 2.1) * 0.11 : 0,
      z = n > 1 ? Math.sin(s * 2.1) * 0.11 : 0,
      H = 0.82 + r() * 0.1,
      P = (t) => V(x + Math.sin(t * 2 + s) * 0.01, t * H, z);
    B.limb(P, 0.013, 0.007, lite ? 2 : 7, lite ? 3 : 6, col('#7d9440'), col('#a8b85c'), flat, lite ? 0 : 0.08);
    const L = lite ? 6 : 9;
    for (let i = 0; i < L; i++) {
      const a = (i % 2) * Math.PI + s + (r() - 0.5) * 0.7,
        y = 0.12 + (i / L) * 0.66;
      arc(B, P(y / H), a, {
        L: 0.36 - Math.abs(0.5 - i / L) * 0.12,
        up: 1.15,
        sag: 0.95,
        w: 0.024,
        seg: lite ? 3 : 7,
        tone: mixc('#3f7a2a', '#8db848', r() * 0.8),
        fold: 0.2,
        k: 0.35,
      });
    }
    for (let k = 0; k < (lite ? 2 : 6); k++) {
      const a = k * 1.05;
      B.limb(
        (t) => V(x + Math.cos(a) * t * 0.05, H + t * 0.13, z + Math.sin(a) * t * 0.05),
        0.0045,
        0.0015,
        2,
        3,
        col('#c9a85a'),
        col('#e0c67c'),
        flat,
      );
    }
    if (!lite) {
      m1(B, x + 0.018, 0.44, z);
      m1(B, x - 0.016, 0.36, z + 0.008);
    }
  }
  return B.done();
}
const m1 = (B, x, y, z) => {
  ball(B, x, y, z, 0.017, 0.058, 0.017, '#a9b85a');
  ball(B, x, y + 0.058, z, 0.009, 0.018, 0.009, '#8a4f28', { d: 0 });
};
function cane(lite, wide) {
  const B = new Baker(),
    r = rng(9),
    n = lite ? 4 : 10;
  for (let s = 0; s < n; s++) {
    const a0 = s * 2.4,
      d = Math.sqrt(s / n) * 0.11,
      x = Math.cos(a0) * d,
      z = Math.sin(a0) * d,
      H = 0.48 + r() * 0.16,
      le = 0.06 + r() * 0.06,
      P = (t) => V(x + Math.cos(a0) * le * t * t, t * H, z + Math.sin(a0) * le * t * t);
    B.limb(
      P,
      wide ? 0.008 : 0.011,
      wide ? 0.006 : 0.009,
      lite ? 2 : 8,
      lite ? 3 : 5,
      col(wide ? '#5f8a3a' : '#9a8a4a'),
      col(wide ? '#7fa84a' : '#a9b45c'),
      flat,
      lite ? 0 : 0.1,
    );
    const c = P(1),
      L = lite ? 4 : 6;
    for (let i = 0; i < L; i++)
      arc(B, wide ? P(0.25 + (i / L) * 0.75) : c, i * 2.4 + s, {
        L: 0.44 + r() * 0.1,
        up: 1.35 - i * 0.12,
        sag: 0.62 + r() * 0.3,
        out: 0.4,
        w: wide ? 0.042 : 0.015,
        seg: lite ? 3 : 6,
        tone: mixc(wide ? '#2f6f2c' : '#5f8f34', wide ? '#7fb04a' : '#b5cc62', r()),
        fold: 0.2,
        k: 0.35,
      });
  }
  return B.done();
}
function cassava(lite) {
  const B = new Baker(),
    r = rng(11),
    n = lite ? 2 : 4;
  for (let s = 0; s < n; s++) {
    const a = s * 2.2,
      P = (t) => V(Math.cos(a) * (0.03 + t * 0.13), t * (0.62 + s * 0.03), Math.sin(a) * (0.03 + t * 0.13));
    B.limb(P, 0.012, 0.007, lite ? 2 : 7, lite ? 3 : 5, col('#8a6f58'), col('#a5654a'), flat, lite ? 0 : 0.08);
    for (let i = 0; i < (lite ? 5 : 12); i++) {
      const w = i * 2.4,
        t = 0.55 + (i / 12) * 0.5,
        p = P(Math.min(1, t)),
        L = 0.13 + r() * 0.06,
        e = p.clone().add(V(Math.cos(w) * L, 0.05 + r() * 0.06, Math.sin(w) * L));
      if (!lite) B.limb((q) => p.clone().lerp(e, q), 0.0028, 0.002, 2, 3, col('#b5563f'), col('#a8763f'), flat);
      spray(
        B,
        e,
        V(Math.cos(w), -0.25, Math.sin(w)),
        V(Math.cos(w) * 0.3, 1, Math.sin(w) * 0.3),
        lite ? 0.26 : 0.19,
        mixc('#2f6a2c', '#7fa848', r()),
        Q.broad,
        V(0, 0.3, 0),
        0.5,
      );
    }
  }
  return B.done();
}
function taro(lite) {
  const B = new Baker(),
    r = rng(15),
    n = lite ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      L = 0.26 + r() * 0.12,
      H = 0.52 + r() * 0.28 - i * 0.02,
      e = V(Math.cos(a) * L, H, Math.sin(a) * L);
    B.limb(
      (t) => V(e.x * t * t, H * t, e.z * t * t),
      0.012,
      0.007,
      lite ? 2 : 5,
      lite ? 3 : 5,
      col('#7d5a5a'),
      col('#8fae58'),
      flat,
    );
    arc(B, e.clone().addScaledVector(V(Math.cos(a), 0, Math.sin(a)), -0.07), a, {
      L: 0.4,
      up: -0.1,
      sag: 0.55,
      out: 0.5,
      w: 0.135,
      seg: lite ? 3 : 7,
      tone: mixc('#2f6f34', '#7db24e', r()),
      fold: -0.12,
      k: 0.5,
      prof: (t) => Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78)) ** 0.8 * (1 - t * 0.35),
    });
  }
  return B.done();
}
function pineapple(lite) {
  const B = new Baker(),
    r = rng(19),
    n = lite ? 9 : 24;
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996,
      k = i / n;
    arc(B, V(0, 0.06, 0), a, {
      L: 0.7 - k * 0.18,
      up: 1.35 - k * 0.95,
      sag: 0.25 + k * 0.35,
      out: 0.42,
      w: 0.034,
      seg: lite ? 2 : 5,
      tone: mixc('#5a8060', '#9db98a', r() * 0.8),
      fold: -0.6,
      k: 0.4,
      prof: (t) => 1 - t * 0.92,
    });
  }
  if (!lite) {
    ball(B, 0, 0.5, 0, 0.078, 0.125, 0.078, '#c98a34', {
      d: 2,
      shade: (v) => 0.7 + h2(Math.round(v.x * 90), Math.round(v.y * 60), 4) * 0.6,
    });
    for (let i = 0; i < 11; i++)
      arc(B, V(0, 0.6, 0), i * 2.4, {
        L: 0.2,
        up: 1.4 - i * 0.07,
        sag: 0.3,
        w: 0.016,
        seg: 3,
        tone: col('#7fa55a'),
        prof: (t) => 1 - t * 0.9,
      });
  }
  return B.done();
}
function tea(lite) {
  const B = new Baker(),
    r = rng(23),
    m = M().makeScale(0.56, 0.4, 0.47).setPosition(0, 0.46, 0);
  B.add(ballOf(lite ? 1 : 2), m, col('#1f3d1b'), { uv: flat });
  const n = lite ? 30 : 210;
  for (let i = 0; i < n; i++) {
    const h = 1 - ((i + 0.5) / n) * 1.55,
      a = i * 2.39996,
      e = Math.sqrt(1 - Math.min(1, h * h)) * (0.94 + r() * 0.1),
      y = 0.46 + clamp(h, -1, 0.86) * 0.46,
      nn = V(Math.cos(a) * e, h * 1.1, Math.sin(a) * e);
    spray(
      B,
      V(Math.cos(a) * e * 0.6, y, Math.sin(a) * e * 0.5),
      V(r() - 0.5, 0.5 + h * 0.4, r() - 0.5),
      nn,
      lite ? 0.34 : 0.17,
      h > 0.42 ? mixc('#5f9a34', '#c3dd66', r()) : mixc('#274f22', '#4f8230', r()),
      Q.broad,
      V(0, 0.2, 0),
      0.8,
    );
  }
  return B.done();
}
function rice(lite) {
  const B = new Baker(),
    r = rng(27),
    n = lite ? 9 : 26;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      d = Math.sqrt(i / n) * 0.16;
    arc(B, V(Math.cos(a) * d, 0, Math.sin(a) * d), a, {
      L: 0.92 + r() * 0.12,
      up: 1.45 - r() * 0.15,
      sag: 0.16 + r() * 0.22,
      out: 0.3,
      w: 0.014,
      seg: lite ? 2 : 4,
      tone: mixc('#7fb23c', '#d3d766', r()),
      prof: (t) => 1 - t * 0.85,
      k: 0.3,
    });
  }
  return B.done();
}
function qat(lite) {
  const B = new Baker(),
    r = rng(29),
    n = lite ? 4 : 8;
  for (let s = 0; s < n; s++) {
    const a = s * 2.4,
      P = (t) =>
        V(Math.cos(a) * (0.02 + t * 0.15), t * (0.78 + r() * 0.001 + (s % 3) * 0.07), Math.sin(a) * (0.02 + t * 0.15));
    B.limb(P, 0.011, 0.004, lite ? 2 : 6, lite ? 3 : 5, col('#8a7560'), col('#8f5a44'), flat);
    for (let i = 0; i < (lite ? 5 : 17); i++) {
      const t = 0.22 + (i / 17) * 0.78,
        p = P(lite ? 0.3 + i * 0.17 : t),
        w = r() * TAU;
      spray(
        B,
        p.add(V(Math.cos(w) * 0.05, 0, Math.sin(w) * 0.05)),
        V(Math.cos(w), 0.5, Math.sin(w)),
        V(Math.cos(w) * 0.5, 1, Math.sin(w) * 0.5),
        lite ? 0.26 : 0.15,
        t > 0.85 ? mixc('#8f4a34', '#a8b04a', r()) : mixc('#2f5f2c', '#7f9f46', r()),
        Q.broad,
        V(0, 0.2, 0),
        0.6,
      );
    }
  }
  return B.done();
}
function beans(lite) {
  const B = new Baker(),
    r = rng(31);
  for (let i = 0; i < (lite ? 7 : 34); i++) {
    const a = i * 2.4,
      d = Math.sqrt(i / 34) * 0.55,
      h = 0.35 + r() * 0.5;
    if (!lite)
      B.limb(
        (t) => V(Math.cos(a) * d * t, h * t, Math.sin(a) * d * t),
        0.01,
        0.006,
        2,
        3,
        col('#7f9a4a'),
        col('#8fae50'),
        flat,
      );
    spray(
      B,
      V(Math.cos(a) * (lite ? 0.3 : d), h, Math.sin(a) * (lite ? 0.3 : d)),
      V(Math.cos(a), 0.2, Math.sin(a)),
      V(Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3),
      lite ? 0.8 : 0.42,
      mixc('#3f7a34', '#8fbb52', r()),
      Q.broad,
      V(0, 0, 0),
      0.5,
    );
  }
  return B.done();
}

const MAKE = {
  enset,
  pine,
  cypress,
  bamboo,
  papaya,
  fern,
  maize,
  cane,
  spice: (l) => cane(l, 1),
  cassava,
  taro,
  pineapple,
  tea,
  rice,
  qat,
  beans,
};
export function neighbour(kind, lite) {
  return MAKE[kind]
    ? once('nb' + kind + (lite ? 1 : 0), () => MAKE[kind](lite))
    : PALM[kind]
      ? once('nb' + kind + (lite ? 1 : 0), () => palms(kind, lite))
      : shadeTree(kind, lite);
}
export const OWN = (k) => !!(MAKE[k] || PALM[k]); // drawn here, not by the crown kit of plants.js
export const crown = (k, i, fine) => farTree(k, i, fine);
