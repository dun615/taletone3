/* ---------------- where the visitor came in: the chapter of the address, a work (?work=), the profile (?profile), or
   the place another language's page was at ---------------- */
const route = body.dataset.route || '/';
const first = { '/about/': 'tale', '/approach/': 'tone', '/discography/': 'record', '/contact/': 'epi' }[route] || 'pro';
// (coming from another language: how far into this chapter it was)
let cameAt = 0;
try { const h = JSON.parse(sessionStorage.getItem('tt_at') || 'null'); sessionStorage.removeItem('tt_at'); if (h && Date.now() - h.t < 20000 && h.ch === first) cameAt = +h.f || 0; } catch (_) {}
// (the page always opens at its chapter, not where a reload left it)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
relayout();
if (first !== 'pro' || cameAt) {
  skipIntro(); goTo(first, false, cameAt);
  // fonts and covers may still move things a little: until the visitor moves, keep them at their place
  let moved = false, startRo = null;
  const stop = () => { moved = true; if (startRo) { startRo.disconnect(); startRo = null; } };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, stop, { once: true, passive: true }));
  onLayout.push(() => { if (!moved) goTo(first, false, cameAt); });
  // (and in the same frame, before it is drawn: a font that changes how the words above wrap moves nothing in view)
  if (window.ResizeObserver) { startRo = new ResizeObserver(() => { if (!moved) goTo(first, false, cameAt); }); startRo.observe($('#journey')); }
} else scrollTo(0, 0);
introTick();
setTimeout(() => { if (!openDialogs.size) openByAddress(); }, 300);
// (from here on the address follows the chapter read: 40-chapters)
requestAnimationFrame(() => { followUrl = true; askFrame(); });
