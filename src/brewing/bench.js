// The bench: handle tools, and brew.
import {
  THREE,
  app,
  C,
  REGION,
  Orbit,
  Steam,
  tween,
  ease,
  clamp,
  lerp,
  smooth,
  studio,
  dispose,
  pointer,
  calm,
  wait,
} from '../engine/core.js';
import {
  makeModel,
  MODELS,
  coffeeBed,
  mat,
  lathe,
  disc,
  radiusAt,
  mesh,
  pot,
  ring,
  cyl,
  G,
  V,
  tube,
  ball,
} from '../art/models.js';
import './instruments.js';
import { RITES, KIT, brewPlan, kit, roles } from './steps.js';
import { cup, vessel, VNAME } from './cups.js';
import { serving } from './serving.js';
export { RITES, brewPlan, kit };
import { sfx, level, hush } from '../engine/audio.js';
import { skinTexture } from '../engine/skin.js';

const col = (h) => new THREE.Color(h);
const ROAST = ['#9db48c', '#ad7440', '#6b3a1c', '#2c140a'].map(col),
  // the colours that coffee takes on over the fire
  RNAME = ['Green coffee', 'Light roast', 'Medium roast', 'Dark roast'];
const at = (L, t, o) => {
  const i = Math.min(L.length - 2, Math.floor(t));
  return o.copy(L[i]).lerp(L[i + 1], t - i);
};

export class Stage {
  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
    this.orbit = new Orbit(this.camera, {
      dist: 11,
      ph: 1.2,
      min: 4,
      max: 18,
      phMin: 0.35,
      phMax: 1.5,
      target: V(0, 1.3, 0),
    });
    const s = (this.sun = new THREE.DirectionalLight('#fff0da', 3));
    s.position.set(-5, 9, 5);
    s.castShadow = true;
    s.shadow.mapSize.set(2048, 2048);
    Object.assign(s.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 });
    s.shadow.bias = -0.0004;
    s.shadow.normalBias = 0.02;
    this.scene.add(s, new THREE.HemisphereLight('#fff', '#c9a67c', 0.8));
    const top = lathe(
      [
        [0, -0.35],
        [6.2, -0.35],
        [6.5, -0.28],
        [6.5, -0.06],
        [6.42, 0],
        [0, 0],
      ],
      'dark',
      { soft: false, seg: 128 },
    );
    top.castShadow = false;
    this.scene.add(top);
    const board = new THREE.Mesh(
      new THREE.CircleGeometry(6.43, 128),
      new THREE.MeshStandardMaterial({
        map: skinTexture('desk', 1.15, 1.75),
        color: '#c9b3a2',
        roughness: 0.6,
        envMapIntensity: 0.5,
      }),
    );
    board.rotation.set(-Math.PI / 2, 0, 0.06);
    board.position.y = 0.004;
    board.receiveShadow = true;
    const band = ring(6.47, 0.075, 'brass');
    band.position.y = -0.07;
    this.scene.add(board, band);
    this.g = new THREE.Group();
    this.scene.add(this.g);
    this.steam = new Steam(10, { r: 0.3, h: 2.2, size: 1.1, op: 0.34, speed: 0.22 });
    this.steam.amount = 0;
    this.scene.add(this.steam);
    this.anim = new Set();
    this.mode = null;
  }
  tint(reg) {
    this.scene.environment = studio(REGION[reg]?.a);
    this.scene.environmentIntensity = 0.85;
  }
  clear() {
    this.stop?.();
    this.anim.clear();
    for (const c of [...this.g.children]) dispose(c);
    this.steam.amount = 0;
    this.steam.sz = 1.1;
    this.actors = null;
    hush();
    this.orbit.enabled = true;
    this.orbit.spin = 0;
  }
  leave() {
    hush();
  }

  // ---------------- tools
  tool(kind) {
    this.clear();
    this.mode = 'tool';
    const o = makeModel(kind),
      b = new THREE.Box3().setFromObject(o),
      s = b.getSize(V(0, 0)),
      k = 2.9 / Math.max(s.y, s.x * 0.72, s.z * 0.8),
      c = b.getCenter(V(0, 0));
    const p = new THREE.Group();
    o.position.set(-c.x, -b.min.y, -c.z);
    p.add(o);
    p.scale.setScalar(0.01);
    const base = lathe(
      [
        [0, 0],
        [2.4, 0],
        [2.45, 0.05],
        [2.45, 0.14],
        [2.4, 0.18],
        [0, 0.18],
      ],
      'dark',
      { soft: false, seg: 100 },
    );
    base.add(ring(2.44, 0.035, 'brass', 0.1));
    this.g.add(base, p);
    p.position.y = 0.18;
    tween(0.7, (q) => p.scale.setScalar(Math.max(0.01, k * q)), ease.back);
    this.toolG = p;
    const f = o.userData.fl;
    if (f) this.anim.add((dt, t) => f.userData.tick(t));
    this.toolO = o;
    const nar = innerWidth <= 860,
      far = (this.toolD = nar
        ? Math.max(
            ((s.y * k * 0.95 + 0.7) * 1.866) / 0.38,
            ((Math.max(s.x, s.z) * k + 0.3) * 1.866 * innerHeight) / innerWidth,
          )
        : 9.6);
    this.orbit.max = 30;
    this.orbit.offY = nar ? 0.125 : 0;
    this.orbit.fly({ target: V(0, nar ? 0.18 + (s.y * k) / 2 : 1.55, 0), dist: far, ph: 1.18, th: 0.5 }, 0.01);
    this.orbit.spin = 0.35;
    sfx.cup();
  }

  // ---------------- input shared by all modes
  drag(dx, dy) {
    if (this.mode === 'brew') this.move = { dx: (this.move?.dx || 0) + dx, dy: (this.move?.dy || 0) + dy };
    else this.orbit.drag(dx, dy);
  }
  zoom(f) {
    if (this.mode !== 'brew') this.orbit.zoom(f);
  }
  down() {
    this.pressed = true;
  }
  click(e) {
    this.tapped = true;
    this.onTap?.(e);
  }
  hover(e) {
    this.onHover?.(e);
  }
  face(x, z) {
    this.orbit.spin = 0;
    this.orbit.fly({ dist: this.toolD * 0.9, ph: 1.12, th: Math.atan2(x, z) + 0.28 }, 0.7);
  }
  // where a point on the instrument is on screen, and whether it faces us
  spot(x, y, z) {
    const o = this.toolO,
      p = o.localToWorld(V(x, y, z)),
      c = this.toolG.position.clone().setY(p.y),
      n = p.clone().sub(c),
      e = this.camera.position.clone().sub(p);
    return [...this.screen(p), n.length() < 0.25 || n.normalize().dot(e.normalize()) > -0.12];
  }
  hit(x, y, list) {
    const r = new THREE.Raycaster();
    r.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), this.camera);
    return r.intersectObjects(list, true)[0];
  }
  screen(p) {
    const q = p.clone().project(this.camera);
    return [((q.x + 1) / 2) * innerWidth, ((1 - q.y) / 2) * innerHeight];
  }
  update(dt, t) {
    if (this.mode === 'tool' && pointer.down) this.orbit.spin = 0;
    this.orbit.update(dt);
    this.steam.tick(dt, t);
    for (const f of [...this.anim]) f(dt, t);
  }
}

// ================= brewing =================
export const INGR = [
  ['condensed', /condensed|evaporated/i, 'Condensed milk', '#f3dcae'],
  ['milk', /\bmilk|leche|lait|dairy/i, 'Milk', '#fbf1dd'],
  ['cream', /cream|kaymak|schlag/i, 'Cream', '#fff6e4'],
  ['sugar', /sugar|sweeten|syrup|jaggery|panela|piloncillo|molasses|raspadura/i, 'Sugar', '#f2e6cf'],
  ['honey', /honey/i, 'Honey', '#e0982a'],
  ['cardamom', /cardamom|\bhel\b/i, 'Cardamom', '#a3b86c'],
  ['cinnamon', /cinnamon|canela/i, 'Cinnamon', '#a3542a'],
  ['clove', /clove/i, 'Cloves', '#4a2a1a'],
  ['ginger', /ginger/i, 'Ginger', '#d9b777'],
  ['saffron', /saffron/i, 'Saffron', '#e2651a'],
  ['djar', /selim|djar|djeer|guinea pepper|grains of/i, 'Selim pepper', '#3a2a22'],
  ['pepper', /black pepper|pepper(?!mint)/i, 'Black pepper', '#2b2522'],
  ['nutmeg', /nutmeg/i, 'Nutmeg', '#8a5a34'],
  ['vanilla', /vanilla/i, 'Vanilla', '#3b2416'],
  ['salt', /\bsalt/i, 'Salt', '#ffffff'],
  ['butter', /butter|ghee|margarine/i, 'Butter', '#f6d56a'],
  ['egg', /\begg/i, 'Egg', '#f2b233'],
  ['rum', /rum\b|brandy|liqueur|whisk(e)?y|grogue|raki|aguardiente|spirit/i, 'Spirits', '#b5651d'],
  ['ice', /\bice\b/i, 'Ice', '#dff1f5'],
  ['lemon', /lemon|lime\b/i, 'Lemon', '#f3da3b'],
  ['orange', /orange/i, 'Orange', '#ee8a26'],
  ['cocoa', /cocoa|cacao|chocolate/i, 'Cocoa', '#5a2f1c'],
  ['coconut', /coconut/i, 'Coconut', '#f8f4ea'],
  ['rose', /rose/i, 'Rose water', '#e59ab0'],
  ['chicory', /chicory/i, 'Chicory', '#6b4a35'],
  ['corn', /corn|maize|ma[ií]z/i, 'Toasted corn', '#dba63a'],
  ['date', /\bdate/i, 'Dates', '#6a3418'],
  ['popcorn', /popcorn/i, 'Popcorn', '#fff3d0'],
  ['acorn', /acorn/i, 'Acorns', '#a87238'],
  ['almond', /almond/i, 'Almonds', '#c98f55'],
  ['anise', /anise|fennel/i, 'Aniseed', '#9a9a5a'],
  ['jam', /mastic/i, 'Mastic', '#f0ead2'],
  ['water', /water|ice cubes/i, 'Water', '#bfe0e6'],
  ['coffee', /./, 'Coffee', '#3a1d0e'],
];
export const ingredients = (txt) => {
  const s = (txt || '').replace(/coconut milk/gi, 'coconut').replace(/orange blossom/gi, 'orange'),
    L = INGR.filter(
      ([k, r]) => k !== 'coffee' && r.test(k === 'milk' ? s.replace(/condensed milk|evaporated milk/gi, '') : s),
    ).map((i) => i[0]);
  return ['coffee', ...(L.includes('water') ? [] : ['water']), ...L].slice(0, 6);
};

// an instrument starts out clean
const empty = (o) => {
  const L = [];
  o.traverse((m) => {
    if (m.userData.fill) L.push(m);
  });
  L.forEach((m) => m.removeFromParent());
  return o;
};
const close = (v, lo, hi) => {
  const m = (lo + hi) / 2,
    h = (hi - lo) / 2;
  const d = Math.abs(v - m);
  return d <= h ? 100 - 12 * (d / h) : clamp(88 - ((d - h) / h) * 42, 0, 88);
};

export class Brew {
  constructor(stage, ui) {
    this.s = stage;
    this.ui = ui;
    this.key = false;
    this.kd = (e) => {
      if (e.code === 'Space' && !/INPUT|TEXTAREA/.test(e.target.tagName)) {
        if (e.target.tagName === 'BUTTON' && e.target.closest('.brewui')) return;
        e.preventDefault();
        if (!this.key) this.s.tapped = true;
        this.key = true;
      }
    };
    this.ku = (e) => {
      if (e.code === 'Space') this.key = false;
    };
    addEventListener('keydown', this.kd);
    addEventListener('keyup', this.ku);
  }
  end() {
    this.dead = true;
    removeEventListener('keydown', this.kd);
    removeEventListener('keyup', this.ku);
    hush();
    this.s.onTap = this.s.onHover = null;
    document.body.style.cursor = '';
    this.ui.about?.(null);
  }
  get hold() {
    return pointer.down || this.key;
  }
  loop(f) {
    return new Promise((ok, no) => {
      const g = (dt, t) => {
        if (this.dead) {
          this.s.anim.delete(g);
          return no(new Error('stopped'));
        }
        const r = f(dt, t);
        this.s.tapped = false;
        if (r !== undefined) {
          this.s.anim.delete(g);
          hush();
          ok(r);
        }
      };
      this.s.tapped = false;
      this.s.move = null;
      this.s.anim.add(g);
    });
  }
  turn() {
    // signed angle dragged around the middle of the screen since the last frame; keys turn at a
    // steady pace
    const s = this.s,
      c = s.screen(V(0, this.vy + 1, 0));
    if (this.key) return 0.09;
    if (!pointer.down) {
      this.pa = null;
      return 0;
    }
    const a = Math.atan2(pointer.y - c[1], pointer.x - c[0]);
    let d = this.pa == null ? 0 : a - this.pa;
    if (d > Math.PI) d -= 6.2832;
    if (d < -Math.PI) d += 6.2832;
    this.pa = a;
    return d;
  }

  async run(rite, d, recipe, spec, pics = {}, cold = false) {
    this.sp = spec;
    this.pics = pics;
    this.cold = cold;
    this.roles = roles(spec);
    const s = this.s,
      R = (this.R = RITES[rite] || RITES.pot);
    s.clear();
    s.mode = 'brew';
    s.tint(d.region);
    this.vy = 0;
    this.rec = recipe;
    this.fillV = 0;
    this.fillW = 0;
    this.stream = mesh(new THREE.CylinderGeometry(1, 1, 1, 12), 'coffee');
    this.stream.visible = false;
    this.stream.castShadow = false;
    s.g.add(this.stream);
    s.orbit.fly({ target: V(0.5, 1.7, 0), dist: 12.5, ph: 1.12, th: 0 }, 0.01);
    this.bits = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.035), mat('grounds'), 90);
    this.bits.frustumCulled = false;
    this.bp = Array.from({ length: 90 }, () => ({ y: -9, v: 0, x: 0, z: 0, f: 0 }));
    s.g.add(this.bits);
    s.anim.add((dt) => this.dust(dt));
    this.rite = RITES[rite] ? rite : 'pot';
    const plan = brewPlan(this.rite, spec, pics, recipe),
      out = [];
    this.spirits = plan.flatMap((p) => p.q.T || []).filter((t) => t.spirit).length;
    this.n = plan.find((p) => p.a === 'serve')?.q.n || spec.n || 1;
    this.cups = this.S = null;
    if (spec.nc) {
      this.ink = spec.L[0]?.[0];
      this.bits.material = this.hue(this.ink || '#5a3a22');
    }
    await this.layout(d);
    if (this.dead) throw new Error('stopped');
    this.take(plan[0].k);
    if (this.rite !== 'build') await this.show(R.v);
    for (let i = 0; i < plan.length; i++) {
      const { a, q, title, k, pic } = plan[i];
      this.take(k);
      if (a === 'finish' || a === 'present')
        for (const b of Object.values(this.shelf || {}))
          tween(0.4, (z) => b.scale.setScalar(Math.max(0.001, b.scale.x * (1 - z))));
      this.ui.step({ i, n: plan.length, ...q, title, say: q.say || '' });
      const v = Math.round(clamp(await this[a](q), 0, 100));
      out.push([title, v, pic || k]);
      this.ui.scored(v);
      v > 74 ? sfx.good() : v < 40 ? sfx.bad() : sfx.cup();
      await wait(calm ? 0.2 : 0.75);
      if (this.dead) throw new Error('stopped');
    }
    await this.finale();
    return out;
  }
  // after the screen turns
  refit() {
    if (this.last) this.fit(...this.last);
  }
  fit(H, x = 0.5, t = 0.6, W = 0, D = 0, ph = 1.12) {
    this.last = [H, x, t, W, D, ph];
    const r = document.querySelector('.brewui')?.getBoundingClientRect(),
      h = innerHeight,
      wide = innerWidth > 860,
      a = wide ? 84 : 104,
      b = Math.max(a + 130, Math.min(r?.top || h * 0.6, h - (wide ? 338 : 318)) - 14),
      f = h / 2 / Math.tan(this.s.camera.fov / 114.59),
      tn = Math.tan(this.s.camera.fov / 114.59),
      d = clamp(
        Math.max(
          (((H * 0.93 * Math.sin(ph)) / 0.9 + D * Math.cos(ph) + 1.0) * f) / (b - a),
          W / 2 / (((tn * innerWidth) / h) * 0.94),
        ),
        W ? 8 : wide ? 11 : 12,
        34,
      );
    this.s.orbit.max = 34;
    this.s.orbit.offY = (h / 2 - (a + b) / 2) / h;
    return this.s.orbit.fly({ target: V(x, H / 2, 0), dist: d, ph, th: 0 }, t);
  }
  hob(k) {
    return ['jebena', 'cezve', 'dallah', 'moka', 'olla', 'cuccumella', 'pan'].includes(k);
  }
  async show(k) {
    // swap the main vessel
    const s = this.s;
    if (this.kind === k && this.v?.parent) return;
    const old = this.v,
      of = this.fire;
    if (old) tween(0.3, (q) => old.scale.setScalar(Math.max(0.001, 1 - q))).then(() => dispose(old));
    this.kind = k;
    this.liq = this.bed = this.foamM = this.vol = this.lowM = null;
    this.volY = -9;
    const g = new THREE.Group(),
      m = (this.m = empty(makeModel(this.looks?.[k] || k)));
    g.add(m);
    const hob = this.hob(k);
    if (hob && !of) {
      const b = (this.fire = MODELS.brazier());
      s.g.add(b);
      tween(0.4, (q) => b.scale.setScalar(Math.max(0.01, q)));
    }
    if (!hob && of) {
      this.fire = null;
      tween(0.3, (q) => of.scale.setScalar(Math.max(0.001, 1 - q))).then(() => dispose(of));
    }
    this.vy = hob ? 1.16 : 0;
    g.position.y = this.vy;
    if (k === 'espresso') g.scale.setScalar(0.92);
    s.g.add(g);
    this.v = g;
    this.prof = m.userData.main?.userData.prof;
    const box = new THREE.Box3().setFromObject(m);
    this.top = box.max.y;
    if (this.prof) this.rim = this.prof.at(-1)[1];
    if (m.userData.bowl) m.userData.bowl.scale.setScalar(0.001);
    if (k === 'siphon') this.low(0.95);
    {
      const bw = box.max.x - box.min.x,
        slim = innerWidth < 600 && bw > 2.8;
      this.fit(
        this.vy + this.top * (k === 'espresso' ? 0.92 : 1) + 0.25,
        slim ? clamp((box.max.x + box.min.x) / 2, 0, 0.3) : 0.5,
        0.6,
        slim ? Math.min(bw, 3.5) : 0,
      );
    }
    const f = m.userData.fl;
    if (f) s.anim.add((dt, t) => f.userData.tick(t));
    const sc = g.scale.x;
    await tween(0.5, (q) => g.scale.setScalar(Math.max(0.01, sc * q)), ease.back);
    s.steam.position.set(0, this.vy + this.top * 0.92, 0);
  }
  setLiq(k, c = '#241007') {
    // liquid level 0..1 in the main vessel
    if (!this.prof) return;
    const p = this.prof,
      y0 = p[0][1] + 0.02,
      y = lerp(y0, this.rim - 0.06, clamp(k));
    if (!this.liq) {
      this.liq = disc(
        1,
        new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.2, specularIntensity: 0.42, specularColor: '#d08a4e' }),
      );
      const o = this.m.userData.main;
      (o.parent || this.m).add(this.liq);
      this.liq.position.x = o.position.x;
      this.liq.position.z = o.position.z;
      this.liqY = o.position.y;
    }
    this.liq.visible = k > 0.005;
    const r = radiusAt(p, y) * 0.985;
    this.liq.scale.set(r, r, 1);
    this.liq.position.y = this.liqY + y;
    this.liq.material.color.set(c);
    this.level = k;
    if (this.m.userData.main.material.transparent) {
      // through glass the whole body of coffee shows, not just its surface
      if (!this.vol) {
        this.vol = new THREE.Mesh(
          new THREE.BufferGeometry(),
          new THREE.MeshPhysicalMaterial({ roughness: 0.3, specularIntensity: 0.3, side: 2 }),
        );
        this.liq.parent.add(this.vol);
      }
      this.vol.visible = k > 0.01;
      this.vol.material.color.set(c);
      this.vol.position.set(this.liq.position.x, this.liqY, this.liq.position.z);
      if (Math.abs(y - this.volY) > 0.005) {
        this.volY = y;
        const P = [new THREE.Vector2(0.001, y0)];
        for (let i = 0; i <= 16; i++) {
          const h = lerp(y0, y, i / 16);
          P.push(new THREE.Vector2(radiusAt(p, h) * 0.955, h));
        }
        this.vol.geometry.dispose();
        this.vol.geometry = new THREE.LatheGeometry(P, 48);
      }
    }
    if (this.solid) {
      this.solid.visible = false;
    }
  }
  low(k, c) {
    // what stands in the siphon's lower bulb: clear water first, coffee at the end
    const P = [
        [0.12, 0.77],
        [0.45, 0.84],
        [0.7, 1.25],
        [0.5, 1.72],
      ],
      y = lerp(0.78, 1.66, clamp(k));
    if (!this.lowM) {
      this.lowM = new THREE.Mesh(
        new THREE.BufferGeometry(),
        new THREE.MeshPhysicalMaterial({ roughness: 0.25, specularIntensity: 0.4, side: 2, transparent: true }),
      );
      this.m.userData.lo.parent.add(this.lowM);
    }
    const L = [new THREE.Vector2(0.001, 0.78)];
    for (let i = 0; i <= 14; i++) {
      const h = lerp(0.78, y, i / 14);
      L.push(new THREE.Vector2(radiusAt(P, h) * 0.94, h));
    }
    L.push(new THREE.Vector2(0.001, y));
    this.lowM.geometry.dispose();
    this.lowM.geometry = new THREE.LatheGeometry(L, 48);
    this.lowM.visible = k > 0.01;
    this.lowM.material.color.set(c || '#a8ced6');
    this.lowM.material.opacity = c ? 1 : 0.5;
  }
  setBed(k, wet = 0) {
    const b = this.m.userData.bed;
    if (!b) return;
    if (!this.bed) {
      this.bed = mesh(new THREE.SphereGeometry(1, 40, 12, 0, 6.29, 0, Math.PI / 2), mat('grounds').clone());
      this.bed.material.onBeforeCompile = mat('grounds').onBeforeCompile;
      this.m.add(this.bed);
    }
    this.bed.position.y = b[1] - 0.02;
    this.bed.scale.set(b[0], 0.03 + 0.22 * k + wet * 0.1, b[0]);
    this.bed.material.color.set('#3a1d0e').lerp(col('#1b0b05'), wet);
  }
  setFoam(h, c = '#b9793f') {
    const u = this.m.userData,
      rim = this.prof ? this.rim : u.top || this.top,
      y0 = this.prof ? (this.liq?.position.y ?? rim * 0.6) : rim - 0.3,
      r = this.prof ? radiusAt(this.prof, clamp(lerp(y0, rim, h), 0, rim)) * 0.97 : 0.22;
    if (!this.foamM) {
      this.foamM = mesh(
        new THREE.SphereGeometry(1, 48, 24, 0, 6.29, 0, Math.PI / 2),
        new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.75 }),
      );
      this.m.add(this.foamM);
    }
    this.foamM.visible = h > 0.02;
    this.foamM.position.y = lerp(y0, rim - 0.03, clamp(h));
    this.foamM.scale.set(r, 0.02 + 0.3 * h * h * (this.prof ? 1 : 0.8), r);
    this.foamM.material.color.set(c);
  }
  spill() {
    const s = this.s;
    sfx.bad();
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * 6.28,
        r = 0.7;
      this.drop(Math.cos(a) * r, this.vy + this.top * 0.8, Math.sin(a) * r, 0.2);
    }
  }
  drop(x, y, z, sp = 0.1, f = 0) {
    const p = this.bp.find((p) => p.y < -5);
    if (p) Object.assign(p, { x: x + (Math.random() - 0.5) * sp, y, z: z + (Math.random() - 0.5) * sp, v: 0, f });
  }
  dust(dt) {
    const m = new THREE.Matrix4();
    this.bp.forEach((p, i) => {
      if (p.y > -5) {
        p.v -= 14 * dt;
        p.y += p.v * dt;
        if (p.y < p.f) p.y = -9;
      }
      m.setPosition(p.x, p.y, p.z);
      this.bits.setMatrixAt(i, m);
    });
    this.bits.instanceMatrix.needsUpdate = true;
  }
  flow(a, b, w = 0.035, m = 'coffee') {
    const o = this.stream;
    if (!a) {
      o.visible = false;
      return;
    }
    o.visible = true;
    o.material = m[0] === '#' ? this.hue(m) : mat(m);
    const d = a.distanceTo(b);
    o.position.copy(a).lerp(b, 0.5);
    o.scale.set(w * (1 + 0.15 * Math.sin(app.t * 30)), d, w);
    o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  }
  hue(c) {
    return ((this.hues ||= {})[c] ||= new THREE.MeshPhysicalMaterial({
      color: c,
      roughness: 0.3,
      specularIntensity: 0.4,
    }));
  }
  async prop(k, sc = 1) {
    const o = empty(makeModel(k));
    o.scale.setScalar(sc);
    this.s.g.add(o);
    return o;
  }
  mouth() {
    return V(
      this.m.userData.main ? this.m.userData.main.position.x * this.v.scale.x : 0,
      this.vy + (this.m.userData.bed ? this.m.userData.bed[1] : this.prof ? this.rim : this.top) * this.v.scale.y,
      this.m.userData.dz ? 1.5 : 0,
    );
  }

  // ---- the actions
  async layout(d) {
    // every instrument on the table, named the local way
    const s = this.s,
      wide = innerWidth > 860,
      need = kit(this.rite, this.sp, this.rec),
      local = {},
      PL = this.sp.pal || {};
    for (const t of d.tools || []) local[t.m] ||= t;
    this.looks = {};
    for (const [k, t] of Object.entries(local))
      if (t.l && (t.l.split('~')[0] === k || makeModel(t.l).userData.as === k)) this.looks[k] = t.l;
    const more = Object.keys(local)
      .filter((k) => !need.includes(k) && !['mug', 'tray', 'finjan', 'demitasse', 'glass', 'claycup'].includes(k))
      .slice(0, wide ? 5 : 3);
    const all = [...need.map((k) => [k, 1]), ...more.map((k) => [k, 0])],
      mid = !wide && innerWidth > 600,
      cols = wide ? 7 : mid ? 4 : 3,
      B = [];
    const put = (list, z0, sc, dz) => {
      for (let i = 0; i < list.length; i += cols) {
        const row = list.slice(i, i + cols),
          gap = wide ? Math.min(1.75, 10.6 / row.length) : mid ? 1.24 : 1.12;
        row.forEach(([k, on], j) => {
          const g = new THREE.Group(),
            own = k === 'vessel',
            o = own
              ? vessel({ ...this.sp, c: this.sp.c || PL.cup, k2: PL.A, dish: this.sp.dish || PL.dish })
              : empty(makeModel(local[k]?.l || k)),
            b = new THREE.Box3().setFromObject(o),
            q = b.getSize(V(0, 0)),
            c = b.getCenter(V(0, 0)),
            f = sc / Math.max(q.y * 0.92, q.x, q.z);
          o.position.set(-c.x, -b.min.y, -c.z);
          g.add(o);
          const a = j - (row.length - 1) / 2;
          g.position.set(a * gap, 0, z0 - (i / cols) * dz - Math.abs(a) * Math.abs(a) * (wide ? 0.1 : 0));
          g.userData = {
            k,
            on,
            f,
            h: q.y * f,
            t: local[k],
            m: own ? this.pics.cup : local[k]?.l || k,
            n: own ? VNAME[this.sp.v] || 'Cup' : local[k]?.n || KIT[k]?.[0] || k,
            u: own ? 'This is what the drink is served in.' : local[k]?.use || KIT[k]?.[1] || '',
          };
          g.scale.setScalar(0.001);
          s.g.add(g);
          B.push(g);
        });
      }
    };
    if (wide) {
      put(
        all.filter((a) => a[1]),
        2.2,
        1.32,
        1.7,
      );
      put(
        all.filter((a) => !a[1]),
        -0.9,
        1.25,
        1.5,
      );
    } else put(all, 2.5, mid ? 1.0 : 0.86, mid ? 1.95 : 1.75);
    const rows = Math.ceil(all.length / cols);
    s.orbit.max = 34;
    if (wide) s.orbit.offY = s.orbit.oy = 0.12;
    else s.orbit.offY = s.orbit.oy = rows > 2 ? 0.105 : 0.15;
    s.orbit.fly(
      {
        target: V(0, wide ? 0.4 : 0.2, wide ? 0.5 : 2.75 - 0.875 * (rows - 1)),
        dist: wide ? 13.6 : 11.5 + rows * 1.75,
        ph: wide ? 0.98 : 0.72,
        th: 0,
      },
      0.01,
    );
    const tags = this.ui.tags(
      B.map((b) => b.userData.n),
      (i) => tell(B[i]),
    );
    tags.forEach((t, i) => {
      t.classList.toggle('also', !B[i].userData.on);
      t.onpointerenter = (e) => {
        if (e.pointerType === 'mouse')
          this.ui.about?.(B[i].userData, s.screen(B[i].position.clone().add(V(0, 0.7, 0))));
      };
      t.onpointerleave = (e) => {
        if (e.pointerType === 'mouse') this.ui.about?.(null);
      };
    });
    const place = () =>
        B.forEach((b, i) => {
          const p = s.screen(b.position.clone().add(V(0, -0.05, 0.62)));
          tags[i].style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,0)`;
        }),
      at = (e) => {
        const h = s.hit(e.clientX, e.clientY, B);
        let o = h?.object;
        while (o && !o.userData.f) o = o.parent;
        return o || null;
      },
      tell = (b) => {
        sfx.cup();
        this.ui.about?.(b.userData, s.screen(b.position.clone().add(V(0, 0.7, 0))), 1);
        this.ui.say(`${b.userData.n}. ${b.userData.u}`);
        tween(0.55, (k) => {
          b.position.y = Math.sin(k * Math.PI) * 0.55;
          b.rotation.y = k * 6.2832;
        }).then(() => {
          b.position.y = 0;
          b.rotation.y = 0;
        });
      };
    B.forEach((b, i) =>
      wait(calm ? 0 : 0.07 * i).then(() => {
        tween(
          0.55,
          (k) => {
            if (b.parent && !b.userData.gone) {
              b.scale.setScalar(Math.max(0.001, b.userData.f * k));
            }
          },
          ease.back,
        );
        if (!this.dead) sfx.tap();
      }),
    );
    let go = false;
    this.ui.step({
      i: -1,
      n: 1,
      title: 'Your instruments',
      say: more.length
        ? 'The front row makes this drink. The back row is also used here. Tap any of them to see what it does.'
        : 'Everything you need is on the table. Tap any of it to see what it does.',
      btn: 'Start brewing',
    });
    this.ui.meter(null);
    this.ui.button(() => (go = true));
    this.table = async () => {
      for (let n = 0; n < 6; n++) {
        // sit the whole table between the title and the panel, and give each label the room its
        // neighbours leave
        await wait(0.04);
        if (this.dead || go) return;
        const O = s.orbit,
          h = innerHeight,
          a = (document.querySelector('.head h1')?.getBoundingClientRect().bottom || 90) + 8,
          b = (document.querySelector('.brewui')?.getBoundingClientRect().top || h * 0.65) - 12,
          P = B.map((g) => s.screen(g.position.clone().add(V(0, -0.05, 0.62))));
        tags.forEach((t, i) => {
          const near = Math.min(
            ...P.map((p, j) => (j !== i && Math.abs(p[1] - P[i][1]) < 60 ? Math.abs(p[0] - P[i][0]) : 999)),
            2 * Math.min(P[i][0], innerWidth - P[i][0]),
          );
          t.style.maxWidth = Math.max(74, Math.min(196, near - 6)) + 'px';
        });
        const top = Math.min(...B.map((g) => s.screen(g.position.clone().add(V(0, g.userData.h, -0.3)))[1])),
          bot = Math.max(...P.map((p, i) => p[1] + tags[i].offsetHeight)),
          k = (bot - top) / (b - a);
        if (k > 1.01) O.dist = O.gd = Math.min(O.max, O.dist * Math.min(1.35, k));
        O.offY += ((top + bot) / 2 - (a + b) / 2) / h;
        O.oy = O.offY;
      }
    };
    this.table();
    let hot = null;
    s.onHover = (e) => {
      if (e.pointerType !== 'mouse') return;
      const o = at(e);
      if (o === hot) return;
      hot = o;
      document.body.style.cursor = o ? 'pointer' : '';
      this.ui.about?.(o?.userData || null, o && s.screen(o.position.clone().add(V(0, 0.7, 0))));
    };
    s.onTap = (e) => {
      const o = at(e);
      o ? tell(o) : this.ui.about?.(null);
    };
    await this.loop(() => {
      place();
      if (go) return 1;
    });
    this.table = null;
    s.onTap = s.onHover = null;
    document.body.style.cursor = '';
    this.ui.about?.(null);
    this.ui.tags([]);
    this.ui.button(null);
    sfx.whoosh();
    this.shelf = {};
    const N = need.length;
    B.forEach((b) => {
      b.userData.gone = 1;
      const { k, f, on } = b.userData,
        a = b.position.clone(),
        i = need.indexOf(k),
        e = V((i - (N - 1) / 2) * 1.15 + 0.4, 0, -3.7),
        g = f * 0.62;
      if (on) this.shelf[k] = Object.assign(b, { home: g });
      tween(0.7, (q) => {
        if (on) {
          b.position.lerpVectors(a, e, q);
          b.position.y = Math.sin(q * Math.PI) * 1.2;
          b.scale.setScalar(lerp(f, g, q));
        } else b.scale.setScalar(Math.max(0.001, f * (1 - q)));
      }).then(() => {
        if (!on) dispose(b);
      });
    });
    await this.fit(3, 0.5, 0.8);
  }
  // what is in use leaves the shelf
  take(k) {
    if (this.shelf)
      for (const [n, b] of Object.entries(this.shelf)) {
        const to = n === k || n === this.R.v ? 0.001 : b.home,
          a = b.scale.x;
        if (Math.abs(a - to) > 0.002) tween(0.35, (q) => b.scale.setScalar(lerp(a, to, q)));
      }
  }
  async scoop({ target, c }) {
    const max = target * 1.7,
      m = this.mouth(),
      sp = await this.prop('spoon', 0.8);
    let v = 0,
      idle = 0;
    const lo = target * 0.9,
      hi = target * 1.12;
    if (!this.s.mode) return 0;
    const r = await this.loop((dt, t) => {
      const h = this.hold;
      sp.position.set(m.x + 0.8, m.y + 1.1 + Math.sin(t * 2) * 0.04, m.z);
      sp.rotation.z = lerp(sp.rotation.z, h ? 0.55 : -0.05, 0.15);
      sp.rotation.y = 0;
      if (h) {
        v += dt * max * 0.2;
        idle = 0;
        if (Math.random() < 0.8) this.drop(m.x, m.y + 1.0, m.z, 0.16, m.y - 0.1);
        level('g', 0.1, 5200, 0.8);
      } else {
        level('g', 0);
        if (v > max * 0.06) idle += dt;
      }
      this.setBed(v / max);
      if (!this.m.userData.bed && this.prof && this.level == null) {
        this.setLiq(0.02 + (v / max) * 0.1, c || '#3a1d0e');
        this.level = null;
      }
      this.ui.meter({ v: v / max, lo: lo / max, hi: hi / max, p: v / target, text: `${v.toFixed(v < 10 ? 1 : 0)} g` });
      if (v >= max || idle > 0.7) return close(v, lo, hi);
    });
    tween(0.3, (k) => sp.scale.setScalar(Math.max(0.001, 0.8 * (1 - k)))).then(() => dispose(sp));
    return r;
  }
  async pour({ target, circle, bed, c: tint }) {
    const ket = await this.prop(circle ? 'gooseneck' : 'kettle', 0.82),
      sp = ket.children.length && (circle ? V(1.64, 1.2) : V(1.42, 1.18)),
      m = this.mouth(),
      bw = this.m.userData.bowl,
      max = target * 1.5,
      lo = target * 0.92,
      hi = target * 1.09,
      sec = new Float32Array(12);
    let v = 0,
      idle = 0,
      tilt = 0,
      a = 0;
    const st0 = this.level || 0,
      c = this.s.screen(m),
      br = (this.m.userData.bed?.[0] || 0.3) * 0.8;
    if (bw) m.y = this.m.userData.pourY;
    const p = V(m.x, m.y, m.z);
    const r = await this.loop((dt, t) => {
      const h = this.hold;
      tilt = lerp(tilt, h ? 1 : 0, 1 - Math.exp(-dt * 7));
      let dx = 0,
        dz = 0;
      if (circle) {
        if (this.key) a = t * 2.4;
        else {
          const X = (pointer.x - c[0]) / (innerHeight * 0.13),
            Y = (pointer.y - c[1]) / (innerHeight * 0.08),
            L = Math.hypot(X, Y);
          a = Math.atan2(Y, X);
          dx = clamp(L, 0, 1);
        }
        const rr = br * (this.key ? 0.7 : dx);
        dx = Math.cos(a) * rr;
        dz = Math.sin(a) * rr;
      }
      p.x = lerp(p.x, m.x + dx, 0.2);
      p.z = lerp(p.z, m.z + dz, 0.2);
      const ang = -0.55 * tilt;
      ket.rotation.z = ang;
      const q = sp
          .clone()
          .multiplyScalar(0.82)
          .applyAxisAngle(V(0, 0, 1), ang),
        H = 0.95;
      ket.position.set(p.x - q.x - 0.06, m.y + H - q.y, p.z);
      if (h && tilt > 0.55) {
        v += dt * max * 0.24;
        idle = 0;
        if (circle) sec[Math.floor(((a + Math.PI) / 6.2832) * 12) % 12] += dt;
        const y = bed ? m.y + 0.05 : this.vy + (this.liq ? this.liq.position.y : 0.2);
        this.flow(V(p.x, m.y + H, p.z), V(p.x, y, p.z), 0.034, tint || 'water');
        level('w', 0.2, 1100 + (v / max) * 700, 1.2);
      } else {
        this.flow(null);
        level('w', 0);
        if (v > max * 0.06 && !h) idle += dt;
      }
      const k = v / max;
      if (bw) bw.scale.set(1, clamp(k * 1.4, 0.001), 1);
      else if (bed) {
        this.setBed(0.7, clamp(k * 2));
        this.setLiq(clamp(st0 + k * 0.42));
      } else
        this.setLiq(
          clamp(st0 * 0.2 + k * 0.82),
          tint
            ? tint
            : target < 60 && this.kind === 'mug'
              ? '#4a2513'
              : this.kind === 'moka' || this.kind === 'cezve' || this.kind === 'olla'
                ? '#7a9ba0'
                : '#2a1209',
        );
      this.s.steam.amount = clamp(k * 1.2) * 0.7;
      this.ui.meter({ v: k, lo: lo / max, hi: hi / max, p: v / target, text: `${Math.round(v)} ml` });
      if (v >= max || idle > 0.7)
        return circle ? close(v, lo, hi) * 0.72 + 28 * clamp(sec.filter((x) => x > 0.04).length / 9) : close(v, lo, hi);
    });
    this.flow(null);
    tween(0.3, (k) => ket.scale.setScalar(Math.max(0.001, 0.82 * (1 - k)))).then(() => dispose(ket));
    return r;
  }
  async roast({ lo, hi, title }) {
    const was = this.R.v;
    await this.show('pan');
    const b = coffeeBed(1.12, 0.11, '#9db48c');
    b.position.y = 0.08;
    this.m.add(b);
    const c = new THREE.Color();
    this.ui.step({
      say: 'Drag side to side to keep the coffee moving. Tap the button when the colour reaches the zone.',
      btn: 'Take off the fire',
      keep: true,
    });
    let v = 0,
      sc = 0,
      en = 0,
      go = false;
    this.ui.button(() => (go = true));
    const r = await this.loop((dt, t) => {
      const dx = Math.abs(this.s.move?.dx || 0) + (this.key ? 14 * Math.random() : 0);
      this.s.move = null;
      en = lerp(en, clamp(dx / 16), 0.12);
      v += dt * 0.072 * (1 + v * 0.6);
      sc = clamp(sc + dt * (en < 0.15 ? 0.1 : -0.1));
      this.v.position.x = Math.sin(t * 11) * 0.22 * en;
      this.v.rotation.z = Math.sin(t * 11 + 1) * 0.05 * en;
      b.userData.toss(en, t);
      at(ROAST, clamp(v) * 3, c);
      b.material.color.copy(c);
      b.material.roughness = lerp(0.92, 0.55, smooth(0.7, 1, v));
      level('r', 0.05 + en * 0.16, 3400, 0.7);
      if (v > 0.32 && v < 0.55 && Math.random() < dt * 9) sfx.crack();
      this.s.steam.amount = v * 1.4;
      this.ui.meter({
        v,
        lo,
        hi,
        text: RNAME[Math.min(3, Math.floor(clamp(v, 0, 0.999) * 3 + 0.4))],
        roast: 1,
        p: (v * 2) / (lo + hi),
      });
      if (go || v >= 1.05) return close(v, lo, hi) * 0.8 + 20 * (1 - sc);
    });
    this.ui.button(null);
    this.v.position.x = 0;
    await wait(0.3);
    return r;
  }
  async pound() {
    await this.show('mortar');
    this.setBed(0.6);
    const P = this.m.userData.pestle,
      y0 = P.position.y;
    this.ui.step({ say: 'Tap each time the marker crosses the zone.', keep: true });
    let hits = [],
      k = 0;
    const lo = 0.42,
      hi = 0.58,
      need = 7;
    const r = await this.loop((dt, t) => {
      const sp = 0.75 + hits.length * 0.05;
      k += dt * sp;
      const v = 0.5 - 0.5 * Math.cos(k * Math.PI * 1.0);
      if (this.s.tapped) {
        hits.push(close(v, lo, hi));
        sfx.pound();
        for (let i = 0; i < 9; i++) this.drop(0, 1.5, 0, 1, 1.2);
        tween(
          0.12,
          (q) => {
            P.position.y = y0 + 0.55 * (1 - q);
          },
          ease.in,
        ).then(() =>
          tween(0.2, (q) => {
            P.position.y = y0 + 0.55 * q;
          }),
        );
        this.setBed(0.6 - hits.length * 0.04, (hits.length / need) * 0.4);
      }
      this.ui.meter({ v, lo, hi, p: hits.length / need, text: `${hits.length} of ${need}` });
      if (hits.length >= need) return hits.reduce((a, b) => a + b, 0) / need;
    });
    await wait(0.2);
    await this.show(this.R.v);
    this.setBed(0.7);
    return r;
  }
  async grind() {
    await this.show('handmill');
    const c = this.m.userData.crank;
    let a = 0,
      ok = 0,
      all = 0.001,
      w = 0;
    const T = 7 * 6.283;
    const r = await this.loop((dt) => {
      const d = Math.abs(this.turn());
      a += Math.min(d, 0.5);
      w = lerp(w, d / dt, 0.08);
      c.rotation.y -= Math.min(d, 0.5);
      const v = clamp(w / 14);
      if (d > 0.002) {
        all += dt;
        if (v > 0.28 && v < 0.72) ok += dt;
        if (Math.random() < v) this.drop(0, 0.12, 0.5, 0.5, 0);
      }
      level('m', v * 0.28, 300 + v * 500, 2);
      this.ui.meter({ v, lo: 0.28, hi: 0.72, p: a / T, text: `${Math.min(100, Math.round((a / T) * 100))}% ground` });
      if (a >= T) return 45 + 55 * clamp((ok / all) * 1.15);
    });
    await this.show(this.R.v);
    return r;
  }
  async stir({ turns, fast, whisk }) {
    const o = await this.prop(whisk ? 'whisk' : 'spoon', whisk ? 0.7 : 0.62);
    let a = 0,
      ok = 0,
      all = 0.001,
      w = 0;
    const T = turns * 6.283,
      lo = fast ? 0.4 : 0.2,
      hi = fast ? 0.9 : 0.62;
    if (!this.liq) this.setLiq(this.level || 0.6);
    const y = this.vy + (this.liq?.position.y || 1),
      r0 = (this.liq?.scale.x || 0.5) * 0.45,
      c0 = this.liq?.material.color.clone();
    const r = await this.loop((dt, t) => {
      const d = Math.abs(this.turn());
      a += Math.min(d, 0.5);
      w = lerp(w, d / dt, 0.08);
      const v = clamp(w / (fast ? 20 : 13));
      o.position.set(Math.cos(a) * r0, y - 0.1, Math.sin(a) * r0);
      if (!whisk) {
        o.rotation.set(0, 0, -1.25);
        o.position.y = y + 0.75;
        o.position.x -= 0.35;
      }
      if (d > 0.002) {
        all += dt;
        if (v > lo && v < hi) ok += dt;
      }
      const p = clamp(a / T);
      if (whisk) {
        this.setFoam(p * 0.85, '#' + col('#5a2f18').lerp(col('#dcae74'), p).getHexString());
      } else if (this.kind === 'phin') this.liq.material.color.copy(c0).lerp(col('#7a4424'), p);
      level('s', v * 0.1, 1500, 1);
      this.ui.meter({ v, lo, hi, p: a / T, text: `${Math.min(turns, Math.floor(a / 6.283))} of ${turns} turns` });
      if (a >= T) return 45 + 55 * clamp((ok / all) * 1.2);
    });
    tween(0.3, (k) => o.scale.setScalar(Math.max(0.001, 0.62 * (1 - k)))).then(() => dispose(o));
    return r;
  }
  async foam({ times, show, c: tint }) {
    if (show) await this.show(show);
    const ink = tint || '#2a1209',
      f1 = tint ? '#' + col(tint).lerp(col('#fff4dc'), 0.5).getHexString() : '#d39a5b',
      f0 = tint ? '#' + col(tint).lerp(col('#fff4dc'), 0.28).getHexString() : '#a8672f';
    if (!this.liq && this.prof) this.setLiq(0.62, ink);
    if (this.liq) this.liq.material.color.set(ink);
    let T = 0,
      h = 0.04,
      n = 0,
      sp = 0,
      peak = 0,
      sum = 0,
      miss = 0;
    const lo = 0.74,
      hi = 0.97;
    this.setFoam(0);
    // nobody stays here for ever: boiled over twice, or lifted too early three times, counts with a
    // low mark
    const fail = (w, text) => {
      if ((miss += w) < 3) return this.ui.say(text);
      miss = 0;
      n++;
      sum += 25;
      this.ui.say(n < times ? 'Never mind. On to the next rise.' : 'Never mind. It will still taste good.');
    };
    const r = await this.loop((dt, t) => {
      const on = this.hold;
      T = clamp(T + dt * (on ? 0.62 : -1.5));
      h += dt * (T > 0.42 ? (T - 0.38) * 0.62 : -0.5);
      h = Math.max(0.03, h);
      this.v.position.y = lerp(this.v.position.y, this.vy + (on ? 0 : 0.75), 1 - Math.exp(-dt * 8));
      this.v.rotation.z = Math.sin(t * 26) * 0.006 * h * (on ? 1 : 0);
      this.setFoam(h, h > 0.7 ? f1 : f0);
      peak = Math.max(peak, h);
      level('b', on ? 0.03 + h * 0.16 : 0.02 * h, 320 + h * 500, 1);
      this.s.steam.amount = 0.2 + h;
      this.s.steam.position.y = this.v.position.y + this.top;
      if (h > 1.04) {
        sp++;
        this.spill();
        h = 0.42;
        T = 0;
        peak = 0;
        fail(1.5, 'It boiled over. Lift it a little sooner.');
      }
      if (n < times && !on && peak >= lo && h < 0.55) {
        n++;
        miss = 0;
        sum += close(peak, lo, hi);
        peak = 0;
        sfx.cup();
        this.ui.say(n < times ? 'Good foam. Once more.' : 'That is it.');
      } else if (n < times && !on && peak > 0.3 && h < 0.2) {
        peak = 0;
        fail(1, 'Too early. Let it climb higher.');
      }
      this.ui.meter({
        v: h / 1.06,
        lo: lo / 1.06,
        hi: hi / 1.06,
        p: (n + (n < times ? clamp(h) * 0.85 : 0)) / times,
        text: times > 1 ? `${n} of ${times} rises` : 'On the fire',
      });
      if (n >= times && h < 0.3) return Math.max(0, sum / times - sp * 20);
    });
    this.setFoam(0.16, tint ? f1 : '#c98d50');
    tween(0.4, (k) => {
      this.v.position.y = lerp(this.v.position.y, this.vy, k);
    });
    return r;
  }
  async wait({ look, lo, hi, secs }) {
    let k = 0;
    const u = this.m.userData,
      L0 = this.level || 0,
      fl = u.fl,
      m = this.mouth(),
      c0 = col('#5a3218'),
      c1 = col('#1c0a04');
    if (look === 'rise') {
      this.setLiq(0);
    }
    if (look === 'steam' || look === 'moka')
      this.s.steam.position.set(look === 'moka' ? 0 : 0.6, this.vy + (look === 'moka' ? this.top : 1.1), 0);
    const clock = (s) =>
      secs > 7200
        ? `${Math.floor(s / 3600)} h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')} min`
        : secs > 90
          ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
          : `${Math.floor(s)} s`;
    const r = await this.loop((dt, t) => {
      k += dt * (0.085 + 0.055 * Math.sin(t * 0.9 + 1) + k * 0.05);
      const q = clamp(k);
      if (look === 'drip') {
        this.setLiq(lerp(L0, 0.74, q));
        if (u.bowl) u.bowl.scale.y = Math.max(0.02, 1 - q * 0.9);
        this.setBed(lerp(0.7, 0.4, q), 1);
        const y = this.vy + (this.liq?.position.y || 0.3),
          f = (t * 2.6) % 1;
        const a = V(m.x, this.vy + u.drip - f * (u.drip - (y - this.vy)), m.z);
        this.flow(a, a.clone().add(V(0, -0.09)), 0.03);
        if (f < dt * 2.6) sfx.tap();
      } else if (look === 'shot') {
        const cp = u.cup.userData.main.userData.prof;
        const x = 0,
          z = u.dz * 0.92;
        if (!this.shot) {
          this.shot = disc(1, 'coffee');
          u.cup.add(this.shot);
        }
        const y = lerp(0.12, 0.56, q);
        this.shot.scale.setScalar(radiusAt(cp, y) * 0.96);
        this.shot.position.y = y + 0.06;
        this.shot.material = mat('coffee');
        this.flow(V(x, u.drip * 0.92, z), V(x, (0.42 + y * 0.8) * 0.92, z), lerp(0.022, 0.045, q));
        this.stream.material = q > 0.78 ? mat('milk') : q > 0.4 ? mat('stained') : mat('coffee');
        level('e', 0.1, 700 + q * 900, 1);
      } else if (look === 'moka') {
        this.s.steam.amount = q * 1.5;
        level('b', 0.02 + smooth(0.55, 0.95, q) * 0.22, 260 + q * 700, 2);
        this.v.rotation.z = Math.sin(t * 34) * 0.008 * smooth(0.6, 0.9, q);
      } else if (look === 'steam') {
        this.s.steam.amount = smooth(0.62, 0.78, q) * 1.8;
        level('b', 0.02 + smooth(0.6, 0.8, q) * 0.14, 2600, 3);
      } else if (look === 'steep') {
        this.setLiq(0.86, '#' + c0.clone().lerp(c1, q).getHexString());
        // cold water raises no foam, only a crust of grounds
        this.setFoam(0.22 * (1 - q * 0.6), secs > 7200 ? '#3d2212' : '#b07a45');
      } else if (look === 'settle') {
        this.setFoam(0.24 * (1 - q), '#8a5428');
        if (this.liq) this.liq.material.color.copy(c0).lerp(c1, q);
      } else if (look === 'rise') {
        this.setLiq(q * 0.8, '#4a2513');
        if (this.kind === 'siphon') this.low(0.95 * (1 - q));
        level('b', 0.04 + q * 0.12, 500, 1.4);
        this.s.steam.amount = q;
      } else if (look === 'fall') {
        if (this.kind === 'siphon') this.setLiq(0.8 * (1 - smooth(0.8, 1, q)), '#241007');
        if (Math.random() < dt * 3) sfx.tap();
        if (fl) fl.userData.mat.uniforms.a.value = 1;
      }
      this.ui.meter({ v: q, lo, hi, p: (q * 2) / (lo + hi), text: clock(q * secs) });
      if ((this.s.tapped && k > 0.06) || k >= 1) return close(q, lo, hi);
    });
    this.flow(null);
    if (look === 'fall' && this.kind === 'siphon') {
      fl.userData.mat.uniforms.a.value = 0;
      tween(1.2, (k) => {
        this.setLiq(0.8 * (1 - k), '#241007');
        this.low(0.9 * k, '#241007');
      });
      await wait(1);
      this.setLiq(0);
    }
    return r;
  }
  async pull({ cup }) {
    const up = await this.prop(cup ? 'davara' : 'pitcher', 0.8),
      lowK = cup ? 'davara' : 'mug',
      dn = await this.prop(lowK, 0.95);
    this.v.visible = false;
    if (this.fire) this.fire.visible = false;
    this.fit(4.7, 0);
    const f = mesh(
      new THREE.SphereGeometry(1, 40, 16, 0, 6.29, 0, Math.PI / 2),
      new THREE.MeshPhysicalMaterial({ color: '#dcb988', roughness: 0.8 }),
    );
    this.s.g.add(f);
    let H = 0,
      fr = 0,
      miss = 0,
      all = 0.001,
      X = 0,
      x = 0;
    const cx = this.s.screen(V(0, 1, 0))[0];
    const r = await this.loop((dt, t) => {
      const on = this.hold;
      H = clamp(H + dt * (on ? 0.55 : -0.9));
      X = Math.sin(t * 0.9) * 1.0 + Math.sin(t * 1.7) * 0.35;
      const px = this.key ? X * 0.92 : clamp((pointer.x - cx) / (innerHeight * 0.26), -1.7, 1.7);
      x = lerp(x, px, 0.2);
      up.position.set(x - 0.55, 1.6 + H * 2.2, 0);
      up.rotation.z = -1.0 - H * 0.25;
      dn.position.set(X, 0, 0);
      const off = Math.abs(x - X),
        hit = off < 0.42;
      const a = V(x, 1.55 + H * 2.2, 0),
        b = V(x, hit ? 0.75 : 0, 0);
      if (on) {
        all += dt;
        this.flow(a, b, 0.05 * (1 - H * 0.4));
        if (hit) fr += dt * (0.05 + H * 0.2);
        else {
          miss += dt;
          if (Math.random() < 0.5) this.drop(x, 0.1, 0, 0.5, -0.05);
        }
        level('w', 0.22, 700 + H * 900, 1);
      } else {
        this.flow(null);
        level('w', 0);
      }
      f.position.set(X, 0.55 + fr * 0.45, 0);
      f.scale.set(0.46, 0.04 + fr * 0.17, 0.46);
      this.ui.meter({
        v: clamp(fr),
        lo: 0.97,
        hi: 1,
        p: fr,
        text: hit ? `Froth ${Math.round(clamp(fr) * 100)}%` : 'Missing the cup',
      });
      if (fr >= 1) return 100 - (130 * miss) / all;
    });
    this.flow(null);
    dispose(up);
    dispose(dn);
    dispose(f);
    this.v.visible = true;
    if (this.fire) this.fire.visible = true;
    this.fit(this.vy + this.top + 0.25);
    return r;
  }
  async press({ tamp }) {
    const pl = this.m.userData.plunger || this.m.userData.lid;
    let k = 0,
      w = 0,
      ok = 0,
      all = 0.001;
    const y0 = pl?.position.y,
      dist = tamp ? 90 : 260,
      tm = tamp && !pl ? await this.prop('portafilter', 0.001) : null;
    let tp;
    if (tamp) {
      tp = G(cyl(0.36, 0.36, 0.14, 'steel'), cyl(0.09, 0.13, 0.7, 'dark', 0, 0.14));
      this.s.g.add(tp);
    }
    const m = this.mouth();
    const r = await this.loop((dt, t) => {
      const d = this.key ? dist * dt * 0.42 : Math.max(0, this.s.move?.dy || 0);
      this.s.move = null;
      w = lerp(w, d / dt / dist, 0.12);
      k = clamp(k + d / dist);
      const v = clamp(w / 1.3);
      if (d > 0) {
        all += dt;
        if (v < 0.62) ok += dt;
      }
      if (tp) {
        tp.position.set(m.x, m.y + 0.62 * (1 - k) + 0.12, m.z);
        this.setBed(0.9 - k * 0.5);
      } else if (pl) pl.position.y = lerp(y0, 0.38, k);
      level('p', v * 0.12, 260, 1);
      this.ui.meter({ v, lo: 0.12, hi: 0.62, p: k, text: `${Math.round(k * 100)}% down` });
      if (k >= 1) return 35 + 65 * clamp((ok / all) * 1.1);
    });
    if (tp)
      tween(0.3, (q) => {
        tp.position.y += 0.03;
        tp.scale.setScalar(Math.max(0.001, 1 - q));
      }).then(() => dispose(tp));
    return r;
  }
  async flip() {
    let a = 0;
    const g = this.v,
      y = g.position.y;
    this.s.move = null;
    let t0 = null;
    const r = await this.loop((dt, t) => {
      const d = Math.abs(this.s.move?.dx || 0) + (this.key ? 9 : 0);
      this.s.move = null;
      if (d && t0 == null) t0 = t;
      a = clamp(a + d / 320);
      g.rotation.z = a * Math.PI;
      g.position.y = y + Math.sin(a * Math.PI) * 0.8 + a * 2.35;
      this.ui.meter({ v: a, p: a, text: a > 0.5 ? 'Over it goes' : 'Drag to turn' });
      if (a >= 1) return clamp(118 - (t - t0) * 22, 40, 100);
    });
    sfx.cup();
    return r;
  }
  // ---- from the pot to the table. this.am: how much of each layer is in, 0 to 1, the same for every cup once it is poured
  async cupsUp(mid) {
    // the drink's own cups, clean and empty
    const s = this.s,
      o = this.sp,
      P = o.pal || {},
      n = this.n,
      R = this.roles;
    if (!this.cups) {
      this.cups = Array.from({ length: n }, (_, i) => {
        const c = cup({ ...o, c: o.c || P.cup, k2: P.A, dish: o.dish || P.dish, open: 1, seed: (o.seed || 7) + i }),
          U = c.userData;
        U.am = R.map(() => 0);
        U.dress.forEach((m) => {
          m.visible = m.userData.part === 'r';
        });
        R.forEach((r, j) => {
          if (r.k === 'mix') U.lay[j].m.material.color.set(this.dark(r));
        });
        U.set(U.am);
        c.scale.setScalar(0.001);
        c.userData.k = 0.001;
        s.g.add(c);
        return c;
      });
      const W = this.cups[0].userData.wide;
      this.sc = W > 1.2 ? 0.82 : W > 0.8 ? 0.92 : 1;
    }
    const W = this.cups[0].userData.wide,
      K = mid ? (n > 2 ? 1.1 : 1.35) : this.sc,
      step = Math.max(1.12, W * 2 * K + 0.12),
      row = Math.min(3, n),
      x0 = mid ? (-(row - 1) / 2) * step : 1.95 + W * K;
    this.span = [x0 - W * K, x0 + (row - 1) * step + W * K];
    this.K = K;
    const from = this.cups.map((c) => [c.position.clone(), c.userData.k]),
      to = this.cups.map((c, i) =>
        V(
          x0 + (i % 3) * step,
          0,
          mid ? -Math.floor(i / 3) * step * 0.8 : 0.9 - (i % 3) * 0.2 - Math.floor(i / 3) * step * 0.8,
        ),
      ),
      H = this.cups[0].userData.top * K;
    this.high = H;
    if (from[0][1] < 0.01) from.forEach((f, i) => f[0].copy(to[i]));
    const w = innerWidth > 860 ? 1.5 : 1.12;
    if (mid) this.fit(H + 1.5, 0, 0.7, (this.span[1] - this.span[0]) * w + 1.4);
    else
      this.fit(
        Math.max(3.1, this.vy + this.top + 0.3, H + 0.9),
        (this.span[1] - 1.5) / 2,
        0.6,
        (this.span[1] + 1.5) * 1.08,
      );
    await tween(
      0.5,
      (k) =>
        this.cups.forEach((c, i) => {
          c.position.lerpVectors(from[i][0], to[i], clamp(k));
          c.userData.k = lerp(from[i][1], K, k);
          c.scale.setScalar(Math.max(0.001, c.userData.k));
        }),
      ease.back,
    );
  }
  dark(r) {
    return this.sp.nc ? '#' + col(r.to).lerp(col('#3a1a08'), 0.72).getHexString() : '#2a1209';
  }
  // room is left for a spirit
  goal(j) {
    return (
      (this.roles[j].k === 'mix' ? 0.55 : 1) *
      (this.spirits && j === this.roles.findIndex((r) => r.k !== 'add') ? 1 - this.spirits * 0.13 : 1)
    );
  }
  brew(c, f) {
    // the brew fills its own layers from the bottom up; f = 1 is exactly right
    const U = c.userData,
      B = this.roles.map((r, j) => (r.k === 'add' ? -1 : j)).filter((j) => j >= 0),
      H = B.reduce((s, j) => s + U.lay[j].h * this.goal(j), 0);
    let left = f * H;
    B.forEach((j, q) => {
      const h = U.lay[j].h,
        t = q < B.length - 1 ? Math.min(left, h * this.goal(j)) : left;
      U.am[j] = t / h;
      left -= t;
    });
    return U.set(U.am);
  }
  reveal(c, f, d = 0.45) {
    return Promise.all(
      c.userData.dress
        .filter((m) => !m.visible && f(m.userData.part))
        .map((m) => {
          m.visible = true;
          const a = m.scale.clone();
          return tween(d, (k) => m.scale.copy(a).multiplyScalar(Math.max(0.001, k)), ease.back);
        }),
    );
  }
  async serve({ high }) {
    await this.cupsUp();
    const cups = this.cups;
    let sum = 0;
    const u = this.m.userData,
      jug = u.jug,
      home = jug?.parent; // filter pots: only the jug is lifted, the filter is set down
    if (jug) {
      this.s.g.attach(jug);
      this.rest = home.children.filter((o) => !o.userData.stay).map((o) => [o, o.position.y]);
      if (u.drop)
        tween(0.7, (k) =>
          this.rest.forEach(
            ([o, y]) => (o.position.y = y + (k < 0.3 ? k * 1.6 : lerp(0.48, -u.drop, (k - 0.3) / 0.7))),
          ),
        );
      if (u.drop < 0) await wait(0.45);
    }
    const g = jug || this.v,
      p0 = g.position.clone(),
      N = Math.min(3, cups.length),
      ink = this.sp.nc ? this.dark({ to: this.sp.L[0][0] }) : 'coffee',
      kind = this.sp.t?.[0],
      foam = kind === 'foam' || kind === 'crema';
    for (const c of cups.slice(0, N)) {
      const U = c.userData,
        K = c.userData.k * U.s,
        h = U.tall,
        sp = (
          u.lip
            ? V(...u.lip)
            : u.spout || V((this.prof ? radiusAt(this.prof, this.rim) : 0.5) + 0.03, this.prof ? this.rim : this.top)
        ).clone(),
        up = high ? 1.5 : 0.7,
        flipD = sp.x < 0;
      let v = 0,
        idle = 0,
        tilt = 0;
      const r = await this.loop((dt) => {
        const on = this.hold;
        tilt = lerp(tilt, on ? 1 : 0.12, 1 - Math.exp(-dt * 6));
        const ang = -(u.spout ? 0.62 : 1.0) * tilt,
          q = sp.clone();
        if (flipD) q.x *= -1;
        q.applyAxisAngle(V(0, 0, 1), ang);
        const tx = c.position.x - q.x - 0.05,
          ty = h * K + up - q.y;
        g.position.lerp(V(tx, Math.max(ty, 0.02), c.position.z), 0.16);
        g.rotation.set(0, flipD ? Math.PI : 0, flipD ? -ang * -1 : ang);
        if (flipD) g.rotation.z = -ang * -1;
        const y = this.brew(c, v / 0.74),
          full = y >= h - 0.05;
        if (on && tilt > 0.6) {
          v += dt * 0.3;
          idle = 0;
          const top = g.position.clone().add(q);
          this.flow(V(c.position.x, top.y, c.position.z), V(c.position.x, (y + 0.02) * K, c.position.z), 0.035, ink);
          level('w', 0.18, 900 + v * 900, 1.3);
        } else {
          this.flow(null);
          level('w', 0);
          if (v > 0.06 && !on) idle += dt;
        }
        this.ui.meter({
          v,
          lo: 0.66,
          hi: 0.82,
          p: (cups.indexOf(c) + clamp(v / 0.74)) / N,
          text:
            cups.length > 1
              ? `Cup ${cups.indexOf(c) + 1} of ${N}`
              : v < 0.66
                ? 'Keep pouring'
                : v <= 0.82
                  ? 'Let go'
                  : 'Too full',
        });
        if (v >= 1.05 || full || idle > 0.55) return close(v, 0.66, 0.82);
      });
      this.flow(null);
      sum += r;
      sfx.cup();
      const v1 = v / 0.74;
      tween(0.35, (k) => this.brew(c, lerp(v1, 1, k)));
      if (foam) this.reveal(c, (p) => p === 'top');
      await wait(0.2);
    }
    for (const c of cups.slice(N)) {
      await tween(0.5, (k) => this.brew(c, k));
      if (foam) this.reveal(c, (p) => p === 'top');
      sfx.cup();
    }
    if (jug && u.drop)
      tween(0.35, (k) => this.rest.forEach(([o, y]) => (o.position.y = lerp(y - u.drop, y + 0.4, k)))).then(() =>
        tween(0.35, (k) => this.rest.forEach(([o, y]) => (o.position.y = lerp(y + 0.4, y, k)))),
      );
    tween(0.6, (k) => {
      g.position.lerp(p0, k);
      g.rotation.set(0, 0, lerp(g.rotation.z, 0, k));
    }).then(() => {
      if (jug && !this.dead) home.attach(jug);
    });
    return sum / N;
  }
  // what goes in before the brew: ice, or the sweet milk at the bottom
  async ready({ T }) {
    await this.cupsUp();
    return this.adds(T);
  }
  async finish({ T }) {
    // and what goes in after it
    const s = this.s,
      fresh = !this.cups,
      old = [this.v, this.fire].filter(Boolean);
    this.flow(null);
    s.steam.amount = 0;
    const sc = old.map((o) => o.scale.x);
    tween(0.34, (k) =>
      old.forEach((o, i) => {
        o.scale.setScalar(Math.max(0.001, sc[i] * (1 - k)));
      }),
    ).then(() =>
      old.forEach((o) => {
        o.visible = false;
      }),
    );
    await wait(fresh ? 0.3 : 0.12);
    const up = this.cupsUp(1);
    if (fresh && this.sp.t?.[0] !== 'whip') this.cups.forEach((c) => this.brew(c, 1));
    await up;
    const v = await this.adds(T);
    this.flow(null);
    for (const c of this.cups) this.reveal(c, () => 1);
    await wait(0.35);
    return v;
  }
  async adds(T) {
    let sum = 0;
    for (let j = 0; j < T.length; j++) {
      const x = T[j];
      this.part = (p) => (j + clamp(p)) / T.length;
      sum += await this['add_' + x.k](x);
      if (this.dead) throw new Error('stopped');
      await wait(0.25);
    }
    return sum / T.length;
  }
  get lead() {
    return this.cups[Math.floor((Math.min(3, this.cups.length) - 1) / 2)];
  }
  get touch() {
    return matchMedia('(pointer: coarse)').matches;
  }
  // the vessel an addition is poured from: a small jug, a tin or a bottle
  async holder(n) {
    const t = /condensed|evaporated/i.test(n)
        ? 'tin'
        : /tonic|sparkling|spirit|liqueur|rum|syrup|juice/i.test(n)
          ? 'bottle'
          : 'jug',
      g = new THREE.Group(),
      P = this.sp.pal || {};
    let lip,
      a0 = 0.12,
      a1 = 1.12,
      k = 0.72;
    if (t === 'jug') {
      const o = makeModel('pitcher');
      o.rotation.y = Math.PI;
      g.add(o);
      lip = V(-0.72, 1.38);
    } else if (t === 'tin') {
      g.add(
        pot(
          [
            [0.4, 0],
            [0.42, 0.03],
            [0.42, 0.97],
            [0.4, 1],
          ],
          'steel',
          0.02,
          { soft: false },
        ),
        ring(0.415, 0.02, 'steel', 0.99),
        ring(0.415, 0.02, 'steel', 0.02),
      );
      const b = new THREE.Mesh(
          new THREE.CylinderGeometry(0.428, 0.428, 0.72, 48, 1, true),
          new THREE.MeshPhysicalMaterial({ color: P.A || '#a5382b', roughness: 0.5 }),
        ),
        w = new THREE.Mesh(
          new THREE.CylinderGeometry(0.431, 0.431, 0.26, 48, 1, true),
          new THREE.MeshPhysicalMaterial({ color: '#fbf3df', roughness: 0.5 }),
        );
      b.position.y = w.position.y = 0.5;
      g.add(b, w);
      lip = V(-0.42, 1);
      k = 0.95;
      a1 = 1.25;
    } else {
      const b = vessel({ v: 'bottle' }),
        m = new THREE.Mesh(
          new THREE.LatheGeometry(
            [
              [0.001, 0.08],
              [0.49, 0.08],
              [0.5, 1.6],
              [0.42, 1.8],
              [0.001, 1.8],
            ].map((q) => new THREE.Vector2(...q)),
            48,
          ),
          new THREE.MeshPhysicalMaterial({ color: this.tint, roughness: 0.1, transparent: true, opacity: 0.92 }),
        );
      g.add(m, b);
      lip = V(-0.12, 2.68);
      a0 = 0.5;
      a1 = 1.72;
      k = 0.72;
    }
    g.scale.setScalar(k);
    g.userData = { lip: lip.multiplyScalar(k), a0, a1 };
    this.s.g.add(g);
    return g;
  }
  async add_pour(x) {
    const c = this.lead,
      U = c.userData,
      K = U.k * U.s,
      i = x.i,
      top = U.tall * K,
      h = c.position;
    this.tint = x.c;
    const g = await this.holder(x.n),
      { lip, a0, a1 } = g.userData,
      thick = /condensed|honey|syrup|dulce|chocolate|pur/i.test(x.n),
      a = U.am,
      base = a[i],
      end = x.spirit ? base + 0.13 * (this.roles[i].k === 'mix' ? 0.55 : 1) : 1,
      from = col(x.mix ? this.dark(this.roles[i]) : x.c),
      to = col(this.sp.L[i][0]),
      m = U.lay[i].m.material;
    let v = 0,
      idle = 0,
      tilt = 0;
    this.ui.say(`Hold to pour in the ${x.n.toLowerCase()}. Let go in the marked zone.`);
    const put = (q) => {
      a[i] = x.mix || x.spirit ? base + (end - base) * q : q;
      if (x.mix) m.color.copy(from).lerp(to, clamp(q) ** 0.6);
      return U.set(a);
    };
    const r = await this.loop((dt, t) => {
      const on = this.hold;
      tilt = lerp(tilt, on ? 1 : 0, 1 - Math.exp(-dt * 7));
      const ang = lerp(a0, a1, tilt),
        q = lip.clone().applyAxisAngle(V(0, 0, 1), ang);
      g.rotation.z = ang;
      g.position.set(h.x + 0.1 - q.x, top + 0.62 - q.y + Math.sin(t * 2) * 0.03, h.z);
      let y = put(v / 0.74);
      const full = y >= U.tall - 0.05;
      if (on && tilt > 0.55) {
        v += dt * 0.34;
        idle = 0;
        this.flow(V(h.x + 0.1, top + 0.6, h.z), V(h.x + 0.06, (y + 0.02) * K, h.z), thick ? 0.028 : 0.042, x.c);
        level('w', 0.18, 700 + v * 700, 1.1);
      } else {
        this.flow(null);
        level('w', 0);
        if (v > 0.06 && !on) idle += dt;
      }
      this.ui.meter({
        v,
        lo: 0.66,
        hi: 0.82,
        p: this.part(v / 0.74),
        text: v < 0.66 ? x.n : v <= 0.82 ? 'Let go' : 'Too much',
      });
      if (v >= 1.05 || full || idle > 0.6) return close(v, 0.66, 0.82);
    });
    this.flow(null);
    const v1 = v / 0.74;
    tween(0.3, (k) => g.scale.multiplyScalar(1 - k * 0.5)).then(() => dispose(g));
    sfx.cup();
    await tween(0.4, (k) => {
      put(lerp(v1, 1, k));
      this.cups.forEach((o) => {
        if (o === c) return;
        const q = o.userData;
        q.am[i] = x.mix || x.spirit ? lerp(base, end, k) : k;
        if (x.mix) q.lay[i].m.material.color.copy(m.color);
        q.set(q.am);
      });
    });
    return r;
  }
  // sugar and spice: a spoon tips them in for as long as you hold. Into the cup, or into the pot on
  // the fire
  async tip(n, c, w, at, y, part) {
    const g = new THREE.Group(),
      sp = await this.prop('spoon', 0.72),
      heap = ball(0.17, new THREE.MeshPhysicalMaterial({ color: c, roughness: w ? 0.1 : 0.95 }));
    heap.scale.y = 0.6;
    g.add(sp, heap);
    this.s.g.add(g);
    const bowl = new THREE.Box3().setFromObject(sp),
      tipX = bowl.min.x + 0.16,
      tipY = bowl.min.y + 0.12;
    heap.position.set(tipX, tipY + 0.05, 0);
    this.bits.material = this.hue(c);
    let v = 0;
    this.ui.say(`Hold to ${w ? 'pour' : 'tip'} in the ${n}.`);
    await this.loop((dt, t) => {
      const on = this.hold;
      if (on) {
        v += dt * 0.75;
        if (!w && Math.random() < 0.75) this.drop(at.x, y + 0.75, at.z, 0.16, y - 0.1);
        if (w) this.flow(V(at.x, y + 0.75, at.z), V(at.x, y - 0.05, at.z), 0.022, c);
        level(w ? 'w' : 'g', 0.07, w ? 800 : 5600, 0.9);
      } else {
        this.flow(null);
        level('g', 0);
        level('w', 0);
      }
      const k = clamp(v);
      heap.scale.set(1 - k * 0.75, 0.6 * (1 - k * 0.8), 1 - k * 0.75);
      g.rotation.z = lerp(g.rotation.z, on ? 0.5 : 0.04, 0.16);
      g.position.set(at.x - tipX, y + 0.82 - tipY + Math.sin(t * 2) * 0.03, at.z);
      this.ui.meter({ v: k, p: part(k), text: n[0].toUpperCase() + n.slice(1) });
      return k >= 1 ? 1 : undefined;
    });
    this.flow(null);
    level('g', 0);
    level('w', 0);
    tween(0.25, (k) => g.scale.setScalar(Math.max(0.001, 1 - k))).then(() => dispose(g));
    sfx.tap();
    return 100;
  }
  async add_mixin(x) {
    const c = this.lead;
    return this.tip(x.n, x.c, x.w === 'wet', c.position, (c.userData.tall || 1) * c.userData.k + 0.05, (p) =>
      this.part(p),
    );
  }
  async season({ T }) {
    const was = this.bits.material,
      m = this.mouth();
    for (let j = 0; j < T.length; j++) {
      await this.tip(T[j][0], T[j][1], T[j][2] === 'wet', m, m.y + 0.1, (p) => (j + p) / T.length);
      await wait(0.15);
    }
    this.bits.material = was;
    return 100;
  }
  async add_ice(x) {
    const all = this.cups.map((c) => c.userData.dress.filter((m) => m.userData.part === 'ice'));
    if (!all[0].length) return 100;
    const n = 3,
      big = all[0].length > 1;
    let k = 0;
    this.ui.say(`${this.touch ? 'Tap' : 'Click or press space'} three times to drop in the ${x.n.toLowerCase()}.`);
    await this.loop(() => {
      if (this.s.tapped && k < n) {
        all.forEach((L) => {
          const low = [...L.slice(4), ...L.slice(0, 4)],
            A = big ? low.slice(Math.round((low.length * k) / n), Math.round((low.length * (k + 1)) / n)) : L;
          A.forEach((m, j) => {
            const y = m.position.y,
              tot = m.isInstancedMesh ? (m.userData.all ||= m.count) : 0;
            if (tot) m.count = Math.round((tot * (k + 1)) / n);
            if (!m.visible) {
              m.visible = true;
              tween(
                0.3 + j * 0.06,
                (q) => {
                  m.position.y = y + 1.7 * (1 - q);
                },
                ease.in,
              ).then(() => sfx.tap());
            }
          });
        });
        k++;
        sfx.cup();
      }
      this.ui.meter({ v: k / n, p: this.part(k / n), text: `${k} of ${n}` });
      return k >= n ? 1 : undefined;
    });
    await wait(0.5);
    return 100;
  }
  async add_top(x) {
    // spooned on while you hold, or dropped in whole
    const drop = x.t === 'scoop' || x.t === 'butter',
      P = this.cups.map((c) =>
        c.userData.dress.filter((m) => m.userData.part === 'top').map((m) => [m, m.scale.clone(), m.position.y]),
      ),
      s = this.s;
    if (!P[0].length) return 100;
    const n = x.n.toLowerCase();
    this.ui.say(
      drop
        ? `${this.touch ? 'Tap' : 'Click or press space'} to drop in the ${n}.`
        : x.art
          ? 'Hold to pour the milk foam and draw the pattern.'
          : x.t === 'float'
            ? `Hold to float the ${n} on top, over the back of a spoon.`
            : `Hold to spoon on the ${n}.`,
    );
    if (drop) {
      await this.loop(() => {
        this.ui.meter({ v: 0, p: this.part(0), text: x.n });
        return s.tapped ? 1 : undefined;
      });
      P.forEach((L) =>
        L.forEach(([m, , y]) => {
          m.visible = true;
          tween(
            0.4,
            (k) => {
              m.position.y = y + 2 * (1 - k);
            },
            ease.in,
          );
        }),
      );
      await wait(0.4);
      sfx.cup();
      this.ui.meter({ v: 1, p: this.part(1), text: x.n });
      return 100;
    }
    const c = this.lead,
      sp = await this.prop('spoon', 0.62),
      y = (c.userData.top + 0.02) * c.userData.k;
    let v = 0;
    await this.loop((dt, t) => {
      const on = this.hold;
      if (on) {
        v += dt * 0.62;
        level('w', 0.06, 420, 1);
      } else level('w', 0);
      const k = clamp(v);
      P.forEach((L) =>
        L.forEach(([m, a], j) => {
          const q = x.art ? clamp(k * 1.6 - (j / L.length) * 0.6) : k;
          m.visible = q > 0.02;
          m.scale.copy(a).multiplyScalar(Math.max(0.001, q));
        }),
      );
      sp.position.set(
        c.position.x + 0.62 + Math.sin(t * 5) * 0.1 * (on ? 1 : 0),
        y + 0.55 + (on ? Math.sin(t * 7) * 0.1 : 0.1),
        c.position.z + 0.1,
      );
      sp.rotation.set(0, 0, on ? 0.55 : 0.2);
      this.ui.meter({ v: k, p: this.part(k), text: x.n });
      return k >= 1 ? 1 : undefined;
    });
    level('w', 0);
    tween(0.25, (k) => sp.scale.setScalar(Math.max(0.001, 0.62 * (1 - k)))).then(() => dispose(sp));
    sfx.cup();
    return 100;
  }
  async add_dust(x) {
    // a small shaker, for as long as you hold it
    const P = this.cups.map((c) => c.userData.dress.filter((m) => m.userData.part === 'dust'));
    if (!P[0].length) return 100;
    P.forEach((L) =>
      L.forEach((m) => {
        m.userData.all = m.isInstancedMesh
          ? m.count
          : m.geometry.index
            ? m.geometry.index.count
            : m.geometry.attributes.position.count;
      }),
    );
    const line = !P[0][0].isInstancedMesh,
      c = this.lead,
      y = (c.userData.top + 0.05) * c.userData.k,
      g = new THREE.Group();
    g.add(
      pot(
        [
          [0.2, 0],
          [0.22, 0.02],
          [0.22, 0.5],
          [0.2, 0.52],
        ],
        'steel',
        0.02,
        { soft: false },
      ),
      ring(0.215, 0.02, 'brass', 0.5),
    );
    const cap = ball(0.2, 'steel', 0, 0.5);
    cap.scale.y = 0.45;
    g.add(cap);
    this.s.g.add(g);
    this.bits.material = this.hue(x.c);
    let v = 0;
    this.ui.say(`Hold to ${line ? 'drizzle on' : 'sprinkle on'} the ${x.n.toLowerCase()}.`);
    await this.loop((dt, t) => {
      const on = this.hold;
      if (on) {
        v += dt * 0.7;
        if (Math.random() < 0.7) this.drop(c.position.x, y + 1.0, c.position.z, 0.5, y);
        level('g', 0.06, 6200, 0.8);
      } else level('g', 0);
      const k = clamp(v);
      P.forEach((L) =>
        L.forEach((m) => {
          m.visible = k > 0.02;
          const q = Math.round(m.userData.all * k);
          if (m.isInstancedMesh) m.count = q;
          else m.geometry.setDrawRange(0, Math.floor(q / 3) * 3);
        }),
      );
      g.position.set(
        c.position.x + 0.5 + (on ? Math.sin(t * 18) * 0.07 : 0),
        y + 1.25 + (on ? Math.sin(t * 23) * 0.06 : 0),
        c.position.z,
      );
      g.rotation.z = lerp(g.rotation.z, on ? 2.3 : 0.5, 0.2);
      this.ui.meter({ v: k, p: this.part(k), text: x.n });
      return k >= 1 ? 1 : undefined;
    });
    tween(0.25, (k) => g.scale.setScalar(Math.max(0.001, 1 - k))).then(() => dispose(g));
    return 100;
  }
  async add_put(x) {
    this.ui.say(`${this.touch ? 'Tap' : 'Click or press space'} to add the ${x.n.toLowerCase()}.`);
    await this.loop(() => {
      this.ui.meter({ v: 0, p: this.part(0), text: x.n });
      return this.s.tapped ? 1 : undefined;
    });
    this.cups.forEach((c) =>
      c.userData.dress
        .filter((m) => m.userData.part === 'x' + x.j)
        .forEach((m) => {
          const y = m.position.y;
          m.visible = true;
          tween(
            0.4,
            (k) => {
              m.position.y = y + 1.6 * (1 - k);
            },
            ease.in,
          );
        }),
    );
    await wait(0.42);
    sfx.cup();
    this.ui.meter({ v: 1, p: this.part(1), text: x.n });
    return 100;
  }
  // ---- the last step: the drink goes to the table the way it does there, with everything that belongs beside it
  async present() {
    const s = this.s,
      o = { ...this.sp, n: this.n },
      P = o.pal || {},
      S = (this.S = serving(o, P)),
      U = S.userData,
      T = U.tray,
      mid = U.mid,
      rx = T?.userData.rx || U.size.x / 2,
      rz = T?.userData.rz || U.size.z / 2,
      wide = innerWidth > 860,
      old = [this.v, this.fire, ...(this.cups || [])].filter(Boolean),
      was = this.cups?.map((c) => c.position.clone()) || [];
    this.flow(null);
    s.steam.amount = 0;
    const K = (this.K1 = wide ? 1.05 : 1),
      H = Math.max(...[...U.cups, ...U.items].map((m) => new THREE.Box3().setFromObject(m).max.y)) * K;
    S.scale.setScalar(K);
    S.position.set(-mid.x * K, 0.12, -mid.z * K);
    s.g.add(S);
    const all = [...(U.cups.length ? [U.cups] : []), ...U.items.map((m) => [m])],
      home = new Map();
    all.flat().forEach((m) => {
      home.set(m, m.position.clone());
      m.userData.k1 = m.scale.x;
      m.visible = false;
    });
    this.fit(H + (wide ? 0.55 : 1.1), 0, 0.8, rx * 2 * K * 1.12, rz * 2 * K * 0.8, 1.02);
    tween(0.4, (k) => old.forEach((m) => m.scale.setScalar(Math.max(0.001, m.scale.x * (1 - k * 0.6))))).then(() =>
      old.forEach((m) => {
        m.visible = false;
      }),
    );
    if (T) await tween(0.6, (k) => T.scale.setScalar(Math.max(0.001, k)), ease.back);
    sfx.cup();
    const on = { alu: 'metal tray', silver: 'silver tray', cloth: 'cloth' }[o.k] || 'wooden tray',
      halo = new THREE.Mesh(
        new THREE.RingGeometry(0.82, 1, 64),
        new THREE.MeshBasicMaterial({ color: '#ffe49a', transparent: true, opacity: 0.9, depthWrite: false }),
      );
    halo.rotation.x = -Math.PI / 2;
    halo.renderOrder = 7;
    S.add(halo);
    let sum = 0;
    for (let j = 0; j < all.length; j++) {
      const L = all[j],
        own = L === U.cups,
        at = L.map((m) => home.get(m)),
        c = at.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(1 / at.length),
        R = own ? Math.max(...at.map((p, q) => p.distanceTo(c) + L[q].userData.wide)) : L[0].userData.r,
        nm = own
          ? L.length > 1
            ? 'cups'
            : VNAME[o.v]?.toLowerCase() || 'cup'
          : (L[0].userData.name || L[0].userData.kind).toLowerCase(),
        A = calm ? 0 : Math.min(1.5, rx * 0.55),
        lift = wide ? 0.72 : 0.9;
      L.forEach((m) => {
        m.visible = true;
      });
      this.ui.say(
        calm
          ? `${j ? 'Now' : 'Set down'} the ${nm}. ${this.touch ? 'Tap' : 'Click or press space'} to put it on the ${on}.`
          : `${j ? 'Now the' : 'The'} ${nm}. ${this.touch ? 'Tap' : 'Click or press space'} when it is right above the ring.`,
      );
      halo.position.set(c.x, 0.05, c.z);
      halo.scale.setScalar(Math.max(0.3, R * 1.08));
      halo.visible = true;
      let k0 = 0,
        off = 0;
      const t0 = app.t;
      sum += await this.loop((dt, t) => {
        k0 = Math.min(1, k0 + dt * 3);
        off = Math.sin((t - t0) * 1.9 - 1.5708) * A;
        L.forEach((m, q) => {
          m.position.set(at[q].x + off, at[q].y + lift + Math.sin(t * 2.2 + q) * 0.04, at[q].z);
          m.scale.setScalar(Math.max(0.001, m.userData.k1 * k0));
        });
        const near = A ? 1 - Math.abs(off) / A : 1;
        halo.material.opacity = 0.45 + near * 0.5;
        this.ui.meter({
          v: A ? 0.5 + off / A / 2 : 0.5,
          lo: 0.4,
          hi: 0.6,
          p: j / all.length,
          text: `${j + 1} of ${all.length}`,
        });
        if (s.tapped && k0 >= 1) return A ? close(0.5 + off / A / 2, 0.4, 0.6) : 100;
      });
      halo.visible = false;
      const x1 = off;
      await tween(
        0.34,
        (k) => L.forEach((m, q) => m.position.set(at[q].x + x1 * (1 - k), at[q].y + lift * (1 - k * k), at[q].z)),
        ease.io,
      );
      sfx.cup();
      await wait(0.12);
    }
    halo.removeFromParent();
    this.ui.meter({ v: 1, p: 1, text: 'Served' });
    return sum / all.length;
  }
  async finale() {
    // the whole serving turns slowly, steam rises if the drink is hot
    const s = this.s,
      S = this.S,
      U = S.userData,
      K = this.K1,
      c = U.cups[0],
      b = new THREE.Box3().setFromObject(S),
      wide = innerWidth > 860,
      f = Math.tan(s.camera.fov / 114.59),
      w = b.max.x - b.min.x,
      d = b.max.z - b.min.z,
      h = b.max.y;
    if (c && !this.cold) {
      const p = c.getWorldPosition(V(0, 0, 0));
      s.steam.sz = 0.5;
      s.steam.amount = 0.5;
      s.steam.position.set(p.x, p.y + c.userData.top * K + 0.1, p.z);
    }
    this.ui.meter(null);
    s.orbit.enabled = true;
    const dist = clamp(
      Math.max(
        Math.hypot(w, d) / 2 / (((f * innerWidth) / innerHeight) * (wide ? 0.54 : 0.9)),
        (h * 0.9 + d * 0.5) / 2 / (f * (wide ? 0.78 : innerWidth > 600 ? 0.35 : 0.27)),
      ),
      6,
      30,
    );
    await s.orbit.fly({ target: V(0, h * 0.4, 0), dist, ph: 1.08, th: 0.3 }, 1.2);
    s.orbit.spin = 0.16;
    s.mode = 'tool';
  }
}
