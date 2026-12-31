// The look of the whole game: wood, parchment, leather and brass, painted by the graphics card when
// the page starts.
import * as THREE from 'three';
import { bloss } from '../art/coffee-heaps.js';

const NOISE = `float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float line(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*vec2(1.7,2.1)+7.3;a*=.5;}return s;}
vec3 grain(vec2 p,vec3 d,vec3 m,vec3 l){float w=line(vec2(p.x*.55,p.y*3.2));float r=.5+.5*sin((p.y*7.+w*9.+n(p*vec2(.3,1.1))*4.)*6.283*.55);float fine=line(vec2(p.x*3.5,p.y*62.));float pore=smoothstep(.62,.80,line(vec2(p.x*9.,p.y*120.)));vec3 c=mix(d,m,r*.55+w*.45);c=mix(c,l,smoothstep(.45,.85,fine)*.34);return c*(1.-pore*.30);}`;
const ART = {
  // dark walnut, for panels and bars
  wood: [
    1400,
    700,
    `vec2 p=uv*vec2(4.,2.);vec3 c=grain(p,vec3(.135,.082,.052),vec3(.225,.142,.090),vec3(.315,.205,.132));c*=.90+.20*f(p*.8);o=vec4(c,1.);`,
  ],
  // warmer boards with seams, for the desk and the room
  desk: [
    1600,
    1000,
    `vec2 p=uv*vec2(8.,5.);float b=floor(p.y*1.1);vec2 q=vec2(p.x+h(vec2(b,3.))*9.,p.y+b*3.7);vec3 c=grain(q,vec3(.25,.145,.082),vec3(.40,.25,.145),vec3(.52,.345,.21));c*=.82+.34*h(vec2(b,7.));float s=fract(p.y*1.1);float seam=smoothstep(.0,.018,s)*smoothstep(.0,.018,1.-s);float end=abs(fract((p.x+h(vec2(b,5.))*5.)/5.2)-.5)*5.2;seam*=smoothstep(.0,.02,end);c*=mix(.28,1.,seam);o=vec4(c,1.);`,
  ],
  // old paper with fibres, foxing and tea stains
  paper: [
    1400,
    1000,
    `vec2 p=uv*vec2(7.,5.);float a=f(p*.55+2.),b=f(p*1.7+9.),k=f(p*7.);vec3 c=mix(vec3(.955,.905,.795),vec3(.885,.805,.645),smoothstep(.30,.78,a)*.72);c=mix(c,vec3(.80,.69,.50),smoothstep(.60,.86,b)*.34);c*=.965+.07*k;float fib=smoothstep(.70,.76,line(vec2(p.x*22.+f(p*2.)*6.,p.y*5.)));c*=1.-fib*.045;float fox=smoothstep(.60,.72,f(p*3.1+4.))*smoothstep(.50,.66,f(p*.9+11.))*.55;c=mix(c,vec3(.74,.58,.38),fox*.30);o=vec4(c,1.);`,
  ],
  // the same paper, darker and burnt towards the edges, for single sheets
  sheet: [
    1000,
    1300,
    `vec2 p=uv*vec2(5.,6.5);float a=f(p*.55+5.),b=f(p*1.7+3.),k=f(p*7.);vec3 c=mix(vec3(.965,.925,.830),vec3(.905,.835,.690),smoothstep(.30,.78,a)*.70);c=mix(c,vec3(.83,.73,.55),smoothstep(.62,.88,b)*.28);c*=.97+.06*k;vec2 e=min(uv,1.-uv);float d=min(e.x*1.,e.y*1.3)+(f(p*1.6)-.5)*.05;c=mix(c,vec3(.72,.56,.36),(1.-smoothstep(.0,.075,d))*.42);o=vec4(c,1.);`,
  ],
  leather: [
    900,
    700,
    `vec2 p=uv*vec2(9.,7.);float a=f(p*1.1),b=n(p*9.)*.5+n(p*19.+4.)*.5,k=n(p*41.);vec3 c=mix(vec3(.24,.125,.062),vec3(.43,.245,.125),a*.75+.2);c*=.80+.30*b;c*=.93+.12*k;vec2 e=min(uv,1.-uv);c*=.62+.38*smoothstep(.0,.13,min(e.x,e.y));o=vec4(c,1.);`,
  ],
};
export const skins = {}; // canvases, for the 3D scenes
export function paintSkins() {
  const cv = document.createElement('canvas'),
    r = new THREE.WebGLRenderer({ canvas: cv, preserveDrawingBuffer: true, antialias: false }),
    s = new THREE.Scene(),
    cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  s.add(q);
  r.setPixelRatio(1);
  const jobs = Object.entries(ART).map(([k, [w, h, code]]) => {
    q.material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: 'out vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `in vec2 uv0;out vec4 o;${NOISE}void main(){vec2 uv=uv0;${code}}`,
    });
    r.setSize(w, h, false);
    r.render(s, cam);
    const c = (skins[k] = document.createElement('canvas'));
    c.width = w;
    c.height = h;
    c.getContext('2d').drawImage(cv, 0, 0);
    q.material.dispose();
    return new Promise((done) =>
      c.toBlob(
        (b) => {
          document.documentElement.style.setProperty('--t-' + k, `url(${URL.createObjectURL(b)})`);
          done();
        },
        'image/jpeg',
        0.9,
      ),
    );
  });
  r.dispose();
  r.forceContextLoss();
  return Promise.all(jobs);
}
const tex = {};
export const skinTexture = (k, rx = 1, ry = 1) =>
  (tex[k + rx + ry] ??= (() => {
    const t = new THREE.CanvasTexture(skins[k]);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    return t;
  })());

// ---- drawn props, in brown ink and watercolour
const ink = '#3a2415';
export const compass = (() => {
  // a 16-point rose
  const P = (a, r) => `${(100 + Math.sin(a) * r).toFixed(1)} ${(100 - Math.cos(a) * r).toFixed(1)}`,
    T = Math.PI * 2;
  let s = '';
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * T;
    s += `<path d="M${P(a, i % 2 ? 78 : 75)}L${P(a, 82)}" stroke="${ink}" stroke-width="${i % 6 ? 0.8 : 1.6}"/>`;
  }
  const pt = (a, r, w, l, d) =>
    `<path d="M100 100L${P(a - w, r * 0.3)}L${P(a, r)}Z" fill="${l}" stroke="${ink}" stroke-width="1"/><path d="M100 100L${P(a + w, r * 0.3)}L${P(a, r)}Z" fill="${d}" stroke="${ink}" stroke-width="1"/>`;
  for (let i = 0; i < 8; i++) s += pt(((i + 0.5) / 8) * T, 52, 0.34, '#d8bd8a', '#a67c48');
  for (let i = 0; i < 4; i++) s += pt(((i + 0.5) / 4) * T, 68, 0.42, '#e6cf9f', '#8a6236');
  for (let i = 0; i < 4; i++) s += pt((i / 4) * T, 92, 0.46, '#f0dcae', '#6d4826');
  const L = [
    ['N', 100, 9],
    ['E', 193, 105],
    ['S', 100, 201],
    ['W', 7, 105],
  ]
    .map(
      ([t, x, y]) =>
        `<text x="${x}" y="${y}" text-anchor="middle" font-family="Vollkorn,Georgia,serif" font-weight="600" font-size="17" fill="${ink}">${t}</text>`,
    )
    .join('');
  return `<svg viewBox="-6 -8 212 214" aria-hidden="true"><circle cx="100" cy="100" r="84" fill="#e9d6ab" fill-opacity=".55" stroke="${ink}" stroke-width="2.4"/><circle cx="100" cy="100" r="74" fill="none" stroke="${ink}" stroke-width="1"/><circle cx="100" cy="100" r="58" fill="none" stroke="#9a7444" stroke-width="5" stroke-opacity=".55"/>${s}<circle cx="100" cy="100" r="10" fill="#c79a58" stroke="${ink}" stroke-width="1.5"/><circle cx="100" cy="100" r="4" fill="#6d4826"/>${L}</svg>`;
})();
// a coffee twig in blossom as an engraving: used small, in corners and on cards
export function twig(o = {}) {
  const leaf = (x, y, a, l, g = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0C${l * 0.14} ${-l * 0.24} ${l * 0.62} ${-l * 0.3} ${l} 0C${l * 0.62} ${l * 0.3} ${l * 0.14} ${l * 0.24} 0 0Z" fill="${o.tint ? (g ? '#7d8f4e' : '#5f7d45') : '#efe0bd'}" stroke="${ink}" stroke-width="1.6"/><path d="M0 0Q${l * 0.5} ${-l * 0.03} ${l} 0${[0.2, 0.34, 0.48, 0.62, 0.76].map((k) => `M${l * k} 0q${l * 0.07} ${-l * 0.1} ${l * 0.13} ${-l * 0.14 * (1.2 - k)}M${l * k} 0q${l * 0.07} ${l * 0.1} ${l * 0.13} ${l * 0.14 * (1.2 - k)}`).join('')}" fill="none" stroke="${ink}" stroke-width=".9"/></g>`;
  return `<svg class="twig" viewBox="0 0 150 170" aria-hidden="true"><path d="M22 164C44 132 62 96 96 24" fill="none" stroke="${ink}" stroke-width="3"/>${leaf(94, 30, -70, 34, 1)}${leaf(88, 40, -8, 52, 1)}${leaf(84, 50, 200, 56)}${leaf(70, 80, 14, 66)}${leaf(68, 86, 190, 60, 1)}${leaf(48, 122, 22, 62)}${leaf(46, 126, 196, 42)}${bloss(
    [
      [80, 60],
      [93, 65],
      [84, 74],
      [60, 99],
      [74, 103],
      [63, 113],
      [50, 107],
    ],
    11,
    2,
  )}</svg>`;
}
export const lens = `<svg viewBox="0 0 90 96" aria-hidden="true"><defs><radialGradient id="gl1" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#dbe9e6" stop-opacity=".75"/><stop offset="1" stop-color="#a9c2bf" stop-opacity=".7"/></radialGradient><linearGradient id="gl2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d8a2"/><stop offset=".5" stop-color="#b98d4f"/><stop offset="1" stop-color="#7a5528"/></linearGradient></defs><g stroke="${ink}" stroke-width="2"><path d="M55 58l5-5 24 27a6 6 0 01-9 9z" fill="#8a4a24"/><path d="M52 56l6-6 7 8-6 6z" fill="url(#gl2)"/><circle cx="35" cy="34" r="29" fill="url(#gl2)"/><circle cx="35" cy="34" r="23" fill="url(#gl1)"/></g><path d="M20 30q3-12 15-14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/><path d="M66 66l12 14" stroke="#c98a56" stroke-width="2.4" stroke-linecap="round"/></svg>`;
export const cupSketch = `<svg viewBox="0 0 120 130" aria-hidden="true"><g fill="none" stroke="#8a6a48" stroke-width="2.4" stroke-linecap="round" opacity=".75"><path class="wisp" d="M44 48c-10-12 10-18 0-32"/><path class="wisp" d="M60 44c-10-14 12-20 2-38"/><path class="wisp" d="M76 48c-8-12 10-16 2-30"/></g><ellipse cx="58" cy="112" rx="48" ry="12" fill="#e4d2ac" stroke="${ink}" stroke-width="2"/><ellipse cx="58" cy="109" rx="30" ry="7" fill="#cdb685" stroke="${ink}" stroke-width="1.2"/><path d="M22 60c0 26 12 48 36 48s36-22 36-48z" fill="#f2e6cb" stroke="${ink}" stroke-width="2.2"/><path d="M93 68c18-6 22 18 -4 22" fill="none" stroke="${ink}" stroke-width="7"/><path d="M93 68c18-6 22 18 -4 22" fill="none" stroke="#f2e6cb" stroke-width="3.4"/><ellipse cx="58" cy="60" rx="36" ry="10" fill="#e9d9b6" stroke="${ink}" stroke-width="2.2"/><ellipse cx="58" cy="61.5" rx="31" ry="7.5" fill="#4a2513"/><path d="M34 61q10-5 24-5" stroke="#a8713c" stroke-width="2" fill="none"/><path d="M30 74c2 12 7 22 14 27" stroke="#fff" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/><g stroke="#b79c6b" stroke-width="1.2"><path d="M80 78l8-6M78 86l9-7M74 94l9-7"/></g></svg>`;
export const bookSketch = () => `<div class="sketchbook" aria-hidden="true"><i></i><b>${twig()}</b><span></span></div>`;
