// A visit to a growing region: its real terrain and land cover from above, a walk between rows of
// the coffee grown there, and a look into its soil.
import {
  THREE,
  C,
  REGION,
  Orbit,
  tween,
  ease,
  clamp,
  lerp,
  smooth,
  rng,
  hash,
  studio,
  dispose,
  calm,
  loadGray,
  pointer,
} from '../engine/core.js';
import { shopGeometry, plane, V } from '../art/models.js';
import { biome } from '../art/scenery.js';
import { sfx } from '../engine/audio.js';
import {
  wayOf,
  heroTree,
  bushGeometry,
  bushMaterial,
  shadeTree,
  farTree,
  treeMaterial,
  farMaterial,
  groundMaterial,
  litter,
  soilPaint,
  cutFace,
  SOILS,
  breeze,
  fbm,
  season,
  Baker,
} from './plants.js';
import { hang, cardGeometry, cardMaterial } from './ripeness-tags.js';
import { NB, OWN, neighbour } from './neighbour-plants.js';
import { Weather } from './weather.js';
import { container } from './baskets.js';

const px5 = (f, z) => f.px(z);
const N = 128,
  S = 10,
  H2 = S / 2,
  col = (h) => new THREE.Color(h),
  UP = V(0, 1, 0),
  wide = () => innerWidth > 860;
const LAND = {
  1: '#3a7a45',
  2: '#7f9150',
  3: '#8aa84f',
  4: '#c3a950',
  5: '#c4ab90',
  6: '#c9a477',
  7: '#fbfcf5',
  8: '#4a98b8',
  9: '#74ab8d',
  10: '#2f6f5c',
  11: '#a8ad8c',
};
const TALL = {
  grevillea: [7.5, 10],
  pepper: [6.5, 9],
  inga: [5.5, 7.5],
  albizia: [7, 9.5],
  acacia: [3.6, 5],
  forest: [7, 10.5],
  palm: [7, 10],
  banana: [3.6, 4.8],
  temp: [6, 9],
};
const sizeOf = (k) => TALL[k] || NB[k]?.slice(1, 3) || TALL.forest,
  LOW = ['banana', 'enset', 'papaya', 'fern', 'cacao', 'citrus'],
  GAP = {
    maize: [0.55, 1.0],
    cane: [0.75, 1.25],
    cassava: [1.0, 1.15],
    taro: [0.85, 1.05],
    pineapple: [0.55, 1.0],
    tea: [0.8, 1.25],
    rice: [0.42, 0.62],
    spice: [1.3, 1.5],
    qat: [1.2, 1.5],
    beans: [0.5, 0.8],
  };
export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
export const phase = (r, m) => {
  const L = r?.months || [];
  if (!L.length) return 'ripe';
  let k = 0;
  while (!L.includes(((m + k) % 12) + 1)) k++;
  return k === 0 ? 'ripe' : k <= 2 ? 'turn' : k <= 6 ? 'green' : k <= 9 ? 'bloom' : 'rest';
};
export const SAY = {
  ripe: ['Harvest', 'The cherries are red and ready.'],
  turn: ['Turning', 'Green is giving way to yellow and orange.'],
  green: ['Growing', 'Hard green fruit swells on the branch.'],
  bloom: ['Blossom', 'White flowers open and smell of jasmine.'],
  rest: ['Resting', 'New leaves grow before the flowers come.'],
};
const VOLC =
  /volc|acatenango|antigua|fuego|atitl|santa ana|apaneca|ilamatepec|san miguel|kilimanjaro|elgon|\bmeru\b|mount kenya|mt\.? kenya|nyeri|kona|mauna|po[aá]s|naranjo|iraz|barva|bar[uú]\b|boquete|ijen|raung|bromo|kintamani|java|merapi|kerinci|virunga|musanze|cameroon|fogo|galeras|nari[nñ]o|ruiz|tolima|masaya|ometepe|mombacho|telica/i;
const meta = {};
let soils;

// heights smoothed over R cells in both directions
const mellow = (h, R) => {
  const run = (a, s, t) => {
    const o = new Float32Array(N * N);
    for (let j = 0; j < N; j++) {
      let w = 0;
      const g = (i) => a[clamp(i, 0, N - 1) * s + j * t];
      for (let i = -R; i <= R; i++) w += g(i);
      for (let i = 0; i < N; i++) {
        o[i * s + j * t] = w / (2 * R + 1);
        w += g(i + R + 1) - g(i - R);
      }
    }
    return o;
  };
  return run(run(h, 1, N), N, 1);
};
export class Farm {
  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 220);
    this.orbit = new Orbit(this.camera, {
      dist: 17,
      ph: 0.95,
      min: 6,
      max: 24,
      phMin: 0.25,
      phMax: 1.35,
      target: V(0, 0.3, 0),
    });
    const s = (this.sun = new THREE.DirectionalLight('#ffeccc', 3.3));
    s.position.set(-7, 9, 5);
    s.castShadow = true;
    s.shadow.mapSize.set(2048, 2048);
    s.shadow.bias = -0.0004;
    s.shadow.normalBias = 0.02;
    this.fill = new THREE.HemisphereLight('#eef6ff', '#a88a5c', 1);
    this.scene.add(s, s.target, this.fill);
    this.g = new THREE.Group();
    this.scene.add(this.g);
    this.anim = [];
    this.mode = null;
    this.wx = new Weather(this);
  }
  light(x, y, z, k, far = 34) {
    const s = this.sun,
      c = s.shadow.camera;
    s.position.set(x, y, z);
    Object.assign(c, { left: -k, right: k, top: k, bottom: -k, near: 0.5, far });
    c.updateProjectionMatrix();
    s.shadow.needsUpdate = true;
  }
  leave() {
    this.wx.off();
  }
  clear() {
    for (const c of [...this.g.children]) dispose(c);
    this.wx.off();
    this.anim = [];
    this.heroes = [];
    this.rows = null;
    this.scene.fog = null;
  }
  async load(d, i, lat) {
    this.d = d;
    this.r = (d.regions || [])[i] || { n: d.name };
    this.lat = lat;
    this.bio = biome(d.iso, lat);
    this.scene.environment = studio(REGION[d.region]?.a);
    this.scene.environmentIntensity = 0.5;
    this.seed = hash(d.iso + this.r.n);
    this.patch = null;
    this.way = wayOf(d.iso, this.r, d.beans || []);
    // what the research says about this very region: its plants, its shade, its terraces, its
    // weather, its earth
    const R = (this.rich = d.r?.regions?.[this.r.id] || {}),
      W = this.way,
      own = (R.pl || []).filter((k) => NB[k]),
      T = own.filter((k) => !NB[k][3]),
      fa = d.r?.farm || {};
    this.named = own;
    this.crops = own.filter((k) => NB[k][3]).slice(0, 3);
    if (T.length) W.trees = T;
    if (R.sh != null || R.te)
      W.S = {
        ...W.S,
        ...(R.sh != null ? { shade: [0.05, 1.1, 2.3][R.sh] } : {}),
        ...(R.te ? { wall: R.te === 2 ? 1 : 0, earth: 1 } : {}),
      };
    this.clim = R.t && R.mm ? R : null;
    this.earth = fa.earth && fa.rid === this.r.id ? fa.earth : null;
    this.pick = fa.pick || ['basket', '#c79a5b', 'Picking basket'];
    soils ??= await fetch('data/soil.json')
      .then((r) => r.json())
      .catch(() => ({ names: [], at: {} }));
    this.known = soils.names[soils.at[this.r.id]];
    if (d.iso === 'VN' && this.way.sp === 'robusta' && (this.r.lo || this.r.hi || 0) >= 400) this.known = 'Ferralsols';
    this.soil = SOILS[this.known] ? this.known : 'Cambisols';
    const m = (meta[d.iso] ??= await fetch(`data/farms/${d.iso}.json`)
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({}))),
      e = m[this.r.id];
    if (!e) return null;
    const im =
      this.im?.iso === d.iso ? this.im : (this.im = { iso: d.iso, ...(await loadGray(`data/farms/${d.iso}.png`)) });
    const o = e[0] * N,
      h = new Float32Array(N * N),
      c = new Uint8Array(N * N);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        h[y * N + x] = im.d[(o + y) * im.w + x] / 255;
        c[y * N + x] = Math.round(im.d[(o + y) * im.w + x + N] / 20);
      }
    const range = (e[2] - e[1]) / 1600;
    return (this.patch = {
      h,
      c,
      lo: e[1],
      hi: e[2],
      share: e[3],
      at: e[4],
      town: e[5],
      k: range * clamp(1.5 / Math.max(range, 0.01), 1, 3),
    });
  }
  many(geo, mat, L, f, y0 = 0, sink = 0) {
    if (!L.length) return;
    const o = new THREE.InstancedMesh(geo, mat, L.length),
      m = new THREE.Matrix4(),
      q = new THREE.Quaternion();
    L.forEach(([x, z, s, a, t = 1], i) => {
      q.setFromAxisAngle(UP, a ?? i * 2.4);
      m.compose(V(x, f(x, z) + y0 - sink * s, z), q, V(s, s * t, s));
      o.setMatrixAt(i, m);
    });
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    this.g.add(o);
    return o;
  }

  // ---- the land from above
  gy(x, z) {
    const P = this.patch,
      i = clamp(((x + H2) / S) * (N - 1), 0, N - 1.001),
      j = clamp(((z + H2) / S) * (N - 1), 0, N - 1.001),
      a = Math.floor(i),
      b = Math.floor(j),
      u = i - a,
      w = j - b,
      h = P.h;
    return lerp(lerp(h[b * N + a], h[b * N + a + 1], u), lerp(h[(b + 1) * N + a], h[(b + 1) * N + a + 1], u), w) * P.k;
  }
  cls(x, z) {
    return this.patch.c[
      clamp(Math.round(((z + H2) / S) * (N - 1)), 0, N - 1) * N + clamp(Math.round(((x + H2) / S) * (N - 1)), 0, N - 1)
    ];
  }
  ground(plots = []) {
    const P = this.patch,
      g = new THREE.PlaneGeometry(S, S, N - 1, N - 1),
      so = col(SOILS[this.soil].c[1]);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position,
      k = new Float32Array(N * N * 3),
      q = col('#fff'),
      r = rng(3);
    for (let i = 0; i < N * N; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      p.setY(i, P.h[i] * P.k);
      q.set(LAND[P.c[i]] || LAND[3]);
      if (P.c[i] === 4 || P.c[i] === 6) q.lerp(so, 0.38 + r() * 0.2);
      for (const t of plots) {
        const d = Math.hypot(t.x - x, t.z - z);
        if (d < 0.72 && P.c[i] !== 8) q.lerp(so, clamp((0.72 - d) * 5) * 0.8);
      }
      q.multiplyScalar((P.c[i] === 8 ? 1 : 0.8 + fbm(x * 1.7 + 20, z * 1.7 + 20, 256, 4) * 0.42) * (0.95 + r() * 0.1));
      q.toArray(k, i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(k, 3));
    g.computeVertexNormals();
    return g;
  }
  land() {
    this.clear();
    this.mode = 'land';
    const P = this.patch,
      g = this.g,
      r = rng(this.seed),
      nor = soilPaint(this.soil).nor.clone();
    nor.repeat.set(7, 7);
    nor.needsUpdate = true;
    this.light(-7, 9, 5, 9);
    // coffee is drawn on slopes inside the region's recorded altitudes
    const lo = this.r.lo || (this.r.hi ? this.r.hi * 0.8 : P.lo),
      hi = this.r.hi || (this.r.lo ? this.r.lo * 1.2 : P.hi),
      alt = (x, z) => P.lo + (this.gy(x, z) / P.k) * (P.hi - P.lo),
      plots = [],
      okc = new Set([1, 2, 3, 4, 9, 11]);
    for (const slack of [0, 60, 150]) {
      for (let i = 0; i < 1600 && plots.length < 7; i++) {
        const x = (r() - 0.5) * (S - 1.6),
          z = (r() - 0.5) * (S - 1.6),
          a = alt(x, z);
        if (
          a >= lo - slack &&
          a <= hi + slack &&
          okc.has(this.cls(x, z)) &&
          plots.every((p) => Math.hypot(p.x - x, p.z - z) > 1.55)
        )
          plots.push({ x, z, a: r() * 3.14 });
      }
      if (plots.length > 3) break;
    }
    this.plots = plots;
    const t = new THREE.Mesh(
      this.ground(plots),
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.9,
        normalMap: nor,
        normalScale: new THREE.Vector2(0.55, 0.55),
      }),
    );
    t.receiveShadow = t.castShadow = true;
    g.add(t);
    {
      const E = [],
        at = (i, j) => E.push([(i / (N - 1)) * S - H2, (j / (N - 1)) * S - H2, P.h[j * N + i] * P.k]);
      for (let i = 0; i < N; i++) at(i, 0);
      for (let i = 1; i < N; i++) at(N - 1, i);
      for (let i = N - 2; i >= 0; i--) at(i, N - 1);
      for (let i = N - 2; i >= 0; i--) at(0, i);
      g.add(cutFace(E.reverse(), -0.95, this.soil, this.seed % 50, 16));
    }
    const f = (x, z) => this.gy(x, z) - 0.008,
      hedge = this.way.sys === 'hedge',
      bush = [];
    for (const p of plots)
      for (let i = -4; i <= 4; i++)
        for (let j = -7; j <= 7; j++) {
          const u = i * 0.14,
            w = j * (hedge ? 0.058 : 0.088),
            x = p.x + Math.cos(p.a) * u - Math.sin(p.a) * w,
            z = p.z + Math.sin(p.a) * u + Math.cos(p.a) * w;
          if (
            (u * u) / 0.36 + (w * w) / 0.36 < 1 &&
            ![5, 8].includes(this.cls(x, z)) &&
            Math.abs(x) < H2 - 0.1 &&
            Math.abs(z) < H2 - 0.1
          )
            bush.push([x, z, (((0.048 + r() * 0.01) * 2.1) / this.way.F.H) * (hedge ? 0.9 : 1.1), r() * 6]);
        }
    this.many(bushGeometry(this.way.F, this.seed, 'rest', 2), bushMaterial(this.way.sp), bush, f);
    const A = [],
      B = [],
      T = [],
      cells = [],
      towns = [];
    for (let i = 0; i < N * N; i++) {
      const k = P.c[i];
      if (k === 1 || k === 10) cells.push(i);
      else if (k === 5) towns.push(i);
      else if (k === 2 && r() < 0.18) cells.push(i);
    }
    const pr = Math.min(1, 2600 / Math.max(1, cells.length));
    for (const i of cells)
      if (r() < pr) {
        const x = (((i % N) + r() - 0.5) / (N - 1)) * S - H2,
          z = ((Math.floor(i / N) + r() - 0.5) / (N - 1)) * S - H2;
        if (Math.abs(x) > H2 - 0.05 || Math.abs(z) > H2 - 0.05) continue;
        const near = plots.some((p) => Math.hypot(p.x - x, p.z - z) < 0.66);
        if (near && r() < 1 - 0.05 * this.way.S.shade) continue;
        (near || r() < 0.22 ? B : A).push([x, z, (near ? 0.27 : 0.24) + r() * 0.13, r() * 6]);
      }
    const K = this.way.trees,
      back =
        this.bio === 'dry'
          ? 'acacia'
          : this.bio === 'temp' || this.bio === 'nor' || this.bio === 'step'
            ? 'temp'
            : 'forest',
      tm = treeMaterial();
    this.many(shadeTree(back, 1), tm, A, f);
    this.many(neighbour(K[0], 1), tm, B, f);
    const hm = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }),
      tp = Math.min(1, 170 / Math.max(1, towns.length));
    for (const i of towns)
      if (r() < tp)
        T.push([
          ((i % N) / (N - 1)) * S - H2,
          (Math.floor(i / N) / (N - 1)) * S - H2,
          0.1 + r() * 0.05,
          r() * 0.8 - 0.4,
        ]);
    this.many(
      shopGeometry('heritage', '#fbf1dc', '#b8553a'),
      hm(),
      T.filter((t) => Math.abs(t[0]) < H2 - 0.1 && Math.abs(t[1]) < H2 - 0.1),
      f,
    );
    this.many(
      shopGeometry('farm', '#fbf1dc', C.cherry),
      hm(),
      plots
        .map((p) => [p.x + 0.5, p.z + 0.35, 0.3, 0.4])
        .filter((p) => Math.abs(p[0]) < H2 - 0.2 && Math.abs(p[1]) < H2 - 0.2),
      f,
    );
    this.sky(P.k + 1.15, 4.4, 5, 0.5);
    this.fly(P.k + 1.5, 3.7, 0.13);
    Object.assign(this.orbit, {
      phMin: 0.25,
      phMax: 1.42,
      min: 5,
      max: 24,
      spin: calm ? 0 : 0.05,
      th: -0.9,
      ph: 0.5,
      dist: 25,
      gd: 25,
    });
    this.orbit.target.set(0, 0.1, 0);
    this.orbit.fly({ target: V(0, 0.15, 0), dist: wide() ? 18.5 : 25, ph: 0.98, th: -0.35 }, 2.2);
  }
  sky(y, R, n, s) {
    const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1, transparent: true, opacity: 0.93 }),
      geo = new THREE.IcosahedronGeometry(1, 3),
      r = rng(this.seed + 5);
    for (let i = 0; i < n; i++) {
      const c = new THREE.Group();
      for (const [a, b, k] of [
        [0, 0, 0.5],
        [0.5, -0.05, 0.36],
        [-0.48, -0.08, 0.34],
        [0.1, 0.2, 0.36],
      ]) {
        const o = new THREE.Mesh(geo, m);
        o.scale.set(k, k * 0.62, k * 0.8);
        o.position.set(a, b, (r() - 0.5) * 0.2);
        c.add(o);
      }
      c.scale.setScalar(s * (0.7 + r() * 0.6));
      const z = (r() - 0.5) * 2 * R,
        x0 = (r() - 0.5) * 2 * R,
        v = 0.1 + r() * 0.08;
      c.position.set(x0, y + r() * 0.5, z);
      this.g.add(c);
      this.anim.push((dt) => {
        c.position.x += dt * v * (calm ? 0 : 1);
        if (c.position.x > R * 1.2) c.position.x = -R * 1.2;
      });
    }
  }
  fly(y, R, s) {
    const p = plane();
    p.scale.setScalar(s);
    this.g.add(p);
    let a = 0;
    this.anim.push((dt) => {
      a += dt * (calm ? 0 : 0.32);
      p.position.set(Math.cos(a) * R, y + Math.sin(a * 2) * 0.12, Math.sin(a) * R);
      p.rotation.set(0, -a, 0);
      p.userData.body.rotation.z = 0.32;
      p.userData.prop.rotation.z += dt * 26;
    });
  }

  // ---- in the field: eye level on the path, laden shrubs on both sides, the slope opposite and the region's own hills behind it
  field() {
    const Y = this.way.S,
      sd = this.seed % 97,
      P = this.patch,
      tall = wide(),
      rel = (this.rel = P ? clamp((P.hi - P.lo) / 900, 0.18, 1) : 0.55),
      step = (this.step =
        Y.wall || Y.earth ? 1 : ['hedge', 'basin', 'forest'].includes(this.way.sys) ? 0 : clamp(rel * 1.3, 0.3, 0.85)),
      up = (this.way.sys === 'hedge' ? 3.6 : 6.2) * lerp(0.6, 1, rel);
    this.spots = tall
      ? [
          [-2.12, 2.75],
          [2.02, 3.05],
          [-1.62, -0.35],
          [1.58, -0.1],
        ]
      : [
          [-1.12, 2.5],
          [1.1, 2.9],
          [-1.15, -0.6],
          [1.2, -0.2],
        ];
    const px = (this.px = (z) => Math.sin(z * 0.34 + sd) * 0.22 * clamp((3 - z) / 5)),
      near = (x, z) => {
        let d = 9;
        for (const s of this.spots) d = Math.min(d, Math.hypot(x - s[0], z - s[1]));
        return d;
      };
    const slope = (z) => {
        const u = clamp((-z - 15) / 30);
        return u * up;
      },
      terr = (z) => {
        const T = 2.3,
          u = Math.max(0, (-z - 15) / T),
          k = Math.floor(u),
          f = u - k;
        return Math.min(up, (((k + smooth(0.8, 1, f)) * T) / 30) * up);
      };
    const f0 = (x, z) => {
      let y =
        -2.9 * smooth(0, -12, z) +
        lerp(slope(z), terr(z + Math.sin(x * 0.11 + sd) * 1.5), step) +
        (fbm(x * 0.05 + 40, z * 0.05 + 40, 64, sd) - 0.5) * 2.4 * smooth(-8, -26, z);
      y +=
        (fbm(x * 0.55 + 30, z * 0.55 + 30, 256, sd) - 0.5) * 0.15 +
        (fbm(x * 2.2 + 60, z * 2.2 + 60, 512, sd + 4, 3) - 0.5) * 0.05;
      if (z > -14) {
        const d = near(x, z);
        if (Y.bowl) y += 0.1 * Math.exp(-(((d - 0.92) / 0.17) ** 2)) - 0.05 * clamp((0.86 - d) * 5);
        y += (Y.ridge || 0) * Math.exp(-((d / 0.6) ** 2)) - 0.05 * Math.exp(-(((x - px(z)) / 0.42) ** 2));
      }
      return y;
    };
    // the ground under a drying yard is levelled and kept clean
    const Q = this.yard ? [wide() ? 6.8 : 3.5, wide() ? 3.3 : 4.0, wide() ? -1.55 : -1.75] : null,
      lv = Q ? f0(0, Q[2] - 1.2) : 0,
      open = (this.open = (x, z) =>
        Q ? smooth(1.9, 0.9, Math.max(Math.abs(x) - Q[0] / 2, Math.abs(z - Q[2]) - Q[1] / 2)) : 0),
      f = (this.f = Q
        ? (x, z) => {
            const k = z > -7 ? open(x, z) : 0;
            return k ? lerp(f0(x, z), lv, k) : f0(x, z);
          }
        : f0);
    this.grass = (x, z) => {
      const d = near(x, z),
        p = Math.abs(x - px(z));
      return clamp(
        Y.grass * 1.2 +
          0.22 +
          (fbm(x * 0.7 + 12, z * 0.7 + 12, 256, sd + 11) - 0.5) * 1.2 -
          clamp((0.75 - d) * 1.5) * 0.5 -
          0.75 * Math.exp(-((p / 0.4) ** 2)) -
          open(x, z) * 0.5 +
          (z < -13 ? (Y.wall ? 0.1 : 0.34) : 0),
      );
    };
    this.dim = (x, z) =>
      0.68 + 0.32 * clamp((near(x, z) - 0.1) * 1.3) + (fbm(x * 0.9 + 3, z * 0.9 + 3, 256, sd + 2) - 0.5) * 0.28;
    return f;
  }
  far(w, d, z0, nx, nz, hf, cf) {
    const p = [],
      c = [],
      F = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const u = i / nx,
          v = j / nz,
          x = (u - 0.5) * w * (1 + v * 0.5),
          z = z0 - v * d,
          y = hf(u, v, x, z);
        p.push(x, y, z);
        cf(u, v, y, x, z).toArray(c, c.length);
      }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const q = j * (nx + 1) + i,
          t = q + nx + 1;
        F.push(q, q + 1, t, t, q + 1, t + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setIndex(F);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
    this.g.add(m);
    return m;
  }
  walk(month, o = {}) {
    // o.yard: an open yard in front instead of the rows you pick from
    this.clear();
    this.mode = 'rows';
    this.yard = !!o.yard;
    const g = this.g,
      r = rng(this.seed + 1),
      W = this.way,
      Y = W.S,
      f = this.field(),
      sd = this.seed % 97,
      dry = this.bio === 'dry' || this.bio === 'sav',
      haze = col(dry ? '#dfd3ba' : '#c4d3d8');
    this.scene.fog = new THREE.Fog(haze, 12, 232);
    this.light(-7.5, 10, 9, 9, 34);
    this.sun.target.position.set(0, 0.8, 0);
    // sky: a warm morning low down, thin cloud higher up
    let skyU;
    const mists = [],
      hillM = [];
    {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(208, 40, 24),
        new THREE.ShaderMaterial({
          side: 1,
          depthWrite: false,
          fog: false,
          uniforms: (skyU = {
            cl: { value: 0.3 },
            gr: { value: 0 },
            a: { value: new THREE.Color(dry ? '#8fb3cf' : '#86aac4').convertLinearToSRGB() },
            b: { value: haze.clone().convertLinearToSRGB() },
            s: { value: sd },
          }),
          vertexShader:
            'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: `varying vec3 p;uniform vec3 a,b;uniform float s,cl,gr;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 q){float v=0.,k=.5;for(int i=0;i<5;i++){v+=k*n(q);q=q*2.05+3.1;k*=.5;}return v;}void main(){float y=clamp(p.y,0.,1.);vec3 c=mix(b*1.04,a,smoothstep(.02,.46,y));vec2 q=p.xz/(p.y+.16)*1.3+s;float w=max(0.,cl-.3),e=.62*max(0.,.3-cl);float fq=fb(q*vec2(1.,1.7)),k=smoothstep(.44+e-w*.62,.80+e-w*.44,fq)*smoothstep(.03,.22-w*.2,y);vec3 kc=mix(vec3(1.,.985,.95),mix(vec3(.50,.545,.585),vec3(.80,.82,.83),smoothstep(.30,.72,fb(q*vec2(1.7,2.6)+7.))),gr);c=mix(c,kc,k*mix(.72,.97,min(1.,w*1.6)));c=mix(c,b*mix(1.,.93,gr),gr*(1.-smoothstep(.0,.30,y))*.7);c+=vec3(1.,.80,.48)*pow(max(0.,dot(p,normalize(vec3(-.55,.22,-.8)))),9.)*.30*(1.-gr*.92);gl_FragColor=vec4(c,1.);}`,
        }),
      );
      m.renderOrder = -5;
      g.add(m);
    }
    {
      const nx = 210,
        nz = 230,
        p = [],
        u = [],
        G = [],
        D = [],
        F = [];
      for (let j = 0; j <= nz; j++)
        for (let i = 0; i <= nx; i++) {
          const a = (i / nx) * 2 - 1,
            b = j / nz,
            x = Math.sign(a) * (Math.abs(a) * 5 + Math.abs(a) ** 3 * 58),
            z = 7.5 - b * 13 - b ** 2.6 * 50;
          p.push(x, f(x, z), z);
          u.push(x * 0.3, z * 0.3);
          G.push(this.grass(x, z));
          D.push(this.dim(x, z));
        }
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          const q = j * (nx + 1) + i,
            t = q + nx + 1;
          F.push(q, q + 1, t, t, q + 1, t + 1);
        }
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      q.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
      q.setAttribute('aG', new THREE.Float32BufferAttribute(G, 1));
      q.setAttribute('aD', new THREE.Float32BufferAttribute(D, 1));
      q.setIndex(F);
      q.computeVertexNormals();
      const m = new THREE.Mesh(q, groundMaterial(this.soil));
      m.receiveShadow = true;
      g.add(m);
    }
    // the plot you stand in, then the rows on the slope opposite, following the contour
    const near = [[], []],
      far = [[], []],
      jit = Y.jit || 0.1,
      sx = wide() ? 1.62 : 1.2;
    for (let j = 0; j < 7; j++)
      for (const s of [-1, 1])
        for (let i = j < 1 ? 1 : 0; i < 5; i++) {
          const x = s * (sx + 0.15 + i * Math.max(1.75, Y.row * 0.78)) + (r() - 0.5) * jit,
            z = -0.4 - j * Math.max(1.5, Y.gap * 1.05) - (i % 2) * 0.6 + (r() - 0.5) * jit;
          if ((!j && i < 1) || (o.yard && z > -5.2 && Math.abs(x) < 7.5)) continue;
          (j < 3 && i < 3 ? near : far)[r() < 0.5 ? 0 : 1].push([
            x,
            z,
            0.9 + r() * 0.22,
            r() * 6.28,
            0.94 + r() * 0.12,
          ]);
        }
    const PF = [
        [wide() ? 7 : 2.6, 27, -19.5, -37],
        [-27, wide() ? -8 : -3, -19.5, -37],
      ],
      fields = this.crops
        .filter((k) => GAP[k])
        .slice(0, 2)
        .map((k, i) => [k, ...PF[i]]),
      inField = (x, z) => fields.some(([, a, b, c, d]) => x > a && x < b && z < c && z > d);
    {
      const back = [[], []],
        gap = this.way.sys === 'hedge' ? 0.8 : lerp(1.3, 0.98, this.step),
        T = 2.3;
      for (let k = -1; k < 13; k++)
        for (const h of [0.3, 0.74])
          for (let x = -34; x < 34; x += gap) {
            const z = -15 - (k + h) * T - Math.sin(x * 0.11 + sd) * 1.5;
            if (Math.abs(x) > 8 + -z * 0.62 || r() < (Y.jit > 0.5 ? 0.35 : 0.06) || inField(x, z)) continue;
            back[r() < 0.5 ? 0 : 1].push([
              x + (r() - 0.5) * jit * 2,
              z + (r() - 0.5) * jit * 2,
              (0.8 + r() * 0.24) * (this.way.sys === 'hedge' ? 0.8 : 1),
              r() * 6.28,
              0.85 + r() * 0.2,
            ]);
          }
      this.back = back;
    }
    const mat = bushMaterial(W.sp);
    this.rows = [near, far, this.back]
      .flatMap((L, k) =>
        L.map((q, v) =>
          q.length ? { o: this.many(new THREE.BufferGeometry(), mat, q, f, -0.02), k: k < 2 ? k : 3, v } : null,
        ),
      )
      .filter(Boolean);
    for (const R of this.rows)
      if (R.k) {
        R.o.castShadow = false;
        R.o.receiveShadow = R.k < 2;
      }
    // trees that belong in this landscape: the ones named for this region, or the usual ones of the
    // country
    const tm = treeMaterial(),
      cover = this.patch?.share.tree ?? 0.3,
      sh = {},
      lite = {},
      put = (o, k, x, z, q = 1) => (o[k] ||= []).push([x, z, lerp(...sizeOf(k), r()) * q, r() * 6]),
      K = W.trees,
      named = this.named.length > 0,
      wet = this.bio === 'trop' && this.way.sys !== 'hedge',
      bk0 = dry ? 'acacia' : 'forest',
      high = K.filter((k) => !LOW.includes(k)),
      tower = (k) => sizeOf(k)[1] > 11.5,
      bk = named
        ? high.find((k) => !tower(k) || k === 'pine' || k === 'euca' || k === 'rubber' || k === 'forest') || bk0
        : dry
          ? 'acacia'
          : ['banana', 'pepper'].includes(K.at(-1))
            ? 'forest'
            : K.at(-1);
    const low = K.filter((k) => LOW.includes(k)),
      L5 = low.length ? low : wet && !named ? ['banana'] : [];
    if (L5.length)
      [
        [-3.15, -2.2],
        [3.9, -2.8],
        [-5.6, -7.5],
        [6.4, -7],
        [3.2, -11],
        [-3.4, -10.5],
      ]
        .slice(0, low.length ? 6 : 5)
        .forEach(([x, z], i) => {
          if (!o.yard || z < -5.5) put(sh, L5[i % L5.length], x + (r() - 0.5) * 0.8, z, 0.82);
        });
    const mid = high.filter((k) => !tower(k)),
      big = high.filter(tower),
      t0 = mid[0] || bk;
    if (Y.shade > 0.3 || !named) {
      put(sh, t0, -8.6, -8.4, 0.95);
      put(sh, mid[1] || t0, 9.6, -10);
    }
    const nS = Math.round(4 + Y.shade * 8),
      near2 = mid.length || low.length ? [...mid, ...low] : [bk];
    for (let i = 0; i < nS; i++) {
      const z = -8 - r() * 9,
        x = (r() < 0.5 ? -1 : 1) * (4.5 + r() * 12);
      put(sh, near2[Math.floor(r() * near2.length)], x, z, 0.85);
    }
    for (const k of big)
      for (let i = 0; i < (k === bk ? 5 : 9); i++) put(sh, k, (i % 2 ? 1 : -1) * (5 + r() * 15), -16 - r() * 15, 0.78);
    const on = K[0] === 'banana' ? bk : K[0];
    for (let i = 0; i < 6 + Y.shade * 8 + cover * 7; i++) {
      const z = -19 - r() * 28,
        x = (r() - 0.5) * 60;
      if (inField(x, z)) continue;
      put(lite, r() < 0.6 ? (named ? K[Math.floor(r() * K.length)] : on) : bk, x, z, 0.5);
    }
    for (let i = 0; i < (dry ? 60 : 260) + cover * 320; i++)
      put(lite, named && r() < 0.4 ? bk0 : bk, (r() - 0.5) * 130, -45 - r() * 32, dry ? 0.7 : tower(bk) ? 0.42 : 0.52);
    const fm = farMaterial(),
      hills = (x, z) => {
        const u = clamp((-z - 44) / 34);
        return (
          this.f(clamp(x, -60, 60), Math.max(z, -50)) +
          u * (0.6 + 3.4 * this.rel) +
          (fbm(x * 0.035 + 11, z * 0.035 + 9, 64, sd + 3) - 0.5) * 9 * u
        );
      };
    for (const k in sh) this.many(neighbour(k), tm, sh[k], f, -0.05);
    {
      const y = (x, z) => (z > -45 ? f(x, z) : hills(x, z)),
        all = [];
      for (const k in lite) {
        if (OWN(k) || k === 'palm' || k === 'banana' || k === 'acacia') {
          const o = this.many(neighbour(k, 1), tm, lite[k], y, -0.12);
          o.castShadow = false;
        } else
          for (let v = 0; v < 6; v++) {
            const fine = v > 2,
              o = this.many(
                farTree(k, v % 3, fine),
                fm,
                lite[k].filter((e, i) => i % 3 === v % 3 && e[1] > -46 === fine),
                y,
                -0.12,
                0.22,
              );
            if (o) o.castShadow = false;
          }
      }
      for (let i = 0; i < (dry ? 260 : 120); i++)
        all.push([(r() - 0.5) * 120, -44 - r() * 34, 0.9 + r() * 1.7, r() * 6]);
      const o = this.many(farTree(bk === 'acacia' ? 'acacia' : 'forest', 1), fm, all, y, 0, 0.45);
      o.castShadow = false;
    }
    // the other crops of the region: whole fields on the slope opposite, and low ones between the
    // rows
    for (const [k, x0, x1, z0, z1] of fields) {
      const [gx, gz] = GAP[k],
        L = [],
        H = sizeOf(k);
      for (let z = z0; z > z1; z -= gz)
        for (let x = x0; x < x1; x += gx) {
          if (Math.abs(x) > 9 + -z * 0.66) continue;
          L.push([
            x + (r() - 0.5) * gx * 0.3,
            z - Math.sin(x * 0.11 + sd) * 1.5 + (r() - 0.5) * gz * 0.16,
            lerp(H[0], H[1], r()) * 1.12,
            r() * 6,
          ]);
        }
      const m = this.many(neighbour(k, 1), tm, L, f, -0.04);
      if (m) m.castShadow = false;
    }
    {
      const k = this.crops.find((k) => ['beans', 'taro', 'pineapple', 'cassava', 'spice'].includes(k));
      if (k && !o.yard && !Y.wall && this.way.sys !== 'hedge') {
        const L = [],
          H = sizeOf(k),
          gz = GAP[k][1];
        for (let z = -1.7; z > -11; z -= gz)
          for (const s of [-1, 1])
            L.push([px5(this, z) + s * (sx * 0.55 + r() * 0.16), z + r() * 0.3, lerp(H[0], H[1], r()) * 0.92, r() * 6]);
        this.many(neighbour(k), tm, L, f, -0.03);
      }
    }
    // the hills behind, then the mountains: the real relief of the region, turned to face the farm
    const wood = [col(dry ? '#7d7348' : '#2f5236'), col(dry ? '#ab9562' : '#54743f'), col(dry ? '#a98a62' : '#6c7a66')],
      tint = (y, H, x, z) =>
        wood[0]
          .clone()
          .lerp(wood[1], clamp(fbm(x * 0.06 + 7, z * 0.06 + 7, 128, sd) * 1.5 - 0.3))
          .lerp(wood[2], smooth(0.55, 1, y / H) * 0.7);
    hillM[0] = this.far(
      190,
      46,
      -43,
      120,
      34,
      (u, v, x, z) => hills(x, z) - 0.4,
      (u, v, y, x, z) => tint(y, 40, x, z),
    );
    const P = this.patch;
    let Hh = P && P.h;
    const HH = lerp(17, 33, this.rel),
      vol = VOLC.test(`${this.r.n} ${this.r.area || ''} ${this.r.near || ''} ${this.r.visit || ''}`),
      at = (u, v) =>
        P
          ? Hh[clamp(Math.round((1 - v) * (N - 1)), 0, N - 1) * N + clamp(Math.round(u * (N - 1)), 0, N - 1)]
          : fbm(u * 5 + 3, v * 4 + 3, 64, sd + 9) * 1.15;
    let mx = 0.01;
    for (let i = 0; i < 80; i++) mx = Math.max(mx, at((i % 10) / 9, Math.floor(i / 10) / 7));
    // one steep island in a flat sea would stand there like a tower
    if (P) {
      let top = 0;
      for (const h of P.h) if (h > top) top = h;
      if (top > mx * 1.7) {
        Hh = mellow(mellow(P.h, 5), 5);
        mx = 0.01;
        for (const h of Hh) if (h > mx) mx = h;
      }
    }
    const peak = (x, z, cx, cz, R, H) => {
      const d = Math.hypot(x - cx, z - cz),
        a = Math.atan2(z - cz, x - cx);
      return (
        H * Math.exp(-((d / R) ** 0.92) * 1.55) * (1 + 0.05 * Math.sin(a * 11 + d * 0.1) * clamp((d / R) * 3)) -
        H * 0.1 * Math.exp(-((d / (R * 0.085)) ** 2))
      );
    };
    hillM[1] = this.far(
      290,
      74,
      -84,
      150,
      64,
      (u, v, x, z) => {
        let y =
          (at(u, v) / mx) * HH * smooth(0, 0.42, v) * (0.55 + 0.45 * v) +
          ((fbm(x * 0.05 + 20, z * 0.05 + 20, 128, sd + 5) - 0.5) * 7 +
            (0.25 - Math.abs(fbm(x * 0.11 + 30, z * 0.11 + 30, 128, sd + 6) - 0.5)) * 13) *
            smooth(0, 0.3, v) +
          3;
        if (vol)
          y = Math.max(
            y,
            peak(x, z, -30, -134, 50, 50) + (fbm(x * 0.16 + 30, z * 0.16 + 30, 128, sd) - 0.5) * 5,
            peak(x, z, 16, -148, 36, 35),
          );
        return y;
      },
      (u, v, y, x, z) => tint(y, HH * (vol ? 1.5 : 1.15), x, z),
    );
    // mist in the valley and on the shoulders of the hills
    {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const x = c.getContext('2d');
      for (let i = 0; i < 26; i++) {
        const a = r() * 6.28,
          d = r() * 30,
          R = 14 + r() * 22,
          X = 64 + Math.cos(a) * d,
          Z = 64 + Math.sin(a) * d * 0.5,
          q = x.createRadialGradient(X, Z, 0, X, Z, R);
        q.addColorStop(0, 'rgba(255,255,255,.16)');
        q.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = q;
        x.fillRect(0, 0, 128, 128);
      }
      const t = new THREE.CanvasTexture(c),
        n = dry ? 4 : 11;
      for (let i = 0; i < n; i++) {
        const z = [-15, -46, -60, -82][i % 4] - r() * 8,
          m = new THREE.Mesh(
            new THREE.PlaneGeometry(1, 1),
            new THREE.MeshBasicMaterial({
              map: t,
              transparent: true,
              depthWrite: false,
              fog: false,
              opacity: [0.45, 0.55, 0.6, 0.7][i % 4] * (dry ? 0.5 : 1),
              color: '#fffdf6',
            }),
          ),
          w = -z * (0.7 + r() * 0.5);
        m.scale.set(w, w * 0.2, 1);
        const x0 = (r() - 0.5) * -z * 1.3;
        m.position.set(x0, z > -24 ? -0.6 : z > -56 ? 5.5 : z > -72 ? 7.5 + r() * 3 : 15 + r() * 8, z);
        m.renderOrder = 4;
        g.add(m);
        mists.push(m);
        const s = 0.1 + r() * 0.16;
        this.anim.push((dt, t) => {
          m.position.x = x0 + (calm ? 0 : Math.sin(t * s * 0.3 + i) * w * 0.12);
        });
      }
    }
    // lumps, stones, dead leaves and grass near the camera
    {
      const T = SOILS[this.soil],
        L = { clod: [], stone: [], leaf: [], tuft: [] },
        at0 = () => [(r() - 0.5) * (r() < 0.5 ? 5 : 11), 4.4 - r() ** 1.2 * 13],
        at = () => {
          let q = at0();
          if (o.yard) for (let i = 0; i < 9 && this.open(...q) > 0.02; i++) q = at0();
          return q;
        };
      for (let i = 0; i < 2600; i++) {
        const [x, z] = at(),
          k = this.grass(x, z);
        if (k < 0.55 && r() < 0.3 + T.clod * 0.7)
          L.clod.push([x, f(x, z), z, 0.01 + r() ** 3 * 0.052 * (0.6 + T.clod)]);
      }
      for (let i = 0; i < 24 + T.stone * 420; i++) {
        const [x, z] = at();
        L.stone.push([x, f(x, z), z, 0.018 + r() ** 3 * 0.13 * (0.5 + T.stone)]);
      }
      for (let i = 0; i < 90 + Y.litter * 560; i++) {
        const s = this.spots[Math.floor(r() * 4)],
          a = r() * 6.28,
          d = 0.12 + r() ** 0.7 * 1.3,
          x = s[0] + Math.cos(a) * d,
          z = s[1] + Math.sin(a) * d;
        if (o.yard && this.open(x, z) > 0.02) continue;
        L.leaf.push([x, f(x, z), z, W.F.leaf * (0.6 + r() * 0.4)]);
      }
      for (let i = 0; i < 4200 && L.tuft.length < 1500; i++) {
        const [x, z] = at();
        if (this.grass(x, z) > 0.4 + r() * 0.25) L.tuft.push([x, f(x, z), z, 0.13 + r() * 0.2]);
      }
      if (Y.wall)
        for (let k = 0; k < 11; k++)
          for (let x = -26; x < 26; x += 0.55 + r() * 0.2) {
            const z = -15 - (k + 0.9) * 2.3 - Math.sin(x * 0.11 + sd) * 1.5;
            for (let c = 0; c < 2; c++)
              L.stone.push([x + c * 0.2, f(x, z - 0.1) - 0.1 + c * 0.2, z + 0.1 + r() * 0.1, 0.26 + r() * 0.1]);
          }
      g.add(litter(this.soil, L, W.F));
    }
    // what people pick into here
    if (!o.yard) {
      const [k, c] = this.pick,
        b = (this.basket = container(k, c));
      this.bx = wide() ? 0.28 : 0.1;
      this.bz = wide() ? -1.5 : -0.9;
      b.scale.setScalar(0.8);
      b.position.set(this.bx, (this.by = f(this.bx, this.bz) - 0.02), this.bz);
      b.rotation.y = 0.5;
      if (k === 'cloth') {
        const n = V(
          f(this.bx - 0.5, this.bz) - f(this.bx + 0.5, this.bz),
          1,
          f(this.bx, this.bz - 0.5) - f(this.bx, this.bz + 0.5),
        ).normalize();
        b.quaternion.setFromUnitVectors(UP, n);
        this.by += 0.05;
        b.position.y += 0.05;
      }
      g.add(b);
      this.inb = 0;
    }
    this.earthTone();
    this.wx.attach(skyU, haze, hillM, mists);
    this.wx.set(month, this.view === 'year' || o.yard, 1);
    this.eye = { y: 0, p: 0, z: 1, gz: 1, ty: 0, tp: 0, up: this.eye?.up || 0 };
    this.grow(month);
    this.onWalk?.();
  }
  grow(month) {
    // the shrubs beside the path and all the rows behind them, in the state they are in that month
    this.wx.set(month, this.view === 'year' || this.yard);
    const st = (this.state = phase(this.r, month)),
      F = this.way.F,
      HF = (this.HF = { ...F, leaf: F.leaf * 1.22, fruit: F.fruit * 0.52 });
    for (const h of this.heroes || []) dispose(h.g);
    this.heroes = [];
    for (const R of this.rows) {
      const old = R.o.geometry;
      R.o.geometry = bushGeometry(HF, this.seed + R.v * 31, st, R.k);
      old.dispose();
    }
    const eye = V(0, 1.98 + this.f(0, 6.4), 6.5),
      used = [],
      W2 = wide(),
      cam = new THREE.PerspectiveCamera(W2 ? 40 : 56, innerWidth / innerHeight, 0.1, 99),
      R = this.panels?.() || [],
      q = V(0, 0);
    cam.position.copy(eye);
    cam.lookAt(0, eye.y + 0.12, eye.z - 10);
    cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * (W2 ? 0.015 : 0.04), innerWidth, innerHeight);
    cam.updateMatrixWorld();
    // a card that no panel covers
    const see = (p) => {
      q.copy(p).project(cam);
      const x = ((q.x + 1) / 2) * innerWidth,
        y = ((1 - q.y) / 2) * innerHeight;
      return (
        x > 16 &&
        x < innerWidth - 16 &&
        y > 60 &&
        y < innerHeight - 16 &&
        !R.some((b) => x > b.left - 10 && x < b.right + 10 && y > b.top - 14 && y < b.bottom + 14)
      );
    };
    if (!this.yard)
      this.spots.forEach(([x, z], i) => {
        const H = heroTree(HF, this.seed + 9 + i * 17, st),
          p = H.g;
        p.position.set(x, this.f(x, z) - 0.02, z);
        p.scale.setScalar(((i > 1 ? 0.94 : 0.9) * 2.2) / Math.max(2.2, F.H));
        p.rotation.y = i * 1.9;
        this.g.add(p);
        p.updateMatrixWorld();
        H.lv = p.userData.K.leaves;
        H.lm = p.userData.leaves;
        this.heroes.push(H);
        // a narrow screen shows fewer cards, so more of them are ripe
        if (!this.bare)
          hang(H, {
            state: st,
            seed: this.seed + 50 + i * 13,
            eye,
            used,
            see,
            n: i > 1 ? 16 : 26,
            size: 0.17 * (i > 1 ? 1.15 : 1),
            red: W2 ? 0.64 : 0.74,
          });
      });
    this.anim = this.anim.filter((a) => !a.sway);
    this.anim.push(
      Object.assign(
        (dt, t) => {
          breeze(calm ? 0 : t);
          if (!calm)
            this.heroes.forEach((h, i) => {
              h.g.rotation.z = Math.sin(t * 0.8 + i) * 0.005;
            });
        },
        { sway: 1 },
      ),
    );
  }
  yardEye(dt) {
    // look down on the drying yard, so that all of it lies between the panels
    const c = this.camera,
      y = this.yd,
      W2 = wide(),
      fov = W2 ? 40 : 50,
      a = W2 ? 0.62 : 0.8,
      w = innerWidth,
      h = innerHeight,
      F = y.free || [0, 0, w, h],
      X = y.W / 2 + 0.12,
      Z = y.D / 2 + 0.12,
      o = V(0, y.y0 + y.top, y.z0);
    if (c.fov !== fov) c.fov = fov;
    const box = (R) => {
      c.clearViewOffset();
      c.position.set(0, o.y + Math.sin(a) * R, o.z + Math.cos(a) * R);
      c.lookAt(o);
      c.updateMatrixWorld();
      let l = 1e9,
        r = -1e9,
        t = 1e9,
        b = -1e9;
      for (const x of [-X, X])
        for (const z of [-Z, Z]) {
          const p = V(x, o.y, o.z + z).project(c),
            u = ((p.x + 1) / 2) * w,
            v = ((1 - p.y) / 2) * h;
          l = Math.min(l, u);
          r = Math.max(r, u);
          t = Math.min(t, v);
          b = Math.max(b, v);
        }
      return [l, t, r, b];
    };
    let R = 8,
      B;
    for (let i = 0; i < 6; i++) {
      B = box(R);
      R = clamp(
        R * Math.max((B[2] - B[0]) / Math.max(120, F[2] - F[0]), (B[3] - B[1]) / Math.max(90, F[3] - F[1])),
        3,
        24,
      );
    }
    const k = y.R ? 1 - Math.exp(-dt * 4) : 1;
    y.R = lerp(y.R || R, R, k);
    B = box(y.R);
    const dx = (B[0] + B[2] - F[0] - F[2]) / 2,
      dy = (B[1] + B[3] - F[1] - F[3]) / 2;
    y.dx = lerp(y.dx ?? dx, dx, k);
    y.dy = lerp(y.dy ?? dy, dy, k);
    c.setViewOffset(w, h, y.dx, y.dy, w, h);
  }
  eyes(dt) {
    // stand on the path and look about
    if (this.yd) return this.yardEye(dt);
    const E = this.eye,
      W2 = wide(),
      k = 1 - Math.exp(-dt * 6);
    E.y = lerp(E.y, E.ty, k);
    E.p = lerp(E.p, E.tp, k);
    E.z = lerp(E.z, E.gz, k);
    const LU = this.view === 'year' ? 1.15 : 0;
    E.up = lerp(E.up || 0, LU, k * 0.5);
    const c = this.camera,
      fov = (W2 ? 40 : 56) / E.z;
    if (Math.abs(c.fov - fov) > 0.01) {
      c.fov = fov;
      c.updateProjectionMatrix();
    }
    c.position.set(0, 1.98 + E.up + this.f(0, 6.4), 6.5);
    const px = !calm && W2 && pointer.over && !pointer.down ? (pointer.x / innerWidth - 0.5) * 0.03 : 0;
    this.sw = lerp(this.sw || 0, px, k * 0.4);
    const yaw = E.y + this.sw,
      pit = E.p + 0.012 - E.up * 0.045;
    c.lookAt(Math.sin(yaw) * 10, c.position.y + Math.sin(pit) * 10, c.position.z - Math.cos(yaw) * 10);
    const h = innerHeight;
    c.setViewOffset(innerWidth, h, 0, h * (W2 ? 0.015 : 0.04), innerWidth, h);
  }

  // ---- into the soil
  // the earth as people describe it here, against the usual colour of this soil
  earthTone() {
    const a = col(SOILS[this.soil].c[1]),
      q = this.earth ? col(this.earth) : a,
      n = (x, y) => clamp(x / Math.max(0.004, y), 0.5, 1.9);
    return season.tint.value.setRGB(n(q.r, a.r), n(q.g, a.g), n(q.b, a.b));
  }
  dig() {
    this.clear();
    this.mode = 'soil';
    const tone = this.earth ? this.earthTone() : null;
    const g = this.g,
      T = SOILS[this.soil],
      F = this.way.F,
      r = rng(this.seed + 3),
      w = 1.75,
      bot = -2.5,
      top = (x, z) =>
        (fbm(x * 0.8 + 20, z * 0.8 + 20, 64, this.seed % 50) - 0.5) * 0.24 +
        (fbm(x * 3 + 20, z * 3 + 20, 128, 5, 3) - 0.5) * 0.07,
      n = 40,
      E = [];
    this.light(3.4, 7.5, 9, 4.6, 24);
    this.sun.target.position.set(0, -0.5, 0);
    for (let i = 0; i <= n; i++) E.push([-w + (i / n) * 2 * w, w]);
    for (let i = 1; i <= n; i++) E.push([w, w - (i / n) * 2 * w]);
    for (let i = 1; i <= n; i++) E.push([w - (i / n) * 2 * w, -w]);
    for (let i = 1; i <= n; i++) E.push([-w, -w + (i / n) * 2 * w]);
    g.add(
      cutFace(
        E.map(([x, z]) => [x, z, top(x, z)]),
        bot,
        this.soil,
        this.seed % 50,
        44,
        tone,
      ),
    );
    g.children.at(-1).castShadow = false;
    {
      const q = new THREE.PlaneGeometry(2 * w, 2 * w, 90, 90);
      q.rotateX(-Math.PI / 2);
      const p = q.attributes.position,
        G = new Float32Array(p.count),
        D = new Float32Array(p.count).fill(1),
        u = q.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i);
        p.setY(i, top(x, z));
        u.setXY(i, x * 0.42, z * 0.42);
        G[i] = clamp(
          this.way.S.grass * 1.2 +
            (fbm(x * 1.4 + 5, z * 1.4 + 5, 64, 8) - 0.5) * 1.6 -
            clamp(0.9 - Math.hypot(x + 0.3, z - 0.5)) * 0.7,
        );
      }
      q.setAttribute('aG', new THREE.BufferAttribute(G, 1));
      q.setAttribute('aD', new THREE.BufferAttribute(D, 1));
      q.computeVertexNormals();
      const m = new THREE.Mesh(q, groundMaterial(this.soil));
      m.receiveShadow = true;
      g.add(m);
      const L = { clod: [], stone: [], leaf: [], tuft: [] };
      for (let i = 0; i < 520; i++) {
        const x = (r() - 0.5) * 3.3,
          z = (r() - 0.5) * 3.3;
        if (r() < T.clod) L.clod.push([x, top(x, z), z, 0.012 + r() ** 3 * 0.05]);
        if (r() < 0.22 * this.way.S.litter) L.leaf.push([x, top(x, z), z, F.leaf * 0.7]);
        if (r() < this.way.S.grass * 0.55) L.tuft.push([x, top(x, z), z, 0.12 + r() * 0.14]);
      }
      // stones show in the cut, more of them deeper down
      for (let i = 0; i < 40 + T.stone * 230; i++) {
        const s = r() < 0.5,
          a = (r() - 0.5) * 3.4,
          d = r() ** (T.thin ? 0.45 : 0.75),
          k = 0.03 + r() ** 2 * (0.09 + T.stone * 0.17) * (0.4 + d);
        L.stone.push([s ? a : w - k * 0.62, lerp(-0.12, bot + 0.1, d), s ? w - k * 0.62 : a, k]);
      }
      g.add(litter(this.soil, L, F));
    }
    // roots: a stout tap root, side roots near the top, fine feeders
    {
      const B = new Baker(),
        c0 = col('#b08a5c'),
        c1 = col('#d8b98a'),
        x0 = -0.3,
        z0 = w + 0.015,
        reach = T.thin ? 0.55 : 1;
      B.limb(
        (t) => V(x0 + Math.sin(t * 5) * 0.05, 0.04 - t * 1.55 * reach, z0 - 0.04 + Math.sin(t * 9) * 0.02),
        0.06,
        0.008,
        22,
        7,
        c0,
        c1,
        [0.5, 0.01],
        0.1,
      );
      for (let i = 0; i < 30; i++) {
        const s = i % 2 ? 1 : -1,
          y = -0.05 - (i / 30) ** 1.5 * 1.25 * reach,
          L = (1.25 - i * 0.026) * (0.6 + r() * 0.5) * reach,
          dr = 0.15 + r() * 0.45,
          ph = r() * 6,
          P = (t) =>
            V(
              clamp(x0 + s * L * t, -w + 0.02, w - 0.02),
              y - dr * L * t * t + Math.sin(t * 7 + ph) * 0.035,
              z0 + Math.sin(t * 5 + ph) * 0.012,
            );
        B.limb(P, 0.017 - i * 0.0003, 0.003, 14, 5, c0, c1);
        for (let k = 0; k < 4; k++) {
          const a = P(0.25 + k * 0.2),
            q = 0.12 + r() * 0.18,
            e = r() - 0.5;
          B.limb(
            (t) => V(a.x + s * q * t * 0.7, a.y - q * t + Math.sin(t * 5) * 0.01 * e, a.z + 0.004),
            0.005,
            0.0015,
            6,
            4,
            c1,
            c1,
          );
        }
      }
      const m = new THREE.Mesh(B.done(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
      m.castShadow = true;
      g.add(m);
    }
    if (T.crack) {
      const B = new Baker(),
        k = col('#0c0908');
      for (let i = 0; i < 9; i++) {
        const x = -1.55 + i * 0.39 + r() * 0.1,
          d = 0.7 + r() * 0.9,
          ph = r() * 6;
        if (Math.abs(x + 0.3) < 0.15) continue;
        B.limb((t) => V(x + Math.sin(t * 6 + ph) * 0.05, top(x, w) - t * d, w + 0.004), 0.034, 0.002, 14, 4, k, k);
      }
      g.add(new THREE.Mesh(B.done(), new THREE.MeshStandardMaterial({ color: '#0c0908', roughness: 1 })));
    }
    if (!T.sand && !T.thin)
      for (const [x, y] of [
        [0.75, -0.42],
        [-1.1, -0.62],
        [1.2, -0.95],
      ]) {
        const B = new Baker(),
          h = r() * 6;
        B.limb(
          (t) => V(x + t * 0.3, y + Math.sin(t * 7 + h) * 0.04, w + 0.02 + Math.cos(t * 7 + h) * 0.015),
          0.017,
          0.014,
          18,
          7,
          col('#c77f6e'),
          col('#e0a493'),
          [0.5, 0.01],
          0.08,
        );
        const m = new THREE.Mesh(B.done(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }));
        g.add(m);
        this.anim.push((dt, t) => {
          m.position.x = calm ? 0 : Math.sin(t * 0.4 + h) * 0.06;
        });
      }
    const b = new THREE.Mesh(
      bushGeometry(F, this.seed + 9, phase(this.r, new Date().getMonth()), 0),
      bushMaterial(this.way.sp),
    );
    b.scale.setScalar(1.55 / F.H);
    b.position.set(-0.3, top(-0.3, w - 0.28) - 0.03, w - 0.28);
    b.castShadow = b.receiveShadow = true;
    g.add(b);
    Object.assign(this.orbit, {
      phMin: 0.7,
      phMax: 1.62,
      min: 5,
      max: 15,
      spin: 0,
      th: -0.7,
      ph: 1.1,
      dist: 14,
      gd: 14,
    });
    this.orbit.target.set(0, -0.4, 0);
    this.orbit.fly({ target: V(0, -0.35, 0.3), dist: wide() ? 10.6 : 15, ph: 1.36, th: 0.42 }, 1.9);
  }

  at(b) {
    const w = b.c.v.clone().applyMatrix4(b.h.g.matrixWorld),
      dep = w.distanceTo(this.camera.position);
    w.project(this.camera);
    return { x: ((w.x + 1) / 2) * innerWidth, y: ((1 - w.y) / 2) * innerHeight, dep };
  }
  near(x, y, R = wide() ? 24 : 32, only) {
    // the front-most card within reach of the pointer
    let b = null,
      bs = 1e9;
    const w = V(0, 0);
    for (const h of this.heroes || []) {
      if (!h.cm) continue;
      h.g.updateMatrixWorld();
      for (let i = 0; i < h.ch.length; i++) {
        const c = h.ch[i];
        if (!c.on || (only && c.t !== only)) continue;
        w.copy(c.v).applyMatrix4(h.g.matrixWorld);
        const dep = w.distanceTo(this.camera.position);
        w.project(this.camera);
        const X = ((w.x + 1) / 2) * innerWidth,
          Y = ((1 - w.y) / 2) * innerHeight,
          d = Math.hypot(X - x, Y - y);
        if (d < R) {
          const s = d + dep * 16;
          if (s < bs) {
            bs = s;
            b = { h, i, c, x: X, y: Y, dep };
          }
        }
      }
    }
    return b;
  }
  pluck(b) {
    // the card comes off its twig and lands flat in the basket
    const c = b.c;
    c.on = 0;
    c.q.setMatrixAt(c.j, new THREE.Matrix4().makeScale(0, 0, 0));
    c.q.instanceMatrix.needsUpdate = true;
    const o = new THREE.Mesh(cardGeometry(c.t), cardMaterial());
    o.scale.setScalar(c.s);
    o.castShadow = true;
    const a = c.v.clone().applyMatrix4(b.h.g.matrixWorld),
      n = this.inb++,
      w = n * 2.4,
      { rim, reach } = this.basket.userData,
      R = Math.min(reach * 0.72, 0.03 + Math.sqrt(n) * 0.05),
      e = V(this.bx + Math.cos(w) * R, this.by + rim * 0.92 + Math.min(0.14, n * 0.007), this.bz + Math.sin(w) * R),
      t0 = Math.atan2(6.5 - a.z, -a.x) - Math.PI / 2;
    this.g.add(o);
    tween(
      0.62,
      (k) => {
        o.position.lerpVectors(a, e, k);
        o.position.y += Math.sin(k * Math.PI) * 0.55;
        o.rotation.set(-1.45 * k, -t0 * (1 - k) + w * k, Math.sin(k * 6.28) * 0.5, 'YXZ');
      },
      ease.lin,
    ).then(() => sfx.tap());
    return c;
  }
  snip(x, y) {
    // cut the few leaves nearest the pointer, so the card behind them shows
    const w = V(0, 0),
      L = [],
      m = new THREE.Matrix4().makeScale(0, 0, 0);
    for (const h of this.heroes || [])
      h.lv.forEach((l, i) => {
        if (l.cut) return;
        w.copy(l.p)
          .addScaledVector(l.d, l.s * 0.5)
          .applyMatrix4(h.g.matrixWorld);
        const dep = w.distanceTo(this.camera.position);
        w.project(this.camera);
        const d = Math.hypot(((w.x + 1) / 2) * innerWidth - x, ((1 - w.y) / 2) * innerHeight - y);
        if (d < 46) L.push([dep * 40 + d, h, l, i]);
      });
    L.sort((a, b) => a[0] - b[0]);
    const C = L.slice(0, 4);
    for (const [, h, l, i] of C) {
      l.cut = 1;
      h.lm.setMatrixAt(i, m);
      h.lm.instanceMatrix.needsUpdate = true;
    }
    return C.length;
  }
  click(e) {
    if (this.mode === 'rows') this.onTap?.(e.clientX, e.clientY);
  }
  hover(e) {
    if (this.mode === 'rows') this.onHot?.(this.near(e.clientX, e.clientY), e.clientX, e.clientY);
  }
  out() {
    this.onHot?.(null);
  }
  drag(dx, dy) {
    if (this.mode === 'rows') {
      const k = 0.0016 / this.eye.z,
        Y = wide() ? 0.34 : 0.5;
      this.eye.ty = clamp(this.eye.ty - dx * k, -Y, Y);
      this.eye.tp = clamp(this.eye.tp + dy * k, -0.24, 0.16);
    } else this.orbit.drag(dx, dy);
  }
  zoom(f) {
    if (this.mode === 'rows') this.eye.gz = clamp(this.eye.gz / f, 1, 2.4);
    else this.orbit.zoom(f);
  }
  update(dt, t) {
    if (this.mode === 'rows') this.eyes(dt);
    else {
      if (this.camera.fov !== 30) {
        this.camera.fov = 30;
        this.camera.updateProjectionMatrix();
      }
      if (pointer.down) this.orbit.spin = 0;
      if (this.mode === 'soil') this.orbit.th = clamp(this.orbit.th, -0.35, 1.5);
      this.orbit.update(dt);
    }
    this.wx.update(dt, t);
    for (const f of this.anim) f(dt, t);
  }
}
