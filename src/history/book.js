// Coffee through time: an old leather book on the desk. Every event of a country's coffee history
// stands up from its page.
import { years } from '../country/research.js';
import {
  THREE,
  app,
  Orbit,
  tween,
  ease,
  clamp,
  lerp,
  rng,
  hash,
  studio,
  dispose,
  pointer,
  calm,
  fold,
  esc,
  $,
  $$,
} from '../engine/core.js';
import { skinTexture, skins, compass } from '../engine/skin.js';
import { mat, MODELS, loupe } from '../art/models.js';
import { build, TONE, age, AGES, SKIES, paperMat } from './scenes.js';
import * as P from './cutouts.js';
import * as Signs from '../art/emblems.js';
import * as Wild from '../country/hidden-animal.js';
import { colours, biome, survey, where, nearby } from '../art/scenery.js';
import * as Closer from './look-closer.js';
import { amb } from './sounds.js';
import { store, save } from '../engine/store.js';
import { sfx, level } from '../engine/audio.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z),
  D = 9.9,
  Z0 = -4.95,
  NOW = new Date().getFullYear();
let T = null;
const times = async () => (T ||= await fetch('data/history/scenes.json').then((r) => r.json()));

export class TimeView {
  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 160);
    this.orbit = new Orbit(this.camera, {
      dist: 30,
      th: 0,
      ph: 1.24,
      min: 9,
      max: 46,
      phMin: 0.35,
      phMax: 1.5,
      target: V(0, 2.7, 0),
    });
    this.scene.environment = studio('#e9dcc0');
    this.scene.environmentIntensity = 0.55;
    this.sun = new THREE.DirectionalLight('#fff1dc', 2.5);
    this.sun.position.set(-5.5, 10, 13);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const c = this.sun.shadow.camera;
    c.left = -12;
    c.right = 12;
    c.bottom = -8;
    c.top = 11;
    c.near = 2;
    c.far = 40;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.02;
    this.sun.shadow.radius = 3;
    this.hemi = new THREE.HemisphereLight('#fff6e6', '#b79a74', 0.95);
    this.scene.add(this.sun, this.hemi);
    this.desk = new THREE.Group();
    this.scene.add(this.desk);
    const w = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 80),
      new THREE.MeshStandardMaterial({
        map: skinTexture('desk', 3.4, 3.4),
        color: '#97806e',
        roughness: 0.74,
        envMapIntensity: 0.3,
      }),
    );
    w.rotation.x = -Math.PI / 2;
    w.position.y = -0.62;
    w.receiveShadow = true;
    this.desk.add(w);
    this.w = 0;
    this.ray = new THREE.Raycaster();
    this.par = 0;
  }
  bind() {
    // boards, blocks of pages and the turning leaf, sized for this screen
    if (this.book) {
      this.old?.g && this.kill(this.old);
      this.stage && this.kill(this.stage);
      this.old = this.stage = null;
      dispose(this.book);
    }
    const w = this.w,
      W = w + 0.3,
      L = W + 0.32,
      book = (this.book = new THREE.Group());
    this.scene.add(book);
    this.clip = [new THREE.Plane(V(1, 0, 0), w + 0.06), new THREE.Plane(V(-1, 0, 0), w + 0.06)];
    const hide = new THREE.MeshStandardMaterial({
        map: skinTexture('leather', 1, 1),
        color: '#c9a58c',
        roughness: 0.62,
        envMapIntensity: 0.5,
      }),
      edge = document.createElement('canvas');
    edge.width = 8;
    edge.height = 64;
    {
      const x = edge.getContext('2d');
      for (let i = 0; i < 64; i++) {
        x.fillStyle = ['#efe0bd', '#d9c498', '#e8d6ae', '#cbb486'][(i * 7 + (i >> 2)) % 4];
        x.fillRect(0, i, 8, 1);
      }
    }
    const et = new THREE.CanvasTexture(edge);
    et.colorSpace = THREE.SRGBColorSpace;
    et.wrapS = et.wrapT = THREE.RepeatWrapping;
    et.repeat.set(4, 1);
    const side = new THREE.MeshStandardMaterial({ map: et, roughness: 0.95 });
    this.half = [-1, 1].map((s) => {
      const g = new THREE.Group();
      g.position.y = -0.2;
      const b = new THREE.Mesh(new THREE.BoxGeometry(L, 0.15, D + 0.62), hide),
        p = new THREE.Mesh(new THREE.BoxGeometry(W, 0.31, D), side);
      b.position.set((s * L) / 2, -0.33, 0);
      p.position.set((s * W) / 2, 0.043, 0);
      for (const m of [b, p]) {
        m.castShadow = m.receiveShadow = true;
      }
      g.add(b, p);
      const top = new THREE.Mesh(this.flat(W, s), paperMat());
      top.position.y = 0.202;
      top.receiveShadow = true;
      g.add(top);
      g.userData.top = top;
      book.add(g);
      return g;
    });
    for (const s of [-1, 1]) {
      const c = [
        [0, -1],
        [0, 1],
      ].map(([_, z]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.17, 0.62), mat('brass'));
        m.position.set(s * (L - 0.28), -0.33, z * (D / 2 + 0.02));
        return m;
      });
      this.half[(s + 1) / 2].add(...c);
    }
    this.face = new THREE.Mesh(
      new THREE.PlaneGeometry(L - 0.04, D + 0.58),
      new THREE.MeshStandardMaterial({ roughness: 0.55, envMapIntensity: 0.6 }),
    );
    this.face.quaternion
      .setFromAxisAngle(V(0, 0, 1), Math.PI)
      .multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2));
    this.face.position.set(-L / 2, -0.409, 0);
    this.face.castShadow = true;
    this.half[0].add(this.face);
    // the turning leaf: one strip of paper, printed on both sides
    const n = 26,
      g = [0, 1].map((k) => {
        const q = new THREE.PlaneGeometry(W, D, n, 1),
          uv = q.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
          const u = uv.getX(i);
          uv.setX(i, k ? 0.5 - u * 0.5 : 0.5 + u * 0.5);
        }
        return q;
      });
    this.leaf = new THREE.Group();
    this.leaf.visible = false;
    this.leaf.add(
      ...g.map((q, k) => {
        const m = new THREE.Mesh(q, paperMat({ side: k ? THREE.BackSide : THREE.FrontSide }));
        m.castShadow = !k;
        m.receiveShadow = true;
        m.frustumCulled = false;
        return m;
      }),
    );
    this.leaf.position.y = 0.012;
    book.add(this.leaf);
    this.W = W;
    this.L = L;
    // a few things left on the desk
    if (w > 6) {
      const c = MODELS.demitasse();
      c.scale.setScalar(1.15);
      c.position.set(-w - 2.7, -0.62, 2.6);
      const p = loupe();
      p.scale.setScalar(1.15);
      p.position.set(w + 2.5, -0.62, 3.4);
      p.rotation.y = -0.7;
      const m = MODELS.handmill();
      m.scale.setScalar(1.3);
      m.position.set(w + 3.2, -0.62, -1.8);
      m.rotation.y = -0.6;
      for (const o of [c, p, m]) {
        o.traverse((q) => {
          if (q.isMesh) q.castShadow = q.receiveShadow = true;
        });
        book.add(o);
      }
    }
    this.swing(-Math.PI);
  }
  flat(W, s) {
    const g = new THREE.PlaneGeometry(W, D);
    g.rotateX(-Math.PI / 2);
    g.translate((s * W) / 2, 0, 0);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (s > 0 ? 0.5 : 0) + uv.getX(i) * 0.5);
    return g;
  }
  swing(a) {
    this.half[0].rotation.z = a;
    this.open = 1 + a / Math.PI;
  }
  bend(k) {
    // k: 0 lies on the right, 1 lies on the left
    const g = this.leaf.children.map((m) => m.geometry),
      n = 26,
      A = Math.PI * k,
      B = Math.sin(Math.PI * k) * 0.95;
    let x = 0,
      y = 0;
    const X = [0],
      Y = [0],
      ds = this.W / n;
    for (let i = 0; i < n; i++) {
      const q = (i + 0.5) / n,
        a = A + B * (q - 0.55);
      x += Math.cos(a) * ds;
      y += Math.sin(a) * ds;
      X.push(x);
      Y.push(Math.max(0.002, y));
    }
    for (const q of g) {
      const p = q.attributes.position;
      for (let j = 0; j < 2; j++)
        for (let i = 0; i <= n; i++) p.setXYZ(j * (n + 1) + i, X[i], Y[i], j ? D / 2 : -D / 2);
      p.needsUpdate = true;
      q.computeVertexNormals();
    }
  }
  pave(x, s, r) {
    // the ground of the scene, painted on the page: a floor, a street, snow or puddles
    const X = (v) => (v + this.W) * 92,
      Z = (v) => (v + D / 2) * 92,
      w = this.w - 0.14,
      ink = (a, lw = 2) => {
        x.globalAlpha = a;
        x.strokeStyle = '#3a2415';
        x.lineWidth = lw;
      },
      line = (L) => {
        x.beginPath();
        for (const [a, b, c, d] of L) {
          x.moveTo(a, b);
          x.lineTo(c, d);
        }
        x.stroke();
      };
    x.save();
    if (s.pave) {
      const [k, c, c2] = s.pave,
        room = s.pave.z,
        lit = s.pave.open,
        x0 = X(-w),
        x1 = X(w),
        y0 = Z(room ? room[0] : k === 'earth' ? -0.7 : -0.42),
        y1 = Z(room ? room[1] : k === 'earth' ? 1.15 : 0.92),
        W = x1 - x0,
        H = y1 - y0;
      x.beginPath();
      if (room) x.rect(x0, y0, W, H);
      else {
        x.moveTo(x0, y0);
        for (let i = 0; i <= 24; i++) x.lineTo(x0 + (W * i) / 24, y0 + (k === 'earth' ? Math.sin(i * 1.3) * 9 : 0));
        for (let i = 24; i >= 0; i--) x.lineTo(x0 + (W * i) / 24, y1 + (k === 'earth' ? Math.sin(i * 1.7 + 1) * 9 : 0));
        x.closePath();
      }
      x.globalAlpha = room ? 0.96 : 0.82;
      x.fillStyle = c;
      x.fill();
      x.save();
      x.clip();
      if (k === 'plank') {
        const h = 34;
        for (let j = 0; j * h < H; j++) {
          x.globalAlpha = 0.16;
          x.fillStyle = j % 3 === 1 ? '#3a2415' : '#fff1d0';
          if (j % 3) x.fillRect(x0, y0 + j * h, W, h);
          ink(0.55, 1.8);
          line([[x0, y0 + j * h, x1, y0 + j * h]]);
          ink(0.45, 1.6);
          const L = [];
          for (let q = x0 + r() * 300; q < x1; q += 240 + r() * 200) L.push([q, y0 + j * h, q, y0 + (j + 1) * h]);
          line(L);
        }
      } else if (k === 'tile') {
        const h = 58;
        for (let j = 0; j * h < H; j++)
          for (let i = 0; i * h < W; i++)
            if ((i + j) % 2) {
              x.globalAlpha = 0.9;
              x.fillStyle = c2 || '#b98f6a';
              x.fillRect(x0 + i * h, y0 + j * h, h, h);
            }
        ink(0.35, 1.4);
        const L = [];
        for (let j = 0; j * h < H; j++) L.push([x0, y0 + j * h, x1, y0 + j * h]);
        for (let i = 0; i * h < W; i++) L.push([x0 + i * h, y0, x0 + i * h, y1]);
        line(L);
      } else if (k === 'stone') {
        ink(0.42, 1.8);
        let y = y0,
          j = 0;
        while (y < y1) {
          const h = 40 + r() * 22,
            L = [[x0, y, x1, y]];
          for (let q = x0 + r() * 90; q < x1; q += 70 + r() * 80) L.push([q, y, q + r() * 6 - 3, y + h]);
          line(L);
          y += h;
          j++;
        }
      } else if (k === 'cobble') {
        ink(0.34, 1.4);
        for (let j = 0, y = y0; y < y1; y += 17, j++)
          for (let i = 0, q = x0 - (j % 2) * 12; q < x1; q += 25, i++) {
            if ((i * 7 + j * 3) % 5 === 0) {
              x.globalAlpha = 0.25;
              x.fillStyle = '#fff1d0';
              x.fillRect(q + 2, y + 2, 21, 13);
              ink(0.34, 1.4);
            }
            x.beginPath();
            x.ellipse(q + 12, y + 8, 11, 7, 0, 0, 7);
            x.stroke();
          }
      } else if (k === 'road') {
        x.globalAlpha = 0.5;
        x.fillStyle = '#efe6cf';
        x.fillRect(x0, y0, W, 9);
        x.fillRect(x0, y1 - 9, W, 9);
        if (s.y > 1935) {
          x.globalAlpha = 0.75;
          for (let q = x0 + 20; q < x1; q += 118) x.fillRect(q, (y0 + y1) / 2 - 4, 62, 8);
        }
        ink(0.45, 2);
        line([
          [x0, y0 + 9, x1, y0 + 9],
          [x0, y1 - 9, x1, y1 - 9],
        ]);
      } else {
        ink(0.22, 2);
        for (let i = 0; i < 90; i++) {
          const q = x0 + r() * W,
            y = y0 + r() * H;
          x.beginPath();
          x.moveTo(q, y);
          x.quadraticCurveTo(q + 12, y - 4, q + 20 + r() * 20, y);
          x.stroke();
        }
        if (!room) {
          ink(0.2, 5);
          line([
            [x0, y0 + H * 0.36, x1, y0 + H * 0.33],
            [x0, y0 + H * 0.66, x1, y0 + H * 0.69],
          ]);
        }
      }
      if (room && lit) {
        x.globalAlpha = 0.55;
        x.fillStyle = '#f4ead2';
        x.beginPath();
        x.moveTo(x0, y0);
        for (let q = x0, i = 0; q <= x1 + 30; q += 30, i++) x.lineTo(q, y0 + 10 + Math.sin(i * 1.7) * 4);
        x.lineTo(x1, y0);
        x.fill();
      } else if (room) {
        const g = x.createLinearGradient(0, y0, 0, y0 + 150);
        g.addColorStop(0, '#2a1a12');
        g.addColorStop(1, '#2a1a1200');
        x.globalAlpha = 0.34;
        x.fillStyle = g;
        x.fillRect(x0, y0, W, 150);
      }
      x.restore();
      if (s.rug) {
        const a = X(-this.w * 0.58),
          b = X(this.w * 0.58),
          e = Z(0.55),
          f = Z(2.05);
        s.rug.concat('#f3e3bf').forEach((c, i) => {
          x.globalAlpha = 0.92;
          x.fillStyle = [c, '#f3e3bf', c, c][i];
          const m = i * 13;
          if (i < 3) x.fillRect(a + m, e + m * 0.8, b - a - m * 2, f - e - m * 1.6);
        });
        x.globalAlpha = 0.9;
        const n = Math.round((b - a) / 90),
          cy = (e + f) / 2;
        for (let i = 0; i < n; i++) {
          const cx = a + ((b - a) * (i + 0.5)) / n;
          for (const [q, c] of [
            [30, s.rug[1]],
            [18, '#f3e3bf'],
            [8, s.rug[0]],
          ]) {
            x.fillStyle = c;
            x.beginPath();
            x.moveTo(cx - q, cy);
            x.lineTo(cx, cy - q);
            x.lineTo(cx + q, cy);
            x.lineTo(cx, cy + q);
            x.fill();
          }
        }
        ink(0.6, 2);
        x.strokeRect(a, e, b - a, f - e);
        const L = [];
        for (let q = e + 6; q < f; q += 11) L.push([a - 12, q, a, q], [b, q, b + 12, q]);
        ink(0.55, 2.4);
        line(L);
      }
    }
    if (s.snowf)
      for (let i = 0; i < 60; i++) {
        x.globalAlpha = 0.5;
        x.fillStyle = '#fbfaf4';
        x.beginPath();
        x.ellipse(X((r() * 2 - 1) * w), Z(-2.6 + r() * 6.4), 60 + r() * 130, 14 + r() * 26, 0, 0, 7);
        x.fill();
      }
    if (s.wetf)
      for (let i = 0; i < 9; i++) {
        const a = X((r() * 2 - 1) * w * 0.9),
          b = Z(-0.4 + r() * 3.8),
          q = 40 + r() * 70;
        x.globalAlpha = 0.42;
        x.fillStyle = '#8fb0ba';
        x.beginPath();
        x.ellipse(a, b, q, q * 0.24, 0, 0, 7);
        x.fill();
        x.globalAlpha = 0.6;
        x.strokeStyle = '#eef4f0';
        x.lineWidth = 2;
        x.beginPath();
        x.ellipse(a - q * 0.2, b - 3, q * 0.5, q * 0.09, 0, 3.4, 5.6);
        x.stroke();
      }
    x.restore();
  }
  print(s) {
    // the open pages: old paper with a wash of ground, a ruled frame and corner stars
    const c = document.createElement('canvas'),
      w = (c.width = Math.round(this.W * 2 * 92)),
      h = (c.height = Math.round(D * 92)),
      x = c.getContext('2d'),
      r = rng(hash(this.iso + s.k + s.y));
    x.drawImage(skins.paper, 0, 0, w / 2, h);
    x.save();
    x.translate(w, 0);
    x.scale(-1, 1);
    x.drawImage(skins.paper, 0, 0, w / 2, h);
    x.restore();
    x.save();
    x.globalCompositeOperation = 'multiply';
    const blob = (m, a, col) => {
      x.beginPath();
      for (let i = 0; i <= 90; i++) {
        const t = (i / 90) * Math.PI * 2,
          q = 1 + (Math.sin(t * 5 + m) * 0.02 + Math.sin(t * 11 + m * 2) * 0.012 + (r() - 0.5) * 0.012),
          ex = Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.42,
          ez = Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.42;
        x[i ? 'lineTo' : 'moveTo'](w / 2 + ex * (w / 2 - m) * q, h / 2 + ez * (h / 2 - m) * q);
      }
      x.closePath();
      x.globalAlpha = a;
      x.fillStyle = col;
      x.fill();
    };
    blob(78, 0.62, s.floor);
    blob(120, 0.3, s.floor);
    x.globalAlpha = 0.16;
    x.strokeStyle = '#3a2415';
    x.lineWidth = 2;
    for (let i = 0; i < 240; i++) {
      const a = 110 + r() * (w - 220),
        b = 110 + r() * (h - 220);
      x.beginPath();
      x.moveTo(a, b);
      x.quadraticCurveTo(a + 14, b - 5, a + 24 + r() * 16, b);
      x.stroke();
    }
    x.restore();
    this.pave(x, s, r);
    x.strokeStyle = '#6b4a2a';
    x.globalAlpha = 0.7;
    x.lineWidth = 3;
    for (const o of [0, w / 2]) {
      x.strokeRect(o + 26, 26, w / 2 - 52, h - 52);
      x.lineWidth = 1.5;
      x.strokeRect(o + 36, 36, w / 2 - 72, h - 72);
      x.lineWidth = 3;
    }
    x.globalAlpha = 1;
    const g = x.createLinearGradient(w / 2 - 90, 0, w / 2 + 90, 0);
    g.addColorStop(0, '#3a200000');
    g.addColorStop(0.5, '#3a2000aa');
    g.addColorStop(1, '#3a200000');
    x.fillStyle = g;
    x.fillRect(w / 2 - 90, 0, 180, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  cover() {
    // tooled leather with the country's name in gold
    const c = document.createElement('canvas'),
      w = (c.width = 1000),
      h = (c.height = Math.round((1000 * (D + 0.58)) / this.L)),
      x = c.getContext('2d');
    x.drawImage(skins.leather, 0, 0, w, h);
    const gold = x.createLinearGradient(0, 0, w, h);
    gold.addColorStop(0, '#f0d08a');
    gold.addColorStop(0.5, '#b98542');
    gold.addColorStop(1, '#f3d99a');
    x.strokeStyle = x.fillStyle = gold;
    x.lineWidth = 8;
    x.strokeRect(44, 44, w - 88, h - 88);
    x.lineWidth = 3;
    x.strokeRect(62, 62, w - 124, h - 124);
    for (const [a, b] of [
      [90, 90],
      [w - 90, 90],
      [90, h - 90],
      [w - 90, h - 90],
    ]) {
      x.beginPath();
      for (let i = 0; i <= 16; i++) {
        const t = (i / 16) * 6.2832,
          q = i % 2 ? 12 : 36;
        x[i ? 'lineTo' : 'moveTo'](a + Math.cos(t) * q, b + Math.sin(t) * q);
      }
      x.fill();
    }
    x.textAlign = 'center';
    x.font = '600 58px Vollkorn, Georgia, serif';
    x.fillText('Coffee through time', w / 2, h * 0.22);
    let s = 150;
    const n = this.d.name;
    do {
      x.font = `700 ${s}px Vollkorn, Georgia, serif`;
      s -= 6;
    } while (x.measureText(n).width > w - 210 && s > 40);
    x.fillText(n, w / 2, h * 0.22 + 60 + s * 0.95);
    x.font = '500 54px Vollkorn, Georgia, serif';
    const Y = this.stops;
    x.fillText(`${Y[0]?.s ?? ''} to ${NOW}`, w / 2, h * 0.87);
    const i = new Image(),
      t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    i.onload = () => {
      x.globalAlpha = 0.92;
      x.drawImage(i, w / 2 - 190, h * 0.43, 380, 380);
      t.needsUpdate = true;
    };
    i.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        (typeof compass === 'string' ? compass : '').replace(
          '<svg ',
          '<svg width="400" height="400" xmlns="http://www.w3.org/2000/svg" ',
        ),
      );
    return t;
  }
  size() {
    const a = innerWidth / innerHeight;
    return a > 1.12 ? 7.8 : a > 0.62 ? 6.4 : 4.7;
  }
  resize() {
    // keep the whole book in the part of the screen the panels leave free
    if (!this.box) return;
    if (this.stage && this.size() !== this.w) {
      clearTimeout(this.rt);
      this.rt = setTimeout(() => this.refit(), 220);
    }
    const f = this.free?.() || { x: 0, y: 0, w: innerWidth, h: innerHeight },
      tan = Math.tan((this.camera.fov * Math.PI) / 360),
      need = this.w * 2 + (this.w > 6 ? 1.6 : 0.5),
      dw = need / (((2 * tan * innerWidth) / innerHeight) * (f.w / innerWidth)) + 3.7,
      dh = 10 / (2 * tan * (f.h / innerHeight));
    this.fit = Math.max(dw, dh);
    this.orbit.off = -((f.x + f.w / 2) / innerWidth - 0.5);
    this.orbit.offY = -((f.y + f.h / 2) / innerHeight - 0.5);
    this.orbit.min = this.fit * 0.42;
    this.orbit.max = this.fit * 1.35;
  }
  async refit() {
    // the window changed shape: rebind the book at the new width and set the page up again
    if (app.view !== this || this.size() === this.w) return;
    if (this.busy) {
      this.rt = setTimeout(() => this.refit(), 300);
      return;
    }
    const i = this.i,
      my = this.run;
    this.busy = true;
    this.scene.remove(this.stage.g);
    this.kill(this.stage);
    this.stage = null;
    this.w = this.size();
    this.bind();
    this.face.material.map = this.cover();
    this.swing(0);
    this.resize();
    this.orbit.gd = this.fit;
    const s = this.make(i);
    await Promise.all(s.jobs);
    if (my !== this.run) return this.kill(s);
    const t = (this.map = this.print(s));
    this.half.forEach((h) => {
      h.userData.top.material.map = t;
      h.userData.top.material.needsUpdate = true;
    });
    this.stand(s, i);
    this.busy = false;
    this.next();
  }
  async load(d, sv, lat, from) {
    const [, A, TT] = await Promise.all([
      Signs.load(),
      fetch(`data/ages/${d.iso}.json`)
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({})),
      times(),
    ]);
    const old = TT[d.iso] || [],
      all = old.map((r, q) => ({ ...r, id: q }));
    // dates that the research added stand between the old ones; id keeps the number a page always
    // had
    for (const m of d.more || []) {
      const q = all.findIndex((r) => r.s > m.s);
      all.splice(q < 0 ? all.length : q, 0, { ...m, id: 'n' + m.i[0] });
    }
    this.pages = Object.fromEntries(all.map((r, q) => [q, A.pages?.[r.id]]).filter((x) => x[1]));
    this.ages = A.ages || {};
    this.flags = A.f || [];
    // pages that happened in another country take its look
    this.far = Object.fromEntries(
      await Promise.all(
        Object.entries(A.far || {}).map(async ([k, f]) => [
          k,
          {
            d: { iso: k, name: f.n, region: f.r, sub: f.s, grows: f.g, lang: f.l },
            lang: f.l,
            lat: f.la,
            ages: f.ages,
            flags: f.f,
            sv: await survey(k).catch(() => null),
          },
        ]),
      ),
    );
    // the ground around the very spot
    this.near = Object.fromEntries(
      (
        await Promise.all(
          Object.entries(this.pages).map(async ([i, p]) => {
            if (!p.at) return;
            const k = p.o || d.iso,
              q = await where(k, p.at).catch(() => null),
              sv2 = q && (await nearby(k, q[0], q[1], p.at[0], q[2]).catch(() => null));
            return sv2 && [i, sv2];
          }),
        )
      ).filter(Boolean),
    );
    this.d = d;
    this.iso = d.iso;
    this.sv = sv;
    this.lat = lat;
    const lang = (d.lang || 'en').split('-')[0],
      K = {};
    this.stops = all.map((r) => {
      const L = r.i.map((i) => d.history[i]),
        n = (K[r.k] = (K[r.k] ?? -1) + 1);
      return {
        ...r,
        L,
        n,
        y: r.s,
        at: r.p?.[2],
        from: r.f,
        yt: L[0].y,
        t: fold(L.map((h) => h.n + '. ' + h.d).join(' ')),
        lang,
      };
    });
    if (this.stops.length)
      this.stops.push({ id: old.length, k: 'today', s: NOW, y: NOW, L: [], i: [], n: 0, t: '', yt: String(NOW), lang });
    this.box = true;
    this.w = this.size();
    this.bind();
    this.face.material.map = this.cover();
    this.i = -1;
    this.busy = false;
    this.want = null;
    return this.stops;
  }
  make(i) {
    const s = this.stops[i];
    const a = this.pages[i],
      st = build({
        ...s,
        a,
        ages: this.ages,
        flags: this.flags,
        far: this.far,
        d: this.d,
        sv: this.near[i] || this.sv,
        near: !!this.near[i],
        lat: a?.at && !a.o ? a.at[0] : this.lat,
        w: this.w,
        clip: this.clip,
        from: s.from && this.nameOf(s.from),
      });
    Wild.page(st, i, this.stops.length - 1);
    this.onMade?.(st, i);
    return st;
  }
  kill(s) {
    s.dead = true;
    s.gone = true;
    s.mats.forEach((m) => {
      m.map?.dispose?.();
      m.dispose();
    });
    dispose(s.g);
  }
  async begin(i) {
    // the cover opens and the first page stands up
    const my = (this.run = (this.run || 0) + 1);
    this.busy = true;
    this.resize();
    Object.assign(this.orbit, {
      th: -0.32,
      ph: 0.55,
      dist: this.fit * 1.02,
      gd: this.fit * 1.02,
      o: this.orbit.off,
      oy: this.orbit.offY,
    });
    this.orbit.target.set(2.2, 0, 0);
    const s = this.make(i);
    await Promise.all([Promise.all(s.jobs), new Promise((r) => setTimeout(r, calm ? 100 : 750))]);
    if (my !== this.run) return this.kill(s);
    const t = this.print(s);
    this.half.forEach((h) => {
      h.userData.top.material.map = t;
      h.userData.top.material.needsUpdate = true;
    });
    this.map = t;
    this.mood(s, 0.1);
    sfx.whoosh();
    this.orbit.fly({ th: 0, ph: 1.24, dist: this.fit, target: V(0, 2.75, 0) }, 2.1);
    await tween(1.5, (k) => this.swing(-Math.PI * (1 - k)), ease.io);
    if (my !== this.run) return this.kill(s);
    this.stand(s, i);
    this.busy = false;
    this.next();
  }
  next() {
    if (this.want !== null && this.want !== this.i) {
      const w = this.want;
      this.want = null;
      this.show(w);
    }
  }
  async show(i) {
    // fold the scene away, turn the leaf, raise the next scene
    if (this.busy) {
      this.want = i;
      return;
    }
    if (i === this.i || !this.stops[i]) return;
    const my = this.run,
      dir = i > this.i ? 1 : -1,
      old = this.stage;
    this.busy = true;
    this.onTurn?.(i);
    const s = this.make(i),
      ready = Promise.all(s.jobs);
    if (old) {
      old.shut = true;
      await tween(0.42, (k) => this.fold(old, k), ease.in);
    }
    await Promise.race([ready, new Promise((r) => setTimeout(r, 2500))]);
    if (my !== this.run) {
      this.kill(s);
      return;
    }
    if (old) {
      this.scene.remove(old.g);
      this.kill(old);
      this.stage = null;
    }
    const t = this.print(s),
      [a, b] = this.half.map((h) => h.userData.top.material),
      [f, k2] = this.leaf.children.map((m) => m.material),
      was = this.map;
    f.map = dir > 0 ? was : t;
    k2.map = dir > 0 ? t : was;
    f.needsUpdate = k2.needsUpdate = true;
    this.leaf.visible = true;
    this.bend(dir > 0 ? 0 : 1);
    if (dir > 0) b.map = t;
    else a.map = t;
    sfx.whoosh();
    this.mood(s, 1.1);
    await tween(0.85, (k) => this.bend(dir > 0 ? k : 1 - k), ease.io);
    this.leaf.visible = false;
    a.map = b.map = t;
    f.map = k2.map = null;
    was?.dispose();
    this.map = t;
    if (my !== this.run) {
      this.kill(s);
      return;
    }
    this.stand(s, i);
    this.busy = false;
    this.next();
  }
  stand(s, i) {
    this.stage = s;
    this.i = i;
    amb.set(s.p?.snd, s.p?.q || s.k === 'war' || s.k === 'storm');
    this.onStand?.(s, i);
    this.scene.add(s.g);
    this.fold(s, 1);
    s.pops.sort((a, b) => a.at - b.at);
    const n = s.pops.length;
    s.pops.forEach((p, j) => {
      p.d = calm ? 0 : 0.06 + (j / n) * 1.0;
    });
    s.rise = 0;
    s.up = 1;
  }
  fold(s, k) {
    for (const p of s.pops) {
      if (p.prop) p.prop.scale.setScalar(Math.max(0.001, p.s * (1 - k) * (p.k ?? 1)));
      else if (p.hang) p.h.scale.setScalar(Math.max(0.001, 1 - k));
      else p.h.rotation.x = -(Math.PI / 2 - 0.01) * k;
    }
  }
  mood(s, d) {
    const [, , S, col, H] = SKIES[s.sky],
      a = { ...age(s.y)[2], ...s.tone },
      f = { s: this.sun.intensity, h: this.hemi.intensity, c: this.sun.color.clone() },
      c2 = new THREE.Color(col),
      t0 = Object.fromEntries(Object.entries(TONE).map(([k, v]) => [k, v.value]));
    this.sky = s.sky;
    tween(
      d,
      (k) => {
        this.sun.intensity = lerp(f.s, S, k);
        this.hemi.intensity = lerp(f.h, H, k);
        this.sun.color.lerpColors(f.c, c2, k);
        for (const q in TONE) TONE[q].value = lerp(t0[q], a[q], k);
      },
      ease.lin,
    );
  }
  leave() {
    amb.stop();
    this.run = (this.run || 0) + 1;
    level('sea', 0);
    level('rain', 0);
    if (this.stage) {
      this.scene.remove(this.stage.g);
      this.kill(this.stage);
      this.stage = null;
    }
    this.i = -1;
    this.busy = false;
    this.want = null;
    this.playing = false;
  }
  enter() {
    app.clips = true;
  }
  update(dt, t) {
    const s = this.stage;
    if (s) {
      s.u += dt;
      if (s.rise < 1.9) {
        s.rise += dt * (calm ? 6 : 1);
        if (!s.shut)
          for (const p of s.pops) {
            const k = clamp((s.rise - p.d) / 0.55),
              e = k <= 0 ? 0 : ease.back(k);
            if (p.prop) {
              p.k = 1;
              p.prop.scale.setScalar(Math.max(0.001, p.s * e));
            } else if (p.hang) p.h.scale.setScalar(Math.max(0.001, e));
            else p.h.rotation.x = -(Math.PI / 2 - 0.01) * (1 - e);
          }
      }
      if (!s.shut) amb.tick(dt);
      const tt = calm ? 1.2 : t;
      if (!s.shut || s.u < 0) for (const f of s.ticks) f(tt, calm ? 0 : dt, calm ? 60 : s.u);
      for (const q of s.steams) {
        q.amount = clamp(s.u - 1.4) * (s.shut ? 0 : 1);
        q.tick(calm ? 0 : dt, t);
      }
      const wet = s.sky === 'storm' && s.floor !== '#8d8a7c';
      level(
        'sea',
        s.shut ? 0 : s.floor === '#79a9a6' || s.floor === '#7f9ea3' ? 0.035 + 0.02 * Math.sin(t * 0.8) : 0,
        420,
        0.4,
      );
      level('rain', s.shut || !wet ? 0 : 0.05, 2600, 0.3);
      if (this.playing && !this.busy && s.u > this.stay()) {
        if (this.i < this.stops.length - 1) this.show(this.i + 1);
        else this.onEnd?.();
      }
    }
    const o = this.orbit,
      want = pointer.over && !pointer.down && innerWidth > 860 ? (pointer.x / innerWidth - 0.5) * -0.16 : 0;
    this.par = lerp(this.par, want + (calm ? 0 : Math.sin(t * 0.23) * 0.035), 1 - Math.exp(-dt * 2.5));
    o.th = clamp(o.th, -0.78, 0.78);
    o.th += this.par;
    o.update(dt);
    o.th -= this.par;
    if (this.open > 0.98 && !pointer.down && t - (o.touched || 0) > 5 && Math.abs(o.th) > 0.001)
      o.th *= Math.exp(-dt * 0.5);
  }
  stay() {
    return calm ? 8 : 7.2 + Math.min(4, (this.stops[this.i]?.t.length || 0) * 0.014);
  }
  drag(x, y) {
    this.orbit.drag(x * 0.7, y * 0.6);
  }
  zoom(f) {
    this.orbit.zoom(f);
  }
  pick(e) {
    const s = this.stage;
    if (!s) return;
    const v = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    this.ray.setFromCamera(v, this.camera);
    for (const h of this.ray.intersectObjects(s.hot, false)) {
      const m = h.object.material,
        c = m.map?.image;
      if (!c?.getContext) continue;
      try {
        if (
          c
            .getContext('2d')
            .getImageData(
              clamp(Math.floor(h.uv.x * c.width), 0, c.width - 1),
              clamp(Math.floor((1 - h.uv.y) * c.height), 0, c.height - 1),
              1,
              1,
            ).data[3] > 90
        )
          return h.object.userData.q;
      } catch {
        return;
      }
    }
  }
  hover(e) {
    if (app.t - (this.ht || 0) < 0.09) return;
    this.ht = app.t;
    const q = this.pick(e);
    $('#gl').classList.toggle('hot', !!q);
  }
  click(e) {
    const q = this.pick(e);
    if (!q) return;
    if (q.userData.token) {
      if (!q.userData.got) {
        q.userData.got = 0.001;
        this.onToken?.(this.i);
      }
      return;
    }
    if (q.userData.tag) this.onPiece?.(q.userData.tag);
    const h = q.userData.h,
      z = h.position.y;
    sfx.tap();
    tween(
      0.5,
      (k) => {
        h.position.y = z + Math.sin(k * Math.PI) * 0.32;
        h.scale.y = 1 + Math.sin(k * Math.PI * 2) * 0.1;
      },
      ease.lin,
    ).then(() => {
      h.position.y = z;
      h.scale.y = 1;
    });
  }
}

// ================= the words around the book =================
export const DIG = Array.from({ length: 10 }, (_, i) => `<b>${i}</b>`).join('');
export const roll = (y) => {
  const s = String(y).padStart(4, ' ');
  $$('#drum i').forEach((e, i) => {
    const c = s[i];
    e.classList.toggle('off', c === ' ');
    if (c !== ' ') e.style.setProperty('--n', c);
  });
};
// evenly spaced, but leaning towards the true dates
const pos = (S, i) => {
  const a = S[0].s,
    b = S.at(-1).s,
    n = S.length - 1;
  return n ? (0.55 * i) / n + (0.45 * (S[i].s - a)) / Math.max(1, b - a) : 0;
};
const gem = (g, h = 88) =>
  `<svg viewBox="0 0 ${g[0]} ${g[1]}" height="${h}" width="${((g[0] / g[1]) * h).toFixed(0)}" aria-hidden="true">${g[2]}</svg>`;
const rider = (d, y, land) => {
  const c = colours(d.iso)[0];
  return y >= 1966
    ? '<svg viewBox="-34 -20 68 40" width="52" height="32" aria-hidden="true"><path d="M-24 2C-10 -8 18 -8 28 0C18 8 -10 8 -24 4Z" fill="' +
        c +
        '" stroke="#3a2415" stroke-width="2"/><path d="M-22 0L-30 -13H-22L-12 -3ZM-4 2L-14 16H-4L10 3Z" fill="#f3e3bf" stroke="#3a2415" stroke-width="2"/></svg>'
    : land
      ? gem(y < 1905 ? P.whole.mule(c) : P.whole.lorry(c), 34)
      : gem(P.ship[y < 1520 ? 'dhow' : y < 1850 ? 'galleon' : y < 1920 ? 'steamer' : 'freighter'](c), 36);
};
const outline = {};
async function shape(iso) {
  return (outline[iso] ||= await fetch(`data/relief/${iso}.json`)
    .then((r) => r.json())
    .then((g) => {
      let s = '',
        x0 = 9,
        x1 = -9,
        y0 = 9,
        y1 = -9;
      for (const c of g.c)
        for (const rg of c.rings)
          for (const q of Array.isArray(rg[0]) ? rg : [rg]) {
            for (let i = 0; i < q.length; i += 2) {
              const x = q[i] / 1000 + (c.ox || 0),
                y = -(q[i + 1] / 1000 + (c.oy || 0));
              s += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
              x0 = Math.min(x0, x);
              x1 = Math.max(x1, x);
              y0 = Math.min(y0, y);
              y1 = Math.max(y1, y);
            }
            s += 'Z';
          }
      return { s, box: [x0, y0, x1 - x0, y1 - y0] };
    })
    .catch(() => ({ s: '', box: [-5, -5, 10, 10] })));
}
// a researched position on the country's small map
const pinAt = async (iso, at, name) => {
  const q = await where(iso, at).catch(() => null);
  return q ? [q[0], q[1], name] : null;
};
const spot = async (iso, p) => {
  const o = await shape(iso),
    [x, y, w, h] = o.box,
    m = Math.max(w, h) * 0.12,
    k = Math.max(w, h) / 100;
  return `<svg viewBox="${x - m} ${y - m} ${w + m * 2} ${h + m * 2}" role="img" aria-label="${esc(p[2])} on the map"><path d="${o.s}" fill="#d9c08a" stroke="#3a2415" stroke-width="${k * 1.1}" fill-rule="evenodd"/><g transform="translate(${p[0]} ${-p[1]}) scale(${k})"><circle class="ping" r="9" fill="none" stroke="#a5281f" stroke-width="2"/><path d="M0 0C-9 -12 -10 -17 -10 -21A10 10 0 0110 -21C10 -17 9 -12 0 0Z" fill="#b8352a" stroke="#3a1a10" stroke-width="1.5"/><circle cy="-21" r="3.6" fill="#fbeed0"/></g></svg>`;
};

export async function openTime(H, view, d, sv, at) {
  const S = await view.load(d, sv, H.W.c[d.iso].lat, at);
  if (!S.length) return false;
  const iso = d.iso,
    ico = H.ico,
    N = S.length,
    seen = (k) => (store.seen?.[iso] || []).includes(k),
    land =
      'AF AD AM AT BY BT BO BW BF BI CF TD CZ ET HU KZ XK KG LA LS LI LU MW ML MD MN NP NE MK PY RW SM RS SK SS SZ CH TJ TM UG UZ VA ZM ZW'.includes(
        iso,
      ),
    done = (i) => (S[i].i.length ? S[i].i.every((j) => seen('f:story:' + j)) : !!store.time?.[iso]),
    tokens = () => S.filter((_, i) => seen('g:' + S[i].id)).length;
  const Y = S.map((s) => s.s),
    bands = AGES.map((a, j) => {
      const lo = a[0],
        hi = AGES[j + 1]?.[0] ?? 3000,
        i0 = Y.findIndex((y) => y >= lo && y < hi);
      if (i0 < 0) return '';
      let i1 = i0;
      while (i1 + 1 < N && Y[i1 + 1] < hi) i1++;
      const p0 = i0 ? (pos(S, i0 - 1) + pos(S, i0)) / 2 : -0.02,
        p1 = i1 < N - 1 ? (pos(S, i1) + pos(S, i1 + 1)) / 2 : 1.02;
      return `<i class="ag" style="left:${(p0 * 100).toFixed(2)}%;width:${((p1 - p0) * 100).toFixed(2)}%" data-a="${j}"><span>${a[1]}</span></i>`;
    }).join('');
  H.show(
    'time',
    `${H.bar(H.back(H.short(d.name, 20), `/${iso}/about`))}<section class="thead fade"><div class="tplate wooden"><small>Coffee through time</small><h1 class="${d.name.length > 14 ? 'long' : ''}">${esc(d.name)}</h1></div></section>
  <section class="tcard sheet fade" aria-live="polite"><div class="tdrum"><div id="drum" aria-hidden="true">${[0, 1, 2, 3].map(() => `<i style="--n:0">${DIG}</i>`).join('')}</div><div class="tmeta"><b id="tage"></b><small id="tyt"></small></div></div><div class="tbody" id="tbody"></div></section>
  <nav class="tline wooden fade" aria-label="Timeline"><button class="round" data-do="tprev" aria-label="Earlier">${ico('back')}</button><button class="round tplay" data-do="tplay" aria-label="Play the story" aria-pressed="false"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="pl1" d="M7 4l13 8-13 8z"/><path class="pl2" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button><div class="track">${bands}<i class="rail2"></i><i class="fill2" id="tfill"></i>${S.map((s, i) => `<button class="bead ${done(i) ? 'ok' : ''} ${s.k === 'today' ? 'end' : ''}" style="left:${(pos(S, i) * 100).toFixed(2)}%" data-do="tgo" data-v="${i}" aria-label="${esc(s.k === 'today' ? 'Today' : s.L[0].y + ': ' + s.L[0].n)}"><em>${s.k === 'today' ? 'Now' : s.s}</em></button>`).join('')}<span class="rider" id="rider" aria-hidden="true"></span></div><button class="round" data-do="tnext" aria-label="Later"><span class="flipx">${ico('back')}</span></button></nav>`,
  );
  view.nameOf = H.name;
  view.free = () => {
    const w = innerWidth,
      h = innerHeight,
      bar = $('.bar')?.offsetHeight || 60,
      c = $('.tcard')?.getBoundingClientRect(),
      n = $('.tline')?.getBoundingClientRect();
    if (!c || !n) return { x: 0, y: bar, w, h: h - bar };
    return w > 860 && w > h
      ? { x: 0, y: bar + 6, w: c.left - 6, h: n.top - bar - 10 }
      : { x: 0, y: bar + 44, w, h: c.top - bar - 46 };
  };
  let run = 0;
  const words = async (i) => {
    const my = ++run,
      s = S[i],
      A = age(s.s),
      b = $('#tbody');
    if (!b) return;
    roll(s.s);
    $('#tage').textContent =
      s.k === 'today'
        ? 'Today'
        : {
            Manuscript: 'Age of manuscripts',
            Engraving: 'Age of engravings',
            'Early photograph': 'Age of early photographs',
            Poster: 'Age of posters',
            'Faded print': 'Age of snapshots',
            'Full colour': 'Our own time',
          }[A[1]];
    const L0 = s.L[0],
      y = String(L0?.y ?? '');
    $('#tyt').textContent =
      L0 && !/^\d{4}$/.test(y) ? `Recorded as ${y}` : s.k === 'today' ? '' : `Page ${i + 1} of ${N}`;
    $$('.bead').forEach((e, j) => {
      e.classList.toggle('on', j === i);
      e.classList.toggle('ok', done(j) || j === i);
      j === i ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current');
    });
    $$('.ag').forEach((e) => e.classList.toggle('on', AGES[+e.dataset.a][0] === A[0]));
    $('#tfill').style.width = pos(S, i) * 100 + '%';
    const r = $('#rider');
    r.style.left = pos(S, i) * 100 + '%';
    r.innerHTML = rider(d, s.s, land);
    $('.tprev')?.toggleAttribute('disabled', !i);
    if (s.k === 'today') {
      const rec = H.recipeOf(d),
        fr = [...new Set(S.map((q) => q.from).filter((f) => f && H.W.c[f]))];
      b.innerHTML = `<h2>The cup today</h2><p>${esc(
        (d.culture || '')
          .split(/(?<=\.)\s/)
          .slice(0, 2)
          .join(' '),
      )}</p><div class="trow">${rec ? `<button class="btn go" data-go="/${iso}/brew">${ico('brew')}<span>Brew ${esc(H.short(rec.n, 22))}</span></button>` : `<button class="btn go" data-go="/${iso}/brew">${ico('brew')}<span>Brew a drink</span></button>`}<button class="btn lite" data-go="/${iso}/places">${ico('place')}<span>Places to drink it now</span></button></div>${fr.length ? `<h3>Follow the bean back</h3><div class="trow">${fr.map((f) => `<button class="btn line sm" data-go="/${f}/time">${esc(H.name(f))}</button>`).join('')}</div>` : ''}<p class="tbean">${tokenLine()}</p>`;
      return finish(i);
    }
    const pg = view.pages[i],
      land2 = pg?.o || iso,
      nm = (pg?.nm || '')
        .replace(/\([^)]*\)?/g, '')
        .split(',')
        .map((q) => q.trim())
        .filter((q) => q && !/\d/.test(q)),
      pin = pg?.at
        ? await pinAt(
            land2,
            pg.at,
            (land2 !== iso ? H.name(land2) : '') || s.p?.[2] || (nm.length > 1 ? nm.at(-1) : '') || H.name(land2),
          )
        : null,
      P2 = pin || s.p,
      [map, mean] = await Promise.all([P2 ? spot(pin ? land2 : iso, P2) : '', meanwhile(s)]);
    if (my !== run) return;
    b.innerHTML = `${map ? `<figure class="tmap">${map}<figcaption>${esc(P2[2])}</figcaption></figure>` : ''}${s.L.map((h, j) => `${j ? `<h3>${esc(h.n)}</h3>` : `<h2>${esc(h.n)}</h2>`}<p>${esc(h.d)}</p>${H.src(h.src)}`).join('')}${s.from && H.W.c[s.from] ? `<div class="trow"><button class="btn line sm" data-go="/${s.from}/time">See ${esc(H.name(s.from))} through time</button></div>` : ''}<div id="tlc"></div>${Closer.really(d, pg?.say?.x)}${
      i ===
      Math.max(
        0,
        view.stops.findIndex((q) => q.k === 'arrive'),
      )
        ? Closer.came(d)
        : ''
    }${Closer.photos(d, s.id)
      .map((p) => Closer.print(d, p, 1))
      .join(
        '',
      )}<p class="tbean">${tokenLine()}</p>${mean}<p class="tnote">The scene is an illustration, drawn after these descriptions. The words come from the sources.</p>`;
    closer();
    b.scrollTop = 0;
    b.classList.remove('deal2');
    void b.offsetWidth;
    b.classList.add('deal2');
    for (const j of s.i) H.mark(d, 'f:story:' + j);
    finish(i);
  };
  // look closer: a card for every researched piece of the scene
  let made = null,
    LC = [],
    open = -1,
    saw = new Set();
  const closer = () => {
    const e = $('#tlc');
    if (!e || !made) return;
    const i = made.i;
    LC = Closer.cards(made.s, d);
    open = -1;
    saw = new Set();
    e.innerHTML = Closer.row(LC, seen('c:' + S[i].id));
    Promise.all(made.s.jobs).then(() => made?.i === i && $('#tlc') && Closer.paint(LC, $('#tlc')));
  };
  const look = (v, far) => {
    const c = LC[v],
      e = $('#lcard');
    if (!c || !e) return;
    const same = open === v && !far;
    open = same ? -1 : v;
    $$('.lc button').forEach((q, j) => {
      q.setAttribute('aria-expanded', String(j === open));
      q.classList.toggle('lcs', saw.has(j) || j === v);
    });
    if (same) {
      e.hidden = true;
      return;
    }
    saw.add(v);
    e.innerHTML = Closer.card(d, c);
    e.hidden = false;
    Closer.paint(LC, e);
    e.classList.remove('deal2');
    void e.offsetWidth;
    e.classList.add('deal2');
    if (c.k === 'sound') amb.now();
    else sfx.tap();
    (far ? $('.lch') : e).scrollIntoView({ block: far ? 'start' : 'nearest', behavior: calm ? 'auto' : 'smooth' });
    const i = made.i,
      n = $('#lcn'),
      all = saw.size >= LC.length;
    if (n) n.textContent = all || seen('c:' + S[i].id) ? 'All seen' : `${saw.size} of ${LC.length} seen`;
    if (all && !seen('c:' + S[i].id)) {
      H.mark(d, 'c:' + S[i].id);
      store.xp += 4;
      save();
      H.toast('You looked at every piece of this page. 4 points.', 2.6);
      sfx.good();
    }
  };
  view.onMade = (s, i) => {
    made = { s, i };
    closer();
  };
  view.onPiece = (k) => {
    const v = LC.findIndex((c) => c.k === k);
    if (v >= 0) look(v, 1);
  };
  const meanwhile = async (s) => {
    const A = (await years())
        .filter((r) => r[1] !== iso && H.W.c[r[1]])
        .map((r) => [Math.abs(r[0] - s.s) + (r[1] === s.from ? -1 : 0) + (hash(r[1] + s.s) / 4294967296) * 0.9, r])
        .sort((a, b) => a[0] - b[0]),
      L = [],
      had = new Set();
    for (const [g, r] of A) {
      if (g > 26 || L.length > 2) break;
      if (!had.has(r[1])) {
        had.add(r[1]);
        L.push(r);
      }
    }
    return L.length
      ? `<h3>Meanwhile elsewhere</h3><button class="btn line sm wbtn" data-go="/world/time/${s.s}">${H.ico('time')}<span>See the whole world in ${s.s}</span></button><div class="mean">${L.sort(
          (a, b) => a[0] - b[0],
        )
          .map(
            (r) =>
              `<button data-go="/${r[1]}/time/${r[2]}"><b>${r[0]}</b><span><strong>${esc(H.name(r[1]))}</strong>${esc(r[3])}</span></button>`,
          )
          .join('')}</div>`
      : '';
  };
  const tokenLine = () => {
    const n = tokens(),
      t = N - 1;
    return `<svg viewBox="0 0 64 64" width="22" height="22" aria-hidden="true">${P.token()[2]}</svg><span>${n >= t ? 'You found every coffee token here.' : `A brass coffee token hides on every page. Found ${n} of ${t}.`}</span>`;
  };
  const finish = (i) => {
    if (!store.time) store.time = {};
    if (!store.time[iso] && S.every((q, j) => (q.k === 'today' ? i === j || store.time[iso] : done(j)))) {
      store.time[iso] = 1;
      store.xp += 20;
      save();
      setTimeout(() => {
        if ($('.tcard')) {
          H.toast(`You have read all of ${d.name}'s coffee history. 20 points.`, 4);
          sfx.good();
        }
      }, 1600);
    }
  };
  view.onTurn = (i) => {
    words(i);
    history.replaceState(null, '', `#/${iso}/time/${i}`);
  };
  view.onToken = (i) => {
    H.mark(d, 'g:' + S[i].id);
    store.xp += 3;
    save();
    sfx.good();
    const n = tokens();
    H.toast(
      n >= N - 1 ? 'Every coffee token found. Sharp eyes!' : `Coffee token found. ${n} of ${N - 1}, 5 points.`,
      2.6,
    );
    const b = $('.tbean');
    if (b) b.innerHTML = tokenLine();
  };
  const setPlay = (on) => {
    view.playing = on;
    const b = $('.tplay');
    if (b) {
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', on ? 'Pause' : 'Play the story');
    }
  };
  view.onEnd = () => setPlay(false);
  const move = (v) => {
    setPlay(false);
    const i = clamp((view.want ?? view.i) + v, 0, N - 1);
    view.show(i);
  };
  view.act = {
    tcard: (v) => look(+v),
    thear: () =>
      store.sound ? amb.now() : H.toast('The sound is off. Press the speaker at the top to switch it on.', 3),
    tprev: () => move(-1),
    tnext: () => move(1),
    tgo: (v) => {
      setPlay(false);
      view.show(+v);
    },
    tplay: () => {
      const on = !view.playing;
      setPlay(on);
      if (on && view.i === N - 1) view.show(0);
    },
  };
  const want = /^p/.test(at) ? S.findIndex((s) => String(s.id) === at.slice(1)) : +at,
    i = clamp(Number.isFinite(want) ? want : 0, 0, N - 1);
  // p7 is the page with that number, whatever stands before it now
  view.ready = words(i);
  if (location.hash !== `#/${iso}/time/${i}`) history.replaceState(null, '', `#/${iso}/time/${i}`);
  return () => view.begin(i);
}
addEventListener('keydown', (e) => {
  if (document.body.dataset.screen !== 'time' || /INPUT|TEXTAREA/.test(e.target.tagName) || $('#over')?.firstChild)
    return;
  const a = app.view?.act;
  if (!a) return;
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    a.tnext();
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    a.tprev();
  } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    a.tplay();
  }
});

// a tiny moving stage for the country page, that opens the book
export function mini(d, W) {
  const L = (d.history || []).filter((h) => h.s),
    a = L.length ? Math.min(...L.map((h) => h.s)) : 0;
  if (!L.length) return '';
  const C = colours(d.iso).filter((c) => c !== '#f7efdb'),
    sea =
      !'AF AD AM AT BY BT BO BW BF BI CF TD CZ ET HU KZ XK KG LA LS LI LU MW ML MD MN NP NE MK PY RW SM RS SK SS SZ CH TJ TM UG UZ VA ZM ZW'.includes(
        d.iso,
      ),
    kind = a < 1520 ? 'dhow' : a < 1850 ? 'galleon' : a < 1920 ? 'steamer' : a < 1966 ? 'freighter' : 'box',
    b = biome(d.iso, W?.c?.[d.iso]?.lat ?? 0),
    g = (p, c, s, x) =>
      `<svg class="${c}" viewBox="0 0 ${p[0]} ${p[1]}" style="width:${s}%;${x || ''}" overflow="visible" aria-hidden="true">${p[2]}</svg>`;
  return `<button class="tmini" data-go="/${d.iso}/time" aria-label="Travel through ${esc(d.name)}'s coffee history">${g(P.sunny(), 'm-sun', 15)}${g(P.cloud(), 'm-cl', 17, 'left:58%')}${g(P.cloud(), 'm-cl b', 12, 'left:30%')}${g(P.house(P.STYLE(d, 1880), C[0] || '#a5382b', C[1] || '#567f4d', '', 4), 'm-h', 27, 'right:3%')}${g(P.treeFor(b, 2), 'm-t', 9, 'right:30%')}${sea ? g(P.waves(900, 90, '#77aeb0', 2), 'm-w', 116) + g(P.ship[kind](C[0] || '#a5382b'), 'm-s', 27) + g(P.waves(900, 90, '#4f909c', 1), 'm-w b', 116) : g(P.whole[['dry', 'step'].includes(b) ? 'camel' : 'mule'](C[0] || '#a5382b'), 'm-s c', 20)}<span class="m-l"><b>Time travel</b><small>${a} to ${NOW}, ${L.length} ${L.length === 1 ? 'page' : 'moments'} in a pop-up book</small></span></button>`;
}
