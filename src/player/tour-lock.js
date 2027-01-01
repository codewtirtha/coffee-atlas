// The lock of the guided tour: while the pilot leads, only what the stop asks for can be done.
// Every stop in tour.js names it (spot, free, press, take, drag, zoom, roll). Nothing else takes a
// click, a key, the focus, a drag or a scroll until the tour is over.
// It works in two layers. Buttons that are not meant become inert, so the browser itself passes
// them by, and the styles make them pale. And all input is heard here first, on the window, and
// stopped if it does not belong to the stop. That covers the 3D view, which is one large canvas,
// and the moments between two stops.
import { $, $$, app, canvas, pointer } from '../engine/core.js';

const ROOMS = ['#ui', '#labels', '#wild', '#over', '#learn'], // where buttons live
  CONTROL = 'button,a[href],input,select,textarea,summary,[data-do],[data-go]',
  SCROLL = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End']);
let T = null, // what tour.js lends: box, now(), shown(), state(), hole(), dialog(), wrong(), leave()
  stale = true, // something has changed since the page was last gone through
  aimed = false, // the keyboard stands at the button of this stop
  hover = false,
  from = null; // where the last press began, and whether it has moved away since
const held = new Set(); // the fingers that the 3D view follows

const own = (e) => T.box.contains(e.target) || !!e.target.closest?.('.landing'); // the landing ends with a click
const block = (e) => {
  if (e.cancelable) e.preventDefault();
  e.stopImmediatePropagation();
};
// the buttons that belong to a stop. Where the card has a button of its own, the target is only
// there to be looked at
function buttons(s) {
  if (!s) return [];
  const f = s.free,
    L = typeof f === 'function' ? f() : f ? $$(f) : [],
    q = s.next ? null : s.spot?.(T.state());
  return q?.closest ? [q.closest(CONTROL) || q, ...L] : L;
}
const meant = (s, e) => buttons(s).some((b) => b.contains(e.target));
const rolls = (s, e) => !!(s?.roll && e.target.closest?.(s.roll));
// a locked button lets a press fall through to the view behind it, and there it must not count
const behind = (x, y) =>
  $$(CONTROL, $('#ui')).some((b) => {
    const r = b.closest('[inert]') && b.getBoundingClientRect();
    return r && x > r.left && x < r.right && y > r.top && y < r.bottom;
  });
// may this point of the 3D view be pressed?
const hit = (s, e) => (s.press === 1 || !!s.press?.(e.clientX, e.clientY)) && !behind(e.clientX, e.clientY);
// the bright box on a map is larger than the thing in it, and all of it counts
function takes(s, e) {
  if (!s?.take || !(e.target === canvas || e.target.matches?.('.tr-dim'))) return false;
  const h = T.hole(),
    x = e.clientX,
    y = e.clientY;
  return (h && x > h[0] && x < h[0] + h[2] && y > h[1] && y < h[1] + h[3]) || hit(s, e);
}

const lift = (e) => {
  if (!held.delete(e.pointerId)) {
    if (!own(e)) e.stopImmediatePropagation();
    return;
  }
  // the view takes a short press for a click. It is none where only dragging is meant, nor when the
  // finger has slid to something else
  const s = T.now();
  if (!s || !hit(s, e) || (!s.drag && from?.far)) pointer.moved = 99;
};
const pinch = (e) => {
  if (e.target === canvas && !T.now()?.zoom) block(e);
};
const HEAR = {
  pointerdown(e) {
    from = { id: e.pointerId, x: e.clientX, y: e.clientY, far: false };
    if (own(e)) return;
    const s = T.now(),
      map = e.target === canvas;
    if (
      s &&
      !s.take &&
      (!held.size || s.zoom) &&
      (s.drag ? map || e.target.closest?.('#labels,#dots') : map && hit(s, e))
    )
      return void held.add(e.pointerId);
    // the names on a map refuse a click at the end of a drag, and this press is a new beginning
    if (!pointer.down) pointer.moved = 0;
    e.stopImmediatePropagation();
  },
  pointermove(e) {
    if (from?.id === e.pointerId && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 8) from.far = true;
    const s = T.now();
    if (held.has(e.pointerId)) {
      if (s?.drag) return;
    } else if (own(e)) return;
    else if (s && !s.take && !e.buttons && e.target === canvas && hit(s, e)) {
      hover = true;
      return;
    } else clear();
    e.stopImmediatePropagation();
  },
  pointerup: lift,
  pointercancel: lift,
  // no cards that open by themselves on the way to the button
  pointerover(e) {
    if (!own(e)) e.stopImmediatePropagation();
  },
  focusin(e) {
    if (own(e)) return;
    e.stopImmediatePropagation();
    if (e.target.matches?.(CONTROL) && !meant(T.shown(), e)) e.target.blur();
  },
  click(e) {
    const s = T.now();
    if (takes(s, e)) {
      block(e);
      return s.take();
    }
    if (own(e) || (s && (meant(s, e) || (!s.take && e.target === canvas && hit(s, e))))) return;
    block(e);
    if (!(s?.drag && from?.far)) T.wrong();
  },
  auxclick(e) {
    if (!own(e)) block(e);
  },
  dragstart: (e) => e.preventDefault(),
  wheel(e) {
    const s = T.now(),
      map = e.target === canvas;
    if (own(e) || (e.ctrlKey && !map) || (map ? s?.zoom : rolls(s, e))) return;
    block(e);
  },
  gesturestart: pinch,
  gesturechange: pinch,
  gestureend: pinch,
  // two fingers outside the 3D view enlarge the page itself: that stays possible
  touchmove(e) {
    if (own(e) || e.target === canvas || e.touches.length > 1 || rolls(T.now(), e)) return;
    if (e.cancelable) e.preventDefault();
  },
  keydown(e) {
    const s = T.now(),
      k = e.key,
      card = T.box.contains(e.target);
    // the shortcuts of the browser stay, and any key ends the landing
    if (e.metaKey || e.ctrlKey || e.altKey || k === 'Tab' || $('.landing:not(.off)')) return;
    if (k === 'Escape') {
      if (T.dialog()) return; // it closes the passport, and the tour goes on
      block(e);
      return T.leave();
    }
    if (k === ' ' && s?.mini) return; // the space bar brews
    const press = k === 'Enter' || k === ' ';
    if (press && s && !card && meant(s, e)) return;
    e.stopImmediatePropagation();
    if (card || (SCROLL.has(k) && rolls(s, e))) return;
    if (press || k === '/' || SCROLL.has(k)) e.preventDefault();
  },
};
const eye = new MutationObserver(() => {
  stale = true;
});

// what the pointer had found in the 3D view is let go
function clear() {
  if (hover) app.view?.out?.();
  hover = false;
}
export function lock(t) {
  T = t;
  for (const k in HEAR) addEventListener(k, HEAR[k], { capture: true, passive: false });
  eye.observe(document.body, { childList: true, subtree: true });
  hover = true;
  renew();
}
export function unlock() {
  for (const k in HEAR) removeEventListener(k, HEAR[k], true);
  eye.disconnect();
  for (const e of $$('[inert]')) e.removeAttribute('inert');
  document.body.classList.remove('tr-still', 'tr-take');
  held.clear();
  clear();
}
// another stop, or another question of the pilot
export function renew() {
  aimed = false;
  stale = true;
  clear();
}
// Once per picture: if something has changed, everything becomes inert but the buttons of the stop
// and what they stand in.
export function tend() {
  if (!stale) return;
  stale = false;
  const s = T.shown(),
    L = buttons(s),
    keep = new Set(L),
    way = new Set();
  for (const e of L) for (let p = e.parentElement; p; p = p.parentElement) way.add(p);
  const walk = (e) => {
    for (const c of e.children) {
      const on = keep.has(c) || way.has(c);
      if (c.hasAttribute('inert') === on) c.toggleAttribute('inert', !on);
      if (keep.has(c)) for (const d of $$('[inert]', c)) d.removeAttribute('inert');
      else if (on) walk(c);
    }
  };
  for (const k of ROOMS) if ($(k)) walk($(k));
  document.body.classList.toggle('tr-still', !s?.drag);
  document.body.classList.toggle('tr-take', !!s?.take);
  // whoever plays with the keyboard starts at the right button
  if (!aimed && L.length && !s.next && !s.mini) {
    aimed = true;
    L[0].focus({ preventScroll: true });
  }
}
