// The pages of the history book: every event becomes a little paper theatre that stands up from the
// page.
// What appears depends on the country (skyline, climate, colours, houses, pots, language) and on
// the year (ships, carts, clothes, lamps).
import { THREE, rng, hash, clamp, lerp, smooth, ease, Steam, calm } from '../engine/core.js';
import * as P from './cutouts.js';
import { colours, biome, caps } from '../art/scenery.js';
import * as Signs from '../art/emblems.js';
import { MODELS, plane, G, lathe, cyl, ring, tube, ball, box } from '../art/models.js';
import { people, figure, reach } from './people.js';
import { home } from './houses.js';
import { land, boat, engine } from './transport.js';
import { BIG } from './props.js';
import { play, plays, GEST } from './pages.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2;
export const LANDLOCKED = new Set(
  'AF AD AM AT AZ BY BT BO BW BF BI CF TD CZ ET HU KZ XK KG LA LS LI LU MW ML MD MN NP NE MK PY RW SM RS SK SS SZ CH TJ TM UG UZ VA ZM ZW'.split(
    ' ',
  ),
);
const WORD = {
  tr: 'KAHVE',
  ar: 'قهوة',
  fr: 'CAFÉ',
  es: 'CAFÉ',
  ca: 'CAFÈ',
  pt: 'CAFÉ',
  it: 'CAFFÈ',
  de: 'KAFFEE',
  nl: 'KOFFIE',
  af: 'KOFFIE',
  sv: 'KAFFE',
  da: 'KAFFE',
  nb: 'KAFFE',
  fi: 'KAHVI',
  is: 'KAFFI',
  el: 'ΚΑΦΕΣ',
  ru: 'КОФЕ',
  uk: 'КАВА',
  bg: 'КАФЕ',
  mk: 'КАФЕ',
  sr: 'КАФА',
  pl: 'KAWA',
  cs: 'KÁVA',
  sk: 'KÁVA',
  hu: 'KÁVÉ',
  ro: 'CAFEA',
  hr: 'KAVA',
  sl: 'KAVA',
  bs: 'KAHVA',
  sq: 'KAFE',
  ja: '珈琲',
  zh: '咖啡',
  ko: '커피',
  th: 'กาแฟ',
  vi: 'CÀ PHÊ',
  id: 'KOPI',
  ms: 'KOPI',
  fil: 'KAPE',
  hi: 'कॉफ़ी',
  bn: 'কফি',
  ur: 'کافی',
  fa: 'قهوه',
  he: 'קפה',
  sw: 'KAHAWA',
  ka: 'ყავა',
  hy: 'ՍՈՒՐՃ',
  lv: 'KAFIJA',
  lt: 'KAVA',
  et: 'KOHV',
  az: 'QƏHVƏ',
  uz: 'QAHVA',
  kk: 'КОФЕ',
  mn: 'КОФЕ',
  km: 'កាហ្វេ',
  lo: 'ກາເຟ',
  my: 'ကော်ဖီ',
};
const GROUND = {
  dry: '#dcb679',
  sav: '#cdb262',
  med: '#b9b172',
  step: '#bdb67a',
  nor: '#a3b59a',
  trop: '#9db274',
  temp: '#a9ba79',
};
export const HILL = {
  dry: ['#e6c88e', '#d5a566', '#bd8449'],
  sav: ['#dcc98a', '#c2ac58', '#94904a'],
  med: ['#c3ca9a', '#a0ac68', '#7a8c50'],
  step: ['#cdcba0', '#b0b278', '#8c985c'],
  nor: ['#aec4b8', '#84a593', '#587e6a'],
  trop: ['#a9c79e', '#74a56e', '#4c7a4c'],
  temp: ['#b9cfa0', '#8cb06c', '#638a50'],
};
export const SKIES = {
  // top, bottom, how much sun, its colour, how much sky light, lamps lit
  day: ['#8db0ac', '#f2e4bc', 2.5, '#fff1dc', 0.95, 0],
  dawn: ['#c08a78', '#f8dca6', 2.1, '#ffdcae', 0.8, 0.35],
  dusk: ['#4c5876', '#eeb075', 1.35, '#ffc48c', 0.62, 0.85],
  night: ['#232d45', '#66708c', 0.8, '#b9c8e6', 0.42, 1],
  storm: ['#474f55', '#a8a290', 1.0, '#cfd6da', 0.55, 0.6],
  frost: ['#8fa6b4', '#e6ebe6', 1.7, '#e6f0f6', 0.8, 0.3],
  grey: ['#98a4a2', '#e4dcc4', 1.45, '#eceee6', 0.92, 0.25],
  late: ['#a3a68c', '#f6d594', 2.25, '#ffdd9c', 0.82, 0.2],
};
export const TINT = {
  dry: ['#c9a878', '#f8e8c0'],
  sav: ['#a8b39a', '#f8e2ae'],
  trop: ['#84b2a6', '#f3e6ba'],
  nor: ['#90a9b6', '#eee6d0'],
  med: ['#8fb2ba', '#f5e2ba'],
  step: ['#a3b3ac', '#f3e4bc'],
  temp: ['#92b0ac', '#f2e6c2'],
};

// ---- how the print looked in each age: engraving lines, sepia, poster colours, faded ink
export const TONE = {
  uSat: { value: 1 },
  uSep: { value: 0 },
  uHat: { value: 0 },
  uFad: { value: 0 },
  uPos: { value: 0 },
};
export const AGES = [
  [0, 'Manuscript', { uSat: 0.82, uSep: 0.16, uHat: 0.3, uFad: 0.0, uPos: 0 }],
  [1700, 'Engraving', { uSat: 0.72, uSep: 0.16, uHat: 0.85, uFad: 0, uPos: 0 }],
  [1850, 'Early photograph', { uSat: 0.46, uSep: 0.42, uHat: 0.1, uFad: 0.07, uPos: 0 }],
  [1920, 'Poster', { uSat: 1.22, uSep: 0, uHat: 0, uFad: 0, uPos: 0.75 }],
  [1960, 'Faded print', { uSat: 0.88, uSep: 0.1, uHat: 0, uFad: 0.34, uPos: 0 }],
  [2000, 'Full colour', { uSat: 1.08, uSep: 0, uHat: 0, uFad: 0, uPos: 0 }],
];
export const age = (y) => AGES.reduce((a, b) => (y >= b[0] ? b : a));
const INKING = (q) => {
  Object.assign(q.uniforms, TONE);
  q.fragmentShader = q.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float uSat,uSep,uHat,uFad,uPos;')
    .replace(
      '#include <map_fragment>',
      `#include <map_fragment>
   {vec3 k=diffuseColor.rgb;float l=dot(k,vec3(.30,.55,.15));k=mix(vec3(l),k,uSat);k=mix(k,vec3(1.02,.80,.54)*(l*.92+.035),uSep);
   if(uPos>0.){vec3 g=sqrt(max(k,0.));g=floor(g*6.+.5)/6.;k=mix(k,g*g,uPos*.7);}
   k=mix(k,k*.72+vec3(.20,.145,.085),uFad);
   if(uHat>0.){vec2 h=gl_FragCoord.xy;float d=1.-sqrt(l),w=smoothstep(.26,.62,d),a=sin((h.x+h.y)*1.15)*.5+.5,b=sin((h.x-h.y)*1.15)*.5+.5;float ln=smoothstep(.55,.95,a)*w+smoothstep(.6,.95,b)*smoothstep(.5,.78,d);k*=1.-ln*.30*uHat;}
   diffuseColor.rgb=max(k,0.);}`,
    );
};
export const paperMat = (o = {}) => {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.96, metalness: 0, envMapIntensity: 0.28, ...o });
  m.onBeforeCompile = INKING;
  m.customProgramCacheKey = () => 'ink';
  return m;
};

// ---- a drawing cut out of card, with a pale paper edge
const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
blank.needsUpdate = true;
const E = 5;
function cut([w, h, s], k, bare) {
  return new Promise((ok) => {
    const e = bare ? 0 : E,
      W = Math.ceil((w + e * 2) * k),
      H = Math.ceil((h + e * 2) * k),
      i = new Image();
    const done = () => {
      const t = document.createElement('canvas');
      t.width = W;
      t.height = H;
      const a = t.getContext('2d');
      try {
        a.drawImage(i, 0, 0, W, H);
      } catch {}
      if (bare) return ok(t);
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const x = c.getContext('2d'),
        r = e * k * 0.72,
        n = W * H > 9e5 ? 8 : 12;
      for (let j = 0; j < n; j++) x.drawImage(t, Math.cos((j / n) * TAU) * r, Math.sin((j / n) * TAU) * r);
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = '#f7eed8';
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'source-over';
      x.drawImage(t, 0, 0);
      ok(c);
    };
    i.onload = done;
    i.onerror = done;
    i.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${-e} ${-e} ${w + e * 2} ${h + e * 2}">${s}</svg>`,
      );
  });
}

export class Stage {
  // one page of the book
  constructor(c) {
    Object.assign(this, c);
    this.g = new THREE.Group();
    this.pops = [];
    this.ticks = [];
    this.jobs = [];
    this.mats = new Map();
    this.u = 0;
    this.up = 0;
    this.steams = [];
    this.hot = [];
    this.p = c.a || null;
    const F0 = this.p?.o && c.far?.[this.p.o];
    if (F0) {
      this.d = F0.d;
      this.sv = this.near ? this.sv : F0.sv || this.sv;
      this.lat = this.p.at?.[0] ?? F0.lat;
      this.lang = F0.lang;
      this.ages = F0.ages;
      this.flags = F0.flags;
      this.away = 1;
    }
    this.look = this.ages?.[AGES.reduce((a, b) => (this.y >= b[0] ? b : a))[0]] || null;
    const d = this.d;
    this.r = rng(hash(d.iso + this.y + this.k + this.n));
    this.b = biome(d.iso, this.lat);
    const F = colours(d.iso).filter((x) => x !== '#f7efdb' && x !== '#2a2220');
    this.A = [F[0] || '#a5382b', F[1] || F[0] || '#567f4d', F[2] || '#d7a548'];
    this.word = this.y < 1800 && this.lang === 'en' ? 'COFFEE' : WORD[this.lang] || (this.y < 1800 ? 'COFFEE' : 'CAFÉ');
    this.style = P.STYLE(d, this.y);
    // these two took place across the Red Sea
    if (d.iso === 'ET' && this.y < 1600 && /mecca|yemen/.test(this.t)) {
      this.b = 'dry';
      this.style = 'souk';
      this.d = { ...d, sub: 'Western Asia', region: 'Asia' };
    }
    this.quiet =
      (this.y < 1900 &&
        /Caribbean|Central America|South America|Middle Africa|Western Africa|Eastern Africa|Southern Africa|Melanesia|Micronesia|Polynesia|South-Eastern Asia|Southern Asia/.test(
          d.sub || '',
        ) &&
        !/^(ET|TH|IR|NP|BT|LR|AF)$/.test(d.iso) &&
        /^(arrive|grow|trade|works|org|rail)$/.test(this.k)) ||
      (this.y >= 1900 &&
        this.y < 1947 &&
        !this.p?.fr &&
        !this.p?.in &&
        !/street|square|market/.test(this.p?.out || '') &&
        /Africa|Melanesia|Micronesia|Polynesia|South-Eastern Asia/.test(d.sub || '') &&
        !/^(ET|TH|LR|EG)$/.test(d.iso) &&
        // colonial plantation years: land, ships and houses, but no cheerful crowds
        /^(arrive|grow|trade|works|science|blight|rail)$/.test(this.k));
    this.inland = LANDLOCKED.has(d.iso);
    this.sky = 'day';
    this.floor = GROUND[this.b];
    this.has = (re) => re.test(this.t);
    this.flagImg = null;
    this.px = clamp(((innerWidth / (this.w * 2.3)) * Math.min(2, devicePixelRatio || 1)) / 100, 0.8, 1.7);
  }
  mat(art, k, bare, o) {
    const key = (bare ? 'b' : '') + k.toFixed(2) + art[2];
    let m = this.mats.get(key);
    if (m) return m;
    m =
      o?.glow || o?.mist
        ? new THREE.MeshBasicMaterial({
            map: blank,
            transparent: true,
            depthWrite: false,
            blending: o.mist ? THREE.NormalBlending : THREE.AdditiveBlending,
            opacity: 0,
          })
        : paperMat({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    m.clippingPlanes = this.clip;
    m.clipShadows = true;
    this.mats.set(key, m);
    this.jobs.push(
      cut(art, k, bare).then((c) => {
        if (this.dead) return;
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        m.map = t;
        m.needsUpdate = true;
      }),
    );
    return m;
  }
  sheet(art, s = 1, o = {}) {
    const e = o.bare ? 0 : E,
      k = Math.min(this.px * clamp(s, 0.3, 1.4), 2000 / art[0]),
      g = new THREE.PlaneGeometry((art[0] + e * 2) / 100, (art[1] + e * 2) / 100);
    const m = new THREE.Mesh(g, this.mat(art, k, o.bare, o));
    m.castShadow = !o.glow && !o.flat && !o.mist;
    m.receiveShadow = !o.glow && !o.mist;
    return m;
  }
  put(art, o = {}) {
    // stand a piece on the page. x, y, z in scene units; s is its size
    const s = o.s ?? 1,
      q = new THREE.Group(),
      h = new THREE.Group(),
      m = this.sheet(art, s, o);
    q.position.set(o.x || 0, o.y || 0, o.z || 0);
    q.scale.set(o.flip ? -s : s, s, s);
    m.position.y = art[1] / 200;
    h.add(m);
    q.add(h);
    this.g.add(q);
    q.userData = { h, m, W: art[0] / 100, H: art[1] / 100, s, home: q.position.clone(), art };
    const hang = o.hang;
    q.userData.hw = (art[0] * (o.s ?? 1)) / 200;
    this.pops.push({ h, q, hang, y0: q.position.y, at: o.at ?? (o.z || 0) });
    if (hang) h.position.y = 0;
    else h.rotation.x = -Math.PI / 2 + 0.01;
    if (o.hop !== false && !o.glow && !o.mist) {
      m.userData.q = q;
      this.hot.push(m);
    }
    return q;
  }
  part(q, art, o = {}) {
    // a moving part pinned to a piece. ax, ay: the pin, measured on the drawing
    const s = o.s ?? 1,
      p = new THREE.Group(),
      m = this.sheet(art, (q.userData.s || 1) * s, o);
    p.position.set(o.x || 0, o.y || 0, o.z ?? 0.03);
    p.scale.setScalar(s);
    m.position.set((art[0] / 2 - (o.ax ?? art[0] / 2)) / 100, ((o.ay ?? art[1] / 2) - art[1] / 2) / 100, 0);
    p.add(m);
    q.userData.h.add(p);
    q.userData.parts = 1;
    p.userData = { m, art };
    return p;
  }
  tick(f) {
    this.ticks.push(f);
  }
  prop(o3, x, z, s = 0.5, turn = 0) {
    // a real object standing on the page
    const q = new THREE.Group();
    q.position.set(x, 0.02, z);
    q.scale.setScalar(0.001);
    q.rotation.y = turn;
    q.add(o3);
    o3.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    this.g.add(q);
    this.pops.push({ prop: q, s, at: z + 3 });
    return q;
  }
  steam(q, x, y, z, o = {}) {
    const s = new Steam(o.n || 7, { r: 0.1, h: 1.1, size: 0.55, op: 0.42, speed: 0.3, ...o });
    s.position.set(x, y, z);
    (q || this.g).add(s);
    s.amount = 0;
    this.steams.push(s);
    return s;
  }

  // ---- the stage itself
  back(mode) {
    // sky card, sun or moon, clouds, and the country's own ridgelines
    this.sky = mode;
    const w = this.w,
      W = w * 208,
      H = 740,
      r = this.r,
      S = SKIES[mode],
      [a, b] = mode === 'day' ? TINT[this.b] : S,
      sx = 0.22 + r() * 0.5,
      sy = mode === 'dawn' || mode === 'dusk' ? 0.6 : 0.3,
      dark = mode === 'night' || mode === 'storm';
    const arc = `M6 ${H}V210Q${W * 0.1} 26 ${W / 2} 10Q${W * 0.9} 26 ${W - 6} 210V${H}Z`,
      rays = Array.from({ length: 46 }, (_, i) => {
        const t = (i / 46) * TAU;
        return `M${(sx * W + Math.cos(t) * 130).toFixed(0)} ${(sy * H + Math.sin(t) * 130).toFixed(0)}L${(sx * W + Math.cos(t) * 1500).toFixed(0)} ${(sy * H + Math.sin(t) * 1500).toFixed(0)}`;
      }).join('');
    const stars =
      dark && mode === 'night'
        ? Array.from({ length: 70 }, () => {
            const x = r() * W,
              y = 30 + r() * H * 0.62,
              q = 1.5 + r() * 3;
            return `<path d="M${x.toFixed(0)} ${(y - q * 2).toFixed(0)}L${(x + q * 0.5).toFixed(1)} ${(y - q * 0.5).toFixed(1)}L${(x + q * 2).toFixed(1)} ${y.toFixed(1)}L${(x + q * 0.5).toFixed(1)} ${(y + q * 0.5).toFixed(1)}L${x.toFixed(1)} ${(y + q * 2).toFixed(1)}L${(x - q * 0.5).toFixed(1)} ${(y + q * 0.5).toFixed(1)}L${(x - q * 2).toFixed(1)} ${y.toFixed(1)}L${(x - q * 0.5).toFixed(1)} ${(y - q * 0.5).toFixed(1)}Z" fill="#f6e3ae"/>`;
          }).join('')
        : '';
    this.put(
      [
        W,
        H,
        `<defs><linearGradient id="k" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".82" stop-color="${b}"/></linearGradient><clipPath id="c"><path d="${arc}"/></clipPath></defs><path d="${arc}" fill="url(#k)" stroke="${P.INK}" stroke-width="3"/><g clip-path="url(#c)"><path d="${rays}" stroke="${dark ? '#dfe6f0' : '#fff6dc'}" stroke-width="5" opacity="${dark ? 0.06 : 0.26}"/>${stars}</g><path d="${arc}" fill="none" stroke="${P.GOLD}" stroke-width="5" transform="translate(${W * 0.008} 9) scale(.984)"/>`,
      ],
      { x: 0, z: -4.1, s: 1, hop: false, at: -9 },
    );
    const moon = mode === 'night',
      sun =
        mode === 'storm' || mode === 'grey'
          ? null
          : this.put(P.sunny(moon ? 1 : 0), {
              x: ((sx - 0.5) * W) / 100,
              y: ((1 - sy) * H) / 100 - 1.1 * 0.8,
              z: -4.0,
              s: 0.8,
              hang: 1,
              at: -7,
            });
    if (sun && !moon)
      this.tick((t) => {
        sun.userData.m.rotation.z = t * 0.06;
      });
    this.sun = sun;
    const n = mode === 'storm' || mode === 'grey' ? 6 : w > 5 ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const c = this.put(P.cloud(mode === 'storm' ? 2 : dark ? 1 : 0), {
          x: ((i + 0.3 + r() * 0.5) / n) * w * 1.9 - w * 0.95,
          y: 4.4 + r() * 1.5,
          z: -3.95 + i * 0.06,
          s: 0.5 + r() * 0.45,
          hang: 1,
          at: -6 + i * 0.3,
        }),
        k = r() * 6,
        x0 = c.position.x;
      this.tick((t) => {
        c.position.x = x0 + Math.sin(t * (mode === 'storm' ? 0.22 : 0.09) + k) * 1.1;
      });
    }
  }
  hills(o = {}) {
    // three strips of the real relief, west to east
    const w = this.w * 204,
      sv = this.sv,
      amp = (o.k ?? 1) * (70 + 210 * clamp(Math.sqrt((sv.top || 100) / 4200))),
      C = HILL[this.b],
      snow = sv.snow,
      from = o.from ?? 0,
      r = this.r,
      D =
        this.sky === 'night'
          ? 0.62
          : this.sky === 'storm'
            ? 0.72
            : this.sky === 'dusk'
              ? 0.84
              : this.sky === 'grey'
                ? 0.92
                : 1,
      dim = (c) => '#' + new THREE.Color(c).multiplyScalar(D).getHexString();
    for (let j = from; j < (o.to ?? 3); j++) {
      let a = sv.L[j]?.length ? sv.L[j] : Array(56).fill(0.15);
      const base = [150, 110, 74][j] * (o.low ?? 1),
        H = Math.round(base + amp * [1, 0.62, 0.34][j] + 26),
        n = a.length,
        m = Math.max(...a, 0.2),
        p = a.map((v, i) => [
          (i / (n - 1)) * w,
          H - base - (v / m) * amp * [1, 0.62, 0.34][j] * (0.55 + 0.45 * m) - Math.sin(i * 0.8 + j * 2) * 3,
        ]);
      let e = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
      for (let i = 1; i < n; i++)
        e += `Q${p[i - 1][0].toFixed(1)} ${p[i - 1][1].toFixed(1)} ${((p[i - 1][0] + p[i][0]) / 2).toFixed(1)} ${((p[i - 1][1] + p[i][1]) / 2).toFixed(1)}`;
      e += `L${w} ${p.at(-1)[1].toFixed(1)}`;
      const c = dim(C[j]),
        shape = e + `V${H}H0Z`;
      const lines = p
        .map(([x, y], i) =>
          i % 2
            ? ''
            : `M${x.toFixed(0)} ${(y + 16).toFixed(0)}q${(6 + r() * 10).toFixed(0)} ${(18 + r() * 20).toFixed(0)} ${(2 + r() * 8).toFixed(0)} ${(34 + r() * 50).toFixed(0)}`,
        )
        .join('');
      this.put(
        [
          w,
          H,
          `<defs><clipPath id="r"><path d="${shape}"/></clipPath></defs><path d="${shape}" fill="${c}" stroke="${P.INK}" stroke-width="2.6"/><g clip-path="url(#r)">${snow && j === 0 ? `<path d="${caps(p, 1.6, snow)}" fill="#fbf6ea" stroke="${P.INK}" stroke-width="1.2" stroke-opacity=".4"/><path d="${e}" fill="none" stroke="${P.INK}" stroke-width="2.6"/>` : ''}<path d="${lines}" fill="none" stroke="${P.INK}" stroke-width="1.7" opacity=".28"/></g>`,
        ],
        { z: -3.7 + j * 0.42, s: 1, hop: false, at: -5 + j * 0.5 },
      );
    }
  }
  stand(D = 1) {
    // trees of this climate, thicker towards the sides
    const w = this.w,
      r = this.r,
      n = Math.round((w > 7 ? 7 : w > 5 ? 6 : 4) * D),
      b = this.b;
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1,
        x = side * w * (0.52 + r() * 0.44),
        s = 0.62 + r() * 0.34,
        z = -2.35 + r() * 0.5,
        q = this.put(P.treeFor(b, 1 + Math.floor(r() * 5)), { x, z, s, at: z }),
        k = r() * 6;
      this.tick((t) => {
        q.userData.h.rotation.z = Math.sin(t * 0.8 + k) * 0.018 * (this.wind || 1);
      });
    }
  }
  front() {
    // the front edge carries the country's own woven, printed or tiled border, and its own plant
    // grows there
    const w = this.w * 2,
      iso = this.d.iso,
      W = Math.round(w * 100 - 24),
      F = Signs.art(iso, 'flo'),
      B = Signs.box(iso, 'flo'),
      plant =
        F && B
          ? [B[2] + 8, B[3] + 8, `<g transform="translate(${4 - B[0]} ${4 - B[1]})">${F[2]}</g>`]
          : P.flower(iso, this.d.grows),
      k = 130 / plant[1];
    this.put(
      Signs.hasBorder(iso)
        ? [
            W,
            74,
            `<path d="M0 0H${W}V74H0Z" fill="#f3e3bf"/>${Signs.strip(iso, W, 64, { y: 5 })}<path d="M0 3H${W}M0 71H${W}" stroke="${P.INK}" stroke-width="4"/>`,
          ]
        : P.weave(W, [this.A[0], this.A[1], '#f3e3bf', this.A[2]]),
      { z: 4.35, s: 1, hop: false, at: 5 },
    ).scale.y = 0.74;
    const n = w > 12 ? 4 : 2;
    for (let i = 0; i < n; i++) {
      const x = (i < n / 2 ? -1 : 1) * (w / 2 - 0.5 - (i % (n / 2)) * 0.72),
        q = this.put(plant, { x, z: 4.05 - (i % 2) * 0.16, s: (0.76 + (i % 2) * 0.16) * k, at: 5.4 });
      this.tick((t) => {
        q.userData.h.rotation.z = Math.sin(t * 1.1 + i * 1.7) * 0.05;
      });
    }
  }
  sea(o = {}) {
    // sliding strips of paper waves
    this.floor = this.b === 'nor' ? '#7f9ea3' : '#79a9a6';
    const C =
        this.sky === 'night'
          ? ['#33506a', '#2d4760', '#263d55']
          : this.sky === 'storm'
            ? ['#5f7a80', '#4e6970', '#415b63']
            : this.b === 'nor'
              ? ['#7d9dab', '#668a9b', '#50788b']
              : ['#77aeb0', '#5796a0', '#3f7f8e'],
      w = this.w * 200 + 160,
      k = o.k || 1;
    [
      [-2.0, 0.95],
      [-0.55, 0.92],
      [1.15, 0.86],
      [2.7, 0.8],
    ]
      .slice(o.from || 0, o.to || 4)
      .forEach(([z, h], i) => {
        const q = this.put(P.waves(w, 104, C[Math.min(2, i)], i + 1), { z, s: h, hop: false, at: z - 0.4 }),
          sg = i % 2 ? -1 : 1;
        q.scale.x = 1;
        this.tick((t) => {
          q.position.x = sg * Math.sin(t * (0.42 + i * 0.06) + i) * 0.42;
          q.position.y = -0.1 + Math.sin(t * (0.9 + i * 0.13) + i * 2) * 0.07 * k;
        });
      });
  }
  ship(o = {}) {
    if (!o.kind && (this.p?.l_b || this.look?.b)) return this.vessel(this.p?.l_b || this.look.b, o);
    const y = this.y,
      east = /Western Asia|Northern Africa|Southern Asia|Eastern Africa/.test(this.d.sub || ''),
      k =
        o.kind ||
        (y < 1520 || (east && y < 1850)
          ? 'dhow'
          : y < 1850
            ? 'galleon'
            : y < 1920
              ? 'steamer'
              : y < 1966
                ? 'freighter'
                : 'box'),
      art = P.ship[k](this.A[0]),
      s =
        (o.s || 1) *
        { dhow: 1.02, galleon: 0.95, steamer: 0.88, freighter: 0.86, box: 0.84 }[k] *
        (this.w < 5.5 ? 0.78 : 1),
      x = o.x ?? 0,
      z = o.z ?? 0.3;
    const q = this.put(art, { x, y: 0.02, z, s, flip: o.flip, at: z }),
      dir = o.flip ? -1 : 1,
      a = o.from ?? x - dir * this.w * 1.7,
      R = o.rough || 1;
    this.tick((t, dt, u) => {
      const e = ease.out(clamp((u - 0.5) / (o.dur || 5)));
      q.position.x = lerp(a, x, e);
      q.position.y = 0.05 + Math.sin(t * 1.15) * 0.09 * R;
      q.userData.h.rotation.z = Math.sin(t * 0.85 + 1) * 0.034 * R;
    });
    if (k === 'steamer' || k === 'freighter')
      this.smoke(q, k === 'steamer' ? 0.12 : -0.02, k === 'steamer' ? 2.55 : 2.65, 0.04);
    return q;
  }
  smoke(q, x, y, z, n = 5, s = 0.5, dark = 1) {
    const L = Array.from({ length: n }, (_, i) => {
      const p = this.part(q, P.puff((i + dark) % 3 ? 1 : 0), { x, y, z: z + i * 0.012 });
      p.scale.setScalar(0.001);
      return p;
    });
    this.tick((t, dt, u) =>
      L.forEach((p, i) => {
        const k = (t * 0.19 + i / n) % 1,
          on = clamp((u - 1.4) * 2);
        p.position.set(x - k * 1.5, y + k * 1.7, z + i * 0.012);
        p.scale.setScalar(Math.max(0.001, on * s * (0.25 + k * 1.3) * (1 - smooth(0.72, 1, k))));
        p.rotation.z = Math.sin(i * 3 + k * 2) * 0.3;
      }),
    );
  }
  man(o, x, z, s = 0.66, k = {}) {
    // a figure with a moving arm
    if (o.spec) return this.actor(o, x, z, s * 1.06, k);
    const q = this.put(P.person(o), { x, z, s, flip: k.flip, at: k.at ?? z }),
      a =
        (o.hold && o.hold !== 'none') || k.wave
          ? this.part(q, P.arm(o), { x: 0.22, y: 1.42, z: 0.03, ax: 0, ay: 96 })
          : null,
      f = this.r() * 6,
      sp = k.sp || 1;
    q.userData.arm = a;
    this.tick((t, dt, u) => {
      q.userData.h.rotation.z = Math.sin(t * 1.3 * sp + f) * (k.sway ?? 0.022);
      if (a) a.rotation.z = (k.arm ?? 0.05) + Math.sin(t * 1.7 * sp + f) * (k.swing ?? 0.1);
      if (k.dance) q.position.y = Math.abs(Math.sin(t * 3.2 + f)) * 0.16;
    });
    return q;
  }
  crowd(n, x0, x1, z, o = {}, k = {}) {
    if (this.quiet) return [];
    const L = this.folk(n, this.k + this.n + (o.id || z), o);
    return L.map((p, i) => {
      const f = n > 1 ? i / (n - 1) : 0.5;
      return this.man(
        p,
        lerp(x0, x1, f) + (this.r() - 0.5) * 0.2,
        z + (i % 2) * 0.22,
        (k.s || 0.66) * (0.95 + this.r() * 0.1),
        { ...k, flip: k.face ? lerp(x0, x1, f) > k.face.x : (k.flip ?? this.r() < 0.4) },
      );
    });
  }
  house(x, z, s = 0.95, o = {}) {
    const LK = this.look,
      sp = LK && o.style !== 'glass' && (o.sign ? LK.s || LK.h : this.r() < 0.35 && LK.s ? LK.s : LK.h || LK.s);
    if (sp) return this.home(sp, x, z, s, o);
    const st = o.style || this.style,
      q = this.put(P.house(st, this.A[o.c ? 1 : 0], this.A[o.c ? 0 : 1], o.sign ?? '', 1 + Math.floor(this.r() * 50)), {
        x,
        z,
        s,
        at: z,
      }),
      g = this.part(q, P.glow(st), { x: 0, y: 1.9, z: 0.05, bare: 1, glow: 1 }),
      lit = SKIES[this.sky][5];
    if (!lit) g.visible = false;
    else
      this.tick((t, dt, u) => {
        g.userData.m.material.opacity =
          lit * clamp((u - 1) * 1.2) * (0.86 + 0.09 * Math.sin(t * 7 + x) + 0.05 * Math.sin(t * 13.7));
      });
    return q;
  }
  town(n = 4, z = -2.05, s = 0.42, o = {}) {
    const w = this.w;
    for (let i = 0; i < n; i++) {
      const x = lerp(o.x0 ?? -w * 0.8, o.x1 ?? w * 0.8, n > 1 ? i / (n - 1) : 0.5) + (this.r() - 0.5) * 0.4;
      this.house(x, z + (i % 2) * 0.16, s * (0.86 + this.r() * 0.3), {
        c: i % 2,
        style: i % 3 === 2 && this.y > 1960 ? P.STYLE(this.d, 1900) : this.style,
        top: 3.4,
      });
    }
  }
  cart(kind, x, z, s = 0.8, o = {}) {
    // things that go by: beasts, carts, lorries and trains
    if (/camel|mule|lorry|van/.test(kind)) {
      const sp = this.p?.l_l || this.look?.l;
      if (sp && !/^(none|train|porter|bike)$/.test(sp.k)) return this.haul(sp, x, z, s, o);
    }
    const A = this.A,
      dir = o.flip ? -1 : 1,
      W = {
        camel: [
          P.camel(A[0]),
          0.1,
          [
            [70, 142],
            [100, 146],
            [208, 142],
            [238, 138],
          ],
          P.limb(24, 78, '#b88a50'),
        ],
        mule: [
          P.mule(A[0]),
          0.1,
          [
            [54, 96],
            [74, 98],
            [158, 98],
            [178, 94],
          ],
          P.limb(18, 70, '#7a6250'),
        ],
      }[kind],
      art = W
        ? W[0]
        : kind === 'loco'
          ? P.loco(A[0])
          : kind === 'wagon'
            ? P.wagon(A[1])
            : P.lorry(A[0], kind === 'van'),
      q = this.put(art, { x, y: W ? W[1] * s : 0, z, s, flip: o.flip, at: o.at ?? z }),
      w = art[0],
      h = art[1],
      X = (v) => (v - w / 2) / 100,
      Y = (v) => (h - v) / 100,
      spin = [];
    if (W) {
      const L = W[2].map(([a, b], i) =>
        this.part(q, W[3], { x: X(a), y: Y(b), z: i % 2 ? 0.03 : -0.03, ax: W[3][0] / 2, ay: 4 }),
      );
      this.tick((t) =>
        L.forEach((p, i) => {
          p.rotation.z = o.still ? 0 : Math.sin(t * 4.2 + (i === 1 || i === 2 ? Math.PI : 0) + x) * 0.34;
        }),
      );
    } else
      for (const [a, r] of kind === 'loco'
        ? [
            [62, 30],
            [130, 30],
            [198, 30],
            [258, 18],
            [300, 18],
          ]
        : kind === 'wagon'
          ? [
              [52, 22],
              [198, 22],
            ]
          : kind === 'van'
            ? [
                [76, 28],
                [312, 28],
              ]
            : [
                [70, 30],
                [282, 30],
              ])
        spin.push([
          this.part(q, P.wheel(r, kind === 'loco' || kind === 'wagon' ? 0 : 1), {
            x: X(a),
            y: r / 100 - 0.02,
            z: 0.04,
            ax: r + 2,
            ay: r + 2,
          }),
          r / 100,
        ]);
    let rod;
    if (kind === 'loco') {
      rod = this.part(
        q,
        [
          152,
          12,
          `<rect x="1" y="1" width="150" height="10" rx="5" fill="#d9c9a6" stroke="${P.INK}" stroke-width="2"/>`,
        ],
        { x: X(130), y: 0.28, z: 0.07, bare: 1 },
      );
      this.smoke(q, X(276), 2.06, 0.05, 6, 0.5, 0);
    }
    q.userData.go = (v) => {
      for (const [p, r] of spin) p.rotation.z -= v / (r * s);
      if (rod) {
        const a = spin[0][0].rotation.z;
        rod.position.set(X(130) + Math.cos(a) * 0.13, 0.28 + Math.sin(a) * 0.13, 0.07);
      }
    };
    if (o.drive) {
      const span = this.w * 2 + 5,
        v = o.drive;
      q.userData.off = x;
      this.tick((t, dt, u) => {
        if (u < 0.6) return;
        q.userData.off += v * dt;
        const p = ((((q.userData.off + this.w + 2.5) % span) + span) % span) - this.w - 2.5;
        q.position.x = p * dir;
        q.userData.go(v * dt);
        if (W) q.position.y = W[1] * s + Math.abs(Math.sin(t * 4.2 + x)) * 0.05;
        else q.position.y = Math.abs(Math.sin(t * 9 + x)) * 0.012;
      });
    }
    return q;
  }
  birds(n = 5, y = 4.9) {
    const z = -1.7;
    for (let i = 0; i < n; i++) {
      const q = this.put(P.bird(), {
          x: 0,
          y,
          z: z - i * 0.03,
          s: 0.42 + (i % 3) * 0.09,
          hang: 1,
          at: -3 + i * 0.2,
          hop: false,
        }),
        p = i * 0.13;
      this.tick((t) => {
        const k = ((t * 0.045 + p) % 1.2) / 1.2,
          x = (k * 2 - 1) * this.w * 0.97;
        q.scale.setScalar(Math.max(0.001, q.userData.s * Math.min(1, k * 14, (1 - k) * 14)));
        q.position.set(x, y + Math.sin(k * 9 + i) * 0.35 + (i % 3) * 0.3, z - i * 0.03);
        q.userData.m.scale.y = 0.55 + 0.6 * Math.abs(Math.sin(t * 5 + i * 1.3));
      });
    }
  }
  fall(arts, n, o = {}) {
    // confetti, leaves, snow
    const w = this.w,
      r = this.r;
    for (let i = 0; i < n; i++) {
      const m = this.sheet(arts[i % arts.length], 0.8, { bare: 1, flat: 1 }),
        sp = (o.v || 0.16) * (0.7 + r() * 0.6),
        x = (r() * 2 - 1) * w * 0.96,
        z = -2 + r() * 5.4,
        p = r(),
        a = r() * 6,
        top = o.top || 6.4;
      m.scale.setScalar((o.s || 0.8) * (0.7 + r() * 0.6));
      m.visible = false;
      this.g.add(m);
      this.tick((t, dt, u) => {
        m.visible = u > 1.1 && !this.shut;
        const k = (t * sp + p) % 1;
        m.position.set(x + Math.sin(t * 0.9 + a) * (o.sway ?? 0.5) + (o.drift || 0) * k, top * (1 - k) + 0.05, z);
        m.rotation.set(t * (o.turn ?? 1.6) + a, a + t * 0.7, t + a);
      });
    }
  }
  rain(n = 170) {
    const w = this.w,
      r = this.r,
      P0 = Array.from({ length: n }, () => [(r() * 2 - 1) * w, r(), -3.4 + r() * 7]),
      g = new THREE.BufferGeometry(),
      a = new Float32Array(n * 6);
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const m = new THREE.LineSegments(
      g,
      new THREE.LineBasicMaterial({ color: '#dfe9ec', transparent: true, opacity: 0.5, clippingPlanes: this.clip }),
    );
    m.frustumCulled = false;
    m.visible = false;
    this.g.add(m);
    this.tick((t, dt, u) => {
      m.visible = u > 1 && !this.shut;
      for (let i = 0; i < n; i++) {
        const [x, k, z] = P0[i],
          f = (t * 1.5 + k) % 1,
          y = 6.6 * (1 - f),
          X = x - f * 1.3;
        a.set([X, y, z, X + 0.09, y + 0.42, z], i * 6);
      }
      g.attributes.position.needsUpdate = true;
    });
  }
  flash() {
    const l = new THREE.DirectionalLight('#eaf2ff', 0);
    l.position.set(3, 8, 6);
    this.g.add(l);
    const b = [-0.55, 0.5].map((x, i) => {
      const q = this.put(P.bolt(), { x: x * this.w, y: 3.1, z: -3.2, s: 1.25, hang: 1, at: -4, hop: false });
      q.visible = false;
      return q;
    });
    this.tick((t, dt, u) => {
      const k = t % 5.4,
        i = Math.floor(t / 5.4) % 2,
        on = u > 1.6 && (k < 0.09 || (k > 0.17 && k < 0.27));
      l.intensity = calm ? 0 : on ? 2.2 : 0;
      b.forEach((q, j) => {
        q.visible = on && i === j && !this.shut;
      });
    });
  }
  shoot(x, z, s, delay, seed = 1) {
    const q = this.put(P.coffeeTree(seed), { x, z, s, at: z + 0.4 });
    this.tick((t, dt, u) => {
      const k = calm ? 1 : ease.back(clamp((u - 1 - delay) / 1.5));
      q.scale.setScalar(Math.max(0.02, s * k));
      q.userData.h.rotation.z = Math.sin(t * 0.9 + x) * 0.02;
    });
    return q;
  }
  pile(heights, x0, step, z, down, s = 0.62, base = 0) {
    // towers of sacks that grow or shrink
    heights.forEach((h, i) => {
      const N = Math.max(1, Math.round(h));
      for (let j = 0; j < N; j++) {
        const last = down && j >= Math.max(1, Math.round(N * (1 - ((i + 1) / heights.length) * 0.95))),
          q = this.put(P.sack((i + j) % 3), {
            x: x0 + i * step + (((j * 37) % 7) - 3) * 0.012,
            y: base + j * 0.6 * s,
            z: z + j * 0.012,
            s,
            hang: 1,
            at: z + 0.5,
          }),
          y0 = q.position.y,
          x = q.position.x;
        this.tick((t, dt, u) => {
          const k = clamp((u - 0.9 - i * 0.28 - j * 0.13) / 0.5);
          q.position.y = y0 + (1 - ease.out(k)) * 2.6;
          q.visible = k > 0 && !this.gone;
          if (last) {
            const f = clamp((u - 4 - i * 0.22 - (N - j) * 0.1) / 1.1);
            q.position.y = f > 0 ? Math.max(base, y0 - f * f * 3.4) : q.position.y;
            q.position.x = x + f * (1.1 + (j % 3) * 0.3);
            q.rotation.z = -f * 1.9;
            q.scale.setScalar(s * (1 - smooth(0.86, 1, f) * 0.999));
          }
        });
      }
    });
  }
  sign(x, z, a, b, s = 0.82) {
    const q = this.put(P.post(a.toUpperCase().slice(0, 17), b.toUpperCase().slice(0, 17)), { x, z, s });
    return q;
  }
  scroll(x, z, art, s = 0.8, seal = 1) {
    // a decree that unrolls and is then stamped
    const q = this.put(art, { x, z, s, hang: 1, at: z + 0.6 }),
      m = q.userData.m,
      h = q.userData.H;
    let st;
    if (seal) {
      st = this.part(q, P.stamp(this.A[0]), { x: 0.45, y: 0.62, z: 0.12, ax: 45, ay: 98 });
      st.scale.setScalar(0.001);
    }
    this.tick((t, dt, u) => {
      const k = ease.io(clamp((u - 1.1) / 1.4));
      m.scale.y = Math.max(0.14, k);
      m.position.y = h - (h * m.scale.y) / 2;
      if (st) {
        const f = clamp((u - 2.8) / 0.9),
          hit = clamp((u - 3.4) / 0.16);
        st.scale.setScalar(f > 0 && u < 5.2 ? 0.9 * Math.min(1, f * 3) : 0.001);
        st.position.y = 0.62 + (1 - f) * 1.1 + smooth(4.2, 5.1, u) * 1.6 - hit * 0.02;
      }
    });
    return q;
  }
  // ---- pieces drawn from the research of this page and of its age
  folk(n, id, o = {}) {
    const K = o.look || { w: this.p?.pw || this.look?.w, m: this.p?.pm || this.look?.m };
    return K.w || K.m ? people(this.d, this.y, n, this.r, { ...o, look: K }) : P.folk(this.d, this.y, n, id, o);
  }
  actor(o, x, z, s = 0.8, k = {}) {
    // one person, dressed as the source says, with a gesture
    if (!o.spec) return this.man(o, x, z, s, { ...k, arm: 0.2 });
    const g = GEST[k.g] ? k.g : null,
      bare = (!o.hold || o.hold === 'none') && !g && !k.wave,
      q = this.put(figure({ ...o, two: bare }), { x, y: k.y, z, s, flip: k.flip, at: k.at ?? z }),
      a = bare ? null : this.part(q, reach(o), { x: 0.22, y: 1.42, z: 0.03, ax: 0, ay: 118 }),
      f = this.r() * 6,
      sp = k.sp || 1,
      slow = this.k === 'war' || this.p?.sky === 'storm' ? 0.7 : 1;
    q.userData.arm = a;
    q.userData.who = o;
    this.tick((t) => {
      const T = t * slow + f;
      if (g) {
        const [ra, lean = 0, dy = 0, dx = 0] = GEST[g](T);
        if (a) {
          a.rotation.z = ra;
          a.position.x = 0.22 + dx;
        }
        q.userData.h.rotation.z = lean + Math.sin(T * 1.1) * 0.01;
        q.userData.m.position.y = q.userData.art[1] / 200 + dy;
      } else {
        q.userData.h.rotation.z = Math.sin(t * 1.3 * sp + f) * (k.sway ?? 0.022);
        if (a) a.rotation.z = (k.arm ?? 0.05) + Math.sin(t * 1.7 * sp + f) * (k.swing ?? 0.1);
      }
      if (k.dance) q.position.y = (k.y || 0) + Math.abs(Math.sin(t * 3.2 + f)) * 0.16;
    });
    return q;
  }
  home(sp, x, z, s = 0.95, o = {}) {
    // a researched house; tall ones are drawn a little smaller, so that the sky stays
    const a = home(sp, this.A[o.c ? 1 : 0], this.A[o.c ? 0 : 1], o.sign || '', 1 + Math.floor(this.r() * 900), this.y),
      k = s * 1.1,
      S = Math.min(k, ((o.top || 5.5) * 100) / a[1]),
      q = this.put(a.slice(0, 3), { x, y: o.y, z, s: S, at: z }),
      lit = SKIES[this.sky]?.[5];
    q.userData.half = S * ({ s: 1.0, m: 1.3, l: 1.6 }[sp.z] || 1.3);
    if (o.tag) q.userData.tag = o.tag;
    q.userData.house = 1;
    if (lit) {
      const g = this.part(q, [a[0], a[1], a[3]], { x: 0, y: a[1] / 200, z: 0.05, bare: 1, glow: 1 });
      this.tick((t, dt, u) => {
        g.userData.m.material.opacity =
          lit * clamp((u - 1) * 1.2) * (0.86 + 0.09 * Math.sin(t * 7 + x) + 0.05 * Math.sin(t * 13.7));
      });
    }
    return q;
  }
  haul(sp, x, z, s = 0.8, o = {}) {
    // what went by on the road: beasts, carts, lorries
    if (!sp || sp.k === 'none' || sp.k === 'train') return;
    if (sp.k === 'porter' || sp.k === 'bike') {
      if (this.quiet) return;
      const [p] = this.folk(1, 'por', { hold: [sp.k === 'porter' ? (sp.l === 'basket' ? 'basket' : 'sack') : 'none'] }),
        bike = sp.k === 'bike' ? BIG.bike(this.A[0]) : null,
        q = this.actor(p, x, z - 0.04, 0.78, { g: 'hold' }),
        b = bike && this.put(bike.slice(0, 3), { x, z, s: bike[3] });
      this.tick((t) => {
        const m = this.w * 1.3,
          k = Math.sin(((t * 0.4) / m) * 1.6 + x),
          d = Math.cos(((t * 0.4) / m) * 1.6 + x) > 0 ? 1 : -1;
        q.position.x = k * m;
        q.scale.x = d * q.scale.y;
        q.position.y = calm ? 0 : Math.abs(Math.sin(t * 5)) * 0.03;
        if (b) {
          b.position.x = k * m + d * 0.5;
          b.scale.x = d * b.scale.y;
        }
      });
      return q;
    }
    const A = this.A,
      L = land(sp, A[0], this.y),
      S = s * (L.small || 1),
      y0 = (L.lift || 0) * S,
      dir = o.flip ? -1 : 1,
      q = this.put(L.art, { x, y: y0, z, s: S, flip: o.flip, at: o.at ?? z }),
      [w, h] = L.art,
      X = (v) => (v - w / 2) / 100,
      Y = (v) => (h - v) / 100;
    q.userData.tag = 'land';
    q.userData.pic = [
      w,
      h + 14,
      `<g>${L.art[2]}</g>` +
        (L.legs || [])
          .map(([a, b]) => `<g transform="translate(${a - L.limb[0] / 2} ${b - 4})">${P.limb(...L.limb)[2]}</g>`)
          .join('') +
        (L.wheels || [])
          .map(([a, r, m]) => `<g transform="translate(${a - r - 2} ${h - 2 * r})">${P.wheel(r, m ? 1 : 0)[2]}</g>`)
          .join(''),
    ];
    const legs = (L.legs || []).map(([a, b], i) =>
        this.part(q, P.limb(...L.limb), { x: X(a), y: Y(b), z: i % 2 ? 0.03 : -0.03, ax: L.limb[0] / 2, ay: 4 }),
      ),
      wh = (L.wheels || []).map(([a, r, m]) => [
        this.part(q, P.wheel(r, m ? 1 : 0), { x: X(a), y: r / 100 - 0.02, z: 0.04, ax: r + 2, ay: r + 2 }),
        r / 100,
      ]);
    if (legs.length)
      this.tick((t) =>
        legs.forEach((p, i) => {
          p.rotation.z = o.still ? 0 : Math.sin(t * 4.2 + (i === 1 || i === 2 ? Math.PI : 0) + x) * 0.32;
        }),
      );
    q.userData.go = (v) => {
      for (const [p, r] of wh) p.rotation.z -= v / (r * S);
    };
    let man;
    if (L.man && !this.quiet) {
      const [p] = this.folk(1, 'push', {});
      man = this.actor(p, x + 1.35 * S * dir, z - 0.03, 0.78, { g: 'hold', flip: o.flip });
      if (o.still) man.position.x = x + 1.5 * S * dir;
    }
    if (!o.still && o.drive) {
      const v = legs.length ? 0.62 : L.man ? 0.55 : this.y < 1935 ? 0.95 : 1.25,
        span = this.w * 2 + 6;
      q.userData.off = x;
      this.tick((t, dt, u) => {
        if (u < 0.6) return;
        q.userData.off += v * dt;
        const p = ((((q.userData.off + this.w + 3) % span) + span) % span) - this.w - 3;
        q.position.x = p * dir;
        q.userData.go(v * dt);
        q.position.y =
          y0 + (legs.length ? Math.abs(Math.sin(t * 4.2 + x)) * 0.045 : Math.abs(Math.sin(t * 9 + x)) * 0.01);
        if (man) man.position.x = q.position.x - 1.35 * S * dir;
      });
      if (man) man.scale.x = dir * man.scale.y;
    }
    return q;
  }
  vessel(sp, o = {}) {
    // the ship, canoe or steamer of that shore and time
    const B = boat(
        sp || {
          k:
            this.y < 1520
              ? 'dhow'
              : this.y < 1850
                ? 'galleon'
                : this.y < 1920
                  ? 'steamer'
                  : this.y < 1966
                    ? 'freighter'
                    : 'box',
        },
        this.A[0],
        this.y,
        this.d,
      ),
      s = (o.s || 1) * B.s * (this.w < 5.5 ? 0.74 : 1),
      x = o.x ?? 0,
      z = o.z ?? 0.3,
      q = this.put(B.art, { x, y: 0.02, z, s, flip: o.flip, at: z }),
      dir = o.flip ? -1 : 1,
      a = o.from ?? x - dir * this.w * 1.7,
      R = o.rough || 1;
    q.userData.tag = 'boat';
    this.tick((t, dt, u) => {
      const e = ease.out(clamp((u - 0.5) / (o.dur || 5)));
      q.position.x = lerp(a, x, e);
      q.position.y = 0.05 + Math.sin(t * 1.15) * 0.09 * R;
      q.userData.h.rotation.z = Math.sin(t * 0.85 + 1) * 0.034 * R;
    });
    if (B.smoke) this.smoke(q, B.smoke[0], B.smoke[1], 0.04, 5, 0.5, B.smoke[2]);
    return q;
  }
  engine(sp) {
    return engine(sp || {}, this.y);
  }
  engineAt(e, x, z, s) {
    const q = this.put(e.art, { x, z, s, at: z }),
      w = e.art[0],
      wh = e.wheels.map(([a, r]) => [
        this.part(q, P.wheel(r, 0), { x: (a - w / 2) / 100, y: r / 100 - 0.02, z: 0.04, ax: r + 2, ay: r + 2 }),
        r / 100,
      ]),
      span = this.w * 2 + 5;
    q.userData.off = x;
    q.userData.tag = 'land';
    this.tick((t, dt, u) => {
      if (u < 0.6) return;
      q.userData.off += 1.5 * dt;
      q.position.x = ((((q.userData.off + this.w + 2.5) % span) + span) % span) - this.w - 2.5;
      for (const [p, r] of wh) p.rotation.z -= (1.5 * dt) / (r * s);
    });
    return q;
  }
  flagOf() {
    const L = (this.flags || []).filter((f) => f[0] <= this.y && this.y <= f[1]);
    return L.length ? L.reduce((a, b) => (b[4] < a[4] || (b[4] === a[4] && b[0] > a[0]) ? b : a)) : null;
  }
  flagpole(x, z, h = 3.6, c = null, s = 1) {
    // the flag that flew there in that very year; without a known one, no pole
    const F = Array.isArray(c) ? c : this.flagOf();
    if (!F) return null;
    const pole = this.put(
        [
          14,
          h * 100,
          `<path d="M7 ${h * 100}V12" stroke="${P.INK}" stroke-width="9"/><path d="M7 ${h * 100}V12" stroke="${P.GOLD}" stroke-width="5"/><circle cx="7" cy="8" r="6" fill="${P.GOLD}" stroke="${P.INK}" stroke-width="1.5"/>`,
        ],
        { x, z, s },
      ),
      g = new THREE.PlaneGeometry(1.7, 1.1, 14, 1);
    g.translate(0.85, 0, 0);
    const fm = paperMat({ map: blank, side: 2, transparent: true });
    fm.clippingPlanes = this.clip;
    const f = new THREE.Mesh(g, fm);
    f.castShadow = true;
    f.visible = false;
    pole.userData.tag = 'flag';
    pole.userData.hw = 0.3;
    f.userData.q = pole;
    this.hot.push(f);
    this.flying = F;
    this.mats.set('flag' + this.mats.size, fm);
    this.jobs.push(
      new Promise((ok) => {
        const i = new Image(),
          end = () => ok();
        setTimeout(end, 2500);
        i.onload = () => {
          if (!this.dead) {
            const W = 320,
              H = Math.round((W * i.naturalHeight) / i.naturalWidth),
              c2 = document.createElement('canvas');
            c2.width = W;
            c2.height = H;
            c2.getContext('2d').drawImage(i, 0, 0, W, H);
            const T = new THREE.CanvasTexture(c2);
            T.colorSpace = THREE.SRGBColorSpace;
            T.anisotropy = 4;
            fm.map = T;
            fm.needsUpdate = true;
            f.scale.y = clamp((1.7 * H) / W / 1.1, 0.5, 1.5);
            f.visible = true;
          }
          ok();
        };
        i.onerror = end;
        i.src = `assets/flags/past/${F[2]}.webp`;
      }),
    );
    pole.userData.h.add(f);
    const b = g.attributes.position.array.slice();
    this.tick((t, dt, u) => {
      const a = g.attributes.position,
        k = ease.io(clamp((u - 1.4) / 2.2));
      for (let i = 0; i < a.count; i++) {
        const X = b[i * 3];
        a.setZ(i, Math.sin(X * 4.2 - t * 5) * 0.11 * X);
        a.setY(i, b[i * 3 + 1] + Math.sin(X * 3 - t * 4) * 0.03 * X);
      }
      a.needsUpdate = true;
      f.position.set(0.03, lerp(0.9, h - 0.7, k), 0.02);
    });
    return pole;
  }
  // one hides on every page
  token() {
    // somewhere in the open: never behind a pot or the flowers at the front
    const z = 2.55 + this.r() * 0.3,
      F = this.pops
        .map((p) => (p.prop ? [p.prop.position, p.s * 1.05] : [p.q.position, p.q.userData.hw || 0.3]))
        .filter(([o]) => o.z > z - 0.12 && o.z < 4.2),
      room = (x) => Math.min(9, ...F.map(([o, h]) => Math.abs(o.x - x) - h)),
      L = Array.from({ length: 15 }, (_, i) => (i / 7 - 1) * 0.84 * this.w)
        .map((x) => [x, room(x), this.r()])
        .sort((a, b) => a[2] - b[2]),
      best = L.find((l) => l[1] > 0.34) || L.slice().sort((a, b) => b[1] - a[1])[0],
      low = best[1] <= 0.05,
      x = low ? L.find((l) => Math.abs(l[0]) < this.w * 0.62)[0] : best[0],
      q = this.put(P.token(), { x, z: low ? 3.98 : z, s: 0.52, at: 4.4 });
    q.userData.token = 1;
    this.tick((t) => {
      q.userData.h.rotation.z = Math.sin(t * 2.2) * 0.22;
      q.scale.setScalar(q.userData.got ? Math.max(0.001, 0.5 * (1 - (q.userData.got += 0.05))) : 0.5);
    });
    this.gold = q;
    return q;
  }
  pot(x, z, s = 0.62, k = this.d.ritual?.k) {
    const y = this.y,
      old =
        (/^(espresso|moka|shake|pour|press|flip|siphon|kaapi|pull|phin|touba|glass|sock)$/.test(k) &&
          y < { moka: 1934, siphon: 1840, press: 1930, kaapi: 1900, sock: 1800, phin: 1880, touba: 1886 }[k]) ||
        (/^(espresso|shake|pour|pull|flip|glass)$/.test(k) && y < 1955);
    // nothing on the page is younger than the page
    if (old) k = y < 1690 ? 'cezve' : y < 1890 ? 'porcelainpot' : y < 1955 ? 'percolator' : k;
    const id =
        {
          pour: 'v60',
          shake: 'shaker',
          touba: 'sock',
          pull: 'sock',
          flip: 'moka',
          pot: this.y < 1900 ? 'porcelainpot' : 'percolator',
        }[k] || k,
      m = (MODELS[id] || MODELS.porcelainpot)(),
      q = this.prop(m, x, z, s, -0.5);
    this.steam(q, 0.5, 2, 0, { h: 1.6, size: 0.8 });
    return q;
  }
}

// ================= the scenes =================
const N = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const place = (c) => (c.at || c.d.name).split(/[,(]/)[0].trim();
export const SCENES = {
  legend(c) {
    const w = c.w;
    if (c.has(/kaldi|goat/)) {
      c.back('dawn');
      c.hills();
      c.stand(0.8);
      [
        [-0.52, -0.6, 1.02],
        [-0.3, 0.1, 0.86],
        [0.06, -0.9, 0.92],
      ].forEach(([x, z, s], i) => c.shoot(x * w, z, s, i * 0.3, i + 2));
      [
        [-0.62, 1.5],
        [-0.38, 2.2],
        [-0.1, 1.3],
        [0.14, 2.5],
        [0.34, 1.0],
      ].forEach(([x, z], i) => {
        const g = c.put(P.goat(i), { x: x * w, z, s: 0.82 + (i % 2) * 0.14, flip: i % 2 }),
          L = [40, 52, 92, 104].map((a, j) =>
            c.part(g, P.limb(11, 46, ['#f1e4c8', '#8a6242', '#cdb48a'][i % 3]), {
              x: (a - 75) / 100,
              y: 0.46,
              z: j % 2 ? 0.02 : -0.02,
              ax: 5,
              ay: 3,
            }),
          );
        c.tick((t) => {
          const k = Math.abs(Math.sin(t * 3.1 + i * 1.3));
          g.position.y = 0.1 + k * 0.55;
          g.userData.h.rotation.z = Math.sin(t * 3.1 + i) * 0.22;
          L.forEach((l, j) => (l.rotation.z = (j < 2 ? -1 : 1) * k * 0.8));
        });
      });
      const [p] = c.folk(1, 'k', { wear: 'wrap', hat: 'wrap', hold: ['horn'], only: 'm' });
      c.man(p, 0.6 * w, 1.3, 0.82, { flip: 1, wave: 1, swing: 0.2, arm: 0.3 });
      c.birds(4);
      return;
    }
    c.back('night');
    c.hills({ k: 0.8 });
    c.stand(0.7);
    c.house(-0.48 * w, -1.1, 0.82, { style: 'souk' });
    c.shoot(0.6 * w, -0.2, 1.0, 0.2, 4);
    c.crowd(w > 5 ? 5 : 3, -0.3 * w, 0.52 * w, 1.0, { hold: ['cup', 'lamp', 'cup', 'none', 'cup'] }, { s: 0.74 });
    const t = c.put(P.table(c.A[0], 1500), { x: 0.1 * w, z: 1.9, s: 0.82 });
    c.steam(t.userData.h, -0.38, 0.95, 0.1);
    c.steam(t.userData.h, 0.36, 0.95, 0.1);
    c.pot(-0.66 * w, 2.7, 0.6, c.d.iso === 'TN' ? 'cezve' : 'jebena');
  },
  arrive(c) {
    const w = c.w,
      land = c.inland || c.has(/caravan|overland|camel|on foot|\bmule|by land|across the border|\broad\b/),
      seed = c.has(/seed|plant|sapling|cutting|cultivar|arabica|robusta|introduc|grow/),
      dawn = c.r() < 0.5;
    c.back(dawn ? 'dawn' : 'day');
    const here = place(c),
      from = c.from || 'COFFEE';
    if (land) {
      c.hills();
      c.stand(1);
      if (c.y < 1905) {
        const k = c.b === 'dry' || c.b === 'step' || c.has(/camel/) ? 'camel' : 'mule',
          n = w > 7 ? 3 : 2;
        c.town(3, -2.0, 0.46, { x0: w * 0.2, x1: w * 0.82 });
        for (let i = 0; i < n; i++)
          c.cart(k, -w + i * (w > 7 ? 5.3 : 4.6), 0.1 + i * 0.05, k === 'camel' ? 0.8 : 0.92, { drive: 0.62, at: 0.1 });
        if (c.y > 1900) c.crowd(2, -0.2 * w, 0.3 * w, 1.6);
      } else if (c.y < 1962) {
        c.town(3);
        c.cart('loco', 1, -0.2, 0.92, { drive: 1.5, at: -0.2 });
        c.cart('wagon', -2.6 * 1.0, -0.21, 0.92, { drive: 1.5, at: -0.2 });
        c.cart('wagon', -5.1, -0.22, 0.92, { drive: 1.5, at: -0.2 });
        rails(c, -0.1);
        c.crowd(
          w > 5 ? 3 : 2,
          0.15 * w,
          0.62 * w,
          1.5,
          { hold: ['none', 'plant', 'none'] },
          { wave: 1, arm: 0.5, swing: 0.3 },
        );
      } else {
        c.town(4);
        c.cart(c.y > 1990 ? 'van' : 'lorry', -1, 0.2, 0.92, { drive: 1.1 });
        c.crowd(
          w > 5 ? 3 : 2,
          0.1 * w,
          0.62 * w,
          1.7,
          { hold: ['none', 'cup', 'plant'] },
          { wave: 1, arm: 0.5, swing: 0.3 },
        );
        aeroplane(c);
      }
    } else {
      c.hills({ low: 0.8 });
      c.sea({ from: 0, to: 3 });
      c.town(w > 5 ? 3 : 2, -1.9, 0.46, { x0: w * 0.34, x1: w * 0.84 });
      const s = c.ship({ x: -0.16 * w, z: 0.35 });
      if (c.y > 1935 && c.y % 2) aeroplane(c);
      const q = c.put(P.quay(Math.round(w * 78), 72), { x: w * 0.62, z: 1.85, s: 1, at: 1.8 }),
        base = 0.7,
        folk =
          c.y >= 1500 && !(c.b !== 'nor' && c.y < 1900 && c.has(/slave|estate|colon/))
            ? c.crowd(
                w > 5 ? 3 : 2,
                w * 0.36,
                w * 0.84,
                2.0,
                { hold: [seed ? 'plant' : 'none', 'none', 'lamp'] },
                { wave: 1, arm: 0.55, swing: 0.35, face: { x: -9 } },
              )
            : [];
      for (const f of folk) {
        f.position.y = base;
      }
      c.birds(4, 4.5);
    }
    c.sign(-0.8 * w, 2.5, from === 'COFFEE' ? 'COFFEE' : from, here, 0.92);
    if (seed) {
      const g = c.put(c.y < 1900 ? P.glassCase() : P.sapling(), { x: -0.44 * w, z: 3.0, s: c.y < 1900 ? 0.82 : 1 });
      c.tick((t) => {
        g.userData.h.rotation.z = Math.sin(t * 1.2) * 0.02;
      });
    } else c.put(P.sacks(3), { x: -0.44 * w, z: 2.9, s: 0.82 });
    c.floor2 = !land;
  },
  grow(c) {
    const w = c.w,
      v = c.n % 3,
      late = c.y >= 1955,
      drop = c.has(/abandon|declin|fell|lost|collaps|extinct|disappear|failed|destroy|displac/);
    c.back(['day', 'dawn', 'day'][v]);
    c.hills({ to: 2 });
    c.stand(1.1);
    c.put(
      P.rows(Math.round(w * 204), 250, {
        seed: c.y,
        k: v,
        soil: { dry: '#c99a63', trop: '#a8653f', sav: '#b36c42' }[c.b] || '#b08a5c',
        bare: drop && v === 1 ? 'dead' : '',
        n: 3,
      }),
      { z: -1.75, s: 1, hop: false },
    );
    if (v === 0) {
      c.house(0.56 * w, -1.1, 0.74, {
        style: c.y < 1950 ? (c.b === 'trop' || c.b === 'sav' ? 'veranda' : P.STYLE(c.d, c.y)) : 'veranda',
      });
      [
        [-0.74, 0.2],
        [-0.46, 0.7],
        [-0.18, 0.1],
        [0.12, 0.8],
      ]
        .slice(0, w > 5 ? 4 : 3)
        .forEach(([x, z], i) => c.shoot(x * w, z, 0.92 + (i % 2) * 0.12, 0.2 + i * 0.45, i + 1));
    } else if (v === 1) {
      const b = c.put(P.branch(drop), { x: -0.3 * w, y: 1.0, z: 0.6, s: 1.06, hang: 1, at: 1 });
      c.tick((t) => {
        b.userData.h.rotation.z = Math.sin(t * 0.8) * 0.035;
      });
      [
        [0.34, 0.3],
        [0.62, 0.9],
        [0.86, 0.2],
      ].forEach(([x, z], i) => c.shoot(x * w, z, 0.98, 0.3 + i * 0.4, i + 5));
    } else {
      c.house(-0.6 * w, -1.05, 0.66, { style: 'veranda' });
      N(w > 5 ? 7 : 5, (i) => {
        const x = lerp(-0.3, 0.84, i / (w > 5 ? 6 : 4)) * w,
          q = c.put(P.sapling(), { x, z: 0.5 + (i % 2) * 0.7, s: 0.8 });
        c.tick((t, dt, u) => {
          const k = calm ? 1 : ease.out(clamp((u - 0.9 - i * 0.22) / 1.6));
          q.userData.m.scale.set(0.6 + 0.4 * k, 0.45 + 0.55 * k, 1);
          q.userData.m.position.y = 0.6 * q.userData.m.scale.y;
          q.userData.h.rotation.z = Math.sin(t * 1.4 + i) * 0.03;
        });
      });
      c.shoot(0.86 * w, -0.5, 1.1, 1, 9);
    }
    if (late)
      c.crowd(
        w > 5 ? 3 : 2,
        v === 1 ? -0.7 * w : -0.34 * w,
        v === 1 ? 0.2 * w : 0.5 * w,
        2.0,
        { sun: 1, hold: ['basket', 'none', 'basket'] },
        { s: 0.7 },
      );
    c.birds(4);
    if (!late || drop) c.put(P.sacks(3), { x: 0.8 * w, z: 2.7, s: 0.74 });
    if (drop)
      c.fall(
        N(4, (i) => P.leafBit(i)),
        12,
        { v: 0.1 },
      );
    c.butter = 1;
  },
  cafe(c) {
    const w = c.w,
      v = c.n % 3,
      none = c.has(/no cafe|not observed|no café/);
    c.back(v === 1 ? 'day' : v === 2 ? 'night' : 'dusk');
    c.hills({ k: 0.8, to: 2 });
    c.floor = c.y < 1800 ? '#b79f78' : '#b3a184';
    const N3 = w > 7;
    if (N3) {
      c.house(-0.72 * w, -1.75, 0.8, { c: 1 });
      c.house(0.74 * w, -1.75, 0.78, { c: 1 });
    } else c.stand(0.6);
    c.house(v === 1 ? -0.16 * w : 0, -0.9, w > 5 ? 1.02 : 0.94, { sign: c.word });
    if (c.y > 1690) [-0.52, 0.52].forEach((x) => c.put(P.lampPost(), { x: x * w, z: 0.1, s: 0.8 }));
    const old = c.y < 1650;
    const tb = (x, z, n) => {
      const q = c.put(P.table(c.A[1], c.y), { x, z, s: 0.78 });
      c.steam(q.userData.h, -0.38, 1.0, 0.1);
      c.steam(q.userData.h, 0.36, 1.0, 0.1);
      return q;
    };
    tb(-0.4 * w, 1.55);
    c.crowd(
      2,
      -0.4 * w - 1.0,
      -0.4 * w + 1.0,
      1.25,
      { hold: ['cup', c.y > 1600 ? 'book' : 'cup'], id: 1 },
      { face: { x: -0.4 * w }, swing: 0.16 },
    );
    if (w > 5) {
      tb(0.42 * w, 1.75);
      c.crowd(
        2,
        0.42 * w - 1.0,
        0.42 * w + 1.0,
        1.45,
        { hold: ['cup', 'cup'], id: 2 },
        { face: { x: 0.42 * w }, swing: 0.16 },
      );
    }
    if (!none) {
      const [p] = c.folk(1, 'w', c.y > 1880 ? { wear: 'apron', hold: ['tray'] } : { hold: ['tray'] }),
        q = c.man(p, 0, 0.5, 0.7);
      c.tick((t, dt, u) => {
        const k = Math.sin(t * 0.42),
          dir = Math.cos(t * 0.42);
        q.position.x = k * w * 0.26;
        q.scale.x = (dir > 0 ? 1 : -1) * 0.7;
        q.position.y = Math.abs(Math.sin(t * 5)) * 0.035;
      });
    }
    if (v === 1) {
      const [p] = c.folk(1, 'p'),
        q = c.man(p, 0, 2.7, 0.74);
      c.tick((t, dt, u) => {
        const s = w * 2.6;
        q.position.x = ((t * 0.7 + 3) % s) - s / 2;
        q.position.y = Math.abs(Math.sin(t * 5)) * 0.04;
        q.scale.x = 0.74;
      });
    }
    c.pot(0.78 * w, 3.0, 0.6);
  },
  trade(c) {
    const w = c.w,
      fall = c.has(
        /declin|fell|\bfall|collaps|crash|slump|crisis|\blost|drop|halt|ceas|\bended|end of|low point|shr[ia]nk|loss/,
      ),
      v = c.n % 3,
      land = c.inland,
      L = N(w > 5 ? 5 : 4, (i) => (fall ? 5.4 - i * 0.4 : 1.4 + i * 1.05));
    c.back(fall ? 'storm' : v === 1 ? 'dawn' : 'day');
    if (!land && v !== 2) {
      c.hills({ low: 0.8, to: 2 });
      c.sea({ to: 2 });
      c.town(2, -2.0, 0.42, { x0: w * 0.55, x1: w * 0.88 });
      c.ship({ x: -0.28 * w, z: -0.1, dur: fall ? 9 : 5, rough: fall ? 1.8 : 1 });
      c.put(P.quay(Math.round(w * 204), 46), { z: 1.05, s: 1, at: 1, hop: false });
      if (c.y >= 1860) {
        const k = c.put(P.crane(c.A[2]), { x: 0.3 * w, z: 1.02, s: 0.92, at: 1.2 }),
          l = c.part(k, P.load(), { x: -1.2, y: 2.62, z: 0.06, ax: 60, ay: 0 });
        c.tick((t, dt, u) => {
          const q = (Math.sin(t * 0.5) + 1) / 2;
          l.position.y = 2.62 - q * 0.3;
          l.position.x = -1.2 + Math.sin(t * 0.25) * 0.28;
          l.rotation.z = Math.sin(t * 1.6) * 0.06;
          l.scale.y = 0.8 + q * 0.28;
        });
      }
      c.pile(L, w > 5 ? 0.42 * w : 0.02 * w, w > 5 ? 0.84 : 0.62, 2.1, fall, w > 5 ? 0.86 : 0.7);
      if (c.y >= 1905 || !c.d.grows || c.d.grows === 'no')
        c.crowd(2, -0.62 * w, -0.26 * w, 2.3, { hold: ['scroll', 'none'] });
      else c.put(P.sacks(6), { x: -0.52 * w, z: 2.3, s: 0.78 });
      c.birds(3, 4.4);
    } else {
      c.hills();
      c.stand(0.8);
      c.town(3, -1.95, 0.48);
      if (c.y < 1890) {
        const k = c.b === 'dry' || c.b === 'step' ? 'camel' : 'mule';
        c.cart(k, -4, -0.3, 0.82, { drive: 0.6 });
        c.cart(k, 1.4, -0.25, 0.82, { drive: 0.6 });
      } else if (c.y < 1935) {
        rails(c, -0.55);
        c.cart('loco', 1, -0.6, 0.84, { drive: 1.4, at: -0.6 });
        c.cart('wagon', -2.3, -0.61, 0.84, { drive: 1.4, at: -0.6 });
        c.cart('wagon', -4.55, -0.62, 0.84, { drive: 1.4, at: -0.6 });
      } else c.cart(c.y > 1985 ? 'van' : 'lorry', -2, -0.4, 0.86, { drive: fall ? 0.6 : 1.2 });
      c.pile(L, w > 5 ? 0.08 * w : -0.16 * w, w > 5 ? 1.0 : 0.74, 1.4, fall, w > 5 ? 1 : 0.8);
      const b = c.put(P.scales(), { x: -0.46 * w, z: 1.3, s: 1 }),
        a = c.part(b, P.beam(), { x: 0, y: 1.9, z: 0.05, ax: 130, ay: 14 });
      c.tick((t) => {
        a.rotation.z = (fall ? 0.16 : -0.1) + Math.sin(t * 1.1) * 0.07;
      });
      if (c.y >= 1905) c.crowd(2, -0.8 * w, -0.16 * w, 2.4, { hold: ['scroll', 'none'] }, { s: 0.7 });
    }
    if (fall) {
      c.rain(90);
      c.wind = 3;
    }
  },
  org(c) {
    const w = c.w,
      v = c.n % 3,
      coop = c.has(/cooperat|farmers|growers|associat|smallholder|union|syndic/);
    c.back(v === 1 ? 'dawn' : 'day');
    c.hills({ k: 0.8 });
    c.stand(0.9);
    const old = c.y < 1850,
      sy = c.sky;
    if (v === 1) {
      c.house(-0.62 * w, -1.5, 0.74, { c: 1 });
      if (w > 5) c.house(0.64 * w, -1.5, 0.74);
      c.scroll(0, 0.1, P.edict({ t: String(c.yt).slice(0, 9) }), w > 5 ? 1.24 : 1.1);
      c.crowd(
        w > 5 ? 4 : 2,
        -0.7 * w,
        w > 5 ? 0.7 * w : 0.6 * w,
        1.4,
        { hold: ['none', 'none', 'book', 'cup'] },
        { face: { x: 0 } },
      );
    } else if (v === 2 || (coop && v)) {
      c.put(P.rows(Math.round(w * 204), 190, { seed: c.y, n: 2 }), { z: -1.8, s: 1, hop: false });
      c.house(-0.42 * w, -1.0, 0.84, { style: old ? c.style : 'veranda' });
      c.put(P.sacks(6), { x: 0.3 * w, z: -0.2, s: 0.98 });
      c.put(P.sacks(3), { x: 0.62 * w, z: 0.1, s: 0.94 });
      c.flagpole(0.02 * w, -0.5, 3.8);
      if (c.y >= 1900)
        c.crowd(
          w > 5 ? 6 : 3,
          -0.74 * w,
          0.74 * w,
          1.6,
          { hold: ['none', 'basket', 'plant', 'none', 'scroll', 'cup'] },
          { wave: 1, arm: 0.25, swing: 0.2 },
        );
    } else {
      c.put(P.hall(c.A[0]), { x: 0, z: -1.0, s: w > 5 ? 1.1 : 0.94 });
      c.flagpole(-0.52 * w, -0.4, 4.0);
      if (w > 5) c.flagpole(0.52 * w, -0.4, 4.0);
      if (c.y >= 1900 || !c.d.grows || c.d.grows === 'no')
        c.crowd(
          w > 5 ? 5 : 3,
          -0.52 * w,
          0.52 * w,
          1.5,
          { hold: ['none', 'scroll', 'none', 'plant', 'cup'] },
          { wave: 1, arm: 0.5, swing: 0.3 },
        );
      if (w > 5) c.scroll(0.78 * w, 1.0, P.edict({ t: '' }), 0.8);
    }
    c.birds(4, 5);
    if (v !== 1) c.put(P.sapling(), { x: -0.84 * w, z: 2.9, s: 0.9 });
  },
  science(c) {
    const w = c.w,
      v = c.n % 2,
      early = c.y < 1900;
    c.back(v ? 'dawn' : 'day');
    c.hills({ to: 2 });
    c.stand(0.6);
    c.put(P.greenhouse(c.A[1]), { x: v ? 0.42 * w : -0.4 * w, z: -1.3, s: w > 5 ? 1.06 : 0.8 });
    const X = v ? -1 : 1;
    const e = c.put(P.easel(), { x: X * 0.38 * w, z: -0.32, s: 1.12 }),
      pl = c.put(P.plate(c.d.iso, 'yes'), { x: X * 0.38 * w, y: 0.42, z: -0.26, s: 1.0, at: -0.2 }),
      ln = c.put(P.lens(), { x: X * 0.38 * w, y: 1.0, z: -0.02, s: 0.9, hang: 1, at: 0.4 });
    c.tick((t) => {
      ln.position.x = X * 0.38 * w + Math.sin(t * 0.7) * 0.55;
      ln.position.y = 1.15 + Math.sin(t * 1.13) * 0.55;
    });
    N(w > 5 ? 6 : 4, (i) => {
      const q = c.put(P.sapling(), { x: lerp(-0.8, 0.8, i / (w > 5 ? 5 : 3)) * w, z: 2.5 + (i % 2) * 0.4, s: 0.66 });
      c.tick((t, dt, u) => {
        const k = calm ? 1 : ease.out(clamp((u - 1 - i * 0.25) / 1.8));
        q.scale.setScalar(0.66 * (0.45 + 0.55 * k));
        q.userData.h.rotation.z = Math.sin(t * 1.3 + i) * 0.03;
      });
    });
    const t = c.put(P.table(c.A[0], 1600), { x: -X * 0.06 * w, z: 0.9, s: 1.02 });
    if (!early) c.part(t, P.microscope(), { x: 0.02, y: 0.78, z: 0.06, ax: 75, ay: 216, s: 0.52 });
    c.crowd(
      w > 5 ? 3 : 2,
      -0.46 * w,
      0.3 * w,
      1.35,
      { wear: early ? undefined : 'lab', hat: early ? undefined : 'none', hold: ['book', 'plant', 'none'] },
      { s: 0.74 },
    );
    c.birds(2);
  },
  works(c) {
    const w = c.w,
      v = c.y >= 1985 ? 2 - (c.n % 2) : c.n % 2,
      X = c.n % 4 > 1 ? -1 : 1;
    c.back(v === 0 ? 'dawn' : v === 1 ? 'day' : 'dusk');
    c.hills({ k: 0.8, to: 2 });
    c.floor = '#b7a282';
    if (w > 5) c.stand(0.6);
    const gear = (x, y, z, r, dir, q) => {
      const g = c.put(P.gear(r), { x, y, z, s: 1, hang: 1, at: z + 1 });
      g.userData.m.position.y = 0;
      c.tick((t) => {
        g.userData.m.rotation.z = (dir * t * 60) / r;
      });
      return g;
    };
    if (v === 0) {
      const f = c.put(P.works(c.A[1], c.y < 1950), { x: -0.24 * w * X, z: -1.0, s: w > 5 ? 1.08 : 0.84 }),
        dr = c.part(f, P.drum(), { x: -1.1, y: 0.82, z: 0.05, s: 1.1 });
      c.tick((t) => {
        dr.rotation.z = -t * 1.4;
      });
      c.smoke(f, 1.36, 3.3, 0.05, 6, 0.62, 2);
      gear(0.44 * w * X, 1.35, -0.62, 62, 1);
      gear((0.44 * w + 1.02) * X, 2.12, -0.6, 40, -1);
    } else if (v === 1) {
      const s = w > 5 ? 1.36 : 1.1,
        q = c.put(P.roaster(c.A[0]), { x: -0.3 * w * X, z: -0.3, s }),
        dr = c.part(q, P.drum(), { x: -0.11, y: 1.26, z: 0.05 });
      c.tick((t) => {
        dr.rotation.z = -t * 1.7;
        q.position.y = Math.abs(Math.sin(t * 11)) * 0.008;
      });
      c.steam(q.userData.h, 1, 2.4, 0.1, { h: 1.6, size: 0.8 });
      c.house(0.46 * w * X, -1.5, 0.92, { sign: c.word });
      if (w > 5) {
        gear(-0.82 * w * X, 1.5, -1.2, 70, 1);
        gear((-0.82 * w + 1.14) * X, 2.4, -1.16, 44, -1);
      }
    } else {
      c.house(-0.2 * w * X, -1.1, w > 5 ? 1.06 : 0.92, { sign: c.word, style: c.y >= 1990 ? 'glass' : c.style });
      const q = c.put(P.roaster(c.A[0]), { x: 0.52 * w * X, z: -0.1, s: w > 5 ? 1.04 : 0.8 }),
        dr = c.part(q, P.drum(), { x: -0.11, y: 1.26, z: 0.05 });
      c.tick((t) => {
        dr.rotation.z = -t * 1.7;
      });
      c.steam(q.userData.h, 1, 2.4, 0.1, { h: 1.4, size: 0.7 });
    }
    const bw = w * 1.72,
      b = c.put(P.belt(Math.round(bw * 100)), { z: 1.9, s: 1, at: 1.9, hop: false });
    N(w > 5 ? 8 : 5, (i) => {
      const q = c.put(c.y < 1960 && i % 2 ? P.tin(c.A[i % 3]) : P.tin(c.A[(i + 1) % 3], 1), {
          x: 0,
          y: 0.62,
          z: 1.95,
          s: 0.8,
          hang: 1,
          at: 2.4,
        }),
        n = w > 5 ? 8 : 5;
      c.tick((t) => {
        const k = (t * 0.055 + i / n) % 1,
          e = Math.min(1, k * 14, (1 - k) * 14);
        q.position.x = (k - 0.5) * bw * 0.96;
        q.scale.setScalar(Math.max(0.001, 0.8 * e));
        q.userData.h.rotation.z = Math.sin(t * 6 + i) * 0.02;
      });
    });
    c.crowd(
      w > 5 ? 3 : 2,
      0.02 * w,
      0.72 * w,
      0.9,
      c.y > 1900
        ? { wear: 'apron', hat: c.y < 1960 ? 'flat' : 'none', hold: ['none', 'basket', 'cup'] }
        : { hold: ['none', 'cup'] },
    );
    c.prop(MODELS.sack(), -0.8 * w, 3.0, 0.62);
  },
  award(c) {
    const w = c.w,
      v = c.n % 2;
    c.back(v ? 'dusk' : 'day');
    c.hills({ k: 0.8, to: 2 });
    const wild = c.has(/biosphere|forest|reserve|geographical|appellation|denominat|landscape|gene/);
    if (wild) {
      c.stand(1);
      [
        [-0.74, -0.9],
        [-0.52, -0.5],
        [0.52, -0.5],
        [0.76, -0.9],
      ].forEach(([x, z], i) => c.shoot(x * w, z, 1.04, i * 0.2, i + 3));
    } else if (w > 5) {
      c.house(-0.72 * w, -1.5, 0.74);
      c.house(0.72 * w, -1.5, 0.74, { c: 1 });
    }
    const B = P.bunting(Math.round(w * 190), [c.A[0], c.A[1], '#f3e3bf', c.A[2]]),
      bt = c.put(B, { y: 4.5, z: -0.9, s: 1, hang: 1, at: -1 });
    c.tick((t) => {
      bt.userData.h.rotation.x = Math.sin(t * 1.2) * 0.12;
    });
    const pd = c.put(P.podium(c.A[0]), { x: 0, z: 0.2, s: 1 }),
      l = c.put(P.laurel(), { x: 0, y: 1.24, z: -0.35, s: 1.1, hang: 1, at: 0.4 }),
      q = c.put(P.cupPrize(c.A[0]), { x: 0, y: 1.1, z: 0.26, s: 0.82, hang: 1, at: 1 });
    c.tick((t, dt, u) => {
      const k = calm ? 1 : ease.back(clamp((u - 1.4) / 0.9));
      q.scale.setScalar(Math.max(0.001, 0.82 * k));
      q.rotation.y = Math.sin(t * 0.9) * 0.5;
      l.userData.h.rotation.z = Math.sin(t * 0.8) * 0.04;
    });
    const L = c.folk(2, 'win', { hold: ['medal', 'medal'], c: c.A[0] });
    c.man(L[0], -1.4, 0.3, 0.7, { arm: 0.9, swing: 0.3, dance: 1 }).position.y = 0.7;
    const m2 = c.man(L[1], 1.4, 0.3, 0.7, { arm: 0.9, swing: 0.3 });
    c.crowd(
      w > 5 ? 6 : 3,
      -0.78 * w,
      0.78 * w,
      1.9,
      { hold: ['none', 'cup', 'flag', 'none', 'cup', 'flag'] },
      { wave: 1, arm: 0.8, swing: 0.45, sp: 1.6 },
    );
    [-0.46, 0.46].forEach((x, i) => {
      const r = c.put(P.rosette(c.A[i]), { x: x * w, y: 1.9, z: -0.5, s: 0.92, hang: 1, at: 1 });
      c.tick((t) => {
        r.userData.h.rotation.z = Math.sin(t * 1.4 + i) * 0.12;
      });
    });
    c.fall([c.A[0], c.A[1], c.A[2], '#f3e3bf'].map(P.bit), 34, { v: 0.13, s: 0.9 });
    // stand the winners on their steps
    c.tick(() => {
      m2.position.y = 0.52;
    });
  },
  book(c) {
    const w = c.w,
      early = c.y < 1930;
    c.back(c.n % 2 ? 'dusk' : 'night');
    c.hills({ k: 0.8 });
    c.town(w > 5 ? 4 : 3, -1.9, 0.46);
    c.floor = '#a98a63';
    const s = w > 5 ? 1.36 : 1.02,
      b = c.put(P.openBook(), { x: 0, z: 0.2, s }),
      q = c.put(P.quill(), { x: 0.4, y: 0.7, z: 0.5, s: 1.0, hang: 1, at: 1 });
    c.tick((t, dt, u) => {
      const k = (t * 0.35) % 1,
        row = Math.floor(t * 0.35) % 5;
      q.position.x = -1.9 * s * 0.8 + k * 1.5 * s;
      q.position.y = 1.35 * s - row * 0.17 * s;
      q.userData.h.rotation.z = -0.18 + Math.sin(t * 9) * 0.05;
    });
    N(w > 5 ? 7 : 4, (i) => {
      const p = c.put(P.note(i), { x: 0, y: 2, z: 0.1 + i * 0.06, s: 0.62, hang: 1, at: 1 }),
        a = (i / 7) * TAU;
      c.tick((t, dt, u) => {
        const k = (t * 0.09 + i / 7) % 1,
          e = Math.sin(k * Math.PI);
        p.position.set((i % 2 ? 1 : -1) * k * w * 0.82, 1.5 + e * 3.1, 0.1 + i * 0.06);
        p.rotation.z = Math.sin(t * 1.3 + i) * 0.5;
        p.scale.setScalar(Math.max(0.001, 0.62 * Math.min(1, e * 2.2)));
      });
    });
    [-0.7, 0.72].forEach((x, i) => {
      const n = c.put(P.candle(), { x: x * w, z: 1.0, s: 1.05 }),
        f = c.part(n, P.flameBit(), { x: 0, y: 0.92, z: 0.04, ax: 20, ay: 56, s: 0.8 }),
        g = c.part(
          n,
          [
            240,
            240,
            '<defs><radialGradient id="q"><stop stop-color="#ffcf7a" stop-opacity=".8"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient></defs><circle cx="120" cy="120" r="118" fill="url(#q)"/>',
          ],
          { x: 0, y: 1.15, z: 0.06, bare: 1, glow: 1 },
        );
      c.tick((t) => {
        f.scale.set(0.8 + Math.sin(t * 11 + i) * 0.06, 0.8 + Math.sin(t * 8.3 + i * 2) * 0.12, 1);
        f.rotation.z = Math.sin(t * 5 + i) * 0.08;
        g.userData.m.material.opacity = 0.62 + Math.sin(t * 9) * 0.08;
      });
    });
    c.put(P.inkpot(), { x: 0.42 * w, z: 1.3, s: 0.95 });
    const L = c.crowd(w > 5 ? 2 : 1, -0.52 * w, 0.56 * w, 0.9, { hold: ['book', 'cup'] }, { s: 0.8 });
    c.pot(-0.42 * w, 2.7, 0.52);
  },
  fest(c) {
    const w = c.w;
    c.back(c.n % 2 ? 'dusk' : 'day');
    c.hills({ k: 0.8, to: 2 });
    if (w > 5) c.stand(0.6);
    [4.7, 3.9].forEach((y, i) => {
      const b = c.put(P.bunting(Math.round(w * 194), i ? [c.A[1], '#f3e3bf', c.A[2]] : [c.A[0], '#f3e3bf', c.A[1]]), {
        y,
        z: -1.5 + i * 1.2,
        s: 1,
        hang: 1,
        at: -1 + i,
      });
      c.tick((t) => {
        b.userData.h.rotation.x = Math.sin(t * 1.3 + i) * 0.16;
      });
    });
    c.put(P.tent(c.A[0]), { x: -0.66 * w, z: -1.0, s: 1.3 });
    if (w > 5) c.put(P.tent(c.A[1]), { x: 0.72 * w, z: -1.1, s: 1.2 });
    const st = c.put(P.stall(c.A[0], '#f3e3bf'), { x: 0.16 * w, z: -0.3, s: w > 5 ? 1.02 : 0.84 });
    N(3, (i) => c.steam(st.userData.h, -1.2 + i * 1.2, 1.3, 0.1));
    const bl = N(w > 5 ? 3 : 2, (i) => {
      const b = c.put(P.balloon(c.A[i % 3]), {
        x: (i - 1) * w * 0.55,
        y: 3.6,
        z: -2.4 + i * 0.1,
        s: 0.9 - i * 0.12,
        hang: 1,
        at: 1 + i * 0.3,
      });
      c.tick((t) => {
        b.position.y = 3.7 + i * 0.35 + Math.sin(t * 0.6 + i * 2) * 0.3;
        b.position.x = (i - 1) * w * 0.55 + Math.sin(t * 0.23 + i) * 0.7;
      });
    });
    c.crowd(
      w > 5 ? 7 : 4,
      -0.8 * w,
      0.8 * w,
      1.6,
      { hold: ['flag', 'cup', 'none', 'horn', 'cup', 'flag', 'none'], c: c.A[1] },
      { wave: 1, arm: 0.7, swing: 0.4, sp: 1.5, dance: 1 },
    );
    c.fall([c.A[0], c.A[1], c.A[2], '#f3e3bf'].map(P.bit), 32, { v: 0.12, s: 0.9 });
    c.pot(0.8 * w, 3.1, 0.56);
  },
  war(c) {
    // sober: closed shutters, ration cards, a light left on
    const w = c.w;
    c.back('storm');
    c.hills({ k: 0.8, to: 2 });
    c.floor = '#8d8a7c';
    c.town(3, -1.9, 0.5);
    const q = c.put(P.house(c.style, '#6f6a62', '#7d776c', '', 3), { x: -0.26 * w, z: -0.9, s: w > 5 ? 1.02 : 0.86 });
    c.put(P.shutters('#7d756a'), { x: -0.26 * w, z: -0.55, s: 0.84 });
    if (c.y >= 1850) {
      const r = c.put(P.ration(), { x: 0.44 * w, y: 0.1, z: 0.4, s: w > 5 ? 1.12 : 0.9, hang: 1, at: 1 });
      c.tick((t) => {
        r.userData.h.rotation.z = Math.sin(t * 0.7) * 0.03;
      });
    } else c.put(P.gate(c.A[1]), { x: 0.48 * w, z: -0.3, s: 0.92 });
    c.put(P.lampPost(), { x: 0.1 * w, z: 0.2, s: 0.88 });
    c.put(P.sacks(1), { x: -0.68 * w, z: 1.4, s: 0.9 });
    const n = c.put(P.candle(), { x: 0.2 * w, z: 2.2, s: 0.9 }),
      f = c.part(n, P.flameBit(), { x: 0, y: 0.92, z: 0.04, ax: 20, ay: 56, s: 0.7 });
    c.tick((t) => {
      f.scale.y = 0.7 + Math.sin(t * 9) * 0.1;
    });
    c.rain(150);
    c.wind = 2.4;
  },
  free(c) {
    const w = c.w,
      sad = c.y < 1900 && c.has(/slave|slavery|revolt|rebell|uprising|forced/),
      loss = c.has(/collaps|abandon|fell|disrupt|civil war|nationali/);
    c.back('dawn');
    c.hills();
    c.stand(1);
    if (c.sun) {
      const y = c.sun.position.y;
      c.tick((t, dt, u) => {
        c.sun.position.y = y - 2.4 * (1 - ease.out(clamp((u - 0.8) / 4)));
      });
    }
    if (sad) {
      c.put(P.rows(Math.round(w * 204), 210, { seed: 4, n: 3, bare: 'dead' }), { z: -1.7, s: 1, hop: false });
      N(w > 5 ? 9 : 5, (i) => {
        const x = lerp(-0.8, 0.8, i / (w > 5 ? 8 : 4)) * w,
          n = c.put(P.candle(), { x, z: 1 + (i % 2) * 0.7, s: 0.82 }),
          f = c.part(n, P.flameBit(), { x: 0, y: 0.92, z: 0.04, ax: 20, ay: 56, s: 0.7 });
        c.tick((t, dt, u) => {
          f.scale.setScalar(Math.max(0.001, 0.7 * clamp((u - 1.4 - i * 0.3) * 1.5) * (1 + Math.sin(t * 8 + i) * 0.08)));
        });
      });
      c.birds(7, 4.6);
      return;
    }
    c.town(3, -1.8, 0.56);
    c.flagpole(0, -0.6, 4.6);
    c.crowd(
      w > 5 ? 7 : 4,
      -0.78 * w,
      0.78 * w,
      1.5,
      { hold: ['flag', 'none', 'cup', 'flag', 'none', 'plant', 'flag'], c: c.A[0] },
      { wave: 1, arm: 0.9, swing: 0.35, sp: 1.3 },
    );
    c.birds(8, 4.8);
    if (!loss) c.fall([c.A[0], c.A[1], '#f3e3bf'].map(P.bit), 18, { v: 0.1 });
    c.put(P.sapling(), { x: 0.84 * w, z: 2.9, s: 0.9 });
  },
  machine(c) {
    const w = c.w,
      id = c.has(/moka|bialetti|stovetop/)
        ? 'moka'
        : c.has(/filter|melitta|paper/)
          ? 'v60'
          : c.has(/instant|soluble|nescaf/)
            ? 'tin'
            : c.has(/syphon|siphon|vacuum|balance/)
              ? 'siphon'
              : c.has(/percolat/)
                ? 'percolator'
                : c.has(/press|plunger/)
                  ? 'press'
                  : c.has(/grind|mill/)
                    ? 'handmill'
                    : c.has(/ibrik|cezve|briki/)
                      ? 'cezve'
                      : c.has(/drip machine|brewer|wigomat/)
                        ? 'dripmachine'
                        : 'espresso';
    c.back('dusk');
    c.hills({ k: 0.7, to: 1 });
    c.floor = '#a98a63';
    if (w > 5) {
      c.house(-0.7 * w, -1.7, 0.78, { sign: c.word });
      c.house(0.7 * w, -1.7, 0.78, { c: 1 });
    }
    const bg = c.put(
      P.sheet(
        520,
        340,
        `<path d="M4 4H516V336H4Z" fill="#35566b"/><g stroke="#cfe3e6" stroke-width="1" opacity=".35"><path d="${N(12, (i) => `M${43 * (i + 1)} 6V334`).join('')}${N(7, (i) => `M6 ${42 * (i + 1)}H514`).join('')}"/></g><g fill="none" stroke="#e9f3f2" stroke-width="3.5"><circle cx="150" cy="170" r="92"/><circle cx="150" cy="170" r="60"/><circle cx="150" cy="170" r="12"/><path d="M150 60V280M40 170H260M320 90H470V250H320ZM345 250V285H445V250M350 120H440M395 90V55"/><path d="M320 300H470M320 294v12M470 294v12M480 90H496M480 250H496M488 90V250" stroke-width="2"/></g>`,
      ),
      { x: 0, y: 1.3, z: -1.0, s: w > 5 ? 1.08 : 0.84, hang: 1, at: -0.4 },
    );
    c.tick((t) => {
      bg.userData.h.rotation.z = Math.sin(t * 0.5) * 0.012;
    });
    const G2 = (x, y, r, d) => {
      const g = c.put(P.gear(r, r > 50 ? '#c9954a' : '#b98a5a'), { x, y, z: -0.55, s: 1, hang: 1, at: 0.4 });
      g.userData.m.position.y = 0;
      c.tick((t) => {
        g.userData.m.rotation.z = (d * t * 46) / r;
      });
    };
    const q = w > 5 ? 0.46 : 0.62;
    G2(-q * w, 2.3, 74, 1);
    G2(-q * w + 1.1, 3.3, 46, -1);
    G2(q * w, 2.5, 66, -1);
    G2(q * w - 1.02, 1.5, 44, 1);
    if (id === 'tin') {
      const t = c.put(P.tin(c.A[0]), { x: 0, z: 0.8, s: 2.5 });
      c.tick((k) => {
        t.rotation.y = Math.sin(k * 0.7) * 0.35;
      });
    } else {
      const early = id === 'espresso' && c.y < 1948,
        m = c.prop(
          early ? boiler() : MODELS[id](),
          0,
          1.0,
          early ? (w > 5 ? 0.92 : 0.76) : id === 'espresso' ? (w > 5 ? 0.98 : 0.78) : 1.15,
          -0.35,
        );
      c.tick((t) => {
        m.rotation.y = -0.35 + Math.sin(t * 0.4) * 0.35;
      });
      c.steam(m, early ? 0 : 0.3, early ? 4.3 : 2.6, 0, { h: 2, size: 1.1, n: 10 });
    }
    c.crowd(2, -0.56 * w, 0.56 * w, 1.6, { hold: ['scroll', 'cup'] }, { s: 0.76, face: { x: 0 } });
  },
  blight(c) {
    const w = c.w;
    c.tone = { uSat: 1, uSep: 0.12, uHat: 0.1 };
    c.back('storm');
    c.hills({ to: 2 });
    c.stand(0.7);
    const a = c.put(P.rows(Math.round(w * 204), 250, { seed: c.y, n: 3 }), { z: -1.74, s: 1, hop: false }),
      b = c.put(P.rows(Math.round(w * 204), 250, { seed: c.y, n: 3, bare: 'dead', soil: '#b48c60' }), {
        z: -1.7,
        s: 1,
        hop: false,
      });
    c.tick((t, dt, u) => {
      const k = ease.io(clamp((u - 2.4) / 3));
      a.position.y = -k * 0.02;
      b.userData.m.scale.y = Math.max(0.001, k);
      b.userData.m.position.y = 1.25 * k;
    });
    const br = c.put(P.branch(1), { x: -0.16 * w, y: 0.8, z: 0.7, s: w > 5 ? 1.36 : 1.02, hang: 1, at: 1 });
    c.tick((t) => {
      br.userData.h.rotation.z = Math.sin(t * 1.5) * 0.05 + Math.sin(t * 3.7) * 0.015;
    });
    const l = c.put(P.lens(), { x: 0.3 * w, y: 1.2, z: 1.1, s: 1.2, hang: 1, at: 1.4 });
    c.tick((t) => {
      l.position.x = -0.02 * w + Math.sin(t * 0.6) * w * 0.24;
      l.position.y = 1.35 + Math.sin(t * 0.9) * 0.4;
    });
    if (c.y >= 1955) c.crowd(2, 0.52 * w, 0.8 * w, 1.6, { sun: 1, hold: ['none', 'book'] });
    c.put(P.sacks(1), { x: -0.8 * w, z: 2.4, s: 0.9 });
    c.fall(
      N(4, (i) => P.leafBit(i)),
      30,
      { v: 0.13, s: 1, drift: -1.6 },
    );
    c.wind = 3;
  },
  storm(c) {
    const w = c.w,
      frost = c.has(/frost|geada|snow|freez/),
      quake = c.has(/earthquake/),
      dry = c.has(/drought|bush.?fire|\bfire/) && !c.has(/hurricane|cyclone|storm/),
      sea = !c.inland && !frost && !quake && !dry;
    c.back(frost ? 'frost' : dry ? 'dusk' : 'storm');
    c.hills();
    c.wind = frost ? 0.5 : quake ? 1 : 9;
    c.stand(1.3);
    if (sea) {
      c.sea({ from: 2, k: 2.6 });
      c.floor = '#6f8c8b';
    }
    c.put(
      P.rows(Math.round(w * 204), 220, {
        seed: 8,
        n: 3,
        bare: frost ? 'ice' : dry ? 'dead' : '',
        soil: frost ? '#cfcfc4' : undefined,
      }),
      { z: -1.7, s: 1, hop: false },
    );
    const h = c.house(-0.4 * w, -0.8, 0.82, { style: P.STYLE(c.d, Math.min(c.y, 1940)) }),
      T = N(w > 5 ? 4 : 3, (i) =>
        c.put(P.treeFor(frost ? c.b : c.b === 'temp' ? 'temp' : 'dry', i), {
          x: lerp(-0.02, 0.86, i / 3) * w,
          z: 0.2 + (i % 2) * 0.6,
          s: 0.92,
        }),
      );
    c.tick((t, dt, u) =>
      T.forEach((q, i) => {
        q.userData.h.rotation.z =
          frost || dry
            ? Math.sin(t + i) * 0.02
            : quake
              ? Math.sin(t * 21 + i) * 0.03 * (t % 6 < 2 ? 1 : 0)
              : -0.3 + Math.sin(t * 5 + i * 1.7) * 0.13;
      }),
    );
    if (quake) {
      const k = c.put(P.crack(), { x: 0, y: 0.1, z: 1.7, s: 1.5 });
      c.tick((t) => {
        const on = t % 6 < 2 && !calm ? 1 : 0;
        c.g.position.x = on * Math.sin(t * 37) * 0.035;
        h.userData.h.rotation.z = on * Math.sin(t * 23) * 0.03;
      });
    } else if (frost) c.fall([P.flake()], 40, { v: 0.09, s: 0.9, turn: 0 });
    else if (!dry) {
      c.rain(190);
      c.flash();
      c.fall(
        N(3, (i) => P.leafBit(i)),
        16,
        { v: 0.3, drift: -7, sway: 1.2 },
      );
    } else
      c.fall(
        N(3, (i) => P.leafBit(i)),
        14,
        { v: 0.1 },
      );
  },
  ban(c) {
    const w = c.w,
      open = c.has(/repeal|ended|lifted|withdrawn|reopen|final/),
      v = c.n % 2;
    c.back(open ? 'dawn' : 'night');
    c.hills({ k: 0.8, to: 2 });
    c.floor = '#a08d6e';
    if (w > 5) {
      c.house(-0.72 * w, -1.5, 0.78, { c: 1 });
      c.house(0.72 * w, -1.5, 0.78, { c: 1 });
    }
    c.house(-0.18 * w, -1.0, w > 5 ? 0.98 : 0.88, { sign: c.word });
    const g = c.put(P.shutters('#7a5a44'), { x: -0.18 * w, z: -0.62, s: 0.8 });
    if (open)
      c.tick((t, dt, u) => {
        const k = ease.io(clamp((u - 3) / 1.3));
        g.scale.x = Math.max(0.001, 0.8 * (1 - k));
        g.visible = k < 0.99;
      });
    const e = c.scroll(0.36 * w, 0.5, P.edict({ no: 1 }), w > 5 ? 1.12 : 0.94);
    if (open)
      c.tick((t, dt, u) => {
        if (u > 4.6) {
          const k = clamp((u - 4.6) / 1.4);
          e.userData.h.rotation.z = -k * 1.1;
          e.position.y = -k * 0.3;
        }
      });
    c.put(P.lampPost(), { x: 0.08 * w, z: 0.2, s: 0.84 });
    c.crowd(
      w > 5 ? 4 : 2,
      -0.7 * w,
      0.14 * w,
      1.6,
      { hold: open ? ['cup', 'cup', 'flag', 'cup'] : ['lamp', 'none', 'none', 'lamp'] },
      open ? { wave: 1, arm: 0.6, swing: 0.3 } : { sway: 0.012 },
    );
    if (!open) c.put(P.shard(), { x: 0.64 * w, z: 2.4, s: 0.92 });
    else c.birds(5);
  },
  visit(c) {
    const w = c.w;
    c.back('day');
    c.hills();
    c.stand(1);
    c.put(P.hall(c.A[0]), { x: -0.2 * w, z: -1.1, s: w > 5 ? 1.0 : 0.84 });
    c.flagpole(0.32 * w, -0.5, 3.8);
    aeroplane(c);
    c.sign(0.62 * w, 0.9, 'COFFEE', place(c), 0.95);
    c.crowd(
      w > 5 ? 5 : 3,
      -0.68 * w,
      0.46 * w,
      1.6,
      { sun: 1, hold: ['book', 'none', 'cup', 'none', 'book'] },
      { wave: 1, arm: 0.4 },
    );
    c.shoot(0.84 * w, -0.2, 1.05, 0.3, 3);
    c.birds(3);
    c.pot(-0.8 * w, 3.0, 0.56);
  },
  rail(c) {
    const w = c.w,
      train = !c.has(/\broad\b/) || c.has(/rail/);
    c.back('day');
    c.hills();
    c.stand(1);
    if (train) {
      c.put(P.viaduct(Math.round(w * 204)), { z: -0.7, s: 1, hop: false });
      const y = 1.24;
      for (const [k, x] of [
        ['loco', 1],
        ['wagon', -2.35],
        ['wagon', -4.75],
        ['wagon', -7.1],
      ]) {
        const q = c.cart(k, x, -0.72, 0.9, { drive: 1.5, at: -0.6 });
        c.tick(() => {
          q.position.y += y;
        });
      }
    } else {
      c.cart('mule', -5, -0.4, 0.92, { drive: 0.6 });
      c.cart('mule', -1.4, -0.4, 0.92, { drive: 0.6 });
      c.cart('mule', 2.2, -0.4, 0.92, { drive: 0.6 });
    }
    [
      [-0.74, 0.8],
      [-0.42, 1.4],
      [0.54, 1.0],
      [0.84, 1.5],
    ].forEach(([x, z], i) => c.shoot(x * w, z, 0.84, i * 0.3, i + 2));
    c.put(P.sacks(6), { x: 0.1 * w, z: 1.7, s: 0.9 });
    c.sign(-0.12 * w, 2.4, 'COFFEE', place(c), 0.82);
    c.birds(4);
  },
  today(c) {
    // the last page: the local cup, now
    const w = c.w;
    c.back('dawn');
    c.hills();
    c.stand(0.8);
    if (w > 5) {
      c.house(-0.68 * w, -1.5, 0.8, { sign: c.word });
      c.house(0.68 * w, -1.5, 0.8, { c: 1 });
    } else c.house(0, -1.3, 0.8, { sign: c.word });
    const t = c.put(P.stall(c.A[0], '#f3e3bf'), { x: 0, z: -0.2, s: w > 5 ? 1.14 : 0.9 });
    c.crowd(
      w > 5 ? 6 : 4,
      -0.74 * w,
      0.74 * w,
      1.3,
      { hold: ['cup', 'none', 'cup', 'cup', 'none', 'cup'] },
      { wave: 1, arm: 0.5, swing: 0.25 },
    );
    const p = c.pot(-0.5, 2.5, w > 5 ? 0.82 : 0.66);
    const u = c.prop(MODELS.demitasse(), 1.35, 2.8, 0.8);
    c.steam(u, 0, 0.7, 0, { h: 1.6, size: 0.7 });
    c.fall([c.A[0], c.A[1], '#f3e3bf'].map(P.bit), 16, { v: 0.1 });
    c.birds(4);
  },
};
export function boiler() {
  // the first espresso machines: an upright brass boiler with taps at its sides
  const taps = [-1, 1].map((s) => {
    const g = G(
      cyl(0.17, 0.17, 0.34, 'steel', 0, 0),
      tube(
        [
          [0, 0.16, 0],
          [0, 0.05, 0.5],
          [0, 0.0, 0.86],
        ],
        0.06,
        'plastic',
      ),
      cyl(0.05, 0.09, 0.16, 'steel', 0, -0.16),
    );
    g.position.set(s * 0.98, 1.45, 0.28);
    return g;
  });
  return G(
    cyl(1.35, 1.42, 0.16, 'dark'),
    cyl(1.12, 1.26, 0.22, 'brass', 0, 0.16),
    lathe(
      [
        [0, 0.36],
        [0.86, 0.36],
        [0.9, 0.5],
        [0.86, 0.62],
        [0.86, 2.9],
        [0.92, 3.0],
        [0.86, 3.12],
        [0.7, 3.42],
        [0.36, 3.72],
        [0.12, 3.84],
        [0, 3.86],
      ],
      'brass',
      { soft: false },
    ),
    ...[0.62, 1.1, 2.2, 2.9].map((y) => ring(0.88, 0.035, 'copper', y)),
    cyl(0.3, 0.3, 0.05, 'porcelain', 0, 0)
      .rotateX(Math.PI / 2)
      .translateY(0.86)
      .translateZ(-2.45),
    ball(0.15, 'copper', 0, 4.0),
    ...taps,
    ...[-1, 1].map((s) =>
      tube(
        [
          [s * 0.84, 2.35, 0.1],
          [s * 1.12, 2.3, 0.2],
          [s * 1.18, 1.95, 0.34],
          [s * 1.02, 1.8, 0.3],
        ],
        0.055,
        'copper',
      ),
    ),
    ...[-1, 1].map((s) => {
      const c = MODELS.demitasse();
      c.scale.setScalar(0.42);
      c.position.set(s * 0.98, 0.38, 0.55);
      return c;
    }),
  );
}
export function rails(c, z) {
  c.put(
    [
      c.w * 206,
      34,
      `<path d="M0 8H${c.w * 206}" stroke="${P.INK}" stroke-width="9"/><path d="M0 8H${c.w * 206}" stroke="#8a8580" stroke-width="5"/>${N(Math.round(c.w * 5), (i) => `<path d="M${20 + i * 41} 14v18" stroke="${P.INK}" stroke-width="13"/><path d="M${20 + i * 41} 14v18" stroke="${P.WOOD}" stroke-width="9"/>`).join('')}`,
    ],
    { y: -0.22, z: z + 0.12, s: 1, hop: false },
  );
}
export function aeroplane(c) {
  const p = plane(c.A[0], '#f3e3bf'),
    q = new THREE.Group();
  p.traverse((m) => {
    if (m.isMesh) m.castShadow = true;
  });
  q.add(p);
  q.scale.setScalar(0.001);
  q.rotation.y = Math.PI / 2;
  c.g.add(q);
  const w = c.w;
  c.tick((t, dt, u) => {
    const k = (t * 0.07) % 1;
    q.position.set((k * 2 - 1) * w * 1.02, 5.0 + Math.sin(k * 7) * 0.3, -0.6);
    q.rotation.set(0, Math.PI / 2, Math.sin(t * 1.3) * 0.12);
    q.scale.setScalar(Math.max(0.001, 0.62 * clamp((u - 1) * 1.5) * Math.min(1, k * 12, (1 - k) * 12)));
    if (p.userData.prop) p.userData.prop.rotation.z = t * 22;
  });
}
export function build(c) {
  // before the machine age a roastery was a shop
  const k = c.k === 'works' && c.y < 1820 ? 'cafe' : SCENES[c.k] ? c.k : 'book',
    s = new Stage({ ...c, k });
  if (plays(k, s.p, s)) play(s, s.p);
  else {
    SCENES[k](s);
    s.more?.();
  }
  for (const m of s.hot) {
    const u = m.userData.q?.userData;
    if (u && !u.tag) u.tag = u.house ? 'place' : u.who ? 'people' : undefined;
  }
  s.front();
  if (k !== 'today') s.token();
  return s;
}
