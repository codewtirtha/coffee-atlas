// The passport stamp: a country's landmark and animal pressed in one ink, with its name and the day
// it was earned.
import { esc, hash, clamp, REGION } from '../engine/core.js';
import * as S from './emblems.js';

// a coloured drawing turned into one ink: the darker the paper, the more ink. Made once, then kept
// as a small picture
const MADE = {};
export const inked = (iso, k, ink) =>
  (MADE[iso + k] ||= (async () => {
    const a = S.art(iso, k);
    if (!a) return null;
    const b = k === 'land' ? [0, S.box(iso, k)[1], 480, 300 - S.box(iso, k)[1]] : S.box(iso, k),
      z = k === 'land' ? 0.8 : 0.55,
      w = Math.round(b[2] * z),
      h = Math.round(b[3] * z),
      im = new Image();
    im.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${b.join(' ')}">${a[2]}</svg>`,
      );
    await im.decode();
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0);
    const D = x.getImageData(0, 0, w, h),
      d = D.data,
      n = parseInt(ink.slice(1), 16);
    for (let i = 0; i < d.length; i += 4) {
      const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
      d[i + 3] *= clamp((0.9 - l) * 1.75);
      d[i] = n >> 16;
      d[i + 1] = (n >> 8) & 255;
      d[i + 2] = n & 255;
    }
    x.putImageData(D, 0, 0);
    return { url: URL.createObjectURL(await new Promise((r) => c.toBlob(r))), w: b[2], h: b[3], top: b[1] };
  })().catch(() => null));

export async function stamp(iso, c, when, shape) {
  // c: the country in the world list. shape: its outline, for a country without a drawing
  await S.load();
  const h = hash(iso),
    ink = REGION[c.r].ink,
    k = h % 5,
    id = 's' + iso,
    n = c.n.toUpperCase(),
    fs = clamp(250 / n.length, 9.5, 20),
    t = new Date(when || Date.now()),
    day = t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase(),
    full = t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    [L, A] = await Promise.all([inked(iso, 'land', ink), inked(iso, 'ani', ink)]),
    p = L ? '' : await shape(iso).catch(() => '');
  const poly = (m, r, a0 = 0) =>
      Array.from({ length: m }, (_, i) => {
        const a = a0 + (i / m) * 6.2832;
        return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`;
      }).join(' '),
    fr = (r) =>
      k === 0
        ? `<circle cx="100" cy="100" r="${r}"/>`
        : k === 1
          ? `<polygon points="${poly(8, r * 1.05, 0.3927)}"/>`
          : k === 2
            ? `<ellipse cx="100" cy="100" rx="${r + 5}" ry="${r * 0.965}"/>`
            : k === 3
              ? `<rect x="${100 - r}" y="${100 - r * 0.96}" width="${r * 2}" height="${r * 1.92}" rx="14"/>`
              : `<polygon points="${poly(6, r * 1.1)}"/>`;
  // the landmark stands on the name, as large as the frame lets it
  const top = [24, 24, 25, 25, 28][k],
    room = 114 - top,
    z = L ? Math.min(150 / 480, room / L.h) : 1,
    lw = L ? L.w * z : 0,
    lh = L ? L.h * z : 0,
    az = A ? Math.min(50 / A.w, 32 / A.h) : 1,
    tx = A ? 126 : 100;
  return `<svg class="stamp" viewBox="0 0 200 200" role="img" aria-label="${esc(c.n)} stamp, ${full}"><defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="${h % 99}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3.2 2.6"/><feComposite in="SourceGraphic" operator="in"/></filter><clipPath id="${id}c">${fr(80)}</clipPath></defs><g filter="url(#${id})" fill="none" stroke="${ink}" stroke-width="4">${fr(92)}<g stroke-width="1.5">${fr(84)}</g>
  ${L ? `<g clip-path="url(#${id}c)" stroke="none"><image href="${L.url}" x="${(100 - lw / 2).toFixed(1)}" y="${(115 - lh).toFixed(1)}" width="${lw.toFixed(1)}" height="${lh.toFixed(1)}"/></g>` : `<g transform="translate(100 78) scale(7.5)" fill="${ink}" stroke="none" fill-rule="evenodd"><path d="${p}"/></g>`}
  <path d="M26 117.5H174M30 141H170" stroke-width="1.3"/><g fill="${ink}" stroke="none" text-anchor="middle"><text x="100" y="${(129.5 + fs * 0.32).toFixed(1)}" font-family="Vollkorn" font-weight="700" font-size="${fs.toFixed(1)}" textLength="${Math.min(140, n.length * fs * 0.72).toFixed(0)}" lengthAdjust="spacingAndGlyphs">${esc(n)}</text>
  ${A ? `<image href="${A.url}" x="${(78 - (A.w * az) / 2).toFixed(1)}" y="${(174.5 - A.h * az).toFixed(1)}" width="${(A.w * az).toFixed(1)}" height="${(A.h * az).toFixed(1)}"/>` : ''}<text x="${tx}" y="154.5" font-family="Asap,sans-serif" font-weight="700" font-size="11.5">${day}</text><text x="${tx}" y="${A ? 168 : 169}" font-family="Vollkorn" font-weight="700" font-size="13.5">${t.getFullYear()}</text></g></g></svg>`;
}
