/* ---------------- the chapters: which one is being read (the bar shows it, the address follows it), going to one, the
   reader's place kept when the screen changes size, the works a dozen at a time (each chapter is written in where the
   line reaches it: 58-written) ----------------
   Two lists the later parts add to: onLayout (run when the page's size or content changes: the line is drawn again)
   and onFrame (run once a frame while the page scrolls: what follows the scroll). */
const onLayout = [], onFrame = [];
const chapterEls = Object.fromEntries(CHAPTERS.map((k) => [k, $(`.jy-chap[data-ch="${k}"]`)]));
let chapTops = [], followUrl = false, readingNow = null;
function measureChapters() { chapTops = CHAPTERS.map((k) => [k, topOf(chapterEls[k])]); }
// the chapter being read: the last one whose top has passed 40% of the screen
function currentChapter() { let cur = 'pro'; for (const [k, y] of chapTops) if (y <= atY() + screenH() * 0.4) cur = k; return cur; }
// how far into a chapter the visitor is (0 at its top, 1 at its end)
function placeIn(k) { const el = chapterEls[k]; return clamp((atY() - topOf(el)) / (el.offsetHeight || 1)); }
function goTo(k, smooth = true, f = 0) {
  const el = chapterEls[k]; if (!el) return;
  const y = k === 'pro' && !f ? 0 : topOf(el) + f * el.offsetHeight;
  scrollTo({ top: Math.round(y * Z), behavior: smooth && !reduce ? 'smooth' : 'instant' });
}
const navLinks = $$('#jy-menu a[data-go]');
function syncChapter() {
  const k = currentChapter();
  if (k === readingNow) return;
  readingNow = k;
  navLinks.forEach((a) => { if (a.dataset.go === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  chipBtn.textContent = COPY.rail[k];
  fitMail();
  // (while a work, the profile or the shelf is open, the address is theirs)
  if (followUrl && !openDialogs.size && location.pathname !== BASE + ROUTE_OF[k]) setUrl(BASE + ROUTE_OF[k]);
}
onFrame.push(syncChapter);
// the inquiry's own round button beside the chip (a tablet, a phone): one tap to the form from anywhere; not while
// the inquiry is being read, nor where it does not fit beside the lockup and the chip (a long chapter name on a
// narrow phone): there the chip's list still has it
const mailBtn = $('#jy-mmail'), mailBar = $('#jy-top');
function fitMail() {
  if (!mailBtn) return;
  mailBtn.hidden = readingNow === 'epi';
  if (mailBtn.hidden) return;
  const padR = parseFloat(getComputedStyle(mailBar).paddingRight) || 0;
  if (mailBar.scrollWidth > mailBar.clientWidth + 1 || mailBtn.getBoundingClientRect().right > mailBar.getBoundingClientRect().right - padR + 1) mailBtn.hidden = true;
}
onLayout.push(fitMail);

// one frame's work at a time, however many scroll events come in it
let frameAsked = false;
const askFrame = () => { if (frameAsked) return; frameAsked = true; requestAnimationFrame(() => { frameAsked = false; onFrame.forEach((f) => f()); }); };
addEventListener('scroll', askFrame, { passive: true });
// the page's size changes (fonts arrive, more works are shown, the window is made wider): measure and draw again,
// once it has settled (a phone's bar coming and going changes only the height, and nothing here depends on it; on a
// screen wider than 16:9 the frame is set by the height, so there a new height lays the page out again too). The size
// is the one the page is laid out in: innerWidth still says the old width for a moment when a phone is turned upright
const viewW = () => document.documentElement.clientWidth, viewH = () => document.documentElement.clientHeight;
let layoutT = 0, lastW = viewW(), lastH = viewH(), lastZ = Z;
function relayout() { measureChapters(); onLayout.forEach((f) => f()); askFrame(); }
const relayoutSoon = () => { clearTimeout(layoutT); layoutT = setTimeout(relayout, 120); };

// the reader keeps their place when the screen changes size (a phone turned or unfolded, a window made larger): what
// was at the reading line, a third of the way down the screen, is put back on it, in the same frame, before it is
// drawn. (Only for the screen's own changes: what the reader opens moves what follows it.)
const journey = $('#journey');
let place = null, resizedAt = -1e9, seenW = viewW(), seenH = viewH();
// (a phone turned upright is shown zoomed out for a moment, and cannot be scrolled as far down as it will be)
const unsettled = () => !!window.visualViewport && visualViewport.scale < 0.99;
function notePlace() {
  // (not between the screen's change and its being taken up here: what is in view there has not been put back yet)
  if (openDialogs.size || viewW() !== seenW || viewH() !== seenH || unsettled()) return;
  if (scrollY < 1) { place = null; return; }
  const y = viewH() * 0.35; let el = null, h = Infinity;
  for (const x of [0.5, 0.3, 0.7]) {
    // (over a cover, the cover itself: the words kept on it are out of sight and do not grow with it)
    const at = document.elementFromPoint(viewW() * x, y), hit = at && (at.closest('.jy-tile') || at);
    if (!hit || hit === journey || !journey.contains(hit)) continue;
    const r = rectOf(hit);
    if (r.height > 0 && r.height < h) { el = hit; h = r.height; }
  }
  const k = currentChapter(), r = el && rectOf(el);
  // (how far down that piece the line crossed it, so a piece drawn larger or smaller is crossed in the same place)
  place = el ? { el, across: (y / Z - r.top) / r.height, k, f: placeIn(k) } : { k, f: placeIn(k) };
}
function keepPlace() {
  if (!place || openDialogs.size || performance.now() - resizedAt > 1000) return;
  const laid = place.el && place.el.isConnected && place.el.getClientRects().length;
  if (!laid) { goTo(place.k, false, place.f); return; }
  const r = rectOf(place.el), d = (r.top + place.across * r.height) * Z - viewH() * 0.35;
  if (Math.abs(d) >= 1) scrollTo({ top: scrollY + d, behavior: 'instant' });
}
onFrame.push(notePlace);

// the screen's size, taken up by whichever comes first, the resize or the page's new size (a touch screen whose height
// alone changes is its bars or its keyboard coming and going while the reader scrolls or types: nothing on the page
// moves for that, and the place is left alone). The gallery's count goes with its columns, so it is set before the
// place is put back
const coarse = matchMedia('(pointer: coarse)');
function takeSize() {
  if (viewW() !== seenW || (viewH() !== seenH && !coarse.matches)) resizedAt = performance.now();
  if (viewW() !== seenW) showWorks();
  seenW = viewW(); seenH = viewH(); keepPlace();
}
addEventListener('resize', () => {
  takeSize();
  if (viewW() !== lastW || Z !== lastZ || (frameWide.matches && viewH() !== lastH)) { lastW = viewW(); lastH = viewH(); lastZ = Z; relayoutSoon(); }
});
if (window.visualViewport) visualViewport.addEventListener('resize', keepPlace);
if (window.ResizeObserver) { let h0 = 0; new ResizeObserver((es) => { takeSize(); const h = Math.round(es[0].contentRect.height); if (h !== h0) { h0 = h; relayoutSoon(); } }).observe(journey); }

// the works: the featured three and the newest at first, eight where the gallery is four across (five rows, the owner's
// choice) and twelve where it is three across (they stay when a phone is turned: what was in view is not taken away),
// then a dozen more each time "more" is pressed (a dozen fills whole rows of either; without script every work is in
// it). While an album's tracks are run on into the gallery (46-album) a few more come with them, as many as its last
// row has room for
const workRows = $$('#jy-works .jy-wk'), moreWorks = $('#jy-more-works');
let worksShown = 11, threeAcross = false;
function showWorks() {
  const tracks = $$('#jy-works .jy-trk').length, across = getComputedStyle($('#jy-works')).gridTemplateColumns.split(' ').length;
  if (across === 3 && !threeAcross) { threeAcross = true; worksShown += 4; }
  const shown = worksShown + (tracks ? (across - tracks % across) % across : 0), rest = workRows.length - shown;
  workRows.forEach((li, i) => { li.hidden = i >= shown; });
  moreWorks.hidden = rest <= 0; $('span', moreWorks).textContent = rest > 0 ? rest : '';
}
moreWorks.addEventListener('click', () => {
  const next = workRows.find((li) => li.hidden);
  worksShown += 12; showWorks(); relayout();
  // (the first of the newly shown takes the focus, so a keyboard goes on from where the list went on)
  if (next) { const a = $('a', next); if (a) a.focus({ preventScroll: true }); }
});
showWorks();

// keys 1 to 5 go to the chapters (for one presenting the site on a shared screen)
document.addEventListener('keydown', (e) => {
  if (openDialogs.size || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
  const n = '12345'.indexOf(e.key);
  if (n >= 0 && e.key.length === 1) { e.preventDefault(); go(CHAPTERS[n]); }
});
