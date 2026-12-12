/* ---------------- N4ML's line, shown as it is reached ----------------
   At the very start it comes down out of the dark by itself (2.1 s); after that it is there as far as the screen
   goes. The others' lines are drawn as the visitor reaches them. With reduced motion everything is simply there. */
const T0 = performance.now();
let introDone = reduce;
// (a page opened at a later chapter, or with reduced motion, has no coming down)
function skipIntro() { introDone = true; }
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function drawLine() {
  if (!LINE.main) return;
  const t = performance.now() - T0, intro = introDone ? 1 : easeInOut(clamp((t - 250) / 2100));
  const reach = scrollY + innerHeight * 0.78, far = intro >= 1 ? LINE.H : (scrollY + innerHeight) * intro;
  const cut = Math.round(Math.min(far, LINE.H)); if (cut !== LINE.cut) { LINE.cut = cut; LINE.cr.setAttribute('height', cut); }
  const late = introDone ? 1 : clamp((t - 1500) / 2200);
  if (LINE.grooves && late !== LINE.late) { LINE.late = late; LINE.grooves.style.opacity = (0.32 * late).toFixed(3); }
  const fo = introDone ? 1 : clamp((t - 900) / 900);
  if (LINE.first && fo !== LINE.firstO) { LINE.firstO = fo; LINE.first.style.opacity = fo; }
  for (const o of LINE.strands) { const k = reduce ? 1 : clamp((reach - o.a) / o.span); if (k !== o.k) { o.k = k; strandTo(o.s, k); } }
}
onFrame.push(drawLine);
onLayout.push(drawLine);
// the coming down plays by itself, frame by frame, until it is done
function introTick() { drawLine(); if (!introDone) { if (performance.now() - T0 > 4200) { introDone = true; drawLine(); } else requestAnimationFrame(introTick); } }
