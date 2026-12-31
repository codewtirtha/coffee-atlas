// The cupping lab. Five bowls of one lot: break the crust, listen for clues, name the flavours on
// the wheel, grade the cup.
// The form follows the older ten-part cupping sheet (five parts are scored here, the rest follow
// from them). The points are the game's own.
import {
  THREE,
  $,
  $$,
  esc,
  fmt,
  clamp,
  lerp,
  rng,
  hash,
  tween,
  ease,
  studio,
  Steam,
  canvas,
  calm,
} from '../engine/core.js';
import { store, save } from '../engine/store.js';
import { MODELS, mesh, lathe, pot, cyl, V } from '../art/models.js';
import { skins, twig } from '../engine/skin.js';
import { sfx } from '../engine/audio.js';
import { BR } from '../world/hub.js';
import { lotOf, certify, has, level } from '../player/ledger.js';
import { keysOf, record } from './palate.js';

const I = (p) =>
    `<g transform="translate(-13 -13) scale(1.08)" stroke="#2a170b" stroke-width="1" stroke-linejoin="round">${p}</g>`,
  dots = (c, L, r = 3.6) => L.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
// key: name, family, colour, words in the region notes, icon, a line for the clue
export const NOTES = {
  floral: [
    'Jasmine',
    0,
    '#a284c0',
    /jasmin|floral|flower|blossom|\brose|hibiscus|honeysuckle/i,
    I(
      '<g fill="#fff">' +
        [0, 72, 144, 216, 288]
          .map((a) => `<ellipse cx="12" cy="6.5" rx="3" ry="5" transform="rotate(${a} 12 12)"/>`)
          .join('') +
        '</g><circle cx="12" cy="12" r="2.2" fill="#f0c04a"/>',
    ),
  ],
  tea: [
    'Black tea',
    0,
    '#8a78ad',
    /\btea\b|bergamot|tea-like/i,
    I(
      '<path d="M12 22C4 17 4 8 12 2c8 6 8 15 0 20z" fill="#7fa257"/><path d="M12 22V6M12 12l4-3M12 15l-4-3" fill="none"/>',
    ),
  ],
  citrus: [
    'Citrus',
    1,
    '#e09a34',
    /citrus|lemon|\blime|orange|grapefruit|mandarin|tangerine|citric/i,
    I(
      '<circle cx="12" cy="12" r="9.5" fill="#f2c53d"/><circle cx="12" cy="12" r="7" fill="#fbe38a"/><path d="M12 5v14M5 12h14M7 7l10 10M17 7L7 17" stroke="#f2c53d"/>',
    ),
  ],
  berry: [
    'Berries',
    1,
    '#97325a',
    /berr|currant|cherry/i,
    I(
      dots(
        '#4a4f96',
        [
          [8, 9],
          [15.5, 8],
          [6.5, 15.5],
          [13, 14.5],
          [18.5, 14.5],
          [11, 19.5],
        ],
        4.2,
      ),
    ),
  ],
  stone: [
    'Peach',
    1,
    '#d97a4e',
    /peach|apricot|plum|nectarine|stone fruit/i,
    I(
      '<path d="M12 6c8-4 12 3 9 9-2 5-6 7-9 7s-7-2-9-7C0 9 4 2 12 6z" fill="#ee9d5c"/><path d="M12 6c-3 5-2 11 0 16" fill="none"/><path d="M12 6c1-3 4-4 7-3-1 3-4 4-7 3z" fill="#6f9440"/>',
    ),
  ],
  tropical: [
    'Tropical',
    1,
    '#dda82f',
    /tropical|mango|pineapple|passion|papaya|banana|lychee|guava/i,
    I(
      '<ellipse cx="12" cy="15" rx="6" ry="8" fill="#e3a42c"/><path d="M7.5 11l9 8M16.5 11l-9 8M6 15l6 7M18 15l-6 7" fill="none" stroke-width=".8"/><path d="M12 8C9 7 7 4 7 1c3 1 4 2 5 4 1-2 2-3 5-4 0 3-2 6-5 7z" fill="#5f8a3c"/>',
    ),
  ],
  apple: [
    'Apple',
    1,
    '#a9a743',
    /apple(?!.*pine)|\bpear\b|malic|\bgrape(?!fruit)/i,
    I(
      '<path d="M12 7c7-4 11 1 9 8-1 4-4 7-6 7-1 0-2-.6-3-.6s-2 .6-3 .6c-2 0-5-3-6-7C1 8 5 3 12 7z" fill="#a9b843"/><path d="M12 7c0-3 1-5 3-6" fill="none" stroke-width="1.6"/>',
    ),
  ],
  wine: [
    'Red wine',
    1,
    '#75284a',
    /raisin|\bdates?\b|\bfigs?\b|dried fruit|prune|\bwin(e|ey|y)|ferment/i,
    I(
      dots(
        '#7b2c5e',
        [
          [7, 8],
          [12, 8],
          [17, 8],
          [9.5, 12.5],
          [14.5, 12.5],
          [12, 17],
          [12, 21],
        ],
        3.1,
      ) + '<path d="M12 5V1M12 3c2-2 5-2 7 0" fill="none" stroke-width="1.5"/>',
    ),
  ],
  honey: [
    'Honey',
    2,
    '#e0a63a',
    /honey(?!suckle)/i,
    I(
      '<path d="M5 9h14l1 10q0 3-3 3H7q-3 0-3-3z" fill="#eab23f"/><path d="M4.5 5h15v4h-15z" fill="#c98a2e"/><path d="M8 13h8v5H8z" fill="#f9e2a0"/>',
    ),
  ],
  caramel: [
    'Caramel',
    2,
    '#b97834',
    /caramel|toffee|butterscotch|molasses/i,
    I(
      '<path d="M3 10l9-5 9 5-9 5z" fill="#d79043"/><path d="M3 10v7l9 5v-7z" fill="#b56b26"/><path d="M21 10v7l-9 5v-7z" fill="#9a571c"/>',
    ),
  ],
  sugar: [
    'Cane sugar',
    2,
    '#cdb06a',
    /sugar|panela|sweet|vanilla/i,
    I(
      '<path d="M2 14l5-3 5 3v6l-5 3-5-3zM12 14l5-3 5 3v6l-5 3-5-3zM7 6l5-3 5 3v6l-5 3-5-3z" fill="#f1e0b4"/><path d="M2 14l5 3 5-3M12 14l5 3 5-3M7 6l5 3 5-3M7 17v6M17 17v6M12 9v6" fill="none" stroke-width=".8"/>',
    ),
  ],
  choc: [
    'Chocolate',
    3,
    '#6e4022',
    /choc|cocoa|cacao/i,
    I('<path d="M4 3h16v18H4z" fill="#5b3018"/><path d="M4 9h16M4 15h16M12 3v18" stroke="#8a5530" fill="none"/>'),
  ],
  nut: [
    'Nuts',
    3,
    '#aa7f4c',
    /\bnut|almond|hazel|pecan|walnut|peanut/i,
    I(
      '<path d="M12 22C5 19 3 14 4 10h16c1 4-1 9-8 12z" fill="#b97a3c"/><path d="M3 10c0-5 4-8 9-8s9 3 9 8z" fill="#7a5128"/><path d="M12 2V0" stroke-width="2"/>',
    ),
  ],
  spice: [
    'Spice',
    4,
    '#a5602f',
    /spic|cinnamon|clove|cardamom|pepper|nutmeg/i,
    I(
      '<path d="M4 5l4-3 12 15-4 4z" fill="#a5612d"/><path d="M8 2c2 0 3 2 1 4L20 20" fill="none"/><path d="M16 5l4-2 2 3-13 16-3-3z" fill="#c07a3c"/>',
    ),
  ],
  earth: [
    'Earthy',
    4,
    '#74804c',
    /earth|wood|cedar|tobacco|smok|musty|rustic|leather|herb|grass|malt/i,
    I(
      '<circle cx="12" cy="12" r="10" fill="#b48a58"/><g fill="none" stroke="#6b4526"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.3"/></g>',
    ),
  ],
};
export const FAMILY = [
    ['Floral', '#6b4f8a'],
    ['Fruit', '#97292f'],
    ['Sweetness', '#a9661d'],
    ['Cocoa', '#4d2b16'],
    ['Earth', '#4a663a'],
  ],
  KEYS = Object.keys(NOTES);
const ATTR = [
    ['aroma', 'Fragrance and aroma'],
    ['flavor', 'Flavour'],
    ['acidity', 'Acidity'],
    ['body', 'Body'],
    ['after', 'Aftertaste'],
  ],
  q4 = (v) => Math.round(clamp(v, 6, 9.75) * 4) / 4,
  PROCN = { washed: 'Washed', natural: 'Natural', honey: 'Honey' },
  ROAST = [
    ['Light roast', '#7a4320'],
    ['Medium roast', '#4b2310'],
    ['Dark roast', '#1f0c05'],
  ];
export const total = (a) => Math.round((ATTR.reduce((s, [k]) => s + a[k], 0) * 1.4 + 30) * 4) / 4;
export function truth(lot, roast = 1, rec = null) {
  // what the bowls really hold: the notes recorded for the region, shaped by ripeness, height,
  // drying and roast
  const t = lot.cup || '',
    R = rng(hash(lot.id + lot.rid)),
    V = rec?.lv || [];
  let N = keysOf(rec?.notes, lot.proc);
  if (!N.length)
    N = KEYS.map((k) => [k, t.search(NOTES[k][3])])
      .filter((e) => e[1] >= 0)
      .sort((a, b) => a[1] - b[1])
      .map((e) => e[0]);
  const known = N.length > 0;
  if (/fruit/i.test(t) && !N.some((k) => NOTES[k][1] === 1)) N.push(lot.proc === 'natural' ? 'berry' : 'stone');
  const std =
    lot.sp === 'robusta'
      ? ['choc', 'nut', 'earth']
      : { washed: ['citrus', 'sugar'], natural: ['berry', 'wine'], honey: ['honey', 'caramel'] }[lot.proc] || [
          'choc',
          'sugar',
        ];
  for (const k of std) if (N.length < 2 && !N.includes(k)) N.push(k);
  N = N.slice(0, 3);
  const hi =
      V[0] != null
        ? V[0] * 0.55
        : /low.acid|mild.acid|soft.acid|gentle acid/i.test(t)
          ? -0.5
          : /bright|lively|vibrant|crisp|high acid|marked acid|sparkling|citric|wine/i.test(t)
            ? 0.5
            : 0,
    bo =
      V[1] != null
        ? V[1] * 0.55
        : /light.bod|delicate|tea.like|silky|light body/i.test(t)
          ? -0.5
          : /full|heavy|syrup|thick|strong|rich|robust/i.test(t)
            ? 0.5
            : 0,
    base =
      6.7 +
      1.3 * (lot.ripe ?? 0.9) ** 3 +
      clamp(((lot.alt || 900) - 600) / 1400) * 0.45 +
      (has('miller') ? 0.28 : 0) +
      (lot.care != null ? (lot.care - 0.82) * 0.9 : 0) +
      (rec?.pts && +rec.pts[0] >= 60 && +rec.pts[0] <= 100 ? clamp((+rec.pts[0] - 84) / 8, -1, 1) * 0.22 : 0),
    P = { washed: [0.1, 0.25, -0.1], natural: [0.2, -0.2, 0.25], honey: [0.1, 0, 0.15] }[lot.proc] || [0, 0, 0],
    ro = [
      [0.1, 0.3, -0.3],
      [0, 0, 0],
      [-0.3, -0.6, 0.5],
    ][roast];
  const attr = {
    aroma: q4(base + P[0] + ro[0] + R() * 0.25),
    flavor: q4(base + 0.1 + ro[0] + R() * 0.25),
    acidity: q4(base + hi + P[1] + ro[1]),
    body: q4(base + bo + P[2] + ro[2]),
    after: q4(base + ro[0] + R() * 0.2 - 0.05 + (V[3] || 0) * 0.3),
  };
  return { notes: N, attr, pts: total(attr), known };
}

// ---- the table, drawn live inside the panel
export class CupTable {
  constructor() {
    const S = (this.scene = new THREE.Scene());
    this.camera = new THREE.PerspectiveCamera(33, 1, 0.1, 90);
    S.environment = studio('#e8cfa0');
    S.environmentIntensity = 0.55;
    const sun = new THREE.DirectionalLight('#ffe6bd', 3);
    sun.position.set(-7, 9, -2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 28 });
    S.add(sun, new THREE.HemisphereLight('#fff0d4', '#6b4526', 0.9));
    this.rect = { x: 0, y: 0, w: 4, h: 4 };
    this.cups = [];
    this.ray = new THREE.Raycaster();
  }
  build() {
    if (this.made) return;
    this.made = 1;
    const S = this.scene,
      t = new THREE.CanvasTexture(skins.desk);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    t.repeat.set(0.42, 0.5);
    t.anisotropy = 8;
    const top = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.7, 13),
      new THREE.MeshPhysicalMaterial({
        map: t,
        color: '#ffdcae',
        roughness: 0.42,
        clearcoat: 0.35,
        clearcoatRoughness: 0.35,
      }),
    );
    top.position.set(0.6, -0.35, 0.4);
    top.receiveShadow = true;
    S.add(top);
    const bt = new THREE.TextureLoader().load('assets/backgrounds/workshop.jpg');
    bt.colorSpace = THREE.SRGBColorSpace;
    const back = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 26),
      new THREE.MeshBasicMaterial({ map: bt, color: '#b7aa98' }),
    );
    back.position.set(2, 1.5, -19);
    S.add(back);
    const paint = (f, s = 512) => {
        const c = document.createElement('canvas');
        c.width = c.height = s;
        f(c.getContext('2d'), s);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      },
      r = rng(5);
    const crust = paint((x, s) => {
      x.fillStyle = '#3b1d0e';
      x.fillRect(0, 0, s, s);
      for (let i = 0; i < 5200; i++) {
        const a = r() * 6.28,
          d = (Math.sqrt(r()) * s) / 2,
          v = r();
        x.fillStyle = v < 0.5 ? '#2a1208' : v < 0.8 ? '#5b3018' : '#8a5a34';
        const z = 1 + r() * 4;
        x.fillRect(s / 2 + Math.cos(a) * d, s / 2 + Math.sin(a) * d, z, z * 0.8);
      }
      for (let i = 0; i < 240; i++) {
        const a = r() * 6.28,
          d = s * (0.4 + r() * 0.09);
        x.fillStyle = `rgba(214,168,108,${0.2 + r() * 0.5})`;
        x.beginPath();
        x.arc(s / 2 + Math.cos(a) * d, s / 2 + Math.sin(a) * d, 2 + r() * 7, 0, 7);
        x.fill();
      }
    });
    const swirl = paint((x, s) => {
        x.fillStyle = '#fff';
        x.fillRect(0, 0, s, s);
        const g = x.createRadialGradient(s / 2, s / 2, s * 0.3, s / 2, s / 2, s * 0.5);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.8, 'rgba(255,200,130,.2)');
        g.addColorStop(1, 'rgba(255,214,150,1)');
        x.fillStyle = g;
        x.fillRect(0, 0, s, s);
      }),
      foam = paint((x, s) => {
        x.clearRect(0, 0, s, s);
        for (let i = 0; i < 230; i++) {
          const a = 2.2 + r() * 2.2,
            d = s * (0.26 + r() * 0.2),
            z = 2 + r() ** 2 * 11;
          x.fillStyle = `rgba(${(200 + r() * 40) | 0},${(140 + r() * 40) | 0},${(80 + r() * 40) | 0},${0.25 + r() * 0.55})`;
          x.beginPath();
          x.arc(s / 2 + Math.cos(a) * d, s / 2 + Math.sin(a) * d, z, 0, 7);
          x.fill();
        }
      });
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Group(),
        b = pot(
          [
            [0.5, 0],
            [0.56, 0.05],
            [0.86, 0.42],
            [1.02, 1.0],
            [1.04, 1.14],
          ],
          'porcelain',
          0.06,
        ),
        li = new THREE.Mesh(
          new THREE.CircleGeometry(0.955, 56),
          new THREE.MeshPhysicalMaterial({
            map: swirl,
            color: ROAST[1][1],
            roughness: 0.16,
            clearcoat: 0.55,
            clearcoatRoughness: 0.05,
            envMapIntensity: 0.35,
          }),
        ),
        fo = new THREE.Mesh(
          new THREE.CircleGeometry(0.95, 48),
          new THREE.MeshStandardMaterial({ map: foam, transparent: true, roughness: 0.8, depthWrite: false }),
        ),
        cr = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 48, 16, 0, 6.2832, 0, 1.5708),
          new THREE.MeshStandardMaterial({ map: crust, roughness: 1, transparent: true }),
        );
      {
        const p = cr.geometry.attributes.position,
          u = cr.geometry.attributes.uv;
        for (let j = 0; j < p.count; j++) {
          u.setXY(j, p.getX(j) / 1.9 + 0.5, p.getZ(j) / 1.9 + 0.5);
          p.setY(j, p.getY(j) * 0.1 + ((hash(j + 'c' + i) % 100) / 100) * 0.014);
        }
        cr.geometry.computeVertexNormals();
      }
      li.rotation.x = fo.rotation.x = -Math.PI / 2;
      li.position.y = 0.9;
      fo.position.y = 0.905;
      fo.rotation.z = i * 1.7;
      cr.position.y = 0.9;
      const st = new Steam(8, { r: 0.42, h: 2.5, size: 1.15, op: 0.3, speed: 0.2 });
      st.position.y = 1.0;
      st.amount = 0.35;
      const cs = cyl(1.16, 1.1, 0.12, 'dark');
      cs.position.y = -0.06 + 0.06;
      b.position.y = 0.12;
      li.position.y += 0.12;
      fo.position.y += 0.12;
      cr.position.y += 0.12;
      g.add(cs, b, li, fo, cr, st);
      g.position.set(-3.35 + i * 1.88, 0, 1.95 - i * 1.28);
      g.traverse((m) => {
        if (m.isMesh && m !== fo) m.castShadow = m.receiveShadow = true;
      });
      li.castShadow = cr.castShadow = false;
      S.add(g);
      this.cups.push({ g, li, cr, fo, st, broke: 0 });
    }
    for (let i = 0; i < 3; i++) {
      const s = this.spoonAt();
      s.position.set(-0.1 + i * 1.75, 0.02, 3.0 - i * 1.15);
      s.rotation.y = 0.42;
      S.add(s);
    }
    this.spoon = this.spoonAt();
    this.spoon.visible = false;
    S.add(this.spoon);
    const v = lathe(
        [
          [0, 0],
          [0.62, 0],
          [0.66, 0.06],
          [0.6, 0.16],
          [1.0, 0.75],
          [1.05, 1.2],
          [0.72, 1.75],
          [0.52, 2.1],
          [0.62, 2.4],
          [0.86, 2.62],
          [0.82, 2.66],
          [0.5, 2.4],
        ],
        'brass',
      ),
      h = MODELS.demitasse ? null : null;
    v.position.set(5.9, 0, -3.2);
    v.castShadow = true;
    const k = lathe(
      [
        [0, 0],
        [0.42, 0],
        [0.44, 0.05],
        [0.26, 0.14],
        [0.24, 0.22],
        [0.44, 0.5],
        [0.52, 0.86],
        [0.48, 0.88],
        [0.4, 0.5],
        [0, 0.3],
      ],
      'brass',
    );
    k.position.set(-1.35, 0, 4.3);
    k.castShadow = true;
    S.add(v, k);
  }
  spoonAt() {
    const g = new THREE.Group(),
      b = lathe(
        [
          [0, 0],
          [0.18, 0.02],
          [0.33, 0.1],
          [0.4, 0.2],
          [0.385, 0.21],
          [0.3, 0.13],
          [0.16, 0.06],
          [0, 0.045],
        ],
        'steel',
        { seg: 40 },
      );
    b.scale.set(1.12, 1, 0.92);
    const s = new THREE.Shape();
    s.moveTo(0.38, -0.05);
    s.quadraticCurveTo(1.2, -0.045, 2.15, -0.12);
    s.quadraticCurveTo(2.42, 0, 2.15, 0.12);
    s.quadraticCurveTo(1.2, 0.045, 0.38, 0.05);
    const q = new THREE.ExtrudeGeometry(s, {
      depth: 0.035,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
      curveSegments: 14,
    });
    q.rotateX(-Math.PI / 2);
    const p = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = (p.getX(i) - 0.38) / 1.95;
      p.setY(i, p.getY(i) + 0.17 + Math.sin(Math.min(1, x * 1.4) * 3.1) * 0.09 - x * 0.12);
    }
    q.computeVertexNormals();
    g.add(b, mesh(q, 'steel'));
    g.traverse((m) => {
      m.castShadow = m.receiveShadow = true;
    });
    return g;
  }
  serve(roast) {
    this.build();
    this.cups.forEach((c) => {
      c.broke = 0;
      c.cr.visible = true;
      c.cr.material.opacity = 1;
      c.cr.scale.setScalar(1);
      c.fo.visible = false;
      c.st.amount = 0.35;
      c.li.material.color.set(ROAST[roast][1]);
    });
  }
  color(roast) {
    this.cups.forEach((c) => {
      const a = c.li.material.color.clone(),
        b = new THREE.Color(ROAST[roast][1]);
      tween(0.6, (k) => c.li.material.color.lerpColors(a, b, k));
    });
  }
  async crack(i) {
    const c = this.cups[i];
    if (!c) return;
    const s = this.spoon,
      p = c.g.position;
    const first = !c.broke;
    c.broke = 1;
    s.visible = true;
    await tween(
      0.5,
      (k) => {
        s.position.set(p.x + lerp(1.8, 0.55, k), lerp(3.2, 1.05, k), p.z + lerp(1.4, 0.5, k));
        s.rotation.set(0, 0.55, lerp(0.2, 0.5, k));
      },
      ease.out,
    );
    sfx.cup();
    tween(1.2, (k) => {
      c.st.amount = lerp(1.15, 0.75, k);
    });
    if (first) {
      c.fo.visible = true;
      c.fo.material.opacity = 0;
    }
    await tween(0.75, (k) => {
      s.position.x = p.x + 0.55 - k * 0.9;
      s.position.z = p.z + 0.5 - k * 0.8;
      if (first) {
        c.cr.scale.set(1, 1 - k, 1 - k * 0.75);
        c.cr.position.z = -k * 0.62;
        c.cr.material.opacity = 1 - k ** 2;
        c.fo.material.opacity = k;
      }
    });
    if (first) {
      c.cr.visible = false;
      c.cr.position.z = 0;
    }
    await tween(
      0.45,
      (k) => {
        s.position.y = 1.05 + k * 2.6;
        s.position.z = p.z - 0.3 + k * 1.6;
      },
      ease.in,
    );
    s.visible = false;
  }
  hitCup(e) {
    const R = this.rect,
      x = ((e.clientX - R.x) / R.w) * 2 - 1,
      y = 1 - ((e.clientY - R.y) / R.h) * 2;
    if (Math.abs(x) > 1 || Math.abs(y) > 1) return -1;
    this.ray.setFromCamera(new THREE.Vector2(x, y), this.camera);
    let b = -1,
      d = 1e9;
    this.cups.forEach((c, i) => {
      const h = this.ray.ray.distanceSqToPoint(c.g.position.clone().add(V(0, 0.7, 0)));
      if (h < 1.25 && c.g.position.distanceTo(this.camera.position) < d) {
        d = c.g.position.distanceTo(this.camera.position);
        b = i;
      }
    });
    return b;
  }
  leave() {
    canvas.classList.remove('hot');
    this.k = '';
  }
  click(e) {
    const i = this.hitCup(e);
    if (i >= 0) this.onCup?.(i);
  }
  hover(e) {
    canvas.classList.toggle('hot', this.hitCup(e) >= 0);
  }
  spot(i) {
    const v = this.cups[i].g.position
        .clone()
        .add(V(0, 1.3, 0))
        .project(this.camera),
      R = this.rect;
    return [((v.x + 1) / 2) * R.w, ((1 - v.y) / 2) * R.h];
  }
  update(dt, t) {
    const w = $('.win'),
      R = this.rect;
    if (!w) {
      R.h = 0;
      return;
    }
    {
      const b = w.getBoundingClientRect(),
        P = w.closest('.lab2'),
        p = P.getBoundingClientRect(),
        k = [b.left - p.left, b.top - p.top, b.width, b.height].map((v) => v.toFixed(1));
      if (k + '' !== this.k) {
        this.k = k + '';
        ['--wx', '--wy', '--ww', '--wh'].forEach((n, i) => P.style.setProperty(n, k[i] + 'px'));
      }
      Object.assign(R, { x: b.left, y: b.top, w: b.width, h: b.bottom > 0 && b.top < innerHeight ? b.height : 0 });
    }
    const a = R.w / Math.max(1, R.h),
      c = this.camera;
    if (Math.abs(c.aspect - a) > 0.002 && R.h > 4) {
      c.aspect = a;
      c.fov = a > 1.25 ? 33 : a > 0.92 ? 38 : 46;
      c.updateProjectionMatrix();
    }
    const sw = calm ? 0 : Math.sin(t * 0.22) * 0.22;
    c.position.set(-1.9 + sw, 7.3, 11.4);
    c.lookAt(-0.1, 0.35, 0.35);
    this.cups.forEach((c) => c.st.tick(calm ? 0 : dt, t));
  }
}

// ---- the wheel
const pt = (r, a) => {
    const q = ((a - 90) * Math.PI) / 180;
    return [r * Math.cos(q), r * Math.sin(q)];
  },
  seg = (r0, r1, a, b) => {
    const p = (r, x) =>
        pt(r, x)
          .map((v) => v.toFixed(1))
          .join(' '),
      L = b - a > 180 ? 1 : 0;
    return `M${p(r1, a)}A${r1} ${r1} 0 ${L} 1 ${p(r1, b)}L${p(r0, b)}A${r0} ${r0} 0 ${L} 0 ${p(r0, a)}z`;
  };
const A0 = -48,
  STEP = 24;
export function wheel() {
  const f = FAMILY.map(([n, c], j) => {
      const L = KEYS.filter((k) => NOTES[k][1] === j),
        a = A0 + KEYS.indexOf(L[0]) * STEP,
        b = a + L.length * STEP,
        [x, y] = pt(76, (a + b) / 2);
      return `<g class="fam" data-f="${j}"><path d="${seg(44, 106, a, b)}" fill="${c}"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}">${n}</text></g>`;
    }).join(''),
    n = KEYS.map((k, i) => {
      const [t, , c, , ic] = NOTES[k],
        a = A0 + i * STEP,
        [x, y] = pt(135, a + STEP / 2),
        [u, v] = pt(174, a + STEP / 2),
        an = Math.abs(u) < 34 ? 'middle' : u > 0 ? 'start' : 'end',
        w = t.split(' and ');
      return `<g class="nt" data-n="${k}" role="button" tabindex="0" aria-pressed="false" aria-label="${t}"><path d="${seg(108, 164, a, a + STEP)}" fill="${c}"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${ic}</g><text text-anchor="${an}" x="${u.toFixed(1)}" y="${(v + (w[1] ? -2 : 5)).toFixed(1)}">${w.map((s, j) => `<tspan x="${u.toFixed(1)}" dy="${j ? 16 : 0}">${j ? 'and ' + s : s}</tspan>`).join('')}</text></g>`;
    }).join('');
  return `<svg class="wheel" viewBox="-250 -196 500 392" role="group" aria-label="Flavour wheel">${n}${f}<circle r="43" fill="#1d110a" stroke="#8a653c" stroke-width="2"/><text class="mid" y="-2" id="wm"></text><text class="mid s" y="18" id="ws"></text></svg>`;
}

// ---- the page
const word = {
  acidity: (v) =>
    v >= 8.5
      ? 'It snaps like a crisp apple'
      : v >= 7.75
        ? 'Lively, with a clean edge'
        : v >= 7
          ? 'Soft and rounded'
          : 'Quiet, almost flat',
  body: (v) =>
    v >= 8.5
      ? 'Thick as syrup on the tongue'
      : v >= 7.75
        ? 'Smooth, like whole milk'
        : v >= 7
          ? 'Medium, like skimmed milk'
          : 'Thin as tea',
  aroma: (v) =>
    v >= 8.5 ? 'The whole table smells of it' : v >= 7.75 ? 'A clear, sweet smell rises' : 'Faint until you lean in',
  flavor: (v) => (v >= 8.5 ? 'Vivid from the first sip' : v >= 7.75 ? 'Clear and pleasant' : 'A little muddled'),
  after: (v) =>
    v >= 8.5 ? 'It lingers for a minute' : v >= 7.75 ? 'It fades slowly and sweetly' : 'Gone as soon as you swallow',
};
export async function openLab(H, table, id) {
  let L = store.lots.filter((l) => !l.sold),
    lot = lotOf(id);
  if (lot?.sold) lot = null;
  if (!lot) lot = L[0];
  const sample = async () => {
    let i = store.at;
    if (H.W.c[i].g === 'no') i = 'ET';
    const d = await H.get(i),
      R = d.regions || [],
      j = Math.max(0, i === 'ET' ? R.findIndex((r) => /yirgacheffe|gedeb/i.test(r.n)) : H.farmOf(d)),
      r = R[j] || {};
    return {
      id: `${i}-sample`,
      iso: i,
      i: j,
      rid: r.id || i,
      rn: H.short(r.n || d.name, 40),
      c: d.name,
      vars: (r.vars || '').split(';')[0].slice(0, 60),
      cup: r.cup || '',
      sp: /robusta|canephora/i.test(r.vars || '') ? 'robusta' : 'arabica',
      alt: Math.round((r.lo + r.hi) / 2 || r.lo || r.hi || 0),
      proc:
        /natural|dry/i.test(r.proc || '') && !/wash/i.test(r.proc || '')
          ? 'natural'
          : /honey/i.test(r.proc || '')
            ? 'honey'
            : 'washed',
      ripe: 0.92,
      g: 0,
      sample: 1,
    };
  };
  if (!lot) lot = await sample();
  const grow = H.W.order.filter((i) => H.W.c[i].g !== 'no').length,
    rec = Object.keys(store.cuppings).length,
    lv = level();
  const land = await H.get(lot.iso).catch(() => null),
    said = land?.r?.regions?.[lot.rid]?.taste || null;
  let roast = 1,
    T = truth(lot, roast, said),
    on = new Set(),
    broke = new Set(),
    known = new Set(),
    done = false,
    val = Object.fromEntries(ATTR.map(([k]) => [k, 7.5]));
  const all = [lot, ...L.filter((l) => l !== lot)];
  H.show(
    'cupping',
    `${H.bar('', 'The cupping lab and flavour atlas')}<div class="labs"><section class="plq wooden fade"><div>${BR.medal}<span>Tasting master, level ${lv}<i class="barb"><i style="width:${Math.min(100, 12 + (store.senses.length / KEYS.length) * 88)}%"></i></i></span></div><div>${BR.journal}<span>Cupping records<b id="crec">${rec} of ${grow} origins</b></span></div></section>
  <section class="lab2 wooden fade"><h1>Sensory lab: cupping and grading<span>Lot ${esc(lot.id)} (${esc(lot.rn)}, ${esc(lot.c)})</span></h1><button class="x" data-go="/world" aria-label="Leave the lab">${H.ico('x')}</button><div class="win"><div class="tips"></div><p class="clue" aria-live="polite">Break the crust on each bowl. Every bowl gives a clue.</p></div>
  <div class="anal"><h2>Flavour wheel analysis</h2>${wheel()}<div class="sls">${ATTR.map(([k, n]) => `<label data-k="${k}">${n}<output>7.50</output><input type="range" min="6" max="10" step=".25" value="7.5" aria-label="${n}"><i class="bandw"></i></label>`).join('')}<p class="ovr">Overall<b id="ov"></b></p></div></div>
  <div class="lacts"><button class="btn" data-c="log">${BR.journal}Log in the journal</button><button class="btn" data-c="note">${BR.star}<span>Unlock a note, $15</span></button><button class="btn ok" data-c="cert" ${lot.sample ? 'disabled title="Samples cannot be sold. Pick a harvest of your own first."' : ''}>${BR.medal}Certify this lot</button><button class="btn" data-c="roast">${BR.fire}<span>${ROAST[1][0]}</span></button></div></section>
  <aside class="entry wooden fade"><h2>Atlas entry</h2><div class="plate">${twig()}<em>${lot.sp === 'robusta' ? 'Robusta' : lot.sp === 'liberica' ? 'Liberica' : 'Arabica'}</em></div><dl>${all.length > 1 ? `<dt>Lot on the table</dt><dd><select id="lots" aria-label="Lot on the table">${all.map((l) => `<option value="${esc(l.id)}">${esc(l.id)} ${esc(l.rn)}</option>`).join('')}</select></dd>` : ''}<dt>Processing</dt><dd>${PROCN[lot.proc]}${lot.care != null ? `, ${lot.care > 0.95 ? 'dried evenly' : lot.care > 0.8 ? 'dried well' : 'dried unevenly'} by you` : ''}</dd>${lot.vars ? `<dt>Varieties</dt><dd>${esc(lot.vars)}</dd>` : ''}${lot.alt ? `<dt>Altitude</dt><dd>${fmt(lot.alt)} m</dd>` : ''}<dt>Ripe when picked</dt><dd>${Math.round(lot.ripe * 100)}%</dd></dl>${T.known ? '<p class="note">The bowls hold the flavours on record for this region.</p>' : '<p class="note">No tasting notes are recorded for this region, so the bowls hold typical ones.</p>'}${lot.sample ? `<button class="btn sm go" data-go="/${lot.iso}/farm/${lot.i}">Pick your own lot</button>` : ''}</aside></div>`,
  );
  table.serve(roast);
  H.view(table);
  {
    const w = $('.win');
    w.onclick = (e) => {
      if (!e.target.closest('b')) table.click(e);
    };
    w.onpointermove = (e) => w.classList.toggle('hot', table.hitCup(e) >= 0);
  }
  const box = $('.lab2'),
    clue = $('.clue'),
    tips = $('.tips'),
    paint = () => {
      $$('.nt', box).forEach((g) => {
        const k = g.dataset.n;
        g.classList.toggle('on', on.has(k));
        g.setAttribute('aria-pressed', on.has(k));
        g.classList.toggle('sure', known.has(k));
        g.classList.toggle('yes', done && T.notes.includes(k));
        g.classList.toggle('no', done && on.has(k) && !T.notes.includes(k));
      });
      $('#wm').textContent = done
        ? `${[...on].filter((k) => T.notes.includes(k)).length}/${T.notes.length}`
        : `${on.size}/${T.notes.length}`;
      $('#ws').textContent = done ? 'right' : 'chosen';
      const p = total(val);
      $('#ov').textContent =
        `${p.toFixed(2).replace(/0$/, '')} points (${p >= 80 ? 'specialty grade' : 'below specialty'})`;
      for (const [k] of ATTR) {
        const l = $(`[data-k=${k}]`, box),
          i = $('input', l);
        $('output', l).textContent = val[k].toFixed(2);
        i.value = val[k];
        l.style.setProperty('--v', (val[k] - 6) / 4);
      }
    };
  tips.innerHTML = table.cups.map((_, i) => `<b data-i="${i}">Break</b>`).join('');
  const place = () => {
    if (!box.isConnected) return;
    requestAnimationFrame(place);
    if (table.rect.h > 4)
      $$('b', tips).forEach((b, i) => {
        const [x, y] = table.spot(i);
        b.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      });
  };
  requestAnimationFrame(place);
  const reveal = (i) => {
    const [k, n] = ATTR[i],
      v = T.attr[k],
      q = clamp(v + ((hash(lot.id + k) % 3) - 1) * 0.25, 6.5, 9.5),
      l = $(`[data-k=${k}]`, box);
    l.style.setProperty('--b0', (q - 0.5 - 6) / 4);
    l.style.setProperty('--b1', (q + 0.5 - 6) / 4);
    l.classList.add('band');
    const nk = { 0: 0, 1: 1, 4: 2 }[i],
      note = T.notes[nk],
      fam = note && FAMILY[NOTES[note][1]][0];
    if (note) $(`.fam[data-f="${NOTES[note][1]}"]`, box).classList.add('hint');
    clue.innerHTML = `<b>${n}</b>${word[k](v)}.${fam ? ` Something from the ${fam.toLowerCase()} family.` : ''}`;
  };
  let busy = false,
    next = [];
  table.onCup = async (i) => {
    if (broke.has(i)) {
      reveal(i);
      return;
    }
    if (busy) {
      if (!next.includes(i)) {
        next.push(i);
        $(`[data-i="${i}"]`, tips).classList.add('gone');
      }
      return;
    }
    busy = true;
    broke.add(i);
    $(`[data-i="${i}"]`, tips).classList.add('gone');
    await table.crack(i);
    busy = false;
    if (!box.isConnected) return;
    reveal(i);
    if (broke.size === 5)
      setTimeout(() => {
        if (!done && box.isConnected)
          clue.innerHTML += '<br>All five are open. Set the sliders inside the gold bands and mark the wheel.';
      }, 1600);
    if (next.length) setTimeout(() => box.isConnected && table.onCup(next.shift()), 500);
  };
  tips.onclick = (e) => {
    const b = e.target.closest('b');
    if (b) table.onCup(+b.dataset.i);
  };
  const pickN = (k) => {
    if (done) return;
    sfx.tap();
    if (on.has(k)) {
      if (!known.has(k)) on.delete(k);
    } else {
      if (on.size >= T.notes.length) {
        const o = [...on].find((x) => !known.has(x));
        if (!o) return;
        on.delete(o);
      }
      on.add(k);
    }
    paint();
  };
  const free = has('cupper') ? 1 : 0,
    unlock = (f) => {
      const n = T.notes.find((k) => !known.has(k));
      if (!n || done) return H.toast('Every note in this lot is already known.');
      if (!f) {
        if (store.funds < 15) return H.toast('That costs $15. Certify a lot to earn more.');
        store.funds -= 15;
        save();
        H.stats();
      }
      known.add(n);
      if (on.size >= T.notes.length && !on.has(n)) on.delete([...on].find((x) => !known.has(x)));
      on.add(n);
      sfx.good();
      clue.innerHTML = `<b>${NOTES[n][0]}</b>${f ? 'Your head cupper names it at once.' : 'That one is certain.'}`;
      paint();
    };
  const finish = (sell) => {
    if (done) return;
    if (!on.size) return H.toast('Mark at least one flavour on the wheel first.');
    done = true;
    const hit = T.notes.filter((k) => on.has(k)),
      err = ATTR.reduce((s, [k]) => s + Math.abs(val[k] - T.attr[k]), 0) / 5,
      close = clamp((0.5 * hit.length) / T.notes.length + 0.5 * clamp(1 - err / 1.1)),
      pay = sell && !lot.sample ? certify(lot, T.pts, close) : 0;
    for (const k of hit) if (!store.senses.includes(k)) store.senses.push(k);
    const old = store.cuppings[lot.iso];
    if (!old || old.c < close)
      store.cuppings[lot.iso] = {
        p: T.pts,
        c: +close.toFixed(2),
        n: T.notes,
        rn: lot.rn,
        proc: lot.proc,
        t: Date.now(),
      };
    if (!sell) store.xp += 10 + Math.round(close * 15);
    save();
    close > 0.6 ? sfx.good() : sfx.cup();
    H.stats();
    if (pay) H.blip('funds');
    for (const [k] of ATTR) {
      const l = $(`[data-k=${k}]`, box);
      l.style.setProperty('--t', (T.attr[k] - 6) / 4);
      l.classList.add('true');
      $('input', l).disabled = true;
    }
    paint();
    const pc = Math.round(close * 100);
    $('#crec').textContent = `${Object.keys(store.cuppings).length} of ${grow} origins`;
    {
      const c = said && record(land, said, H, { title: `What the sources say about ${esc(lot.rn)}`, proc: lot.proc }),
        w = $('.win', box);
      w.querySelector('.heard')?.remove();
      if (c) {
        w.insertAdjacentHTML(
          'beforeend',
          `<div class="heard">${c}<p class="note">Your lot got ${T.pts.toFixed(1)} points from this game. Published scores come from real tastings of other lots.</p></div>`,
        );
        w.classList.add('told');
      }
    }
    clue.innerHTML = `<b>${pc}% match</b>${close > 0.85 ? 'You taste like a professional.' : close > 0.6 ? 'A steady palate. The dark ticks show the true scores.' : 'The wheel now shows what was really there. Try the next lot.'}`;
    $('.lacts', box).innerHTML =
      `<p class="res"><b>${T.pts.toFixed(1)} points.</b> ${T.pts >= 80 ? 'Specialty grade. ' : 'Below specialty grade. '}${pay ? `Sold for <b>$${fmt(pay)}</b>.` : lot.sample ? 'Sample logged in the journal.' : 'Logged. The lot stays in your store.'}</p>${store.lots.some((l) => !l.sold && l !== lot) ? '<button class="btn go" data-c="next">Cup the next lot</button>' : `<button class="btn go" data-go="/${lot.iso}/farm/${lot.i}">Pick another lot</button>`}<button class="btn" data-go="/journal/flavours">Open the journal</button>`;
  };
  box.onclick = (e) => {
    const n = e.target.closest('.nt');
    if (n) return pickN(n.dataset.n);
    const b = e.target.closest('[data-c]');
    if (!b) return;
    const c = b.dataset.c;
    if (c === 'log') finish(false);
    else if (c === 'cert') finish(true);
    else if (c === 'note') unlock(0);
    else if (c === 'next') {
      const m = store.lots.find((l) => !l.sold && l !== lot);
      H.go('/lab/' + m.id);
    } else if (c === 'roast' && !done) {
      roast = (roast + 1) % 3;
      T = truth(lot, roast, said);
      $('span', b).textContent = ROAST[roast][0];
      table.color(roast);
      sfx.tap();
      [...broke].forEach((i) => reveal(i));
      clue.innerHTML = `<b>${ROAST[roast][0]}</b>${['Sharper and lighter. The origin speaks louder.', 'The balance most tables are set with.', 'Heavier and smokier. Acidity fades.'][roast]}`;
      paint();
    }
  };
  box.onkeydown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.nt')) {
      e.preventDefault();
      pickN(e.target.dataset.n);
    }
  };
  $$('.sls input', box).forEach((i) => {
    i.oninput = () => {
      val[i.parentNode.dataset.k] = +i.value;
      paint();
    };
  });
  const s = $('#lots');
  if (s) s.onchange = () => H.go('/lab/' + s.value);
  paint();
  if (free) setTimeout(() => box.isConnected && unlock(1), 900);
  return { truth: () => T, state: () => ({ on: [...on], val, done }) };
}
