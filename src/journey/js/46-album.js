/* ---------------- an album in the record: the arrow at the right edge of its square runs its tracks on into the
   gallery after it, each a square of its own cover (pressed, it opens the album's detail on that track), and N4ML's
   line goes once round the album and its tracks (52-line, 54-line-draw); pressed again, they go. One album
   is open at a time. ---------------- */
let albumOpen = null;
function closeAlbum() {
  if (!albumOpen) return;
  albumOpen.items.forEach((li) => li.remove());
  albumOpen.btn.setAttribute('aria-expanded', 'false');
  albumOpen = null;
  showWorks();
}
function openAlbum(li) {
  const w = bySlug[li.dataset.slug], btn = $('.jy-albtn', li);
  if (!w || !w.tracks || !btn) return;
  closeAlbum();
  const items = w.tracks.map((t, i) => {
    const e = document.createElement('li'), a = document.createElement('a');
    e.className = 'jy-wk jy-trk jy-on'; e.style.setProperty('--i', i);
    a.className = 'jy-tile'; a.href = workUrl(w); a.dataset.open = w.slug; a.dataset.track = i;
    a.innerHTML = '<img alt="" decoding="async"><span class="jy-wtx"><span class="jy-wt"></span><span class="jy-wa"></span></span>';
    if (t.thumb) a.firstChild.src = ASSET + t.thumb;
    if (t.thumb2x) a.firstChild.srcset = `${ASSET + t.thumb} 1x, ${ASSET + t.thumb2x} 2x`;
    if (t.image && t.image !== t.thumb) a.firstChild.dataset.full = ASSET + t.image;
    $('.jy-wt', a).textContent = t.title; $('.jy-wa', a).textContent = `${pad2(i + 1)} · ${w.title}`;
    e.appendChild(a); return e;
  });
  li.after(...items); showWorks(); sharpCovers(items);
  btn.setAttribute('aria-expanded', 'true');
  albumOpen = { slug: w.slug, li, btn, items, at: performance.now() };
  relayout();
  // the line goes round as the tracks come (54-line-draw), frame by frame until it has
  const tick = () => { drawLine(); if (albumOpen && performance.now() - albumOpen.at < ALBUM_RING_MS + 50) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
// an album's track covers are fetched before its arrow is pressed: once its square comes near the screen (or the arrow
// is pointed at or reached by the keyboard), so its tracks come with their covers rather than as empty squares
const albumFetched = new Set();
function fetchTracks(li) {
  const w = bySlug[li.dataset.slug];
  if (!w || !w.tracks || albumFetched.has(w.slug)) return;
  albumFetched.add(w.slug);
  new Set(w.tracks.map((t) => (dense && t.thumb2x) || t.thumb).filter(Boolean)).forEach((src) => { const im = new Image(); im.decoding = 'async'; im.src = ASSET + src; });
}
const albumSquares = $$('#jy-works .jy-albtn').map((b) => b.closest('.jy-wk'));
if (window.IntersectionObserver) {
  const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fetchTracks(e.target); near.unobserve(e.target); } }), { rootMargin: '600px 0px' });
  albumSquares.forEach((li) => near.observe(li));
}
['pointerenter', 'focusin', 'touchstart'].forEach((ev) => albumSquares.forEach((li) => $('.jy-albtn', li).addEventListener(ev, () => fetchTracks(li), { passive: true })));
$('#jy-works').addEventListener('click', (e) => {
  const btn = e.target.closest('.jy-albtn');
  if (!btn) return;
  const li = btn.closest('.jy-wk');
  if (albumOpen && albumOpen.li === li) { closeAlbum(); relayout(); } else openAlbum(li);
});
