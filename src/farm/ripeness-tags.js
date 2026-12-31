// Paper tags. On the farm every small bunch is marked by one flat card on a string, in the colour
// of its ripeness and with bars to count.
// The same card is printed flat in the field bag, on the dials and in the year of the farm. No
// fruit is modelled or drawn round anywhere.
import { THREE, rng, clamp } from '../engine/core.js';
import { merge } from '../art/models.js';
import { wind } from './plants.js';

// colour and bars: one is unripe, two nearly there, three ripe, four too late
export const CARD = { green: ['#7f9c3e', 1], turn: ['#dd8a2c', 2], red: ['#ab1a22', 3], over: ['#35181c', 4] };
const INK = '#3a2415',
  PAPER = '#f8ecd2',
  BAR = (i) => 9 - i * 3.7;
// * One card as a drawing, 18 wide and 27 high around the origin; t: transform
export const card = (k, t = '', string = 1) => {
  const [c, n] = CARD[k];
  return `<g${t ? ` transform="${t}"` : ''} stroke-linejoin="round">${string ? `<path d="M0-8C-2-13 1-15 .5-19" fill="none" stroke="#8a6a3c" stroke-width="1.3"/>` : ''}<path d="M-9-7L-5-12H5L9-7V13a1.5 1.5 0 01-1.5 1.5H-7.5A1.5 1.5 0 01-9 13Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.2"/><circle cy="-8" r="1.5" fill="${INK}"/><path d="M-6.5-4.5H6.5V12H-6.5Z" fill="${c}"/>${Array.from({ length: n }, (_, i) => `<path d="M-4 ${(BAR(i) - 1).toFixed(1)}H4v2H-4z" fill="${PAPER}"/>`).join('')}</g>`;
};
export const fan = (k, v = 0) =>
  `<svg viewBox="0 0 56 56" aria-hidden="true">${[
    [
      [-10, 32, -16],
      [10, 32, 14],
      [0, 30, 0],
    ],
    [
      [-7, 31, -10],
      [8, 31, 9],
    ],
    [[0, 30, 4]],
  ][v % 3]
    .map(([x, y, r]) => card(k, `translate(${28 + x} ${y}) rotate(${r}) scale(1.2)`))
    .join('')}</svg>`;

const keep = {},
  U = 1 / 26.5,
  shape = (p) => {
    const s = new THREE.Shape();
    p.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x * U, -(y + 20) * U));
    return s;
  };
export function cardGeometry(k) {
  // hangs from the origin, 1.3 units long, faces +z
  if (keep[k]) return keep[k];
  const [c, n] = CARD[k],
    out = shape([
      [-9, -7],
      [-5, -12],
      [5, -12],
      [9, -7],
      [9, 14.5],
      [-9, 14.5],
    ]),
    hole = new THREE.Path();
  hole.absarc(0, -12 * U, 1.6 * U, 0, 6.2832);
  out.holes.push(hole);
  const L = [[new THREE.ShapeGeometry(out, 10), PAPER]],
    flat = (p, z, col) => {
      for (const s of [1, -1]) {
        const g = new THREE.ShapeGeometry(shape(p));
        g.translate(0, 0, s * z);
        L.push([g, col]);
      }
    },
    rect = (a, b, c2, d) => [
      [a, b],
      [c2, b],
      [c2, d],
      [a, d],
    ];
  flat(rect(-6.5, -4.5, 6.5, 12), 0.012, c);
  for (let i = 0; i < n; i++) flat(rect(-4, BAR(i) - 1, 4, BAR(i) + 1), 0.02, PAPER);
  for (const a of [0, Math.PI / 2]) {
    const g = new THREE.PlaneGeometry(0.035, 12 * U);
    g.translate(0, -6 * U, 0);
    g.rotateY(a);
    L.push([g, '#b79a68']);
  }
  return (keep[k] = merge(L));
}
let mat;
export const cardMaterial = () =>
  (mat ||= (() => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: 2 });
    m.userData.shared = true;
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = wind;
      s.vertexShader =
        'uniform float uT;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float ph=instanceMatrix[3].x*9.+instanceMatrix[3].z*7.; transformed.x+=sin(uT*1.6+ph)*.06*-position.y; transformed.z+=sin(uT*2.3+ph*1.7)*.05*-position.y;\n#endif',
        );
    };
    m.customProgramCacheKey = () => 'tag';
    return m;
  })());

const ripeness = (st, k, a = 0.64) =>
  st === 'ripe'
    ? k < a
      ? 'red'
      : k < a + (1 - a) * 0.3
        ? 'turn'
        : k < a + (1 - a) * 0.68
          ? 'green'
          : 'over'
    : st === 'turn'
      ? k < 0.16
        ? 'red'
        : k < 0.58
          ? 'turn'
          : 'green'
      : 'green';
/** Hangs cards on one close-up tree H, on joints that face the eye and well apart, first of all where see(point) says that nothing covers them. used: view directions that are taken already.
    The entries in H.ch are what the picking game works with. */
export function hang(H, o) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z),
    { state, eye, n, size, used, see, red } = o,
    r = rng(o.seed),
    g = H.g,
    K = g.userData.K,
    M = g.matrixWorld,
    inv = M.clone().invert(),
    at = g.position,
    to = V(eye.x - at.x, 0, eye.z - at.z).normalize(),
    L = [],
    C = [],
    T0 = V(0, 0, 0);
  H.ch = [];
  H.cm = null;
  if (!K || state === 'bloom' || state === 'rest') return H;
  for (const N of K.nodes) {
    const w = N.p.clone().applyMatrix4(M),
      a = V(w.x - at.x, 0, w.z - at.z).dot(to);
    if (w.y > at.y + 0.42) L.push([w, a * 1.3 + r() * 0.5 + (see?.(T0.set(w.x, w.y - size * 0.8, w.z)) ? 9 : 0)]);
  }
  L.sort((a, b) => b[1] - a[1]);
  for (const [w] of L) {
    if (C.length >= n) break;
    const p = w.clone().addScaledVector(V(eye.x - w.x, 0, eye.z - w.z).normalize(), 0.05),
      c = p.clone();
    c.y -= size * 0.8;
    const d = c.clone().sub(eye).normalize(),
      need = (size / c.distanceTo(eye)) * (red > 0.7 ? 1 : 1.12);
    if (used.some((u) => u.angleTo(d) < need)) continue;
    used.push(d);
    C.push({ p, c, d, D: c.distanceTo(eye) });
  }
  const kinds = {};
  C.forEach((q, i) => {
    const t = ripeness(state, (i * 0.618 + r() * 0.25) % 1, red);
    (kinds[t] ||= []).push(q);
    q.t = t;
  });
  H.cards = [];
  const Q = new THREE.Quaternion(),
    E = new THREE.Euler(),
    S = V(size, size, size),
    T = new THREE.Color();
  for (const t in kinds) {
    const A = kinds[t],
      m = new THREE.InstancedMesh(cardGeometry(t), cardMaterial(), A.length);
    A.forEach((q, j) => {
      const yaw = Math.atan2(eye.x - q.p.x, eye.z - q.p.z) + (r() - 0.5) * 0.75;
      E.set((r() - 0.5) * 0.16, yaw, (r() - 0.5) * 0.3, 'YXZ');
      m.setMatrixAt(j, new THREE.Matrix4().compose(q.p, Q.setFromEuler(E), S).premultiply(inv));
      m.setColorAt(j, T.setScalar(0.92 + r() * 0.16));
      H.ch.push({ v: q.c.clone().applyMatrix4(inv), t, s: size, on: 1, k: r(), q: m, j });
    });
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    m.userData.noink = 1;
    g.add(m);
    H.cards.push(m);
    H.cm = m;
  }
  // leaves that would hang right in front of a card are taken off, but every fifth card stays half
  // hidden: that is what the shears are for
  const zero = new THREE.Matrix4().makeScale(0, 0, 0),
    open = C.filter((_, i) => i % 5 !== 3),
    leaves = g.userData.leaves,
    w = V(0, 0, 0);
  K.leaves.forEach((l, i) => {
    w.copy(l.p)
      .addScaledVector(l.d, l.s * 0.5)
      .applyMatrix4(M);
    const D = w.distanceTo(eye);
    w.sub(eye).normalize();
    for (const q of open)
      if (D < q.D + 0.04 && w.angleTo(q.d) < (size * 0.62 + l.s * 0.24) / q.D) {
        l.cut = 1;
        leaves.setMatrixAt(i, zero);
        return;
      }
  });
  leaves.instanceMatrix.needsUpdate = true;
  return H;
}
