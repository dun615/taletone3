/* ---------------- the chapters: which one is being read (the bar shows it, the address follows it), going to one, the
   works a dozen at a time (each chapter is written in where the line reaches it: 58-written) ----------------
   Two lists the later parts add to: onLayout (run when the page's size or content changes: the line is drawn again)
   and onFrame (run once a frame while the page scrolls: what follows the scroll). */
const onLayout = [], onFrame = [];
const chapterEls = Object.fromEntries(CHAPTERS.map((k) => [k, $(`.jy-chap[data-ch="${k}"]`)]));
let chapTops = [], followUrl = false, readingNow = null;
function measureChapters() { chapTops = CHAPTERS.map((k) => [k, topOf(chapterEls[k])]); }
// the chapter being read: the last one whose top has passed 40% of the screen
function currentChapter() { let cur = 'pro'; for (const [k, y] of chapTops) if (y <= scrollY + innerHeight * 0.4) cur = k; return cur; }
// how far into a chapter the visitor is (0 at its top, 1 at its end)
function placeIn(k) { const el = chapterEls[k]; return clamp((scrollY - topOf(el)) / (el.offsetHeight || 1)); }
function goTo(k, smooth = true, f = 0) {
  const el = chapterEls[k]; if (!el) return;
  const y = k === 'pro' && !f ? 0 : Math.round(topOf(el) + f * el.offsetHeight);
  scrollTo({ top: y, behavior: smooth && !reduce ? 'smooth' : 'instant' });
}
const navLinks = $$('#jy-menu a[data-go]');
function syncChapter() {
  const k = currentChapter();
  if (k === readingNow) return;
  readingNow = k;
  navLinks.forEach((a) => { if (a.dataset.go === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  chipBtn.textContent = COPY.rail[k];
  // (while a work, the profile or the shelf is open, the address is theirs)
  if (followUrl && !openDialogs.size && location.pathname !== BASE + ROUTE_OF[k]) setUrl(BASE + ROUTE_OF[k]);
}
onFrame.push(syncChapter);

// one frame's work at a time, however many scroll events come in it
let frameAsked = false;
const askFrame = () => { if (frameAsked) return; frameAsked = true; requestAnimationFrame(() => { frameAsked = false; onFrame.forEach((f) => f()); }); };
addEventListener('scroll', askFrame, { passive: true });
// the page's size changes (fonts arrive, more works are shown, the window is made wider): measure and draw again,
// once it has settled (a phone's bar coming and going changes only the height, and nothing here depends on it; on a
// screen wider than 16:9 the frame is set by the height, so there a new height lays the page out again too)
let layoutT = 0, lastW = innerWidth, lastH = innerHeight;
const framed = matchMedia('(min-aspect-ratio:16/9) and (min-width:1100px)');
function relayout() { measureChapters(); onLayout.forEach((f) => f()); askFrame(); }
const relayoutSoon = () => { clearTimeout(layoutT); layoutT = setTimeout(relayout, 120); };
addEventListener('resize', () => {
  if (innerWidth !== lastW || (framed.matches && innerHeight !== lastH)) { lastW = innerWidth; lastH = innerHeight; relayoutSoon(); }
});
if (window.ResizeObserver) { let h0 = 0; new ResizeObserver((es) => { const h = Math.round(es[0].contentRect.height); if (h !== h0) { h0 = h; relayoutSoon(); } }).observe($('#journey')); }

// the works: the featured three and as many more as fill twelve squares at first, then twelve squares more each time
// "more" is pressed (a featured work is four squares, an album two or four, a single one; twelve fill whole rows of
// the gallery, two or four across; without script every work is in it)
const workRows = $$('#jy-works .jy-wk'), moreWorks = $('#jy-more-works');
const squaresOf = (li) => (li.classList.contains('pin') || li.classList.contains('big') ? 4 : li.classList.contains('alb') ? 2 : 1);
let squaresShown = 24, worksShown = 0;
function showWorks() {
  let n = 0; worksShown = 0;
  workRows.forEach((li) => { const on = n < squaresShown; if (on) { n += squaresOf(li); worksShown++; } li.hidden = !on; });
  const rest = workRows.length - worksShown;
  moreWorks.hidden = rest <= 0; $('span', moreWorks).textContent = rest > 0 ? rest : '';
}
moreWorks.addEventListener('click', () => {
  const next = workRows[worksShown];
  squaresShown += 12; showWorks(); relayout();
  // (the first of the newly shown takes the focus, so a keyboard goes on from where the list went on)
  if (next) { const el = $('a', next); if (el) el.focus({ preventScroll: true }); }
});
showWorks();

// keys 1 to 5 go to the chapters (for one presenting the site on a shared screen)
document.addEventListener('keydown', (e) => {
  if (openDialogs.size || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
  const n = '12345'.indexOf(e.key);
  if (n >= 0 && e.key.length === 1) { e.preventDefault(); go(CHAPTERS[n]); }
});
