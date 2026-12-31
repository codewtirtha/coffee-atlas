// The world as an engraved map on parchment. It lies flat on the desk, and rolls up into an antique
// globe when asked.
import { THREE, app, tween, ease, clamp, lerp, smooth, pointer, calm, studio, loadGray, hash } from '../engine/core.js';
import { store, seals } from '../engine/store.js';
import { plane } from '../art/models.js';
import { biome } from '../art/scenery.js';
import { skins, compass } from '../engine/skin.js';

const D2R = Math.PI / 180,
  R = 2,
  FS = 1.62,
  GX = Math.SQRT1_2 * FS,
  GY = 1.70711 * FS; // Gall's stereographic projection
export const RITUAL = {
  jebena: ['Jebena', '#5b3a30', 'Clay pot, three rounds'],
  cezve: ['Cezve', '#b8622e', 'Foam raised in a small pot'],
  dallah: ['Dallah', '#c9992f', 'Light roast, cardamom, tiny cups'],
  phin: ['Phin', '#7c8a86', 'Slow metal drip'],
  moka: ['Moka pot', '#8d97a0', 'Steam pressure on the stove'],
  espresso: ['Espresso', '#97302c', 'A short pressured shot'],
  sock: ['Cloth filter', '#ae8653', 'Dripped through a cotton sock'],
  pull: ['Pulled', '#c9812f', 'Poured from a height'],
  kaapi: ['Filter kaapi', '#577f92', 'Metal filter and tumbler'],
  pour: ['Pour-over', '#5b8a72', 'Water poured by hand'],
  press: ['Press', '#68739c', 'Steeped, then plunged'],
  pot: ['Boiled pot', '#5c7a45', 'Grounds boiled in the pot'],
  siphon: ['Siphon', '#9c6c85', 'Vacuum and flame'],
  touba: ['Café Touba', '#6f5180', 'Roasted with Selim pepper'],
  shake: ['Whipped or instant', '#c98a80', 'Beaten or stirred in the cup'],
  glass: ['In the glass', '#8a6a3a', 'Grounds left to sink'],
  flip: ['Flip pot', '#7c9a5c', 'Neapolitan flip pot'],
};
export const MODES = {
  grow: 'Where coffee grows',
  make: 'How much it grows',
  brew: 'How people brew',
  mine: 'My journey',
};
const v3 = (la, lo, r = 1) =>
  new THREE.Vector3(
    Math.cos(la * D2R) * Math.cos(lo * D2R) * r,
    Math.sin(la * D2R) * r,
    -Math.cos(la * D2R) * Math.sin(lo * D2R) * r,
  );
export const km = (a, b) => 6371 * Math.acos(clamp(v3(a.lat, a.lon).dot(v3(b.lat, b.lon)), -1, 1));
const fx = (lo) => lo * D2R * GX,
  fy = (la) => Math.tan((la * D2R) / 2) * GY,
  unx = (x) => x / GX / D2R,
  uny = (y) => (2 * Math.atan(y / GY)) / D2R;
const EDGE = { x: Math.PI * GX, top: fy(84), bot: fy(-60) };
export { fx, fy, unx, uny, EDGE };

const VERT = `uniform sampler2D tId,tSdf,tHgt,tFx;uniform mat4 uBall;uniform vec2 uC;uniform float uM,uRel;varying vec2 vUv,vQ;varying vec3 vP,vN,vW;
void main(){vUv=uv;float lo=(uv.x-.5)*6.2831853,la=(uv.y-.5)*3.14159265;vP=vec3(cos(la)*cos(lo),sin(la),-cos(la)*sin(lo));vQ=vec2(lo*${GX.toFixed(5)},tan(la*.5)*${GY.toFixed(5)});
 vec2 sd=texture2D(tSdf,uv).rg*255.;float c=(sd.r-128.)/2.2;float land=smoothstep(-.6,2.2,c);float h=texture2D(tHgt,uv).r;float id=floor(texture2D(tId,uv).r*255.+.5);float up=texture2D(tFx,vec2((id+.5)/256.,.5)).r*smoothstep(.4,7.,sd.g/14.);
 vec3 g=vP*${R.toFixed(1)}*(1.+land*(.004+.036*h*h+up*.022));vec3 fl=vec3(vQ-uC,land*(.004+h*h*.17*uRel+up*.030*uRel));vec3 w=mix(fl,(uBall*vec4(g,1.)).xyz,uM);
 vN=normalize(mat3(uBall)*vP);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const NOISE = `float h31(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec3(3.1,1.7,2.3);a*=.5;}return s;}`;
const RHUMB = `float rhumb(vec2 q,vec2 o){vec2 d=q-o;float r=length(d),k=.39269908,a=atan(d.y,d.x),e=abs(fract(a/k)-.5);e=(.5-e)*k*r;float w=fwidth(q.x)*1.1;return (1.-smoothstep(w*.4,w*1.3,e))*smoothstep(.42,.62,r);}`;
const FRAG = `uniform sampler2D tId,tSdf,tHgt,tFx,tCol,tPap;uniform float uM,uBelt,uZoom;uniform vec2 uRose;varying vec2 vUv,vQ;varying vec3 vP,vN,vW;${NOISE}${RHUMB}
const vec3 INK=vec3(.235,.145,.085);
void main(){vec3 s=texture2D(tSdf,vUv).rgb*255.;float c=(s.r-128.)/2.2,b=s.g/14.;vec2 fw=fwidth(vUv)*vec2(4096.,2048.);float w=max(.04,(fw.x+fw.y)*.5);float land=smoothstep(-w*.6,w*.6,c);float lake=smoothstep(110.,150.,s.b)*step(.5,land);land*=1.-lake;
 vec3 pap=texture2D(tPap,vQ*.137+.31).rgb;float k=max(1.,w*1.35);
 // the sea: bare paper, a wash along the shore and waterlines that follow it
 vec3 sea=pap*vec3(1.01,.995,.965);float off=max(0.,-c);sea=mix(sea,sea*vec3(.885,.86,.79),exp(-off/(5.5*k))*.66);
 float wl=0.;wl+=(1.-smoothstep(w*.35,w*1.25,abs(off-3.6*k)))*.40;wl+=(1.-smoothstep(w*.35,w*1.2,abs(off-7.6*k)))*.27;wl+=(1.-smoothstep(w*.35,w*1.2,abs(off-12.6*k)))*.17;wl+=(1.-smoothstep(w*.35,w*1.2,abs(off-19.*k)))*.10;
 sea=mix(sea,INK,wl*(.55+.45*vn(vP*60.))*(1.-lake)*mix(.62,.34,smoothstep(1.2,3.,w)));sea=mix(sea,vec3(.72,.76,.70)*pap*1.08,lake*.7);
 sea=mix(sea,INK,rhumb(vQ,uRose)*.13*(1.-uM));
 // the land: a country's own wash of colour over real relief lit from the north-west
 float e=1./2048.;float h=texture2D(tHgt,vUv).r;float gx=texture2D(tHgt,vUv-vec2(e,0.)).r-texture2D(tHgt,vUv+vec2(e,0.)).r,gy=texture2D(tHgt,vUv-vec2(0.,e*2.)).r-texture2D(tHgt,vUv+vec2(0.,e*2.)).r;
 vec3 n=normalize(vec3(gx*4.6,gy*4.6,1.));float sh=dot(n,normalize(vec3(-.55,.60,.80)))/.70;
 float id=floor(texture2D(tId,vUv).r*255.+.5);vec4 fxs=texture2D(tFx,vec2((id+.5)/256.,.5));vec3 col=texture2D(tCol,vec2((id+.5)/256.,.5)).rgb;
 float g1=fbm(vP*17.),g2=fbm(vP*70.+4.);col=mix(col,col*vec3(1.10,1.00,.80)+.03,smoothstep(.36,.70,g1)*.55);col*=.90+.22*g2;
 vec3 lit=mix(col,pap,.40)*(.42+.58*pap.r/.90);lit=mix(lit,vec3(.66,.52,.35),smoothstep(.34,.70,h)*.50);lit=mix(lit,vec3(.93,.88,.78),smoothstep(.72,.92,h)*.75);
 lit*=mix(.66,1.09,clamp(sh*.92,0.,1.10));lit=mix(lit,vec3(.42,.27,.15),smoothstep(.86,.50,sh)*.30);
 lit*=.80+.20*smoothstep(.0,5.*k,c);
 lit=mix(lit,INK,(1.-smoothstep(.25+w*.18,.45+w*.95,b))*.58);
 lit=mix(lit,lit*vec3(1.13,.97,.70)+vec3(.05,.02,.0),fxs.g*.75);float rim=1.-smoothstep(1.4*w,2.8*w,min(b*1.,c));lit=mix(lit,vec3(.55,.20,.08),rim*fxs.g*.9);
 vec3 o=mix(sea,lit,land);
 // coast, lines of longitude and latitude, and the two tropics
 float coast=1.-smoothstep(w*.30,w*1.05,abs(c));o=mix(o,INK,coast*.80*(1.-lake*.5));
 float la=asin(clamp(vP.y,-1.,1.))*57.29578,lo=(vUv.x-.5)*360.;vec2 gd=vec2(lo,la)/15.,gw=fwidth(gd);gd=abs(fract(gd-.5)-.5);float gr=max(1.-smoothstep(gw.x*.3,gw.x*1.1,gd.x),1.-smoothstep(gw.y*.3,gw.y*1.1,gd.y));o=mix(o,INK,gr*mix(.15,.07,land));
 float belt=(1.-smoothstep(.0,max(fwidth(la),.02)*1.3,abs(abs(la)-23.44)-.04))*step(.45,fract(lo/3.));o=mix(o,vec3(.58,.24,.09),belt*uBelt*.62);
 if(uM>0.){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);float nv=clamp(dot(N,V),0.,1.),d=clamp(dot(N,normalize(vec3(-.55,.75,.62)))*.5+.5,0.,1.);vec3 r=reflect(-V,N);float gl=pow(max(0.,dot(r,normalize(vec3(-.55,.75,.62)))),40.)*.13+smoothstep(.0,.10,.24-abs(r.x+.42))*smoothstep(.0,.10,.16-abs(r.y-.62))*step(0.,r.z)*.07;vec3 q=o*(.30+.74*d)+gl*vec3(1.,.93,.78);q=mix(q,q*vec3(.42,.27,.16),pow(1.-nv,2.4)*.85);o=mix(o,q,uM);}
 gl_FragColor=vec4(o,1.);}`;

export const svgTexture = (svg, w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  const i = new Image();
  i.onload = () => {
    c.getContext('2d').drawImage(i, 0, 0, w, h);
    t.needsUpdate = true;
  };
  i.src =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `));
  return t;
};
const INK = '#3a2415';
const bush = `<svg viewBox="0 0 64 64"><ellipse cx="37" cy="54" rx="21" ry="5" fill="#3a2415" opacity=".28"/><path d="M29 40h6v15h-6z" fill="#6b4a2c" stroke="#3a2415" stroke-width="2"/><path d="M32 7c8-2 13 4 13 9 8 1 11 9 7 15 2 8-6 13-13 11-5 4-13 3-16-1-8 2-14-5-11-12-4-7 1-14 7-14 1-6 7-9 13-8z" fill="#7d9a4e" stroke="#3a2415" stroke-width="2.6"/><path d="M17 28q5 5 11 2M30 20q6 5 12 0M29 37q8 4 15-2" stroke="#4b6430" stroke-width="2.2" fill="none" stroke-linecap="round"/><g fill="#b03a22"><circle cx="24" cy="22" r="2.7"/><circle cx="39" cy="28" r="2.7"/><circle cx="28" cy="34" r="2.7"/></g></svg>`;
const ship = `<svg viewBox="0 0 200 180"><g fill="#efe0bd" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M22 118q80 22 158-8-6 38-34 42H60q-30-4-38-34z" fill="#c79f68"/><path d="M34 131q70 15 134-5M44 142q60 9 112-3" fill="none" stroke-width="1.6"/><path d="M72 122V22M124 120V34M170 108l22-20" fill="none"/><path d="M50 40q24 10 46 0-8 22 2 40-26 10-52 2 10-20 4-42z"/><path d="M54 90q20 8 42 0-4 14 2 24-22 6-46 0 6-12 2-24zM104 50q22 9 42 0-7 20 3 38-26 9-50 1 10-18 5-39z"/><path d="M72 22q12-8 22 0-10 6-22 2zM124 34q12-8 20 0-9 5-20 2z" fill="#a8432a"/><path d="M6 158q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0M22 170q12-8 24 0t24 0 24 0 24 0 24 0 24 0" fill="none" stroke-width="2.4"/></g></svg>`;
const whale = `<svg viewBox="0 0 220 130"><g fill="#e6d5ae" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M20 84q26-46 84-40 46 4 62 28 8-26-10-40 22-2 28 14 12-14 30-8-8 18-26 22 2 38-34 48-70 18-134-24z"/><path d="M22 86q40 22 96 12M52 92q24 14 60 10M78 101q22 8 48 2" fill="none" stroke-width="1.7"/><circle cx="54" cy="70" r="3.4" fill="${INK}"/><path d="M96 44q-2-16-16-22M96 44q2-18 18-22M92 98q6 18 26 18-2-14-12-20" /><path d="M4 114q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0" fill="none" stroke-width="2.4"/></g></svg>`;

export class Globe {
  constructor(world) {
    this.world = world;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
    Object.assign(this, {
      lat: 14,
      lon: 12,
      vlat: 0,
      vlon: 0,
      dist: 9,
      gd: 9,
      mode: 'grow',
      off: 0,
      offY: 0,
      o: 0,
      oy: 0,
      spin: 0,
      enabled: true,
      busy: false,
      m: 0,
      wm: 0,
    });
    this.ball = new THREE.Group();
    this.pivot = new THREE.Group();
    this.pivot.add(this.ball);
    this.flat = new THREE.Group();
    this.scene.add(this.pivot, this.flat);
    this.scene.environment = studio('#efe0bd');
    this.scene.environmentIntensity = 0.8;
    const sun = new THREE.DirectionalLight('#fff1da', 2.4);
    sun.position.set(-5, 7, 9);
    this.scene.add(sun, new THREE.HemisphereLight('#ffffff', '#b99a6c', 1));
    this.onHover = this.onPick = () => {};
  }
  async load() {
    const T = (u) =>
        new Promise((ok, no) =>
          new THREE.TextureLoader().load(u, ok, null, () => no(new Error('Could not load ' + u))),
        ),
      raw = (t) => {
        t.colorSpace = THREE.NoColorSpace;
        t.anisotropy = 8;
        return t;
      };
    const [ids, sdf, hgt] = await Promise.all([
      loadGray('data/globe/country-ids.png'),
      T('data/globe/coast-distance.png'),
      T('data/globe/height.png'),
    ]);
    this.ids = ids;
    const flip = new Uint8Array(ids.d.length);
    for (let y = 0; y < ids.h; y++) flip.set(ids.d.subarray(y * ids.w, (y + 1) * ids.w), (ids.h - 1 - y) * ids.w);
    const id = new THREE.DataTexture(flip, ids.w, ids.h, THREE.RedFormat);
    id.needsUpdate = true;
    for (const t of [sdf, hgt]) {
      raw(t);
      t.wrapS = THREE.RepeatWrapping;
    }
    const pap = raw(new THREE.CanvasTexture(skins.paper));
    pap.wrapS = pap.wrapT = THREE.MirroredRepeatWrapping;
    this.fx = new Uint8Array(1024);
    this.tFx = new THREE.DataTexture(this.fx, 256, 1);
    this.col = new Uint8Array(1024).fill(255);
    this.tCol = new THREE.DataTexture(this.col, 256, 1);
    this.tFx.needsUpdate = this.tCol.needsUpdate = true;
    this.want = new Float32Array(768);
    this.cur = new Float32Array(768);
    this.lift = new Float32Array(256);
    this.glow = new Float32Array(256);
    const rose = [fx(-126), fy(-33)],
      U = (this.u = {
        tId: { value: id },
        tSdf: { value: sdf },
        tHgt: { value: hgt },
        tFx: { value: this.tFx },
        tCol: { value: this.tCol },
        tPap: { value: pap },
        uBall: { value: this.ball.matrixWorld },
        uC: { value: new THREE.Vector2() },
        uM: { value: 0 },
        uRel: { value: 1 },
        uBelt: { value: 1 },
        uZoom: { value: 1 },
        uRose: { value: new THREE.Vector2(...rose) },
      });
    const g = new THREE.PlaneGeometry(1, 1, 600, 300);
    this.mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, side: 2 }),
    );
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
    // the same paper runs on past the edge of the map
    this.back = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 40),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: U,
        vertexShader:
          'uniform vec2 uC;varying vec2 vQ;void main(){vQ=position.xy+uC;gl_Position=projectionMatrix*viewMatrix*vec4(position.xy,-.02,1.);}',
        fragmentShader: `uniform sampler2D tPap;uniform float uM;uniform vec2 uRose;varying vec2 vQ;${RHUMB}void main(){vec3 p=texture2D(tPap,vQ*.137+.31).rgb*vec3(1.01,.995,.965);p=mix(p,vec3(.235,.145,.085),rhumb(vQ,uRose)*.13);gl_FragColor=vec4(p,1.-uM);}`,
      }),
    );
    this.back.frustumCulled = false;
    this.back.renderOrder = -1;
    this.scene.add(this.back);
    this.props(rose);
    this.recolor(true);
  }
  // something lying on the map at a latitude and longitude, north up: on both the flat sheet and
  // the globe
  lay(group, tex, L, size, o = {}) {
    const q = new THREE.PlaneGeometry(1, o.ratio || 1),
      mt = () =>
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          opacity: o.op ?? 1,
          color: o.color || '#fff',
          polygonOffset: true,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -40,
          alphaTest: 0.02,
        }),
      a = new THREE.InstancedMesh(q, mt(), L.length),
      b = o.only ? null : new THREE.InstancedMesh(q, mt(), L.length),
      m = new THREE.Matrix4(),
      X = new THREE.Vector3(),
      Y = new THREE.Vector3(),
      Z = new THREE.Vector3();
    a.renderOrder = 2;
    a.frustumCulled = false;
    this.flat.add(a);
    if (b) {
      b.renderOrder = 2;
      b.frustumCulled = false;
      this.ball.add(b);
    }
    const set = (k) => {
      L.forEach(([la, lo, s = 1], i) => {
        const z = size * s * k;
        m.makeScale(z, z, z).setPosition(fx(lo), fy(la) + (o.foot || 0) * z, 0.012);
        a.setMatrixAt(i, m);
        if (b) {
          Z.copy(v3(la, lo));
          X.set(0, 1, 0).cross(Z).normalize();
          Y.crossVectors(Z, X);
          m.makeBasis(X, Y, Z)
            .scale(new THREE.Vector3(z, z, z))
            .setPosition(
              Z.clone()
                .multiplyScalar(R * 1.012)
                .addScaledVector(Y, (o.foot || 0) * z),
            );
          b.setMatrixAt(i, m);
        }
      });
      a.instanceMatrix.needsUpdate = true;
      if (b) b.instanceMatrix.needsUpdate = true;
    };
    set(1);
    return {
      set,
      get count() {
        return a.count;
      },
      set count(n) {
        a.count = n;
        if (b) b.count = n;
      },
      get visible() {
        return a.visible;
      },
      set visible(v) {
        a.visible = v;
        if (b) b.visible = v;
      },
    };
  }
  props(rose) {
    const c = this.world.c,
      order = this.world.order,
      pts = [];
    for (const i of order) for (const [lo, la] of c[i].pts || []) pts.push([la, lo, 0.75 + (hash(i + la) % 100) / 220]);
    this.shrubs = this.lay(null, svgTexture(bush, 128, 128), pts, 0.052, { foot: 0.3 });
    this.tiny = order.filter((i) => c[i].km < 95);
    this.dots = this.lay(
      null,
      svgTexture(
        `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="none" stroke="${INK}" stroke-width="5"/></svg>`,
        128,
        128,
      ),
      this.tiny.map((i) => [c[i].lat, c[i].lon]),
      0.04,
      { op: 0.7 },
    );
    this.lay(null, svgTexture(compass, 1024, 1034), [[-33, -126]], 1.02, { only: 1 });
    this.lay(
      null,
      svgTexture(ship, 400, 360),
      [
        [27, -41],
        [-16, 84, 0.86],
      ],
      0.3,
      { only: 1, op: 0.78, ratio: 0.9 },
    );
    this.lay(
      null,
      svgTexture(whale, 440, 260),
      [
        [-40, -22],
        [36, 178, 0.8],
      ],
      0.3,
      { only: 1, op: 0.7, ratio: 0.59 },
    );
    // the traveller's plane, its shadow, and the dashed line it leaves behind
    this.traveller = plane('#7a3a1c', '#f0e0bb');
    this.scene.add(this.traveller);
    this.shadow = plane();
    this.shadow.traverse((o) => {
      if (o.isMesh)
        o.material = new THREE.MeshBasicMaterial({
          color: '#2a170b',
          transparent: true,
          opacity: 0.1,
          depthWrite: false,
        });
    });
    this.scene.add(this.shadow);
    this.dash = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        color: '#7a2f14',
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -6,
        polygonOffsetUnits: -60,
      }),
      90,
    );
    this.dash.count = 0;
    this.dash.frustumCulled = false;
    this.dash.renderOrder = 3;
    this.scene.add(this.dash);
    this.trail = null;
    this.arcList = [];
    this.arcs = new THREE.Group();
    this.farcs = new THREE.Group();
    this.ball.add(this.arcs);
    this.flat.add(this.farcs);
    this.setAt(store.at);
  }
  placeCups() {}
  color(iso) {
    const w = this.world.c[iso],
      j = ((hash(iso) % 9) - 4) / 100,
      tone = (h) => '#' + new THREE.Color(h).offsetHSL(j * 0.16, 0, j * 0.5).getHexString(THREE.SRGBColorSpace);
    // the more is recorded, the deeper the green
    if (this.year && this.tally) {
      const n = this.tally[iso] || 0;
      return n
        ? '#' +
            new THREE.Color('#c3c48c')
              .lerp(new THREE.Color('#5a7a38'), clamp(Math.log2(n) / 3.5))
              .getHexString(THREE.SRGBColorSpace)
        : '#e2d0a4';
    }
    if (this.year) {
      const y = w.intro?.sort;
      return y && y <= this.year ? '#7f9a55' : iso === 'ET' || iso === 'YE' ? '#5c7a3e' : '#e0cda0';
    }
    if (this.mode === 'grow')
      return tone(
        {
          yes: '#8fa55f',
          small: '#adb374',
          trial: '#c6b878',
          no:
            {
              dry: '#dfc48e',
              sav: '#d2bd84',
              med: '#d3c08a',
              step: '#d6c493',
              nor: '#cbc8a4',
              trop: '#c4bf86',
              temp: '#c8c28e',
            }[biome(iso, w.lat)] || '#d8c490',
        }[w.g],
      );
    if (this.mode === 'make') {
      if (!w.tn) return w.g === 'no' ? '#e6d6b0' : '#d9c593';
      const k = clamp(Math.log10(w.tn / 200) / 4.2);
      return (
        '#' +
        new THREE.Color('#e3c98c')
          .lerp(new THREE.Color('#c07a34'), smooth(0, 0.5, k))
          .lerp(new THREE.Color('#5a2a14'), smooth(0.45, 1, k))
          .getHexString(THREE.SRGBColorSpace)
      );
    }
    if (this.mode === 'brew')
      return (
        '#' + new THREE.Color(RITUAL[w.rit][1]).lerp(new THREE.Color('#e3cf9f'), 0.3).getHexString(THREE.SRGBColorSpace)
      );
    return ['#e0cea2', '#d9b878', '#c99a58', '#b0743a', '#8f4f24', '#6a3316'][seals(iso).length];
  }
  recolor(now) {
    this.world.order.forEach((iso, i) => {
      const h = parseInt(this.color(iso).slice(1), 16);
      this.want.set([h >> 16, (h >> 8) & 255, h & 255], (i + 1) * 3);
    });
    for (const j of [
      0,
      ...Array.from({ length: 255 - this.world.order.length }, (_, k) => this.world.order.length + 1 + k),
    ])
      this.want.set([226, 208, 164], j * 3);
    if (now) this.cur.set(this.want);
    this.dirty = 2;
  }
  setMode(m) {
    this.mode = m;
    this.recolor();
    this.shrubs.visible = false;
  }
  route(iso) {
    const a = this.world.c[store.at],
      b = this.world.c[iso];
    if (!iso || iso === store.at) {
      this.trail = null;
      return;
    }
    const f = this.path(a, b);
    this.trail = { f, len: f.len, k: 0 };
    const T = this.trail;
    tween(
      0.7,
      (k) => {
        T.k = k;
      },
      ease.out,
    );
  }
  setGlobe(on, now) {
    this.wm = on ? 1 : 0;
    if (now) this.m = this.wm;
    this.trail = null;
    this.dash.count = 0;
    if (this.arcList.length) this.redoArcs();
  }

  // ---- where things are
  fit() {
    return (EDGE.top - EDGE.bot) / 0.536 / (1 - (this.head || 70) / innerHeight);
  }
  get depth() {
    return (this.dist / 9) * this.fit() * 1.02;
  }
  spot(la, lo, alt = 0, out = new THREE.Vector3()) {
    // latitude, longitude, height -> a point in the scene
    out.set(fx(lo) - this.u.uC.value.x, fy(la) - this.u.uC.value.y, alt * 1.7);
    if (this.m > 0) {
      const g = v3(la, lo, R * (1.004 + alt));
      this.ball.localToWorld(g);
      out.lerp(g, ease.io(this.m));
    }
    return out;
  }
  up(la, lo) {
    const n = v3(la, lo).transformDirection(this.ball.matrixWorld);
    return new THREE.Vector3(0, 0, 1).lerp(n, this.m).normalize();
  }
  screenAt(la, lo, alt = 0.004) {
    const p = this.spot(la, lo, alt),
      f = this.m < 0.5 || this.up(la, lo).dot(p.clone().sub(this.camera.position)) < 0;
    p.project(this.camera);
    return { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight, front: f };
  }
  screen(iso) {
    const w = this.world.c[iso];
    return this.screenAt(w.lat, w.lon);
  }
  geo(x, y) {
    // a point on the screen -> [latitude, longitude]
    const r = new THREE.Raycaster();
    r.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), this.camera);
    if (this.m < 0.5) {
      const t = -r.ray.origin.z / r.ray.direction.z;
      if (!(t > 0)) return null;
      const X = r.ray.origin.x + r.ray.direction.x * t + this.u.uC.value.x,
        Y = r.ray.origin.y + r.ray.direction.y * t + this.u.uC.value.y;
      return [uny(Y), unx(X)];
    }
    const p = r.ray.intersectSphere(new THREE.Sphere(new THREE.Vector3(), R * 1.008), new THREE.Vector3());
    if (!p) return null;
    this.ball.worldToLocal(p).normalize();
    return [Math.asin(p.y) / D2R, Math.atan2(-p.z, p.x) / D2R];
  }
  at(x, y) {
    const q = this.geo(x, y);
    if (!q || Math.abs(q[1]) > 180) return null;
    const [la, lo] = q,
      near = (2.2 * this.dist) / 9;
    let best = null,
      bd = near;
    for (const i of this.tiny) {
      const w = this.world.c[i],
        d = Math.hypot(w.lat - la, (w.lon - lo) * Math.cos(la * D2R));
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    if (best && bd < near * 0.55) return best;
    const { w, h, d } = this.ids,
      k =
        d[clamp(Math.floor(((90 - la) / 180) * h), 0, h - 1) * w + clamp(Math.floor(((lo + 180) / 360) * w), 0, w - 1)];
    return (k && k <= this.world.order.length ? this.world.order[k - 1] : null) || best;
  }

  // ---- input
  drag(dx, dy) {
    if (!this.enabled) return;
    if (this.m > 0.5) {
      const k = ((0.062 * this.dist) / 9.6) * 3;
      this.vlon = -dx * k;
      this.vlat = dy * k;
      this.lon += this.vlon;
      this.lat = clamp(this.lat + this.vlat, -80, 80);
    } else {
      const k = (0.536 * this.depth) / innerHeight;
      this.vlon = -dx * k;
      this.vlat = dy * k;
      this.pan(this.vlon, this.vlat);
    }
    this.touch = app.t;
  }
  pan(dx, dy) {
    this.lon = unx(fx(this.lon) + dx);
    this.lat = uny(fy(this.lat) + dy);
    this.hold();
  }
  hold() {
    // keep the sheet on the desk
    if (this.wm) return;
    const hh = 0.268 * this.depth,
      hw = hh * this.camera.aspect,
      X = Math.max(0, EDGE.x + 0.16 - hw),
      y = fy(this.lat),
      lo = EDGE.bot - 0.22 + hh,
      hi = EDGE.top + 0.3 - hh;
    this.lon = unx(clamp(fx(this.lon), -X, X));
    this.lat = uny(lo > hi ? (EDGE.top + EDGE.bot) / 2 : clamp(y, lo, hi));
  }
  zoom(f) {
    if (this.enabled) {
      this.gd = clamp(this.gd * f, this.wm ? 4.2 : 1.5, this.wm ? 12.5 : this.far || 9);
      this.touch = app.t;
    }
  }
  hover(e) {
    if (this.busy) return;
    const i = this.enabled ? this.at(e.clientX, e.clientY) : null;
    if (i !== this.hot) {
      this.hot = i;
      this.onHover(i);
    }
  }
  out() {
    this.hot = null;
    this.onHover(null);
  }
  click(e) {
    if (this.busy || !this.enabled) return;
    this.onPick(this.at(e.clientX, e.clientY));
  }
  near(w) {
    return this.wm ? clamp(4.6 + (w.km || 1000) / 420, 5.4, 9) : clamp(2.4 + (w.km || 1000) / 420, 3, 6.6);
  }
  look(iso, d = 1.3, dist) {
    const w = typeof iso === 'string' ? this.world.c[iso] : iso;
    return this.lookAt(w.lat, w.lon, d, dist ?? this.near(w));
  }
  lookAt(la, lo, d = 1.3, dist) {
    this.vlat = this.vlon = 0;
    const a = fy(this.lat),
      a0 = this.lat,
      b = this.lon,
      z = this.gd;
    if (this.wm) lo += Math.round((b - lo) / 360) * 360;
    this.touch = app.t;
    return tween(d, (k) => {
      this.lat = this.wm ? lerp(a0, clamp(la, -78, 78), k) : uny(lerp(a, fy(la), k));
      this.lon = lerp(b, lo, k);
      if (dist) this.gd = this.dist = lerp(z, dist, k);
    });
  }

  // ---- the plane
  path(a, b) {
    // k -> [latitude, longitude]: a great circle on the globe, a gentle curve on the sheet
    if (this.wm) {
      const A = v3(a.lat, a.lon),
        ang = A.angleTo(v3(b.lat, b.lon)),
        ax = A.clone().cross(v3(b.lat, b.lon));
      if (ax.lengthSq() < 1e-8) ax.set(0, 1, 0);
      ax.normalize();
      return Object.assign(
        (k) => {
          const p = A.clone().applyAxisAngle(ax, ang * k);
          return [Math.asin(clamp(p.y, -1, 1)) / D2R, Math.atan2(-p.z, p.x) / D2R];
        },
        { len: ang },
      );
    }
    const x0 = fx(a.lon),
      y0 = fy(a.lat),
      x1 = fx(b.lon),
      y1 = fy(b.lat),
      L = Math.hypot(x1 - x0, y1 - y0),
      up = Math.min(0.42, L * 0.16);
    return Object.assign((k) => [uny(lerp(y0, y1, k) + Math.sin(k * Math.PI) * up), unx(lerp(x0, x1, k))], {
      len: L * 0.8,
    });
  }
  setAt(iso) {
    const w = this.world.c[iso];
    this.here = [w.lat, w.lon];
  }
  put(o, la, lo, alt, la2, lo2, bank, pitch, s) {
    const p = this.spot(la, lo, alt),
      z = this.spot(la2, lo2, alt).sub(p).normalize(),
      n = this.up(la, lo),
      x = n.clone().cross(z).normalize();
    z.crossVectors(x, n);
    o.position.copy(p);
    o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, z));
    o.scale.setScalar(s);
    o.userData.body.rotation.set(-pitch, 0, -bank);
  }
  fly(la, lo, alt, la2, lo2, bank = 0, pitch = 0) {
    const s = 0.027 * clamp(this.dist / 7, 0.42, 1.15) * (this.m > 0.5 ? 1.7 : 1.5);
    this.put(this.traveller, la, lo, alt, la2, lo2, bank, pitch, s);
    this.put(this.shadow, la - alt * 6, lo + alt * 5, 0.003, la2 - alt * 6, lo2 + alt * 5, 0, 0, s);
    this.shadow.scale.y = s * 0.02;
    this.shadow.visible = this.traveller.visible;
  }
  idle(dt) {
    this.ia = (this.ia || 0) + (calm ? 0 : dt * 0.5);
    const [la, lo] = this.here,
      r = 5.2 * clamp(this.dist / 8, 0.16, 1.1),
      q = (a) => [clamp(la + Math.sin(a) * r, -84, 84), lo + (Math.cos(a) * r) / Math.cos(la * D2R)],
      a = q(this.ia),
      b = q(this.ia + 0.05);
    this.fly(...a, 0.05 * clamp(this.dist / 6, 0.4, 1), ...b, -0.4);
  }
  drawTrail() {
    const T = this.trail;
    if (!T) {
      this.dash.count = 0;
      return;
    }
    const n = clamp(Math.round(T.len * 26), 8, 90),
      m = new THREE.Matrix4(),
      w = 0.0085 * clamp(this.dist / 6, 0.4, 1.1);
    let c = 0;
    for (let i = 0; i < n; i++) {
      const a = i / n,
        b = (i + 0.56) / n;
      if (b > T.k) break;
      const p = this.spot(...T.f(a), 0.003),
        q = this.spot(...T.f(b), 0.003),
        z = this.up(...T.f(a)),
        y = q.clone().sub(p),
        l = y.length();
      y.normalize();
      const x = y.clone().cross(z);
      m.makeBasis(x.multiplyScalar(w), y.multiplyScalar(l), z).setPosition(p.add(q).multiplyScalar(0.5));
      this.dash.setMatrixAt(c++, m);
    }
    this.dash.count = c;
    this.dash.instanceMatrix.needsUpdate = true;
  }
  async flyTo(iso) {
    const w = this.world.c[iso],
      from = this.world.c[store.at],
      f = this.path(from, w),
      d = clamp(1.4 + f.len * 1.05, 1.6, 3.6);
    this.busy = true;
    const mid = this.wm ? 7.4 : clamp(3.4 + f.len * 1.7, 3.6, 8.6),
      end = this.wm ? 5.6 : clamp(this.near(w), 3, 4.6),
      la0 = this.lat,
      lo0 = this.lon,
      z0 = this.dist,
      wrap = (lo) => (this.wm ? lo + Math.round((this.lon - lo) / 360) * 360 : lo);
    if (f.len > 0.02)
      await tween(0.6, (k) => {
        this.lat = lerp(la0, from.lat, k);
        this.lon = lerp(lo0, wrap(from.lon), k);
        this.dist = this.gd = lerp(z0, mid, k);
      });
    this.trail = { f, len: f.len, k: 0 };
    await tween(
      d,
      (k) => {
        const p = f(k),
          q = f(Math.min(1.02, k + 0.01));
        this.fly(
          ...p,
          0.05 + Math.sin(k * Math.PI) * Math.min(0.22, 0.04 + f.len * 0.1),
          ...q,
          Math.sin(k * Math.PI * 2) * 0.3,
          Math.cos(k * Math.PI) * 0.25,
        );
        this.trail.k = k;
        this.lat = p[0];
        this.lon = wrap(p[1]);
        this.dist = this.gd = k < 0.5 ? mid : lerp(mid, end, (k - 0.5) * 2);
      },
      ease.io,
    );
    this.here = [w.lat, w.lon];
    this.busy = false;
    return km(from, w);
  }
  dive(iso, d = 1) {
    const z = this.dist,
      e = this.wm ? 2.75 : 1.15;
    this.busy = true;
    return tween(
      d,
      (k) => {
        this.dist = this.gd = lerp(z, e, k);
      },
      ease.in,
    ).then(() => {
      this.busy = false;
    });
  }

  // ---- lines that show how coffee spread
  arc(a, b, color = '#8f3a1d', now) {
    this.arcList.push([a, b, color]);
    const f = this.path(a, b),
      P = [],
      g = !!this.wm;
    for (let i = 0; i <= 48; i++) {
      const k = i / 48,
        [la, lo] = f(k),
        h = Math.sin(k * Math.PI) * Math.min(0.32, f.len * 0.2);
      P.push(g ? v3(la, lo, R * (1.012 + h)) : new THREE.Vector3(fx(lo), fy(la), 0.015 + h * 0.7));
    }
    const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 64, g ? 0.01 : 0.0075, 6),
      m = new THREE.Mesh(
        t,
        new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: color, emissiveIntensity: 0.35 }),
      ),
      n = t.index.count;
    (g ? this.arcs : this.farcs).add(m);
    if (now) return m;
    t.setDrawRange(0, 0);
    tween(1.1, (k) => t.setDrawRange(0, Math.floor((n * k) / 3) * 3), ease.out);
    return m;
  }
  wipe() {
    for (const G of [this.arcs, this.farcs])
      for (const m of [...G.children]) {
        m.geometry.dispose();
        m.material.dispose();
        G.remove(m);
      }
  }
  redoArcs() {
    const L = this.arcList;
    this.arcList = [];
    this.wipe();
    for (const [a, b, c] of L) this.arc(a, b, c, 1);
  }
  clearArcs() {
    this.arcList = [];
    this.wipe();
  }

  update(dt, t) {
    const k = Math.exp(-dt * 4.5),
      E = 1 - Math.exp(-dt * 4);
    if (this.m !== this.wm) {
      const s = dt / 1.25;
      if (this.trail && !this.busy) this.trail = null;
      this.m = this.wm > this.m ? Math.min(1, this.m + s) : Math.max(0, this.m - s);
    }
    if (!pointer.down) {
      if (this.m > 0.5) {
        this.lon += this.vlon;
        this.lat = clamp(this.lat + this.vlat, -80, 80);
      } else if (Math.abs(this.vlon) + Math.abs(this.vlat) > 1e-5) this.pan(this.vlon, this.vlat);
    }
    this.vlon *= k;
    this.vlat *= k;
    if (this.spin && !calm && !pointer.down && this.wm) this.lon -= this.spin * dt;
    this.dist = lerp(this.dist, this.gd, 1 - Math.exp(-dt * 7));
    if (!this.busy) this.hold();
    this.o = lerp(this.o, this.off, E);
    this.oy = lerp(this.oy, this.offY, E);
    const m = ease.io(this.m),
      D = this.depth,
      tilt = smooth(6.5, 2.2, this.dist) * 0.55,
      gz = this.dist * (innerWidth < innerHeight ? 1.42 : 1);
    this.camera.position.set(0, -Math.sin(tilt) * D, Math.cos(tilt) * D).lerp(new THREE.Vector3(0, 0, gz), m);
    this.camera.lookAt(0, 0, 0);
    this.camera.setViewOffset(
      innerWidth,
      innerHeight,
      this.o * innerWidth,
      this.oy * innerHeight,
      innerWidth,
      innerHeight,
    );
    this.camera.updateMatrixWorld();
    this.pivot.rotation.x = this.lat * D2R;
    this.ball.rotation.y = -(90 + this.lon) * D2R;
    this.pivot.updateMatrixWorld(true);
    this.u.uC.value.set(fx(this.lon), fy(this.lat));
    this.u.uM.value = m;
    this.u.uRel.value = smooth(7, 2, this.dist) * 0.9 + 0.35;
    this.flat.position.set(-this.u.uC.value.x, -this.u.uC.value.y, 0);
    this.flat.visible = m < 0.02;
    this.pivot.visible = m > 0.98;
    this.back.visible = m < 0.99;
    const sz = clamp(this.dist / 8, 0.34, 1.05);
    if (Math.abs((this._k ?? 0) - sz) > 0.02) {
      this._k = sz;
      this.shrubs.set(sz);
      this.dots.set(sz);
    }
    if (this.mode === 'grow') this.shrubs.visible = this.dist < 6.4;
    this.world.order.forEach((iso, i) => {
      const j = i + 1,
        a = iso === this.sel ? 1 : iso === this.hot ? 0.55 : Math.min(1, this.pulse?.[iso] || 0);
      this.lift[j] = lerp(this.lift[j], a, 1 - Math.exp(-dt * 9));
      this.glow[j] = lerp(this.glow[j], a ? 1 : 0, 1 - Math.exp(-dt * 10));
      this.fx[j * 4] = this.lift[j] * 255;
      this.fx[j * 4 + 1] = this.glow[j] * 255;
    });
    this.tFx.needsUpdate = true;
    if (this.dirty) {
      let far = 0;
      for (let i = 0; i < 768; i++) {
        this.cur[i] = lerp(this.cur[i], this.want[i], 1 - Math.exp(-dt * 6));
        far = Math.max(far, Math.abs(this.cur[i] - this.want[i]));
      }
      for (let i = 0; i < 256; i++) for (let c = 0; c < 3; c++) this.col[i * 4 + c] = this.cur[i * 3 + c];
      this.tCol.needsUpdate = true;
      if (far < 0.6) this.dirty = 0;
    }
    if (!this.busy) this.idle(dt);
    this.drawTrail();
    this.traveller.userData.prop.rotation.z += dt * 26;
    this.dash.visible = this.traveller.visible;
    this.extra?.(dt, t);
  }
}
