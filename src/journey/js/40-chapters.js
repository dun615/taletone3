/* ---------------- the chapters: which one is being read (the bar shows it, the address follows it), going to one, the
   works down to the featured square, then all (each chapter is written in where the line reaches it: 58-written) ----------------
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

// the works: at first the gallery down to the foot of the featured square and at least six other works (on a wide
// screen the six beside it), in whole rows, then all the rest when "more" is pressed; without script every work is in it. The squares' sizes are
// read from the grid as it is laid out (five across or two), and placed as the grid places them (each at the first
// free place from the top: dense) to find where the featured square ends; found again when the columns change
const worksGrid = $('#jy-works'), workItems = [...worksGrid.children], moreWorks = $('#jy-more-works');
const spanOf = (el) => {
  const m = worksGrid.offsetWidth && /span (\d+)/.exec(getComputedStyle(el).gridColumnEnd);
  return m ? +m[1] : el.classList.contains('jy-feat') ? 3 : el.classList.contains('alb') ? 2 : 1;
};
let worksOpen = false, worksShown = 0, worksCols = 5;
// (the grid's columns as it is laid out now; kept as they were while the record is not shown)
const colsNow = () => (worksGrid.offsetWidth ? getComputedStyle(worksGrid).gridTemplateColumns.split(' ').length : worksCols);
// how many of the first squares fill the rows down to the foot of the featured one, with six others at least,
// leaving no place empty
function featuredRows(cols) {
  const taken = [], feat = workItems.findIndex((el) => el.classList.contains('jy-feat'));
  let squares = 0, foot = 0;
  for (let i = 0; i < workItems.length; i++) {
    const n = Math.min(spanOf(workItems[i]), cols);
    let row = 0;
    place: for (let r = 0; ; r++) for (let c = 0; c + n <= cols; c++) {
      let free = true;
      for (let y = r; y < r + n && free; y++) for (let x = c; x < c + n; x++) if (taken[y] && taken[y][x]) { free = false; break; }
      if (!free) continue;
      for (let y = r; y < r + n; y++) { taken[y] = taken[y] || []; for (let x = c; x < c + n; x++) taken[y][x] = 1; }
      row = r; break place;
    }
    squares += n * n;
    if (i === feat) foot = row + n;
    if (i >= feat + 6 && taken.length >= foot && squares === taken.length * cols) return i + 1;
  }
  return workItems.length;
}
function showWorks() {
  worksCols = colsNow();
  worksShown = worksOpen ? workItems.length : featuredRows(worksCols);
  workItems.forEach((el, i) => { el.hidden = i >= worksShown; });
  const rest = workItems.length - worksShown;
  moreWorks.hidden = rest <= 0; $('span', moreWorks).textContent = rest > 0 ? rest : '';
}
moreWorks.addEventListener('click', () => {
  const next = workItems[worksShown];
  worksOpen = true; showWorks(); relayout();
  // (the first of the newly shown takes the focus, so a keyboard goes on from where the list went on)
  if (next) { const a = $('a', next); if (a) a.focus({ preventScroll: true }); }
});
showWorks();
onLayout.push(() => { if (colsNow() !== worksCols) { showWorks(); relayoutSoon(); } });
// the featured square: its three works side by side, one in view at a time (swiped, or scrolled sideways); its
// dots say which is in view and go to one when pressed. Nothing moves by itself
const featStrip = $('#jy-feat-strip'), featDots = $$('.jy-feat-dot');
if (featStrip) {
  const markFeat = () => {
    const k = Math.round(featStrip.scrollLeft / Math.max(1, featStrip.clientWidth));
    featDots.forEach((d, i) => d.setAttribute('aria-current', i === k ? 'true' : 'false'));
  };
  featStrip.addEventListener('scroll', markFeat, { passive: true });
  featDots.forEach((d, i) => d.addEventListener('click', () => featStrip.scrollTo({ left: i * featStrip.clientWidth, behavior: reduce ? 'auto' : 'smooth' })));
  markFeat();
}

// keys 1 to 5 go to the chapters (for one presenting the site on a shared screen)
document.addEventListener('keydown', (e) => {
  if (openDialogs.size || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
  const n = '12345'.indexOf(e.key);
  if (n >= 0 && e.key.length === 1) { e.preventDefault(); go(CHAPTERS[n]); }
});
