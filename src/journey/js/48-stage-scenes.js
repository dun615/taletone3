/* ---- how the story moves ----
   Each chapter of the story (the about, the philosophy, the case) is one screen: all its words at once, read at the
   visitor's own pace (a scroll moves them only when they do not all fit), over its world, which runs by itself
   (51-stage-loops). At the words' end a scroll stops, and a question and a button ask whether to go on
   (49-stage-ways-on); the button, or a new scroll from there, plays the way into the next world at the story's own
   pace, all the way (going back up is plain scrolling). The other scenes play when scrolled into, the same way,
   swallowing the rest of that flick: the phone turning over, entering (a new scroll once it is turned over), the
   first song, the inquiry. A scroll back against a scene stops it where it is, and the page is the visitor's again.
   [from, to, ms, , steps] in story units; steps are [where, ms to get there]. */
const FLIP = [0.02, 0.30, 900];   // the phone turns over: a message on its lock screen
// entering: the film breaks up and goes out and the room gives way to the paper; points of ink gather into the land in the screen; it
// lights up and the visitor is drawn in, to the about (beats: the paper, the land formed, inside)
const ENTER = [0.33, CH.tale[0] + READ0, 0, 0, [[0.45, 1000], [0.7, 1500], [1, 1000], [CH.tale[0] + READ0, 400]]];
// the record found, where the line from the last star has swung into the head of the staff
const FOUND = uOfPen(PEN.music[1] - 0.75);
// the scenes a scroll plays (each chapter's way on is played by its button instead: wayScene)
function scenes() {
  return [
    FLIP, ENTER,
    // the line splits in five and draws the staff: the first song
    [FOUND, CH.record[0] + 0.4, 1200],
    // past the last song, all the way into the inquiry in one go, slowing (never stopping) on each of the words
    // between: the staff becomes the record's groove and the record goes into the phone (the letter), the empty seat,
    // and the line out to the form
    [CH.done[0] - 0.3, CH.epi[0] + 0.55, 0, 0, [[CH.done[0] + 0.65, 1700], [CH.epi[0] + 0.18, 700], [CH.epi[0] + 0.55, 1400]]],
  ];
}
// a chapter's way on, in two calm beats while its world keeps running: a phone comes along the line and stops in the
// middle; the line goes into its middle and its screen, the next world, grows to fill the view. The case's: on to
// the last star, from where the line swings into the head of the staff (found), and the staff's first song.
function wayScene(k) {
  if (k === 'tale') return [readEnd('tale'), CH.tone[0] + READ0, 0, 0, [[uAtS('tale', PH_HOLD), 1200], [CH.tone[0] + READ0, 1400]]];
  if (k === 'tone') return [readEnd('tone'), CH.case[0] + READ0, 0, 0, [[uAtS('tone', PH_HOLD), 1200], [CH.case[0] + READ0, 1400]]];
  return [readEnd('case'), CH.record[0] + 0.4, 0, 0, [[CH.music[0], 1000], [FOUND, 1000], [CH.record[0] + 0.4, 1200]]];
}
let auto = null, hold = null, lastU = 0, inputAt = 0;
// (a gesture: one flick of the wheel or the trackpad, one touch, one key press. Where the story has stopped (the
// phone turned over, a chapter's words' end, a scene's end) the rest of the gesture that got there stays stopped; a
// new one that starts there goes on)
let gestT = 0, gestU = 0, wheelT = 0, stopT = 0, touchY = 0;
const gestStart = () => { gestT = performance.now(); gestU = sized() ? U() : 0; };
const freshFrom = (v) => gestT > stopT && (v - gestU) * (rangeNow() / TOTAL) <= 3; // (begun there: within 3 pixels)
addEventListener('wheel', () => { const now = performance.now(); if (now - wheelT > 260) gestStart(); wheelT = now; }, { passive: true, capture: true });
addEventListener('touchstart', (e) => { touchY = e.touches[0] ? e.touches[0].clientY : 0; gestStart(); }, { passive: true, capture: true });
const SCROLL_KEYS = [' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
addEventListener('keydown', (e) => { if (!e.repeat && SCROLL_KEYS.includes(e.key) && !e.target.closest('input,textarea,select,[contenteditable]')) gestStart(); }, true);
// (while a scene plays, the frame draws the exact place the scene is at: reading the scroll back would round it to a
// whole pixel and make the browser settle its layout mid-frame)
let sceneU = null;
// the first screen: a scroll turns the phone over, and the rest of that flick stops at the lock screen (the enter is
// nudged); the visitor goes in by pressing the enter or by a new scroll from there
let entered = false;
const nudgeEnter = () => { phone.classList.remove('jy-nudge'); void phone.offsetWidth; phone.classList.add('jy-nudge'); };
const cueEl = $('#jy-cue'), cue = (v) => cueEl && cueEl.classList.toggle('on', v);
/* A scene is one unbroken motion: its steps are waypoints [u, ms to get there] of a single curve through them
   (monotone cubic, so it never turns back), at rest only at its start and its end. Between the steps it slows where a
   step asks for time (a phone waking) and speeds up where it does not, but it never stops on the way. */
function runPath(pts) { // pts: [[ms from the start, u], ...], the first [0, where it is now]
  const n = pts.length - 1, h = [], d = [];
  for (let k = 0; k < n; k++) { h.push(Math.max(1, pts[k + 1][0] - pts[k][0])); d.push((pts[k + 1][1] - pts[k][1]) / h[k]); }
  const m = pts.map((_, k) => {
    if (k === 0 || k === n) return 0;
    const a = d[k - 1], b = d[k]; if (a * b <= 0) return 0;
    const w1 = 2 * h[k] + h[k - 1], w2 = h[k] + 2 * h[k - 1];
    return (w1 + w2) / (w1 / a + w2 / b);
  });
  auto = { pts, h, m, t0: performance.now(), end: reduce ? 0 : pts[n][0] }; cue(false);
  skipOn(auto.end >= 3500);
}
// a long scene (going in, the way to the record, the way to the inquiry) can be skipped: it runs to its end at once
const skipBtn = $('#jy-skipscene');
function skipOn(v) { skipBtn.classList.toggle('on', v); skipBtn.tabIndex = v ? 0 : -1; skipBtn.setAttribute('aria-hidden', String(!v)); }
function skipScene() { if (!auto || auto.end < 600) return; const to = auto.pts[auto.pts.length - 1][1]; runPath([[0, sceneU == null ? U() : sceneU], [320, to]]); }
skipBtn.addEventListener('click', skipScene);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && auto && auto.end >= 3500) { e.preventDefault(); skipScene(); } });
function sceneAt(a, t) {
  if (t >= a.end) return a.pts[a.pts.length - 1][1];
  let k = 0; while (k < a.h.length - 1 && t > a.pts[k + 1][0]) k++;
  const s = clamp((t - a.pts[k][0]) / a.h[k]), s2 = s * s, s3 = s2 * s, y0 = a.pts[k][1], y1 = a.pts[k + 1][1], hk = a.h[k];
  return (2 * s3 - 3 * s2 + 1) * y0 + (s3 - 2 * s2 + s) * hk * a.m[k] + (-2 * s3 + 3 * s2) * y1 + (s3 - s2) * hk * a.m[k + 1];
}
// play a scene from u on: straight to its end, or through those of its steps still ahead, as one motion
function playScene([a, b, ms, , steps], u) {
  if (!steps) { runPath([[0, u], [(ms * (b - u)) / (b - a), b]]); return; }
  const ahead = steps.filter((st) => st[0] > u + 0.003), prev = steps[steps.indexOf(ahead[0]) - 1], from0 = prev ? prev[0] : a;
  if (!ahead.length) return;
  const pts = [[0, u]]; let t = 0;
  ahead.forEach(([to, msk], i) => { t += i === 0 ? (msk * (to - u)) / (to - from0) : msk; pts.push([t, to]); });
  runPath(pts);
}
function autoStep(now) {
  if (auto) {
    const t = now - auto.t0;
    sceneU = sceneAt(auto, t); scrollTo({ top: topFor(sceneU), behavior: 'instant' });
    if (t >= auto.end) { const u = auto.pts[auto.pts.length - 1][1]; hold = { u, t0: now }; lastU = u; auto = null; skipOn(false); stopT = now; }
  } else if (hold && ((now - hold.t0 > 450 && now - inputAt > 220) || now - hold.t0 > 1800)) { cue(hold.u >= CH.music[0]); hold = null; } // (at the lock screen the enter asks instead, under a chapter's words its button)
}
// a scene stops where it is, and the scroll is the visitor's again
function stopScene() {
  if (auto) { lastU = sceneU == null ? U() : sceneU; auto = null; skipOn(false); }
  hold = null; stopT = performance.now(); navUntil = 0;
}
// (the rest of the flick that started a scene is swallowed; a scroll back stops it)
const swallow = (e) => {
  if (!auto && !hold) return;
  const back = e.type === 'wheel' ? e.deltaY < -1 : !!e.touches[0] && e.touches[0].clientY - touchY > 2;
  if (back) { stopScene(); return; }
  inputAt = performance.now(); if (e.cancelable) e.preventDefault();
};
addEventListener('wheel', swallow, { passive: false });
addEventListener('touchmove', swallow, { passive: false });
// presenting (a shared screen, a meeting): the number keys 1 to 5 go straight to the chapters
addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,textarea,select,[contenteditable]') || !story.hidden) return;
  const n = '12345'.indexOf(e.key); if (n < 0) return;
  const a = $$('.jy-rail a[data-go]')[n]; if (a) { e.preventDefault(); a.click(); }
});
addEventListener('keydown', (e) => {
  if (!(auto || hold) || !SCROLL_KEYS.includes(e.key) || e.target.closest('input,textarea,select')) return;
  if (e.key === 'PageUp' || e.key === 'ArrowUp' || e.key === 'Home' || (e.key === ' ' && e.shiftKey)) stopScene(); else e.preventDefault();
});
addEventListener('scrollend', () => { if (navUntil && !auto) { navUntil = 0; lastU = U(); } });
addEventListener('scroll', () => {
  if (auto || !sized()) return;
  const u = U();
  if (hold) { if (Math.abs(u - hold.u) > 0.002) scrollTo({ top: topFor(hold.u), behavior: 'instant' }); return; }
  if (performance.now() < navUntil || frozenU != null) { lastU = u; if (u >= ENTER[1] - 0.01) entered = true; return; }
  if (u >= ENTER[1] - 0.01) entered = true;
  // (the phone turned over, the rest of that flick stops there and the enter is nudged; a new scroll goes in)
  if (!entered && u > FLIP[1] + 0.004) {
    if (lastU < FLIP[1] - 0.02) playScene(FLIP, Math.max(lastU, FLIP[0] + 0.001));
    else if (freshFrom(FLIP[1])) { entered = true; playScene(ENTER, u); }
    else { scrollTo({ top: topFor(FLIP[1]), behavior: 'instant' }); lastU = FLIP[1]; stopT = performance.now(); nudgeEnter(); }
    return;
  }
  // (at a chapter's words' end the scroll that got there stops, and the button is nudged; a new scroll from there goes
  // on, as the button does; going back from the next chapter is plain scrolling)
  { const zn = zoneOf(u); if (zn && zn.part === 'pass' && lastU <= readEnd(zn.k) + 0.02) {
    const r = readEnd(zn.k);
    if (freshFrom(r)) { goOn(); return; }
    scrollTo({ top: topFor(r), behavior: 'instant' }); lastU = r; stopT = performance.now(); nudgeGoOn(); return;
  } }
  cue(false);
  // only going on plays a scene (from wherever in it the visitor is); going back is plain scrolling
  if (u > lastU) for (const sc of scenes()) {
    const [a, b] = sc;
    if (sc === ENTER && !entered) continue;
    if (u > a && u < b) { playScene(sc, u); break; }
  }
  lastU = u;
}, { passive: true });
