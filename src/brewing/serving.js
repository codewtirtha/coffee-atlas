// How a drink comes to the table: the cup from cups.js, what stands beside it, and the tray or
// board below.
// Everything is built from code in the same scale, one unit is 6 cm.
import { THREE, rng, lerp, GLSL } from '../engine/core.js';
import {
  P,
  mesh,
  G,
  ring,
  cyl,
  box,
  tube,
  lathe,
  ball,
  pot,
  V,
  handle,
  taper,
  mat,
  disc,
  makeModel,
  merge,
} from '../art/models.js';
import { cup } from './cups.js';

const M = (c, o = {}) => P({ color: c, roughness: 0.5, ...o }),
  china = (c) => P({ color: c, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }),
  at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => {
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    return o;
  };
// a baked or fried crust: light where it touches the plate, darker on top, with a fine grain
function crust(a, b, o = {}) {
  const m = P({ color: '#fff', roughness: 0.82, ...o }),
    u = { cA: { value: new THREE.Color(a) }, cB: { value: new THREE.Color(b) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQ,vNq;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;vNq=normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQ,vNq;uniform vec3 cA,cB;' + GLSL)
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nfloat q=fbm(vQ*6.);diffuseColor.rgb=mix(cA,cB,clamp(smoothstep(-.35,.95,vNq.y)*.8+(q-.5)*1.3,0.,1.))*(.84+.34*fbm(vQ*26.));',
      );
  };
  m.customProgramCacheKey = () => 'crust';
  return m;
}
let RIM = '#a5382b'; // the painted line on every plate and bowl, in the colour of the country
// turned walnut with rings and grain
const walnut = () => {
  const m = P({ color: '#7d5233', roughness: 0.52, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQ;' + GLSL)
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nfloat q=fbm(vec3(vQ.x*.9,1.,vQ.z*7.)+fbm(vQ*1.3)*1.6),w=fbm(vec3(vQ.x*3.,2.,vQ.z*46.));diffuseColor.rgb*=.62+.52*q+.30*w;',
      );
  };
  m.customProgramCacheKey = () => 'walnut';
  return m;
};
const plate = (r, c = '#f8f2e3') =>
    G(
      lathe(
        [
          [0, 0.02],
          [r * 0.56, 0.02],
          [r * 0.62, 0.04],
          [r * 0.97, 0.14],
          [r, 0.155],
          [r * 0.97, 0.168],
          [r * 0.62, 0.08],
          [0, 0.058],
        ],
        china(c),
        { soft: false },
      ),
      ring(r * 0.915, 0.011, M(RIM, { roughness: 0.3 }), 0.149),
    ),
  bowl = (r, h, c = '#f8f2e3', m) =>
    G(
      pot(
        [
          [r * 0.42, 0],
          [r * 0.5, 0.04],
          [r * 0.86, h * 0.48],
          [r, h],
        ],
        m || china(c),
        0.035,
      ),
      ring(r * 0.985, 0.012, M(RIM, { roughness: 0.3 }), h * 0.9),
    );
const heap = (geo, m, n, R, H, y, seed, a = 0.8, b = 1.2, tip = 1) => {
  const k = rng(seed),
    im = new THREE.InstancedMesh(geo, m, n),
    A = new THREE.Matrix4(),
    E = new THREE.Euler(),
    Q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const t = i * 2.39996 + k() * 0.5,
      q = Math.sqrt((i + 0.5) / n) * R,
      s = lerp(a, b, k());
    E.set(tip * (k() - 0.5) * 3, k() * 6.283, tip * (k() - 0.5) * 3);
    A.compose(V(Math.cos(t) * q, y + H * (1 - (q / R) ** 2), Math.sin(t) * q), Q.setFromEuler(E), V(s, s, s));
    im.setMatrixAt(i, A);
  }
  im.castShadow = im.receiveShadow = true;
  return im;
};
const dome = (r, h, m) => {
    const o = mesh(new THREE.SphereGeometry(1, 36, 14, 0, 6.2832, 0, Math.PI / 2), m);
    o.scale.set(r, h, r);
    return o;
  },
  egg = (rx, ry, rz, m) => {
    const o = mesh(new THREE.SphereGeometry(1, 26, 18), m);
    o.scale.set(rx, ry, rz);
    return o;
  };
function blob(n, r, spread, seed) {
  const k = rng(seed),
    L = [];
  let c = 0;
  for (let i = 0; i < n; i++) {
    const g = new THREE.IcosahedronGeometry(r * (0.7 + k() * 0.6), 2);
    g.translate((k() - 0.5) * spread, (k() - 0.5) * spread * 0.8, (k() - 0.5) * spread);
    const t = g.index ? g.toNonIndexed() : g;
    L.push(t);
    c += t.attributes.position.count;
  }
  const p = new Float32Array(c * 3),
    q = new Float32Array(c * 3);
  let o = 0;
  for (const g of L) {
    p.set(g.attributes.position.array, o);
    q.set(g.attributes.normal.array, o);
    o += g.attributes.position.array.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(q, 3));
  return g;
}
const slab = (pts, h, m, bev = 0.02) => {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: h,
    bevelEnabled: bev > 0,
    bevelSize: bev,
    bevelThickness: bev,
    bevelSegments: 2,
  });
  g.rotateX(-Math.PI / 2);
  return mesh(g, m);
};
const wedge = (r, a, n = 8) => [
  [0, 0],
  ...Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n - 0.5) * a;
    return [Math.sin(t) * r, Math.cos(t) * r];
  }),
];
const loaf = (w, h) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(-w / 2, h * 0.62);
    s.bezierCurveTo(-w * 0.66, h * 0.66, -w * 0.62, h, -w * 0.3, h);
    s.lineTo(w * 0.3, h);
    s.bezierCurveTo(w * 0.62, h, w * 0.66, h * 0.66, w / 2, h * 0.62);
    s.lineTo(w / 2, 0);
    s.closePath();
    return s;
  },
  slice = (w, h, t, crumb, edge) => {
    const a = new THREE.ExtrudeGeometry(loaf(w, h), { depth: t, bevelEnabled: false }),
      b = new THREE.ExtrudeGeometry(loaf(w * 0.91, h * 0.91), { depth: t + 0.012, bevelEnabled: false });
    a.translate(0, -h / 2, -t / 2);
    b.translate(0, -h * 0.455 - h * 0.002, -t / 2 - 0.006);
    return G(mesh(a, edge), mesh(b, crumb));
  };
export function spoon(L = 2.0, m = 'steel') {
  const b = mesh(
    new THREE.SphereGeometry(0.2, 28, 14, 0, 6.2832, Math.PI / 2, Math.PI / 2),
    mat(m).clone(),
    -L * 0.5 + 0.25,
    0.12,
  );
  b.material.side = 2;
  b.scale.set(1.35, 0.5, 0.95);
  return G(
    b,
    tube(
      [
        [-L * 0.5 + 0.5, 0.115, 0],
        [-L * 0.1, 0.15, 0],
        [L * 0.32, 0.12, 0],
        [L * 0.5, 0.13, 0],
      ],
      0.03,
      m,
      30,
    ),
  );
}
const clear = (p, liquid, c, fill = 0.82, o = {}) => {
  const g = G(pot(p, 'glass', 0.03)),
    T = p.at(-1),
    r = (y) => {
      for (let i = 1; i < p.length; i++)
        if (p[i][1] >= y) {
          const a = p[i - 1],
            b = p[i];
          return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1));
        }
      return T[0];
    },
    h = T[1] * fill,
    m = P({
      color: c,
      roughness: 0.04,
      transparent: /water|pale/.test(liquid),
      opacity: liquid === 'water' ? 0.34 : liquid === 'pale' ? 0.62 : 1,
      depthWrite: !/water|pale/.test(liquid),
      clearcoat: 0.6,
    }),
    L = [new THREE.Vector2(0.001, 0.06)];
  for (let i = 0; i <= 8; i++) {
    const y = lerp(0.06, h, i / 8);
    L.push(new THREE.Vector2(r(y) - 0.035, y));
  }
  L.push(new THREE.Vector2(0.001, h));
  const w = new THREE.Mesh(new THREE.LatheGeometry(L, 48), m);
  g.add(w);
  g.children[0].renderOrder = 5;
  const e = ring(T[0] - 0.015, 0.014, M('#fff', { transparent: true, opacity: 0.7, roughness: 0.05 }), T[1] + 0.008);
  g.add(
    e,
    cyl(p[0][0], p[0][0], 0.05, M('#e6f2f4', { transparent: true, opacity: 0.5, roughness: 0.05, depthWrite: false })),
  );
  if (liquid === 'water')
    g.add(
      at(
        disc(r(h) - 0.035, M('#e8f7fa', { transparent: true, opacity: 0.55, roughness: 0.02, depthWrite: false })),
        0,
        h,
        0,
        0,
        -Math.PI / 2,
      ),
    );
  return g;
};
// clear things leave a small shadow at their foot
const foot = (g, r) => {
  const o = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, 0.16, 32),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  );
  o.position.y = 0.08;
  o.castShadow = true;
  o.userData.cast = 1;
  g.add(o);
  return g;
};
const crumbs = (c, n, r, y, s) => heap(new THREE.IcosahedronGeometry(0.02, 0), M(c, { roughness: 1 }), n, r, 0, y, s);

// ---------------------------------------------------------------- one builder per kind: (name in small letters, palette) => group
const S = {
  water: (n) => {
    const g = foot(
      clear(
        [
          [0.36, 0],
          [0.39, 0.04],
          [0.45, 1.32],
        ],
        'water',
        '#cfe8ee',
        0.82,
      ),
      0.36,
    );
    if (n.includes('soda'))
      g.add(
        heap(
          new THREE.SphereGeometry(0.018, 8, 6),
          M('#fff', { transparent: true, opacity: 0.8 }),
          40,
          0.34,
          0,
          1.08,
          3,
        ),
      );
    if (n.includes('mint')) {
      g.add(at(cyl(0.24, 0.24, 0.04, M('#f2d95a')), 0.12, 0.9, 0.1, 0, 0.5));
      for (let i = 0; i < 3; i++)
        g.add(
          at(
            egg(0.13, 0.02, 0.075, M('#4f8a3a', { side: 2 })),
            Math.cos(i * 2.1) * 0.16,
            1.12,
            Math.sin(i * 2.1) * 0.16,
            i,
            0,
            0.3,
          ),
        );
    }
    return g;
  },
  icecup: () => {
    const g = foot(
        clear(
          [
            [0.46, 0],
            [0.5, 0.05],
            [0.54, 1.15],
          ],
          'water',
          '#dff1f5',
          0.18,
        ),
        0.46,
      ),
      m = M('#eaf6f9', { roughness: 0.06, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false });
    for (let i = 0; i < 7; i++)
      g.add(
        at(
          mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), m),
          Math.cos(i * 2.4) * 0.2,
          0.26 + Math.floor(i / 2) * 0.27,
          Math.sin(i * 2.4) * 0.2,
          i,
          i * 0.4,
          i * 0.7,
        ),
      );
    return g;
  },
  tea: (n) => {
    const g = clear(
      [
        [0.36, 0],
        [0.39, 0.04],
        [0.46, 1.3],
      ],
      n.includes('jasmine') ? 'pale' : 'tea',
      n.includes('jasmine') ? '#dba33c' : '#b0632a',
      0.84,
    );
    if (n.includes('iced')) {
      const m = M('#eaf6f9', { roughness: 0.06, transparent: true, opacity: 0.6, depthWrite: false });
      for (let i = 0; i < 3; i++)
        g.add(
          at(
            mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), m),
            Math.cos(i * 2.1) * 0.16,
            1.1,
            Math.sin(i * 2.1) * 0.16,
            i,
            i * 0.5,
          ),
        );
    }
    return g;
  },
  shot: (n) =>
    clear(
      [
        [0.24, 0],
        [0.27, 0.05],
        [0.34, 0.82],
      ],
      /raki|mirabelle/.test(n) ? 'water' : 'x',
      /raki/.test(n)
        ? '#eef3f0'
        : /mirabelle/.test(n)
          ? '#f0dc9a'
          : /cherry/.test(n)
            ? '#7a1224'
            : /balm|tincture/.test(n)
              ? '#2a130c'
              : '#b86a24',
      0.8,
    ),
  sachet: (n, c) =>
    G(
      plate(0.72, c.dish),
      [0, 1].map((i) =>
        at(
          G(
            box(0.36, 0.07, 0.92, M('#fdfbf3', { roughness: 0.7 })),
            box(0.365, 0.074, 0.22, M(c.A, { roughness: 0.7 }), 0, 0, 0.18),
          ),
          -0.1 + i * 0.22,
          0.1 + i * 0.05,
          0,
          0.5 - i * 0.7,
        ),
      ),
    ),
  cubes: (n, c) => {
    const w = M(/molasykur/.test(n) ? '#f4ead2' : '#ffffff', { roughness: 0.85 });
    return G(
      plate(0.62, c.dish),
      [
        [-0.16, 0.07, 0.1, 0.3],
        [0.15, 0.07, 0.12, 0.9],
        [0, 0.07, -0.18, 0.1],
        [0.03, 0.27, 0.02, 0.6],
      ].map(([x, y, z, r]) => at(mesh(new THREE.BoxGeometry(0.24, 0.2, 0.24), w), x, y + 0.1, z, r)),
    );
  },
  sugar: (n, c) => {
    const w = M('#fffdf6', { roughness: 1 });
    return G(
      bowl(0.56, 0.56, c.dish),
      at(dome(0.5, 0.16, w), 0, 0.42, 0),
      crumbs('#ffffff', 50, 0.46, 0.5, 5),
      at(spoon(1.25), 0.42, 0.5, 0.1, -0.35, 0, 0.5),
    );
  },
  honey: () =>
    G(
      pot(
        [
          [0.36, 0],
          [0.46, 0.08],
          [0.5, 0.4],
          [0.38, 0.66],
          [0.42, 0.74],
        ],
        'glass',
        0.03,
      ),
      at(
        lathe(
          [
            [0, 0],
            [0.34, 0],
            [0.43, 0.08],
            [0.46, 0.36],
            [0.38, 0.52],
            [0, 0.52],
          ],
          M('#e0951e', { roughness: 0.08, clearcoat: 1 }),
        ),
        0,
        0.04,
        0,
      ),
      at(
        G(
          cyl(0.03, 0.03, 1.1, 'wood'),
          [0, 1, 2, 3].map((i) => at(cyl(0.11, 0.11, 0.045, 'wood'), 0, i * 0.07, 0)),
        ),
        0.06,
        0.22,
        0,
        0,
        0,
        -0.32,
      ),
    ),
  jam: () =>
    G(
      pot(
        [
          [0.24, 0],
          [0.3, 0.05],
          [0.46, 0.26],
          [0.5, 0.46],
        ],
        'glass',
        0.03,
      ),
      at(dome(0.42, 0.14, M('#8e1230', { roughness: 0.1, clearcoat: 1 })), 0, 0.3, 0),
      at(
        lathe(
          [
            [0, 0],
            [0.22, 0],
            [0.4, 0.24],
            [0, 0.26],
          ],
          M('#8e1230', { roughness: 0.1, clearcoat: 1 }),
        ),
        0,
        0.06,
        0,
      ),
      at(spoon(1.1), 0.34, 0.36, 0, -0.3, 0, 0.45),
    ),
  jug: (n, c) => {
    const hot = n.includes('water'),
      m = hot || n.includes('hot milk') ? mat('steel') : china(c.dish),
      s = pot(
        [
          [0.28, 0],
          [0.36, 0.05],
          [0.42, 0.3],
          [0.32, 0.72],
          [0.38, 0.9],
        ],
        m,
        0.03,
      ),
      k = n.includes('cream') ? '#fdf3dc' : '#ffffff';
    return G(
      s,
      handle(-0.38, 0.22, 0.78, -0.28, 0.035, m),
      taper(
        [
          [0.27, 0.74, 0],
          [0.4, 0.85, 0],
          [0.49, 0.95, 0],
        ],
        0.12,
        0.03,
        m,
      ),
      hot
        ? at(disc(0.32, M('#dcebee', { roughness: 0.02 })), 0, 0.76, 0, 0, -Math.PI / 2)
        : at(disc(0.335, M(k, { roughness: 0.3 })), 0, 0.78, 0, 0, -Math.PI / 2),
    );
  },
  cruet: () =>
    G(
      clear(
        [
          [0.3, 0],
          [0.36, 0.06],
          [0.36, 0.5],
          [0.14, 0.86],
          [0.12, 1.15],
          [0.17, 1.22],
        ],
        'x',
        '#1d0c05',
        0.52,
      ),
      at(ball(0.12, 'glass', 0, 0), 0, 1.33, 0),
    ),
  popcorn: (n, c) => {
    const m = crust('#e2ab4e', '#fffaf0'),
      g = blob(7, 0.046, 0.125, 11);
    return G(
      ring(0.66, 0.06, 'wood', 0.28),
      pot(
        [
          [0.34, 0],
          [0.46, 0.03],
          [0.62, 0.2],
          [0.68, 0.3],
        ],
        crust('#c98f4c', '#a5642c'),
        0.03,
      ),
      [0.42, 0.56].map((r, i) => ring(r + 0.02, 0.02, M(i ? c.A : '#6b3a1c', { roughness: 0.9 }), 0.08 + i * 0.07)),
      at(dome(0.54, 0.27, M('#dba95a', { roughness: 1 })), 0, 0.2, 0),
      heap(g, m, 120, 0.57, 0.3, 0.26, 4, 0.75, 1.3),
    );
  },
  dates: (n, c) => {
    const k = rng(6),
      L = [
        [-0.3, 0.16, 0.5],
        [0.12, 0.34, 1.1],
        [0.36, -0.02, 2.0],
        [-0.05, -0.08, 0.2],
        [-0.36, -0.26, 2.6],
        [0.14, -0.36, 1.6],
        [0.03, 0.12, 0.9],
      ];
    return G(
      plate(0.84, c.dish),
      L.map(([x, z, t], i) => at(date(i, k), x, i === 6 ? 0.33 : 0.175, z, t + k() * 0.4)),
    );
  },
  raisins: (n, c) =>
    G(
      bowl(0.5, 0.36, c.dish),
      at(dome(0.42, 0.12, M('#3a1c1a')), 0, 0.24, 0),
      heap(raisin(), M('#5a2c2a', { roughness: 0.62 }), 64, 0.38, 0.11, 0.3, 5, 0.8, 1.2, 1),
      heap(raisin(), M('#7d4a24', { roughness: 0.55 }), 34, 0.37, 0.115, 0.305, 8, 0.8, 1.15, 1),
    ),
  nuts: (n, c) => {
    const p = n.includes('pistach'),
      corn = n.includes('corn');
    return G(
      bowl(0.56, 0.38, c.dish),
      at(dome(0.46, 0.14, M(p ? '#a9a05e' : corn ? '#c98f2c' : '#b98a4c')), 0, 0.25, 0),
      p
        ? heap(
            pistachio(),
            new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: 2 }),
            40,
            0.38,
            0.14,
            0.33,
            9,
            0.85,
            1.1,
            0.7,
          )
        : corn
          ? heap(kernel(), M('#e2ab3c', { roughness: 0.6 }), 90, 0.42, 0.13, 0.33, 9)
          : heap(peanut(), crust('#ecd09c', '#a87a40'), 22, 0.33, 0.17, 0.33, 9, 0.9, 1.1, 0.2),
    );
  },
  lokum: (n, c) => {
    const k = [
      ['#e8879a', -0.2, 0.1, 0.2],
      ['#f3e2b8', 0.2, 0.14, 0.7],
      ['#b7c98a', 0, -0.2, 1.1],
    ];
    return G(
      plate(0.64, c.dish),
      k.map(([h, x, z, r]) => at(box(0.32, 0.26, 0.32, crust(h, '#fdf3ee', { roughness: 0.9 })), x, 0.07, z, r)),
    );
  },
  halva: (n, c) => {
    if (/halwa/.test(n))
      return G(
        bowl(0.56, 0.34, c.dish),
        at(dome(0.47, 0.1, M('#a4511a', { roughness: 0.08, clearcoat: 1 })), 0, 0.23, 0),
        heap(new THREE.SphereGeometry(0.045, 8, 6), M('#f0dfb8'), 12, 0.34, 0.06, 0.32, 7),
        at(spoon(1.0), 0.36, 0.3, 0.1, -0.4, 0, 0.35),
      );
    const kash = n.includes('kash'),
      m = kash ? crust('#d9a24c', '#b06a26') : crust('#e6cfa0', '#cfae76');
    return G(
      plate(0.74, c.dish),
      [
        [-0.24, 0.12, 0.25],
        [0.24, 0.1, -0.3],
        [0.02, -0.24, 0.9],
      ].map(([x, z, r], i) => {
        const b = at(box(0.44, kash ? 0.16 : 0.3, 0.34, m), x, 0.07, z, r);
        if (kash) {
          const q = heap(blob(2, 0.05, 0.07, 2), M('#e6b970'), 9, 0.17, 0, 0.24, i + 4);
          q.position.set(x, 0, z);
          return G(b, q);
        }
        return b;
      }),
    );
  },
  spice: (n, c) =>
    G(
      plate(0.62, c.dish),
      [0, 1, 2, 3, 4, 5].map((i) =>
        at(
          pod(i % 2 ? '#b3bd82' : '#97a764'),
          Math.cos(i * 1.05) * 0.22 - 0.08,
          0.115,
          Math.sin(i * 1.05) * 0.22,
          i * 1.3,
        ),
      ),
      !n.includes('cinn')
        ? []
        : [0, 1].map((i) =>
            at(cyl(0.05, 0.05, 0.8, M('#a3542a', { roughness: 0.9 })), 0.3 + i * 0.1, 0.12, -0.4, 0, Math.PI / 2, 0.12),
          ),
    ),
  nata: (n, c) =>
    G(
      plate(0.78, c.dish),
      [
        [-0.28, 0.02],
        [0.32, 0.06],
      ].map(([x, z], i) =>
        at(
          G(
            lathe(
              [
                [0, 0],
                [0.24, 0],
                [0.36, 0.24],
                [0.34, 0.25],
                [0.3, 0.2],
                [0, 0.2],
              ],
              crust('#eec079', '#b06a2c'),
              { soft: false },
            ),
            [0.27, 0.31, 0.35].map((r, j) => ring(r, 0.018, crust('#e8b468', '#a8602a'), 0.09 + j * 0.07)),
            at(disc(0.31, M('#f3c33c', { roughness: 0.15, clearcoat: 1 })), 0, 0.215, 0, 0, -Math.PI / 2),
            [0, 1, 2, 3, 4].map((j) =>
              at(
                disc(0.05 + (j % 3) * 0.025, M('#5a2a10', { roughness: 0.3 })),
                Math.cos(j * 1.4 + i) * 0.16,
                0.219 + j * 0.0006,
                Math.sin(j * 1.4 + i) * 0.16,
                0,
                -Math.PI / 2,
              ),
            ),
          ),
          x,
          0.07,
          z,
        ),
      ),
    ),
  croissant: (n, c) => {
    const m = crust('#efbf74', '#a55a20', { roughness: 0.5, clearcoat: 0.25 }),
      L = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 2.5,
        r = 0.3 * Math.cos(a * 0.82) + 0.05;
      L.push(at(egg(0.16, r * 0.82, r, m), Math.sin(a) * 0.62, 0.08 + r * 0.72, -Math.cos(a) * 0.62 + 0.42, -a));
    }
    return G(plate(0.98, c.dish), G(L));
  },
  speculoos: (n, c) =>
    G(
      plate(0.66, c.dish),
      [0, 1].map((i) =>
        at(
          G(
            box(0.42, 0.09, 0.92, crust('#c98a48', '#9a5522')),
            [-0.3, -0.15, 0, 0.15, 0.3].map((z) => box(0.36, 0.1, 0.03, crust('#a9642c', '#7f431a'), 0, 0, z)),
          ),
          -0.08 + i * 0.22,
          0.08 + i * 0.06,
          0,
          0.4 - i * 0.5,
        ),
      ),
    ),
  wafer: (n, c) => {
    const v = n.includes('vof'),
      m = crust('#efc684', '#c98a42');
    const one = (w, d) =>
      G(
        box(w, 0.07, d, m),
        Array.from({ length: 5 }, (_, i) =>
          box(0.02, 0.085, d * 0.94, crust('#d9a258', '#a8682c'), (i / 4 - 0.5) * w * 0.8, 0, 0),
        ),
        Array.from({ length: 5 }, (_, i) =>
          box(w * 0.94, 0.085, 0.02, crust('#d9a258', '#a8682c'), 0, 0, (i / 4 - 0.5) * d * 0.8),
        ),
      );
    return G(
      plate(0.74, c.dish),
      v
        ? [0, 1].map((i) => at(one(0.72, 0.72), -0.06 + i * 0.14, 0.08 + i * 0.09, 0, 0.3 + i * 0.5))
        : [0, 1].map((i) => at(one(0.3, 0.95), -0.12 + i * 0.28, 0.08 + i * 0.04, 0, 0.4 - i * 0.35)),
    );
  },
  rusk: (n, c) => {
    const m = crust('#ecc588', '#b87434');
    if (/ka’ak|kaak|rosquilla/.test(n))
      return G(
        plate(0.8, c.dish),
        [
          [-0.24, 0.1],
          [0.28, 0.06],
          [0.02, -0.18],
        ].map(([x, z], i) => {
          const t = ring(0.23, 0.085, m, 0.16 + (i === 2 ? 0.12 : 0), x, z);
          return t;
        }),
      );
    return G(
      plate(0.86, c.dish),
      [0, 1, 2].map((i) =>
        at(
          slice(0.46, 0.95, 0.17, crust('#f3d9a4', '#dcae68'), m),
          -0.26 + i * 0.27,
          0.17 + i * 0.02,
          0,
          0.2 - i * 0.12,
          Math.PI / 2 - 0.12,
          0,
        ),
      ),
    );
  },
  toast: (n, c) => {
    const kaya = n.includes('kaya'),
      e = crust('#c98a48', '#7a4218'),
      f = crust('#f0c98a', '#cf9650'),
      t = kaya ? 0.1 : 0.16;
    return G(
      plate(1.02, c.dish),
      kaya
        ? [
            [-0.28, 0],
            [0.3, 0.04],
          ].map(([x, z], i) =>
            at(
              G(
                box(0.5, 0.1, 0.98, f),
                box(0.48, 0.05, 0.95, M('#c9a83a', { roughness: 0.5 }), 0, 0.1),
                box(0.4, 0.05, 0.85, M('#fbeeb4', { roughness: 0.4 }), 0, 0.14),
                box(0.5, 0.1, 0.98, e, 0, 0.18),
              ),
              x,
              0.07,
              z,
              0.12 - i * 0.2,
            ),
          )
        : [0, 1].map((i) =>
            at(
              G(
                slice(0.86, 0.9, t, f, e),
                n.includes('butter') || !n.includes('kissa')
                  ? at(
                      box(0.3, 0.24, 0.05, M('#f8df86', { roughness: 0.3, clearcoat: 0.6 })),
                      0.04,
                      -0.12,
                      t / 2 + 0.03,
                    )
                  : [],
              ),
              -0.16 + i * 0.34,
              0.17 + i * 0.1,
              0.02 * i,
              0,
              -Math.PI / 2 + 0.08 * i,
              0.3 - i * 0.5,
            ),
          ),
    );
  },
  eggs: () =>
    G(
      plate(0.84, '#f4efe2'),
      [
        [-0.2, 0.06],
        [0.2, 0.02],
      ].map(([x, z]) =>
        at(
          G(
            egg(0.2, 0.26, 0.2, crust('#eecfa6', '#e0b484', { roughness: 0.55 })),
            at(disc(0.11, M('#fffdf2')), 0.02, 0.222, 0.06, 0, -Math.PI / 2 + 0.1),
          ),
          x,
          0.3,
          z,
          0,
          0,
          x * 0.5,
        ),
      ),
      at(
        pot(
          [
            [0.12, 0],
            [0.2, 0.04],
            [0.22, 0.14],
          ],
          china('#f4efe2'),
          0.02,
        ),
        0.5,
        0.1,
        0.36,
      ),
      at(disc(0.18, M('#2a120a', { roughness: 0.1 })), 0.5, 0.21, 0.36, 0, -Math.PI / 2),
    ),
  baguette: (n) => {
    const m = crust('#efc27c', '#b06a28'),
      b = mesh(new THREE.CapsuleGeometry(0.3, 1.6, 10, 28), m);
    b.rotation.z = Math.PI / 2;
    b.scale.set(0.82, 1, 1);
    b.position.y = 0.25;
    const cuts = [-0.6, -0.2, 0.2, 0.6].map((x) =>
      at(egg(0.24, 0.035, 0.06, crust('#f8e2b4', '#e8c488')), x, 0.485, 0, 0.7),
    );
    return G(
      b,
      cuts,
      !n.includes('sand')
        ? []
        : [
            at(box(1.7, 0.05, 0.6, M('#6f9a3f', { roughness: 0.8 })), 0, 0.24, 0.02),
            at(box(1.6, 0.05, 0.56, M('#a8553a')), 0, 0.285, 0.03),
          ],
    );
  },
  bun: (n, c) => {
    const m = crust('#efc684', '#ae6828', { roughness: 0.55, clearcoat: 0.15 });
    if (/mahamri|sopaip/.test(n))
      return G(
        plate(0.86, c.dish),
        [0, 1, 2].map((i) => {
          const t = slab(
            [
              [-0.36, -0.3],
              [0.36, -0.3],
              [0, 0.42],
            ],
            0.13,
            crust('#e2a350', '#a5601f'),
            0.07,
          );
          return at(t, [-0.24, 0.28, 0.02][i], 0.1 + (i === 2 ? 0.16 : 0), [0.12, 0.14, -0.14][i], i * 0.8);
        }),
      );
    if (/rice cake|coconut cake|mofo|bake/.test(n))
      return G(
        plate(0.86, c.dish),
        [
          [-0.26, 0.1],
          [0.27, 0.12],
          [0, -0.22],
        ].map(([x, z], i) =>
          at(
            lathe(
              [
                [0, 0],
                [0.22, 0],
                [0.3, 0.08],
                [0.28, 0.2],
                [0.14, 0.27],
                [0, 0.28],
              ],
              /rice|coconut/.test(n) ? crust('#fbf3e0', '#e6cfa0') : m,
            ),
            x,
            0.07 + (i === 2 ? 0.05 : 0),
            z,
          ),
        ),
      );
    if (/churchkh/.test(n))
      return G(
        plate(0.86, c.dish),
        [0, 1].map((i) =>
          G(
            [0, 1, 2, 3, 4, 5].map((j) =>
              at(egg(0.13, 0.11, 0.11, M('#5a1f16', { roughness: 0.4 })), -0.5 + j * 0.2, 0.17, -0.12 + i * 0.28),
            ),
          ),
        ),
      );
    const big = lathe(
      [
        [0, 0],
        [0.48, 0],
        [0.6, 0.1],
        [0.58, 0.28],
        [0.38, 0.46],
        [0, 0.54],
      ],
      m,
    );
    const g = G(plate(0.92, c.dish), at(big, -0.08, 0.07, 0));
    if (n.includes('concha'))
      for (let i = 0; i < 6; i++)
        g.add(
          at(
            tube(
              [
                [-0.46, 0.16, 0],
                [-0.3, 0.42, 0.05],
                [0, 0.55, 0.1],
                [0.3, 0.42, 0.05],
                [0.46, 0.16, 0],
              ].map(([x, y, z]) => [
                x * Math.cos((i - 2.5) * 0.34),
                y,
                (i - 2.5) * 0.17 * (1 - Math.abs(x) * 0.3) + z * 0,
              ]),
              0.03,
              M(i % 2 ? '#f7dfe0' : '#f3c9cf', { roughness: 0.9 }),
              20,
            ),
            -0.08,
            0.07,
            0,
          ),
        );
    if (n.includes('cheese') || n.includes('almoj'))
      return G(
        plate(0.9, c.dish),
        [
          [-0.26, 0.1],
          [0.27, 0.12],
          [0, -0.24],
          [0.02, 0.06],
        ].map(([x, z], i) =>
          at(
            lathe(
              [
                [0, 0],
                [0.18, 0],
                [0.25, 0.08],
                [0.23, 0.22],
                [0.12, 0.32],
                [0, 0.34],
              ],
              crust('#f6d891', '#cf8f3c'),
            ),
            x,
            i === 3 ? 0.3 : 0.07,
            z,
          ),
        ),
      );
    return g;
  },
  flat: (n, c) => {
    const ch = n.includes('chipa');
    if (ch)
      return G(
        plate(0.86, c.dish),
        [
          [-0.24, 0.1],
          [0.28, 0.04],
        ].map(([x, z], i) => ring(0.27, 0.11, crust('#efc57a', '#b87630'), 0.18 + i * 0.05, x, z)),
      );
    const m = crust(/tortil|quesad/.test(n) ? '#f3dfae' : '#f0dcae', /arepa/.test(n) ? '#c98d42' : '#b98347');
    return G(
      plate(1.02, c.dish),
      Array.from({ length: /arepa/.test(n) ? 2 : 4 }, (_, i) =>
        at(
          cyl(0.72 - i * 0.02, 0.72 - i * 0.02, /arepa/.test(n) ? 0.16 : 0.05, m),
          0.03 * (i % 2),
          0.07 + i * (/arepa/.test(n) ? 0.16 : 0.052),
          0.02 * i,
          i,
        ),
      ),
    );
  },
  donut: (n, c) => {
    const m = crust('#e2a450', '#a05a20', { roughness: 0.6 });
    if (/kaimati/.test(n))
      return G(
        bowl(0.62, 0.4, c.dish),
        heap(
          new THREE.SphereGeometry(0.16, 16, 12),
          crust('#d9923a', '#9a4f16', { roughness: 0.15, clearcoat: 1 }),
          16,
          0.44,
          0.24,
          0.26,
          6,
          0.9,
          1.1,
        ),
      );
    if (/beign|fried/.test(n))
      return G(
        plate(0.92, c.dish),
        [
          [-0.28, 0.1, 0.2],
          [0.28, 0.12, 0.8],
          [0, -0.2, 0.4],
        ].map(([x, z, r], i) => at(box(0.46, 0.26, 0.44, m), x, 0.07 + (i === 2 ? 0.14 : 0), z, r)),
        crumbs('#ffffff', 160, 0.62, 0.18, 3),
        [
          [-0.28, 0.1, 0.34],
          [0.28, 0.12, 0.34],
          [0, -0.2, 0.48],
        ].map(([x, z, y], i) => {
          const q = crumbs('#ffffff', 60, 0.22, y, i);
          q.position.set(x, 0, z);
          return q;
        }),
      );
    return G(
      plate(0.92, c.dish),
      [
        [-0.26, 0.1],
        [0.3, 0.02],
        [0.02, -0.12],
      ].map(([x, z], i) => {
        const t = ring(0.25, 0.13, m, 0.19 + (i === 2 ? 0.19 : 0), x, z);
        return t;
      }),
    );
  },
  bread: (n, c) => {
    const b = n.includes('butter'),
      hon = n.includes('honey'),
      e = crust('#b9763a', '#7a4218'),
      f = crust(hon ? '#e8b468' : '#f6e2b6', hon ? '#cf9042' : '#e8c88c');
    return G(
      plate(1.02, c.dish),
      [0, 1, 2]
        .slice(0, b ? 2 : 3)
        .map((i) =>
          at(
            G(
              slice(0.74, 0.84, 0.16, f, e),
              b ? at(box(0.52, 0.56, 0.02, M('#fbe9a4', { roughness: 0.25, clearcoat: 0.7 })), 0, -0.05, 0.09) : [],
            ),
            -0.26 + i * 0.3,
            0.17 + i * 0.09,
            0.04,
            0,
            -Math.PI / 2 + 0.1 * i,
            0.2 - i * 0.25,
          ),
        ),
    );
  },
  cake: (n, c) => {
    if (/muffin/.test(n))
      return G(
        plate(0.8, c.dish),
        [
          [-0.26, 0.06],
          [0.28, 0.02],
        ].map(([x, z]) =>
          at(
            G(
              lathe(
                [
                  [0, 0],
                  [0.2, 0],
                  [0.28, 0.3],
                  [0, 0.3],
                ],
                M('#8a5a34', { roughness: 0.9 }),
                { soft: false },
              ),
              at(egg(0.33, 0.2, 0.33, crust('#d9984a', '#9a5520')), 0, 0.33, 0),
            ),
            x,
            0.07,
            z,
          ),
        ),
      );
    if (/pine|yazdi|ambon|sand cakes/.test(n))
      return G(
        plate(0.8, c.dish),
        [
          [-0.26, 0.08],
          [0.27, 0.1],
          [0, -0.22],
        ].map(([x, z], i) =>
          /pine/.test(n)
            ? at(
                slab(
                  [
                    [-0.28, -0.2],
                    [0.28, -0.2],
                    [0, 0.3],
                  ],
                  0.12,
                  crust('#efc684', '#c07c34'),
                  0.05,
                ),
                x,
                0.1,
                z,
                i,
              )
            : at(
                G(
                  lathe(
                    [
                      [0, 0],
                      [0.18, 0],
                      [0.25, 0.18],
                      [0.2, 0.3],
                      [0, 0.34],
                    ],
                    crust('#f0c678', '#b87430'),
                  ),
                ),
                x,
                0.07,
                z,
              ),
        ),
      );
    const dark = /ginger|black|salam/.test(n),
      a = crust(dark ? '#7a4422' : '#f6dc9e', dark ? '#5a2f16' : '#e6bd70'),
      i2 = M(dark ? '#3a1c10' : '#fff4dc', { roughness: 0.5 });
    if (/salam/.test(n))
      return G(
        plate(0.8, c.dish),
        [-0.2, 0.1, 0.36].map((x, i) =>
          at(
            G(cyl(0.32, 0.32, 0.1, M('#4a2413', { roughness: 0.5 })), crumbs('#e6bd70', 26, 0.28, 0.105, i + 2)),
            x - 0.05,
            0.12,
            0.02,
            0,
            0,
            0.5,
          ),
        ),
      );
    const w = wedge(1.06, 0.72).map(([x, y]) => [x, y - 0.62]);
    return G(
      plate(0.98, c.dish),
      at(
        G(
          slab(w, 0.19, a),
          at(slab(w, 0.05, i2, 0.012), 0, 0.21, 0),
          at(slab(w, 0.19, a), 0, 0.29, 0),
          at(slab(w, 0.06, i2, 0.02), 0, 0.51, 0),
          dark
            ? []
            : [
                [0.115, 0],
                [0.085, 0.075],
                [0.05, 0.14],
              ].map(([r, y], i) => at(egg(r, 0.052, r, M('#fffaf0', { roughness: 0.8 })), 0.012 * i, 0.6 + y, -0.16)),
        ),
        0,
        0.09,
        0,
        0.55,
      ),
    );
  },
  pastry: (n, c) => {
    if (/mering/.test(n))
      return G(
        plate(0.8, c.dish),
        [
          [-0.24, 0.06],
          [0.28, 0.04],
        ].map(([x, z]) =>
          G(
            [
              [0.26, 0],
              [0.2, 0.13],
              [0.13, 0.25],
              [0.06, 0.35],
            ].map(([r, y]) => at(egg(r, 0.1, r, M('#fffaf0', { roughness: 0.9 })), x, 0.16 + y, z)),
          ),
        ),
      );
    const m = crust('#efbf74', '#a85e22', { roughness: 0.5, clearcoat: 0.3 }),
      p = [];
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * 14.5,
        r = 0.06 + a * 0.036;
      p.push([Math.cos(a) * r, 0.17 + (0.58 - r) * 0.16, Math.sin(a) * r]);
    }
    return G(
      plate(0.92, c.dish),
      tube(p, 0.092, m, 160),
      at(dome(0.2, 0.06, M('#fff8ea', { roughness: 0.2, clearcoat: 1 })), 0, 0.3, 0),
    );
  },
  biscuit: (n, c) => {
    const m = /cracker/.test(n) ? crust('#f3dca4', '#d6a45a') : crust('#ecc07a', '#b87a38');
    return G(
      plate(0.8, c.dish),
      [
        [-0.22, 0.1, 0.08, 0],
        [0.24, 0.12, 0.08, 0.4],
        [0.02, -0.18, 0.1, 0.9],
        [0.04, 0.04, 0.19, 0.3],
      ].map(([x, z, y, r]) =>
        at(
          G(
            /shortb|cracker/.test(n) ? box(0.5, 0.1, 0.36, m) : cyl(0.27, 0.28, 0.09, m),
            [0, 1, 2, 3, 4].map((j) =>
              at(ball(0.022, M('#8a5226'), 0, 0), Math.cos(j * 1.257) * 0.13, 0.092, Math.sin(j * 1.257) * 0.11),
            ),
          ),
          x,
          y,
          z,
          r,
          y > 0.15 ? 0.1 : 0,
        ),
      ),
    );
  },
  cheese: (n, c) => {
    const m = M('#fdf6e0', { roughness: 0.5 });
    return G(
      plate(0.78, c.dish),
      n.includes('goat') || n.includes('apple')
        ? at(slab(wedge(0.72, 0.9), 0.3, m, 0.03), 0.02, 0.08, 0.34, 0.5)
        : [
            [-0.22, 0.1],
            [0.2, 0.12],
            [0, -0.2],
            [0.02, 0.04],
          ].map(([x, z], i) => at(box(0.27, 0.24, 0.27, m), x, i === 3 ? 0.31 : 0.07, z, i * 0.6)),
    );
  },
  choc: (n, c) => {
    const m = M('#3a1a0e', { roughness: 0.22, clearcoat: 0.7 });
    return G(
      plate(0.66, c.dish),
      [0, 1].map((i) =>
        at(
          G(
            box(0.4, 0.1, 0.4, m),
            [-0.1, 0.1].flatMap((x) => [-0.1, 0.1].map((z) => box(0.16, 0.04, 0.16, m, x, 0.09, z))),
          ),
          -0.16 + i * 0.32,
          0.07 + i * 0.02,
          0.04 - i * 0.1,
          0.4 + i * 0.8,
        ),
      ),
    );
  },
  fritter: (n, c) => {
    const m = crust('#e8a83e', '#9a5418', { roughness: 0.45, clearcoat: 0.3 }),
      k = rng(8);
    return G(
      plate(0.9, c.dish),
      Array.from({ length: 7 }, (_, i) =>
        at(
          egg(0.27, 0.07, 0.16, m),
          Math.cos(i * 2.4) * 0.34 * (i < 5 ? 1 : 0.3),
          0.14 + (i > 4 ? 0.11 : 0) + k() * 0.03,
          Math.sin(i * 2.4) * 0.3 * (i < 5 ? 1 : 0.3),
          k() * 3,
          (k() - 0.5) * 0.4,
        ),
      ),
    );
  },
  skewer: (n, c) =>
    G(
      plate(1.05, c.dish),
      [0, 1].map((i) =>
        at(
          G(
            cyl(0.018, 0.018, 1.9, 'wood'),
            [0, 1, 2, 3].map((j) =>
              at(egg(0.13, 0.12, 0.13, crust('#c97a3a', '#7a3a16', { roughness: 0.4 })), 0, 0.5 + j * 0.26, 0),
            ),
          ),
          -0.7,
          0.2 + i * 0.02,
          -0.14 + i * 0.3,
          0,
          0,
          -Math.PI / 2 + 0.02,
        ),
      ),
    ),
  idli: (n, c) =>
    G(
      plate(1.05, '#c9c6bc'),
      [
        [-0.36, 0.14],
        [0.02, 0.3],
      ].map(([x, z]) => at(egg(0.3, 0.15, 0.3, M('#fdfaf0', { roughness: 0.95 })), x, 0.2, z)),
      at(
        tube(
          [
            [-0.6, 0, 0],
            [0, 0.03, 0],
            [0.6, 0, 0],
          ],
          0.16,
          crust('#eab565', '#b06a24'),
          20,
        ),
        0.2,
        0.22,
        -0.32,
        0.15,
      ),
      at(bowl(0.2, 0.16, '#c9c6bc'), 0.52, 0.1, 0.28),
      at(disc(0.17, M('#f4f0df')), 0.52, 0.23, 0.28, 0, -Math.PI / 2),
    ),
  fish: (n, c) =>
    G(
      plate(0.95, c.dish),
      [
        [-0.3, 0.08, 0.3],
        [0.26, 0.12, 1.2],
        [0, -0.2, 0.7],
      ].map(([x, z, r], i) => at(mesh(blob(5, 0.16, 0.34, i + 5), crust('#e0a040', '#9a5a1c')), x, 0.2, z, r)),
    ),
  roll: () => {
    const leaf = M('#4f7d3a', { roughness: 0.55, side: 2 }),
      m = crust('#4a2614', '#2e160c', { roughness: 0.5 }),
      f = new THREE.PlaneGeometry(2.6, 1.5, 20, 8),
      p = f.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i);
      p.setZ(i, Math.sin(x * 9) * 0.012 + y * y * 0.1);
    }
    f.computeVertexNormals();
    const l = mesh(f, leaf);
    l.rotation.x = -Math.PI / 2;
    l.position.y = 0.03;
    return G(
      l,
      tube(
        [
          [-1.24, 0.06, 0],
          [0, 0.05, 0],
          [1.24, 0.06, 0],
        ],
        0.02,
        M('#8fae5c'),
        8,
      ),
      at(cyl(0.27, 0.27, 1.0, m), 0.05, 0.32, -0.16, 0, 0, Math.PI / 2),
      at(cyl(0.285, 0.285, 0.5, leaf), 0.52, 0.32, -0.16, 0, 0, Math.PI / 2),
      [0, 1, 2].map((i) =>
        at(
          G(cyl(0.27, 0.27, 0.08, m), crumbs('#d9a566', 20, 0.22, 0.085, i + 1)),
          -0.62 + i * 0.16,
          0.1 + i * 0.03,
          0.3 - i * 0.06,
          0,
          0,
          0.25,
        ),
      ),
    );
  },
  coconut: (n, c) =>
    G(
      plate(0.84, c.dish),
      [0, 1, 2, 3].map((i) => {
        const a = mesh(new THREE.TorusGeometry(0.34, 0.085, 10, 24, 1.5), M('#fffdf4', { roughness: 0.4 })),
          b = mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 24, 1.5), M('#6b4226', { roughness: 0.9 }));
        return at(G(a, b), -0.22 + i * 0.13, 0.1 + i * 0.03, 0.2 - i * 0.12, i * 0.35, -Math.PI / 2 + 0.2);
      }),
    ),
  sweet: (n, c) => {
    if (/candy|toor/.test(n))
      return G(
        plate(0.64, c.dish),
        [0, 1, 2, 3].map((i) =>
          at(
            G(
              egg(0.13, 0.1, 0.1, M([c.A, '#e0a23a', '#c96f3b', '#7a9a4a'][i], { roughness: 0.15, clearcoat: 1 })),
              at(mesh(new THREE.ConeGeometry(0.07, 0.12, 10), M('#f7efdb')), 0.18, 0, 0, 0, 0, Math.PI / 2),
              at(mesh(new THREE.ConeGeometry(0.07, 0.12, 10), M('#f7efdb')), -0.18, 0, 0, 0, 0, -Math.PI / 2),
            ),
            Math.cos(i * 1.6) * 0.24,
            0.17,
            Math.sin(i * 1.6) * 0.22,
            i,
          ),
        ),
      );
    const m = crust('#e2a350', '#a8601f', { roughness: 0.35, clearcoat: 0.6 });
    return G(
      plate(0.74, c.dish),
      [
        [-0.22, 0.08, 0],
        [0.22, 0.1, 0.25],
        [0, -0.22, -0.2],
      ].map(([x, z, r]) =>
        at(
          G(
            slab(
              [
                [-0.24, 0],
                [0, -0.16],
                [0.24, 0],
                [0, 0.16],
              ],
              0.15,
              m,
              0.025,
            ),
            at(egg(0.05, 0.03, 0.03, M('#8fae4a')), 0, 0.2, 0),
          ),
          x,
          0.1,
          z,
          r,
        ),
      ),
    );
  },
  lemon: (n, c) =>
    G(
      plate(0.6, c.dish),
      [0, 1].map((i) => {
        const f = M('#fbf0a0', { roughness: 0.25, clearcoat: 0.8, side: 2 }),
          a = 1.15,
          half = (t) => {
            const o = mesh(new THREE.CircleGeometry(0.28, 24, -Math.PI / 2, Math.PI), f);
            o.rotation.y = t;
            return o;
          },
          w = G(
            mesh(new THREE.SphereGeometry(0.285, 20, 16, Math.PI, a), M('#f0c41e', { roughness: 0.4, side: 2 })),
            half(0),
            half(-a),
          );
        w.scale.set(1, 1.35, 1);
        return at(G(w), -0.12 + i * 0.26, 0.2, -0.05 + i * 0.1, 0.4 + i * 0.9, 0, Math.PI / 2 - 0.15);
      }),
    ),
  v60: () => sized('v60', 0.72),
  cezve: () => sized('cezve', 0.8),
  jebena: () => sized('jebena', 1),
  dallah: () => sized('dallah', 0.95),
  press: () => sized('press', 1),
  spoon: () => spoon(1.75),
  longspoon: () => spoon(2.7),
};
const sized = (k, s) => {
  const g = new THREE.Group(),
    m = makeModel(k);
  m.scale.setScalar(s);
  g.add(m);
  return g;
};
// a date: long, wrinkled lengthwise, with the pale cap it hung from. A cardamom pod: three ribs,
// pointed at both ends, with a stalk
const ribbed = (L, R, f, n = 26, w = 36) => {
  const g = new THREE.SphereGeometry(1, w, n),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getY(i),
      a = Math.atan2(p.getZ(i), p.getX(i)),
      [r, x] = f(u, a);
    p.setXYZ(i, x * L, Math.sin(a) * r * R, Math.cos(a) * r * R);
  }
  g.computeVertexNormals();
  return g;
};
const date = (i, k) => {
  const q = 1 + k() * 0.1,
    s = i * 1.7,
    g = ribbed(0.275 * q, 0.098, (u, a) => [
      Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.7)) *
        (1 + 0.055 * Math.sin(a * 6 + s) * Math.sin(u * 5 + s) + 0.035 * Math.sin(a * 11 + u * 3)),
      u,
    ]),
    m = mesh(
      g,
      M(['#7a3f1a', '#8c4d20', '#643012'][i % 3], { roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
    ),
    cap = mesh(new THREE.CylinderGeometry(0.045, 0.058, 0.03, 7), M('#d3ab66', { roughness: 0.9 }), 0.27 * q, 0, 0),
    st = mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.07, 6), M('#b98d4c', { roughness: 0.9 }), 0.31 * q, 0, 0);
  cap.rotation.z = st.rotation.z = -Math.PI / 2;
  return G(m, cap, st);
};
const pod = (c) => {
  const g = ribbed(0.155, 0.062, (u, a) => [
      (1 - Math.abs(u) ** 1.7) ** 0.9 * (1 + 0.13 * Math.cos(a * 3) + 0.045 * Math.cos(a * 15)),
      u,
    ]),
    st = mesh(new THREE.CylinderGeometry(0.006, 0.011, 0.07, 5), M('#c9b98a', { roughness: 1 }), 0.17, 0, 0);
  st.rotation.z = -Math.PI / 2;
  return G(mesh(g, M(c, { roughness: 0.85 })), st);
};
// small things in a bowl, each with a shape of its own, so that none of them reads as a coffee bean
// or a coffee cherry
const raisin = () => {
  const g = ribbed(
    0.062,
    0.036,
    (u, a) => [
      Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.4)) *
        (1 + 0.26 * Math.sin(a * 5 + u * 3) + 0.12 * Math.sin(a * 8 - u * 6)),
      u,
    ],
    9,
    16,
  );
  g.scale(1, 0.72, 1);
  return g;
};
const peanut = () =>
  ribbed(
    0.195,
    0.07,
    (u, a) => [
      Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 3.4)) *
        (1 - 0.4 * Math.exp(-(((u - 0.06) * 3.1) ** 2))) *
        (1 + 0.05 * Math.cos(a * 9) + 0.06 * Math.cos(u * 21)),
      u,
    ],
    34,
    28,
  );
const kernel = () => {
  const g = ribbed(
    0.056,
    0.044,
    (u, a) => [Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 3)) * (0.66 + 0.34 * u), u],
    8,
    12,
  );
  g.scale(1, 0.55, 1);
  return g;
};
const pistachio = () => {
  const half = (s) => {
      const g = new THREE.SphereGeometry(1, 16, 7, 0, 6.2832, 0, Math.PI / 2);
      g.scale(0.085, 0.05, 0.05);
      if (s < 0) g.rotateX(Math.PI);
      g.translate(0.085, 0, 0);
      g.rotateZ(s * 0.26);
      g.translate(-0.085, 0, 0);
      return g;
    },
    k = new THREE.SphereGeometry(1, 14, 10);
  k.scale(0.066, 0.032, 0.038);
  return merge([
    [half(1), '#e9d6a8'],
    [half(-1), '#e0c994'],
    [k, '#8a9c3e'],
  ]);
};
export const SIDES = Object.keys(S),
  TALL = new Set(['v60', 'cezve', 'jebena', 'dallah', 'press', 'water', 'tea', 'cruet', 'icecup', 'shot', 'honey']);
const POT = new Set(['v60', 'cezve', 'jebena', 'dallah', 'press']);
export function side(kind, name = '', c = {}) {
  const p = { A: '#a5382b', B: '#2d3f5c', dish: '#f8f2e3', ...c };
  RIM = p.A;
  const g = S[kind] ? S[kind](name.toLowerCase(), p) : S.sweet('', p),
    b = new THREE.Box3().setFromObject(g),
    s = b.getSize(new THREE.Vector3());
  g.userData.r = Math.max(s.x, s.z) / 2;
  g.userData.h = s.y;
  g.userData.kind = kind;
  g.userData.name = name;
  return g;
}

// ---------------------------------------------------------------- the tray, the board, the cloth
export function base(kind, rx, rz, c = {}) {
  const g = new THREE.Group(),
    oval = (o) => {
      o.scale.set(rx, 1, rz);
      return o;
    };
  if (kind === 'silver' || kind === 'alu')
    g.add(
      oval(
        lathe(
          [
            [0, -0.03],
            [0.94, -0.03],
            [0.97, 0],
            [0.995, 0.09],
            [1, 0.1],
            [0.98, 0.1],
            [0.955, 0.02],
            [0.9, 0.0],
            [0, 0],
          ],
          kind === 'alu' ? 'alu' : 'steel',
          { soft: false, seg: 96 },
        ),
      ),
    );
  else if (kind === 'cloth') {
    const o = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 0.03, 96),
      new THREE.MeshStandardMaterial({ map: c.map || null, color: c.map ? '#fff' : c.A || '#e8dcc0', roughness: 1 }),
    );
    o.receiveShadow = true;
    o.position.y = -0.015;
    g.add(oval(o));
  } else {
    const w = walnut();
    g.add(
      oval(
        lathe(
          [
            [0, -0.12],
            [0.95, -0.12],
            [0.985, -0.09],
            [1, -0.02],
            [0.998, 0.05],
            [0.985, 0.075],
            [0.972, 0.06],
            [0.955, 0],
            [0, 0],
          ],
          w,
          { soft: false, seg: 128 },
        ),
      ),
      oval(
        mesh(
          new THREE.TorusGeometry(0.935, 0.006, 6, 128).rotateX(Math.PI / 2),
          M(c.A || '#a5382b', { roughness: 0.6 }),
          0,
          0.001,
        ),
      ),
    );
  }
  return g;
}
// o: the drawing instruction of the drink. c: colours of the country { A, B, dish, cup, map }
export function serving(o, c = {}, opt = {}) {
  const g = new THREE.Group(),
    n = o.n || 1,
    cups = [],
    items = [],
    q = { ...o, c: o.c || c.cup, k2: c.A, dish: o.dish || c.dish };
  let W = 0;
  if (o.v !== 'none') {
    for (let i = 0; i < n; i++) {
      const m = cup({ ...q, seed: (o.seed || 7) + i });
      cups.push(m);
      W = m.userData.wide;
    }
    const step = W * 2 + 0.16;
    cups.forEach((m, i) => {
      if (n === 3) m.position.set((i - 1) * step * 0.92, 0, i === 1 ? step * 0.34 : -step * 0.1);
      else if (n === 4) m.position.set(((i % 2) - 0.5) * step, 0, (i < 2 ? -0.5 : 0.5) * step * 0.82);
      else if (n === 6) m.position.set(((i % 3) - 1) * step, 0, (i < 3 ? -0.5 : 0.5) * step * 0.82);
      else m.position.set((i - (n - 1) / 2) * step, 0, 0);
      g.add(m);
    });
  }
  const wide = n === 1 ? W : n === 3 || n === 6 ? W * 3 + 0.1 : W * 2 + 0.1,
    deep = n > 3 ? W * 1.9 : n === 3 ? W * 1.45 : W,
    L = (o.w || []).map(([k, name]) => side(k, name, c)),
    sp = L.filter((m) => /spoon/.test(m.userData.kind)),
    rest = L.filter((m) => !/spoon/.test(m.userData.kind));
  // pots and glasses stand behind, plates to the left and the right
  const tall = rest.filter((m) => TALL.has(m.userData.kind)),
    low = rest.filter((m) => !TALL.has(m.userData.kind)),
    put = (m, x, z) => {
      m.position.set(x, 0, z);
      g.add(m);
      items.push(m);
    },
    gap = 0.16;
  const spots = [];
  if (o.v === 'none') low.forEach((m, i) => put(m, i * 1.6, 0));
  else {
    if (low[0]) {
      put(low[0], wide + gap + low[0].userData.r, 0.22);
      spots.push('r');
    }
    if (low[1]) {
      put(low[1], -(wide + gap + low[1].userData.r), 0.12);
      spots.push('l');
    }
    if (low[2]) {
      const r = low[2].userData.r;
      put(low[2], -(r * 0.75 + 0.1), -(deep + gap + r));
      spots.push('b');
    }
    if (low[3]) {
      const r = low[3].userData.r;
      put(low[3], r + 0.5, -(deep + gap + r) - 0.1);
    }
    const back = (i) => {
      const r = tall[i].userData.r;
      return -(deep * 0.62 + r * 0.8 + 0.1);
    };
    tall.forEach((m, i) => {
      const r = m.userData.r,
        big = POT.has(m.userData.kind);
      if (!spots.includes('l') && !big) {
        put(m, -(wide + gap + r), -0.12);
        spots.push('l');
      } else if (!spots.includes('r') && !big) {
        put(m, wide + gap + r, -0.12);
        spots.push('r');
      } else if (big) {
        put(m, (i % 2 ? 1 : -1) * (wide * 0.75 + r * 0.62), -(deep + gap + r * 0.72));
        if (m.userData.kind === 'jebena' || m.userData.kind === 'dallah' || m.userData.kind === 'cezve')
          m.rotation.y = i % 2 ? Math.PI - 0.35 : -0.25;
        spots.push(i % 2 ? 'br' : 'bl');
      } else {
        const x = spots.includes('bl') ? 1 : -1;
        put(m, x * (wide * 0.7 + r * 0.5), back(i) - (low[2] ? low[2].userData.r * 1.5 : 0));
        spots.push(x > 0 ? 'br' : 'bl');
      }
    });
    sp.forEach((m) => {
      const long = m.userData.kind === 'longspoon',
        dish = cups[0].userData.wide > cups[0].userData.body.userData.rim * cups[0].userData.s + 0.2;
      m.rotation.y = dish && !long ? -0.55 : -1.15;
      m.position.set(dish && !long ? W * 0.56 : W + 0.34, dish && !long ? 0.09 : 0, dish && !long ? W * 0.58 : 0.55);
      g.add(m);
      items.push(m);
    });
  }
  const b = new THREE.Box3().setFromObject(g),
    s = b.getSize(new THREE.Vector3()),
    m = b.getCenter(new THREE.Vector3());
  let R = null;
  if (opt.base !== false) {
    const kind = o.k || opt.base || 'wood',
      rx = (s.x / 2) * 1.06 + 0.3,
      rz = Math.max((s.z / 2) * 1.08 + 0.24, rx * 0.56);
    R = base(kind, rx, rz, c);
    R.position.set(m.x, 0, m.z);
    g.add(R);
    Object.assign(R.userData, { rx, rz });
  }
  Object.assign(g.userData, { cups, items, tray: R, box: b, size: s, mid: m });
  return g;
}
