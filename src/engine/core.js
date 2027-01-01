// Renderer, main loop, tweening, pointer input and the shared "coffee" shader code.
import * as THREE from 'three';
export { THREE };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const THE = new Set('BS CF KM CG CD DO GM MV MH NL PH SC SB AE GB US'.split(' '));
export const the = (d) => (THE.has(d.iso) ? 'the ' : '') + (d.name || d.n); // 'the Netherlands', but 'Nepal'
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const fmt = (n) => Number(n).toLocaleString('en-GB');
export const hash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
export const rng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const fold = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/ı/g, 'i')
    .replace(/ø/gi, 'o')
    .replace(/ł/gi, 'l')
    .toLowerCase();
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// colours follow a bean through its life: cherry, leaf, green bean, crema, roast
export const C = {
  cherry: '#a92c26',
  leaf: '#1f4a38',
  jade: '#b7c6a4',
  crema: '#d8a05c',
  roast: '#24130c',
  cinnamon: '#8a4a24',
  gold: '#d9a441',
  blossom: '#f7efdb',
};
export const REGION = {
  Africa: { a: '#e3c27c', b: '#c48a45', ink: '#7a4a1c' },
  Asia: { a: '#a9c0a8', b: '#6a8d78', ink: '#33564a' },
  Americas: { a: '#dfa283', b: '#b05f45', ink: '#7c3324' },
  Europe: { a: '#b3bfc4', b: '#758ba0', ink: '#36506b' },
  Oceania: { a: '#dcbcb0', b: '#b07f7c', ink: '#7a4048' },
  World: { a: '#d0d2b0', b: '#8f9c7a', ink: '#3c5139' },
};
export const TYPE = {
  cafe: ['Café', '#f7efdb'],
  heritage: ['Old or traditional', '#b8733a'],
  roastery: ['Roastery', '#7a3b1d'],
  farm: ['Farm or estate', '#4f7a4c'],
  museum: ['Museum', '#4a6a8c'],
  street: ['Street or market', '#d9a441'],
};

export const canvas = $('#gl');
export const renderer = (() => {
  try {
    return new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    // No WebGL: an old computer, or a search engine. The start page in index.html then shows its text and the way to the guide.
    document.body.dataset.screen = 'plain';
    throw e;
  }
})();
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setClearColor(0, 0);
renderer.localClippingEnabled = true;
let ratio = Math.min(devicePixelRatio || 1, 2);
const full = ratio;
renderer.setPixelRatio(ratio);

// a photo studio made of soft boxes, for reflections
const pm = new THREE.PMREMGenerator(renderer),
  envs = {};
export function studio(tint = '#d9e3c8') {
  if (envs[tint]) return envs[tint];
  const s = new THREE.Scene(),
    box = (w, h, x, y, z, col, i) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: 2 }),
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
  const room = new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 16),
    new THREE.ShaderMaterial({
      side: 1,
      uniforms: { c: { value: new THREE.Color(tint) } },
      vertexShader:
        'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 p;uniform vec3 c;void main(){float h=p.y*.5+.5;gl_FragColor=vec4(mix(vec3(.40,.35,.31),mix(c,vec3(1.),.62)*1.08,smoothstep(.34,.62,h)),1.);}',
    }),
  );
  s.add(room);
  box(9, 5, -9, 9, 6, '#fff7ea', 9);
  box(3, 10, 12, 4, 3, '#ffffff', 5);
  box(10, 3, 2, 12, -8, '#ffffff', 5);
  box(2, 7, -12, 2, -6, '#ffd9a8', 3);
  for (const [a, w, k] of [
    [-0.95, 1.5, 5],
    [0.62, 1.1, 6],
    [1.7, 2.2, 3],
    [2.6, 1, 4],
    [3.6, 2, 3],
  ])
    box(w, 7, Math.sin(a) * 13, 2.4, Math.cos(a) * 13, '#fffaf0', k);
  for (const a of [-0.45, 0.3, 1.1, 2.1, 4.3]) box(1.6, 9, Math.sin(a) * 13.5, 1.5, Math.cos(a) * 13.5, '#2c211b', 1);
  return (envs[tint] = pm.fromScene(s, 0.03).texture);
}

// ---- views and loop
export const app = { view: null, t: 0, shake: 0 };
const views = [];
export const addView = (v) => (views.push(v), v);
function size() {
  const w = innerWidth,
    h = innerHeight;
  renderer.setSize(w, h, false);
  for (const v of views) {
    v.camera.aspect = w / h;
    v.camera.updateProjectionMatrix();
    v.resize?.(w, h);
  }
}
addEventListener('resize', size);
// The graphics chip needs its own translation (a "program") of every kind of material. A browser
// makes one when such a thing is first drawn, and on a first visit the whole page stood still for
// that: three seconds in Chrome, six in Safari. So admit() goes over a scene before it is drawn. It
// has the programs of new kinds made beside the page, keeps those things out of the picture until
// they are ready, and then lets them in a few per frame, because even a finished program costs up
// to 20 ms at first contact. Everything else goes on moving.
// It returns how many things still wait. A program is kept for the whole session, so each is made
// once.
const made = new WeakMap(),
  moods = {},
  cast = [],
  dark = new THREE.WebGLRenderTarget(4, 4),
  LIMIT = 20000;
let spent = 0,
  places = 2,
  quota = 2,
  news = 0;
const group = (L) => ({ traverse: (f) => L.forEach(f), traverseVisible() {} }),
  dress = (o, m) => Object.assign(Object.create(o), { material: m });
const shade = (m) =>
  Object.assign(new THREE.MeshDepthMaterial(), {
    side: m.shadowSide ?? [1, 0, 2][m.side],
    map: m.map ?? null,
    alphaMap: m.alphaMap ?? null,
    alphaTest: m.alphaToCoverage ? 0.5 : m.alphaTest,
  });
const fine = (p) => {
  if (p.fine) return true;
  if (spent > 6 || !p.isReady()) return false;
  const t = performance.now();
  p.getUniforms();
  p.getAttributes();
  spent += performance.now() - t;
  return (p.fine = true);
};
function translate(L, root, cam, shadows) {
  // L: [thing, material, entry, kind]
  renderer.compile(group(L.map((f) => dress(f[0], f[1]))), cam, root);
  const D = shadows
    ? L.filter((f) => f[0].castShadow).map((f) => [f[0], f[0].customDepthMaterial || shade(f[1]), f[2], f[3]])
    : [];
  // the shadows have programs of their own
  if (D.length) {
    const fog = root.fog,
      to = renderer.getRenderTarget();
    root.fog = null;
    renderer.setRenderTarget(dark);
    renderer.compile(group(D.map((f) => dress(f[0], f[1]))), cam, root);
    renderer.setRenderTarget(to);
    root.fog = fog;
  }
  for (const [, , r, kind] of L) {
    r.k.set(kind, []);
    r.at = performance.now();
  }
  for (const [, m, r, kind] of [...L, ...D])
    for (const p of renderer.properties.get(m).programs?.values() || []) {
      if (!p.kept) {
        p.kept = 1;
        p.usedTimes++;
      }
      if (!p.drawn) r.k.get(kind).push(p);
    }
}
export function admit(root, cam, skin) {
  let d = 0,
    h = 0,
    p = 0,
    s = 0,
    c = 0,
    left = 0,
    fresh = null;
  const T = performance.now();
  cast.length = 0;
  root.traverseVisible((o) => {
    if (o.isLight) {
      if (o.isDirectionalLight) d++;
      else if (o.isHemisphereLight) h++;
      else if (o.isPointLight) p++;
      else if (o.isSpotLight) s++;
      if (o.castShadow) c++;
    } else if (o.material) cast.push(o);
  });
  const mood = (moods[[d, h, p, s, c, root.fog ? (root.fog.isFogExp2 ? 2 : 1) : 0, root.environment ? 1 : 0]] ??=
    Object.keys(moods).length + 1);
  for (let turn = 0; turn < 2; turn++) {
    left = 0;
    for (const o of cast) {
      const g = o.geometry,
        a = g.attributes,
        kind =
          (o.isInstancedMesh ? 1 : 0) +
          (o.instanceColor ? 2 : 0) +
          (o.isPoints ? 4 : 0) +
          (a.normal ? 8 : 0) +
          (a.color?.itemSize === 4 ? 16 : 0) +
          (g.morphAttributes.position ? 32 : 0) +
          (o.castShadow ? 64 : 0) +
          mood * 128,
        M = skin || o.material,
        many = Array.isArray(M);
      let ok = true;
      for (let i = 0, n = many ? M.length : 1; i < n; i++) {
        const m = many ? M[i] : M;
        if (!m.visible) continue;
        const v = m.transparent && m.side === 2 && !m.forceSinglePass ? -1 : m.version;
        let r = made.get(m); // glass is drawn back and front in turn, which moves its version number with every frame
        if (!r || r.v !== v) made.set(m, (r = { v, k: new Map(), at: T }));
        const w = r.k.get(kind);
        if (w === null) continue;
        if (w === undefined) {
          if (!turn) (fresh ||= []).push([o, m, r, kind]);
          ok = false;
          continue;
        }
        let k = 0;
        for (const q of w)
          if (!q.drawn) {
            if (!fine(q) && T - r.at < LIMIT) k = 999;
            else k++;
          }
        if (k > 99 || (k > quota && quota < places)) {
          ok = false;
          continue;
        }
        // the first of a frame always gets in, even with more programs than places
        if (k) {
          quota = Math.max(0, quota - k);
          news += k;
          for (const q of w) q.drawn = 1;
        }
        r.k.set(kind, null);
      }
      if (ok) {
        if (o.userData.asleep) {
          o.layers.mask = o.userData.asleep;
          delete o.userData.asleep;
        }
      } else {
        left++;
        if (!o.userData.asleep) {
          o.userData.asleep = o.layers.mask;
          o.layers.mask = 0;
        }
      }
    }
    if (!fresh || turn) break;
    for (let i = 0; i < fresh.length && performance.now() - T < 9; i += 8)
      translate(fresh.slice(i, i + 8), root, cam, c);
  }
  return left;
}
// how long did the chip take over the new ones?
export function drawn() {
  if (!news) return;
  const t = performance.now();
  renderer.getContext().getError();
  const cost = performance.now() - t;
  places = cost > 12 ? Math.max(1, places >> 1) : Math.min(64, places * 2);
  news = 0;
}
const shown = [];
// resolves when the view of the moment is complete and has been drawn
export const settle = () => new Promise((r) => shown.push(r));
export function setView(v) {
  if (app.view === v) return;
  app.view?.leave?.();
  app.view = v;
  sharp(v._ratio ?? full);
  v.enter?.();
  size();
}
const sharp = (x) => {
  ratio = x;
  if (app.view) app.view._ratio = x;
  if (renderer.getPixelRatio() !== x) renderer.setPixelRatio(x);
  sum = 0;
  frames = -30;
};
let last = 0,
  sum = 0,
  frames = -30;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000;
  last = now;
  spent = 0;
  quota = places;
  const dt = Math.min(0.05, raw);
  app.t += dt;
  app.dt = dt;
  for (const t of [...tweens]) {
    t.e += calm ? dt * 4 : dt;
    const k = clamp(t.e / t.d);
    t.f(t.ease(k));
    if (k >= 1) {
      tweens.delete(t);
      t.done();
    }
  }
  if (app.view) {
    app.view.update(dt, app.t);
    app.after?.(dt, app.t);
  }
  if (app.view) {
    const left = admit(app.view.scene, app.view.camera);
    if (app.job) {
      const j = app.job;
      app.job = null;
      j();
    }
    // small pictures are drawn first, so the scene covers the traces
    const R = app.view.rect;
    if (R) {
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setViewport(R.x, innerHeight - R.y - R.h, R.w, R.h);
      renderer.setScissor(R.x, innerHeight - R.y - R.h, R.w, R.h);
      renderer.setScissorTest(true);
    }
    if (!R || R.h > 4) renderer.render(app.view.scene, app.view.camera);
    if (R) {
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, innerWidth, innerHeight);
    }
    drawn();
    if (left) {
      sum = 0;
      frames = -30;
    } else for (const f of shown.splice(0)) f();
  }
  // Smooth beats sharp: 75 frames are timed, and a view that runs below about 52 a second is drawn
  // a little smaller. Every view remembers its own size, so light ones stay fully sharp.
  if (raw < 0.12 && ++frames > 0) {
    sum += raw;
    if (frames >= 75) {
      const t = sum / frames,
        v = app.view;
      sum = frames = 0;
      if (v && ratio > 1 && t > (v._fixed ? 0.04 : ratio > 1.5 ? 0.0192 : 0.025)) {
        if (!v._fixed && ratio <= 1.25 && t < 0.036) {
          v._fixed = true;
          sharp(full);
        } else sharp(Math.max(1, ratio - 0.25));
        size();
      }
    }
  }
}
// a screen that only runs at 30 gains nothing from a softer picture, so it gets the sharp one back
export const start = () => {
  size();
  requestAnimationFrame((t) => {
    last = t;
    frame(t);
  });
};

const tweens = new Set();
export const ease = {
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t * t * t,
  back: (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2,
  lin: (t) => t,
};
export const tween = (d, f, e = ease.io) => new Promise((done) => tweens.add({ d, f, ease: e, e: 0, done }));
export const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

// ---- pointer input goes to whichever view is active
export const pointer = { x: 0, y: 0, down: false, over: false, moved: 0 };
const pts = new Map();
let pinch = 0,
  mid = null;
const middle = (a, b) => [(a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2];
const down = (e) => {
  if (e.target === canvas) {
    canvas.setPointerCapture(e.pointerId);
    canvas.focus({ preventScroll: true });
  }
  pts.set(e.pointerId, e);
  if (pts.size === 2) {
    const [a, b] = [...pts.values()];
    pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    mid = middle(a, b);
  }
  Object.assign(pointer, { x: e.clientX, y: e.clientY, down: true, moved: 0 });
  app.view?.down?.(e);
};
const move = (e) => {
  if (e.target !== canvas && !pts.has(e.pointerId)) return;
  const dx = e.clientX - pointer.x,
    dy = e.clientY - pointer.y;
  pointer.over = true;
  if (pts.has(e.pointerId)) pts.set(e.pointerId, e);
  if (pts.size === 2) {
    const [a, b] = [...pts.values()],
      d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const m = middle(a, b);
    app.view?.zoom?.(pinch / d, ...m);
    app.view?.pan?.(m[0] - mid[0], m[1] - mid[1]);
    mid = m;
    pinch = d;
    pointer.moved = 99;
    return;
  }
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  if (pointer.down) {
    pointer.moved += Math.abs(dx) + Math.abs(dy);
    app.view?.drag?.(dx, dy, e);
  } else app.view?.hover?.(e);
};
const up = (e) => {
  pts.delete(e.pointerId);
  for (const p of pts.values()) {
    pointer.x = p.clientX;
    pointer.y = p.clientY;
  }
  // the finger that stays goes on from where it is
  if (!pointer.down || pts.size) return;
  pointer.down = false;
  app.view?.up?.(e);
  if (pointer.moved < 8 && e.type === 'pointerup' && e.target === canvas) app.view?.click?.(e);
};
const hear = (el) => {
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
};
// a drag or a pinch may also begin on the small things that float over the view: the names on a
// map, the brass dots on a pot. The end of such a drag is no click
export const grab = (el) => {
  if (!el) return;
  hear(el);
  el.addEventListener(
    'click',
    (e) => {
      if (e.detail && pointer.moved >= 8) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
};
hear(canvas);
addEventListener('pointerup', up);
grab(document.querySelector('#labels'));
canvas.addEventListener('pointerleave', () => {
  pointer.over = false;
  app.view?.out?.();
});
// with ctrlKey: a pinch on a trackpad
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    app.view?.zoom?.(Math.exp(clamp(e.deltaY, -60, 60) * (e.ctrlKey ? 0.012 : 0.0022)), e.clientX, e.clientY);
  },
  { passive: false },
);
let grow = 1;
// the same pinch in Safari
for (const k of ['gesturestart', 'gesturechange', 'gestureend'])
  canvas.addEventListener(
    k,
    (e) => {
      e.preventDefault();
      if (k === 'gesturestart') grow = 1;
      else if (!pts.size && e.scale) {
        app.view?.zoom?.(grow / e.scale, e.clientX, e.clientY);
        grow = e.scale;
      }
    },
    { passive: false },
  );

// ---- an orbiting camera with inertia
export class Orbit {
  constructor(cam, o) {
    this.cam = cam;
    Object.assign(
      this,
      {
        target: new THREE.Vector3(),
        dist: 10,
        th: 0,
        ph: 0.9,
        min: 3,
        max: 30,
        phMin: 0.15,
        phMax: 1.45,
        vt: 0,
        vp: 0,
        spin: 0,
        enabled: true,
        off: 0,
      },
      o,
    );
    this.gd = this.dist;
  }
  drag(dx, dy) {
    if (!this.enabled) return;
    this.vt = -dx * 0.0052;
    this.vp = -dy * 0.0042;
    this.th += this.vt;
    this.ph = clamp(this.ph + this.vp, this.phMin, this.phMax);
    this.touched = app.t;
  }
  zoom(f) {
    if (this.enabled) {
      this.gd = clamp(this.gd * f, this.min, this.max);
      this.touched = app.t;
    }
  }
  update(dt) {
    if (!pointer.down) {
      this.th += this.vt;
      this.ph = clamp(this.ph + this.vp, this.phMin, this.phMax);
    }
    const k = Math.exp(-dt * 6);
    this.vt *= k;
    this.vp *= k;
    if (!calm && !pointer.down) this.th += this.spin * dt;
    this.dist = lerp(this.dist, this.gd, 1 - Math.exp(-dt * 7));
    if (this.gt) {
      this.target.lerp(this.gt, 1 - Math.exp(-dt * 7));
      if (this.target.distanceToSquared(this.gt) < 1e-6) this.gt = null;
    }
    const s = Math.sin(this.ph);
    this.cam.position.set(
      this.target.x + this.dist * s * Math.sin(this.th),
      this.target.y + this.dist * Math.cos(this.ph),
      this.target.z + this.dist * s * Math.cos(this.th),
    );
    this.cam.lookAt(this.target);
    // slide the picture sideways so panels do not cover the subject
    const w = innerWidth,
      h = innerHeight;
    this.o = lerp(this.o ?? 0, this.off, 1 - Math.exp(-dt * 5));
    this.oy = lerp(this.oy ?? 0, this.offY || 0, 1 - Math.exp(-dt * 5));
    this.cam.setViewOffset(w, h, this.o * w, this.oy * h, w, h);
  }
  fly(o, d = 1.4) {
    const a = { t: this.target.clone(), d: this.dist, th: this.th, ph: this.ph };
    this.vt = this.vp = 0;
    this.gt = null;
    let th = o.th ?? a.th;
    th += Math.round((a.th - th) / 6.2832) * 6.2832;
    return tween(d, (k) => {
      if (o.target) this.target.lerpVectors(a.t, o.target, k);
      this.dist = this.gd = lerp(a.d, o.dist ?? a.d, k);
      this.th = lerp(a.th, th, k);
      this.ph = lerp(a.ph, o.ph ?? a.ph, k);
    });
  }
}

// ---- GLSL shared by every coffee surface
export const GLSL = /* glsl */ `
float h31(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec3(3.1,1.7,2.3);a*=.5;}return s;}
vec2 cell(vec3 x){vec3 i=floor(x),f=fract(x);float d=9.,e=9.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++){vec3 g=vec3(a,b,c);vec3 r=g+vec3(h31(i+g),h31(i+g+7.7),h31(i+g+3.3))-f;float q=dot(r,r);if(q<d){e=d;d=q;}else if(q<e)e=q;}return sqrt(vec2(d,e));}
const vec3 DEEP=vec3(.0092,.0026,.0012),MID=vec3(.072,.0205,.0065),CREMA=vec3(.62,.29,.085),FOAM=vec3(.90,.66,.36);
// offshore distance d (any unit), scale k, position p -> colour (rgb) and foam amount (a)
vec4 coffee(vec3 p,float d,float k,float t){
 float a=fbm(p*1.1+vec3(0.,t*.03,0.)),b=fbm(p*2.3+a*2.2-vec3(t*.022,0.,t*.017));
 float w=max(0.,d+(b-.47)*k*2.2);
 float shore=exp(-w/(k*.42)),ring=smoothstep(.30,.95,.5+.5*sin(w/k*5.2-t*.55+a*3.))*exp(-w/(k*1.25));
 float drift=smoothstep(.46,.80,b)*.36;
 vec3 c=mix(DEEP,MID,drift+.18*a);float f=clamp(shore*.95+ring*.62,0.,1.);
 vec2 bub=cell(p*44.);f*=.90+.20*smoothstep(.0,.35,bub.y-bub.x);
 c=mix(c,CREMA,smoothstep(.04,.6,f));c=mix(c,FOAM,smoothstep(.55,1.,f));return vec4(c,f);}
vec3 softbox(vec3 r){float a=smoothstep(.0,.10,.36-abs(r.x+.42))*smoothstep(.0,.10,.24-abs(r.y-.58));float bar=smoothstep(.0,.05,.045-abs(r.x+.42))+smoothstep(.0,.05,.035-abs(r.y-.58));
 float b=smoothstep(.0,.12,.13-abs(r.x-.78))*smoothstep(.0,.2,.5-abs(r.y-.15));return vec3(1.,.96,.88)*a*(1.-.75*min(1.,bar))*step(0.,r.z)*1.5+vec3(.9,1.,.95)*b*.5;}
`;

export function steamTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const r = rng(5);
  for (let i = 0; i < 26; i++) {
    const a = r() * 6.28,
      q = r() * 30,
      px = 64 + Math.cos(a) * q,
      py = 64 + Math.sin(a) * q,
      s = 14 + r() * 22,
      g = x.createRadialGradient(px, py, 0, px, py, s);
    g.addColorStop(0, 'rgba(255,255,255,.11)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  }
  const t = new THREE.CanvasTexture(c);
  return t;
}
export const steamTex = steamTexture();
// rising steam made of soft sprites
export class Steam extends THREE.Group {
  constructor(n = 12, { r = 1, h = 3, size = 1.6, op = 0.5, speed = 0.25 } = {}) {
    super();
    Object.assign(this, { r, h, sz: size, op, speed, amount: 1 });
    this.p = [];
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0 }),
      );
      const a = Math.random() * 6.28,
        q = Math.sqrt(Math.random()) * r;
      s.userData = { x: Math.cos(a) * q, z: Math.sin(a) * q, k: i / n, w: Math.random() * 6 };
      this.add(s);
      this.p.push(s);
    }
  }
  tick(dt, t) {
    for (const s of this.p) {
      const u = s.userData;
      u.k += dt * this.speed * (0.8 + 0.4 * Math.sin(u.w));
      if (u.k > 1) u.k -= 1;
      const k = u.k;
      s.position.set(
        u.x + Math.sin(t * 0.6 + u.w + k * 3) * 0.18 * this.r * (1 + k),
        k * this.h,
        u.z + Math.cos(t * 0.5 + u.w) * 0.1 * this.r,
      );
      const z = this.sz * (0.55 + k * 1.1);
      s.scale.set(z, z, 1);
      s.material.rotation = u.w + t * 0.08;
      s.material.opacity = this.op * this.amount * Math.sin(Math.PI * Math.min(1, k * 1.05)) ** 1.4;
    }
  }
}
export function dispose(o) {
  o.traverse((m) => {
    m.geometry?.dispose();
    if (m.material)
      (Array.isArray(m.material) ? m.material : [m.material]).forEach((k) => {
        if (!k.userData.shared) {
          k.map && k.map !== steamTex && k.map.dispose();
          k.dispose();
        }
      });
  });
  o.removeFromParent();
}
export function loadGray(url) {
  // exact pixel values of a grey PNG
  return new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => {
      const c = document.createElement('canvas');
      c.width = i.width;
      c.height = i.height;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(i, 0, 0);
      const d = x.getImageData(0, 0, i.width, i.height).data,
        o = new Uint8Array(i.width * i.height);
      for (let k = 0; k < o.length; k++) o[k] = d[k * 4];
      ok({ w: i.width, h: i.height, d: o });
    };
    i.onerror = () => no(new Error('Could not load ' + url));
    i.src = url;
  });
}
