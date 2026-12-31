// Coffee plants, shade trees and soil. Shapes, proportions and colours follow photographs and
// published plant measurements.
import { THREE, clamp, lerp, rng, smooth } from '../engine/core.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  col = (h) => new THREE.Color(h),
  UP = V(0, 1, 0),
  TAU = 6.28318;
const memo = {},
  once = (k, f) => (memo[k] ??= f());

// ---- pictures painted in code ------------------------------------------------------------
const cv = (w, h = w) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const texture = (c, srgb, rep) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
};
function normals(h, w, H, k, wrap) {
  // a height field turned into a normal map
  const c = cv(w, H),
    x = c.getContext('2d'),
    im = x.createImageData(w, H),
    g = (i, j) => (wrap ? h[((j + H) % H) * w + ((i + w) % w)] : h[clamp(j, 0, H - 1) * w + clamp(i, 0, w - 1)]);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < w; i++) {
      const dx = (g(i - 1, j) - g(i + 1, j)) * k,
        dy = (g(i, j + 1) - g(i, j - 1)) * k,
        l = Math.hypot(dx, dy, 1),
        o = (j * w + i) * 4;
      im.data[o] = ((dx / l) * 0.5 + 0.5) * 255;
      im.data[o + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      im.data[o + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      im.data[o + 3] = 255;
    }
  x.putImageData(im, 0, 0);
  return c;
}
const h2 = (x, y, s) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const mod = (a, n) => ((a % n) + n) % n;
function noise(x, y, per, s) {
  const i = Math.floor(x),
    j = Math.floor(y),
    f = x - i,
    g = y - j,
    u = f * f * (3 - 2 * f),
    v = g * g * (3 - 2 * g),
    q = (a, b) => h2(mod(a, per), mod(b, per), s);
  return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), v);
}
const fbm = (x, y, per, s, n = 4) => {
  let a = 0.5,
    t = 0;
  for (let i = 0; i < n; i++) {
    t += a * noise(x, y, per, s + i * 7);
    x *= 2;
    y *= 2;
    per *= 2;
    a *= 0.5;
  }
  return t / (1 - a * 2);
};
function cells(x, y, per, s) {
  const i = Math.floor(x),
    j = Math.floor(y);
  let a = 9,
    b = 9,
    id = 0;
  for (let p = -1; p < 2; p++)
    for (let q = -1; q < 2; q++) {
      const m = mod(i + p, per),
        n = mod(j + q, per),
        d = Math.hypot(i + p + h2(m, n, s) - x, j + q + h2(m, n, s + 5) - y);
      if (d < a) {
        b = a;
        a = d;
        id = h2(m, n, s + 9);
      } else if (d < b) b = d;
    }
  return [a, b, id];
}

// ---- the coffee leaf: paired side veins, a pale midrib and the quilted surface seen in close-up photographs
function leafPaint(sp) {
  return once('leaf' + sp, () => {
    const w = 256,
      H = 512,
      n = sp === 'arabica' ? 10 : sp === 'robusta' ? 12 : 8,
      deep = sp === 'arabica' ? 0.75 : sp === 'robusta' ? 1.25 : 0.9,
      h = new Float32Array(w * H),
      c = cv(w, H),
      x = c.getContext('2d'),
      im = x.createImageData(w, H);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < w; i++) {
        const v = 1 - j / (H - 1),
          o = j * w + i,
          s = Math.abs(i / (w - 1) - 0.5) * 2,
          side = i < w / 2 ? 0 : 0.5;
        if (v < 0.035) {
          h[o] = 0.5;
          im.data.set([255, 255, 255, 255], o * 4);
          continue;
        }
        const q = (v - 0.02 - 0.15 * s - 0.07 * s * s) * n + side * 0.35,
          f = q - Math.floor(q),
          dv = Math.min(f, 1 - f),
          pil = Math.sin(Math.PI * f) ** 0.55,
          rib = Math.exp(-((s / (0.034 * (1.15 - v * 0.7))) ** 2)),
          vein = Math.exp(-((dv / 0.045) ** 2)) * (1 - smooth(0.72, 1, s)) * smooth(0.02, 0.08, s),
          fine = noise(i * 0.16, j * 0.16, 4096, 3) * 0.5 + noise(i * 0.4, j * 0.4, 4096, 8) * 0.5;
        h[o] = pil * deep * smooth(0.02, 0.16, s) * 0.55 + rib * 0.55 + fine * 0.05;
        const L = 0.7 + pil * 0.16 + (fine - 0.5) * 0.09 + vein * 0.2 + rib * 0.42,
          y = vein * 0.1 + rib * 0.22;
        im.data.set([clamp(L + y * 0.55) * 255, clamp(L + y * 0.25) * 255, clamp(L - y * 0.45) * 255, 255], o * 4);
      }
    x.putImageData(im, 0, 0);
    return { map: texture(c, 1), nor: texture(normals(h, w, H, 5.5, 0)) };
  });
}
// one blade, 1 unit long, growing along +y with its face towards +z
function blade(W, cols, rows, o = {}) {
  return once(['b', W, cols, rows, o.fold, o.bend, o.wave, o.tip].join(), () => {
    const p = [],
      u = [],
      f = [],
      fold = o.fold ?? 0.32,
      bend = o.bend ?? 0.2,
      wave = o.wave ?? 0.016,
      tip = o.tip ?? 0.6;
    for (let j = 0; j <= rows; j++) {
      const v = j / rows,
        k = Math.sin(Math.PI * Math.min(1, v ** 0.88)) ** 0.82,
        w = W * Math.max(0.012, k * (1 - tip * smooth(0.7, 0.98, v)) + (v > 0.8 ? 0.05 * (1 - v) : 0));
      for (let i = 0; i <= cols; i++) {
        const a = (i / cols) * 2 - 1,
          x = a * w;
        p.push(
          x,
          v,
          Math.abs(x) * fold -
            bend * v * v +
            Math.sin(v * 27 + (a > 0 ? 0.8 : 0)) * wave * a * a -
            bend * 0.4 * Math.max(0, v - 0.7),
        );
        u.push(0.5 + (x / W) * 0.48, 0.045 + v * 0.95);
      }
    }
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i,
          b = a + cols + 1;
        f.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    g.setIndex(f);
    g.computeVertexNormals();
    return g;
  });
}
const time = { value: 0 };
export { time as wind };
export const breeze = (t) => {
  time.value = t;
};
// what the season does to the land: how dry the grass is, how wet the ground is, and the colour of
// the earth of one region
export const season = { dry: { value: 0 }, wet: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) } };
// light passes through leaves; bent = soft canopy normals that must not flip on back faces
function leafy(m, { bent, sway, spray, grass } = {}) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = time;
    if (spray || grass) {
      s.uniforms.uDry = season.dry;
      s.fragmentShader = 'uniform float uDry;\n' + s.fragmentShader;
    }
    if (sway)
      s.vertexShader =
        'uniform float uT;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float ph=instanceMatrix[3].x*7.+instanceMatrix[3].y*5.; transformed.z+=(sin(uT*1.7+ph)+.5*sin(uT*3.9+ph*2.))*.035*uv.y*uv.y;\n#endif',
        );
    if (bent)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''),
      );
    else
      s.fragmentShader = s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n if(!gl_FrontFacing) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.42,.20),.35);',
      );
    if (spray === 2) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb*=.43;');
    else if (spray)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <map_fragment>',
        'vec4 sp=texture2D(map,vMapUv); vec2 e1=dFdx(vMapUv*1024.),e2=dFdy(vMapUv*1024.); float mp=max(0.,.5*log2(max(dot(e1,e1),dot(e2,e2)))); diffuseColor.rgb*=pow(sp.rgb/max(sp.a,.02),vec3(1.7)); diffuseColor.a*=sp.a*(1.+mp*.30);',
      );
    if (spray || grass)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>\n float lD=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb,${grass ? 'vec3(.80,.62,.31)*(.42+lD*2.6),uDry*.88' : 'vec3(1.38,1.10,.48)*lD,uDry*.38'});`,
      );
    s.fragmentShader = s.fragmentShader.replace(
      '#include <lights_fragment_end>',
      '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\n reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.1,1.15,.4)*directionalLights[0].color*saturate(dot(-normal,directionalLights[0].direction))*.13;\n#endif',
    );
  };
  m.customProgramCacheKey = () => 'leafy' + (bent ? 1 : 0) + (sway ? 1 : 0) + (+spray || 0) + (grass ? 1 : 0);
  return m;
}

// ---- many small parts baked into one mesh
class Baker {
  constructor() {
    this.p = [];
    this.n = [];
    this.u = [];
    this.c = [];
    this.f = [];
  }
  add(g, m, c, o = {}) {
    // o.from: centre that normals lean away from, o.k: how much
    const P = g.attributes.position,
      N = g.attributes.normal,
      U = g.attributes.uv,
      K = g.attributes.color,
      b = this.p.length / 3,
      v = V(),
      n = V(),
      q = V();
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m);
      n.fromBufferAttribute(N, i).transformDirection(m);
      if (o.from) {
        q.copy(v).sub(o.from).normalize();
        n.lerp(q, o.k ?? 0.6).normalize();
      }
      this.p.push(v.x, v.y, v.z);
      this.n.push(n.x, n.y, n.z);
      if (o.uv) this.u.push(o.uv[0], o.uv[1]);
      else if (o.rect) this.u.push(o.rect[0] + U.getX(i) * o.rect[2], o.rect[1] + U.getY(i) * o.rect[3]);
      else this.u.push(U.getX(i), U.getY(i));
      const s = o.shade ? o.shade(v) : 1,
        a = K ? [K.getX(i), K.getY(i), K.getZ(i)] : [1, 1, 1];
      this.c.push(c.r * s * a[0], c.g * s * a[1], c.b * s * a[2]);
    }
    const I = g.index;
    if (I) for (let i = 0; i < I.count; i++) this.f.push(b + I.getX(i));
    else for (let i = 0; i < P.count; i++) this.f.push(b + i);
  }
  limb(P, r0, r1, seg, sides, c0, c1, uv = [0.5, 0.01], knots = 0) {
    // a tapering stem along the curve P(0..1)
    const b = this.p.length / 3,
      d = V(),
      a = V(),
      e = V();
    for (let j = 0; j <= seg; j++) {
      const k = j / seg,
        p = P(k);
      d.copy(P(Math.min(1, k + 0.03)))
        .sub(P(Math.max(0, k - 0.03)))
        .normalize();
      a.crossVectors(d, Math.abs(d.y) > 0.9 ? V(1, 0, 0) : UP).normalize();
      e.crossVectors(d, a);
      const r = lerp(r0, r1, k) * (1 + (knots && j % 2 ? knots : 0)),
        c = c0.clone().lerp(c1, k);
      for (let i = 0; i <= sides; i++) {
        const w = (i / sides) * TAU,
          x = Math.cos(w),
          y = Math.sin(w),
          n = a.clone().multiplyScalar(x).addScaledVector(e, y);
        this.p.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
        this.n.push(n.x, n.y, n.z);
        if (uv.length === 4) this.u.push(uv[0] + (i / sides) * uv[2], uv[1] + mod(k * 2.99, 1) * uv[3]);
        else this.u.push(uv[0], uv[1]);
        this.c.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < seg; j++)
      for (let i = 0; i < sides; i++) {
        const q = b + j * (sides + 1) + i,
          t = q + sides + 1;
        this.f.push(q, t, q + 1, t, t + 1, q + 1);
      }
  }
  done() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.f);
    return g;
  }
}

// ---- how coffee grows from place to place ------------------------------------------------
// leaf lengths keep the measured order: arabica about 14 cm, robusta 21 cm, liberica 22 cm. Fruit:
// robusta small and crowded, liberica large and few.
const SPECIES = {
  arabica: {
    H: 2.2,
    bare: 0.34,
    reach: 0.98,
    gap: 0.112,
    node: 0.082,
    leaf: 0.265,
    W: 0.195,
    sag: 0.42,
    el0: 0.02,
    el1: 1.05,
    droop: 0.72,
    fruit: 0.72,
    n: [4, 10],
    cr: 0.033,
    tone: ['#1b4a22', '#2f6f2e', '#5f9636'],
  },
  robusta: {
    H: 2.0,
    bare: 0.3,
    reach: 1.18,
    gap: 0.145,
    node: 0.118,
    leaf: 0.385,
    W: 0.235,
    sag: 0.66,
    el0: 0.1,
    el1: 0.95,
    droop: 0.95,
    fruit: 0.85,
    n: [10, 20],
    cr: 0.0275,
    tone: ['#1f4f22', '#377a30', '#79a83c'],
  },
  liberica: {
    H: 3.0,
    bare: 0.55,
    reach: 1.15,
    gap: 0.2,
    node: 0.15,
    leaf: 0.44,
    W: 0.265,
    sag: 0.3,
    el0: 0.28,
    el1: 1.1,
    droop: 0.45,
    fruit: 0.5,
    n: [2, 5],
    cr: 0.05,
    tone: ['#1c4a2a', '#2c6b36', '#5c9340'],
  },
};
// system: spacing between rows and between trees, stems, shape, ground cover, shade trees. say/src
// are shown to the player.
const SYSTEM = {
  hedge: { row: 3.5, gap: 0.66, stems: 1, fill: 1, reach: 0.92, H: 1, grass: 0.42, litter: 0.25, shade: 0, ridge: 0.1 },
  forest: {
    row: 2.5,
    gap: 2.1,
    jit: 0.85,
    stems: 3,
    fill: 0.62,
    reach: 0.95,
    H: 1.22,
    lean: 0.34,
    bare: 0.55,
    grass: 0.2,
    litter: 1,
    shade: 2.2,
    ridge: 0.02,
  },
  terrace: {
    row: 3.0,
    gap: 2.5,
    jit: 0.4,
    stems: 4,
    fill: 0.66,
    reach: 0.82,
    H: 1.02,
    lean: 0.4,
    bare: 0.3,
    leaf: 0.84,
    grass: 0.05,
    litter: 0.3,
    shade: 0.35,
    ridge: 0,
    wall: 1,
  },
  multi: {
    row: 2.7,
    gap: 2.0,
    jit: 0.12,
    stems: 3,
    fill: 0.86,
    reach: 0.92,
    H: 1.08,
    lean: 0.3,
    grass: 0.34,
    litter: 0.45,
    shade: 0.8,
    ridge: 0.05,
  },
  capped: {
    row: 2.4,
    gap: 1.9,
    jit: 0.1,
    stems: 1,
    fill: 1,
    reach: 1.16,
    H: 0.84,
    flat: 1,
    grass: 0.16,
    litter: 0.9,
    shade: 1.9,
    ridge: 0.03,
  },
  basin: {
    row: 3.0,
    gap: 2.7,
    jit: 0.06,
    stems: 3,
    fill: 0.95,
    reach: 1.02,
    H: 0.92,
    lean: 0.3,
    flat: 1,
    grass: 0.04,
    litter: 0.55,
    shade: 0.5,
    ridge: 0,
    bowl: 1,
  },
  slope: {
    row: 2.25,
    gap: 1.6,
    jit: 0.1,
    stems: 2,
    fill: 0.95,
    reach: 0.86,
    H: 0.95,
    lean: 0.12,
    grass: 0.5,
    litter: 0.4,
    shade: 0.55,
    ridge: 0.04,
  },
  shade: {
    row: 2.1,
    gap: 1.7,
    jit: 0.2,
    stems: 2,
    fill: 0.85,
    reach: 0.96,
    H: 1,
    lean: 0.16,
    grass: 0.26,
    litter: 0.75,
    shade: 1.5,
    ridge: 0.03,
  },
  mixed: {
    row: 2.6,
    gap: 2.2,
    jit: 0.35,
    stems: 2,
    fill: 0.84,
    reach: 0.98,
    H: 1.02,
    lean: 0.2,
    grass: 0.28,
    litter: 0.6,
    shade: 1,
    ridge: 0.02,
  },
};
const SRC = {
  br: 'https://www.scielo.br/j/pat/a/zYfSkGnTcbGzHT9M66r5XmR/',
  vn: 'https://qcat.wocat.net/wocat/technologies/view/technologies_7387',
  ye: 'https://yemen.un.org/en/290202-fao-yemen-assessment-report-coffee-value-chain-yemen-export-potential-and-investment',
  cn: 'https://www.unccd.int/best-practice/chagga-home-gardens-multiple-cropping',
  ug: 'https://biblio.iita.org/documents/S11ArtVanastenAgronomicInthomDev.pdf-11e48240287a76b6685b2fddfb2dc01c.pdf',
  in: 'https://coffeeboard.gov.in/Planter.aspx',
  ke: 'https://www.frontiersin.org/journals/conservation-science/articles/10.3389/fcosc.2025.1529450/pdf',
  et: 'https://etd.aau.edu.et/bitstreams/afbea50b-7bfd-4fcc-99d1-37cf983014cb/download',
};
const WAYS = {
  BR: ['hedge', ['grevillea'], 'Long hedges that machines can pick, with rows 2.5 to 4.5 m apart.', SRC.br],
  VN: [
    'basin',
    ['pepper'],
    'Robusta set about 3 m apart and kept 1.5 to 2 m tall. Pepper vines often climb nearby.',
    SRC.vn,
  ],
  YE: ['terrace', ['acacia'], 'Mostly on terraces cut into dry mountain slopes.', SRC.ye],
  IN: [
    'capped',
    ['pepper', 'inga'],
    'Coffee under two layers of shade trees, often with pepper vines on the trunks.',
    SRC.in,
  ],
  KE: [
    'multi',
    ['grevillea', 'albizia'],
    'On shaded farms in central Kenya, silver oak and Cordia trees stand over the rows.',
    SRC.ke,
  ],
  UG: [
    'multi',
    ['banana', 'albizia'],
    'Most coffee here stands alone, but in crowded farming areas it often shares the plot with bananas.',
    SRC.ug,
  ],
  TZ: [
    'multi',
    ['banana', 'grevillea'],
    'On Kilimanjaro coffee grows in layers: food crops, coffee, bananas, then trees.',
    SRC.cn,
  ],
  ET: [
    'forest',
    ['albizia', 'forest'],
    'In the southwest, coffee grows under native shade trees such as Cordia and Albizia.',
    SRC.et,
  ],
  MX: ['shade', ['inga', 'forest'], 'On shaded farms here, Inga is one of the main shade trees.', SRC.ke],
  JM: ['shade', ['inga', 'forest'], 'On shaded farms here, Inga is one of the main shade trees.', SRC.ke],
  CR: ['shade', ['inga']],
};
const GROUP = [
  ['RW BI', 'multi', ['banana', 'grevillea']],
  ['MW ZM ZW MZ ZA SZ BW', 'multi', ['grevillea', 'albizia']],
  ['SA OM ER SO', 'terrace', ['acacia']],
  ['SS', 'forest', ['albizia', 'forest']],
  ['CO EC', 'slope', ['banana', 'inga']],
  ['PE BO VE', 'slope', ['inga', 'forest']],
  ['GT HN SV NI PA CU DO HT', 'shade', ['inga', 'forest']],
  ['PR DM GD LC VC KN TT GY SR BZ', 'mixed', ['palm', 'inga']],
  ['ID TL PG', 'shade', ['albizia', 'forest']],
  ['LA TH MM KH CN TW NP BT', 'mixed', ['forest', 'albizia']],
  ['LK', 'capped', ['grevillea', 'pepper']],
  ['MY PH BN', 'mixed', ['palm', 'forest']],
  ['CI GH TG BJ NG CM GA GQ CG CF LR SL GN GW BF ST AO CD MG KM', 'mixed', ['forest', 'palm']],
  ['FJ VU SB WS TO FM US', 'mixed', ['palm', 'forest']],
  ['AU AR PY', 'hedge', ['forest']],
];
export function wayOf(iso, r = {}, beans = []) {
  const g = GROUP.find((a) => a[0].split(' ').includes(iso)),
    W = WAYS[iso] || (g ? [g[1], g[2]] : ['mixed', ['forest']]),
    t = `${r.vars || ''} ${r.n || ''} ${r.cup || ''}`,
    mid = ((r.lo || r.hi || 0) + (r.hi || r.lo || 0)) / 2,
    L = /liberica|excelsa|barako/i.test(r.vars || ''),
    R = /robusta|canephora|conilon/i.test(r.vars || ''),
    A = /arabica|typica|bourbon|catimor|caturra|catua|heirloom|geisha|gesha|sl.?\d|s795/i.test(r.vars || ''),
    rob = beans.filter((b) => /robusta|canephora/i.test(b.n + (b.sp || ''))).length;
  let sp =
    L && !(R && /^\W*robusta/i.test(r.vars)) && !(A && /^\W*arabica/i.test(r.vars))
      ? 'liberica'
      : R && !(A && /^\W*(arabica|typica|kent|catimor)/i.test(r.vars))
        ? 'robusta'
        : !A && mid && mid < 700 && rob
          ? 'robusta'
          : 'arabica';
  let sys = W[0];
  if (iso === 'VN' && sp === 'arabica') sys = 'slope';
  if (iso === 'ET' && /harr?ar/i.test(r.n)) sys = 'terrace';
  const S = SYSTEM[sys],
    B = SPECIES[sp],
    small = /caturra|catua|castillo|pacas|ruiru|catimor|lempira|dwarf|compact|obat/i.test(t),
    typ = /typica|blue mountain|kona|geisha|gesha|java|maragog|heirloom|landrace|kent/i.test(t);
  const F = {
    ...B,
    sp,
    sys,
    S,
    stems: sp === 'liberica' ? 1 : S.stems,
    fill: S.fill,
    reach: B.reach * S.reach * (small ? 0.92 : 1),
    H: B.H * S.H * (small ? 0.92 : typ ? 1.05 : 1),
    lean: S.lean ?? 0.04,
    bare: S.bare ?? B.bare,
    flat: S.flat,
    leaf: B.leaf * (S.leaf || 1) * (/maragog/i.test(t) ? 1.2 : 1),
    gap: B.gap * (small ? 0.86 : 1),
    tip: sp === 'arabica' && typ ? '#8a6a34' : '#9cc44e',
  };
  return {
    F,
    S,
    sys,
    sp,
    trees: W[1],
    say: (iso === 'VN' && sp === 'arabica') || (iso === 'ET' && sys === 'terrace') ? null : W[2],
    src: W[3],
  };
}

// where every stem, twig, leaf and flowering joint sits
function skeleton(F, seed) {
  const r = rng(seed),
    stems = [],
    twigs = [],
    leaves = [],
    nodes = [],
    q = V(),
    leaf = (p, d, n, s, k, t, tip) => leaves.push({ p, d: d.normalize(), n, s, k, t, tip });
  for (let s = 0; s < F.stems; s++) {
    const a0 = (s / F.stems) * TAU + r() * 0.8 + 0.4,
      H = F.H * (0.9 + r() * 0.13) * (s ? 0.95 : 1),
      ln = F.lean,
      wob = r() * 6,
      P = (k) =>
        V(
          Math.cos(a0) * (F.stems > 1 ? 0.05 + ln * Math.sin(k * 1.35) : ln * k) + Math.sin(k * 4 + wob) * 0.022,
          k * H,
          Math.sin(a0) * (F.stems > 1 ? 0.05 + ln * Math.sin(k * 1.35) : ln * k) + Math.cos(k * 3.4 + wob) * 0.022,
        );
    stems.push({ P, H });
    const n = Math.round((H - F.bare) / F.gap);
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        c = P((F.bare + t * (H - F.bare)) / H);
      for (const k of [0, 1]) {
        if (r() > F.fill * (t < 0.12 ? 0.7 : 1)) continue;
        const az = i * 1.5708 + k * Math.PI + (r() - 0.5) * 0.75 + a0,
          inw = F.stems > 1 ? Math.cos(az - a0) : 1,
          prof = F.flat
            ? t < 0.25
              ? 0.72 + t * 1.1
              : 1 - Math.max(0, (t - 0.72) / 0.28) ** 1.5 * 0.55
            : t < 0.22
              ? 0.74 + t * 1.18
              : 1 - ((t - 0.22) / 0.78) ** 1.45 * 0.86;
        let len = F.reach * prof * (0.78 + r() * 0.38) * (inw < -0.15 ? 0.48 : 1);
        if (len < 0.1) len = 0.1;
        const el = lerp(F.el0, F.el1, t ** 2.2) + (r() - 0.5) * 0.22,
          sag = F.sag * (1 - t * 0.8),
          cx = Math.cos(az),
          cz = Math.sin(az),
          Q = (u) =>
            V(
              c.x + cx * len * u * Math.cos(el * (1 - u * 0.4)),
              c.y + len * u * Math.sin(el) - sag * len * u * u,
              c.z + cz * len * u * Math.cos(el * (1 - u * 0.4)),
            );
        twigs.push({ Q, len, t });
        const m = Math.max(2, Math.round(len / F.node)),
          side = V(-cz, 0, cx);
        for (let j = 1; j <= m; j++) {
          const u = j / m,
            p = Q(u),
            ax = Q(Math.min(1, u + 0.05))
              .sub(Q(u - 0.05))
              .normalize(),
            keep = smooth(0.1, 0.42, u) * 0.82 + (u > 0.7 ? 0.18 : 0);
          for (const g of [-1, 1])
            if (r() < keep) {
              const d = side
                .clone()
                .multiplyScalar(g * (0.72 + r() * 0.25))
                .addScaledVector(ax, 0.42 + r() * 0.35 + (u > 0.9 ? 0.5 : 0))
                .addScaledVector(UP, -F.droop * (0.45 + r() * 0.85) * (1 - t * 0.55));
              leaf(
                p,
                d,
                V(cx * 0.35 + (r() - 0.5) * 0.5, 1, cz * 0.35 + (r() - 0.5) * 0.5),
                F.leaf *
                  (0.72 + 0.42 * Math.sin(Math.PI * (0.12 + u * 0.72))) *
                  (u > 0.92 ? 0.62 : 1) *
                  (0.86 + r() * 0.28),
                u,
                t,
                u > 0.92 && r() < 0.6,
              );
            }
          if (u > 0.16 && u < 0.88 && t < 0.93 && r() < F.fruit)
            nodes.push({ p, ax, u, t, n: Math.round(lerp(F.n[0], F.n[1], r() * Math.sin(Math.PI * clamp(u * 1.1)))) });
        }
        q.copy(Q(1));
        leaf(
          q.clone(),
          V(cx, 0.35 + t * 0.6, cz).addScaledVector(side, 0.35),
          V(-cx * 0.3, 1, -cz * 0.3),
          F.leaf * 0.5,
          1,
          t,
          true,
        );
        leaf(
          q.clone(),
          V(cx, 0.25 + t * 0.6, cz).addScaledVector(side, -0.35),
          V(-cx * 0.3, 1, -cz * 0.3),
          F.leaf * 0.46,
          1,
          t,
          true,
        );
      }
    }
    const top = P(1);
    if (!F.flat)
      for (let i = 0; i < 6; i++) {
        const a = i * 1.5708 + (i > 3 ? 0.8 : 0),
          k = i > 3 ? 0.5 : 0.8;
        leaf(
          top.clone().add(V(0, i > 3 ? 0.05 : -0.02, 0)),
          V(Math.cos(a) * 0.7, i > 3 ? 1.3 : 0.55, Math.sin(a) * 0.7),
          V(-Math.cos(a) * 0.6, 1, -Math.sin(a) * 0.6),
          F.leaf * k,
          1,
          1,
          i > 1,
        );
      }
  }
  return { stems, twigs, leaves, nodes };
}
function seat(p, d, n, s, m) {
  const y = d.clone().normalize(),
    z = n.clone().addScaledVector(y, -n.dot(y)).normalize(),
    x = new THREE.Vector3().crossVectors(y, z);
  return m.makeBasis(x.multiplyScalar(s), y.multiplyScalar(s), z.multiplyScalar(s)).setPosition(p);
}
// the points around one joint of a twig where its flowers open
function cluster(N, F, r) {
  const out = [],
    c = N.n,
    a = N.ax,
    b = V().crossVectors(a, UP).normalize(),
    e = V().crossVectors(a, b),
    R = F.cr * Math.max(1.12, Math.sqrt(c / 3.1));
  for (let i = 0; i < c; i++) {
    const y = c < 3 ? 0 : 1 - (2 * (i + 0.5)) / c,
      w = i * 2.39996 + r() * 0.5,
      q = Math.sqrt(1 - y * y),
      d = a
        .clone()
        .multiplyScalar(y * 0.92)
        .addScaledVector(b, Math.cos(w) * q)
        .addScaledVector(e, Math.sin(w) * q * 0.9)
        .normalize();
    out.push({ p: N.p.clone().addScaledVector(d, R * (0.94 + r() * 0.12)), d });
  }
  return out;
}
const star = (petals) =>
  once('star' + petals, () => {
    const B = new Baker(),
      m = new THREE.Matrix4(),
      pt = blade(0.17, 2, 3, { fold: 0.25, bend: 0.55, wave: 0, tip: 0.3 }),
      w = col('#ffffff');
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * TAU;
      seat(V(Math.cos(a) * 0.04, 0.5, Math.sin(a) * 0.04), V(Math.cos(a), 0.3, Math.sin(a)), V(0, 1, 0), 0.74, m);
      B.add(pt, m, w, { uv: [0.5, 0.01] });
      seat(
        V(Math.cos(a + 0.5) * 0.05, 0.5, Math.sin(a + 0.5) * 0.05),
        V(Math.cos(a + 0.5) * 0.5, 1, Math.sin(a + 0.5) * 0.5),
        V(Math.cos(a), 0, Math.sin(a)),
        0.34,
        m,
      );
      B.add(blade(0.06, 1, 1, { fold: 0, bend: 0, wave: 0 }), m, col('#e9d9a0'), { uv: [0.5, 0.01] });
    }
    B.limb((k) => V(0, k * 0.55, 0), 0.045, 0.07, 2, 5, col('#e9efcf'), w);
    return B.done();
  });

const shadeOf = (F, L, r) => {
  const [a, b, c] = F.tone,
    k = clamp(L.t * 0.55 + L.k * 0.45 + (r() - 0.5) * 0.35);
  return L.tip
    ? col(F.tip).lerp(col(c), r() * 0.7)
    : (k < 0.5 ? col(a).lerp(col(b), k * 2) : col(b).lerp(col(c), (k - 0.5) * 1.5)).multiplyScalar(0.82 + r() * 0.3);
};
const barkOld = col('#8f8168'),
  barkMid = col('#9a8a68'),
  barkNew = col('#6f8a42');
// the close-up tree: wood, leaves and, in its season, white flowers. What is ripe is told by paper
// tags (ripeness-tags.js)
export function heroTree(F, seed, state) {
  const K = skeleton(F, seed),
    r = rng(seed + 3),
    g = new THREE.Group(),
    m = new THREE.Matrix4(),
    W = new Baker(),
    paint = leafPaint(F.sp),
    pt = barkPaint();
  K.stems.forEach((s, i) =>
    W.limb(s.P, F.sp === 'liberica' ? 0.075 : 0.05 - i * 0.004, 0.012, 30, 9, barkOld, barkNew, [0, 0, 1, 1], 0.1),
  );
  K.twigs.forEach((t) =>
    W.limb(
      t.Q,
      0.0085 + t.len * 0.0075,
      0.0035,
      9,
      5,
      barkMid.clone().lerp(barkNew, t.t * 0.6),
      barkNew,
      [0, 0, 0.4, 0.5],
      0.16,
    ),
  );
  const wood = new THREE.Mesh(
    W.done(),
    new THREE.MeshStandardMaterial({ vertexColors: true, map: pt.map, normalMap: pt.nor, roughness: 0.92 }),
  );
  wood.castShadow = wood.receiveShadow = true;
  g.add(wood);
  const lg = blade(F.W, 4, 11, {
      fold: F.sp === 'arabica' ? 0.34 : 0.26,
      bend: F.sp === 'liberica' ? 0.12 : 0.24,
      wave: F.sp === 'liberica' ? 0.008 : 0.018,
      tip: F.sp === 'liberica' ? 0.25 : 0.6,
    }),
    L = K.leaves,
    o = new THREE.InstancedMesh(
      lg,
      leafy(
        new THREE.MeshPhysicalMaterial({
          map: paint.map,
          normalMap: paint.nor,
          normalScale: new THREE.Vector2(0.9, 0.9),
          roughness: 0.4,
          clearcoat: 0.45,
          clearcoatRoughness: 0.32,
          side: 2,
        }),
        { sway: 1 },
      ),
      L.length,
    );
  L.forEach((l, i) => {
    seat(l.p, l.d, l.n, l.s, m);
    o.setMatrixAt(i, m);
    o.setColorAt(i, shadeOf(F, l, r));
  });
  o.castShadow = o.receiveShadow = true;
  o.frustumCulled = false;
  g.add(o);
  g.userData.K = K;
  g.userData.leaves = o;
  if (state === 'bloom') {
    const P = [];
    for (const N of K.nodes) {
      const c = Math.min(F.sp === 'robusta' ? 22 : 12, N.n + 4);
      for (const f of cluster({ ...N, n: c }, { cr: 0.012 }, r)) if (P.length < 3600) P.push(f);
    }
    const s = new THREE.InstancedMesh(
      star(5),
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.55,
        side: 2,
        emissive: '#fffdf0',
        emissiveIntensity: 0.1,
      }),
      P.length,
    );
    P.forEach((f, i) => {
      seat(f.p, f.d, V(r() - 0.5, r() - 0.5, r() - 0.5), 0.088 * (0.8 + r() * 0.4), m);
      s.setMatrixAt(i, m);
    });
    s.castShadow = true;
    s.frustumCulled = false;
    g.add(s);
  }
  return { g, ch: [], cm: null };
}
// the same plant baked into one light mesh for rows: lod 0 near, 1 far, 2 seen from the air
export function bushGeometry(F, seed, state, lod = 1) {
  const K = skeleton(F, seed),
    r = rng(seed + 8),
    B = new Baker(),
    m = new THREE.Matrix4(),
    keep = [
      1,
      Math.min(1, 170 / K.leaves.length),
      Math.min(1, 46 / K.leaves.length),
      Math.min(1, 64 / K.leaves.length),
    ][lod],
    big = [1, 1.75, 2.7, 1.1][lod],
    G =
      lod === 3
        ? slip(F.W * 0.42)
        : blade(F.W * [1, 1.12, 1.25, 1.25][lod], 2, [3, 2, 1, 1][lod], { fold: 0.3, bend: 0.24, wave: 0 }),
    mid = V(0, F.H * 0.5, 0),
    ro = F.reach;
  K.stems.forEach((s) => B.limb(s.P, 0.045, 0.014, [8, 4, 2, 2][lod], [6, 4, 3, 3][lod], barkOld, barkNew));
  if (lod === 0) K.twigs.forEach((t) => B.limb(t.Q, 0.012, 0.004, 3, 3, barkMid, barkNew));
  if (lod) {
    const u = lod === 3 ? 0.8 : 1;
    m.makeScale(ro * 0.5 * u, F.H * 0.32 * u, ro * 0.5 * u).setPosition(0, F.H * 0.55, 0);
    B.add(lod === 3 ? tuffet(2) : lump(9), m, col(F.tone[lod === 3 ? 1 : 0]).multiplyScalar(lod === 3 ? 0.85 : 0.55), {
      uv: [0.3, 0.4],
    });
  }
  for (const l of K.leaves)
    if (r() < keep) {
      const d = Math.hypot(l.p.x, l.p.z) / ro;
      seat(l.p, l.d, l.n, l.s * big, m);
      B.add(
        G,
        m,
        shadeOf(F, l, r).multiplyScalar(
          lerp(0.5, 1.08, clamp(d * 0.75 + (l.p.y / F.H) * 0.35)) * (lod === 3 ? 1.5 : 1),
        ),
        { from: mid, k: lod ? 0.62 : 0.42, ...(lod === 3 ? { uv: [0.3, 0.4] } : {}) },
      );
    }
  if (state === 'bloom')
    for (const N of K.nodes)
      if (r() < [0.55, 0.2, 0.16, 0.07][lod]) {
        // flowers: real stars near by, white specks far away
        if (!lod) {
          for (const f of cluster({ ...N, n: Math.min(6, N.n) }, { cr: 0.012 }, r)) {
            seat(f.p, f.d, V(r() - 0.5, r() - 0.5, r() - 0.5), 0.088 * (0.8 + r() * 0.4), m);
            B.add(star(5), m, col('#ffffff'), { uv: [0.5, 0.01] });
          }
          continue;
        }
        const s = F.cr * 3 * [1, 0.8, 1.7, 0.95][lod];
        m.makeScale(s, s * 0.7, s).setPosition(N.p.x, N.p.y - 0.01, N.p.z);
        B.add(ballOf(0), m, col(r() < 0.5 ? '#ffffff' : '#fffbe8'), { uv: [0.5, 0.01] });
      }
  return B.done();
}
export const bushMaterial = (sp) => {
  const p = leafPaint(sp);
  return leafy(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: p.map,
      normalMap: p.nor,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughness: 0.52,
      side: 2,
    }),
    { bent: 1 },
  );
};
function barkPaint() {
  return once('bark', () => {
    const n = 256,
      h = new Float32Array(n * n),
      c = cv(n),
      x = c.getContext('2d'),
      im = x.createImageData(n, n);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const a = noise(i / 16, j / 64, 16, 4),
          b = noise(i / 8, j / 32, 32, 9),
          f = Math.abs(a - 0.5) * 2 * 0.7 + b * 0.3,
          o = j * n + i;
        h[o] = f;
        const L = 0.62 + f * 0.42;
        im.data.set([L * 255, L * 250, L * 240, 255], o * 4);
      }
    x.putImageData(im, 0, 0);
    return { map: texture(c, 1, 1), nor: texture(normals(h, n, n, 3, 1), 0, 1) };
  });
}

// a ragged ball of leaves for plants too far away to show single ones
const tuffet = (d, i = 0) =>
  once('tuffet' + d + i, () => {
    const g = new THREE.IcosahedronGeometry(1, d),
      p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j),
        y = p.getY(j),
        z = p.getZ(j),
        a = Math.round(x * 50),
        b = Math.round(y * 50),
        c = Math.round(z * 50),
        k = 0.74 + h2(a + i * 13, b + c * 57, 5) * 0.42 + Math.sin(x * 4 + i) * Math.cos(z * 3 + i * 2) * 0.1;
      p.setXYZ(j, x * k, y * k, z * k);
    }
    g.computeVertexNormals();
    return g;
  });
export function farTree(kind = 'forest', i = 0, fine = 0) {
  // 1 unit tall: crowns of ragged leaf masses on a thin trunk
  return once('far' + kind + i + fine, () => {
    const k = KINDS[kind] || KINDS.forest,
      B = new Baker(),
      r = rng(i * 19 + 5),
      m = new THREE.Matrix4(),
      bk = col(k.bark),
      C = k.c.map(col);
    B.limb((t) => V(Math.sin(t * 2 + i) * 0.02, t * 0.62, 0), 0.022, 0.012, 3, 5, bk.clone().multiplyScalar(0.7), bk);
    const n = 6;
    for (let j = 0; j < n; j++) {
      const a = j * 2.4 + i,
        q = j ? 0.16 + r() * 0.1 : 0,
        y = 0.62 + r() * 0.22 - q * 0.5,
        R = 0.17 + r() * 0.09;
      m.makeScale(R, R * 0.78, R).setPosition(Math.cos(a) * q, y, Math.sin(a) * q);
      const c = C[1].clone().lerp(C[j % 3], 0.5);
      B.add(tuffet(fine ? 3 : 2, j % 3), m, c, {
        uv: [0.2, 0.2],
        shade: (v) =>
          (0.48 + 0.8 * clamp(((v.y - y) / R) * 0.5 + 0.5)) *
          (0.72 + h2(Math.round(v.x * 160), Math.round(v.y * 160) + Math.round(v.z * 160) * 31, 3) * 0.56),
      });
      for (let l = 0; l < (fine ? 130 : 26); l++) {
        const h = 1 - 2 * r(),
          w = r() * TAU,
          q2 = Math.sqrt(1 - h * h),
          e = V(
            Math.cos(a) * q + Math.cos(w) * q2 * R * 0.98,
            y + h * R * 0.78,
            Math.sin(a) * q + Math.sin(w) * q2 * R * 0.98,
          );
        seat(
          e,
          V(r() - 0.5, r() - 0.3, r() - 0.5),
          V(Math.cos(w) * q2, h + 0.4, Math.sin(w) * q2),
          (fine ? 0.042 : 0.075) * (0.7 + r() * 0.7),
          m,
        );
        B.add(
          leaf1(),
          m,
          C[Math.floor(r() * 3)].clone().multiplyScalar(0.62 + 0.62 * clamp(h * 0.5 + 0.5) + r() * 0.2),
          { uv: [0.2, 0.2] },
        );
      }
    }
    return B.done();
  });
}
// the tip of a far coffee leaf: it only softens the outline of the bush
const slip = (w) =>
  once('slip' + w, () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0.1, 0, w, 0.1, 0, 0, 1, -0.05], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
    g.setIndex([0, 1, 2]);
    g.computeVertexNormals();
    return g;
  });
const leaf1 = () =>
  once('leaf1', () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, -0.6, 0, 0.42, 0, 0.1, 0, 0.7, 0, -0.42, 0, 0.1], 3),
    );
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.computeVertexNormals();
    return g;
  });
const lump = (i) =>
    once('crown' + i, () => {
      const g = new THREE.IcosahedronGeometry(1, 1),
        p = g.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j),
          y = p.getY(j),
          z = p.getZ(j),
          k = 0.82 + h2(Math.round(x * 20) + i * 7, Math.round(y * 20) + Math.round(z * 20) * 41, 5) * 0.36;
        p.setXYZ(j, x * k, y * k, z * k);
      }
      return g;
    }),
  ballOf = (d) =>
    once('ball' + d, () => {
      const g = new THREE.IcosahedronGeometry(1, d);
      g.setAttribute('normal', g.attributes.position.clone());
      return g;
    });
// ---- shade trees: a crown is hundreds of small sprays of leaves ---------------------------
const Q = {
  broad: [0, 0.5, 0.5, 0.5],
  feather: [0.5, 0.5, 0.5, 0.5],
  bark: [0.01, 0.02, 0.23, 0.46],
  banana: [0.5, 0, 0.5, 0.5],
  frond: [0.252, 0.002, 0.246, 0.496],
};
function sprays() {
  return once('sprays', () => {
    const c = cv(1024),
      x = c.getContext('2d'),
      r = rng(5),
      g = (v, a = 1) => `rgba(${v},${v},${v},${a})`,
      oval = (px, py, a, l, w, v) => {
        x.save();
        x.translate(px, py);
        x.rotate(a);
        x.fillStyle = g(v);
        x.beginPath();
        x.moveTo(0, 0);
        x.bezierCurveTo(l * 0.3, -w, l * 0.75, -w * 0.9, l, 0);
        x.bezierCurveTo(l * 0.75, w * 0.9, l * 0.3, w, 0, 0);
        x.fill();
        x.strokeStyle = g(Math.min(255, v + 34));
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(l * 0.95, 0);
        x.stroke();
        x.restore();
      };
    for (let i = 0; i < 46; i++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 150;
      oval(
        256 + Math.cos(a) * d,
        256 + Math.sin(a) * d,
        a + (r() - 0.5) * 1.4,
        62 + r() * 44,
        17 + r() * 9,
        150 + r() * 95,
      );
    }
    for (let i = 0; i < 15; i++) {
      const a = r() * TAU,
        d = r() * 70,
        L = 130 + r() * 70,
        px = 768 + Math.cos(a) * d,
        py = 256 + Math.sin(a) * d,
        b = a + (r() - 0.5) * 0.8,
        v = 150 + r() * 90;
      x.strokeStyle = g(v * 0.8);
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(px + Math.cos(b) * L, py + Math.sin(b) * L);
      x.stroke();
      for (let k = 0.12; k < 1; k += 0.06)
        for (const s of [-1, 1])
          oval(
            px + Math.cos(b) * L * k,
            py + Math.sin(b) * L * k,
            b + s * 1.0,
            40 * Math.sin(Math.PI * (k * 0.75 + 0.2)) + 8,
            6.5,
            v,
          );
    }
    for (let i = 0; i < 512; i += 2) {
      x.fillStyle = g(150 + r() * 100);
      x.fillRect(0, 512 + r() * 300, 512, 0);
    }
    x.fillStyle = g(205);
    x.fillRect(0, 512, 512, 512);
    for (let i = 0; i < 900; i++) {
      x.fillStyle = g(120 + r() * 135, 0.35);
      x.fillRect(r() * 512, 512 + r() * 512, 2 + r() * 5, 30 + r() * 120);
    }
    x.clearRect(254, 512, 258, 512);
    for (let i = 0; i < 62; i++) {
      const y = 1018 - i * 8.1,
        L = 118 * Math.sin(Math.PI * Math.min(1, 0.1 + (i / 62) * 0.86)) ** 0.7;
      for (const s of [-1, 1]) {
        const v = 140 + r() * 100;
        x.fillStyle = g(v);
        x.beginPath();
        x.moveTo(384, y);
        x.quadraticCurveTo(384 + s * L * 0.5, y - 13 - r() * 5, 384 + s * L, y - 30 - r() * 12);
        x.quadraticCurveTo(384 + s * L * 0.5, y - 4, 384, y + 5);
        x.fill();
      }
    }
    x.fillStyle = g(225);
    x.fillRect(380, 520, 8, 504);
    x.save();
    x.beginPath();
    x.rect(512, 512, 512, 512);
    x.clip();
    x.fillStyle = g(205);
    x.fillRect(512, 512, 512, 512);
    for (let i = 0; i < 110; i++) {
      const y = 512 + i * 4.7;
      for (const s of [-1, 1]) {
        x.strokeStyle = g(170 + r() * 80, 0.8);
        x.lineWidth = 1.5 + r() * 2;
        x.beginPath();
        x.moveTo(768, y + 20);
        x.quadraticCurveTo(768 + s * 130, y + 6, 768 + s * 256, y - 26);
        x.stroke();
      }
    }
    x.fillStyle = g(255);
    x.fillRect(760, 512, 16, 512);
    x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 15; i++) {
      const y = 540 + r() * 450,
        s = r() < 0.5 ? -1 : 1,
        d = 90 + r() * 140;
      x.beginPath();
      x.moveTo(768 + s * 262, y - 30);
      x.lineTo(768 + s * (256 - d), y - 4);
      x.lineTo(768 + s * 262, y - 30 + 6 + r() * 18);
      x.fill();
    }
    x.restore();
    const t = texture(c);
    t.premultiplyAlpha = true;
    return t;
  });
}
// for trees too far away to show single leaves
export const farMaterial = () =>
  leafy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: 2 }), { bent: 1, spray: 2 });
export const treeMaterial = () =>
  leafy(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: sprays(),
      roughness: 0.8,
      side: 2,
      alphaTest: 0.42,
      alphaToCoverage: true,
    }),
    { bent: 1, spray: 1 },
  );
const KINDS = {
  // crown blobs: x, y, z, radius, squash; trunk height, spray, colours
  grevillea: {
    trunk: 0.92,
    r: 0.022,
    b: [
      [0, 0.44, 0, 0.13, 1.2],
      [0.05, 0.58, 0.03, 0.15, 1.1],
      [-0.05, 0.71, -0.02, 0.14, 1.1],
      [0.02, 0.84, 0.02, 0.11, 1.1],
      [0, 0.94, 0, 0.06, 1.3],
    ],
    s: 'feather',
    c: ['#3e5238', '#66795a', '#93a27c'],
    bark: '#8b8378',
  },
  inga: {
    trunk: 0.5,
    r: 0.035,
    fork: 4,
    b: [
      [0, 0.7, 0, 0.24, 0.62],
      [0.24, 0.66, 0.1, 0.19, 0.6],
      [-0.22, 0.68, -0.12, 0.2, 0.6],
      [0.05, 0.66, -0.26, 0.18, 0.6],
      [-0.1, 0.63, 0.25, 0.18, 0.6],
      [0.05, 0.82, 0, 0.16, 0.6],
    ],
    s: 'broad',
    c: ['#23501f', '#3f7a2f', '#77a544'],
    bark: '#7d6d58',
  },
  albizia: {
    trunk: 0.56,
    r: 0.034,
    fork: 5,
    b: [
      [0, 0.84, 0, 0.28, 0.34],
      [0.3, 0.78, 0.08, 0.22, 0.32],
      [-0.3, 0.8, -0.08, 0.22, 0.32],
      [0.08, 0.76, 0.3, 0.2, 0.32],
      [-0.06, 0.77, -0.3, 0.2, 0.32],
    ],
    s: 'feather',
    c: ['#35581f', '#5c8431', '#93b04c'],
    bark: '#857a68',
  },
  acacia: {
    trunk: 0.55,
    r: 0.03,
    fork: 4,
    b: [
      [0, 0.8, 0, 0.22, 0.3],
      [0.24, 0.74, 0.06, 0.17, 0.28],
      [-0.24, 0.76, -0.06, 0.17, 0.28],
      [0.02, 0.72, 0.22, 0.14, 0.28],
    ],
    s: 'feather',
    c: ['#4d5a2a', '#76803f', '#a5a55c'],
    bark: '#6d5d4a',
    thin: 0.6,
  },
  forest: {
    trunk: 0.6,
    r: 0.034,
    fork: 3,
    b: [
      [0, 0.78, 0, 0.2, 0.9],
      [0.15, 0.68, 0.07, 0.16, 0.85],
      [-0.15, 0.7, -0.08, 0.17, 0.85],
      [0.03, 0.62, 0.16, 0.13, 0.8],
      [-0.02, 0.9, -0.03, 0.13, 0.85],
    ],
    s: 'broad',
    c: ['#1b4420', '#2f6a30', '#659641'],
    bark: '#7a705f',
  },
  euca: {
    trunk: 0.72,
    r: 0.02,
    fork: 4,
    b: [
      [0.02, 0.82, 0, 0.15, 0.9],
      [0.17, 0.7, 0.06, 0.11, 0.8],
      [-0.15, 0.74, -0.07, 0.11, 0.8],
      [0.05, 0.92, -0.05, 0.09, 0.9],
      [-0.05, 0.62, 0.13, 0.09, 0.8],
    ],
    s: 'broad',
    c: ['#4a5f48', '#71886a', '#9aab88'],
    bark: '#d2c7b2',
    thin: 0.62,
  },
  rubber: {
    trunk: 0.62,
    r: 0.024,
    fork: 3,
    b: [
      [0, 0.8, 0, 0.19, 1.0],
      [0.12, 0.72, 0.06, 0.14, 0.9],
      [-0.12, 0.74, -0.07, 0.14, 0.9],
      [0, 0.93, 0, 0.1, 0.9],
    ],
    s: 'broad',
    c: ['#274d22', '#427536', '#7da34c'],
    bark: '#a29480',
  },
  mango: {
    trunk: 0.3,
    r: 0.045,
    fork: 4,
    b: [
      [0, 0.6, 0, 0.3, 0.8],
      [0.23, 0.49, 0.1, 0.22, 0.75],
      [-0.23, 0.51, -0.1, 0.22, 0.75],
      [0.04, 0.49, -0.25, 0.2, 0.75],
      [-0.06, 0.49, 0.25, 0.2, 0.75],
      [0, 0.82, 0, 0.19, 0.8],
    ],
    s: 'broad',
    c: ['#1c4220', '#2f6128', '#5b8a38'],
    bark: '#6f604c',
  },
  citrus: {
    trunk: 0.24,
    r: 0.034,
    fork: 3,
    b: [
      [0, 0.6, 0, 0.31, 0.95],
      [0.17, 0.47, 0.1, 0.22, 0.9],
      [-0.17, 0.49, -0.1, 0.22, 0.9],
      [0, 0.83, 0, 0.18, 0.85],
    ],
    s: 'broad',
    c: ['#1f4f24', '#357232', '#6fa03f'],
    bark: '#77684f',
  },
  cacao: {
    trunk: 0.46,
    r: 0.034,
    fork: 5,
    b: [
      [0, 0.76, 0, 0.24, 0.75],
      [0.24, 0.62, 0.08, 0.19, 0.7],
      [-0.24, 0.64, -0.08, 0.19, 0.7],
      [0.05, 0.6, -0.25, 0.18, 0.7],
      [-0.05, 0.6, 0.25, 0.18, 0.7],
    ],
    s: 'broad',
    c: ['#2c5226', '#4d7a32', '#a5763c'],
    bark: '#5f4c3a',
  },
  temp: {
    trunk: 0.4,
    r: 0.034,
    fork: 3,
    b: [
      [0, 0.66, 0, 0.24, 0.95],
      [0.14, 0.56, 0.08, 0.18, 0.9],
      [-0.14, 0.58, -0.08, 0.18, 0.9],
      [0, 0.84, 0, 0.15, 0.9],
    ],
    s: 'broad',
    c: ['#2a5528', '#477a37', '#7ea24d'],
    bark: '#6f604c',
  },
};
export function shadeTree(kind = 'forest', lite) {
  // 1 unit tall
  return once('tree' + kind + (lite ? 1 : 0), () => {
    const vine = kind === 'pepper',
      k = KINDS[vine ? 'grevillea' : kind] || KINDS.forest,
      B = new Baker(),
      r = rng(kind.length * 31 + 7),
      m = new THREE.Matrix4(),
      bk = col(k.bark),
      bark = lite ? [0.2, 0.2] : Q.bark;
    if (kind === 'banana' || kind === 'palm') return kind === 'banana' ? banana(lite) : palm(lite);
    const T = (t) => V(Math.sin(t * 3) * 0.012, t * k.trunk, Math.cos(t * 2.4) * 0.012);
    B.limb(T, k.r * 1.25, k.r * 0.45, lite ? 2 : 9, lite ? 4 : 9, bk.clone().multiplyScalar(0.8), bk, bark);
    if (k.fork && !lite)
      k.b.slice(0, k.fork + 1).forEach((b) => {
        const a = T(0.72 + r() * 0.2);
        B.limb(
          (t) => V(lerp(a.x, b[0], t), lerp(a.y, b[1], t ** 0.8), lerp(a.z, b[2], t)),
          k.r * 0.5,
          k.r * 0.12,
          5,
          5,
          bk,
          bk,
          bark,
        );
      });
    const quad = once('quad', () => {
        const g = new THREE.PlaneGeometry(1, 1, 1, 1);
        return g;
      }),
      [a, b, c] = k.c.map(col);
    for (const [x, y, z, R, q] of k.b) {
      if (lite) {
        const L = lump(k.b.indexOf(k.b.find((e) => e[0] === x && e[1] === y && e[2] === z)));
        m.makeScale(R * 0.92, R * q * 0.92, R * 0.92).setPosition(x, y, z);
        B.add(L, m, b, {
          uv: [0.2, 0.2],
          shade: (v) =>
            (0.62 + 0.75 * clamp(((v.y - y) / (R * q)) * 0.5 + 0.5)) *
            (0.85 + h2(Math.round(v.x * 90), Math.round(v.z * 90), 3) * 0.3),
        });
      }
      const o = V(x, y - R * q * 0.35, z),
        n = Math.round((lite ? 6 : 62) * (k.thin || 1) * (R / 0.2) ** 1.4) + 2;
      for (let i = 0; i < n; i++) {
        const w = i * 2.39996,
          h = 1 - (2 * (i + 0.5)) / n,
          s = Math.sqrt(1 - h * h),
          rr = R * (0.62 + r() * 0.42),
          p = V(x + Math.cos(w) * s * rr, y + h * rr * q, z + Math.sin(w) * s * rr),
          d = V(r() - 0.5, r() - 0.5, r() - 0.5),
          sz = (lite ? 1.05 : 0.62) * R * (0.8 + r() * 0.5) + 0.03;
        seat(p, d, V(r() - 0.5, r() * 0.8 + 0.2, r() - 0.5), sz, m);
        const l = clamp((h + 1) * 0.5 * 0.75 + r() * 0.3);
        B.add(quad, m, l < 0.5 ? a.clone().lerp(b, l * 2) : b.clone().lerp(c, (l - 0.5) * 2), {
          from: o,
          k: 0.86,
          rect: Q[k.s],
        });
      }
    }
    if (vine)
      for (let i = 0; i < (lite ? 8 : 80); i++) {
        const t = r(),
          w = r() * TAU,
          p = T(t * 0.62);
        p.x += Math.cos(w) * 0.035;
        p.z += Math.sin(w) * 0.035;
        seat(
          p,
          V(Math.cos(w) * 0.4, -0.8, Math.sin(w) * 0.4),
          V(Math.cos(w), 0.5, Math.sin(w)),
          lite ? 0.13 : 0.062,
          m,
        );
        B.add(quad, m, col('#1f4a24').lerp(col('#4f8a3a'), r()), { from: T(t * 0.62), k: 0.8, rect: Q.broad });
      }
    return B.done();
  });
}
function banana(lite) {
  const B = new Baker(),
    r = rng(9),
    m = new THREE.Matrix4(),
    st = [
      [0, 0, 1],
      [0.13, 0.08, 0.72],
      [-0.11, 0.1, 0.55],
    ].slice(0, lite ? 1 : 3);
  for (const [x, z, s] of st) {
    B.limb(
      (t) => V(x + Math.sin(t * 2) * 0.01, t * 0.5 * s, z),
      0.042 * s,
      0.026 * s,
      lite ? 2 : 7,
      lite ? 5 : 9,
      col('#7d7a45'),
      col('#8ea653'),
      Q.bark,
    );
    const n = lite ? 6 : 9;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + x * 9,
        up = 1.25 - (i / n) * 0.95,
        L = (0.46 + r() * 0.1) * s,
        seg = lite ? 3 : 9,
        wd = 0.072 * s,
        p = [],
        u = [],
        f = [],
        c0 = V(x, 0.49 * s, z),
        dx = Math.cos(a),
        dz = Math.sin(a);
      for (let j = 0; j <= seg; j++) {
        const k = j / seg,
          w = wd * Math.sin(Math.PI * Math.min(1, 0.1 + k * 0.92)) ** 0.6 * (k < 0.12 ? 0.25 + k * 6 : 1),
          h = L * (k * Math.sin(up) * 1.15 - k * k * (1.0 - up * 0.28)),
          o = L * k * (Math.cos(up) * 0.7 + 0.42);
        for (const e of [-1, 0, 1]) {
          p.push(
            c0.x + dx * o - dz * e * w,
            c0.y + h + (e ? -0.12 : 0) * w + (e ? Math.sin(k * 30 + e) * 0.004 : 0),
            c0.z + dz * o + dx * e * w,
          );
          u.push(0.5 + e * 0.49, k);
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
      for (let i2 = 0; i2 < N.count; i2++) if (N.getY(i2) < 0) N.setXYZ(i2, -N.getX(i2), -N.getY(i2), -N.getZ(i2));
      B.add(g, m.identity(), col(i > n - 3 ? '#8f9a45' : '#5f9238').lerp(col('#8fbb4a'), r() * 0.5), {
        rect: Q.banana,
      });
    }
  }
  return B.done();
}
function palm(lite) {
  const B = new Baker(),
    r = rng(12),
    m = new THREE.Matrix4(),
    T = (t) => V(Math.sin(t * 1.3) * 0.06, t * 0.72, 0);
  B.limb(T, 0.026, 0.017, lite ? 2 : 10, lite ? 4 : 8, col('#7a6a52'), col('#94856a'), Q.bark, lite ? 0 : 0.08);
  const c = T(1),
    n = lite ? 7 : 17;
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996,
      up = 1.15 - (i / n) * 1.35,
      L = 0.36 + r() * 0.06,
      dx = Math.cos(a),
      dz = Math.sin(a),
      seg = lite ? 2 : 6,
      p = [],
      u = [],
      f = [];
    for (let j = 0; j <= seg; j++) {
      const k = j / seg,
        w = 0.075 * Math.sin(Math.PI * (0.16 + k * 0.8)),
        h = L * (k * Math.sin(up) - k * k * 0.85),
        o = L * k * (Math.cos(up) * 0.55 + 0.5);
      for (const e of [-1, 0, 1]) {
        p.push(c.x + dx * o - dz * e * w, c.y + h - Math.abs(e) * w * 0.55, c.z + dz * o + dx * e * w);
        u.push(0.5 + e * 0.46, 0.04 + k * 0.92);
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
    B.add(g, m.identity(), col('#2f6a2c').lerp(col('#7fa544'), r()), {
      from: V(c.x, c.y - 0.2, c.z),
      k: 0.5,
      rect: Q.banana,
    });
  }
  return B.done();
}

// ---- soil --------------------------------------------------------------------------------
// c: dark, middle, light. clod: lump size, crack, stone, sand: 0..1. h: colours of the layers from
// top to bottom.
export const SOILS = {
  Ferralsols: {
    n: 'Ferralsol',
    say: 'Old, deep and rusty red from iron.',
    c: ['#4c2015', '#83402a', '#ad6545'],
    clod: 0.55,
    stone: 0.04,
    h: ['#4f281a', '#8f4128', '#a24d2f', '#b26241'],
  },
  Nitisols: {
    n: 'Nitisol',
    say: 'Deep red clay with a shine. Coffee roots love it.',
    c: ['#4e1d12', '#87351f', '#b0523a'],
    clod: 0.85,
    stone: 0.03,
    h: ['#4a2016', '#86301c', '#8f3a22', '#a04a2e'],
  },
  Acrisols: {
    n: 'Acrisol',
    say: 'Acid and orange-red, with clay gathered below.',
    c: ['#5a3018', '#a3602f', '#cf9254'],
    clod: 0.5,
    stone: 0.08,
    h: ['#5b3a24', '#b5733c', '#b2532a', '#c98a55'],
  },
  Alisols: {
    n: 'Alisol',
    say: 'Acid clay in yellow and red.',
    c: ['#5b3a1c', '#a26a34', '#cfa05e'],
    clod: 0.6,
    stone: 0.08,
    h: ['#5b4028', '#b58145', '#b0602f', '#c4935a'],
  },
  Lixisols: {
    n: 'Lixisol',
    say: 'Red-brown, from places with long dry seasons.',
    c: ['#5a3420', '#9b6238', '#c99660'],
    clod: 0.4,
    stone: 0.1,
    h: ['#6b4a30', '#b07a48', '#a4552f', '#bd8a5a'],
  },
  Luvisols: {
    n: 'Luvisol',
    say: 'Brown and fertile, with clay washed down into it.',
    c: ['#3f2819', '#76502f', '#a87f52'],
    clod: 0.65,
    stone: 0.08,
    h: ['#4a3322', '#8c6238', '#7d4a2a', '#a8875c'],
  },
  Cambisols: {
    n: 'Cambisol',
    say: 'Young and brown, often with stones in it.',
    c: ['#3d291a', '#714c2e', '#a37d52'],
    clod: 0.6,
    stone: 0.35,
    h: ['#3f2c1e', '#7a5232', '#8d6640', '#a98b62'],
  },
  Andosols: {
    n: 'Andosol',
    say: 'Dark, airy and crumbly. Born from volcanic ash.',
    c: ['#1f1713', '#443228', '#75604c'],
    clod: 0.35,
    stone: 0.15,
    h: ['#33261f', '#5a4030', '#a3703a', '#d2b27c'],
    rock: '#3b3836',
  },
  Vertisols: {
    n: 'Vertisol',
    say: 'Dark clay that cracks open when it dries.',
    c: ['#191614', '#3a332d', '#665b4e'],
    clod: 0.9,
    crack: 1,
    stone: 0.03,
    h: ['#2a2522', '#3a332e', '#4a4138', '#75675a'],
  },
  Fluvisols: {
    n: 'Fluvisol',
    say: 'Laid down by rivers, one thin layer at a time.',
    c: ['#40301f', '#7a6040', '#b0946a'],
    clod: 0.35,
    stone: 0.12,
    sand: 0.4,
    h: ['#5a4630', '#a58a60', '#6f5838', '#b8a07a'],
    bands: 1,
  },
  Gleysols: {
    n: 'Gleysol',
    say: 'Often wet, so it turns grey and blue below.',
    c: ['#2a2620', '#554d40', '#837a68'],
    clod: 0.5,
    stone: 0.04,
    h: ['#3a332a', '#6f6a5c', '#7f8a86', '#8f9a98'],
  },
  Leptosols: {
    n: 'Leptosol',
    say: 'A thin skin of soil over solid rock.',
    c: ['#43311f', '#7c6243', '#b39a74'],
    clod: 0.4,
    stone: 0.95,
    h: ['#4a3826', '#8f7a5c', '#a49a88', '#b5ada0'],
    thin: 1,
  },
  Regosols: {
    n: 'Regosol',
    say: 'Loose young ground with few layers yet.',
    c: ['#4e3a25', '#8b6d49', '#bfa37a'],
    clod: 0.35,
    stone: 0.45,
    sand: 0.4,
    h: ['#7a6040', '#9a7d56', '#a58a64', '#b39a78'],
  },
  Arenosols: {
    n: 'Arenosol',
    say: 'Sandy and loose. Water runs straight through.',
    c: ['#7a5b38', '#bb935f', '#e0c394'],
    clod: 0.1,
    stone: 0.05,
    sand: 1,
    h: ['#9a7a52', '#cda671', '#d9b583', '#e2c79c'],
  },
  Calcisols: {
    n: 'Calcisol',
    say: 'Pale and dusty dry-land soil, rich in lime.',
    c: ['#6a5136', '#a98a62', '#d6c09a'],
    clod: 0.45,
    stone: 0.6,
    sand: 0.3,
    h: ['#8a6d4a', '#b89a70', '#e3d8c2', '#d2bd98'],
  },
  Histosols: {
    n: 'Histosol',
    say: 'Peat: soil made of old plants.',
    c: ['#120d0a', '#2a1d14', '#4d3828'],
    clod: 0.3,
    stone: 0,
    h: ['#1a120d', '#2b1c13', '#38261a', '#4a3828'],
  },
  Phaeozems: {
    n: 'Phaeozem',
    say: 'Dark and rich from centuries of grass and leaves.',
    c: ['#1d1610', '#3f2f22', '#6b543e'],
    clod: 0.55,
    stone: 0.05,
    h: ['#241a13', '#3c2b1f', '#6f5238', '#a3855e'],
  },
  Kastanozems: {
    n: 'Kastanozem',
    say: 'Chestnut brown, from dry grassland.',
    c: ['#33231a', '#654630', '#977552'],
    clod: 0.5,
    stone: 0.08,
    h: ['#3d2a1e', '#6b4a31', '#a3835c', '#cdb58c'],
  },
  Planosols: {
    n: 'Planosol',
    say: 'A pale layer on top of tight clay.',
    c: ['#4a3a29', '#82705a', '#b3a48c'],
    clod: 0.5,
    stone: 0.05,
    h: ['#5a4a38', '#b8ab94', '#7d6248', '#94795c'],
  },
  Plinthosols: {
    n: 'Plinthosol',
    say: 'So rich in iron that it sets like brick.',
    c: ['#54220f', '#96451f', '#c7743c'],
    clod: 0.6,
    stone: 0.35,
    h: ['#5c3420', '#a5562c', '#b8421f', '#cf9a5c'],
    rock: '#7a3018',
  },
};
export function soilPaint(key) {
  return once('soil' + key, () => {
    const S = SOILS[key] || SOILS.Cambisols,
      n = 512,
      h = new Float32Array(n * n),
      c = cv(n),
      x = c.getContext('2d'),
      im = x.createImageData(n, n),
      [a, b, d] = S.c.map((q) => {
        const k = new THREE.Color(q);
        k.convertLinearToSRGB();
        return [k.r, k.g, k.b];
      }),
      rk = (() => {
        const k = new THREE.Color(S.rock || '#9b9084');
        k.convertLinearToSRGB();
        return [k.r, k.g, k.b];
      })(),
      cl = S.clod,
      sand = S.sand || 0;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const u = i / n,
          v = j / n,
          o = j * n + i,
          big = fbm(u * 5, v * 5, 5, 11, 4),
          wx = u + (big - 0.5) * 0.06,
          wy = v + (noise(u * 9, v * 9, 9, 31) - 0.5) * 0.05,
          A = cells(wx * 13, wy * 13, 13, 2),
          B2 = cells(wx * 34, wy * 34, 34, 6),
          g = noise(u * 180, v * 180, 180, 7),
          lump = clamp(1 - A[0] * 1.25) * (0.35 + A[2] * 0.65),
          crumb = clamp(1 - B2[0] * 1.2) * (0.3 + B2[2] * 0.7);
        let H = big * 0.55 + (lump * 0.75 + crumb * 0.42) * (0.25 + cl * 0.75) + g * (0.07 + sand * 0.1),
          L = big * 0.38 + lump * 0.34 * (0.4 + cl * 0.6) + crumb * 0.22 + g * 0.16 + sand * 0.12,
          st = 0;
        if (S.crack) {
          const K = cells(wx * 5.2, wy * 5.2, 5, 21),
            e = K[1] - K[0],
            q = 1 - smooth(0.02, 0.1, e);
          H -= q * 1.5;
          L = L * (1 - q * 0.9) + K[2] * 0.1;
        }
        if (S.stone) {
          const K = cells(u * 17, v * 17, 17, 41);
          if (K[2] < S.stone * 0.62) {
            const q = smooth(
              0.4,
              0.3,
              K[0] * (0.75 + (K[2] / S.stone) * 0.8) +
                (noise(u * 48, v * 48, 48, 4) - 0.5) * 0.26 +
                (noise(u * 110, v * 110, 110, 14) - 0.5) * 0.1,
            );
            if (q > 0) {
              H = lerp(H, 0.75 + (1 - K[0]) * 0.7 + g * 0.1, q);
              st = q * (0.55 + K[2] * 0.6 + g * 0.15);
            }
          }
        }
        h[o] = H;
        L = clamp(L);
        const p =
            L < 0.5
              ? [0, 1, 2].map((k) => lerp(a[k], b[k], L * 2))
              : [0, 1, 2].map((k) => lerp(b[k], d[k], (L - 0.5) * 2)),
          w = clamp(st);
        for (let k = 0; k < 3; k++) im.data[o * 4 + k] = clamp(lerp(p[k], rk[k] * (0.72 + g * 0.4), w)) * 255;
        im.data[o * 4 + 3] = 255;
      }
    x.putImageData(im, 0, 0);
    return { S, map: texture(c, 1, 1), nor: texture(normals(h, n, n, 5.2, 1), 0, 1) };
  });
}
const sward = () =>
  once('sward', () => {
    const n = 512,
      c = cv(n),
      x = c.getContext('2d'),
      r = rng(77);
    x.fillStyle = '#4b5a26';
    x.fillRect(0, 0, n, n);
    const G = ['#4f6a2a', '#66803a', '#7a8f45', '#3f5626', '#97935a', '#587630', '#334820'];
    for (let i = 0; i < 9000; i++) {
      const px = r() * n,
        py = r() * n,
        a = r() * TAU,
        l = 7 + r() * 17;
      x.strokeStyle = G[Math.floor(r() * G.length)];
      x.lineWidth = 1 + r() * 1.5;
      for (const ox of [0, n, -n])
        for (const oy of [0, n, -n])
          if (px + ox > -24 && px + ox < n + 24 && py + oy > -24 && py + oy < n + 24) {
            x.beginPath();
            x.moveTo(px + ox, py + oy);
            x.quadraticCurveTo(
              px + ox + Math.cos(a) * l * 0.5,
              py + oy + Math.sin(a) * l * 0.5 - 3,
              px + ox + Math.cos(a) * l,
              py + oy + Math.sin(a) * l,
            );
            x.stroke();
          }
    }
    return texture(c, 1, 1);
  });
// soil with grass growing over it where aG is high; aD darkens hollows and damp ground
export function groundMaterial(key, scale = 0.42) {
  const P = soilPaint(key),
    m = new THREE.MeshStandardMaterial({
      map: P.map,
      normalMap: P.nor,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughness: 0.96,
    });
  m.onBeforeCompile = (s) => {
    s.uniforms.uGrass = { value: sward() };
    s.uniforms.uDry = season.dry;
    s.uniforms.uWet = season.wet;
    s.uniforms.uTint = season.tint;
    s.vertexShader =
      'attribute float aG;attribute float aD;varying float vG;varying float vD;varying vec2 vP;\n' +
      s.vertexShader.replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>\n vG=aG;vD=aD;vP=position.xz*${scale.toFixed(3)};`,
      );
    s.fragmentShader =
      'uniform sampler2D uGrass;uniform float uDry,uWet;uniform vec3 uTint;varying float vG;varying float vD;varying vec2 vP;float gM;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `vec4 s1=texture2D(map,vMapUv),s2=texture2D(map,vMapUv.yx*.31+.37),s3=texture2D(map,vMapUv*3.1); vec3 so=mix(s1.rgb,s2.rgb,.42)*mix(vec3(1.),s3.rgb/max(.05,dot(s3.rgb,vec3(.3333)))*.34*(.6+dot(s3.rgb,vec3(1.))),.35)*1.25; vec3 gr=texture2D(uGrass,vP*2.1).rgb; vec3 g2=texture2D(uGrass,vP*.37).rgb; float lum=dot(s1.rgb,vec3(.33));
 gM=smoothstep(.42,.62,vG+(dot(gr,vec3(.33))-.10)*1.6-(lum-.12)*.6); so*=uTint*(1.-.34*uWet); vec3 gg=mix(gr,g2,.35)*1.35; gg=mix(gg,vec3(1.,.77,.39)*dot(gg,vec3(.35,.55,.1))*1.75,uDry*.88)*(1.-.10*uWet); diffuseColor.rgb*=mix(so,gg,gM)*vD;`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n roughnessFactor*=1.-.42*uWet*(1.-gM);',
        )
        .replace(
          '#include <normal_fragment_maps>',
          'vec3 nK=normal;\n#include <normal_fragment_maps>\n normal=normalize(mix(normal,nK,gM*.65));',
        );
  };
  m.customProgramCacheKey = () => 'ground' + scale;
  return m;
}
// lumps, stones, fallen leaves and grass that stand proud of the ground
export function litter(key, spots, F) {
  // spots: {clod, stone, leaf, tuft}: arrays of [x, y, z, size]
  const S = SOILS[key] || SOILS.Cambisols,
    P = soilPaint(key),
    g = new THREE.Group(),
    m = new THREE.Matrix4(),
    e = new THREE.Euler(),
    q = new THREE.Quaternion(),
    r = rng(17),
    rough = (s, k) =>
      once('lump' + s, () => {
        const a = new THREE.IcosahedronGeometry(1, 2),
          p = a.attributes.position,
          d = {};
        for (let i = 0; i < p.count; i++) {
          const w = [p.getX(i), p.getY(i), p.getZ(i)],
            id = w.map((v) => v.toFixed(3)).join();
          d[id] ??= 1 + (h2(Math.round(w[0] * 9), Math.round(w[1] * 9 + w[2] * 31), s) - 0.5) * k;
          p.setXYZ(i, ...w.map((v, n) => v * d[id] * (n === 1 ? 0.68 : 1)));
        }
        a.computeVertexNormals();
        return a;
      });
  const put = (geo, mat, L, f) => {
    if (!L?.length) return;
    const o = new THREE.InstancedMesh(geo, mat, L.length);
    L.forEach((a, i) => f(o, a, i));
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    g.add(o);
  };
  const spin = (o, a, i, flat, sink) => {
      e.set(flat ? (r() - 0.5) * 0.3 : r() * 6, r() * TAU, flat ? (r() - 0.5) * 0.3 : r() * 6);
      q.setFromEuler(e);
      m.compose(V(a[0], a[1] + a[3] * sink, a[2]), q, V(a[3] * (0.8 + r() * 0.5), a[3] * (0.7 + r() * 0.4), a[3]));
      o.setMatrixAt(i, m);
    },
    [a, b, c] = S.c.map(col);
  put(
    rough(4, 0.55),
    new THREE.MeshStandardMaterial({ map: P.map, normalMap: P.nor, roughness: 1 }),
    spots.clod,
    (o, s, i) => {
      spin(o, s, i, 0, 0.25);
      o.setColorAt(i, col('#ffffff').multiplyScalar(1.0 + r() * 0.5));
    },
  );
  put(rough(9, 0.34), new THREE.MeshStandardMaterial({ roughness: 0.9 }), spots.stone, (o, s, i) => {
    spin(o, s, i, 1, 0.3);
    o.setColorAt(
      i,
      col(S.rock || '#9b9084')
        .multiplyScalar(0.75 + r() * 0.55)
        .lerp(b, 0.22),
    );
  });
  if (F) {
    const p = leafPaint(F.sp),
      D = ['#7a4f28', '#9a6a34', '#5c3a20', '#b08a4a', '#6e5a2c'];
    put(
      blade(F.W, 2, 5, { fold: 0.7, bend: 0.45, wave: 0.05 }),
      new THREE.MeshStandardMaterial({ map: p.map, normalMap: p.nor, roughness: 0.85, side: 2 }),
      spots.leaf,
      (o, s, i) => {
        e.set(-1.35 + (r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.8, 'YXZ');
        q.setFromEuler(e);
        m.compose(V(s[0], s[1] + 0.022, s[2]), q, V(s[3], s[3], s[3]));
        o.setMatrixAt(i, m);
        o.setColorAt(i, col(D[Math.floor(r() * D.length)]).multiplyScalar(0.8 + r() * 0.5));
      },
    );
  }
  put(
    once('tuft', () => {
      const B = new Baker(),
        k = rng(3),
        t = blade(0.045, 1, 3, { fold: 0, bend: 0.5, wave: 0, tip: 0.8 });
      for (let i = 0; i < 9; i++) {
        const a = k() * TAU;
        seat(
          V(Math.cos(a) * 0.1 * k(), 0, Math.sin(a) * 0.1 * k()),
          V(Math.cos(a) * 0.42, 1, Math.sin(a) * 0.42),
          V(-Math.cos(a), 0.4, -Math.sin(a)),
          0.6 + k() * 0.5,
          m,
        );
        B.add(t, m, col('#48682a').lerp(col('#8b9a4e'), k()), { uv: [0.5, 0.01], from: V(0, -1, 0), k: 0.7 });
      }
      return B.done();
    }),
    leafy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: 2 }), { bent: 1, grass: 1 }),
    spots.tuft,
    (o, s, i) => {
      m.compose(V(s[0], s[1] - 0.01, s[2]), q.setFromAxisAngle(UP, r() * TAU), V(s[3], s[3] * (0.7 + r() * 0.6), s[3]));
      o.setMatrixAt(i, m);
    },
  );
  return g;
}
// a cut face through the ground: layer colours, stones and roots by depth. E: [x, z, topY] along
// the edge
export function cutFace(E, bottom, key, seed = 1, rows = 26, tone = null) {
  // tone: how the earth of this very place differs from the usual colour of its soil; it fades away
  // with depth
  const S = SOILS[key] || SOILS.Cambisols,
    P = soilPaint(S.crack ? 'Nitisols' : S.thin ? 'Regosols' : key),
    H = S.h.map(col),
    p = [],
    c = [],
    u = [],
    f = [],
    B = S.thin ? [0.07, 0.16, 0.3] : [0.13, 0.4, 0.74],
    q = col('#fff');
  let s = 0;
  E.forEach(([x, z, y], n) => {
    if (n) s += Math.hypot(x - E[n - 1][0], z - E[n - 1][1]);
    const a = E[Math.max(0, n - 1)],
      b = E[Math.min(E.length - 1, n + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      nx = -(b[1] - a[1]) / l,
      nz = (b[0] - a[0]) / l;
    for (let k = 0; k <= rows; k++) {
      const d = (k / rows) ** 1.25,
        w = d + (fbm(s * 0.55 + 9, d * 2 + 5, 64, seed, 3) - 0.5) * 0.2 * Math.min(1, d * 8),
        i = w < B[0] ? 0 : w < B[1] ? 1 : w < B[2] ? 2 : 3,
        e = i ? smooth(B[i - 1], B[i - 1] + 0.05, w) : 1;
      q.copy(H[Math.max(0, i - 1)]).lerp(H[i], e);
      if (tone) {
        const f = (1 - smooth(B[1], B[2] + 0.12, w)) * 0.85;
        q.r *= lerp(1, tone.r, f);
        q.g *= lerp(1, tone.g, f);
        q.b *= lerp(1, tone.b, f);
      }
      if (S.bands) q.multiplyScalar(0.86 + 0.26 * Math.sin(w * 62));
      q.multiplyScalar(1.5 + (fbm(s * 2.1, d * 9, 64, seed + 3, 3) - 0.5) * 0.6);
      const o = (fbm(s * 1.3, d * 6, 64, seed + 7, 3) - 0.5) * 0.12 * Math.min(1, k / 2);
      p.push(x + nx * o, lerp(y, bottom, d), z + nz * o);
      u.push(s * 0.42, d * 1.1);
      c.push(q.r, q.g, q.b);
    }
    if (n)
      for (let k = 0; k < rows; k++) {
        const o = (n - 1) * (rows + 1) + k,
          t = o + rows + 1;
        f.push(o, o + 1, t, t, o + 1, t + 1);
      }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.setIndex(f);
  g.computeVertexNormals();
  const grey = once('grey' + key, () => {
      const a = P.map.image,
        b = cv(a.width),
        x = b.getContext('2d'),
        im = a.getContext('2d').getImageData(0, 0, a.width, a.height),
        d = im.data;
      let m = 0;
      for (let i = 0; i < d.length; i += 4) m += d[i] + d[i + 1] + d[i + 2];
      m /= (d.length / 4) * 3;
      for (let i = 0; i < d.length; i += 4) {
        const l = clamp((d[i] + d[i + 1] + d[i + 2]) / 3 / m, 0.35, 1.6) * 158;
        d[i] = d[i + 1] = d[i + 2] = l;
      }
      x.putImageData(im, 0, 0);
      return texture(b, 0, 1);
    }),
    m = new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        map: grey,
        normalMap: P.nor,
        normalScale: new THREE.Vector2(1.1, 1.1),
        roughness: 0.96,
        side: 2,
      }),
    );
  m.castShadow = m.receiveShadow = true;
  return m;
}
export { Baker, blade, V, col, fbm, h2, seat, once, Q, ballOf, tuffet };

// a small bush for maps and pictures, one unit tall
export const tinyBush = (sp = 'arabica', lod = 2) =>
  once('tiny' + sp + lod, () => {
    const F = {
        ...SPECIES[sp],
        S: SYSTEM.mixed,
        stems: sp === 'liberica' ? 1 : 2,
        lean: 0.16,
        fill: 0.9,
        tip: '#9cc44e',
      },
      g = bushGeometry(F, 5, 'bloom', lod);
    g.scale(1 / F.H, 1 / F.H, 1 / F.H);
    if (lod > 1) {
      const c = g.attributes.color;
      for (let i = 0; i < c.count; i++) {
        const r = c.getX(i),
          G = c.getY(i),
          b = c.getZ(i),
          k = r > G ? 1.25 : 1.75;
        c.setXYZ(i, Math.min(1, r * k), Math.min(1, G * k), Math.min(1, b * k));
      }
    }
    return g;
  });
export const tinyMaterial = () =>
  leafy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: 2 }), { bent: 1 });
// one branch, spread out as a botanist would press it: paired leaves and, where o.bloom is set,
// white flowers at the joints. About 2.4 units tall, facing +z
export function branch(o = {}) {
  const sp = o.sp || 'arabica',
    F = { ...SPECIES[sp], ...(o.F || {}) },
    r = rng(o.seed || 7),
    g = new THREE.Group(),
    paint = leafPaint(sp),
    lm = new THREE.MeshPhysicalMaterial({
      map: paint.map,
      normalMap: paint.nor,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.42,
      clearcoat: 0.4,
      clearcoatRoughness: 0.35,
      side: 2,
    }),
    m = new THREE.Matrix4(),
    W = new Baker(),
    lean = o.lean ?? 0.55,
    P = (k) =>
      V(
        -lean * 0.95 + k * lean * 1.9 + Math.sin(k * 3) * 0.1,
        -1.15 + k * 2.2 - Math.sin(k * 3.1) * 0.05,
        Math.sin(k * 5) * 0.05,
      ),
    N = o.nodes || 6,
    big = (((o.leaf || 1) * F.W) / 0.195) * 0.5 + 0.5;
  W.limb(P, 0.042, 0.016, 40, 9, barkMid, barkNew, [0, 0, 0.5, 0.9], 0.08);
  const L = [],
    fl = [];
  for (let i = 0; i <= N; i++) {
    const k = 0.1 + (i / N) * 0.9,
      p = P(k),
      ax = P(Math.min(1, k + 0.04))
        .sub(P(k - 0.04))
        .normalize(),
      sd = V(ax.y, -ax.x, 0),
      last = i === N,
      s = (last ? 0.6 : lerp(1.0, 0.72, k)) * (o.leaf || 1) * (0.92 + r() * 0.16);
    for (const q of [-1, 1]) {
      if (!last && r() < (o.gap ?? 0.06)) continue;
      const d = sd
        .clone()
        .multiplyScalar(q * (last ? 0.55 : 1))
        .addScaledVector(ax, last ? 1 : 0.42 + r() * 0.22)
        .add(V(0, -0.16 * (1 - k), (i % 2 ? 0.22 : -0.12) + r() * 0.1));
      L.push([
        p.clone().addScaledVector(sd, q * 0.03),
        d,
        V(-q * 0.22 + (r() - 0.5) * 0.3, 0.22, 1),
        s,
        last || (i === N - 1 && F.tip),
      ]);
      const st = P(k).addScaledVector(sd, q * 0.05);
      W.limb((t) => p.clone().lerp(st, t), 0.014, 0.01, 2, 5, barkNew, barkNew);
    }
    if (last) {
      L.push([p, ax.clone().add(V(0.08, 0, 0.1)), V(0.1, 0, 1), s * 0.72, 1]);
      continue;
    }
    if (o.bloom && k > 0.02 && k < (o.bloom === 2 ? 0.92 : 0.8))
      for (let j = 0; j < (o.stars || 7); j++) {
        const a = j * 2.4,
          d = V(Math.cos(a), Math.sin(a) * 0.7, 0.75).normalize();
        fl.push([p.clone().addScaledVector(d, 0.07 + r() * 0.04), d]);
      }
  }
  const lo = new THREE.InstancedMesh(
    blade(F.W * (o.wide || 1), 8, 34, {
      fold: 0.2,
      bend: 0.16,
      wave: o.wave ?? 0.013,
      tip: F.sp === 'liberica' ? 0.25 : 0.55,
    }),
    lm,
    L.length,
  );
  L.forEach(([p, d, n, s, tip], i) => {
    seat(p, d, n, s, m);
    lo.setMatrixAt(i, m);
    lo.setColorAt(
      i,
      tip && F.tip
        ? col(F.tip).lerp(col(F.tone[2]), 0.25)
        : col(F.tone[1])
            .lerp(col(r() < 0.5 ? F.tone[0] : F.tone[2]), 0.15 + r() * 0.4)
            .multiplyScalar(1.25),
    );
  });
  lo.castShadow = lo.receiveShadow = true;
  g.add(lo);
  const wood = new THREE.Mesh(W.done(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
  wood.castShadow = true;
  g.add(wood);
  if (fl.length) {
    const s = new THREE.InstancedMesh(
      star(5),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: 2 }),
      fl.length,
    );
    fl.forEach(([p, d], i) => {
      seat(p, d, V(r() - 0.5, r() - 0.5, r()), (o.star || 0.21) * (0.85 + r() * 0.3), m);
      s.setMatrixAt(i, m);
    });
    g.add(s);
  }
  return g;
}
// one leaf by itself, laid on the sheet: its face, or its paler back. One unit long, growing along
// +y
export function pressed(sp = 'arabica', back = false, wide = 1) {
  const F = SPECIES[sp] || SPECIES.arabica,
    p = leafPaint(sp),
    g = new THREE.Group(),
    m = new THREE.MeshPhysicalMaterial({
      map: p.map,
      normalMap: p.nor,
      normalScale: new THREE.Vector2(back ? -0.8 : 0.8, 0.8),
      color: back ? col(F.tone[2]).lerp(col('#d9e3b8'), 0.45) : col(F.tone[1]).multiplyScalar(1.3),
      roughness: back ? 0.8 : 0.42,
      clearcoat: back ? 0 : 0.4,
      clearcoatRoughness: 0.35,
      side: 2,
    }),
    o = new THREE.Mesh(
      blade(F.W * wide, 12, 48, { fold: 0.16, bend: 0.07, wave: 0.012, tip: sp === 'liberica' ? 0.25 : 0.55 }),
      m,
    ),
    B = new Baker();
  if (back) o.scale.z = -1;
  B.limb((t) => V(Math.sin(t * 2) * 0.006, -0.085 + t * 0.1, 0.002), 0.014, 0.009, 5, 8, barkNew, col('#a9bf6a'));
  const st = new THREE.Mesh(B.done(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
  o.castShadow = st.castShadow = true;
  g.add(o, st);
  return g;
}
// one coffee flower, large: white petals round a slim tube, with pale stamens between them. About
// two units across, facing +z
export function flower(n = 5, seed = 1) {
  const B = new Baker(),
    m = new THREE.Matrix4(),
    r = rng(seed),
    pt = blade(0.215, 8, 22, { fold: 0.2, bend: 0.34, wave: 0.01, tip: 0.3 }),
    w = col('#fffdf5'),
    cream = col('#efe6c4'),
    gold = col('#d2ab62');
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.3 + (r() - 0.5) * 0.14;
    seat(
      V(Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0.02),
      V(Math.cos(a), Math.sin(a), 0.2 + r() * 0.1),
      V(0, 0, 1),
      0.96 + r() * 0.08,
      m,
    );
    B.add(pt, m, w, { uv: [0.5, 0.01], shade: (v) => 0.8 + 0.2 * smooth(0.06, 0.55, Math.hypot(v.x, v.y)) });
  }
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU + 0.3 + (r() - 0.5) * 0.2,
      x = Math.cos(a),
      y = Math.sin(a),
      k = 0.4 + r() * 0.08;
    B.limb((t) => V(x * (0.07 + k * t * t), y * (0.07 + k * t * t), 0.04 + 0.34 * t), 0.017, 0.012, 7, 6, cream, w);
    B.limb(
      (t) => V(x * (0.07 + k + (t - 0.5) * 0.22), y * (0.07 + k + (t - 0.5) * 0.22), 0.385 + (t - 0.5) * 0.12),
      0.03,
      0.014,
      5,
      6,
      gold,
      cream,
    );
  }
  B.limb((t) => V(0, 0, 0.02 + t * 0.44), 0.022, 0.016, 5, 6, cream, w);
  for (const s of [-1, 1]) B.limb((t) => V(s * 0.07 * t, 0.03 * t, 0.46 + t * 0.1), 0.015, 0.007, 4, 5, w, w);
  B.limb((t) => V(0, -0.05 * t, -0.72 * t), 0.085, 0.06, 8, 10, col('#f6f3dc'), col('#c9d69a'));
  const o = new THREE.Mesh(
    B.done(),
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.62,
      side: 2,
      emissive: '#fffdf0',
      emissiveIntensity: 0.05,
    }),
  );
  o.castShadow = o.receiveShadow = true;
  return o;
}
// the flowers as they sit on the wood: a piece of the branch with one pair of leaves, and in their
// axils a cluster of open flowers and slim buds. About three units wide, facing +z
export function posy(sp = 'arabica', seed = 1) {
  const F = SPECIES[sp] || SPECIES.arabica,
    r = rng(seed * 7 + 3),
    g = new THREE.Group(),
    B = new Baker(),
    n = sp === 'arabica' ? 5 : 6,
    k = 0.37,
    Z = V(0, 0, 1),
    base = V(0, 0, 0.06);
  B.limb((t) => V(Math.sin(t * 3) * 0.05, -1.25 + t * 2.35, -0.02), 0.085, 0.052, 14, 9, barkNew, col('#93a85c'));
  for (const s of [-1, 1]) {
    const l = pressed(sp, false, 1);
    l.position.set(s * 0.06, -0.06, -0.04);
    l.rotation.z = -s * (1.72 + r() * 0.2);
    l.scale.setScalar(1.52 * (F.W > 0.4 ? 0.95 : 1));
    g.add(l);
    const y = pressed(sp, false, 0.9);
    y.position.set(s * 0.03, 1.02, 0);
    y.rotation.z = -s * (0.42 + r() * 0.2);
    y.scale.setScalar(0.62);
    g.add(y);
  }
  const dirs = [[0, 0.06, 0.8]];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.55 + (r() - 0.5) * 0.22;
    dirs.push([Math.cos(a) * 0.67, Math.sin(a) * 0.6, 0.28 + r() * 0.12]);
  }
  for (const [i, d] of dirs.entries()) {
    const e = V(...d).add(base),
      f = flower(n, seed * 3 + i),
      D = V(d[0], d[1], d[2] + 0.55).normalize();
    f.position.copy(e);
    f.quaternion.setFromUnitVectors(Z, D).multiply(new THREE.Quaternion().setFromAxisAngle(Z, r() * TAU));
    f.scale.setScalar(k * (i ? 0.94 + r() * 0.12 : 1.04));
    g.add(f);
    const q = e.clone().addScaledVector(D, -0.7 * k);
    B.limb((t) => base.clone().multiplyScalar(0.6).lerp(q, t), 0.034, 0.026, 5, 7, col('#a9bf6a'), col('#eef0d2'));
  }
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) / 4) * TAU + 0.3 + (r() - 0.5) * 0.4,
      x = Math.cos(a),
      y = Math.sin(a),
      L = 0.92 + r() * 0.16;
    B.limb(
      (t) => V(x * L * t, y * L * 0.92 * t, 0.05 + 0.2 * Math.sin(t * 2)),
      0.026,
      0.03,
      7,
      7,
      col('#a9bf6a'),
      col('#f4f1dc'),
    );
    for (const [a, b, p, q] of [
      [0, 0.13, 0.03, 0.062],
      [0.13, 0.22, 0.062, 0.055],
      [0.22, 0.36, 0.055, 0.008],
    ])
      B.limb(
        (t) => {
          const e = a + (b - a) * t;
          return V(x * (L + e), y * (L * 0.92 + e), 0.23 + e * 0.1);
        },
        p,
        q,
        4,
        9,
        col('#f7f3dc'),
        col('#fffdf5'),
      );
  }
  const m = new THREE.Mesh(B.done(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }));
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return g;
}
export { SPECIES, star, leafPaint };
