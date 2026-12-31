// A country as a relief model rising out of an old chart on the desk.
import { tinyBush, tinyMaterial, wayOf } from '../farm/plants.js';
import {
  THREE,
  C,
  REGION,
  GLSL,
  Orbit,
  Steam,
  tween,
  ease,
  clamp,
  lerp,
  rng,
  hash,
  studio,
  loadGray,
  dispose,
  settle,
  fold,
  calm,
} from '../engine/core.js';
import { biome, colours, SNOW } from '../art/scenery.js';
import { mat, lathe, MODELS, dividers, scroll, disc, plane, shopGeometry, treeGeometry } from '../art/models.js';
import { skinTexture, compass } from '../engine/skin.js';
import { svgTexture } from '../world/globe.js';

const N = 384,
  SPAN = 7,
  S2 = 2 * SPAN;
const PW = 10.7,
  PH = 8.9,
  ROSE = [7.6, 6.0]; // half the sheet's width and height, and where its compass rose sits
const curl = (x, z) =>
  0.01 +
  Math.pow(Math.max(0, Math.abs(x) / PW + Math.abs(z) / PH - 1.52) / 0.48, 2) * 0.42 +
  Math.sin(x * 0.5 + z * 0.3) * 0.006;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
// the ground colours of each kind of land, from the shore up to the peaks
const RAMP = {
  trop: ['#5d6d4a', '#7f8358', '#a3946a', '#86624a', '#e6dcc6'],
  temp: ['#75845a', '#8a9062', '#a8996c', '#8a6a4e', '#e6dcc6'],
  nor: ['#6c7c60', '#868a68', '#a09674', '#85705c', '#e6dcc6'],
  sav: ['#97945f', '#a99c66', '#a88c5e', '#86624a', '#e6dcc6'],
  med: ['#8e9160', '#a69a68', '#aa8e60', '#80593f', '#e6dcc6'],
  step: ['#b3aa76', '#b19d6b', '#9a7b57', '#6f4f3b', '#e6dcc6'],
  dry: ['#c4b18a', '#b0946a', '#926c50', '#6b4a38', '#e6dcc6'],
};

let pave;
function paving() {
  // cobbles laid in rings
  if (pave) return pave;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#c9b48a';
  x.fillRect(0, 0, 512, 512);
  let k = 1;
  for (let r = 250; r > 6; r -= 17) {
    const n = Math.max(4, Math.round((r * 6.283) / 27));
    for (let i = 0; i < n; i++) {
      k = (k * 16807) % 2147483647;
      const a = ((i + (r % 2) * 0.5) / n) * 6.283;
      x.save();
      x.translate(256 + Math.cos(a) * r, 256 + Math.sin(a) * r);
      x.rotate(a);
      x.fillStyle = ['#efe2c4', '#e6d5b0', '#f3ead2', '#ddcaa2'][k % 4];
      x.beginPath();
      x.roundRect(-7, -12, 14, 24, 4);
      x.fill();
      x.restore();
    }
  }
  pave = new THREE.CanvasTexture(c);
  pave.colorSpace = THREE.SRGBColorSpace;
  pave.anisotropy = 8;
  return pave;
}

const leafy = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }),
  walls = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
// the round square of an opened town
const paved = (R) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.06, R - 0.02, 0.09, 80), [
    new THREE.MeshStandardMaterial({ color: '#8a4a24', roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ map: paving(), roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: '#6b3a1c' }),
  ]);
  o.position.y = 0.005;
  o.receiveShadow = o.castShadow = true;
  return o;
};

export class CupView {
  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
    this.orbit = new Orbit(this.camera, {
      dist: 24,
      th: 0,
      ph: 0.78,
      min: 4.5,
      max: 34,
      phMin: 0.12,
      phMax: 1.32,
      target: v(0, 0.2, 0),
    });
    this.sun = new THREE.DirectionalLight('#fff2e2', 2.7);
    this.sun.position.set(-9, 13, 7);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const c = this.sun.shadow.camera;
    c.left = c.bottom = -12;
    c.right = c.top = 12;
    c.near = 2;
    c.far = 40;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.03;
    this.hemi = new THREE.HemisphereLight('#ffffff', '#cdbfa8', 0.85);
    this.scene.add(this.sun, this.hemi);
    this.uT = { value: 0 };
    this.world = new THREE.Group();
    this.scene.add(this.world);
    this.table();
    this.markers = [];
    this.onPick = this.onHover = this.onTown = () => {};
    this.boxes = () => [];
  }
  table() {
    // the desk, the sheet of old paper and what lies around it: shared by all countries
    const desk = (this.desk = new THREE.Group());
    this.scene.add(desk);
    const wood = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 76),
      new THREE.MeshStandardMaterial({
        map: skinTexture('desk', 3.4, 3.4),
        color: '#a88f7c',
        roughness: 0.72,
        envMapIntensity: 0.35,
      }),
    );
    wood.rotation.x = -Math.PI / 2;
    wood.position.y = -0.06;
    wood.receiveShadow = true;
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 2, 2, THREE.RedFormat);
    blank.needsUpdate = true;
    this.uS = { value: blank };
    const g = new THREE.PlaneGeometry(PW * 2, PH * 2, 90, 76);
    g.rotateX(-Math.PI / 2);
    {
      const q = g.attributes.position;
      for (let i = 0; i < q.count; i++) q.setY(i, curl(q.getX(i), q.getZ(i)));
      g.computeVertexNormals();
    }
    const m = new THREE.MeshStandardMaterial({
      map: skinTexture('paper', 1.5, 1.7),
      color: '#cfcabd',
      roughness: 0.95,
      envMapIntensity: 0.4,
      side: 2,
    });
    m.onBeforeCompile = (q) => {
      q.uniforms.tS = this.uS;
      q.vertexShader = q.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vC;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=position.xz;');
      q.fragmentShader = q.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vC;uniform sampler2D tS;' + GLSL)
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
       vec2 A=abs(vC),E=vec2(${PW.toFixed(2)},${PH.toFixed(2)})-A;float tear=(fbm(vec3(vC*1.7,3.))-.4)*.34+(vn(vec3(vC*9.,1.))-.5)*.05;float ed=min(E.x,E.y)-.07-max(0.,tear);if(ed<0.)discard;
       const vec3 INK=vec3(.045,.018,.007);vec3 k=diffuseColor.rgb;k=mix(k,k*vec3(.74,.58,.40),(1.-smoothstep(0.,.9,ed))*.62);float w=fwidth(vC.x)+fwidth(vC.y);w=max(w*.5,.006);
       // the shore: a wash and waterlines that follow the coast
       float inb=step(max(A.x,A.y),6.98);float d=-(texture2D(tS,clamp(vC*vec2(1.,-1.)/14.+.5,.002,.998)).r*255.-128.)/106.;float fd=smoothstep(7.,6.1,max(A.x,A.y))*inb;d=mix(1.3,d,fd);
       k=mix(k,k*vec3(.70,.70,.62),exp(-max(d,0.)*3.6)*.75);float br=.55+.45*vn(vec3(vC*7.,2.)),wl=0.;
       wl+=(1.-smoothstep(w*.4,w*1.4,abs(d-.13)))*.62;wl+=(1.-smoothstep(w*.4,w*1.4,abs(d-.29)))*.44;wl+=(1.-smoothstep(w*.4,w*1.4,abs(d-.48)))*.31;wl+=(1.-smoothstep(w*.4,w*1.4,abs(d-.71)))*.20;wl+=(1.-smoothstep(w*.4,w*1.4,abs(d-.97)))*.12;k=mix(k,INK,min(1.,wl*1.45)*br*.95*fd);
       // a net of lines, winds from the compass rose, and a ruled frame with its scale
       vec2 gq=abs(fract(vC/2.8+.5)-.5)*2.8,F=vec2(${(PW - 1.0).toFixed(2)},${(PH - 1.0).toFixed(2)});float ins=step(A.x,F.x-.32)*step(A.y,F.y-.32);k=mix(k,INK,(1.-smoothstep(w*.3,w*1.1,min(gq.x,gq.y)))*.30*ins);
       vec2 o=vC-vec2(${ROSE.join(',')});float r=length(o),an=atan(o.y,o.x)/.39269908,ea=(.5-abs(fract(an)-.5))*.39269908*r;k=mix(k,INK,(1.-smoothstep(w*.3,w*1.1,ea))*smoothstep(1.4,1.7,r)*.30*ins);
       vec2 f=F-A;float bx=min(f.x,f.y);float fr=1.-smoothstep(w*.7,w*1.7,abs(bx));fr=max(fr,1.-smoothstep(w*.4,w*1.3,abs(bx-.09)));fr=max(fr,1.-smoothstep(w*.4,w*1.3,abs(bx-.31)));if(bx<0.)fr*=step(-w*2.,bx);float al=f.x<f.y?vC.y:vC.x;float bar=step(.09,bx)*step(bx,.31)*step(.5,fract(al/1.4))*step(.31,max(f.x,f.y));fr=max(fr*step(0.,f.x+w)*step(0.,f.y+w),bar*.86);k=mix(k,INK,fr*.92*(.7+.3*br));
       diffuseColor.rgb=k;`,
        );
    };
    m.customProgramCacheKey = () => 'chart';
    const sheet = new THREE.Mesh(g, m);
    sheet.receiveShadow = true;
    const rose = new THREE.Mesh(
      new THREE.PlaneGeometry(3, 3),
      new THREE.MeshStandardMaterial({
        map: svgTexture(compass, 512, 512),
        transparent: true,
        roughness: 1,
        depthWrite: false,
      }),
    );
    rose.rotation.x = -Math.PI / 2;
    rose.position.set(ROSE[0], 0.03, ROSE[1]);
    // brass weights hold the corners; a cup, a pocket compass, a pair of dividers and a rolled
    // chart keep them company
    const wt = [
      [-PW + 0.8, -PH + 0.75],
      [PW - 0.8, -PH + 0.75],
      [PW - 0.8, PH - 0.75],
      [-PW + 0.8, PH - 0.75],
    ].map(([x, z]) => {
      const o = lathe(
        [
          [0, 0],
          [0.52, 0],
          [0.56, 0.04],
          [0.56, 0.2],
          [0.5, 0.26],
          [0.2, 0.28],
          [0.15, 0.34],
          [0.15, 0.44],
          [0.24, 0.5],
          [0.26, 0.6],
          [0.18, 0.7],
          [0, 0.73],
        ],
        'brass',
        { soft: false, seg: 48 },
      );
      o.position.set(x, curl(x, z) - 0.02, z);
      o.castShadow = true;
      return o;
    });
    const cup = MODELS.demitasse();
    cup.scale.setScalar(2.5);
    cup.position.set(-9.9, 0.02, -2.6);
    cup.rotation.y = 2.3;
    const cof = disc(0.41, 'coffee');
    cof.position.y = 0.56;
    cup.add(cof);
    const box = new THREE.Group(),
      lid = lathe(
        [
          [0, 0],
          [1.2, 0],
          [1.28, 0.06],
          [1.28, 0.3],
          [1.18, 0.36],
          [1.12, 0.3],
          [1.1, 0.22],
          [0, 0.22],
        ],
        'brass',
        { soft: false, seg: 72 },
      ),
      face = new THREE.Mesh(
        new THREE.CircleGeometry(1.1, 48),
        new THREE.MeshStandardMaterial({ color: '#efe2c0', roughness: 0.7 }),
      ),
      card = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), rose.material),
      nd = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.9, 4), mat('red')),
      ns = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.9, 4), mat('steel'));
    face.rotation.x = card.rotation.x = -Math.PI / 2;
    face.position.y = 0.235;
    card.position.y = 0.245;
    nd.rotation.x = -Math.PI / 2;
    nd.position.set(0, 0.3, -0.44);
    ns.rotation.x = Math.PI / 2;
    ns.position.set(0, 0.3, 0.44);
    const needle = (this.needle = new THREE.Group());
    needle.add(nd, ns);
    lid.castShadow = true;
    box.add(lid, face, card, needle);
    box.scale.setScalar(1.15);
    box.position.set(8.5, 0.03, -5.9);
    const div = dividers();
    div.position.set(5.6, -0.02, -PH - 1.55);
    div.rotation.y = 1.36;
    const roll = scroll(5.4);
    roll.position.set(13.1, 0.3, 5.4);
    roll.rotation.y = 1.42;
    desk.add(wood, sheet, rose, ...wt, cup, box, div, roll);
    this.steam = new Steam(8, { r: 0.5, h: 3.4, size: 1.7, op: 0.26, speed: 0.12 });
    this.steam.position.set(-9.9, 1.7, -2.6);
    this.scene.add(this.steam);
  }
  async load(d, lat = 0) {
    this.clear();
    this.d = d;
    this.lat = lat;
    this.age = 0;
    const iso = d.iso,
      [img, geo] = await Promise.all([
        loadGray(`data/relief/${iso}.png`),
        fetch(`data/relief/${iso}.json`).then((r) => r.json()),
      ]);
    this.geo = geo;
    this.scene.environment = studio(REGION[d.region]?.a);
    this.scene.environmentIntensity = 0.62;
    const H = (this.H = new Float32Array(N * N)),
      D = (this.D = new Float32Array(N * N)),
      top = geo.top || 100;
    this.top = top;
    this.high = 0.22 + 1.3 * (1 - Math.exp(-top / 2400));
    const raw = new Float32Array(N * N);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        raw[y * N + x] = img.d[y * img.w + x] / 255;
        D[y * N + x] = (img.d[y * img.w + x + N] - 128) / 106;
      }
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        let s = 0,
          w = 0;
        for (let j = -1; j <= 1; j++)
          for (let i = -1; i <= 1; i++) {
            const a = y + j,
              b = x + i;
            if (a < 0 || b < 0 || a >= N || b >= N) continue;
            const q = (i ? 1 : 2) * (j ? 1 : 2);
            s += raw[a * N + b] * q;
            w += q;
          }
        H[y * N + x] = (s / w) ** 2;
      }
    this.islet(img);
    this.level();
    const isl = (this.island = new THREE.Group());
    this.world.add(isl);
    this.terrain(isl);
    this.walls(isl);
    this.shore(img);
    this.plants(isl);
    this.cluster(isl);
    return this;
  }
  islet(img) {
    // a village far out in the water, because the border map leaves its islet out (Abatao in
    // Kiribati), gets a small one of its own; the outline is only a sign
    for (const [, x0, y0] of this.d.towns || []) {
      if (x0 == null || this.sample(this.D, x0, -y0) > -1.1) continue;
      const R = (a) => 0.3 * (1 + 0.3 * Math.cos(2 * (a - 1.1)) + 0.08 * Math.cos(3 * a)),
        q = [];
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        q.push(Math.round((x0 + Math.cos(a) * R(a)) * 1000), Math.round((y0 + Math.sin(a) * R(a)) * 1000));
      }
      this.geo.c.push({ ox: 0, oy: 0, rings: [[q]] });
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const dx = ((x + 0.5) / N) * S2 - SPAN - x0,
            dy = -(((y + 0.5) / N) * S2 - SPAN) - y0,
            l = Math.hypot(dx, dy);
          if (l > 1.6) continue;
          const s = R(Math.atan2(dy, dx)) - l,
            k = y * N + x;
          if (s > this.D[k]) {
            this.D[k] = s;
            img.d[y * img.w + x + N] = clamp(Math.round(128 + s * 106), 0, 255);
          }
        }
    }
  }
  level() {
    // a country that lies wholly on one low rise, as the Vatican does: measured from the sea it is
    // a flat slab, so the map measures from its lowest corner
    const { H, D } = this,
      n = N * N;
    this.flat = false;
    let lo = 1;
    for (let k = 0; k < n; k++) if (D[k] > 0 && H[k] < lo) lo = H[k];
    if (lo < 0.5) return;
    let W = Float32Array.from(H, (v) => (v > 0.3 ? 1 : 0)),
      A = Float32Array.from(H, (v, k) => v * W[k]);
    const R = 9,
      q = 2 * R + 1; // its few steps of height become a slope
    for (let p = 0; p < 3; p++)
      for (const [du, dv] of [
        [1, N],
        [N, 1],
      ]) {
        const a = new Float32Array(n),
          w = new Float32Array(n);
        for (let v = 0; v < N; v++) {
          let s = 0,
            t = 0;
          for (let u = -R; u < N; u++) {
            const i = v * dv + (u + R) * du,
              o = v * dv + (u - R - 1) * du;
            if (u + R < N) {
              s += A[i];
              t += W[i];
            }
            if (u - R - 1 >= 0) {
              s -= A[o];
              t -= W[o];
            }
            if (u >= 0) {
              a[v * dv + u * du] = s / q;
              w[v * dv + u * du] = t / q;
            }
          }
        }
        A = a;
        W = w;
      }
    let a = 1,
      b = 0;
    for (let k = 0; k < n; k++) {
      H[k] = W[k] > 0.01 ? A[k] / W[k] : lo;
      if (D[k] > 0) {
        a = Math.min(a, H[k]);
        b = Math.max(b, H[k]);
      }
    }
    for (let k = 0; k < n; k++) H[k] = clamp((H[k] - a) / (b - a || 1));
    this.top *= b - a;
    this.flat = true;
  }
  y(e) {
    return 0.3 + Math.pow(e, 0.82) * this.high;
  }
  sample(A, x, z) {
    const i = clamp(((x + SPAN) / S2) * N - 0.5, 0, N - 1.001),
      j = clamp(((z + SPAN) / S2) * N - 0.5, 0, N - 1.001),
      a = Math.floor(i),
      b = Math.floor(j),
      u = i - a,
      w = j - b;
    return lerp(lerp(A[b * N + a], A[b * N + a + 1], u), lerp(A[(b + 1) * N + a], A[(b + 1) * N + a + 1], u), w);
  }
  ground(x, z) {
    return this.y(this.sample(this.H, x, z));
  }
  terrain(isl) {
    const { H, D } = this,
      idx = new Int32Array(N * N).fill(-1),
      p = [],
      e = [],
      s = [],
      f = [];
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const k = y * N + x;
        if (D[k] > -0.09) {
          idx[k] = p.length / 3;
          p.push(((x + 0.5) / N) * S2 - SPAN, this.y(H[k]), ((y + 0.5) / N) * S2 - SPAN);
          e.push(H[k]);
          s.push(D[k]);
        }
      }
    for (let y = 0; y < N - 1; y++)
      for (let x = 0; x < N - 1; x++) {
        const a = idx[y * N + x],
          b = idx[y * N + x + 1],
          c = idx[(y + 1) * N + x],
          d = idx[(y + 1) * N + x + 1];
        if (a < 0 || b < 0 || c < 0 || d < 0) continue;
        f.push(a, c, b, b, c, d);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('aE', new THREE.Float32BufferAttribute(e, 1));
    g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 1));
    g.setIndex(f);
    g.computeVertexNormals();
    const land = biome(this.d.iso, this.lat),
      ramp = RAMP[land].map(
        (c, i) =>
          new THREE.Color(i === 4 && !SNOW.has(this.d.iso) ? (/dry|step/.test(land) ? '#957357' : '#a3825f') : c),
      );
    const low = /dry|step/.test(land) ? 0 : clamp(1 - this.top / 1500, 0, 0.82);
    if (low) [2, 3, 4].forEach((i) => ramp[i].lerp(ramp[i - 1], low));
    // hills are not mountains: low countries stay green to the top
    const nice = this.flat ? 1 : [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find((q) => this.top / q <= 9) || 1000;
    this.u = {
      uR: { value: ramp },
      uTop: { value: this.top },
      uStep: { value: nice },
      uBand: { value: new THREE.Vector4(0, 0, 0, 0) },
      uAt: { value: new THREE.Vector3(0, 0, 0) },
      uT: this.uT,
    };
    const m = new THREE.MeshStandardMaterial({ roughness: 0.92 });
    m.onBeforeCompile = (q) => {
      Object.assign(q.uniforms, this.u);
      q.vertexShader = q.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aE,aS;varying float vE,vS;varying vec3 vQ;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=aE;vS=aS;vQ=position;');
      q.fragmentShader = q.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying float vE,vS;varying vec3 vQ;uniform vec3 uR[5];uniform float uTop,uStep,uT;uniform vec4 uBand;uniform vec3 uAt;' +
            GLSL,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
       if(vS<0.)discard;float n=fbm(vQ*vec3(7.,3.,7.));float e=sqrt(clamp(vE,0.,1.))+(n-.47)*.16;vec3 c=mix(uR[0],uR[1],smoothstep(.05,.3,e));c=mix(c,uR[2],smoothstep(.3,.55,e));c=mix(c,uR[3],smoothstep(.55,.78,e));c=mix(c,uR[4],smoothstep(.86,.99,e));c*=.82+.36*fbm(vQ*22.);
       float mt=vE*uTop,q=mt/uStep,w=max(fwidth(q),.001);float ln=1.-smoothstep(.0,w*1.3,abs(fract(q-.5)-.5));c=mix(c,vec3(.10,.05,.02),.26*ln*smoothstep(.5,.12,w));
       c=mix(c,c*vec3(1.12,1.0,.8),(1.-smoothstep(.0,.16,vS))*.5);c=mix(c,vec3(.07,.03,.012),(1.-smoothstep(.012,.034,vS))*.72);
       if(uBand.z>0.){float in_=smoothstep(uBand.x-60.,uBand.x,mt)*(1.-smoothstep(uBand.y,uBand.y+60.,mt));float near=1.-smoothstep(uAt.z*.7,uAt.z,distance(vQ.xz,uAt.xy));float st=.5+.5*smoothstep(-.2,.2,sin((vQ.x+vQ.z)*34.-uT*2.));c=mix(c,vec3(.46,.10,.045)*(.75+.5*st),in_*near*uBand.z*.78);}
       diffuseColor.rgb=c;`,
        );
    };
    m.customProgramCacheKey = () => 'land';
    const o = (this.land = new THREE.Mesh(g, m));
    o.receiveShadow = o.castShadow = true;
    isl.add(o);
  }
  walls(isl) {
    // the cut edge of the model, layer on layer
    const p = [],
      c = [],
      f = [],
      col = [
        ['#7a5a36', 0],
        ['#cfae78', 0.2],
        ['#b98f58', 0.55],
        ['#6d4526', 1],
      ].map(([h, k]) => [new THREE.Color(h), k]);
    for (const cl of this.geo.c)
      for (const rg of cl.rings)
        for (const ring of rg) {
          const n = ring.length / 2;
          for (let i = 0; i < n; i++) {
            const x = ring[i * 2] / 1000 + cl.ox,
              z = -(ring[i * 2 + 1] / 1000 + cl.oy),
              t = this.ground(x, z),
              b = 0,
              o = p.length / 3;
            col.forEach(([q, k]) => {
              p.push(x, lerp(t, b, k), z);
              c.push(q.r, q.g, q.b);
            });
            if (i < n - 1)
              for (let j = 0; j < 3; j++) f.push(o + j, o + j + 1, o + j + 4, o + j + 4, o + j + 1, o + j + 5);
          }
        }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setIndex(f);
    const q = g.toNonIndexed();
    q.computeVertexNormals();
    const o = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: 2 }));
    o.castShadow = o.receiveShadow = true;
    isl.add(o);
  }
  shore(img) {
    // the distance to the coast, for the lines drawn on the paper
    const s = new Uint8Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) s[(N - 1 - y) * N + x] = img.d[y * img.w + x + N];
    const t = new THREE.DataTexture(s, N, N, THREE.RedFormat);
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.unpackAlignment = 1;
    t.needsUpdate = true;
    this.uS.value.dispose();
    this.uS.value = t;
  }
  plants(isl) {
    const rs = (this.d.regions || []).filter((r) => r.x != null && !r.rough);
    this.regs = rs;
    const L = [],
      r = rng(hash(this.d.iso));
    rs.forEach((g, i) => {
      for (let k = 0; k < 9; k++) {
        const a = r() * 6.28,
          q = Math.sqrt(r()) * 0.34,
          x = g.x + Math.cos(a) * q,
          z = -g.y + Math.sin(a) * q;
        if (this.sample(this.D, x, z) > 0.03) L.push([x, z, 0.13 + r() * 0.08, r() * 6, i]);
      }
    });
    if (!L.length) return;
    const cnt = {};
    rs.forEach((g) => {
      const k = wayOf(this.d.iso, g, this.d.beans || []).sp;
      cnt[k] = (cnt[k] || 0) + 1;
    });
    const sp = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || 'arabica',
      o = (this.shrubs = new THREE.InstancedMesh(tinyBush(sp).clone(), tinyMaterial(), L.length)),
      m = new THREE.Matrix4(),
      q = new THREE.Quaternion();
    L.forEach(([x, z, s, a], i) => {
      q.setFromAxisAngle(v(0, 1, 0), a);
      m.compose(v(x, this.ground(x, z) - 0.01, z), q, v(s, s, s));
      o.setMatrixAt(i, m);
    });
    o.castShadow = true;
    isl.add(o);
  }
  landed(t) {
    // small islands are drawn from few points, so a town by the sea can end up in the water: it
    // steps onto the nearest land
    if (this.sample(this.D, t.x, t.z) > 0.02) return t;
    let b = null,
      l0 = 1.4;
    for (const c of this.geo.c)
      for (const [q] of c.rings)
        for (let i = 0; i + 3 < q.length; i += 2) {
          const x = q[i] / 1000 + c.ox,
            z = -(q[i + 1] / 1000 + c.oy),
            dx = (q[i + 2] - q[i]) / 1000,
            dz = (q[i + 1] - q[i + 3]) / 1000,
            k = clamp(((t.x - x) * dx + (t.z - z) * dz) / (dx * dx + dz * dz || 1)),
            l = Math.hypot(t.x - x - dx * k, t.z - z - dz * k);
          if (l < l0) {
            l0 = l;
            b = [x + dx * k, z + dz * k];
          }
        }
    if (!b) return t;
    const e = 0.06,
      D = (x, z) => this.sample(this.D, x, z),
      gx = D(b[0] + e, b[1]) - D(b[0] - e, b[1]),
      gz = D(b[0], b[1] + e) - D(b[0], b[1] - e),
      n = Math.hypot(gx, gz) || 1;
    t.x = b[0] + (gx / n) * 0.06;
    t.z = b[1] + (gz / n) * 0.06;
    return t;
  }
  cluster(isl) {
    // cafés gathered by town, drawn as stacks of cups
    const T = new Map();
    for (const p of this.d.places || []) {
      if (p.x == null) continue;
      const k = fold(p.city || p.n);
      (T.get(k) || T.set(k, { name: p.city || p.n, list: [] }).get(k)).list.push(p);
    }
    let A = [...T.values()]
      .map((t) => {
        t.x = t.list.reduce((s, p) => s + p.x, 0) / t.list.length;
        t.z = -t.list.reduce((s, p) => s + p.y, 0) / t.list.length;
        return this.landed(t);
      })
      .sort((a, b) => b.list.length - a.list.length);
    const out = [];
    for (const t of A) {
      const n = out.find((o) => Math.hypot(o.x - t.x, o.z - t.z) < 0.2);
      if (n) {
        n.list.push(...t.list);
        n.more = (n.more || 0) + 1;
      } else out.push(t);
    }
    this.towns = out;
    const W = ['#f3e6c8', '#e2c496', '#c6cdb8'],
      K = [
        ['heritage', W[0], '#9a4a30'],
        ['cafe', W[1], '#7d3f28'],
        ['cafe', W[2], '#a35a36'],
      ];
    out.forEach((t) => (t.h = Math.min(7, 1 + Math.round(Math.log2(t.list.length) * 1.1))));
    if (!out.length) return;
    this.stacks = K.map(([k, w, c]) => {
      const o = new THREE.InstancedMesh(
        shopGeometry(k, w, c),
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
        out.reduce((s, t) => s + t.h, 0),
      );
      o.castShadow = true;
      o.frustumCulled = false;
      isl.add(o);
      return o;
    });
    this.spots(K.length);
    this.drawStacks(0);
    tween(1.5, (k) => this.drawStacks(k), ease.lin);
  }
  spots(W) {
    // where the houses of each village stand: on land, and with a gap around every one of them
    const T = this.towns,
      all = T.map((t) => [t.x, t.z]);
    T.forEach((t, j) => {
      t.y = this.ground(t.x, t.z);
      t.at = [[t.x, t.z, 0.175, j % W, Math.sin(j * 5) * 0.22]];
    });
    T.forEach((t, j) => {
      for (let h = 1; h < t.h; h++)
        for (let k = 0; k < 14; k++) {
          const a = j * 1.7 + h * 2.4 + k * 0.9,
            r = 0.215 + 0.022 * h + 0.035 * Math.floor(k / 4),
            x = t.x + Math.cos(a) * r,
            z = t.z + Math.sin(a) * r;
          if (this.sample(this.D, x, z) < 0.035 || all.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.195)) continue;
          all.push([x, z]);
          t.at.push([x, z, 0.138, (h + j) % W, Math.sin((h + j) * 3) * 0.3]);
          break;
        }
    });
  }
  drawStacks(k) {
    if (!this.stacks) return;
    const m = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      n = [0, 0, 0];
    this.towns.forEach((t, j) => {
      const a = clamp(k * 2.2 - (j / this.towns.length) * 1.1);
      t.at.forEach(([x, z, s0, w, turn], h) => {
        const s = s0 * ease.back(clamp(a * 1.6 - h * 0.1));
        q.setFromAxisAngle(v(0, 1, 0), turn);
        m.compose(v(x, this.ground(x, z) - 0.01, z), q, v(s, s, s));
        this.stacks[w].setMatrixAt(n[w]++, m);
      });
    });
    this.stacks.forEach((o, i) => {
      o.count = n[i];
      o.instanceMatrix.needsUpdate = true;
    });
  }

  rehearse() {
    // the graphics chip learns the square and the houses of an opened town while the player still
    // looks at the map. Otherwise the paving would come up a moment after its houses, at the first
    // town of a visit
    this.known = true;
    const g = new THREE.Group(),
      put = (geo, m) => {
        const o = new THREE.Mesh(geo, m);
        o.castShadow = true;
        g.add(o);
        return o;
      };
    g.add(paved(0.7));
    put(treeGeometry('temp'), leafy());
    put(shopGeometry(this.towns[0].list[0].t, '#fbf1dc', '#a92c26'), walls());
    put(new THREE.TorusGeometry(0.2, 0.01, 6, 12), mat('brass')).castShadow = false;
    put(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), mat('copper')).castShadow = false;
    g.scale.setScalar(0.004);
    g.position.set(0, -0.12, 0);
    this.world.add(g);
    // a crumb under the land, gone as soon as it has been drawn
    settle().then(() => {
      if (g.parent) dispose(g);
    });
  }
  // ---- a round square rises out of a town, with a house for each of its cafés and room to walk between them
  openTown(t) {
    this.closeTown();
    this.town = t;
    const g = (this.tray = new THREE.Group()),
      L = t.list.slice(0, 48),
      n = L.length,
      R = (this.R = clamp(0.46 + Math.sqrt(n) * 0.215, 0.7, 1.92)),
      Rc = n > 1 ? R - 0.24 : 0,
      gap = Math.min(0.62, Rc / Math.max(0.4, 0.62 * Math.sqrt(n) - 0.12)),
      s = n > 1 ? gap * 0.56 : 0.34;
    const cx = L.reduce((a, p) => a + p.x, 0) / n,
      cy = L.reduce((a, p) => a + p.y, 0) / n;
    let ext = 1e-6;
    for (const p of L) ext = Math.max(ext, Math.hypot(p.x - cx, p.y - cy));
    const k = ext > 0.004 ? 0.35 : 0; // roughly where they lie in the real town, but no closer than one gap
    const P = L.map((p, i) => {
      const a = i * 2.39996 + 0.6,
        q = Math.sqrt((i + (n > 1 ? 0.5 : 0)) / n) * Rc;
      return {
        p,
        x: lerp(Math.cos(a) * q, ((p.x - cx) / ext) * Rc, k),
        z: lerp(Math.sin(a) * q, ((cy - p.y) / ext) * Rc, k),
      };
    });
    for (let it = 0; it < 260; it++) {
      let calm = true;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < i; j++) {
          const a = P[i],
            b = P[j];
          let dx = a.x - b.x,
            dz = a.z - b.z,
            d = Math.hypot(dx, dz) || 0.001;
          if (d < gap) {
            const q = ((gap - d) / d) * 0.55;
            dx *= q;
            dz *= q;
            a.x += dx;
            a.z += dz;
            b.x -= dx;
            b.z -= dz;
            if (gap - d > 0.01) calm = false;
          }
        }
      for (const a of P) {
        const d = Math.hypot(a.x, a.z);
        if (d > Rc) {
          a.x *= Rc / d;
          a.z *= Rc / d;
        }
      }
      if (calm) break;
    }
    g.add(paved(R));
    {
      const tg = treeGeometry('temp'),
        tm = leafy(),
        c = Math.round(7 + R * 7);
      for (let i = 0; i < c; i++) {
        const o = new THREE.Mesh(tg, tm),
          q = (i / c) * 6.283 + 0.2;
        o.position.set(Math.cos(q) * (R - 0.01), 0.05, Math.sin(q) * (R - 0.01));
        o.scale.setScalar(0.12 + (i % 3) * 0.02);
        o.castShadow = true;
        g.add(o);
      }
    }
    const cc = colours(this.d.iso).filter((c) => c !== '#f7efdb');
    this.cups = P.map(({ p, x, z }) => {
      const hs = hash(p.id),
        m = new THREE.Mesh(
          shopGeometry(
            p.t,
            ['#fbf1dc', '#f6d9b0', '#f2c5ae', '#cfe3dc', '#f4e6a8'][hs % 5],
            cc[hs % cc.length] || '#a92c26',
          ),
          walls(),
        );
      m.scale.setScalar(s);
      m.position.set(x, 0.05, z);
      m.rotation.y = ((hs % 100) / 100 - 0.5) * 0.28;
      m.castShadow = true;
      m.userData = { p, s };
      g.add(m);
      return m;
    });
    const ring = (this.ring = new THREE.Mesh(new THREE.TorusGeometry(s * 0.86, s * 0.045, 10, 56), mat('brass')));
    ring.rotation.x = -Math.PI / 2;
    ring.visible = false;
    g.add(ring); // a brass ring lies around the house that is open in the cards
    const y0 = t.y,
      y1 = t.y + 0.95;
    this.stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), mat('copper'));
    this.world.add(this.stem);
    this.world.add(g);
    g.position.set(t.x, y0, t.z);
    g.scale.setScalar(0.01);
    tween(
      0.9,
      (k) => {
        g.position.y = lerp(y0, y1, k);
        g.scale.setScalar(Math.max(0.01, k));
        this.stem.position.set(t.x, (y0 + g.position.y) / 2, t.z);
        this.stem.scale.y = Math.max(0.001, g.position.y - y0);
      },
      ease.out,
    );
    this.home ??= this.pose();
    this.onTown(t);
    return this.orbit.fly(this.square(), 1.1);
  }
  square() {
    // the opened town, as large as the free part of the screen allows
    const t = this.town,
      R = this.R + 0.1,
      y = t.y + 1,
      n = this.cups.length,
      f = innerHeight / 2 / Math.tan((this.camera.fov * Math.PI) / 360),
      A = [];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * 6.283;
      A.push([t.x + Math.cos(a) * R, y + (Math.sin(a) < -0.3 ? 0.16 : 0), t.z + Math.sin(a) * R]);
    }
    return this.fit([], A, this.boxes(), {
      ph: 0.64,
      y,
      at: [t.x, t.z],
      reach: 2.4,
      step: 0.3,
      lo: Math.max(4.6, (2 * R * f) / (330 + 105 * Math.sqrt(n))),
      hi: 40,
      keep: 60,
    });
  }
  pose() {
    return { target: this.orbit.target.clone(), dist: this.orbit.gd, ph: this.orbit.ph };
  }
  closeTown(back) {
    if (this.tray) {
      const g = this.tray,
        s = this.stem;
      tween(0.3, (k) => g.scale.setScalar(Math.max(0.01, 1 - k))).then(() => {
        dispose(g);
        s.removeFromParent();
      });
    }
    if (this.town) {
      this.town = null;
      this.onTown(null);
    }
    this.tray = this.cups = this.ring = this.hotCup = null;
    if (back && this.home) {
      this.orbit.fly((this.rest = this.home), 0.9);
      this.home = null;
    }
  }
  focusPlace(id) {
    const t = this.towns?.find((t) => t.list.some((p) => p.id === id));
    if (!t) return;
    const go = () => {
      this.hotCup = this.cups?.find((c) => c.userData.p.id === id);
    };
    if (this.town !== t) this.openTown(t);
    go();
  }
  focusRegion(r) {
    // paint the altitudes where this region's coffee grows, on the real terrain
    if (!r || r.x == null) {
      if (this.u) this.fade(0);
      return;
    }
    const lo = r.lo ?? 0,
      hi = r.hi ?? r.lo ?? this.top;
    this.u.uBand.value.set(lo, Math.max(hi, lo + 40), this.u.uBand.value.z, 0);
    this.u.uAt.value.set(r.x, -r.y, 1.7);
    this.fade(1);
    this.closeTown();
    this.home ??= this.pose();
    this.orbit.fly(
      { target: v(r.x, this.ground(r.x, -r.y), -r.y), dist: clamp((this.rest?.dist || 15) * 0.62, 9.5, 22), ph: 0.72 },
      1.1,
    );
  }
  coast() {
    // points along the coasts and all over the land, to judge how much of the country can be seen
    if (this.pts) return this.pts;
    const I = [],
      O = [];
    for (let y = 5; y < N; y += 9)
      for (let x = 5; x < N; x += 9)
        if (this.D[y * N + x] > 0.02) I.push([((x + 0.5) / N) * S2 - SPAN, ((y + 0.5) / N) * S2 - SPAN]);
    for (const c of this.geo.c)
      for (const rg of c.rings)
        for (const q of rg)
          for (let i = 0; i + 1 < q.length; i += 2) O.push([q[i] / 1000 + c.ox, -(q[i + 1] / 1000 + c.oy)]);
    const some = (L, n) => {
      const k = Math.max(1, L.length / n);
      return Array.from({ length: Math.min(n, L.length) }, (_, i) => L[Math.floor(i * k)]);
    };
    return (this.pts = [...some(I, 45), ...some(O, 60)].map(([x, z]) => [x, this.ground(x, z), z]));
  }
  // * The usual pose, as close as it can be: no town behind a panel, and hardly any land
  clearView() {
    const P = (this.towns?.length ? this.towns : (this.regs || []).map((g) => ({ x: g.x, z: -g.y }))).map((t) => [
      t.x,
      this.ground(t.x, t.z) + 0.1,
      t.z,
    ]);
    return this.fit(P, this.coast(), this.boxes(), {
      ph: 0.7,
      y: 0.2,
      at: [0, 0],
      reach: 5.6,
      step: 0.7,
      lo: 11,
      hi: 74,
      keep: 15,
    });
  }
  fit(P, A, boxes, { ph, y, at, reach, step, lo, hi, keep }) {
    const w = innerWidth,
      h = innerHeight,
      f = h / 2 / Math.tan((this.camera.fov * Math.PI) / 360),
      s = Math.sin(ph),
      c = Math.cos(ph),
      ox = this.orbit.off * w,
      oy = (this.orbit.offY || 0) * h,
      B = [...boxes, [-1e5, -1e5, 5, 1e5], [w - 5, -1e5, 1e5, 1e5], [-1e5, h - 5, 1e5, 1e5], [-1e5, -1e5, 1e5, 5]],
      u = keep / A.length,
      mx = w <= 560 ? 13 : 30,
      my = w <= 560 ? 10 : 30; // room for a village and its name
    const cost = (tx, tz, D, cap) => {
      let q = 3.2 * Math.log(D) + ((tx - at[0]) ** 2 + (tz - at[1]) ** 2) * 0.01;
      for (let i = 0; i < P.length + A.length; i++) {
        if (q > cap) return q;
        const p = i < P.length,
          a = p ? P[i] : A[i - P.length],
          Y = a[1] - y - D * c,
          Z = a[2] - tz - D * s,
          fw = -(Y * c + Z * s),
          sx = w / 2 + ((a[0] - tx) / fw) * f - ox,
          sy = h / 2 - ((Y * s - Z * c) / fw) * f - oy,
          m = p ? mx : 0;
        for (const b of B)
          if (sx > b[0] - m && sx < b[2] + m && sy > b[1] - (p ? 8 : 0) && sy < b[3] + (p ? my : 0)) {
            q += p ? 1.7 : u;
            break;
          }
      }
      return q;
    };
    let best = [1e9];
    const go = (x, z, D) => {
        const q = cost(x, z, D, best[0]);
        if (q < best[0]) best = [q, x, z, D];
      },
      G = [];
    for (let a = 0; a <= reach; a += step) G.push(a, ...(a ? [-a] : [])); // from the middle outwards, so that a good pose is found early
    for (let D = lo; D <= hi; D *= 1.1) for (const x of G) for (const z of G) go(at[0] + x, at[1] + z, D);
    for (const [k, r] of [
      [1.05, step / 2],
      [1.025, step / 4],
      [1.012, step / 8],
    ]) {
      const [, x, z, D] = best;
      for (const d of [D / k, D, D * k])
        if (d >= lo) for (const i of [-r, 0, r]) for (const j of [-r, 0, r]) go(x + i, z + j, d);
    }
    this.orbit.max = Math.max(34, best[3] * 1.3);
    return (this.rest = { dist: best[3], target: v(best[1], y, best[2]), ph });
  }
  fade(to) {
    if (!this.u) return;
    const b = this.u.uBand.value,
      a = b.z;
    tween(0.6, (k) => {
      b.z = lerp(a, to, k);
    });
  }
  goHome() {
    this.fade(0);
    this.closeTown(true);
    if (this.home) {
      this.orbit.fly((this.rest = this.home), 0.9);
      this.home = null;
    }
  }
  route(list) {
    // a trip drawn as hops of a travelling bean
    if (this.trip) {
      dispose(this.trip);
      this.trip = null;
    }
    const P = list.filter((p) => p.x != null);
    if (P.length < 2) return;
    const g = (this.trip = new THREE.Group()),
      cs = [];
    for (let i = 1; i < P.length; i++) {
      const a = v(P[i - 1].x, 0, -P[i - 1].y),
        b = v(P[i].x, 0, -P[i].y);
      a.y = this.ground(a.x, a.z) + 0.15;
      b.y = this.ground(b.x, b.z) + 0.15;
      const d = a.distanceTo(b);
      if (d < 0.03) continue;
      const m = a.clone().lerp(b, 0.5);
      m.y = Math.max(a.y, b.y) + 0.25 + d * 0.28;
      const c = new THREE.QuadraticBezierCurve3(a, m, b);
      cs.push(c);
      const o = new THREE.Mesh(
        new THREE.TubeGeometry(c, 40, 0.024, 8),
        new THREE.MeshStandardMaterial({
          color: C.cherry,
          roughness: 0.4,
          emissive: C.cherry,
          emissiveIntensity: 0.25,
        }),
      );
      o.castShadow = true;
      g.add(o);
    }
    if (!cs.length) return;
    const b = plane();
    b.scale.setScalar(0.2);
    b.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });
    g.add(b);
    g.userData = { cs, b };
    this.world.add(g);
  }
  clear() {
    for (const c of [...this.world.children]) dispose(c);
    if (this.town) this.onTown(null);
    this.tray =
      this.cups =
      this.town =
      this.trip =
      this.home =
      this.stacks =
      this.shrubs =
      this.hotCup =
      this.ring =
      this.pts =
        null;
    this.towns = [];
    this.regs = [];
    this.u = null;
  }

  // ---- input
  screen(x, y, z) {
    const p = v(x, y, z).project(this.camera);
    return [((p.x + 1) / 2) * innerWidth, ((1 - p.y) / 2) * innerHeight, p.z];
  }
  // just above a house on the square
  spot(c) {
    return this.screen(
      this.tray.position.x + c.position.x,
      this.tray.position.y + 0.05 + c.scale.x * 1.12,
      this.tray.position.z + c.position.z,
    );
  }
  pick(x, y) {
    if (this.cups) {
      const r = new THREE.Raycaster();
      r.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), this.camera);
      const h = r.intersectObjects(this.cups, false)[0];
      if (h) return { place: h.object };
      let near = null,
        d0 = 24;
      for (const c of this.cups) {
        const [a, b] = this.screen(
            this.town.x + c.position.x,
            this.town.y + 1.05 + c.scale.x * 0.3,
            this.town.z + c.position.z,
          ),
          d = Math.hypot(a - x, b - y);
        if (d < d0) {
          d0 = d;
          near = c;
        }
      }
      if (near) return { place: near };
      if (r.intersectObject(this.tray, true)[0]) return null;
    }
    let best = null,
      bd = 26;
    for (const t of this.towns || []) {
      if (t === this.town) continue;
      for (const q of t.at || []) {
        const [a, b] = this.screen(q[0], this.ground(q[0], q[1]) + 0.07, q[1]),
          d = Math.hypot(a - x, b - y);
        if (d < bd) {
          bd = d;
          best = { town: t };
        }
      }
    }
    if (best) return best;
    bd = 30;
    for (const g of this.regs || []) {
      const [a, b] = this.screen(g.x, this.ground(g.x, -g.y) + 0.1, -g.y),
        d = Math.hypot(a - x, b - y);
      if (d < bd) {
        bd = d;
        best = { region: g };
      }
    }
    return best;
  }
  drag(dx, dy) {
    this.orbit.drag(dx, dy);
  }
  zoom(f, x, y) {
    // closer to the place under the pointer; on the way out the map slides back to where it rests
    const o = this.orbit,
      a = o.gd;
    o.zoom(f);
    if (x == null || !o.enabled || o.gd === a) return;
    const g = (o.gt ||= o.target.clone()),
      H = this.rest;
    if (o.gd < a) {
      const p = this.under(x, y);
      if (p) {
        const k = 1 - o.gd / a;
        g.x = clamp(g.x + (p.x - g.x) * k, -7.5, 7.5);
        g.z = clamp(g.z + (p.z - g.z) * k, -7.5, 7.5);
      }
    } else if (H) {
      const k = H.dist > a ? clamp((o.gd - a) / (H.dist - a)) : 1;
      g.x = lerp(g.x, H.target.x, k);
      g.z = lerp(g.z, H.target.z, k);
    }
  }
  under(x, y) {
    const r = new THREE.Raycaster();
    r.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), this.camera);
    const { origin: o, direction: d } = r.ray,
      t = (this.orbit.target.y - o.y) / d.y;
    return t > 0 ? o.clone().addScaledVector(d, t) : null;
  }
  pan(dx, dy) {
    // two fingers push the map along
    const o = this.orbit;
    if (!o.enabled) return;
    const g = (o.gt ||= o.target.clone()),
      s = (o.dist * 2 * Math.tan((this.camera.fov * Math.PI) / 360)) / innerHeight,
      a = dx * s,
      b = (dy * s) / Math.max(0.35, Math.cos(o.ph)),
      S = Math.sin(o.th),
      K = Math.cos(o.th);
    g.x = clamp(g.x - K * a - S * b, -7.5, 7.5);
    g.z = clamp(g.z + S * a - K * b, -7.5, 7.5);
  }
  hover(e) {
    const h = this.pick(e.clientX, e.clientY);
    this.hotOver = h?.place || null;
    this.onHover(h, e);
  }
  out() {
    this.hotOver = null;
    this.onHover(null);
  }
  click(e) {
    this.onPick(this.pick(e.clientX, e.clientY));
  }
  update(dt, t) {
    this.uT.value = t;
    if (!this.known && this.towns?.length && (this.age += dt) > 2) this.rehearse();
    this.orbit.update(dt);
    this.steam.tick(dt, t);
    if (this.needle && !calm) this.needle.rotation.y = 0.5 + Math.sin(t * 0.8) * 0.05 + Math.sin(t * 2.3) * 0.02;
    for (const c of this.cups || []) {
      const s = c.userData.s * (c === this.hotCup ? 1.24 : c === this.hotOver ? 1.12 : 1);
      if (Math.abs(c.scale.x - s) > 1e-5) c.scale.setScalar(lerp(c.scale.x, s, 1 - Math.exp(-dt * 12)));
    }
    if (this.ring) {
      const c = this.hotCup;
      this.ring.visible = !!c;
      if (c) this.ring.position.set(c.position.x, 0.062, c.position.z);
    }
    if (this.trip) {
      const { cs, b } = this.trip.userData,
        k = (t * 0.35) % cs.length,
        c = cs[Math.floor(k)],
        q = ease.io(k % 1);
      c.getPoint(q, b.position);
      b.lookAt(this.world.localToWorld(c.getPoint(Math.min(1, q + 0.02)).add(c.getTangent(q).multiplyScalar(0.05))));
    }
    if (this.shrubs) this.shrubs.rotation.y = 0;
  }
}
