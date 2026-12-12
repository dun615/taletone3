/* ---------------- the hand: every line on the page is drawn in pencil ----------------
   Made of geometry only (no filter): a pencil follows a path a little to one side of it, drifting slowly and
   trembling a little; a stroke is laid in pieces that overlap and thin out at their ends, as a hand lifts and sets
   down again; graphite on paper with a tooth breaks a stroke into short runs (a dash pattern); where the hand went
   fast, a few short strokes stand beside the line. The noise has a seed, so the same lines are drawn every time. */
const SVG_NS = 'http://www.w3.org/2000/svg';
let penDefs = null, penGid = 0;
function noise(n) { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
function wob(x, sd) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(noise(i + sd * 57.3), noise(i + 1 + sd * 57.3), u) * 2 - 1; }
const dOf = (P) => 'M' + P.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L');
function mk(tag, attrs, parent) { const e = document.createElementNS(SVG_NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }
// a cubic curve as points
function bez(out, a, b, c, d) { for (let i = 0; i <= 24; i++) { const s = i / 24, k = 1 - s; out.push([k * k * k * a[0] + 3 * k * k * s * b[0] + 3 * k * s * s * c[0] + s * s * s * d[0], k * k * k * a[1] + 3 * k * k * s * b[1] + 3 * k * s * s * c[1] + s * s * s * d[1]]); } }
// a colour along a stroke: its stops (offset, colour, opacity), in the page's own coordinates
function gradStops(x1, y1, x2, y2, stops, tag) {
  const id = 'jy-g' + penGid++, g = mk('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1) }, penDefs);
  stops.forEach(([o, c, a]) => mk('stop', Object.assign({ offset: o, 'stop-color': c, 'stop-opacity': a }, tag ? { 'data-c': tag } : {}), g));
  return `url(#${id})`;
}
// a pencil following a path: a slow drift and a small tremor, to one side of where it should be; at its end the hand
// may flick away (flick: how far)
function hand(P, sd, amp, flick = 0) {
  const out = [], n = P.length; let s = 0;
  for (let i = 0; i < n; i++) {
    if (i) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
    const end = flick ? flick * Math.pow(Math.max(0, (i - (n - 7)) / 6), 2) : 0;
    const d = amp * (wob(s / 130, sd) + 0.25 * wob(s / 11, sd + 7)) + 0.35 * wob(s / 2.5, sd + 3) + end;
    out.push([P[i][0] - ty / tl * d, P[i][1] + tx / tl * d]);
  }
  return out;
}
// graphite on paper with a tooth: a stroke breaks into many short runs (one pattern for each of a line's strokes)
const GRAIN = ['3 .6 1.2 .5 5 .8 .8 .6 2 .5', '2 .9 4 .7 1 1.1 3 .8', '5 1.4 1.5 1 2.5 1.6 .7 1.2', '1.6 1.5 3 1.2 .8 1.7 2.2 1.4'];
// N4ML's line: four strokes over one another (one firm, three lighter and wider of the mark, two of them broken), each
// laid in pieces of 30 to 94 points that overlap and thin out at their ends; its colour is the ground's at each piece
// (colourAt: chalk in the dark, graphite on paper)
function pencilMain(P, colourAt, narrow, parent) {
  const S = [{ w: narrow ? 2 : 2.7, o: 0.92, j: 1.6 }, { w: narrow ? 1.3 : 1.7, o: 0.7, j: narrow ? 3 : 4.4 }, { w: narrow ? 1 : 1.3, o: 0.56, j: narrow ? 4 : 6.2, gappy: true }, { w: 1, o: 0.42, j: narrow ? 5 : 8.4, gappy: true }];
  S.forEach((st, n) => {
    const Q = hand(P, 11 + n * 5, st.j); let i = 0, piece = 0;
    while (i < Q.length - 2) {
      const j = Math.min(Q.length - 1, i + 30 + Math.floor(noise(n * 91 + piece * 7.3) * 64)), seg = hand(Q.slice(Math.max(0, i - 4), j + 1), piece * 1.7 + n, 0, (noise(piece * 2.3 + n * 5) - 0.5) * 9);
      if (!(st.gappy && noise(piece * 3.1 + n) < 0.35) && seg.length > 2) {
        const y0 = seg[0][1], y1 = seg[seg.length - 1][1], col = colourAt((y0 + y1) / 2), o = st.o * (0.75 + 0.25 * noise(piece * 5.7 + n * 2)), e = Math.min(0.2, 18 / Math.abs(y1 - y0 + 1));
        const short = Math.abs(y1 - y0) < 40, paint = short ? col : gradStops(0, y0, 0, y1, [[0, col, 0], [e, col, o], [1 - e, col, o], [1, col, 0]]);
        mk('path', { d: dOf(seg), fill: 'none', stroke: paint, opacity: short ? o.toFixed(2) : 1, 'stroke-width': (st.w * (0.7 + 0.6 * noise(piece * 1.9 + n))).toFixed(2), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': GRAIN[n] }, parent);
        // now and then, where the hand went fast, a few short strokes beside the line
        if (n === 0 && noise(piece * 4.1) < 0.4) {
          const m = seg[Math.floor(seg.length * 0.6)], side = noise(piece) < 0.5 ? -1 : 1;
          for (let k = 0; k < 4; k++) { const hx = m[0] + side * (7 + k * 3.2), hy = m[1] + k * 5.5, L = 7 + noise(piece + k) * 11; mk('path', { d: `M${hx.toFixed(1)} ${hy.toFixed(1)}L${(hx + side * L).toFixed(1)} ${(hy + L * 0.42).toFixed(1)}`, stroke: col, 'stroke-width': 0.8, opacity: 0.42, 'stroke-linecap': 'round' }, parent); }
        }
      }
      i = j; piece++;
    }
  });
}
// a ring drawn by hand: a little more than once round, not quite closing on itself (turns and shrink make a spiral:
// a record's groove)
function sketchRing(x, y, r, sd, col, w, parent, turns = 1.32, shrink = 4) {
  const P = [], a0 = noise(sd) * Math.PI * 2, n = Math.max(72, Math.round(turns * 64));
  for (let k = 0; k <= n; k++) { const t = k / n, th = a0 + t * Math.PI * 2 * turns, rr = r * (1 + 0.07 * wob(t * 5 * turns, sd)) - t * shrink; P.push([x + rr * Math.cos(th) + t * 2, y + rr * Math.sin(th) * 0.93]); }
  mk('path', { d: dOf(P), fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-dasharray': GRAIN[0] }, parent);
  mk('path', { d: dOf(hand(P, sd + 4, 1.1)), fill: 'none', stroke: col, 'stroke-width': (w * 0.5).toFixed(2), opacity: 0.45, 'stroke-linecap': 'round' }, parent);
}
// a stroke that is drawn as it is reached (its dash offset): the length it has, and where it has got to
function drawable(P, stroke, w, parent, tag) {
  const p = mk('path', Object.assign({ d: dOf(P), fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, tag ? { 'data-c': tag } : {}), parent);
  const L = p.getTotalLength(); p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = L; p._L = L; return p;
}
// someone's line, in coloured pencil: a firm stroke and two light ones beside it, drawn part after part. A part is
// [points, how its colour runs ('in' from nothing, 'out' to nothing, or 'on'), the layer it is drawn on]; tag names
// the work, so its colour can come later (52-line: recolour)
function strand(parts, w, colour, tag, layer) {
  const ps = parts.map(([P, run, onLayer], k) => {
    const a = P[0], b = P[P.length - 1];
    const paint = run === 'on' ? colour : gradStops(a[0], a[1], b[0], b[1], run === 'in' ? [[0, colour, 0], [1, colour, 1]] : [[0, colour, 1], [1, colour, 0]], tag);
    const into = onLayer || layer, sd = penGid * 3 + k;
    const x = drawable(hand(P, 3 + sd, 0.8), paint, w, into, run === 'on' ? tag : null), y = drawable(hand(P, 9 + sd, 2.8), paint, w * 0.6, into, run === 'on' ? tag : null), z = drawable(hand(P, 15 + sd, 4.2), paint, w * 0.45, into, run === 'on' ? tag : null);
    y.style.opacity = 0.55; z.style.opacity = 0.35;
    return { x, y, z, L: x._L };
  });
  return { ps, L: ps.reduce((s, p) => s + p.L, 0) };
}
// a strand drawn as far as k (0 to 1) of its whole length; a featured work's light comes on near its end
function strandTo(s, k) {
  let left = k * s.L;
  for (const p of s.ps) { const d = clamp(left / p.L); p.x.style.strokeDashoffset = p.x._L * (1 - d); p.y.style.strokeDashoffset = p.y._L * (1 - d); p.z.style.strokeDashoffset = p.z._L * (1 - d); left -= p.L; }
  if (s.lights) s.lights.style.opacity = clamp((k - s.lightAt) / 0.2);
}
