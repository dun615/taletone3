/* ---------------- N4ML's line, shown as it is reached ----------------
   At the very start it comes down out of the dark by itself, from the first frame (1.6 s, quick at first so the first
   ring is reached at once); after that its end goes with the reader, a little above the foot of the screen (and to
   its own end at the foot of the page), and the others' lines are drawn as it reaches them. On the first screen it goes all the way down to the foot, so a page opened at a chapter is whole
   before anything is scrolled: going on, the end stays there until the usual place catches up with it, and going back
   up, it stays at the foot of the screen. What the end reaches is written in (onTip: 58-written). With reduced motion
   everything is simply there. */
const onTip = [];
const T0 = performance.now();
let introDone = reduce;
// (the foot of the first screen: it follows the opening place until the visitor first does something)
let firstFoot = 0, looked = false;
['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, () => { looked = true; }, { once: true, passive: true }));
// (a page opened at a later chapter, or with reduced motion, has no coming down)
function skipIntro() { introDone = true; }
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const ALBUM_RING_MS = 650;
function drawLine() {
  if (!LINE.main) return;
  const t = performance.now() - T0, intro = introDone ? 1 : easeOut(clamp(t / 1600));
  if (!looked) firstFoot = scrollY + innerHeight;
  const reach = Math.max(scrollY + innerHeight * 0.78, Math.min(firstFoot, scrollY + innerHeight));
  const end = scrollY + innerHeight >= LINE.H - 4 ? LINE.H : reach;
  const cut = Math.round(Math.min(reduce ? LINE.H : end * intro, LINE.H));
  if (cut !== LINE.cut) { LINE.cut = cut; LINE.cr.setAttribute('height', cut); onTip.forEach((f) => f(cut)); }
  // the first ring, in the dark, is there once the line comes down to it, and its record's grooves answer it once:
  // they come up brighter than they stay and settle (about a second), as the start's words are written out from the ring
  if (LINE.first) {
    if (LINE.firstAt == null && cut >= LINE.firstY) LINE.firstAt = t;
    const since = LINE.firstAt == null ? -1 : t - LINE.firstAt, settled = reduce || (introDone && since >= 0);
    const fo = settled ? 1 : clamp(since / 300);
    const up = clamp((since - 120) / 300), down = clamp((since - 420) / 700);
    const groove = settled ? 0.32 : since < 0 ? 0 : 0.64 * up - 0.32 * (down * (2 - down));
    if (fo !== LINE.firstO) { LINE.firstO = fo; LINE.first.style.opacity = fo; }
    if (LINE.grooves && groove !== LINE.late) { LINE.late = groove; LINE.grooves.style.opacity = groove.toFixed(3); }
  }
  // an opened album's ring goes round in a little over half a second (at once with reduced motion)
  if (LINE.ring && albumOpen) { const k = reduce ? 1 : easeOut(clamp((performance.now() - albumOpen.at) / ALBUM_RING_MS)); if (k !== LINE.ring.k) { LINE.ring.k = k; strandTo(LINE.ring, k); LINE.ring.paper.style.strokeDashoffset = LINE.ring.paper._L * (1 - k); } }
  for (const o of LINE.strands) { const k = reduce ? 1 : clamp((reach - o.a) / o.span); if (k !== o.k) { o.k = k; strandTo(o.s, k); } }
}
onFrame.push(drawLine);
onLayout.push(drawLine);
// the coming down plays by itself, frame by frame, until it is done
function introTick() { drawLine(); if (!introDone) { if (performance.now() - T0 > 2600) { introDone = true; drawLine(); } else requestAnimationFrame(introTick); } }
