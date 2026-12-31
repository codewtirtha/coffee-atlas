// The drying yard: coffee spread out the way it is done in this country, turned with a rake on
// three days, and covered when the rain comes.
// Which surface is used comes from the researched look of the harvest (field farm in
// data/research). Where nothing is known the yard says so.
import { THREE, $, clamp, lerp, smooth, rng, esc, calm, pointer, canvas } from '../engine/core.js';
import { Baker, V, col, fbm } from './plants.js';
import { sfx, level } from '../engine/audio.js';

const TAU = Math.PI * 2,
  UV = [0.5, 0.01],
  M = () => new THREE.Matrix4(),
  wide = () => innerWidth > 860;
export const DRYN = {
  bed: ['Raised drying beds', 'Air moves above and below the coffee.'],
  patio: ['Drying patio', 'A flat floor of stone, brick or cement.'],
  tarp: ['Tarps on the ground', 'Easy to fold up when it rains.'],
  mat: ['Woven mats', 'Rolled out in the morning, rolled up at night.'],
  roof: ['Flat house roofs', 'Dry air and sun, out of reach of goats.'],
  tent: ['Drying tent', 'A plastic roof keeps showers off.'],
  deck: ['Wooden drying deck', 'A roof on rails rolls over it when it rains.'],
};
export const surface = (d) => {
  const L = (d.r?.farm?.dry || '').split(' ').filter((k) => DRYN[k]);
  return { kind: L[0] || 'patio', known: !!L.length, also: L.slice(1) };
};
const PROC = {
    washed: {
      gain: 1.42,
      top: '#e8d7a6',
      under: '#b99c66',
      wet: '#b89a63',
      days: [1, 5, 10, 12],
      n: 'Washed coffee, still in its parchment',
    },
    honey: {
      top: '#c98f45',
      under: '#7f4a20',
      wet: '#6e3c18',
      days: [1, 7, 14, 16],
      n: 'Honey coffee, sticky with fruit',
    },
    natural: {
      gain: 1.12,
      top: '#75483a',
      under: '#381d18',
      wet: '#74302a',
      days: [1, 9, 18, 21],
      n: 'Dried whole in the sun, with the fruit still on',
    },
  },
  WATER = [55, 38, 22, 11];

const keep = {},
  once = (k, f) => (keep[k] ||= f());
const grainTex = () =>
  once('gt', () => {
    // a loose, finely grained layer, painted grey so that the day can colour it: light and dark
    // crumbs over soft patches. No single bean or fruit is drawn
    const n = 512,
      c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d'),
      r = rng(9);
    x.fillStyle = '#a4a4a4';
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < 90; i++) {
      const v = r() < 0.5 ? 70 : 205,
        X = r() * n,
        Y = r() * n,
        R = 26 + r() * 60;
      for (const dx of [-n, 0, n])
        for (const dy of [-n, 0, n]) {
          const g = x.createRadialGradient(X + dx, Y + dy, 0, X + dx, Y + dy, R);
          g.addColorStop(0, `rgba(${v},${v},${v},.16)`);
          g.addColorStop(1, `rgba(${v},${v},${v},0)`);
          x.fillStyle = g;
          x.fillRect(X + dx - R, Y + dy - R, R * 2, R * 2);
        }
    }
    for (let i = 0; i < 26000; i++) {
      const X = r() * n,
        Y = r() * n,
        w = 2 + r() * 3.4,
        h = w * (0.5 + r() * 0.5),
        v = (60 + r() * 195) | 0;
      x.fillStyle = `rgba(28,28,28,${(0.2 + r() * 0.25).toFixed(2)})`;
      x.fillRect(X + 1, Y + 1.4, w, h);
      x.fillStyle = `rgba(${v},${v},${v},${(0.45 + r() * 0.5).toFixed(2)})`;
      x.fillRect(X, Y, w, h);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  });
const flat = (B, x, y, z, w, h, d, c) =>
  B.add(
    once('box', () => new THREE.BoxGeometry(1, 1, 1)),
    M().makeScale(w, h, d).setPosition(x, y, z),
    c,
    { uv: UV },
  );
const lump = (o, rough = 0.85) => {
  const m = new THREE.Mesh(o.done(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, side: 2 }));
  m.castShadow = m.receiveShadow = true;
  return m;
};

// ---- what the coffee lies on. Gives back the height of the surface above the ground of the yard
const BASE = {
  bed(g, W, D) {
    const B = new Baker(),
      wo = col('#8a6a45'),
      w2 = col('#a58358'),
      H = 0.78,
      r = rng(3);
    for (let i = 0; i <= Math.round(W / 1.25); i++)
      for (const z of [-D / 2 + 0.06, 0, D / 2 - 0.06]) {
        const x = -W / 2 + 0.05 + (i * (W - 0.1)) / Math.round(W / 1.25),
          l = (r() - 0.5) * 0.05;
        B.limb((t) => V(x + l * t, -0.25 + t * (H + 0.22), z), 0.036, 0.03, 4, 6, wo, w2, UV, 0.05);
      }
    for (const z of [-D / 2, D / 2])
      B.limb(
        (t) => V(-W / 2 - 0.1 + t * (W + 0.2), H - 0.01 + Math.sin(t * 9) * 0.008, z),
        0.034,
        0.034,
        14,
        6,
        w2,
        wo,
        UV,
        0.05,
      );
    for (const x of [-W / 2, W / 2]) B.limb((t) => V(x, H, -D / 2 + t * D), 0.032, 0.032, 6, 6, w2, wo, UV);
    for (let i = 0; i < 26; i++) {
      const x = -W / 2 + ((i + 0.5) / 26) * W;
      B.limb((t) => V(x, H - 0.045, -D / 2 + t * D), 0.01, 0.01, 3, 4, wo, wo, UV);
    }
    g.add(lump(B));
    const n = new THREE.Mesh(
      new THREE.PlaneGeometry(W, D),
      new THREE.MeshStandardMaterial({ color: '#5d6a52', roughness: 1, side: 2 }),
    );
    n.rotation.x = -Math.PI / 2;
    n.position.y = H - 0.012;
    n.receiveShadow = true;
    g.add(n);
    return H;
  },
  patio(g, W, D) {
    const B = new Baker(),
      r = rng(8),
      a = col('#b9856a'),
      b = col('#a06c52');
    flat(B, 0, -0.1, 0, W + 1.5, 0.24, D + 1.3, col('#8f7f6c'));
    const tx = 0.42,
      nx = Math.ceil((W + 1.4) / tx),
      nz = Math.ceil((D + 1.2) / tx);
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++)
        flat(
          B,
          -(W + 1.4) / 2 + ((i + 0.5) * (W + 1.4)) / nx,
          0.012 + r() * 0.01,
          -(D + 1.2) / 2 + ((j + 0.5) * (D + 1.2)) / nz,
          (W + 1.4) / nx - 0.018,
          0.05,
          (D + 1.2) / nz - 0.018,
          a
            .clone()
            .lerp(b, r())
            .multiplyScalar(0.86 + r() * 0.24),
        );
    for (const z of [-(D + 1.5) / 2]) flat(B, 0, 0.1, z, W + 1.6, 0.22, 0.14, col('#cdb79a'));
    g.add(lump(B, 0.92));
    return 0.045;
  },
  tarp(g, W, D) {
    const c = '#4f7f93',
      G = new THREE.PlaneGeometry(W + 0.7, D + 0.7, 60, 34);
    G.rotateX(-Math.PI / 2);
    const p = G.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        e = Math.max(Math.abs(x) / (W / 2 + 0.35), Math.abs(z) / (D / 2 + 0.35));
      p.setY(i, 0.02 + (fbm(x * 1.3 + 20, z * 1.3 + 20, 64, 3) - 0.5) * 0.05 + smooth(0.93, 1, e) * 0.05);
    }
    G.computeVertexNormals();
    const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ color: c, roughness: 0.46, side: 2 }));
    m.receiveShadow = m.castShadow = true;
    g.add(m);
    const B = new Baker();
    for (const [x, z] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
      [0, -1],
    ])
      B.add(
        once('st', () => new THREE.IcosahedronGeometry(1, 1)),
        M()
          .makeScale(0.13, 0.08, 0.11)
          .setPosition(x * (W / 2 + 0.28), 0.08, z * (D / 2 + 0.28)),
        col('#9a9084'),
        { uv: UV },
      );
    g.add(lump(B));
    return 0.035;
  },
  mat(g, W, D) {
    const n = Math.max(2, Math.round(W / 1.7)),
      w = W / n;
    for (let k = 0; k < n; k++) {
      const G = new THREE.PlaneGeometry(w - 0.05, D + 0.35, 26, 60);
      G.rotateX(-Math.PI / 2);
      const p = G.attributes.position,
        c = new Float32Array(p.count * 3),
        a = col('#cfae6b'),
        b = col('#a8823f');
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          q = (Math.floor((x + 9) / 0.13) + Math.floor((z + 9) / 0.13)) % 2;
        p.setY(i, 0.02 + (fbm(x + k * 5 + 9, z + 9, 64, 5) - 0.5) * 0.03);
        (Math.abs(z) > D / 2 + 0.08 ? col('#8a3a2a') : q ? a : b).toArray(c, i * 3);
      }
      G.setAttribute('color', new THREE.BufferAttribute(c, 3));
      G.computeVertexNormals();
      const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: 2 }));
      m.position.x = -W / 2 + (k + 0.5) * w;
      m.rotation.y = k % 2 ? 0.012 : -0.014;
      m.receiveShadow = true;
      g.add(m);
    }
    return 0.035;
  },
  roof(g, W, D) {
    const B = new Baker(),
      r = rng(5),
      a = col('#b98f63'),
      b = col('#a98054');
    flat(B, 0, -0.12, 0, W + 1.4, 0.3, D + 1.3, b);
    flat(B, 0, -1.5, 0, W + 1.5, 2.6, D + 1.4, a);
    flat(B, W * 0.22, -1.75, (D + 1.4) / 2, 0.95, 1.9, 0.05, col('#6b4a30'));
    for (const x of [-W * 0.32, -W * 0.05]) flat(B, x, -1.25, (D + 1.4) / 2, 0.62, 0.75, 0.05, col('#3c2a1e'));
    for (const [x, z, w, d] of [
      [0, -(D + 1.3) / 2, W + 1.6, 0.24],
      [-(W + 1.4) / 2, 0, 0.24, D + 1.3],
      [(W + 1.4) / 2, 0, 0.24, D + 1.3],
    ])
      flat(B, x, 0.24, z, w, 0.56, d, a);
    for (let i = 0; i < Math.round((W + 1.4) / 0.62); i++) {
      const x = -(W + 1.4) / 2 + 0.3 + i * 0.62;
      flat(B, x, 0.6, -(D + 1.3) / 2, 0.3, 0.22, 0.24, col('#e9dcc2'));
    }
    for (let i = 0; i < 26; i++)
      flat(
        B,
        (r() - 0.5) * (W + 1),
        0.032,
        (r() - 0.5) * (D + 1),
        0.3 + r() * 0.8,
        0.004,
        0.2 + r() * 0.5,
        a.clone().multiplyScalar(0.95 + r() * 0.06),
      );
    g.add(lump(B, 0.96));
    return 0.04;
  },
  tent(g, W, D) {
    const h = BASE.bed(g, W, D),
      B = new Baker(),
      wo = col('#b8a27a'),
      n = Math.max(4, Math.round(W / 1.4)),
      R = D / 2 + 0.55;
    for (let i = 0; i <= n; i++) {
      const x = -W / 2 - 0.2 + (i / n) * (W + 0.4);
      B.limb(
        (t) => V(x, -0.2 + Math.sin(t * Math.PI) * 2.45, -Math.cos(t * Math.PI) * R),
        0.022,
        0.022,
        22,
        5,
        wo,
        wo,
        UV,
      );
    }
    B.limb((t) => V(-W / 2 - 0.2 + t * (W + 0.4), 2.25, 0), 0.018, 0.018, 4, 5, wo, wo, UV);
    g.add(lump(B));
    const s = new THREE.CylinderGeometry(1, 1, W + 0.4, 40, 1, true, 0, Math.PI);
    s.rotateZ(Math.PI / 2);
    s.scale(1, 2.42, R);
    const m = new THREE.Mesh(
      s,
      new THREE.MeshStandardMaterial({
        color: '#f3f6ee',
        transparent: true,
        opacity: 0.17,
        roughness: 0.2,
        side: 2,
        depthWrite: false,
      }),
    );
    m.position.y = -0.17;
    m.renderOrder = 3;
    g.add(m);
    return h;
  },
  deck(g, W, D) {
    const B = new Baker(),
      r = rng(6),
      n = Math.round((D + 0.9) / 0.2);
    for (let i = 0; i < n; i++)
      flat(
        B,
        0,
        0.3,
        -(D + 0.9) / 2 + ((i + 0.5) * (D + 0.9)) / n,
        W + 0.9,
        0.05,
        (D + 0.9) / n - 0.014,
        col('#a9805a').multiplyScalar(0.82 + r() * 0.32),
      );
    for (const z of [-(D + 0.9) / 2, (D + 0.9) / 2]) {
      flat(B, 0, 0.14, z, W + 3.4, 0.1, 0.1, col('#6d5138'));
    }
    for (let i = 0; i < 6; i++) flat(B, -W / 2 + (i * W) / 5, 0.06, (D + 0.7) / 2, 0.12, 0.42, 0.12, col('#6d5138'));
    g.add(lump(B));
    return 0.33;
  },
};

// * A drying surface on its own, with coffee spread on it. Gives back a group that stands on y = 0.
export function spread(kind, W, D, proc = 'natural', seed = 1) {
  const g = new THREE.Group(),
    y = BASE[kind](g, W, D),
    P = PROC[proc] || PROC.washed,
    G = new THREE.PlaneGeometry(W - 0.2, D - 0.2, Math.round(W / 0.07), Math.round(D / 0.07)),
    hy = (x, z) =>
      -0.02 +
      0.055 *
        clamp(
          Math.min((W / 2 - 0.1 - Math.abs(x)) / 0.16, (D / 2 - 0.1 - Math.abs(z)) / 0.16) +
            (fbm(x * 3 + 30, z * 3 + 30, 128, seed) - 0.5) * 1.1,
        ) +
      (fbm(x * 1.6 + 30, z * 1.6 + 30, 128, seed + 2) - 0.5) * 0.03;
  G.rotateX(-Math.PI / 2);
  const p = G.attributes.position,
    u = G.attributes.uv,
    c = new Float32Array(p.count * 3),
    a = col(P.top),
    b = col(P.under),
    q = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, hy(x, z));
    u.setXY(i, x / 0.86, z / 0.86);
    q.copy(b)
      .lerp(a, clamp(fbm(x * 1.1 + 9, z * 1.1 + 9, 64, seed + 4) * 1.6 - 0.25))
      .multiplyScalar((P.gain || 1) * 1.15)
      .toArray(c, i * 3);
  }
  G.setAttribute('color', new THREE.BufferAttribute(c, 3));
  G.computeVertexNormals();
  const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, map: grainTex() }));
  m.position.y = y;
  m.receiveShadow = true;
  g.add(m);
  return g;
}

export class Yard {
  constructor(farm, kind, proc) {
    this.f = farm;
    this.kind = BASE[kind] ? kind : 'patio';
    this.W = wide() ? 6.8 : 3.5;
    this.D = wide() ? 3.3 : 4.0;
    const g = (this.g = new THREE.Group()),
      z0 = (this.z0 = wide() ? -1.55 : -1.75);
    this.y0 =
      Math.max(...[-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => farm.f((i * this.W) / 2, z0 + (j * this.D) / 2)))) +
      0.03 +
      (this.kind === 'roof' ? 2.3 : 0);
    g.position.set(0, this.y0, z0);
    this.top = BASE[this.kind](g, this.W, this.D);
    farm.g.add(g);
    this.lay();
    this.tool();
    this.cover();
    this.use(proc);
    this.c = 0;
    this.day = 0;
    this.lift = 1;
    this.at = [0, 0];
    this.sound = 0;
    this.reset();
  }
  lay() {
    // the coffee: a field of small heights that the rake moves
    const W = this.W - 0.24,
      D = this.D - 0.24,
      nx = (this.nx = Math.round(W / 0.056)),
      nz = (this.nz = Math.round(D / 0.056)),
      G = new THREE.PlaneGeometry(W, D, nx, nz);
    G.rotateX(-Math.PI / 2);
    const n = G.attributes.position.count,
      p = G.attributes.position;
    this.cw = W;
    this.cd = D;
    G.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const u = G.attributes.uv;
    for (let i = 0; i < n; i++) u.setXY(i, p.getX(i) / 0.86, p.getZ(i) / 0.86);
    this.n = n;
    this.done = new Float32Array(n);
    this.fresh = new Float32Array(n);
    this.ridge = new Float32Array(n).fill(0.5);
    this.base = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        e =
          Math.min((W / 2 - Math.abs(x)) / 0.16, (D / 2 - Math.abs(z)) / 0.16) +
          (fbm(x * 3 + 30, z * 3 + 30, 128, 7) - 0.5) * 1.1;
      this.base[i] = -0.02 + 0.052 * clamp(e) + (fbm(x * 1.6 + 30, z * 1.6 + 30, 128, 2) - 0.5) * 0.022;
    }
    this.geo = G;
    const m = (this.mesh = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 })));
    m.position.y = this.top;
    m.receiveShadow = true;
    this.g.add(m);
  }
  tool() {
    const B = new Baker(),
      w = (this.rw = wide() ? 0.74 : 0.62),
      a = col('#b08556'),
      b = col('#7d5a36');
    flat(B, 0, 0.045, 0, w, 0.055, 0.034, a);
    for (let i = 0; i < 13; i++) flat(B, -w / 2 + 0.03 + (i * (w - 0.06)) / 12, 0.008, 0, 0.02, 0.06, 0.024, b);
    B.limb((t) => V(Math.sin(t * 2) * 0.01, 0.06 + t * 1.18, t * 1.5), 0.02, 0.017, 8, 7, a, b, UV);
    const m = (this.rake = lump(B, 0.7));
    this.g.add(m);
  }
  cover() {
    const n = 40,
      G = new THREE.PlaneGeometry(1, 1, n, 14);
    G.rotateX(-Math.PI / 2);
    const c =
        this.kind === 'deck'
          ? '#8a6a48'
          : this.kind === 'tent'
            ? '#e9eee6'
            : this.kind === 'tarp'
              ? '#3f6b7d'
              : '#7f8a62',
      m = (this.sheet = new THREE.Mesh(
        G,
        new THREE.MeshStandardMaterial({
          color: c,
          roughness: 0.62,
          side: 2,
          ...(this.kind === 'tent' ? { transparent: true, opacity: 0.52, roughness: 0.25, depthWrite: false } : {}),
        }),
      ));
    m.castShadow = m.receiveShadow = true;
    m.visible = false;
    const r = (this.roll = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, this.D + 0.3, 18), m.material));
    r.rotation.x = Math.PI / 2;
    r.castShadow = true;
    r.visible = false;
    this.g.add(m, r);
  }
  use(p) {
    this.p = PROC[p] ? p : 'washed';
    const P = PROC[this.p];
    this.C = ['top', 'under', 'wet'].map((k) => col(P[k]));
    this.mesh.material.map = grainTex();
    this.mesh.material.roughness = this.p === 'honey' ? 0.5 : 0.82;
    this.mesh.material.needsUpdate = true;
    this.dirty = 1;
  }
  reset() {
    this.done.fill(0);
    this.share = 0;
    this.strip = 0;
    this.settle = 1;
    this.dirty = 1;
  }
  // the light of one day, and how dry the coffee is by then
  sun(k) {
    const L = [
      [-7, 7, 8],
      [-1.5, 12, 7],
      [7, 6.5, 8],
    ][k] || [-7, 7, 8];
    this.f.light(...L, 9, 34);
    this.f.sun.target.position.set(0, 0.8, 0);
    this.dry = [0, 0.45, 0.8, 1][k];
    this.dirty = 1;
  }
  hit(x, y) {
    const c = this.f.camera,
      a = new THREE.Vector3((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.5)
        .unproject(c)
        .sub(c.position)
        .normalize(),
      t = (this.y0 + this.top + 0.03 - c.position.y) / a.y;
    if (t < 0) return null;
    const p = c.position.clone().addScaledVector(a, t);
    return [p.x, p.z - this.z0];
  }
  drag(x, z, down) {
    // move the rake; while it is down it turns the coffee under it
    const [a, b] = this.at,
      dx = x - a,
      dz = z - b,
      L = Math.hypot(dx, dz),
      W = this.cw / 2,
      D = this.cd / 2;
    if (down && L > 0.004) {
      const st = Math.max(1, Math.ceil(L / 0.05));
      for (let i = 1; i <= st; i++) this.scrape(a + (dx * i) / st, b + (dz * i) / st, dx / L, dz / L);
      this.dir = [dx / L, dz / L];
      this.sound = Math.min(1, L * 9);
      this.share = this.done.reduce((s, v) => s + v, 0) / this.n;
    }
    this.at = [clamp(x, -W - 0.2, W + 0.2), clamp(z, -D - 0.2, D + 0.3)];
    this.down = down;
  }
  scrape(x, z, ux, uz) {
    const r = this.rw / 2,
      nx = this.nx + 1,
      sx = this.cw / this.nx,
      sz = this.cd / this.nz,
      i0 = Math.max(0, Math.floor((x - r - 0.06 + this.cw / 2) / sx)),
      i1 = Math.min(this.nx, Math.ceil((x + r + 0.06 + this.cw / 2) / sx)),
      j0 = Math.max(0, Math.floor((z - r - 0.06 + this.cd / 2) / sz)),
      j1 = Math.min(this.nz, Math.ceil((z + r + 0.06 + this.cd / 2) / sz));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const X = i * sx - this.cw / 2 - x,
          Z = j * sz - this.cd / 2 - z,
          al = X * ux + Z * uz,
          pe = -X * uz + Z * ux;
        if (Math.abs(al) > 0.085 || Math.abs(pe) > r) continue;
        const q = j * nx + i;
        if (!this.done[q]) this.fresh[q] = 1;
        this.done[q] = 1;
        this.ridge[q] = 0.5 + 0.5 * Math.cos((pe * TAU) / 0.112);
      }
    this.dirty = 1;
  }
  auto() {
    // one strip from side to side, for keys and for those who like to watch
    if (this.run) return false;
    const n = Math.ceil(this.cd / (this.rw * 0.86)),
      k = this.strip % n,
      z = -this.cd / 2 + ((k + 0.5) * this.cd) / n,
      s = k % 2 ? -1 : 1;
    this.strip++;
    this.run = { t: 0, z, s };
    this.at = [(-s * this.cw) / 2, z];
    return true;
  }
  paint() {
    // heights and colours: what was just turned up is dark and damp, then the sun dries it
    const p = this.geo.attributes.position,
      c = this.geo.attributes.color,
      N = this.geo.attributes.normal,
      [T, U, W] = this.C,
      q = new THREE.Color(),
      nx = this.nx + 1,
      y = (this._y ||= new Float32Array(this.n)),
      dry = this.dry ?? 0,
      gain = PROC[this.p].gain || 1;
    for (let i = 0; i < this.n; i++) y[i] = this.base[i] + (this.base[i] > 0 ? (this.ridge[i] - 0.5) * 0.046 : 0);
    for (let i = 0; i < this.n; i++) {
      p.setY(i, y[i]);
      const x = i % nx,
        l = y[x ? i - 1 : i],
        r = y[x < nx - 1 ? i + 1 : i],
        u = y[i >= nx ? i - nx : i],
        d = y[i < this.n - nx ? i + nx : i],
        a = (l - r) * 12,
        b = (u - d) * 12,
        L = Math.hypot(a, 1, b);
      N.setXYZ(i, a / L, 1 / L, b / L);
      q.copy(W)
        .lerp(T, 0.42 + dry * 0.58)
        .lerp(U, this.fresh[i] * (0.92 - dry * 0.3) + (1 - this.fresh[i]) * this.done[i] * 0.38)
        .multiplyScalar((this.done[i] ? 0.84 + this.ridge[i] * 0.5 : 1.2) * gain);
      c.setXYZ(i, q.r, q.g, q.b);
    }
    p.needsUpdate = c.needsUpdate = N.needsUpdate = true;
  }
  pull(k) {
    this.c = clamp(k);
    const v = this.c > 0.004,
      W = this.W + 0.3,
      G = this.sheet.geometry,
      p = G.attributes.position;
    this.sheet.visible = this.roll.visible = v;
    if (!v) return;
    const arch = this.kind === 'tent',
      H = this.top + (this.kind === 'deck' ? 1.15 : 0.17),
      w = W * this.c,
      D = this.D + 0.3,
      R = this.D / 2 + 0.58;
    for (let i = 0; i < p.count; i++) {
      const u = (i % 41) / 40,
        t = Math.floor(i / 41) / 14;
      if (arch) {
        p.setXYZ(i, -W / 2 + u * w, -0.14 + Math.sin(t * Math.PI) * 2.45, -Math.cos(t * Math.PI) * R);
        continue;
      }
      p.setXYZ(
        i,
        -W / 2 + u * w,
        H +
          (this.kind === 'deck'
            ? Math.sin(t * Math.PI) * 0.42
            : Math.sin(u * 14) * 0.012 +
              (fbm(u * w * 1.5 + 4, t * 4 + 4, 64, 6) - 0.5) * 0.05 -
              (t < 0.05 || t > 0.95 ? 0.07 : 0)),
        -D / 2 + t * D,
      );
    }
    p.needsUpdate = true;
    G.computeVertexNormals();
    if (arch) {
      this.roll.visible = false;
      return;
    }
    this.roll.position.set(-W / 2 + w, H + 0.06, 0);
    this.roll.scale.set(1 + (1 - this.c) * 0.9, 1, 1 + (1 - this.c) * 0.9);
  }
  see() {
    // the part of the screen that no panel covers
    const p = $('.yardp')?.getBoundingClientRect(),
      h = $('.yhow')?.getBoundingClientRect(),
      W = innerWidth,
      t = $('.fbanner')?.getBoundingClientRect().bottom || 110;
    if (!p) return;
    this.free = wide()
      ? [Math.max(h.right, 30) + 34, t + 44, W - 158, p.top - 34]
      : [14, Math.max(h.bottom, t) + 18, W - (W < 600 ? 14 : 24), p.top - 18];
  }
  update(dt) {
    if ((this.tick = (this.tick || 0) + 1) % 12 === 1) this.see();
    if (this.run) {
      const r = this.run,
        d = Math.min(1, r.t + dt * (calm ? 3 : 1.25)),
        x = r.s * this.cw * (d - 0.5);
      this.drag(x, r.z, true);
      r.t = d;
      if (d >= 1) {
        this.run = null;
        this.down = false;
      }
    } else if (pointer.over || pointer.down) {
      const h = this.hit(pointer.x, pointer.y);
      if (h) this.drag(h[0], h[1], pointer.down && !!this.live);
    }
    let any = 0;
    if (this.settle > 0) {
      this.settle -= dt * 0.5;
      const k = Math.exp(-dt * 2.2);
      for (let i = 0; i < this.n; i++) if (!this.done[i]) this.ridge[i] = 0.5 + (this.ridge[i] - 0.5) * k;
      any = 1;
    }
    for (let i = 0; i < this.n; i++)
      if (this.fresh[i] > 0) {
        this.fresh[i] = Math.max(0, this.fresh[i] - dt * 0.3);
        any = 1;
      }
    if (any || this.dirty) {
      this.dirty = 0;
      this.paint();
    }
    this.lift = lerp(this.lift, this.down ? 0 : 1, 1 - Math.exp(-dt * 14));
    const m = this.rake,
      [ux, uz] = this.dir || [1, 0];
    m.visible = this.c < 0.05;
    m.position.set(this.at[0], this.top + 0.035 + this.lift * 0.2, this.at[1]);
    m.rotation.set(-0.1 * this.lift, clamp(ux * uz * 0.9, -0.7, 0.7), 0);
    this.sound *= Math.exp(-dt * 7);
    level('rake', this.down ? 0.02 + this.sound * 0.13 : 0, 1500 + this.sound * 900, 0.8);
  }
  end() {
    level('rake', 0);
  }
}

// ---- the day in the yard: three turns of the rake and one shower
export function play(X, o = {}) {
  // o.proc: how the lot is processed, o.lot: it is your own coffee, o.done(q): called at the end
  // with 0..1
  const { d, farm, H } = X,
    s = surface(d),
    L = d.r?.land,
    N = DRYN[s.kind],
    y = (farm.yd = new Yard(farm, s.kind, o.proc || 'washed')),
    P = () => PROC[y.p],
    box = $('.yardp'),
    S = { step: 0, k: 0, q: [], wet: 0, end: 0 };
  const how = L?.harvest_look,
    src = how
      ? (how.at(-1) || [])
          .map((i) => d.r.src[i])
          .filter(Boolean)
          .slice(0, 2)
          .map((u) => H.src(u))
          .join(' ')
      : '';
  $('.yhow').innerHTML =
    `<h3>${N[0]}</h3><p>${N[1]}${s.known ? '' : ' How coffee is dried here is not on record, so this is a common way.'}</p>${s.known && how ? `<h4>How it is done here</h4><p>${esc(how[0])} ${src}</p>` : ''}${s.also.length ? `<p class="note">Also used here: ${s.also.map((k) => DRYN[k][0].toLowerCase()).join(', ')}.</p>` : ''}`;
  const goal = 0.93,
    COV = {
      tent: ['Close the tent before the rain. Hold the button, or drag to the right.', 'Hold to close the tent'],
      deck: [
        'Roll the roof over the coffee before the rain. Hold the button, or drag to the right.',
        'Hold to roll the roof',
      ],
    }[s.kind] || [
      'Cover the coffee before the rain. Hold the button, or drag to the right over the yard.',
      'Hold to pull the cover',
    ],
    water = () => Math.round(lerp(WATER[S.k], WATER[S.k + 1] ?? 11, clamp(y.share / goal))),
    show = (h, t, btn) => {
      box.innerHTML = `<div class="yt"><span class="chip">Day ${P().days[S.k] ?? P().days[3]} of about ${P().days[3]}</span><span class="moist"><svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1c4 6 8 10 8 14a8 8 0 01-16 0c0-4 4-8 8-14z" fill="#3f86a5" stroke="#24130c" stroke-width="1.5"/></svg>Water in the bean <b id="yw">${water()}%</b></span></div><h2>${h}</h2><p>${t}</p><div class="barb" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="row">${btn}</div>${
        o.lot
          ? ''
          : `<div class="yproc" role="group" aria-label="Which coffee">${Object.keys(PROC)
              .map(
                (k) =>
                  `<button data-y="p" data-v="${k}" aria-pressed="${k === y.p}">${{ washed: 'Washed', honey: 'Honey', natural: 'Natural' }[k]}</button>`,
              )
              .join('')}</div>`
      }<p class="note" id="yn">${P().n}</p>`;
    };
  const bar = (v) => {
    const i = $('.barb i', box);
    if (i) {
      i.style.width = clamp(v) * 100 + '%';
      i.parentNode.setAttribute('aria-valuenow', Math.round(clamp(v) * 100));
    }
  };
  const turn = () => {
    S.step = 1;
    y.live = true;
    y.reset();
    y.sun(S.k);
    farm.wx.sky && Object.assign(farm.wx.to, { cloud: [0.25, 0.15, 0.3][S.k], rain: 0 });
    show(
      ['Turn the coffee', 'Turn it again', 'One last turn'][S.k],
      [
        'Drag the rake over all of it, so every bean sees the sun.',
        'The damp side must come up. Go over all of it once more.',
        'Almost dry. The beans rattle under the rake now.',
      ][S.k],
      '<button class="btn go" data-y="row">Rake one row</button><button class="btn line" data-y="stop" hidden>That will do</button>',
    );
    bar(0);
  };
  const rain = () => {
    S.step = 2;
    S.t = 0;
    y.live = false;
    Object.assign(farm.wx.to, { cloud: 1, rain: 0 });
    sfx.whoosh();
    show('A cloud comes over the hill', COV[0], `<button class="btn go" data-y="pull">${COV[1]}</button>`);
    bar(0);
  };
  const shower = () => {
    S.step = 3;
    S.t = 0;
    Object.assign(farm.wx.to, { rain: 0.8, mm: 300 });
    show(
      S.wet > 0.25 ? 'Some of it got wet' : 'Safe and dry',
      S.wet > 0.25
        ? 'Wet spots can taste musty. It needs longer in the sun.'
        : 'Listen to the rain on the cover. The coffee waits underneath.',
      '',
    );
    bar(1);
  };
  const finish = () => {
    S.step = 5;
    S.end = 1;
    y.live = false;
    y.dry = 1;
    y.dirty = 1;
    S.k = 3;
    const q = clamp(S.q.reduce((a, b) => a + b, 0) / S.q.length - S.wet * 0.5);
    sfx.good();
    show(
      q > 0.95 ? 'Evenly dried' : q > 0.8 ? 'Dry enough' : 'A little uneven',
      q > 0.95
        ? 'Down to 11% water. Now it can rest in sacks for months.'
        : 'Down to about 11%, with some spots behind. The mill will sort it.',
      o.lot
        ? '<button class="btn go" data-y="lab">Take it to the lab</button>'
        : '<button class="btn go" data-y="again">Dry another batch</button><button class="btn line" data-y="pick">Pick your own cherries</button>',
    );
    bar(1);
    $('#yw').textContent = '11%';
    S.quality = q;
  };
  let hold = false;
  const down = (e) => {
      if (e.target.closest?.('[data-y=pull]')) {
        hold = true;
        e.preventDefault();
      }
    },
    up = () => {
      hold = false;
    };
  box.addEventListener('pointerdown', down);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  let px = null;
  box.onclick = (e) => {
    const b = e.target.closest('[data-y]');
    if (!b) return;
    const k = b.dataset.y;
    if (k === 'row') {
      if (y.auto()) sfx.tap();
    } else if (k === 'stop') {
      S.stop = 1;
    } else if (k === 'pull') {
      if (S.step === 2) {
        y.pull(y.c + 0.2);
        sfx.tap();
      }
    } else if (k === 'p') {
      sfx.tap();
      y.use(b.dataset.v);
      S.k = 0;
      S.q = [];
      S.wet = 0;
      y.pull(0);
      turn();
    } else if (k === 'lab') {
      b.disabled = true;
      o.done?.(S.quality);
    } else if (k === 'again') {
      S.k = 0;
      S.q = [];
      S.wet = 0;
      turn();
    } else if (k === 'pick') X.view('rows');
  };
  const tick = (dt) => {
    if (S.end) {
      y.update(dt);
      return;
    }
    y.update(dt);
    if (S.step === 1) {
      bar(y.share / goal);
      const w = $('#yw'),
        t = water() + '%';
      if (w && w.textContent !== t) w.textContent = t;
      S.spent = (S.spent || 0) + dt;
      const e = $('[data-y=stop]', box);
      if (e) e.hidden = y.share < 0.7 || y.share >= goal;
      if ((y.share >= goal || S.stop) && !y.run) {
        S.q.push(y.share >= goal ? 1 : y.share * 0.9);
        S.stop = 0;
        sfx.good();
        S.k++;
        y.reset();
        S.step = 0;
        if (S.k >= 3) finish();
        else if (S.k === 2 && !S.rained) {
          S.rained = 1;
          rain();
        } else turn();
      }
    } else if (S.step === 2) {
      S.t += dt;
      if (hold) y.pull(y.c + dt / 1.9);
      if (pointer.down && !hold) {
        if (px != null && pointer.x > px) y.pull(y.c + ((pointer.x - px) / innerWidth) * 1.7);
        px = pointer.x;
      } else px = null;
      bar(y.c);
      if (S.t > 9) {
        farm.wx.to.rain = 0.8;
        S.wet = clamp(S.wet + (1 - y.c) * dt * 0.16);
      }
      if (y.c >= 0.995 || S.wet >= 0.6) {
        y.pull(1);
        shower();
      }
    } else if (S.step === 3) {
      S.t += dt;
      if (S.t > 3.4) {
        S.step = 4;
        S.t = 0;
        Object.assign(farm.wx.to, { cloud: 0.2, rain: 0 });
      }
    } else if (S.step === 4) {
      S.t += dt;
      y.pull(1 - S.t / 1.3);
      if (S.t > 1.35) {
        y.pull(0);
        turn();
      }
    }
  };
  farm.anim.push(tick);
  turn();
  play.stop = () => {
    y.end();
    box.removeEventListener('pointerdown', down);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', up);
    box.onclick = null;
    farm.yd = null;
    play.stop = null;
  };
  play.state = () => ({ step: S.step, k: S.k, share: y.share, c: y.c, wet: S.wet, end: S.end, q: S.quality });
  return y;
}
