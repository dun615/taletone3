// The record by touch: one swipe is one work, and the record never comes to rest between two works.
// On a phone a work is under a tenth of the screen's height of scroll, so a plain flick ran past several of them and
// left the staff anywhere. Here a swipe up (or to the left) goes to the next work and a swipe down (or to the right)
// to the one before, as the card's arrows do (step, 60-stage-record); only past the first work, or past the last,
// does a swipe scroll on, out of the record. Anything that scrolls by itself under the finger (a row of tracks, a
// card taller than its room) keeps its own scrolling, and a tap on a CD is still a tap.
const touchy = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
let swipe = null, touching = false;
// (whether an element between the finger and the record scrolls that way by itself)
function scrollsBy(el, axis) {
  for (let e = el; e && e !== recordEl && e !== document.body; e = e.parentElement) {
    const cs = getComputedStyle(e), o = axis === 'x' ? cs.overflowX : cs.overflowY;
    if ((o === 'auto' || o === 'scroll') && (axis === 'x' ? e.scrollWidth > e.clientWidth + 1 : e.scrollHeight > e.clientHeight + 1)) return true;
  }
  return false;
}
const pageable = () => recordEl.classList.contains('on') && !recordEl.classList.contains('list') && !auto && !hold && !sheet && story.hidden && shelf.hidden && !profile.classList.contains('open') && !html.classList.contains('jy-held');
addEventListener('touchstart', (e) => {
  touching = true; swipe = null;
  if (e.touches.length !== 1 || !pageable() || e.target.closest('input,textarea,select,.jy-np,.jy-top,.jy-menu')) return;
  const t = e.touches[0];
  swipe = { x: t.clientX, y: t.clientY, t0: performance.now(), mode: null, dir: 0, done: false, el: e.target };
}, { passive: true });
addEventListener('touchmove', (e) => {
  if (!swipe || swipe.mode === 'out') return;
  if (e.touches.length !== 1) { swipe.mode = 'out'; return; }
  const t = e.touches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y;
  if (!swipe.mode) {
    if (Math.abs(dx) < 2 && Math.abs(dy) < 2) { if (e.cancelable) e.preventDefault(); return; }
    // (the way the finger first goes decides: up and down, or (clearly) across)
    const across = Math.abs(dx) > Math.abs(dy) * 1.2, axis = across ? 'x' : 'y';
    if (scrollsBy(swipe.el, axis)) { swipe.mode = 'out'; return; }
    swipe.axis = axis; swipe.dir = (across ? dx : dy) < 0 ? 1 : -1;
    // (past the first work or the last, the swipe is a plain scroll, out of the record)
    if (!across && stepTarget(swipe.dir) < 0) { swipe.mode = 'out'; return; }
    swipe.mode = 'page';
  }
  if (e.cancelable) e.preventDefault();
  const d = swipe.axis === 'x' ? dx : dy;
  if (!swipe.done && Math.abs(d) > 36 && (d < 0 ? 1 : -1) === swipe.dir) { swipe.done = true; step(swipe.dir); }
}, { passive: false });
addEventListener('touchend', (e) => {
  touching = e.touches.length > 0;
  if (!swipe || swipe.mode !== 'page') { swipe = null; return; }
  const t = e.changedTouches[0], d = swipe.axis === 'x' ? t.clientX - swipe.x : t.clientY - swipe.y;
  // (a short quick flick counts too)
  if (!swipe.done && Math.abs(d) > 14 && (d < 0 ? 1 : -1) === swipe.dir && performance.now() - swipe.t0 < 320) { swipe.done = true; step(swipe.dir); }
  if (swipe.done && e.cancelable) e.preventDefault(); // (no click on the CD the swipe began on)
  swipe = null;
}, { passive: false });
addEventListener('touchcancel', () => { touching = false; swipe = null; }, { passive: true });
// however the page was scrolled (from below the record, by the bar), on a touch screen the record comes to rest on the
// nearest work the filter lights
let restT = 0;
addEventListener('scroll', () => {
  if (!touchy) return;
  clearTimeout(restT);
  restT = setTimeout(() => {
    if (touching || auto || hold || !recordEl.classList.contains('on') || recordEl.classList.contains('list')) return;
    const lr = local(U(), 'record'), k0 = Math.round(recK); if (lr <= 0.1 || lr >= 0.92 || Math.abs(recK - k0) < 0.03) return;
    let k = k0;
    for (let d = 1; d < N && !lit(bySlug[items[k].dataset.slug]); d++) { const j = [k0 - d, k0 + d].find((x) => x >= 0 && x < N && lit(bySlug[items[x].dataset.slug])); if (j != null) k = j; }
    goU(recordU(k));
  }, 180);
}, { passive: true });
