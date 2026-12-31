// Every pot, mill and cup in the game, built from code. One unit is roughly 6 cm.
import { THREE, clamp, smooth, rng, GLSL, C } from '../engine/core.js';
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

// ---- materials
const P = (o) => new THREE.MeshPhysicalMaterial(o),
  defs = {
    copper: () => P({ color: '#b0643a', metalness: 1, roughness: 0.31 }),
    brass: () => P({ color: '#b98c4e', metalness: 1, roughness: 0.33 }),
    steel: () => P({ color: '#c4c2ba', metalness: 0.68, roughness: 0.22 }),
    alu: () => P({ color: '#b2aea4', metalness: 0.6, roughness: 0.38 }),
    iron: () => P({ color: '#3b3a3c', metalness: 0.7, roughness: 0.55 }),
    black: () => rough(P({ color: '#231b18', roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.5 }), 0.35),
    clay: () => rough(P({ color: '#8f4c30', roughness: 0.88 }), 0.45),
    stone: () => rough(P({ color: '#77716b', roughness: 0.95 }), 0.7),
    porcelain: () => P({ color: '#f4ecda', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04 }),
    wood: () => grain(P({ color: '#a06a3c', roughness: 0.6 })),
    dark: () => grain(P({ color: '#5a351f', roughness: 0.6 })),
    plastic: () => P({ color: '#1d1c1e', roughness: 0.35, clearcoat: 0.4 }),
    red: () => P({ color: '#8c2f22', roughness: 0.22, clearcoat: 1 }),
    blue: () => P({ color: '#3b5a6a', roughness: 0.25, clearcoat: 1 }),
    green: () => P({ color: '#46683b', roughness: 0.25, clearcoat: 1 }),
    cloth: () => rough(P({ color: '#efe2c4', roughness: 1, side: 2 }), 0.25),
    stained: () => rough(P({ color: '#9a6a3d', roughness: 1, side: 2 }), 0.5),
    paper: () => P({ color: '#f6f1e4', roughness: 0.95, side: 2 }),
    glass: () => {
      const g = P({ color: '#d5e9ec', transparent: true, opacity: 1, roughness: 0.03, side: 2, depthWrite: false });
      g.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `#include <opaque_fragment>
  { float f = 1. - abs(dot(normalize(normal), normalize(vViewPosition))), h = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); gl_FragColor.a = clamp(.045 + .62 * pow(f, 2.6) + .5 * smoothstep(1.25, 2.4, h), 0., .9); }`,
        );
      };
      g.customProgramCacheKey = () => 'glass';
      return g;
    },
    smoke: () => P({ color: '#6d6a70', transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false }),
    coffee: () => P({ color: '#2b1307', roughness: 0.2, specularIntensity: 0.42, specularColor: '#d08a4e' }),
    milk: () => P({ color: '#fbf1dd', roughness: 0.3, clearcoat: 0.6 }),
    condensed: () => P({ color: '#f3dcae', roughness: 0.2, clearcoat: 1 }),
    water: () => P({ color: '#bfe0e6', transparent: true, opacity: 0.45, roughness: 0.02, depthWrite: false }),
    grounds: () => rough(P({ color: '#3a1d0e', roughness: 1 }), 0.8),
    sand: () => rough(P({ color: '#d9b67c', roughness: 1 }), 0.5),
    ember: () => {
      const m = new THREE.MeshStandardMaterial({
        color: '#2b0f08',
        emissive: '#e8430c',
        emissiveIntensity: 1.25,
        roughness: 1,
        flatShading: true,
      });
      inject(m, '', 'float eg=fbm(vQ*7.+.3);', 'ember');
      const f = m.onBeforeCompile;
      m.onBeforeCompile = (s) => {
        f(s);
        s.fragmentShader = s.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(.06,1.35,smoothstep(.36,.62,eg));totalEmissiveRadiance.g*=mix(.5,1.5,smoothstep(.5,.7,eg));',
        );
      };
      return m;
    },
    leaf: () => P({ color: '#4a6b39', roughness: 0.45, side: 2 }),
    gourd: () => rough(P({ color: '#c98a45', roughness: 0.5, clearcoat: 0.4 }), 0.35),
  };
const cache = {};
export const mat = (n) => {
  if (!cache[n]) {
    cache[n] = defs[n]();
    cache[n].userData.shared = true;
  }
  return cache[n];
};
function inject(m, vary, body, key) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQ;' + vary + GLSL)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + body);
  };
  m.customProgramCacheKey = () => key;
  return m;
}
const rough = (m, a) =>
  inject(m, '', `diffuseColor.rgb*=${(1 - a * 0.5).toFixed(3)}+${a.toFixed(3)}*fbm(vQ*9.);`, 'r' + a);
const grain = (m) =>
  inject(m, '', 'float gr=fbm(vec3(vQ.x*3.,vQ.y*3.,vQ.z*22.)+fbm(vQ*2.)*1.5);diffuseColor.rgb*=.68+.62*gr;', 'g');

// ---- shape helpers
const mesh = (g, m, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, typeof m === 'string' ? mat(m) : m);
  o.position.set(x, y, z);
  o.castShadow = !o.material.transparent;
  o.receiveShadow = true;
  return o;
};
const G = (...c) => {
  const g = new THREE.Group();
  g.add(...c.flat());
  return g;
};
const curve = (p, n = 48) => new THREE.SplineCurve(p.map((a) => new THREE.Vector2(...a))).getPoints(n);
const lathe = (p, m, { soft = true, seg = 72, n = 56 } = {}) =>
  mesh(new THREE.LatheGeometry(soft ? curve(p, n) : p.map((a) => new THREE.Vector2(...a)), seg), m);
const cyl = (r1, r2, h, m, x = 0, y = 0, z = 0, seg = 48, open = false) =>
  mesh(new THREE.CylinderGeometry(r1, r2, h, seg, 1, open), m, x, y + h / 2, z);
const box = (w, h, d, m, x = 0, y = 0, z = 0) => mesh(rbox(w, h, d, Math.min(w, h, d) * 0.16), m, x, y + h / 2, z);
const ring = (r, t, m, y = 0, x = 0, z = 0) => {
  const o = mesh(new THREE.TorusGeometry(r, t, 12, 64), m, x, y, z);
  o.rotation.x = Math.PI / 2;
  return o;
};
const ball = (r, m, x, y, z = 0) => mesh(new THREE.SphereGeometry(r, 32, 20), m, x, y, z);
const tube = (p, r, m, n = 40) =>
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((a) => V(...a))), n, r, 12), m);
function taper(p, r0, r1, m, sx = 1) {
  const c = new THREE.CatmullRomCurve3(p.map((a) => V(...a))),
    n = 30,
    g = new THREE.TubeGeometry(c, n, 1, 14),
    a = g.attributes.position,
    q = V(0, 0);
  for (let i = 0; i <= n; i++) {
    const o = c.getPointAt(i / n),
      r = r0 + ((r1 - r0) * i) / n;
    for (let j = 0; j <= 14; j++) {
      const k = i * 15 + j;
      q.fromBufferAttribute(a, k).sub(o).multiplyScalar(r);
      a.setXYZ(k, o.x + q.x, o.y + q.y, o.z + q.z * sx);
    }
  }
  g.computeVertexNormals();
  return mesh(g, m);
}
function rbox(w, h, d, r) {
  const s = new THREE.Shape(),
    x = w / 2 - r,
    y = h / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2);
  s.absarc(-x, y, r, Math.PI / 2, Math.PI);
  s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5);
  s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
  const b = r * 0.5,
    g = new THREE.ExtrudeGeometry(s, {
      depth: Math.max(0.001, d - 2 * b),
      bevelSize: b,
      bevelThickness: b,
      bevelSegments: 3,
      curveSegments: 6,
    });
  g.translate(0, 0, -d / 2 + b);
  return g;
}
// an open pot: outer profile, wall thickness, and its inner profile kept for the liquid inside
function pot(p, m, t = 0.05, o = {}) {
  const c = o.soft === false ? p.map((a) => new THREE.Vector2(...a)) : curve(p, 44),
    inn = c.filter((a) => a.y > p[0][1] + t).map((a) => new THREE.Vector2(Math.max(0.001, a.x - t), a.y));
  const g = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.001, p[0][1]),
      ...c,
      new THREE.Vector2(c.at(-1).x - t / 2, c.at(-1).y + t * 0.5),
      ...inn.slice().reverse(),
      new THREE.Vector2(0.001, p[0][1] + t),
    ],
    o.seg || 72,
  );
  const k = mesh(g, m);
  if (k.material.side === 0) {
    const from = k.material.uuid;
    k.material = k.material.clone();
    k.material.userData = { of: from };
    // remembers which material it is, so that handle and body change together
    k.material.onBeforeCompile = (typeof m === 'string' ? mat(m) : m).onBeforeCompile;
    k.material.customProgramCacheKey = (typeof m === 'string' ? mat(m) : m).customProgramCacheKey;
    k.material.side = 2;
  }
  k.userData.prof = inn.map((a) => [a.x, a.y]);
  if (inn[0].y > p[0][1] + t + 0.1) k.userData.prof.unshift([inn[0].x, p[0][1] + t]);
  return k;
}
export const radiusAt = (prof, y) => {
  for (let i = 1; i < prof.length; i++)
    if (prof[i][1] >= y) {
      const [a, b] = [prof[i - 1], prof[i]],
        k = clamp((y - a[1]) / (b[1] - a[1] || 1));
      return a[0] + (b[0] - a[0]) * k;
    }
  return prof.at(-1)[0];
};
const handle = (x, y0, y1, out, r, m) =>
  tube(
    [
      [x, y1],
      [x + out * 0.8, y1 + 0.04],
      [x + out, (y0 + y1) / 2],
      [x + out * 0.7, y0],
      [x - 0.02, y0 - 0.02],
    ].map((a) => [...a, 0]),
    r,
    m,
  );
const cupBody = (r, h, m = 'porcelain', t = 0.04) =>
  pot(
    [
      [r * 0.45, 0],
      [r * 0.52, 0.04],
      [r * 0.8, h * 0.3],
      [r * 0.97, h * 0.7],
      [r, h],
    ],
    m,
    t,
  );
const saucer = (r, m = 'porcelain') =>
  lathe(
    [
      [0, 0],
      [r * 0.5, 0],
      [r * 0.55, 0.03],
      [r * 0.8, 0.07],
      [r * 0.972, 0.132],
      [r * 0.994, 0.144],
      [r, 0.156],
      [r * 0.994, 0.168],
      [r * 0.972, 0.172],
      [r * 0.75, 0.1],
      [r * 0.5, 0.06],
      [0, 0.05],
    ],
    m,
    { soft: false },
  );
export function disc(r, m) {
  const o = mesh(new THREE.CircleGeometry(r, 64), m);
  o.rotation.x = -Math.PI / 2;
  o.castShadow = false;
  return o;
}
const flutes = (r1, r2, h, n, m) => {
  const g = new THREE.CylinderGeometry(r1, r2, h, n, 1).toNonIndexed();
  g.computeVertexNormals();
  return mesh(g, m);
};

// ---- the instruments. main = the part that holds the coffee
const main = (g, m, x = {}) => {
  g.userData.main = m;
  Object.assign(g.userData, x);
  return g;
};
export const MODELS = {
  cezve(m = 'copper') {
    const b = pot(
      [
        [0.62, 0],
        [0.74, 0.08],
        [0.8, 0.4],
        [0.62, 0.95],
        [0.5, 1.18],
        [0.58, 1.38],
        [0.7, 1.5],
      ],
      m,
      0.04,
    );
    return main(
      G(
        b,
        tube(
          [
            [0.5, 1.22, 0],
            [0.95, 1.34, 0],
            [1.6, 1.52, 0],
            [2.35, 1.72, 0],
          ],
          0.065,
          'dark',
        ),
        ring(0.52, 0.02, 'brass', 1.17),
        tube(
          [
            [0.44, 1.2, 0],
            [0.75, 1.27, 0],
          ],
          0.09,
          'brass',
        ),
      ),
      b,
    );
  },
  jebena() {
    const b = lathe(
      [
        [0, 0],
        [0.5, 0],
        [0.8, 0.18],
        [1.02, 0.65],
        [0.9, 1.1],
        [0.5, 1.5],
        [0.24, 1.78],
        [0.2, 2.25],
        [0.26, 2.5],
        [0.32, 2.56],
        [0.24, 2.54],
        [0.16, 2.3],
      ],
      'black',
    );
    const l = [0.62, 0.74, 1.32].map((y, i) => ring([1.02, 1.035, 0.7][i], 0.014, 'clay', y));
    return main(
      G(
        b,
        l,
        taper(
          [
            [0.78, 0.95, 0],
            [1.15, 1.35, 0],
            [1.4, 1.95, 0],
          ],
          0.2,
          0.075,
          'black',
        ),
        tube(
          [
            [-0.2, 2.2, 0],
            [-0.75, 2.15, 0],
            [-1.05, 1.6, 0],
            [-0.92, 0.95, 0],
          ],
          0.085,
          'black',
        ),
        ring(0.7, 0.13, 'wood', 0.02),
        mesh(new THREE.ConeGeometry(0.13, 0.34, 16), 'stained', 0, 2.68),
      ),
      b,
      { spout: V(1.42, 1.98), top: 2.6 },
    );
  },
  dallah() {
    const b = lathe(
      [
        [0, 0],
        [0.72, 0],
        [0.78, 0.05],
        [0.94, 0.42],
        [0.86, 0.8],
        [0.5, 1.35],
        [0.42, 1.6],
        [0.5, 1.82],
        [0.62, 1.95],
        [0.58, 1.97],
        [0, 1.97],
      ],
      'brass',
    );
    return main(
      G(
        b,
        lathe(
          [
            [0.6, 1.96],
            [0.5, 2.1],
            [0.28, 2.3],
            [0.1, 2.42],
            [0.07, 2.52],
            [0.12, 2.6],
            [0.04, 2.72],
            [0.03, 2.98],
            [0, 3],
          ],
          'brass',
        ),
        taper(
          [
            [0.42, 1.42, 0],
            [0.9, 1.55, 0],
            [1.3, 1.82, 0],
            [1.72, 2.2, 0],
          ],
          0.26,
          0.05,
          'brass',
          0.55,
        ),
        tube(
          [
            [-0.5, 1.85, 0],
            [-1.05, 1.95, 0],
            [-1.32, 1.5, 0],
            [-1.15, 0.85, 0],
            [-0.88, 0.55, 0],
          ],
          0.075,
          'brass',
        ),
        [0.3, 0.52, 1.12, 1.5].map((y, i) => ring([0.93, 0.945, 0.66, 0.47][i], 0.022, 'copper', y)),
      ),
      b,
      { spout: V(1.74, 2.22), top: 2 },
    );
  },
  finjan() {
    const b = pot(
      [
        [0.2, 0],
        [0.24, 0.03],
        [0.34, 0.2],
        [0.42, 0.42],
        [0.46, 0.56],
      ],
      'porcelain',
      0.03,
    );
    return main(G(b, ring(0.455, 0.014, 'brass', 0.56), ring(0.37, 0.01, 'red', 0.28)), b);
  },
  demitasse() {
    const b = cupBody(0.45, 0.62);
    b.position.y = 0.06;
    return main(G(b, saucer(0.85), handle(0.4, 0.22, 0.52, 0.26, 0.035, 'porcelain')), b);
  },
  mug() {
    const b = pot(
      [
        [0.52, 0],
        [0.58, 0.05],
        [0.6, 0.6],
        [0.6, 1.1],
      ],
      'blue',
      0.05,
    );
    return main(G(b, handle(0.58, 0.28, 0.88, 0.36, 0.06, 'blue'), ring(0.585, 0.025, 'porcelain', 1.12)), b);
  },
  claycup() {
    const b = pot(
      [
        [0.36, 0],
        [0.5, 0.1],
        [0.6, 0.4],
        [0.5, 0.75],
        [0.54, 0.98],
      ],
      'clay',
      0.05,
    );
    return main(G(b, handle(0.52, 0.25, 0.75, 0.32, 0.055, 'clay'), ring(0.6, 0.02, 'porcelain', 0.42)), b);
  },
  glass() {
    const b = pot(
      [
        [0.4, 0],
        [0.42, 0.08],
        [0.5, 0.7],
        [0.56, 1.35],
      ],
      'glass',
      0.035,
    );
    return main(G(b, cyl(0.4, 0.38, 0.08, 'glass')), b);
  },
  phin() {
    const g = pot(
        [
          [0.48, 0],
          [0.5, 0.1],
          [0.56, 0.8],
          [0.6, 1.2],
        ],
        'glass',
        0.035,
      ),
      t = G(
        cyl(0.82, 0.78, 0.05, 'steel', 0, 1.24),
        pot(
          [
            [0.5, 1.29],
            [0.52, 1.3],
            [0.53, 1.95],
          ],
          'steel',
          0.025,
          { soft: false },
        ),
        box(0.24, 0.05, 0.16, 'steel', 0.62, 1.66),
        box(0.24, 0.05, 0.16, 'steel', -0.62, 1.66),
      ),
      lid = G(
        cyl(0.57, 0.57, 0.06, 'steel', 0, 1.97),
        lathe(
          [
            [0, 0.2],
            [0.09, 0.17],
            [0.05, 0.06],
            [0.07, 0],
          ],
          'steel',
        ).translateY(2.02),
      );
    return main(G(g, t, lid), g, { lid, bed: [0.48, 1.36], drip: 1.24 });
  },
  moka() {
    const lo = flutes(0.62, 0.84, 0.95, 8, 'alu');
    lo.position.y = 0.475;
    const up = flutes(0.84, 0.6, 1.02, 8, 'alu');
    up.position.y = 1.62;
    const lid = G(flutes(0.1, 0.86, 0.2, 8, 'alu'), ball(0.1, 'plastic', 0, 0.19));
    lid.position.y = 2.23;
    return main(
      G(
        lo,
        cyl(0.66, 0.66, 0.16, 'alu', 0, 0.95),
        up,
        lid,
        mesh(new THREE.ConeGeometry(0.17, 0.5, 4), 'alu', -0.78, 1.98).rotateZ(0.5),
        tube(
          [
            [0.72, 1.95, 0],
            [1.25, 1.95, 0],
            [1.3, 1.7, 0],
            [1.2, 1.05, 0],
          ],
          0.085,
          'plastic',
        ),
        ball(0.05, 'brass', 0, 0.6, 0.73),
      ),
      up,
      { spout: V(-1.05, 2.2), top: 2.2 },
    );
  },
  espresso() {
    const cup = MODELS.demitasse();
    cup.scale.setScalar(0.8);
    cup.position.set(0, 0.42, 0.75);
    const pf = MODELS.portafilter();
    pf.position.set(0, 1.72, 0.75);
    return main(
      G(
        box(3.3, 0.4, 2.4, 'steel', 0, 0, 0.1),
        box(3.3, 2.0, 1.1, 'red', 0, 0.4, -0.55),
        box(3.4, 0.28, 2.0, 'steel', 0, 2.4, -0.1),
        cyl(0.42, 0.42, 0.42, 'steel', 0, 2.0, 0.75),
        pf,
        cup,
        [-1, 1].map((x) =>
          tube(
            [
              [x * 1.35, 2.2, 0.3],
              [x * 1.4, 1.9, 0.8],
              [x * 1.35, 1.1, 1.0],
            ],
            0.045,
            'steel',
          ),
        ),
        [-0.95, -0.55].map((x) =>
          mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 32), 'porcelain', x, 2.05, 0.02).rotateX(Math.PI / 2),
        ),
        [-0.9, -0.3, 0.3, 0.9].map((x) => {
          const c = cupBody(0.3, 0.4);
          c.position.set(x, 2.68, -0.3);
          return c;
        }),
      ),
      cup.userData.main,
      { drip: 1.62, dz: 0.75, cup },
    );
  },
  portafilter() {
    return G(
      cyl(0.46, 0.4, 0.26, 'steel'),
      cyl(0.12, 0.08, 0.16, 'steel', 0, -0.14),
      tube(
        [
          [0, 0.13, 0.4],
          [0, 0.14, 0.75],
          [0, 0.05, 1.6],
        ],
        0.1,
        'plastic',
      ),
      disc(0.4, 'grounds').translateZ(0.262),
    );
  },
  sock() {
    const pt = pot(
        [
          [0.55, 0.12],
          [0.66, 0.2],
          [0.74, 0.6],
          [0.6, 1.1],
          [0.62, 1.25],
        ],
        'blue',
        0.04,
      ),
      jug = G(pt, handle(0.66, 0.4, 1.05, 0.34, 0.05, 'blue')),
      bag = G(
        ring(0.56, 0.035, 'steel', 2.7),
        pot(
          [
            [0.03, 1.62],
            [0.2, 1.75],
            [0.42, 2.2],
            [0.55, 2.7],
          ],
          'cloth',
          0.02,
        ),
        tube(
          [
            [-0.55, 2.7, 0],
            [-1.05, 2.72, 0],
          ],
          0.045,
          'steel',
        ),
      );
    return main(
      G(
        box(2.5, 0.12, 1.4, 'wood', -0.1),
        box(0.16, 2.85, 0.2, 'wood', -1.12, 0.1),
        box(0.55, 0.12, 0.2, 'wood', -0.92, 2.68),
        bag,
        jug,
      ),
      pt,
      { jug, bag, bed: [0.36, 2.05], drip: 1.62 },
    );
  },
  kaapi() {
    const lo = pot(
        [
          [0.55, 0],
          [0.56, 0.05],
          [0.56, 1.0],
        ],
        'steel',
        0.03,
        { soft: false },
      ),
      up = pot(
        [
          [0.5, 1.0],
          [0.53, 1.02],
          [0.53, 1.95],
        ],
        'steel',
        0.03,
        { soft: false },
      ),
      lid = G(cyl(0.58, 0.58, 0.07, 'steel', 0, 1.96), ball(0.08, 'steel', 0, 2.1));
    const d = MODELS.davara();
    d.position.set(1.75, 0, 0.4);
    return main(G(lo, up, ring(0.57, 0.025, 'steel', 1.02), lid, d), lo, { lid, bed: [0.5, 1.1], drip: 1.0 });
  },
  davara() {
    const b = pot(
        [
          [0.5, 0],
          [0.62, 0.06],
          [0.66, 0.42],
          [0.86, 0.5],
        ],
        'steel',
        0.03,
        { soft: false },
      ),
      t = pot(
        [
          [0.32, 0.06],
          [0.34, 0.1],
          [0.38, 0.95],
          [0.5, 1.0],
        ],
        'steel',
        0.025,
        { soft: false },
      );
    return main(G(b, t), t);
  },
  v60() {
    const s = MODELS.server(),
      c = pot(
        [
          [0.12, 1.52],
          [0.3, 1.75],
          [0.86, 2.55],
        ],
        'porcelain',
        0.045,
        { soft: false },
      ),
      f = lathe(
        [
          [0.1, 1.6],
          [0.84, 2.62],
        ],
        'paper',
        { soft: false },
      );
    return main(
      G(s, c, f, cyl(0.7, 0.7, 0.07, 'porcelain', 0, 1.48), handle(0.62, 1.85, 2.3, 0.32, 0.05, 'porcelain')),
      s.userData.main,
      { jug: s, drop: 1.45, bed: [0.5, 2.1], drip: 1.45, pourY: 2.6 },
    );
  },
  nel() {
    const s = MODELS.server(),
      b = pot(
        [
          [0.03, 1.5],
          [0.25, 1.68],
          [0.5, 2.15],
          [0.6, 2.5],
        ],
        'cloth',
        0.02,
      );
    return main(
      G(
        s,
        b,
        ring(0.6, 0.03, 'steel', 2.5),
        tube(
          [
            [0.6, 2.5, 0],
            [1.1, 2.58, 0],
          ],
          0.03,
          'steel',
        ),
        tube(
          [
            [1.1, 2.58, 0],
            [1.9, 2.72, 0],
          ],
          0.09,
          'dark',
        ),
      ),
      s.userData.main,
      { bed: [0.42, 2.0], drip: 1.5, pourY: 2.5 },
    );
  },
  server() {
    const b = pot(
      [
        [0.66, 0],
        [0.78, 0.08],
        [0.82, 0.45],
        [0.6, 1.05],
        [0.52, 1.25],
        [0.58, 1.42],
      ],
      'glass',
      0.03,
    );
    return main(G(b, handle(0.6, 0.4, 1.25, 0.46, 0.055, 'glass'), ring(0.54, 0.03, 'plastic', 1.26)), b);
  },
  chemex() {
    const b = pot(
      [
        [0.7, 0],
        [0.85, 0.12],
        [0.8, 0.6],
        [0.32, 1.3],
        [0.36, 1.45],
        [0.8, 2.4],
      ],
      'glass',
      0.03,
    );
    return main(
      G(
        b,
        lathe(
          [
            [0.42, 1.08],
            [0.4, 1.3],
            [0.44, 1.55],
          ],
          'wood',
        ),
        ring(0.43, 0.025, 'stained', 1.31),
        ball(0.09, 'wood', 0.5, 1.28),
        lathe(
          [
            [0.05, 1.35],
            [0.76, 2.45],
          ],
          'paper',
          { soft: false },
        ),
      ),
      b,
    );
  },
  press() {
    const b = pot(
        [
          [0.6, 0.12],
          [0.62, 0.14],
          [0.62, 1.9],
        ],
        'glass',
        0.03,
        { soft: false },
      ),
      pl = G(cyl(0.58, 0.58, 0.05, 'steel', 0, 0), cyl(0.03, 0.03, 1.75, 'steel'), ball(0.11, 'plastic', 0, 1.82));
    pl.position.y = 1.7;
    return main(
      G(
        b,
        cyl(0.68, 0.7, 0.12, 'steel'),
        ring(0.65, 0.03, 'steel', 0.65),
        ring(0.65, 0.03, 'steel', 1.72),
        [0, 1, 2, 3].map((i) =>
          box(0.09, 1.7, 0.03, 'steel', Math.sin(i * 1.571 + 0.78) * 0.65, 0.1, Math.cos(i * 1.571 + 0.78) * 0.65),
        ),
        lathe(
          [
            [0.66, 1.92],
            [0.62, 2.02],
            [0.2, 2.1],
            [0, 2.1],
          ],
          'steel',
        ),
        pl,
        tube(
          [
            [0.66, 1.7, 0],
            [1.12, 1.68, 0],
            [1.14, 0.7, 0],
            [0.68, 0.65, 0],
          ],
          0.07,
          'plastic',
        ),
      ),
      b,
      { plunger: pl },
    );
  },
  olla(m = 'clay') {
    const b = pot(
      [
        [0.6, 0],
        [0.95, 0.22],
        [1.12, 0.7],
        [0.95, 1.2],
        [0.78, 1.42],
        [0.86, 1.62],
      ],
      m,
      0.06,
    );
    return main(
      G(
        b,
        handle(1.0, 0.7, 1.25, 0.34, 0.07, m),
        handle(1.0, 0.7, 1.25, 0.34, 0.07, m).rotateY(Math.PI),
        ring(1.12, 0.022, 'porcelain', 0.72),
      ),
      b,
    );
  },
  siphon() {
    const lo = lathe(
        [
          [0.12, 0.75],
          [0.45, 0.82],
          [0.7, 1.25],
          [0.5, 1.72],
          [0.2, 1.9],
          [0.2, 2.05],
        ],
        'glass',
      ),
      up = pot(
        [
          [0.1, 2.15],
          [0.35, 2.22],
          [0.56, 2.45],
          [0.58, 3.25],
        ],
        'glass',
        0.03,
      );
    const fl = flame(0.5);
    fl.position.y = 0.42;
    const burner = cyl(0.24, 0.3, 0.32, 'copper', 0, 0.1);
    burner.userData.stay = fl.userData.stay = true;
    const jug = G(
      cyl(0.8, 0.85, 0.1, 'dark'),
      cyl(0.05, 0.05, 2.3, 'brass', -0.95, 0.05),
      box(0.95, 0.1, 0.12, 'brass', -0.55, 1.95),
      box(0.5, 0.1, 0.5, 'dark', -0.8, 0),
      lo,
    );
    return main(
      G(jug, up, cyl(0.05, 0.05, 1.2, 'glass', 0, 0.95), burner, fl, cyl(0.2, 0.2, 0.12, 'plastic', 0, 2.03)),
      up,
      { lo, fl, jug, lip: [0.22, 2.05], drop: 2.1, bed: [0.5, 2.4] },
    );
  },
  cuccumella() {
    const g = G(
      cyl(0.6, 0.62, 1.15, 'alu'),
      ring(0.63, 0.03, 'alu', 1.15),
      cyl(0.6, 0.58, 1.05, 'alu', 0, 1.18),
      lathe(
        [
          [0.6, 2.23],
          [0.5, 2.33],
          [0, 2.4],
        ],
        'alu',
      ),
      ball(0.09, 'dark', 0, 2.44),
      taper(
        [
          [0.52, 1.65, 0],
          [0.95, 1.95, 0],
        ],
        0.16,
        0.07,
        'alu',
      ),
      handle(-0.6, 1.4, 2.0, -0.45, 0.06, 'dark'),
      handle(-0.6, 0.3, 0.9, -0.45, 0.06, 'dark'),
    );
    return main(g, null, { spout: V(0.98, 1.98) });
  },
  aeropress() {
    return G(
      MODELS.mug(),
      cyl(0.72, 0.72, 0.08, 'plastic', 0, 1.16),
      cyl(0.42, 0.42, 1.25, 'smoke', 0, 1.24),
      cyl(0.36, 0.36, 1.2, 'smoke', 0, 1.9),
      cyl(0.5, 0.5, 0.08, 'smoke', 0, 3.08),
    );
  },
  mortar() {
    const b = pot(
        [
          [0.6, 0],
          [0.62, 0.12],
          [0.36, 0.42],
          [0.4, 0.6],
          [0.78, 0.85],
          [0.84, 1.7],
        ],
        'dark',
        0.13,
      ),
      p = G(
        lathe(
          [
            [0, 0],
            [0.18, 0.05],
            [0.2, 0.3],
            [0.09, 0.7],
            [0.08, 1.7],
            [0.14, 1.95],
            [0, 2.05],
          ],
          'wood',
        ),
      );
    p.position.set(0.12, 0.95, 0);
    p.rotation.z = -0.16;
    return main(G(b, ring(0.85, 0.03, 'brass', 1.3), p), b, { pestle: p, bed: [0.62, 1.15] });
  },
  metate() {
    const s = box(2.4, 0.3, 1.4, 'stone', 0, 0.5);
    s.rotation.z = 0.13;
    const r = mesh(new THREE.CapsuleGeometry(0.2, 1.3, 8, 24), 'stone', 0.1, 1.05);
    r.rotation.x = Math.PI / 2;
    return G(
      s,
      r,
      [
        [-0.9, 0.45],
        [-0.9, -0.45],
        [0.95, 0],
      ].map(([x, z]) => cyl(0.2, 0.13, 0.6, 'stone', x, 0, z)),
    );
  },
  handmill() {
    const c = G(
      tube(
        [
          [0, 0, 0],
          [0, 0.16, 0],
          [0.35, 0.2, 0],
          [1.05, 0.2, 0],
        ],
        0.05,
        'brass',
      ),
      cyl(0.04, 0.04, 0.3, 'brass', 1.05, 0.2),
      ball(0.12, 'dark', 1.05, 0.58),
    );
    c.position.y = 2.45;
    return main(
      G(
        lathe(
          [
            [0, 0],
            [0.42, 0],
            [0.44, 0.05],
            [0.42, 0.1],
            [0.42, 1.15],
            [0.46, 1.2],
            [0.42, 1.26],
            [0.42, 2.0],
            [0.46, 2.06],
            [0.36, 2.25],
            [0.12, 2.4],
            [0, 2.42],
          ],
          'brass',
          { soft: false },
        ),
        [0.45, 0.6, 0.75, 1.55, 1.7].map((y) => ring(0.425, 0.012, 'copper', y)),
        c,
      ),
      null,
      { crank: c },
    );
  },
  grinder() {
    return G(
      box(1.1, 1.9, 1.2, 'steel'),
      box(1.2, 0.2, 1.3, 'plastic'),
      lathe(
        [
          [0.35, 1.9],
          [0.72, 2.7],
          [0.72, 2.75],
        ],
        'smoke',
        { soft: false },
      ),
      cyl(0.75, 0.75, 0.07, 'plastic', 0, 2.75),
      box(0.4, 0.25, 0.4, 'plastic', 0, 1.1, 0.7),
      coffeeBed(0.52, 0.06, '#3f2010').translateY(2.32),
    );
  },
  pan(m = 'iron') {
    const b = pot(
      [
        [1.0, 0],
        [1.2, 0.04],
        [1.42, 0.3],
      ],
      m,
      0.05,
    );
    return main(
      G(
        b,
        tube(
          [
            [1.38, 0.26, 0],
            [2.0, 0.4, 0],
            [3.0, 0.5, 0],
          ],
          0.075,
          'dark',
        ),
      ),
      b,
      { bed: [1.1, 0.1] },
    );
  },
  drum() {
    const d = mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.7, 48), 'red', 0, 1.55);
    d.rotation.z = Math.PI / 2;
    const f = mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 48), 'iron', 0.9, 1.55);
    f.rotation.z = Math.PI / 2;
    const w = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 32), 'brass', 0.99, 1.55);
    w.rotation.z = Math.PI / 2;
    const t = G(cyl(0.85, 0.85, 0.22, 'steel', 1.7, 0.55), cyl(0.08, 0.08, 0.55, 'iron', 1.7));
    return G(
      d,
      f,
      w,
      t,
      coffeeBed(0.76, 0.05, '#5b2c14').translateX(1.7).translateY(0.775),
      box(1.9, 0.7, 1.1, 'iron'),
      lathe(
        [
          [0.15, 2.35],
          [0.5, 3.0],
        ],
        'steel',
        { soft: false },
      ),
      cyl(0.13, 0.13, 1.6, 'steel', -0.75, 2.0),
    );
  },
  brazier() {
    const b = pot(
        [
          [0.7, 0],
          [0.8, 0.1],
          [0.6, 0.4],
          [1.0, 0.75],
          [1.1, 1.0],
        ],
        'clay',
        0.08,
      ),
      r = rng(3),
      c = [];
    for (let i = 0; i < 26; i++) {
      const a = r() * 6.28,
        q = Math.sqrt(r()) * 0.8;
      const k = mesh(
        new THREE.DodecahedronGeometry(0.13 + r() * 0.08),
        i % 3 ? 'ember' : 'iron',
        Math.cos(a) * q,
        0.82 + r() * 0.12,
        Math.sin(a) * q,
      );
      k.rotation.set(r() * 3, r() * 3, 0);
      c.push(k);
    }
    return main(
      G(
        b,
        c,
        [0, 1, 2].map((i) => {
          const t = tube(
            [
              [Math.sin(i * 2.09) * 1.05, 1.0, Math.cos(i * 2.09) * 1.05],
              [Math.sin(i * 2.09) * 0.7, 1.16, Math.cos(i * 2.09) * 0.7],
            ],
            0.05,
            'iron',
          );
          return t;
        }),
      ),
      b,
      { hob: 1.16 },
    );
  },
  sand() {
    return G(
      pot(
        [
          [1.6, 0],
          [1.75, 0.05],
          [1.8, 0.5],
        ],
        'brass',
        0.06,
      ),
      disc(1.7, 'sand').translateZ(0.4),
      [
        [-0.7, -0.3, 0.4],
        [0.55, 0.45, 2.4],
        [0.4, -0.75, 4.4],
      ].map(([x, z, a]) => {
        const c = MODELS.cezve();
        c.scale.setScalar(0.62);
        c.position.set(x, 0.28, z);
        c.rotation.y = a;
        return c;
      }),
    );
  },
  kettle(m = 'steel') {
    const b = lathe(
      [
        [0, 0],
        [0.85, 0],
        [0.95, 0.1],
        [0.95, 0.5],
        [0.6, 1.1],
        [0.4, 1.2],
        [0, 1.22],
      ],
      m,
    );
    return main(
      G(
        b,
        ball(0.1, 'plastic', 0, 1.3),
        taper(
          [
            [0.8, 0.45, 0],
            [1.2, 0.75, 0],
            [1.4, 1.15, 0],
          ],
          0.2,
          0.08,
          m,
        ),
        tube(
          [
            [-0.75, 0.95, 0],
            [-0.7, 1.7, 0],
            [0, 1.95, 0],
            [0.6, 1.65, 0],
            [0.6, 1.05, 0],
          ],
          0.06,
          'plastic',
        ),
      ),
      b,
      { spout: V(1.42, 1.18) },
    );
  },
  gooseneck() {
    const b = lathe(
      [
        [0, 0],
        [0.75, 0],
        [0.8, 0.06],
        [0.62, 0.95],
        [0.5, 1.05],
        [0, 1.08],
      ],
      'steel',
    );
    return main(
      G(
        b,
        ball(0.09, 'dark', 0, 1.15),
        tube(
          [
            [0.7, 0.22, 0],
            [1.05, 0.25, 0],
            [1.15, 0.7, 0],
            [1.3, 1.15, 0],
            [1.6, 1.2, 0],
          ],
          0.055,
          'steel',
        ),
        tube(
          [
            [-0.6, 0.95, 0],
            [-1.15, 0.98, 0],
            [-1.2, 0.55, 0],
            [-1.05, 0.2, 0],
          ],
          0.075,
          'dark',
        ),
      ),
      b,
      { spout: V(1.64, 1.2) },
    );
  },
  percolator() {
    return G(
      lathe(
        [
          [0, 0],
          [0.75, 0],
          [0.78, 0.05],
          [0.6, 1.5],
          [0.62, 1.55],
          [0, 1.6],
        ],
        'blue',
        { soft: false },
      ),
      lathe(
        [
          [0.6, 1.56],
          [0.35, 1.8],
          [0, 1.85],
        ],
        'blue',
      ),
      ball(0.14, 'glass', 0, 1.95),
      taper(
        [
          [0.6, 0.8, 0],
          [1.0, 1.2, 0],
          [1.15, 1.55, 0],
        ],
        0.16,
        0.07,
        'blue',
      ),
      handle(-0.65, 0.4, 1.35, -0.5, 0.06, 'plastic'),
    );
  },
  samovar() {
    return G(
      box(1.3, 0.25, 1.3, 'brass'),
      lathe(
        [
          [0.35, 0.25],
          [0.3, 0.55],
          [0.85, 0.85],
          [1.0, 1.6],
          [0.75, 2.1],
          [0.4, 2.25],
          [0.4, 2.6],
          [0.55, 2.7],
        ],
        'brass',
      ),
      [-1, 1].map((s) => handle(s * 0.92, 1.3, 1.8, s * 0.35, 0.05, 'dark')),
      tube(
        [
          [0, 0.95, 0.85],
          [0, 0.95, 1.35],
          [0, 0.8, 1.4],
        ],
        0.06,
        'brass',
      ),
      box(0.28, 0.06, 0.06, 'dark', 0, 1.05, 1.2),
      (() => {
        const p = MODELS.porcelainpot();
        p.scale.setScalar(0.5);
        p.position.y = 2.7;
        return p;
      })(),
    );
  },
  porcelainpot() {
    return G(
      lathe(
        [
          [0, 0],
          [0.6, 0],
          [0.65, 0.08],
          [0.92, 0.6],
          [0.8, 1.1],
          [0.45, 1.4],
          [0.42, 1.5],
          [0, 1.5],
        ],
        'porcelain',
      ),
      lathe(
        [
          [0.44, 1.5],
          [0.3, 1.66],
          [0.08, 1.74],
          [0.12, 1.86],
          [0, 1.94],
        ],
        'porcelain',
      ),
      taper(
        [
          [0.8, 0.55, 0],
          [1.2, 0.8, 0],
          [1.4, 1.35, 0],
        ],
        0.2,
        0.07,
        'porcelain',
      ),
      handle(-0.8, 0.45, 1.15, -0.45, 0.06, 'porcelain'),
      ring(0.92, 0.02, 'blue', 0.62),
      ring(0.6, 0.02, 'blue', 1.29),
    );
  },
  thermos() {
    return G(
      cyl(0.55, 0.55, 1.9, 'red'),
      cyl(0.58, 0.58, 0.1, 'steel', 0, 1.9),
      cyl(0.42, 0.5, 0.3, 'steel', 0, 2.0),
      cyl(0.4, 0.4, 0.4, 'steel', 0, 2.3),
      handle(0.55, 0.5, 1.6, 0.4, 0.06, 'plastic'),
      ring(0.56, 0.03, 'steel', 0.35),
    );
  },
  dripmachine() {
    const s = MODELS.server();
    s.scale.setScalar(0.82);
    s.position.set(0.25, 0.22, 0.1);
    return G(
      box(2.0, 0.2, 1.4, 'plastic'),
      box(0.6, 2.6, 1.3, 'steel', -0.7, 0.15),
      box(2.0, 0.35, 1.3, 'plastic', 0, 2.65),
      lathe(
        [
          [0.35, 1.6],
          [0.6, 2.4],
          [0.6, 2.65],
        ],
        'plastic',
        { soft: false },
      ).translateX(0.25),
      s,
    );
  },
  pitcher() {
    return G(
      pot(
        [
          [0.6, 0],
          [0.68, 0.05],
          [0.66, 0.7],
          [0.5, 1.1],
          [0.58, 1.35],
        ],
        'steel',
        0.03,
      ),
      handle(-0.58, 0.35, 1.2, -0.42, 0.05, 'steel'),
      taper(
        [
          [0.45, 1.1, 0],
          [0.72, 1.38, 0],
        ],
        0.16,
        0.08,
        'steel',
      ),
    );
  },
  whisk() {
    return G(
      [0, 1, 2, 3, 4, 5].map((i) => {
        const t = tube(
          [
            [0, 1.1, 0],
            [0.36, 0.7, 0],
            [0.34, 0.25, 0],
            [0, 0.02, 0],
            [-0.34, 0.25, 0],
            [-0.36, 0.7, 0],
            [0, 1.1, 0],
          ],
          0.018,
          'steel',
        );
        t.rotation.y = i * 0.52;
        return t;
      }),
      cyl(0.09, 0.11, 1.4, 'wood', 0, 1.05),
    );
  },
  shaker() {
    return G(
      lathe(
        [
          [0, 0],
          [0.45, 0],
          [0.5, 0.05],
          [0.6, 1.4],
        ],
        'steel',
        { soft: false },
      ),
      lathe(
        [
          [0.62, 1.4],
          [0.55, 1.75],
          [0.32, 2.0],
        ],
        'steel',
      ),
      cyl(0.28, 0.32, 0.32, 'steel', 0, 2.0),
      ring(0.61, 0.02, 'steel', 1.4),
    );
  },
  tray() {
    return G(
      lathe(
        [
          [0, 0.05],
          [1.5, 0.05],
          [1.62, 0.2],
          [1.6, 0.22],
          [1.48, 0.1],
          [0, 0.1],
        ],
        'copper',
        { soft: false },
      ),
      [0, 1, 2].map((i) => {
        const f = MODELS.finjan();
        f.position.set(Math.sin(i * 2.1 + 1) * 0.85, 0.1, Math.cos(i * 2.1 + 1) * 0.85);
        return f;
      }),
      (() => {
        const c = MODELS.cezve();
        c.scale.setScalar(0.7);
        c.position.y = 0.1;
        return c;
      })(),
    );
  },
  spoon() {
    const b = mesh(
      new THREE.SphereGeometry(0.36, 32, 16, 0, 6.29, Math.PI / 2, Math.PI / 2),
      mat('steel').clone(),
      -1.0,
      0.36,
    );
    b.material.side = 2;
    b.scale.set(1.35, 0.5, 1);
    return G(
      b,
      tube(
        [
          [-0.55, 0.34, 0],
          [0, 0.42, 0],
          [1.6, 0.3, 0],
        ],
        0.05,
        'steel',
      ),
    );
  },
  calabash() {
    const b = pot(
      [
        [0.3, 0],
        [0.85, 0.3],
        [1.1, 0.85],
        [1.0, 1.15],
      ],
      'gourd',
      0.06,
    );
    return main(G(b), b);
  },
  strainer() {
    return G(
      ring(0.75, 0.05, 'steel', 1.0),
      pot(
        [
          [0.05, 0.35],
          [0.45, 0.5],
          [0.73, 1.0],
        ],
        'cloth',
        0.02,
      ),
      tube(
        [
          [0.75, 1.0, 0],
          [1.4, 1.08, 0],
          [2.2, 1.12, 0],
        ],
        0.06,
        'wood',
      ),
    );
  },
  scale() {
    const s = MODELS.v60();
    s.scale.setScalar(0.75);
    s.position.y = 0.3;
    return G(box(1.9, 0.24, 1.7, 'plastic'), box(1.7, 0.06, 1.35, 'steel', 0, 0.24, -0.1), s);
  },
  colddrip() {
    const fl = pot(
      [
        [0.42, 0],
        [0.6, 0.16],
        [0.52, 0.5],
        [0.3, 0.8],
        [0.26, 0.98],
      ],
      'glass',
      0.03,
    );
    fl.position.y = 0.14;
    const bowl = lathe(
      [
        [0, 0],
        [0.16, 0.02],
        [0.5, 0.38],
        [0.53, 0.66],
        [0, 0.66],
      ],
      'water',
    );
    bowl.position.y = 2.7;
    return main(
      G(
        [-0.95, 0.95].map((x) => box(0.12, 3.7, 0.12, 'dark', x)),
        box(2.2, 0.12, 1.1, 'dark'),
        box(2.2, 0.1, 0.6, 'dark', 0, 3.62),
        box(0.75, 0.08, 0.5, 'dark', -0.62, 2.42),
        box(0.75, 0.08, 0.5, 'dark', 0.62, 2.42),
        pot(
          [
            [0.06, 2.55],
            [0.32, 2.68],
            [0.56, 3.0],
            [0.58, 3.5],
          ],
          'glass',
          0.025,
        ),
        cyl(0.03, 0.03, 0.22, 'brass', 0, 2.36),
        pot(
          [
            [0.1, 1.28],
            [0.34, 1.42],
            [0.36, 2.2],
          ],
          'glass',
          0.02,
        ),
        cyl(0.05, 0.03, 0.2, 'glass', 0, 1.12),
        fl,
        bowl,
      ),
      fl,
      { bed: [0.32, 1.85], drip: 1.12, top: 3.7, pourY: 3.45, bowl },
    );
  },
  stand() {
    return G(
      [0, 1, 2, 3, 4].map((i) => {
        const t = mesh(
          new THREE.TorusGeometry(0.78 - i * 0.035, 0.12, 12, 60),
          i % 2 ? 'cloth' : 'wood',
          0,
          0.13 + i * 0.17,
        );
        t.rotation.x = Math.PI / 2;
        return t;
      }),
      Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * 6.283;
        return tube(
          [
            [Math.cos(a) * 0.92, 0.05, Math.sin(a) * 0.92],
            [Math.cos(a + 0.14) * 0.84, 0.45, Math.sin(a + 0.14) * 0.84],
            [Math.cos(a) * 0.76, 0.88, Math.sin(a) * 0.76],
          ],
          0.022,
          i % 3 ? 'wood' : 'red',
          6,
        );
      }),
    );
  },
  sugar() {
    const b = cupBody(0.62, 0.62, 'porcelain'),
      c = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 }),
      k = [
        [0, 0.52, 0, 0.2],
        [0.24, 0.5, 0.1, 0.6],
        [-0.22, 0.5, 0.16, 1.1],
        [0.05, 0.5, -0.26, 0.3],
        [-0.02, 0.74, 0.04, 0.8],
        [1.05, 0.13, 0.4, 0.5],
        [1.32, 0.13, 0.16, 1],
      ].map(([x, y, z, r]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.21, 0.25), c);
        m.position.set(x, y, z);
        m.rotation.y = r;
        return m;
      });
    return G(b, k);
  },
  basket() {
    const g = [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const t = mesh(
        new THREE.TorusGeometry(0.18 + i * 0.165, 0.085, 10, 64),
        i % 3 === 1 ? 'red' : i % 2 ? 'cloth' : 'wood',
        0,
        0.08 + i * i * 0.009,
      );
      t.rotation.x = Math.PI / 2;
      return t;
    });
    return G(g);
  },
  sack() {
    const s = lathe(
        [
          [0, 0],
          [0.7, 0.02],
          [0.86, 0.3],
          [0.82, 0.9],
          [0.6, 1.3],
          [0.34, 1.5],
          [0.3, 1.58],
          [0.46, 1.78],
          [0.5, 1.84],
        ],
        'cloth',
      ),
      r = mesh(new THREE.TorusGeometry(0.33, 0.05, 8, 40), 'red', 0, 1.55);
    r.rotation.x = Math.PI / 2;
    return G(s, r);
  },
  tongs() {
    const a = (k) =>
      tube(
        [
          [0, 0.16, -1.25],
          [k * 0.3, 0.14, -0.7],
          [k * 0.26, 0.12, 0.2],
          [k * 0.16, 0.1, 0.9],
          [k * 0.04, 0.1, 1.18],
        ],
        0.045,
        'dark',
        40,
      );
    const c = mesh(new THREE.TorusGeometry(0.12, 0.045, 10, 24), 'brass', 0, 0.16, -1.28);
    c.rotation.x = Math.PI / 2;
    const e = mesh(new THREE.DodecahedronGeometry(0.18), 'dark', 0, 0.14, 1.42);
    return G(a(1), a(-1), c, e);
  },
  beds() {
    return G(
      [-1.4, 0, 1.4].flatMap((x) => [-0.6, 0.6].map((z) => box(0.1, 0.9, 0.1, 'wood', x, 0, z))),
      box(3.1, 0.08, 1.5, 'cloth', 0, 0.9),
      coffeeLayer(1.36, 1.3, '#8a4a34').translateX(-0.74).translateY(1.0),
      coffeeLayer(1.36, 1.3, '#dcc08a').translateX(0.74).translateY(1.0),
    );
  },
  sachet() {
    const s = box(0.9, 1.4, 0.12, 'red');
    s.rotation.z = 0.12;
    const m = MODELS.mug();
    m.position.x = 1.15;
    const t = box(0.7, 0.3, 0.14, 'condensed', 0, 0.9);
    t.rotation.z = 0.12;
    return G(s, t, m);
  },
};
export const wear = {}; // set by instruments.js: gives a model the material a country really uses
export const makeModel = (key) => {
  const [k, look] = key.split('~'),
    g = (MODELS[k] || MODELS.mug)();
  g.userData.kind = k;
  if (look) wear.on?.(g, look);
  return g;
};

export function flame(s = 1) {
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: 2,
    uniforms: { t: { value: 0 }, a: { value: 1 } },
    vertexShader:
      'uniform float t;varying vec2 u;void main(){u=uv;vec3 p=position;float k=p.y+.5;p.x+=sin(t*9.+k*6.+position.z*4.)*.07*k;p.z+=cos(t*7.+k*5.)*.06*k;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:
      'varying vec2 u;uniform float a;void main(){float k=u.y;vec3 c=mix(vec3(.25,.45,1.),vec3(1.,.62,.18),smoothstep(.0,.45,k));c=mix(c,vec3(1.,.9,.55),smoothstep(.3,.75,k)*.6);gl_FragColor=vec4(c,a*(1.-smoothstep(.35,1.,k))*.85);}',
  });
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1, 16, 6, true), m);
    const a = i * 1.257;
    c.position.set(i ? Math.cos(a) * 0.24 : 0, 0.4, i ? Math.sin(a) * 0.24 : 0);
    c.scale.y = i ? 0.7 : 1;
    g.add(c);
  }
  g.scale.setScalar(s);
  g.userData.tick = (t) => {
    m.uniforms.t.value = t;
  };
  g.userData.mat = m;
  return g;
}

// ---- the kinds of bean: sizes in millimetres, typical for each type. The labels print them; nothing here is modelled
export const SHAPES = {
  typica: { L: 10.5, W: 6.6, T: 4.0, s: 0.1, say: 'Long and oval, with a gently curving centre cut' },
  bourbon: { L: 9.2, W: 7.0, T: 4.1, s: 0.06, say: 'Shorter and rounder than Typica' },
  arabica: { L: 9.8, W: 6.7, T: 4.0, s: 0.09, say: 'An oval bean with an S-shaped centre cut' },
  geisha: { L: 11.8, W: 6.0, T: 3.9, s: 0.12, point: 0.5, say: 'Slender and drawn out, with pointed tips' },
  maragogype: { L: 14.6, W: 9.2, T: 5.2, s: 0.12, say: 'The "elephant bean", up to twice the usual size' },
  pacamara: { L: 13.2, W: 8.6, T: 5.0, s: 0.11, say: 'Very large, from its Maragogype parent' },
  mokka: { L: 6.0, W: 5.2, T: 3.6, s: 0.04, say: 'Tiny and nearly round' },
  laurina: { L: 9.8, W: 4.9, T: 3.5, s: 0.08, point: 1, say: 'Narrow with sharply pointed ends' },
  sl: { L: 10.2, W: 7.3, T: 4.3, s: 0.09, say: 'Large, broad and even' },
  heirloom: { L: 8.8, W: 5.8, T: 3.7, s: 0.09, point: 0.2, say: 'Small, and mixed in shape' },
  robusta: { L: 8.4, W: 7.3, T: 4.9, s: 0, say: 'Round and domed, with a straight centre cut' },
  liberica: { L: 13.0, W: 8.2, T: 5.2, s: 0.14, asym: 0.24, say: 'Large and lopsided, with a hooked tip' },
  excelsa: { L: 10.4, W: 6.8, T: 4.5, s: 0.1, asym: 0.14, say: 'Teardrop-shaped, a little uneven' },
  wild: { L: 6.6, W: 4.8, T: 3.3, s: 0.05, say: 'A small seed from a wild relative of coffee' },
  peaberry: { L: 7.8, W: 5.5, T: 5.2, s: 0.02, round: 1, say: 'One round seed where there are usually two flat ones' },
};
// Coffee is never modelled bean by bean or fruit by fruit. It lies there as one low, finely grained
// layer in the colour of its stage
let speckT;
const speck = () => {
  if (speckT) return speckT;
  const n = 512,
    c = document.createElement('canvas'),
    k = rng(17);
  c.width = c.height = n;
  const x = c.getContext('2d');
  x.fillStyle = '#d8d0c6';
  x.fillRect(0, 0, n, n);
  for (let i = 0; i < 26000; i++) {
    const v = (150 + k() * 105) | 0;
    x.fillStyle = `rgba(${v},${v - 4},${v - 9},${0.35 + k() * 0.5})`;
    const w = 1.5 + k() * 3;
    x.fillRect(k() * n, k() * n, w, w * (0.6 + k() * 0.6));
  }
  speckT = new THREE.CanvasTexture(c);
  speckT.colorSpace = THREE.SRGBColorSpace;
  speckT.wrapS = speckT.wrapT = THREE.RepeatWrapping;
  speckT.anisotropy = 4;
  return speckT;
};
export function coffeeBed(r = 0.6, h = 0.14, col = '#4a2513', o = {}) {
  // round: a very flat mound. toss(energy, time) lets it ripple in the pan
  const N = 12,
    S = 56,
    g = new THREE.CircleGeometry(r, S);
  const P0 = [],
    U = [],
    I = [];
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= S; j++) {
      const d = i / N,
        a = (j / S) * 6.2832;
      P0.push(Math.cos(a) * d * r, h * (1 - d * d) ** 0.8 + 0.004, Math.sin(a) * d * r);
      U.push(Math.cos(a) * d * r * 0.8, Math.sin(a) * d * r * 0.8);
    }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < S; j++) {
      const q = i * (S + 1) + j;
      I.push(q, q + 1, q + S + 1, q + 1, q + S + 2, q + S + 1);
    }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.deleteAttribute('normal');
  g.setIndex(I);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: speck(), color: col, roughness: 0.92, ...o }));
  m.castShadow = m.receiveShadow = true;
  m.userData.toss = (e, t) => {
    const p = g.attributes.position;
    for (let i = 0, q = 0; i <= N; i++)
      for (let j = 0; j <= S; j++, q++) {
        const d = i / N,
          a = (j / S) * 6.2832;
        p.setY(
          q,
          P0[q * 3 + 1] + e * r * 0.13 * (1 - d * d) * (0.5 + 0.5 * Math.sin(d * 9 - t * 11 + Math.sin(a * 2 + t * 3))),
        );
      }
    p.needsUpdate = true;
    g.computeVertexNormals();
    m.rotation.y = Math.sin(t * 2.3) * e * 0.5;
  };
  return m;
}
// the same, spread out on a table
export function coffeeLayer(w, d, col = '#8a5a3a', h = 0.05) {
  const m = mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ map: speck(), color: col, roughness: 0.95 }),
    ),
    u = m.geometry.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * d);
  return m;
}

// ---- things that lie about on a map table
export function dividers() {
  // two brass legs with steel points
  const g = G(
    cyl(0.3, 0.3, 0.2, 'brass', 0, 0.06),
    cyl(0.16, 0.16, 0.1, 'brass', 0, 0.26),
    cyl(0.09, 0.07, 0.34, 'brass', 0, 0.3),
  );
  for (const s of [-1, 1])
    g.add(
      taper(
        [
          [0, 0.16, 0],
          [s * 0.34, 0.16, 1.3],
          [s * 0.62, 0.12, 2.5],
        ],
        0.115,
        0.075,
        'brass',
      ),
      taper(
        [
          [s * 0.6, 0.125, 2.42],
          [s * 0.74, 0.08, 3.0],
          [s * 0.86, 0.035, 3.55],
        ],
        0.06,
        0.012,
        'steel',
      ),
    );
  g.traverse((o) => {
    o.castShadow = true;
  });
  return g;
}
export function scroll(L = 5) {
  // a rolled chart with a red ribbon
  const m = P({ color: '#ead9ae', roughness: 0.95, side: 2 }),
    a = mesh(new THREE.CylinderGeometry(0.42, 0.42, L, 40, 1, true), m),
    b = mesh(new THREE.CylinderGeometry(0.3, 0.3, L * 0.996, 32, 1, true), m),
    e = [-1, 1].map((s) => {
      const r = mesh(
        new THREE.RingGeometry(0.29, 0.42, 40),
        P({ color: '#d2bd8b', roughness: 1, side: 2 }),
        0,
        (s * L) / 2,
      );
      r.rotation.x = Math.PI / 2;
      return r;
    }),
    w = mesh(new THREE.TorusGeometry(0.43, 0.035, 8, 44), 'red');
  w.rotation.x = Math.PI / 2;
  w.scale.z = 3.4;
  const g = G(a, b, e, w);
  g.children.forEach((o) => {
    o.castShadow = o.receiveShadow = true;
  });
  const o = new THREE.Group();
  g.rotation.z = Math.PI / 2;
  o.add(g);
  return o;
}
// a reading glass
export function loupe() {
  const r = mesh(new THREE.TorusGeometry(0.86, 0.085, 14, 64), 'brass', 0, 0.1),
    l = mesh(new THREE.CylinderGeometry(0.83, 0.83, 0.05, 48), 'glass', 0, 0.08);
  r.rotation.x = Math.PI / 2;
  const h = taper(
      [
        [0.92, 0.1, 0],
        [1.25, 0.1, 0],
        [2.5, 0.1, 0],
      ],
      0.07,
      0.13,
      'dark',
    ),
    c = mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.22, 24), 'brass', 1.08, 0.1);
  c.rotation.z = Math.PI / 2;
  return G(r, l, h, c);
}

// ---- small merged shapes for instancing
export function merge(list) {
  // [geometry, colour]
  let n = 0;
  const g = list.map(([a, c]) => {
      const b = a.index ? a.toNonIndexed() : a;
      n += b.attributes.position.count;
      return [b, new THREE.Color(c)];
    }),
    p = new Float32Array(n * 3),
    q = new Float32Array(n * 3),
    k = new Float32Array(n * 3);
  let o = 0;
  for (const [b, c] of g) {
    p.set(b.attributes.position.array, o * 3);
    q.set(b.attributes.normal.array, o * 3);
    for (let i = 0; i < b.attributes.position.count; i++) c.toArray(k, (o + i) * 3);
    o += b.attributes.position.count;
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.BufferAttribute(p, 3));
  r.setAttribute('normal', new THREE.BufferAttribute(q, 3));
  r.setAttribute('color', new THREE.BufferAttribute(k, 3));
  return r;
}
const at = (g, x, y, z) => g.translate(x, y, z);
export function plane(col = C.cherry, trim = '#f7efdb') {
  // the traveller's craft: a small propeller plane, nose along +z
  const g = new THREE.Group(),
    b = new THREE.Group();
  g.add(b);
  const red = P({ color: col, roughness: 0.25, clearcoat: 1 }),
    cream = P({ color: trim, roughness: 0.3, clearcoat: 1 }),
    roast = P({ color: C.roast, roughness: 0.4 });
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        [0, -2.5],
        [0.1, -2.45],
        [0.2, -1.7],
        [0.48, -0.5],
        [0.62, 0.5],
        [0.6, 1.3],
        [0.46, 1.75],
        [0.3, 1.9],
        [0, 1.92],
      ].map((a) => new THREE.Vector2(...a)),
      36,
    ),
    red,
  );
  body.rotation.x = Math.PI / 2;
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18), cream);
  belly.scale.set(0.5, 0.4, 1.75);
  belly.position.set(0, -0.24, 0.1);
  const wing = (w, d, h) => {
    const f = new THREE.Shape();
    f.moveTo(-w, -d * 0.32);
    f.quadraticCurveTo(-w * 1.06, 0, -w * 0.96, d * 0.3);
    f.lineTo(0, d * 0.5);
    f.lineTo(w * 0.96, d * 0.3);
    f.quadraticCurveTo(w * 1.06, 0, w, -d * 0.32);
    f.lineTo(0, -d * 0.5);
    f.closePath();
    const m = new THREE.ExtrudeGeometry(f, {
      depth: h,
      bevelEnabled: true,
      bevelSize: 0.05,
      bevelThickness: 0.04,
      bevelSegments: 2,
      steps: 1,
      curveSegments: 10,
    });
    m.rotateX(Math.PI / 2);
    return m;
  };
  const w1 = new THREE.Mesh(wing(2.9, 1.15, 0.07), red),
    w2 = new THREE.Mesh(wing(1.15, 0.62, 0.05), red);
  w1.position.set(0, 0.62, 0.45);
  w2.position.set(0, 0.12, -2.05);
  const tips = [-1, 1].map((k) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.92), cream);
    m.position.set(k * 2.45, 0.58, 0.47);
    return m;
  });
  const fs = new THREE.Shape();
  fs.moveTo(0, 0);
  fs.lineTo(0.95, 0);
  fs.quadraticCurveTo(0.5, 0.3, 0.32, 1.05);
  fs.quadraticCurveTo(0.1, 1.15, -0.05, 1.0);
  fs.closePath();
  const fin = new THREE.Mesh(
    new THREE.ExtrudeGeometry(fs, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 2,
    }),
    red,
  );
  fin.rotation.y = -Math.PI / 2;
  fin.position.set(0.035, 0.1, -2.4);
  const bean = (k) => {
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), roast);
      o.scale.set(0.12, 1.35, 0.95);
      o.position.set(k * 0.09, 0.68, -2.18);
      return o;
    },
    glass = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 28, 16, 0, 6.29, 0, Math.PI / 2),
      P({ color: '#bfe4ee', roughness: 0.05, clearcoat: 1, metalness: 0.1 }),
    );
  glass.scale.set(0.92, 0.95, 1.5);
  glass.position.set(0, 0.34, 0.75);
  const strut = [-1, 1].map((k) =>
      tube(
        [
          [k * 0.5, -0.1, 0.55],
          [k * 1.35, 0.56, 0.5],
        ],
        0.035,
        roast,
        4,
      ),
    ),
    wheels = [-1, 1].map((k) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.09, 10, 20), roast);
      m.rotation.y = Math.PI / 2;
      m.position.set(k * 0.55, -0.88, 0.8);
      return m;
    }),
    legs = [-1, 1].map((k) =>
      tube(
        [
          [k * 0.3, -0.4, 0.7],
          [k * 0.55, -0.88, 0.8],
        ],
        0.04,
        cream,
        4,
      ),
    ),
    win = [-1, 1].flatMap((k) =>
      [-0.15, -0.6].map((z) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), P({ color: '#bfe4ee', roughness: 0.05 }));
        m.scale.set(0.25, 1, 1);
        m.position.set(k * (0.55 + z * 0.1), 0.16, z);
        return m;
      }),
    );
  const prop = new THREE.Group();
  prop.position.z = 1.98;
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 20, 14),
    P({ color: '#d7a548', roughness: 0.25, clearcoat: 1 }),
  );
  nose.scale.z = 1.3;
  prop.add(
    nose,
    ...[0, 1, 2].map((i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.95, 0.03), roast);
      m.geometry.translate(0, 0.5, 0);
      m.rotation.z = i * 2.094;
      return m;
    }),
  );
  const blur = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 32),
    new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.22, side: 2, depthWrite: false }),
  );
  prop.add(blur);
  b.add(body, belly, w1, w2, ...tips, fin, bean(1), bean(-1), glass, ...strut, ...wheels, ...legs, ...win, prop);
  g.traverse((o) => {
    if (o.isMesh && o !== blur) o.castShadow = true;
  });
  g.userData = { prop, body: b };
  return g;
}
// small buildings, one merged mesh each, about 1 unit wide with the door facing +z
export function shopGeometry(type = 'cafe', wall = '#fbf1dc', col = C.cherry) {
  const L = [],
    bx = (w, h, d, x, y, z, c) => L.push([at(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z), c]),
    DK = '#3a2419',
    prism = (w, h, d, y, c) => {
      const f = new THREE.Shape();
      f.moveTo(-w / 2, 0);
      f.lineTo(0, h);
      f.lineTo(w / 2, 0);
      f.closePath();
      L.push([at(new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: false }), 0, y, -d / 2), c]);
    },
    awn = (y, z, w) => {
      for (let i = 0; i < 6; i++) {
        const g = new THREE.BoxGeometry(w / 6, 0.04, 0.26);
        g.rotateX(0.5);
        L.push([at(g, -w / 2 + ((i + 0.5) * w) / 6, y, z), i % 2 ? '#fffaf0' : col]);
      }
    };
  if (type === 'farm') {
    bx(0.55, 0.34, 0.42, -0.15, 0, -0.12, wall);
    const f = new THREE.ConeGeometry(0.46, 0.3, 4);
    f.rotateY(Math.PI / 4);
    L.push([at(f, -0.15, 0.49, -0.12), col]);
    bx(0.12, 0.2, 0.02, -0.15, 0, 0.1, DK);
    const r = rng(5);
    for (let i = 0; i < 8; i++) {
      const x = 0.28 + (i % 2) * 0.2,
        z = -0.4 + Math.floor(i / 2) * 0.25;
      L.push([at(new THREE.IcosahedronGeometry(0.105, 0), x, 0.11, z), i % 3 ? '#35603f' : '#2b8a54']);
    }
  } else if (type === 'street') {
    bx(0.7, 0.3, 0.34, 0, 0.12, 0, wall);
    bx(0.74, 0.04, 0.4, 0, 0.42, 0, '#8a4a24');
    bx(0.03, 0.5, 0.03, -0.32, 0.42, -0.12, DK);
    bx(0.03, 0.5, 0.03, 0.32, 0.42, -0.12, DK);
    awn(0.93, 0.02, 0.86);
    awn(0.95, -0.18, 0.86);
    for (const x of [-0.22, 0.22]) {
      const w = new THREE.TorusGeometry(0.1, 0.025, 6, 14);
      L.push([at(w, x, 0.1, 0.19), DK]);
    }
    L.push([at(new THREE.CylinderGeometry(0.06, 0.08, 0.16, 10), 0.18, 0.54, 0), '#c96f3b']);
  } else if (type === 'museum') {
    bx(0.96, 0.06, 0.72, 0, 0, 0, '#e6dcc2');
    bx(0.8, 0.46, 0.5, 0, 0.06, -0.05, wall);
    for (const x of [-0.34, -0.12, 0.12, 0.34])
      L.push([at(new THREE.CylinderGeometry(0.045, 0.05, 0.46, 10), x, 0.29, 0.27), '#fffaf0']);
    bx(0.92, 0.06, 0.68, 0, 0.52, 0, '#fffaf0');
    prism(0.92, 0.24, 0.66, 0.58, col);
    bx(0.14, 0.3, 0.02, 0, 0.06, 0.21, DK);
  } else {
    const H = type === 'heritage' ? 0.72 : 0.52,
      W = type === 'roastery' ? '#b8674a' : wall;
    bx(0.84, H, 0.6, 0, 0, 0, W);
    if (type === 'heritage') {
      prism(0.98, 0.3, 0.72, H, col);
      bx(0.16, 0.3, 0.02, 0, 0, 0.305, DK);
      for (const x of [-0.27, 0.27]) {
        bx(0.15, 0.18, 0.02, x, 0.12, 0.305, DK);
        bx(0.15, 0.16, 0.02, x, 0.46, 0.305, '#d7a548');
      }
      bx(0.15, 0.16, 0.02, 0, 0.46, 0.305, DK);
      bx(0.5, 0.07, 0.04, 0, 0.36, 0.31, '#24130c');
    } else {
      bx(0.92, 0.06, 0.68, 0, H, 0, type === 'roastery' ? '#6b3a1c' : col);
      bx(0.42, 0.22, 0.02, -0.14, 0.12, 0.305, type === 'roastery' ? '#2b1a12' : '#ffe9a8');
      bx(0.16, 0.32, 0.02, 0.26, 0, 0.305, DK);
      awn(0.42, 0.4, 0.84);
      if (type === 'roastery') {
        L.push([at(new THREE.CylinderGeometry(0.06, 0.07, 0.36, 10), 0.26, H + 0.22, -0.14), '#6b3a1c']);
        const d = new THREE.CylinderGeometry(0.075, 0.075, 0.03, 14);
        d.rotateX(Math.PI / 2);
        L.push([at(d, -0.14, 0.22, 0.32), C.cherry]);
      } else {
        L.push(
          [at(new THREE.CylinderGeometry(0.13, 0.09, 0.16, 14), 0, H + 0.15, 0.08), '#fffaf0'],
          [at(new THREE.CylinderGeometry(0.112, 0.112, 0.01, 14), 0, H + 0.232, 0.08), '#3a1a0d'],
        );
        const hd = new THREE.TorusGeometry(0.055, 0.018, 6, 12);
        L.push([at(hd, 0.15, H + 0.15, 0.08), '#fffaf0']);
      }
      for (const x of [-0.36, 0.46]) {
        L.push(
          [at(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 12), x, 0.14, 0.56), '#fffaf0'],
          [at(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6), x, 0.07, 0.56), DK],
        );
      }
    }
  }
  return merge(L);
}
export function treeGeometry(kind = 'temp') {
  // about 1 unit tall
  const L = [],
    r = rng(kind.length * 7 + 3),
    bl = (x, y, z, s, c, k = 0.85) => {
      const g = new THREE.IcosahedronGeometry(s, 1);
      g.scale(1, k, 1);
      L.push([at(g, x, y, z), c]);
    },
    tr = (h, a, b, c = '#6b4226') => L.push([at(new THREE.CylinderGeometry(a, b, h, 6), 0, h / 2, 0), c]);
  if (kind === 'palm') {
    L.push([at(new THREE.CylinderGeometry(0.025, 0.045, 0.78, 6), 0, 0.39, 0), '#8a6238']);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785,
        g = new THREE.ConeGeometry(0.075, 0.5, 3);
      g.scale(1, 1, 0.3);
      g.rotateZ(1.95);
      g.translate(0.24, -0.05, 0);
      g.rotateY(a);
      L.push([at(g, 0, 0.8, 0), i % 2 ? '#1f7a48' : '#567f4d']);
    }
  } else if (kind === 'pine') {
    tr(0.25, 0.03, 0.045);
    for (const [y, s, c] of [
      [0.34, 0.27, '#1f5a46'],
      [0.58, 0.21, '#2c6652'],
      [0.8, 0.14, '#3b7a62'],
    ])
      L.push([at(new THREE.ConeGeometry(s, 0.34, 8), 0, y, 0), c]);
  } else if (kind === 'flat') {
    tr(0.58, 0.025, 0.05);
    for (const [x, y, z, s, c] of [
      [0, 0.72, 0, 0.36, '#5f8a3a'],
      [0.2, 0.8, 0.08, 0.25, '#78a048'],
      [-0.2, 0.78, -0.08, 0.24, '#4f7a34'],
    ])
      bl(x, y, z, s, c, 0.3);
  } else if (kind === 'cypress') {
    tr(0.12, 0.03, 0.04);
    const g = new THREE.IcosahedronGeometry(0.42, 1);
    g.scale(0.32, 1.08, 0.32);
    L.push([at(g, 0, 0.55, 0), '#2f6b48']);
  } else {
    tr(0.36, 0.035, 0.055);
    bl(0, 0.62, 0, 0.29, '#4a8a4a');
    bl(0.17, 0.54, 0.09, 0.19, '#5f9a4c');
    bl(-0.16, 0.56, -0.08, 0.2, '#3f7a45');
  }
  return merge(L);
}
export { P, mesh, G, ring, cyl, box, tube, lathe, ball, pot, V, taper, handle, cupBody, saucer, main, flutes };
