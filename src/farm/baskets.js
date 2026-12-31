// What cherries are picked into. The kind and colour come from the researched look of the harvest
// in each country (field farm in data/research).
// Every container has about the same opening, so picked cherries land inside. RIM is the height at
// which they come to rest.
import { THREE, clamp } from '../engine/core.js';
import { Baker, V, col, fbm } from './plants.js';

const TAU = Math.PI * 2,
  UV = [0.5, 0.01],
  M = () => new THREE.Matrix4(),
  dk = (c, k = 0.72) => col(c).multiplyScalar(k),
  lt = (c, k = 0.3) => col(c).lerp(col('#fff'), k);
export const RIM = {
  basket: 0.36,
  waist: 0.27,
  back: 0.52,
  bucket: 0.34,
  tub: 0.22,
  sack: 0.36,
  cloth: 0.05,
  sling: 0.12,
  bilum: 0.24,
};
// how far from the middle they roll
export const REACH = { cloth: 0.62, tub: 0.4, sling: 0.3, bilum: 0.28, back: 0.28 };

function lathe(B, P, n, c, wob = 0, seed = 1) {
  // P: [radius, height] from the bottom up
  const p = [],
    f = [];
  P.forEach(([r, y], j) => {
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU,
        k = 1 + (wob ? (fbm(Math.cos(a) * 1.6 + 9 + seed, Math.sin(a) * 1.6 + 9 + y * 2.4, 64, seed) - 0.5) * wob : 0);
      p.push(
        Math.cos(a) * r * k,
        y +
          (wob
            ? (fbm(Math.cos(a) * 1.2 + 5, Math.sin(a) * 1.2 + 5, 64, seed + 3) - 0.5) * wob * 0.3 * clamp(y * 4)
            : 0),
        Math.sin(a) * r * k,
      );
    }
    if (j)
      for (let i = 0; i < n; i++) {
        const a = (j - 1) * (n + 1) + i,
          b = a + n + 1;
        f.push(a, b, a + 1, b, b + 1, a + 1);
      }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  g.setIndex(f);
  g.computeVertexNormals();
  B.add(g, M(), c, { uv: UV });
}
const ring = (B, r, y, t, c, n = 44) => {
  const g = new THREE.TorusGeometry(r, t, 7, n);
  g.rotateX(Math.PI / 2);
  B.add(g, M().makeTranslation(0, y, 0), c, { uv: UV });
};
const strap = (B, P, c, w = 0.022) => B.limb(P, w, w, 22, 5, c, c, UV);
function weave(B, c, r0, bulge, h, rows, ribs, band) {
  // a round basket: hoops through upright ribs
  const K = [col(c), dk(c, 0.8), lt(c, 0.28)],
    R = (t) => r0 + Math.sin(t * 1.5) * bulge,
    y = (t) => 0.035 + t * (h - 0.05);
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    ring(B, R(t), y(t), (h / rows) * 0.74, band && i === band ? dk(band === 9 ? c : '#7a3a1c', 1) : K[i % 3]);
  }
  for (let i = 0; i < ribs; i++) {
    const a = (i / ribs) * TAU;
    B.limb(
      (t) => {
        const q = R(t) + (i % 2 ? 0.022 : -0.012);
        return V(Math.cos(a) * q, t * h, Math.sin(a) * q);
      },
      0.016,
      0.016,
      6,
      5,
      K[1],
      K[0],
      UV,
    );
  }
  const d = new THREE.CylinderGeometry(r0 * 0.97, r0 * 0.97, 0.04, 30);
  B.add(d, M().makeTranslation(0, 0.03, 0), K[1], { uv: UV });
}
function sheet(B, w, d, c, f, stripe) {
  const n = 34,
    g = new THREE.PlaneGeometry(w, d, n, n);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position,
    k = new Float32Array(p.count * 3),
    a = col(c),
    b = stripe ? col(stripe) : dk(c, 0.8);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      y = f((x / w) * 2, (z / d) * 2);
    p.setXYZ(i, x * (1 - clamp(y) * 0.18), y, z * (1 - clamp(y) * 0.18));
    const s =
      (Math.abs((x / w) * 2) > 0.86 && Math.abs((x / w) * 2) < 0.93) ||
      (Math.abs((z / d) * 2) > 0.84 && Math.abs((z / d) * 2) < 0.91);
    (s ? b : a).toArray(k, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(k, 3));
  g.computeVertexNormals();
  B.add(g, M(), col('#fff'), { uv: UV });
}

const KIND = {
  basket(B, c) {
    weave(B, c, 0.33, 0.17, 0.56, 12, 26, 7);
    B.limb(
      (t) => V(Math.cos(t * Math.PI) * 0.5, 0.55 + Math.sin(t * Math.PI) * 0.42, 0),
      0.028,
      0.028,
      18,
      7,
      col(c),
      col(c),
      UV,
    );
  },
  waist(B, c) {
    weave(B, c, 0.34, 0.14, 0.42, 9, 24, 5);
    const k = col('#a5432f');
    strap(
      B,
      (t) =>
        V(
          -0.47 - Math.sin(t * Math.PI) * 0.34,
          0.38 - Math.sin(t * Math.PI) * 0.345 + Math.sin(t * 9) * 0.008,
          -0.24 + t * 0.48,
        ),
      k,
      0.03,
    );
    strap(
      B,
      (t) => V(0.47 + Math.sin(t * Math.PI) * 0.26, 0.38 - Math.sin(t * Math.PI) * 0.345, -0.2 + t * 0.5),
      k,
      0.03,
    );
  },
  back(B, c) {
    weave(B, c, 0.24, 0.23, 0.8, 16, 26, 11);
    const k = dk('#6b4a2c', 1);
    for (const s of [-1, 1])
      strap(
        B,
        (t) =>
          V(s * 0.17 + Math.sin(t * Math.PI) * s * 0.07, 0.74 - t * 0.62, 0.4 + Math.sin(t * Math.PI) * 0.22 - t * 0.1),
        k,
        0.024,
      );
  },
  bucket(B, c) {
    const a = col(c);
    lathe(
      B,
      [
        [0, 0.012],
        [0.3, 0.012],
        [0.31, 0.03],
        [0.405, 0.5],
        [0.445, 0.505],
        [0.445, 0.535],
        [0.4, 0.535],
        [0.385, 0.49],
        [0.292, 0.05],
        [0, 0.05],
      ],
      40,
      a,
    );
    for (const y of [0.36, 0.44]) ring(B, 0.31 + ((y - 0.03) / 0.47) * 0.095 + 0.006, y, 0.01, lt(c, 0.22));
    const w = col('#8f9498');
    B.limb(
      (t) => V(Math.cos(t * Math.PI) * 0.44, 0.5 + Math.sin(t * Math.PI) * 0.3, Math.sin(t * Math.PI) * 0.3),
      0.01,
      0.01,
      24,
      6,
      w,
      w,
      UV,
    );
    B.limb((t) => V(-0.09 + t * 0.18, 0.8, 0.3), 0.024, 0.024, 3, 8, dk(c, 0.6), dk(c, 0.6), UV);
  },
  tub(B, c) {
    lathe(
      B,
      [
        [0, 0.012],
        [0.43, 0.012],
        [0.45, 0.03],
        [0.545, 0.33],
        [0.585, 0.335],
        [0.585, 0.365],
        [0.535, 0.362],
        [0.52, 0.32],
        [0.43, 0.05],
        [0, 0.05],
      ],
      44,
      col(c),
    );
    for (const s of [-1, 1])
      B.limb(
        (t) => V(s * (0.57 + Math.sin(t * Math.PI) * 0.1), 0.345 + Math.sin(t * Math.PI) * 0.03, -0.13 + t * 0.26),
        0.02,
        0.02,
        12,
        7,
        dk(c, 0.85),
        dk(c, 0.85),
        UV,
      );
  },
  sack(B, c) {
    const a = col(c);
    lathe(
      B,
      [
        [0, 0.01],
        [0.3, 0.015],
        [0.4, 0.07],
        [0.45, 0.2],
        [0.43, 0.36],
        [0.375, 0.47],
        [0.395, 0.525],
        [0.44, 0.53],
        [0.445, 0.475],
        [0.41, 0.455],
      ],
      46,
      a,
      0.16,
      4,
    );
    lathe(
      B,
      [
        [0.405, 0.5],
        [0.36, 0.44],
        [0.38, 0.3],
        [0.36, 0.1],
        [0, 0.06],
      ],
      36,
      dk(c, 0.62),
      0.1,
      4,
    );
    for (let i = 0; i < 3; i++)
      ring(B, 0.447 - Math.abs(i - 1) * 0.006, 0.16 + i * 0.035, 0.0045, col(['#7a3a2c', '#3f5f7a', '#7a3a2c'][i]));
  },
  cloth(B, c) {
    sheet(
      B,
      2.1,
      1.7,
      c,
      (x, z) => {
        const e = Math.max(Math.abs(x), Math.abs(z));
        return (
          0.015 +
          clamp((e - 0.72) / 0.28) ** 1.6 * 0.16 +
          (fbm(x * 2.2 + 9, z * 2.2 + 9, 64, 8) - 0.5) * 0.12 * clamp(e * 1.5 - 0.3) +
          Math.sin(x * 9 + z * 4) * 0.01
        );
      },
      lt(c, 0.35).getStyle(),
    );
  },
  sling(B, c) {
    sheet(
      B,
      1.35,
      1.0,
      c,
      (x, z) =>
        0.02 +
        Math.abs(z) ** 2.2 * 0.34 +
        Math.abs(x) ** 3 * 0.18 +
        (fbm(x * 2.6 + 4, z * 2.6 + 4, 64, 6) - 0.5) * 0.08,
      dk(c, 0.62).getStyle(),
    );
    strap(
      B,
      (t) => V(-0.55 + t * 1.1, 0.3 + Math.sin(t * Math.PI) * 0.1, -0.46 - Math.sin(t * Math.PI) * 0.42),
      dk(c, 0.84),
      0.04,
    );
  },
  bilum(B, c) {
    const L = [c, '#e2b23f', '#2f6f68', '#f1e4c4'],
      R = (t) => 0.3 + Math.sin(0.35 + t * 2.1) * 0.14,
      H = 0.46;
    lathe(
      B,
      [
        [0, 0.02],
        [0.26, 0.03],
        [0.36, 0.12],
        [0.41, 0.25],
        [0.4, 0.38],
        [0.385, 0.44],
      ],
      30,
      dk(c, 0.55),
      0.08,
      2,
    );
    for (let i = 0; i < 40; i++)
      for (const s of [-1, 1]) {
        const a = (i / 40) * TAU;
        B.limb(
          (t) => {
            const q = a + s * t * 0.95,
              k = R(t) + 0.012;
            return V(Math.cos(q) * k, 0.03 + t * H, Math.sin(q) * k);
          },
          0.0085,
          0.0085,
          9,
          4,
          col(L[(i >> 2) % 4]),
          col(L[(i >> 2) % 4]),
          UV,
        );
      }
    ring(B, 0.405, 0.47, 0.017, col(L[1]));
    strap(
      B,
      (t) =>
        V(
          Math.cos(t * Math.PI) * 0.4,
          0.47 - Math.sin(t * Math.PI) * 0.3 * (t > 0.2 ? 1 : 0.6),
          -0.05 - Math.sin(t * Math.PI) * 0.72,
        ),
      col(c),
      0.03,
    );
  },
};
export function container(k = 'basket', c = '#c79a5b') {
  const B = new Baker();
  (KIND[k] || KIND.basket)(B, c);
  const m = new THREE.Mesh(
    B.done(),
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: k === 'bucket' || k === 'tub' ? 0.48 : 0.84,
      side: 2,
    }),
  );
  m.castShadow = m.receiveShadow = true;
  m.userData.rim = RIM[k] ?? RIM.basket;
  m.userData.reach = REACH[k] ?? 0.34;
  return m;
}
