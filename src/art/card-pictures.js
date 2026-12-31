// Pictures for the cards: 3D thumbnails, drinks cut in half, mountains, clocks, calendars.
import { tinyBush, bushMaterial, shadeTree, treeMaterial, branch, pressed, flower } from '../farm/plants.js';
import { neighbour, NB } from '../farm/neighbour-plants.js';
import { container } from '../farm/baskets.js';
import {
  THREE,
  renderer,
  canvas,
  studio,
  dispose,
  hash,
  rng,
  clamp,
  lerp,
  esc,
  C,
  app,
  admit,
} from '../engine/core.js';
import { lathe, makeModel, disc, radiusAt, shopGeometry } from './models.js';
import { cup } from '../brewing/cups.js';
import { serving, side } from '../brewing/serving.js';
import { ingredients, INGR } from '../brewing/bench.js';
import { stamp } from '../country/coffee-labels.js';

// ---- 3D thumbnails, drawn one per frame and kept
const done = {},
  wait = new Map();
let busy = false,
  S,
  cam;
const PX = 300;
const SPEC = {};
export const reg = (k, f) => {
  SPEC[k] ||= f;
};
// botanical plates of one variety: its leaves, a twig in blossom, one leaf from both sides and one
// flower. Data comes from the journal
export const VARS = {};
function specimen(k, wide) {
  const v = VARS[k] || { sp: 'arabica', d: {} },
    d = v.d,
    g = new THREE.Group(),
    sp = v.sp,
    big = sp === 'liberica' ? 1.12 : 1,
    o = {
      sp,
      seed: d.seed || (hash(k) % 60) + 3,
      nodes: d.nodes || 6,
      leaf: d.leaf || 1,
      wide: d.wide || 1,
      gap: d.gap,
    },
    put = (b, x, y, z, s, r = 0) => {
      b.position.set(x, y, z);
      b.scale.multiplyScalar(s);
      b.rotation.z = r;
      g.add(b);
      return b;
    };
  if (!wide) {
    put(branch({ ...o, bloom: 1, stars: 5 }), 0, 0, 0, 1);
    g.userData.cam = [0.1, 1.46];
    return g;
  }
  put(branch({ ...o, lean: 0.62 }), -1.5, -0.02, 0, 1.0, 0.06);
  put(
    branch({
      ...o,
      seed: o.seed + 9,
      bloom: 2,
      stars: 7,
      star: 0.22,
      lean: 0.5,
      nodes: Math.max(5, o.nodes - 1),
      leaf: o.leaf * 0.74,
    }),
    0.34,
    0.04,
    -0.2,
    0.98,
    -0.1,
  );
  const L = Math.min(1.25, o.leaf * 1.05 * big);
  put(pressed(sp, false, o.wide), 1.66, -1.1, 0.1, L, -0.1);
  put(pressed(sp, true, o.wide), 2.24, -1.12, 0.1, L, -0.34);
  put(flower(sp === 'robusta' || sp === 'liberica' ? 6 : 5, o.seed), 2.28, 0.74, 0.2, 0.46, 0.2);
  g.userData.cam = [0, 1.5];
  g.userData.wide = 1;
  return g;
}
const nor = new THREE.MeshNormalMaterial({ side: 2 });
function engrave(c, n) {
  // draw ink where the surface turns away, and print the colours a little softer
  const w = c.width,
    h = c.height,
    x = c.getContext('2d', { willReadFrequently: true }),
    I = x.getImageData(0, 0, w, h),
    a = I.data,
    b = n.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data,
    o = new Uint8ClampedArray(a),
    W4 = w * 4;
  for (let i = 0, y = 0; y < h - 1; y++)
    for (let q = 0; q < w; q++, i += 4) {
      if (q === w - 1) continue;
      let k;
      const e =
        Math.abs(b[i] - b[i + 4]) +
        Math.abs(b[i + 1] - b[i + 5]) +
        Math.abs(b[i + 2] - b[i + 6]) +
        Math.abs(b[i] - b[i + W4]) +
        Math.abs(b[i + 1] - b[i + W4 + 1]) +
        Math.abs(b[i + 2] - b[i + W4 + 2]) +
        (Math.abs(b[i + 3] - b[i + 7]) + Math.abs(b[i + 3] - b[i + W4 + 3])) * 1.2;
      k = clamp((e - 60) / 150) * 0.82;
      const l = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11;
      if (l > 205) k *= 0.45;
      for (let j = 0; j < 3; j++) {
        const v = lerp(a[i + j], l, 0.12) * 0.96 + [14, 10, 2][j];
        o[i + j] = lerp(v, [52, 32, 18][j], k);
      }
      o[i + 3] = Math.max(a[i + 3], k * 255);
    }
  I.data.set(o);
  x.putImageData(I, 0, 0);
}
export const dressed = (o) => cup({ ...o, c: o.c || o.pal?.cup, k2: o.pal?.A, dish: o.dish || o.pal?.dish });
const build = (key) => {
  const [t, k, x] = key.split(':'),
    g = new THREE.Group();
  if (t === 'v' || t === 'pl') return specimen(k, t === 'pl');
  if (t === 'n') {
    const o = new THREE.Mesh(neighbour(k), treeMaterial());
    g.add(o);
    g.userData.cam = [0.35, NB[k]?.[3] ? 1.22 : 1.4];
    return g;
  }
  if (t === 'k') {
    g.add(container(k, '#' + x));
    g.userData.cam = [0.5, 1.02];
    return g;
  }
  if (t === 'br') {
    g.add(branch({ sp: k || 'arabica', seed: +x || 7, nodes: 5, leaf: 1.05, bloom: 1, stars: 5, star: 0.24 }));
    g.userData.cam = [0.12, 1.45];
  } else if (t === 'x') {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 }),
      put = (q, X, Z, z, M = m) => {
        const o = new THREE.Mesh(q, M);
        o.position.set(X, 0, Z);
        o.scale.setScalar(z);
        g.add(o);
      },
      sg = tinyBush('arabica', 1),
      tg = shadeTree('inga');
    const pl = new THREE.Mesh(
      new THREE.CylinderGeometry(2.5, 2.3, 0.3, 48),
      new THREE.MeshStandardMaterial({ color: '#a06f4a', roughness: 0.9 }),
    );
    pl.position.y = -0.15;
    g.add(pl);
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 3; j++)
        if (Math.hypot(i * 0.72, 0.3 + j * 0.75) < 2.1)
          put(sg, i * 0.72, 0.3 + j * 0.75, 0.72, bushMaterial('arabica'));
    put(tg, -1.3, -0.9, 2.5, treeMaterial());
    put(tg, 1.7, -0.7, 2.1, treeMaterial());
    put(shopGeometry('farm', '#fbf1dc', C.cherry), 0.3, -1.1, 1.7);
    g.userData.cam = [0.35, 1.0];
  } else if (t === 'p') {
    const pot = lathe(
        [
          [0, 0],
          [0.42, 0],
          [0.56, 0.62],
          [0.62, 0.64],
          [0.62, 0.76],
          [0.54, 0.76],
          [0.52, 0.68],
          [0, 0.68],
        ],
        'clay',
        { soft: false },
      ),
      so = disc(0.52, 'dark'),
      b = new THREE.Mesh(tinyBush(k, 0), bushMaterial(k)),
      z = +x || 2.1;
    so.position.y = 0.69;
    b.position.y = 0.64;
    b.scale.setScalar(z);
    b.castShadow = true;
    g.add(pot, so, b);
    g.userData.cam = [0.16, 1.06];
  } else if (t === 'd') {
    const o = SPEC[key]();
    g.add(o.v === 'none' ? serving(o, o.pal || {}) : dressed(o));
    // a sweet has no cup
    g.userData.cam = [0.28, o.f < 0.5 ? 0.78 : 1.13];
    g.userData.lit = 1;
  } else if (t === 'w') {
    const o = SPEC[key]();
    g.add(serving(o, o.pal || {}));
    g.userData.cam = [0.16, o.f < 0.5 ? 0.8 : 1.03];
    g.userData.lit = 1;
    g.userData.ratio = 0.6;
  } else if (t === 's') {
    const o = SPEC[key]();
    g.add(side(o.kind, o.name || '', o));
    g.userData.cam = [0.35, 0.98];
    g.userData.lit = 1;
  } else {
    const o = makeModel(k);
    if (t === 'z') {
      g.add(o);
      g.userData.cam = [0.22, 1.44];
      g.userData.crop = 1;
      return g;
    }
    if (t === 'c') {
      const m = o.userData.main,
        p = m?.userData.prof;
      if (p) {
        const h = p.at(-1)[1] * 0.86,
          d = disc(radiusAt(p, h) * 0.97, 'coffee');
        d.position.set(m.position.x, m.position.y + h, m.position.z);
        (m.parent || o).add(d);
      }
    }
    g.add(o);
    g.userData.cam = [0.5, 1.12];
  }
  return g;
};
// a second small studio for cups and tables: here the light throws shadows, and the camera fits
// every point of the thing
let T = null;
export const pts = (g) => {
  const L = [],
    v = new THREE.Vector3();
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    if (o.isInstancedMesh) {
      o.computeBoundingBox();
      const b = o.boundingBox;
      for (let i = 0; i < 8; i++)
        L.push(
          v
            .set(i & 1 ? b.min.x : b.max.x, i & 2 ? b.min.y : b.max.y, i & 4 ? b.min.z : b.max.z)
            .applyMatrix4(o.matrixWorld)
            .clone(),
        );
      return;
    }
    const a = o.geometry.attributes.position,
      n = Math.min(480, a.count);
    for (let i = 0; i < n; i++)
      L.push(
        v
          .fromBufferAttribute(a, (i * 7919) % a.count)
          .applyMatrix4(o.matrixWorld)
          .clone(),
      );
  });
  return L;
};
export function aim(cam, g, th, ph, pad = 1.05) {
  // turns the camera to the thing and moves it back until all of it is in the picture
  const L = pts(g),
    f = new THREE.Vector3(Math.sin(ph) * Math.sin(th), Math.cos(ph), Math.sin(ph) * Math.cos(th)),
    R = new THREE.Vector3(Math.cos(th), 0, -Math.sin(th)),
    U = new THREE.Vector3().crossVectors(f, R),
    k = Math.tan(cam.fov / 2 / 57.2958) / pad,
    C = new THREE.Box3().setFromPoints(L).getCenter(new THREE.Vector3());
  let D = 0;
  for (let n = 0; n < 4; n++) {
    D = 0;
    for (const p of L) {
      const x = p.clone().sub(C),
        z = x.dot(f);
      D = Math.max(D, Math.abs(x.dot(R)) / (k * cam.aspect) + z, Math.abs(x.dot(U)) / k + z);
    }
    let a = 9,
      b = -9,
      c = 9,
      e = -9;
    for (const p of L) {
      const x = p.clone().sub(C),
        z = D - x.dot(f),
        X = x.dot(R) / z,
        Y = x.dot(U) / z;
      a = Math.min(a, X);
      b = Math.max(b, X);
      c = Math.min(c, Y);
      e = Math.max(e, Y);
    }
    C.addScaledVector(R, ((a + b) / 2) * D).addScaledVector(U, ((c + e) / 2) * D);
  }
  cam.position.copy(f).multiplyScalar(D).add(C);
  cam.lookAt(C);
  return { C, D };
}
function table() {
  if (!T) {
    T = new THREE.Scene();
    T.environment = studio('#e9e6d6');
    T.environmentIntensity = 0.62;
    const l = new THREE.DirectionalLight('#fff3e0', 1.75);
    l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024);
    l.shadow.bias = -0.0012;
    l.shadow.normalBias = 0.035;
    l.shadow.radius = 5;
    const f = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.ShadowMaterial({ opacity: 0.24, color: '#3a1c0c' }),
    );
    f.rotation.x = -Math.PI / 2;
    f.receiveShadow = true;
    T.add(l, l.target, new THREE.HemisphereLight('#fffaf0', '#b9946a', 0.35), f);
    T.userData = { l, f };
  }
  return T;
}
const studio2 = () => {
  if (!S) {
    S = new THREE.Scene();
    S.environment = studio('#e6ead8');
    S.environmentIntensity = 0.8;
    const l = new THREE.DirectionalLight('#fff2de', 2.1);
    l.position.set(-4, 7, 6);
    S.add(l, new THREE.HemisphereLight('#fff', '#d9b88c', 0.6));
    cam = new THREE.PerspectiveCamera(22, 1, 0.1, 80);
  }
  return S;
};
const casts = (g) =>
  g.traverse((o) => {
    if (o.isMesh && !o.userData.cast) {
      o.castShadow =
        !o.material.transparent || (o.material.opacity > 0.7 && o.material !== undefined && !o.renderOrder);
      o.receiveShadow = !o.material.transparent;
    }
  });
function ready(key, g) {
  // are all kinds of material in it translated? New ones are let in a few at a time, in a corner
  // that the scene covers right away
  studio2();
  const X = g.userData.lit ? (casts(g), table()) : S,
    r = renderer.getPixelRatio();
  X.add(g);
  let n = admit(X, cam);
  if (!n && /^(br|v|pl):/.test(key)) n = admit(X, cam, nor);
  if (!n) return true;
  renderer.setViewport(0, 0, 8 / r, 8 / r);
  renderer.setScissor(0, 0, 8 / r, 8 / r);
  renderer.setScissorTest(true);
  renderer.render(X, cam);
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, innerWidth, innerHeight);
  return false;
}
function lit(key, g) {
  const wide = key[0] === 'w',
    c0 = canvas.width,
    w = Math.min(wide ? 1040 : key[0] === 's' ? 260 : 340, c0),
    h = Math.round(w * (g.userData.ratio || 1)),
    r = renderer.getPixelRatio(),
    { l, f } = table().userData;
  casts(g);
  const b = new THREE.Box3().setFromObject(g),
    R = b.getBoundingSphere(new THREE.Sphere());
  f.position.y = b.min.y - 0.004;
  Object.assign(l.shadow.camera, {
    left: -R.radius,
    right: R.radius,
    top: R.radius,
    bottom: -R.radius,
    near: 0.5,
    far: R.radius * 6,
  });
  l.shadow.camera.updateProjectionMatrix();
  l.target.position.copy(R.center);
  l.position.copy(R.center).add(new THREE.Vector3(-0.42, 1, 0.36).normalize().multiplyScalar(R.radius * 3));
  T.add(g);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  aim(cam, g, ...g.userData.cam, wide ? 1.03 : 1.09);
  renderer.setViewport(0, 0, w / r, h / r);
  renderer.setScissor(0, 0, w / r, h / r);
  renderer.setScissorTest(true);
  renderer.clear();
  renderer.render(T, cam);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const q = c.getContext('2d', { willReadFrequently: true });
  q.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
  {
    const a = q.getImageData(0, 0, w, h),
      D = a.data,
      m = h * 0.2;
    for (let y = 0, i = 3; y < h; y++)
      for (let x = 0; x < w; x++, i += 4)
        if (D[i] && D[i] < 72) {
          const e = Math.min(x, w - 1 - x, y, h - 1 - y) / m;
          if (e < 1) D[i] *= e * e * (3 - 2 * e);
        }
    q.putImageData(a, 0, 0);
  } // the shadow fades before the picture ends
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, innerWidth, innerHeight);
  T.remove(g);
  dispose(g);
  return c;
}
export function shot(key, g = build(key)) {
  // the finished picture, as a canvas
  studio2();
  if (g.userData.lit) return lit(key, g);
  const r = renderer.getPixelRatio(),
    wide = g.userData.wide,
    w = wide ? Math.min(1040, canvas.width) : Math.min(key[0] === 'v' ? 420 : PX, canvas.width),
    h = Math.round(wide ? w * 0.5 : w);
  S.add(g);
  const b = new THREE.Box3().setFromObject(g),
    s = b.getBoundingSphere(new THREE.Sphere()),
    [th, ph] = g.userData.cam;
  let D = (s.radius / Math.sin(11 / 57.3)) * 0.93;
  if (wide) {
    const z = b.getSize(new THREE.Vector3());
    D = (Math.max(z.y / 2, (z.x / 2) * 0.5) / Math.tan(11 / 57.3)) * 1.02 + z.z / 2;
    b.getCenter(s.center);
  }
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  cam.position
    .set(Math.sin(ph) * Math.sin(th), Math.cos(ph), Math.sin(ph) * Math.cos(th))
    .multiplyScalar(D)
    .add(s.center);
  cam.lookAt(s.center);
  const crop = (c) => {
    // cut away everything around the thing, so that its height in the picture is its real height
    const q = c.getContext('2d', { willReadFrequently: true }),
      a = q.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width,
      x1 = 0,
      y0 = c.height,
      y1 = 0;
    for (let y = 0, i = 3; y < c.height; y++)
      for (let x = 0; x < c.width; x++, i += 4)
        if (a[i] > 40) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    if (x1 <= x0) return c;
    const o = document.createElement('canvas');
    o.width = x1 - x0 + 1;
    o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(c, -x0, -y0);
    return o;
  };
  const take = () => {
    renderer.setViewport(0, 0, w / r, h / r);
    renderer.setScissor(0, 0, w / r, h / r);
    renderer.setScissorTest(true);
    renderer.clear();
    renderer.render(S, cam);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d').drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
    return c;
  };
  const c = take();
  if (/^(br|v|pl):/.test(key)) {
    S.overrideMaterial = nor;
    const n = take();
    S.overrideMaterial = null;
    engrave(c, n);
  }
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, innerWidth, innerHeight);
  S.remove(g);
  const cut = g.userData.crop;
  dispose(g);
  return cut ? crop(c) : c;
}
// ---- a picture becomes a file. A helper beside the page packs it, or the page itself where there is no helper
let helper,
  nth = 0;
const open = new Map();
function hire() {
  if (helper !== undefined) return helper;
  helper = null;
  if (!window.Worker || !window.OffscreenCanvas || !window.createImageBitmap) return null;
  try {
    helper = new Worker('src/engine/image-worker.js');
  } catch {
    return null;
  }
  helper.onmessage = (e) => {
    const [n, b] = e.data;
    open.get(n)?.(b);
    open.delete(n);
  };
  helper.onerror = () => {
    helper = null;
    open.forEach((r) => r());
    open.clear();
  };
  return helper;
}
async function pack(c) {
  const w = hire();
  if (w)
    try {
      const b = await createImageBitmap(c),
        n = ++nth,
        f =
          helper === w &&
          (await new Promise((r) => {
            open.set(n, r);
            w.postMessage([n, b], [b]);
            setTimeout(() => open.has(n) && helper?.onerror(), 4000);
          }));
      open.delete(n);
      if (f) return URL.createObjectURL(f);
    } catch (e) {
      helper = null;
    }
  return c.toDataURL('image/webp', 0.9);
}
// packs: images that wait while their picture is being packed
const packs = new Map(),
  show = (i, u) => {
    i.src = u;
    i.classList.add('in');
  };
function pump() {
  if (packs.size > 5) {
    app.job = pump;
    return;
  }
  const K = [...wait.keys()],
    k = K.find((k) => k.startsWith('pl:')) ?? K[0];
  if (k === undefined) {
    busy = false;
    return;
  }
  busy = true;
  let g = null,
    c = null;
  const job = () => {
    try {
      g ||= build(k);
      if (!ready(k, g)) {
        app.job = job;
        return;
      }
      c = shot(k, g);
    } catch (e) {
      console.error(e);
    }
    const L = wait.get(k) || [];
    wait.delete(k);
    if (c) {
      packs.set(k, L);
      pack(c).then((u) => {
        done[k] = u;
        packs.delete(k);
        L.forEach((i) => show(i, u));
      });
    }
    app.job = pump;
  };
  job();
}
export function thumbs(root = document) {
  root.querySelectorAll('img[data-th]:not([src])').forEach((i) => {
    const k = i.dataset.th;
    if (done[k]) show(i, done[k]);
    else (packs.get(k) || wait.get(k) || wait.set(k, []).get(k)).push(i);
  });
  if (!busy && wait.size) {
    busy = true;
    app.job = pump;
  }
}
export const th = (k, c = '', w = 150, h = 150) =>
  k.startsWith('b:')
    ? stamp(k.split(':')[1], c, w)
    : // a kind of bean is shown by its leaf, printed flat
      `<img class="th ${c}" data-th="${k}" alt="" width="${w}" height="${h}">`;

// ---- a drink cut in half, bottom to top
const label = (k) => (k === 'coffee' ? 'Coffee' : INGR.find((i) => i[0] === k)?.[2] || k),
  tone = (k) => INGR.find((i) => i[0] === k)?.[3];
let uid = 0;
export function layers(r) {
  const I = ingredients(r.ing),
    h = (k) => I.includes(k),
    t = `${r.n} ${r.ing || ''} ${r.how || ''}`.toLowerCase(),
    L = [];
  const add = (k, w, c, n) => L.push({ k, w, c, n: n || label(k) });
  if (h('condensed')) add('condensed', 15, '#f0d9a8');
  if (h('honey')) add('honey', 9, '#e0982a');
  if (h('rum')) add('rum', 13, '#c0762a');
  if (h('cocoa')) add('cocoa', 11, '#5a2f1c');
  add('coffee', /espresso|ristretto|macchiato/.test(t) ? 42 : 56, '#3a1a0d');
  if (h('coconut')) add('coconut', 18, '#f8f4ea');
  if (h('milk')) add('milk', /macchiato/.test(t) ? 12 : 26, '#e9cfa6');
  if (h('egg')) add('egg', 24, '#f3cd6a', 'Whipped egg');
  if (h('cream')) add('cream', 15, '#fff6e4');
  if (h('butter')) add('butter', 7, '#f6d56a');
  if (
    !L.some((l) => ['cream', 'egg', 'coconut', 'milk', 'butter'].includes(l.k)) &&
    /foam|froth|crema|cezve|turkish|espresso|whip|beat/.test(t)
  )
    add('foam', 8, '#c98b4a', /espresso/.test(t) ? 'Crema' : 'Foam');
  return {
    L,
    ice: h('ice') || /\biced|cold brew|cold coffee|cold espresso|served? cold|chilled|frapp|frozen/.test(t),
    spice: I.filter((k) =>
      [
        'cardamom',
        'cinnamon',
        'clove',
        'ginger',
        'saffron',
        'djar',
        'pepper',
        'nutmeg',
        'vanilla',
        'salt',
        'sugar',
        'rose',
        'chicory',
        'corn',
        'date',
      ].includes(k),
    ),
    fruit: h('lemon') ? '#f3da3b' : h('orange') ? '#ee8a26' : null,
    small: /espresso|ristretto|cezve|ibrik|turkish|demitasse|finjan|arabic|qahwa|gahwa|jebena|tinto|cafecito/.test(t),
  };
}
export function drink(r, o = {}) {
  const D = layers(r),
    id = 'd' + ++uid,
    k = D.ice ? 'tall' : D.small ? 'small' : hash(r.id || r.n) % 2 ? 'mug' : 'bowl',
    V = {
      tall: [[33, 20], [40, 128], 47],
      small: [[33, 62], [42, 124], 34],
      mug: [[28, 42], [31, 126], 42],
      bowl: [[22, 48], [40, 124], 46],
    }[k];
  const [[xt, yt], [xb, yb]] = V,
    side = (y) => {
      const t = (y - yt) / (yb - yt),
        e = k === 'bowl' ? t * t : t;
      return lerp(xt, xb, e);
    },
    W = 120;
  const sum = D.L.reduce((s, l) => s + l.w, 0),
    full = (yb - yt) * 0.88;
  let y = yb,
    out = '';
  const rows = [];
  D.L.forEach((l, i) => {
    const h = (l.w / sum) * full,
      y2 = y - h,
      a = side(y) + 1.5,
      b = side(y2) + 1.5;
    out += `<path d="M${b.toFixed(1)} ${y2.toFixed(1)}Q${W * 0.3} ${(y2 - 4).toFixed(1)} 60 ${y2.toFixed(1)}T${(W - b).toFixed(1)} ${y2.toFixed(1)}L${W - a} ${y + 5}H${a}Z" fill="${l.c}"/>`;
    rows.unshift({ ...l, y: (y + y2) / 2 });
    y = y2;
  });
  const r0 = rng(hash(r.n)),
    cubes = D.ice
      ? Array.from({ length: 5 }, (_, i) => {
          const X = lerp(side(60) + 14, W - side(60) - 14, r0()),
            Y = yt + 14 + i * 15,
            a = r0() * 50 - 25;
          return `<rect x="-8" y="-8" width="16" height="16" rx="3" fill="#e8f6fa" opacity=".62" stroke="#fff" transform="translate(${X.toFixed(1)} ${Y}) rotate(${a.toFixed(0)})"/>`;
        }).join('')
      : '',
    spice = D.spice
      .flatMap((s) =>
        Array.from(
          { length: 4 },
          () =>
            `<circle cx="${lerp(side(y) + 9, W - side(y) - 9, r0()).toFixed(1)}" cy="${(y + 2 + r0() * 4).toFixed(1)}" r="${s === 'cardamom' || s === 'clove' ? 2.2 : 1.5}" fill="${s === 'sugar' || s === 'salt' ? '#fff' : tone(s) || '#8a5a34'}"/>`,
        ),
      )
      .join('');
  const o1 = `M${xt} ${yt}${k === 'bowl' ? `C${xt + 1} ${yt + 50} ${xb - 5} ${yb} ${xb} ${yb}` : `L${xb} ${yb}`}H${W - xb}${k === 'bowl' ? `C${W - xb + 5} ${yb} ${W - xt - 1} ${yt + 50} ${W - xt} ${yt}` : `L${W - xt} ${yt}`}`,
    hand =
      k === 'mug' || k === 'small'
        ? `<path d="M${W - xt - 1} ${yt + 12}h9a12 12 0 0 1 0 ${k === 'small' ? 25 : 34}h-11" fill="none" stroke="#24130c" stroke-width="4"/>`
        : '';
  const svg = `<svg class="drink" viewBox="0 0 120 140" aria-hidden="true"><defs><clipPath id="${id}"><path d="${o1}Z"/></clipPath></defs>${hand}<path d="${o1}Z" fill="#fff" fill-opacity=".72"/><g clip-path="url(#${id})">${out}${cubes}${spice}<path d="M${xt + 7} ${yt}L${xb + 5} ${yb}" stroke="#fff" stroke-width="5" opacity=".38"/></g><path d="${o1}" fill="none" stroke="#24130c" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>${D.fruit ? `<circle cx="${W - xt - 2}" cy="${yt + 2}" r="11" fill="${D.fruit}" stroke="#24130c" stroke-width="2"/><path d="M${W - xt - 2} ${yt - 6}v16M${W - xt - 10} ${yt + 2}h16" stroke="#fff" stroke-width="1.5"/>` : ''}${D.spice.includes('cinnamon') ? `<path d="M${W - 48} ${yt + 34}L${W - 32} ${yt - 14}" stroke="#a3542a" stroke-width="6" stroke-linecap="round"/>` : ''}${k === 'tall' ? `<path d="M52 ${yb - 14}L70 4h12" fill="none" stroke="${C.cherry}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>` : `<g class="puff" fill="none" stroke="#24130c" stroke-width="3" stroke-linecap="round" opacity=".45"><path d="M48 ${yt - 9}c-6 -7 6 -10 0 -18"/><path d="M64 ${yt - 9}c-6 -7 6 -10 0 -18"/></g>`}</svg>`;
  return o.parts ? { svg, rows, spice: D.spice.map((s) => [label(s), tone(s)]), ice: D.ice } : svg;
}

// ---- steps as pictures
const VERB = [
  ['fire', /\b(boil|simmer|heat|brew|rise|reheat|warm|bring|cook|steam)/i],
  ['pan', /\b(roast|fry|toast|caramel)/i],
  ['mill', /\b(grind|pound|crush|crack|mill)/i],
  ['mix', /\b(stir|whisk|beat|mix|shake|blend|whip|dissolve|combine|froth)/i],
  ['sieve', /\b(strain|filter|drip|bloom|percolat|press|plunge)/i],
  ['clock', /\b(wait|steep|settle|rest|stand|minutes|infuse|sit)/i],
  ['ice', /\b(ice|chill|cool|cold|freeze)/i],
  ['drop', /\b(pour|add|top|fill|splash|put|place)/i],
  ['cup', /./],
];
const G = {
  fire: '<path d="M16 3c2 6 9 8 9 16a9 9 0 01-18 0c0-4 3-6 4-9 1 2 2 3 3 3 2-3 0-6 2-10z" fill="#c4703a"/><path d="M16 16c1 3 4 4 4 7a4 4 0 01-8 0c0-3 3-4 4-7z" fill="#d7a548"/>',
  pan: '<ellipse cx="13" cy="18" rx="10" ry="6" fill="#3a2f2a"/><ellipse cx="13" cy="17" rx="7.5" ry="4" fill="#8a4a24"/><path d="M22 16l8-5" stroke="#3a2f2a" stroke-width="4" stroke-linecap="round"/>',
  mill: '<path d="M7 14h18l-3 13H10z" fill="#8a4a24"/><path d="M15 17L23 4" stroke="#5a2f1c" stroke-width="5" stroke-linecap="round"/>',
  mix: '<path d="M16 3v11" stroke="#5a2f1c" stroke-width="4" stroke-linecap="round"/><path d="M16 13c-9 4-8 14 0 16c8-2 9-12 0-16zM16 13v16" fill="none" stroke="#7a8a8f" stroke-width="2.5"/>',
  sieve:
    '<path d="M4 7h24L18 20h-4z" fill="#fff" stroke="#5a2f1c" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 23v2M16 28v1" stroke="#5a2f1c" stroke-width="3" stroke-linecap="round"/>',
  clock:
    '<circle cx="16" cy="17" r="11" fill="#fff" stroke="#2d3f5c" stroke-width="3"/><path d="M16 11v6l5 3" fill="none" stroke="#a92c26" stroke-width="3" stroke-linecap="round"/>',
  ice: '<rect x="5" y="11" width="14" height="14" rx="3" fill="#bfe4ee" stroke="#41658a" stroke-width="2" transform="rotate(-12 12 18)"/><rect x="16" y="6" width="11" height="11" rx="3" fill="#dff3f7" stroke="#41658a" stroke-width="2" transform="rotate(14 21 11)"/>',
  drop: '<path d="M16 4c5 8 9 11 9 16a9 9 0 01-18 0c0-5 4-8 9-16z" fill="#4e9fc4"/><path d="M11 20a5 5 0 005 5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
  cup: '<path d="M5 11h18v6a8 8 0 01-8 8h-2a8 8 0 01-8-8z" fill="#a92c26"/><path d="M23 13h2a4 4 0 010 8h-3" fill="none" stroke="#a92c26" stroke-width="3"/><path d="M11 7c0-2 2-2 2-4M16 7c0-2 2-2 2-4" stroke="#24130c" stroke-width="2" fill="none" stroke-linecap="round"/>',
  hand: '<path d="M4 20l7-7 4 1h7a2.5 2.5 0 010 5h-6M11 24h9l8-7a2.5 2.5 0 00-4-3" fill="none" stroke="#8a4a24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  coin: '<circle cx="12" cy="19" r="8" fill="#d7a548" stroke="#a3701a" stroke-width="2"/><circle cx="21" cy="12" r="7" fill="#ffd866" stroke="#a3701a" stroke-width="2"/>',
  people:
    '<circle cx="10" cy="10" r="5" fill="#8a4a24"/><circle cx="22" cy="10" r="5" fill="#c98d48"/><path d="M2 27a8 8 0 0116 0z" fill="#a92c26"/><path d="M15 27a8 8 0 0115 0z" fill="#41658a"/>',
  sweet:
    '<circle cx="16" cy="17" r="11" fill="#e2a65a"/><circle cx="16" cy="17" r="4" fill="#f7efdb"/><path d="M8 13l3 2M20 9l1 3M23 20l-3-1M12 25l1-3" stroke="#a92c26" stroke-width="2.5" stroke-linecap="round"/>',
  talk: '<path d="M3 6h20v13H12l-6 6v-6H3z" fill="#567f4d"/><path d="M8 11h10M8 15h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  sun: '<circle cx="16" cy="16" r="7" fill="#d7a548"/><path d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l3 3M23 23l3 3M26 6l-3 3M9 23l-3 3" stroke="#c4703a" stroke-width="3" stroke-linecap="round"/>',
  no: '<circle cx="16" cy="16" r="11" fill="#fff" stroke="#a92c26" stroke-width="4"/><path d="M9 9l14 14" stroke="#a92c26" stroke-width="4"/>',
  leaf: '<path d="M5 27C4 12 14 5 28 5C28 20 20 28 8 24" fill="#567f4d"/><path d="M5 28C10 18 16 13 23 10" stroke="#fff" stroke-width="2" fill="none"/>',
  bed: '<path d="M4 26V12l12-8 12 8v14z" fill="#8aabb5"/><path d="M12 26v-8h8v8z" fill="#5a2f1c"/>',
  train:
    '<rect x="7" y="4" width="18" height="19" rx="5" fill="#41658a"/><rect x="10" y="8" width="12" height="7" rx="1.5" fill="#dff3f7"/><circle cx="12" cy="19" r="1.8" fill="#d7a548"/><circle cx="20" cy="19" r="1.8" fill="#d7a548"/><path d="M11 23l-4 6M21 23l4 6" stroke="#24130c" stroke-width="2.5"/>',
  bus: '<rect x="3" y="7" width="26" height="16" rx="4" fill="#c4703a"/><path d="M6 11h6v5H6zM14 11h6v5h-6zM22 11h4v5h-4z" fill="#dff3f7"/><circle cx="10" cy="24" r="3" fill="#24130c"/><circle cx="22" cy="24" r="3" fill="#24130c"/>',
  pin: '<path d="M16 30s10-10 10-17a10 10 0 10-20 0c0 7 10 17 10 17z" fill="#a92c26"/><circle cx="16" cy="13" r="4" fill="#fff"/>',
  walk: '<circle cx="17" cy="5" r="3" fill="#24130c"/><path d="M16 10l-3 8 5 4 1 7M13 18l-3 10M15 11l6 5" fill="none" stroke="#24130c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  music:
    '<path d="M11 24V7l14-3v17" fill="none" stroke="#6a6592" stroke-width="3"/><circle cx="8" cy="24" r="4" fill="#6a6592"/><circle cx="22" cy="21" r="4" fill="#6a6592"/>',
};
export const glyph = (k) => `<svg class="glyph" viewBox="0 0 32 32" aria-hidden="true">${G[k] || G.cup}</svg>`;
export const steps = (how) => {
  const L = (how || '')
    .replace(/\.$/, '')
    .split(
      /[.;]\s+|,\s*(?:then|and)\s+|\s+then\s+|,\s+(?=(?:add|pour|stir|boil|grind|strain|serve|top|let|drink|brew|simmer|whip|pound|beat|mix|heat|steep)\b)/i,
    )
    .map((s) => s.trim().replace(/^(and|then)\s+/i, ''))
    .filter((s) => s.length > 2);
  return L.map((s) => [VERB.find(([, r]) => r.test(s))[0], s[0].toUpperCase() + s.slice(1)]);
};
const MAN = [
  ['coin', /\b(pay|tip|bill|price|cost|money|cheap|change|round up|coins?)\b/i],
  ['no', /\b(never|do not|don.t|avoid|rude|refus|no takeaway|forbid|alcohol|smok)/i],
  ['sweet', /\b(sweet|cake|pastry|biscuit|bread|dates|snack|popcorn|sugar|breakfast|eat|food|dessert|cookie)/i],
  ['clock', /\b(hour|hours|morning|afternoon|evening|time|linger|slow|wait|late|noon|closed|sunday|ramadan|rush)/i],
  ['leaf', /\b(farm|harvest|estate|plantation|cherr|pick|garden|forest|hike|tour)/i],
  ['people', /\b(elder|guest|host|family|friend|together|social|share|shared|communal|greet)/i],
  ['hand', /\b(hand|hands|bow|offer|accept|serve)/i],
  ['talk', /\b(order|ask|say|word|talk|speak|language|call)/i],
  ['music', /\b(music|sing|poet|dance|festival|story|incense)/i],
  ['fire', /\b(roast|fire|boil|heat)/i],
  ['sun', /\b(outdoor|terrace|street|beach|hot|season|heat)/i],
];
export const manner = (t) => (MAN.find(([, r]) => r.test(t)) || ['cup'])[0];

// ---- mountains to altitude, months, opening hours
export function peaks(R, sel, col) {
  const L = R.map((r, i) => ({ r, i }))
    .filter((o) => o.r.lo || o.r.hi)
    .sort((a, b) => (a.r.hi || a.r.lo) - (b.r.hi || b.r.lo));
  if (!L.length) return '';
  const n = L.length,
    W = Math.max(440, n * 62),
    H = 210,
    top = Math.max(1200, ...L.map((o) => o.r.hi || o.r.lo)) * 1.12,
    y = (m) => H - 26 - (m / top) * (H - 46),
    step = top > 1900 ? 1000 : 500,
    w = W / n;
  let g = '';
  for (let m = step; m < top; m += step)
    g += `<path d="M0 ${y(m).toFixed(1)}H${W}" stroke="#24130c" stroke-opacity=".16" stroke-dasharray="3 5"/><text x="4" y="${(y(m) - 4).toFixed(1)}" font-size="11">${m} m</text>`;
  return `<div class="peaks"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="Growing regions by altitude">${g}${L.map(
    ({ r, i }, j) => {
      const x = w * (j + 0.5),
        hi = r.hi || r.lo,
        lo = Math.min(r.lo || hi * 0.8, hi - 60),
        t = y(hi),
        b = y(Math.max(0, lo)),
        h = Math.max(w * 0.72, 34),
        base = H - 26,
        k = (q) => (q - t + 10) / (base - t + 10);
      return `<g class="pk ${i === sel ? 'on' : ''}" data-do="region" data-v="${i}" tabindex="0" role="button" aria-label="${esc(r.n)}, ${esc(r.alt || hi + ' m')}"><path d="M${x} ${t - 10}L${x + h} ${base}H${x - h}Z" fill="${j % 2 ? '#8fb58a' : '#a9c79c'}"/><path d="M${x} ${t - 10}L${x + h * k(b)} ${b}Q${x} ${b + 7} ${x - h * k(b)} ${b}Z" fill="${i === sel ? C.cherry : '#35603f'}"/><circle cx="${x}" cy="${(t + b) / 2 + 3}" r="3.5" fill="${i === sel ? '#fff' : C.cherry}"/></g>`;
    },
  ).join(
    '',
  )}<rect y="${H - 26}" width="${W}" height="26" fill="#6b4226"/>${L.map(({ r }, j) => `<text x="${w * (j + 0.5)}" y="${H - 9}" font-size="11.5" fill="#fff" text-anchor="middle">${esc(r.n.length > w / 6.6 ? r.n.slice(0, Math.floor(w / 6.6) - 1).trim() + '…' : r.n)}</text>`).join('')}</svg></div>`;
}
const M3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const month = (i) => M3[i];
export function wheel(H, F, mid = '') {
  // twelve petals: harvest fills them, festivals sit outside
  const mx = Math.max(1, ...H),
    p = (r, a) => [100 + Math.sin(a) * r, 100 - Math.cos(a) * r],
    seg = (r0, r1, i) => {
      const a = ((i - 0.46) / 12) * 6.2832,
        b = ((i + 0.46) / 12) * 6.2832,
        q = [p(r0, a), p(r1, a), p(r1, b), p(r0, b)].map((v) => v.map((n) => n.toFixed(1)).join(' '));
      return `M${q[0]}L${q[1]}A${r1} ${r1} 0 0 1 ${q[2]}L${q[3]}A${r0} ${r0} 0 0 0 ${q[0]}Z`;
    };
  return `<svg class="wheel yr" viewBox="0 0 200 200" role="img" aria-label="Harvest: ${
    H.map((h, i) => (h ? M3[i] : ''))
      .filter(Boolean)
      .join(', ') || 'not recorded'
  }. Festivals: ${
    F.map((f, i) => (f ? M3[i] : ''))
      .filter(Boolean)
      .join(', ') || 'not recorded'
  }.">${H.map((h, i) => {
    const t = p(82, (i / 12) * 6.2832),
      s = p(56, (i / 12) * 6.2832);
    return `<path d="${seg(38, 72, i)}" fill="#e4d6ae"/>${h ? `<path d="${seg(38, lerp(50, 72, h / mx), i)}" fill="${C.cherry}"/>` : ''}<text x="${t[0].toFixed(1)}" y="${(t[1] + 4).toFixed(1)}" font-size="10.5" text-anchor="middle" font-weight="600">${M3[i]}</text>${F[i] ? `<path d="M0 -8L2.3 -2.6 8 -2.5 3.7 1.3 5 7 0 3.9 -5 7 -3.7 1.3 -8 -2.5 -2.3 -2.6Z" fill="#d7a548" stroke="#24130c" stroke-width="1.2" transform="translate(${s[0].toFixed(1)} ${s[1].toFixed(1)}) scale(1.150)"/>` : ''}`;
  }).join('')}<circle cx="100" cy="100" r="33" fill="#f7efdb"/><g transform="translate(100 100)">${mid}</g></svg>`;
}
export function hours(t) {
  // [open, close] in hours when the text is plain enough to read
  if (!t) return null;
  if (/24 ?(h|hours)|24\/7/i.test(t)) return [0, 24];
  const m = t.match(
    /(\d{1,2})(?:[:.](\d{2}))?\s*([ap])?\.?(?:m\b\.?)?\s*(?:–|—|-|to)\s*(\d{1,2})(?:[:.](\d{2}))?\s*([ap])?\.?(?:m\b)?/i,
  );
  if (!m) return null;
  let [, a, am, ap, b, bm, bp] = m;
  a = +a;
  b = +b;
  if (a > 24 || b > 24) return null;
  bp = bp?.toLowerCase();
  ap = ap?.toLowerCase() || (bp && a < 12 ? (bp === 'p' && a < b && a < 6 ? 'p' : 'a') : ap);
  if (ap === 'p' && a < 12) a += 12;
  if (ap === 'a' && a === 12) a = 0;
  if (bp === 'p' && b < 12) b += 12;
  if (bp === 'a' && b === 12) b = 24;
  a += (+am || 0) / 60;
  b += (+bm || 0) / 60;
  if (b <= a) b += 24;
  return b - a > 1 && b - a <= 24 ? [a, b] : null;
}
export function dial(h) {
  const p = (r, t) => {
      const a = (t / 24) * 6.2832;
      return `${(50 + Math.sin(a) * r).toFixed(1)} ${(50 - Math.cos(a) * r).toFixed(1)}`;
    },
    [a, b] = h,
    L = b - a;
  return `<svg class="dial" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#2d3f5c"/><path d="M4 50A46 46 0 0 1 96 50Z" fill="#2d3f5c"/><path d="M50 50L${p(46, 6)}A46 46 0 0 1 ${p(46, 18)}Z" fill="#8fc6e2"/>${L >= 23.9 ? `<circle cx="50" cy="50" r="39" fill="none" stroke="${'#d7a548'}" stroke-width="9"/>` : `<path d="M${p(39, a)}A39 39 0 ${L > 12 ? 1 : 0} 1 ${p(39, b)}" fill="none" stroke="#d7a548" stroke-width="9" stroke-linecap="round"/>`}<circle cx="50" cy="50" r="27" fill="#f7efdb"/><text x="50" y="47" text-anchor="middle" font-size="12" font-weight="600">${clk(a)}</text><text x="50" y="62" text-anchor="middle" font-size="12" font-weight="600">${clk(b)}</text></svg>`;
}
const clk = (t) => {
  t = t % 24;
  const h = Math.floor(t),
    m = Math.round((t - h) * 60);
  return `${h}:${String(m).padStart(2, '0')}`;
};
export const sacks = (n) =>
  `<svg class="sacks" viewBox="0 0 ${Math.min(n, 5) * 26 + 14} ${n > 5 ? 70 : 42}" aria-hidden="true">${Array.from(
    { length: n },
    (_, i) => {
      const x = i < 5 ? i * 26 + 3 : (i - 5) * 26 + 16,
        y = i < 5 ? (n > 5 ? 32 : 4) : 4;
      return `<g transform="translate(${x} ${y})"><path d="M5 6C-2 14 -1 34 4 36H26C31 34 32 14 25 6L21 2H9Z" fill="#d9b27a" stroke="#6b4226" stroke-width="1.8"/><path d="M8 7h14" stroke="#a92c26" stroke-width="2.5"/><ellipse cx="15" cy="21" rx="5" ry="7" fill="#6b3a1c" transform="rotate(24 15 21)"/><path d="M17.5 15c-3.5 4 1 7 -5 12" stroke="#d9b27a" stroke-width="1.5" fill="none"/></g>`;
    },
  ).join('')}</svg>`;
export const sprout = (k) =>
  `<svg class="sprout" viewBox="0 0 90 80" aria-hidden="true"><path d="M10 66h70l-6 12H16z" fill="#8a4a24"/><ellipse cx="45" cy="66" rx="35" ry="5" fill="#4a2513"/>${k === 'no' ? '<path d="M30 60h30l-3 -16h-24z" fill="#f7efdb" stroke="#24130c" stroke-width="2.5"/><path d="M60 48h6a5 5 0 010 9h-7" fill="none" stroke="#24130c" stroke-width="2.5"/><ellipse cx="45" cy="45" rx="12" ry="2.5" fill="#3a1a0d"/>' : k === 'trial' ? '<path d="M45 66V48" stroke="#2f7a4c" stroke-width="4"/><path d="M45 50C34 48 30 38 30 34C42 34 45 42 45 50ZM45 48C56 46 60 36 60 32C48 32 45 40 45 48Z" fill="#567f4d"/>' : `<path d="M45 66V${k === 'yes' ? 14 : 28}" stroke="#6b4226" stroke-width="4"/>${(k === 'yes' ? [22, 36, 50] : [36, 50]).map((y, i) => `<path d="M45 ${y + 6}C${24 - i * 4} ${y + 8} ${20 - i * 4} ${y - 6} ${18 - i * 4} ${y - 8}C34 ${y - 12} 45 ${y - 2} 45 ${y + 6}ZM45 ${y + 6}C${66 + i * 4} ${y + 8} ${70 + i * 4} ${y - 6} ${72 + i * 4} ${y - 8}C56 ${y - 12} 45 ${y - 2} 45 ${y + 6}Z" fill="${i % 2 ? '#35603f' : '#567f4d'}"/>${[37, 53].map((x) => `<path d="M${x} ${y + 1}l1.5 3.7 4 .3 -3 2.6 1 3.9 -3.5 -2.1 -3.5 2.1 1 -3.9 -3 -2.6 4 -.3z" fill="#fffdf4" stroke="#24130c" stroke-width=".8" stroke-linejoin="round"/>`).join('')}`).join('')}`}</svg>`;
