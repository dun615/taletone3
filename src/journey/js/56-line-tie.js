/* ---------------- N4ML's line at the inquiry: once the visitor's story is sent, the line goes on to it ----------------
   Until then its end curls at the top of the form, not tied to anyone (52-line). When the inquiry is sent, the end runs
   on down the margin to the sentence that says so and goes once round it, a little tighter at the end, as it went round
   the case's cover; as the loop closes it takes on the CD light. It is drawn in 900ms on the page's ease-out while the
   sentence is already there; with reduced motion it is simply there, fading in. It is drawn again with the line
   whenever the page's size changes, and "listen again from the start" takes it away (30-inquiry). */
const TIE = { sent: false, t0: 0, s: null, lights: null, g: [] };
// (the page's ease-out, --tt-ease-out, as near as a curve in one line comes to it)
const tieEase = (t) => 1 - Math.pow(1 - t, 5);
const tieAt = () => (reduce ? 1 : tieEase(clamp((performance.now() - TIE.t0) / 900)));
function buildTie() {
  TIE.s = null; TIE.lights = null; TIE.g = [];
  const noteEl = $('#jy-note');
  if (!TIE.sent || !LINE.end || !noteEl || !noteEl.textContent) return;
  const range = document.createRange(); range.selectNodeContents(noteEl);
  const b = rectOf(range); if (!b.width) return;
  const { lane, narrow, W } = LINE, [ex, ey] = LINE.end;
  // the loop: round the sentence, passing its corners with room to spare (gap), clockwise from its left, ending a
  // little inside itself; tilted by no more than a couple of pixels at its ends, so it never cuts into the words
  const cx = b.left + b.width / 2, cy = b.top + atY() + b.height / 2, hw = b.width / 2, hh = b.height / 2, gap = narrow ? 7 : 9;
  const rx = Math.max(hw + 4, Math.min(hw * 1.2 + 10, Math.max(hw + 4, W - 8 - cx)));
  const ry = (hh + gap) / Math.sqrt(Math.max(0.2, 1 - (hw / rx) ** 2)), tilt = -Math.min(0.05, 2 / rx), loop = [];
  for (let k = 0; k <= 160; k++) {
    const t = k / 160, th = Math.PI + t * Math.PI * 2 * 1.08, f = 1.04 - 0.08 * t, dx = rx * f * Math.cos(th), dy = ry * f * Math.sin(th);
    loop.push([cx + dx * Math.cos(tilt) - dy * Math.sin(tilt), cy + dx * Math.sin(tilt) + dy * Math.cos(tilt)]);
  }
  // out of the curl and back to the lane, down the margin, then under and up into the loop's left
  const down = [], bridge = [], yA = ey + 70, yB = Math.max(yA, cy - (narrow ? 34 : 44));
  bez(down, [ex, ey], [ex + 6, ey + 28], [lane(yA) + 4, yA - 26], [lane(yA), yA]);
  for (let y = yA + 6; y <= yB; y += 6) down.push([lane(y), y]);
  const from = down[down.length - 1], to = loop[0];
  bez(bridge, from, [from[0], from[1] + 30], [to[0] - 4, to[1] + 40], to);
  // the margin under the words, the loop over the form (the near layer, as the case's cover's loop)
  const gT = mk('g', {}, thread), gN = mk('g', {}, nearSvg);
  const s = strand([[down, 'on', gT], [bridge, 'on', gN], [loop.slice(0, 141), 'on', gN], [loop.slice(140), 'out', gN]], narrow ? 1.9 : 2.3, '#141c30', null, gT);
  // the CD light under the loop: a soft glow along it and a few short runs of the light's lilac (under the pencil)
  const lights = gN.insertBefore(mk('g', {}, gN), gN.firstChild), dd = dOf(loop.slice(0, 141));
  mk('path', { d: dd, fill: 'none', stroke: '#a9b6ff', 'stroke-width': narrow ? 7 : 9, opacity: 0.26, 'stroke-linecap': 'round' }, lights);
  mk('path', { d: dd, fill: 'none', stroke: '#d0c7ff', 'stroke-width': narrow ? 3 : 3.6, opacity: 0.9, 'stroke-linecap': 'round', 'stroke-dasharray': '30 70 14 90 22 80', 'stroke-dashoffset': 21 }, lights);
  Object.assign(TIE, { s, lights, g: [gT, gN] });
  drawTie(tieAt());
  // (drawn again while it is still fading in, with reduced motion: the fade goes on from where it was)
  const e = performance.now() - TIE.t0;
  if (reduce && e < 200) fadeTie(e / 200, 200 - e);
}
function fadeTie(from, ms) { for (const g of TIE.g) g.animate([{ opacity: from }, { opacity: 1 }], { duration: ms, easing: 'ease-out' }); }
// drawn as far as k; the light comes on over the last few hundredths, as the loop closes
function drawTie(k) { if (!TIE.s) return; strandTo(TIE.s, k); TIE.lights.style.opacity = clamp((k - 0.96) / 0.04).toFixed(3); }
function tieTick() { if (!TIE.sent) return; const k = tieAt(); drawTie(k); if (k < 1) requestAnimationFrame(tieTick); }
onLayout.push(buildTie);
// (30-inquiry: the inquiry was sent; the page is drawn again at once, as the form has grown by its sentence)
function tieLine() {
  TIE.sent = true; TIE.t0 = -1e9; relayout(); TIE.t0 = performance.now();
  if (reduce) fadeTie(0, 200); else requestAnimationFrame(tieTick);
}
function untieLine() { TIE.sent = false; TIE.g.forEach((g) => g.remove()); TIE.s = null; TIE.g = []; }
