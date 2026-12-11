// The thread: the one line drawn as a thread is filmed. Far off it is a hair; close by a ribbon with two faces that
// turns over as it goes (its back paler), so its depth and its turning show; where a chapter's words are it is tied
// in a loop (a knot, seen from behind as the camera follows); from its head, as it runs and turns, flakes of graphite
// come off and drift away. (Its colour and how far it is drawn stay the worlds' own: 56-stage-scenery.)
// (how many times the ribbon turns over in a unit of the way, and how fast its turning runs along it; how wide a knot
// is and how much of the way it takes)
const TWIST = 0.62, TWIST_RUN = 0.12, KNOT_R = 0.3, KNOT_W = 0.34;
// where the knots are: two in each world's round (51-stage-loops), at the things its words belong to, so the pen ties
// one a few seconds after the words open and again later in the round (in the land the camera, a way behind the pen,
// sees each loop drawn and passes over it; in the sea, riding with the pen, it sees the head go round)
const KNOTS = [SET.land[0], SET.land[2], SET.sea[1], SET.sea[2], SET.space[1], SET.space[2]];
// a loop tied in the line: as the line passes the place it goes once round a ring across its way, eased in and out so
// it leaves the way it came
function knotOff(z) {
  for (const az of KNOTS) {
    const s = (z - az + KNOT_W) / (2 * KNOT_W); if (s <= 0 || s >= 1) continue;
    const th = s * s * (3 - 2 * s) * Math.PI * 2; return [KNOT_R * (Math.cos(th) - 1), -KNOT_R * Math.sin(th)];
  }
  return null;
}
const inKnot = (z) => KNOTS.some((az) => Math.abs(z - az) < KNOT_W);
const knotted = (P) => (P.knotted || (P.knotted = (z) => { const p = P(z), o = knotOff(z); return o ? [p[0] + o[0], p[1] + o[1], p[2]] : p; }));
// the line from its points ([screen point, z, width, alpha]): a band between its two edges, as wide as the line is
// thick there times how much of its face is turned to the camera; each run of one face filled (the back paler, and
// edged in pencil round) (far off, where the band is a hair, a run is one stroke along its middle)
function drawRibbon(pts, rgb) {
  const n = pts.length; if (n < 2) return;
  const L = new Array(n), R = new Array(n), F = new Array(n), HW = new Array(n), run = reduce ? 0 : T * TWIST_RUN;
  for (let i = 0; i < n; i++) {
    const a = pts[i > 0 ? i - 1 : 0][0], b = pts[i < n - 1 ? i + 1 : n - 1][0], q = pts[i][0];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.sqrt(tx * tx + ty * ty) || 1; tx /= m; ty /= m;
    const c = Math.cos((pts[i][1] * TWIST - run) * Math.PI * 2), hw = pts[i][2] * (0.16 + 1.05 * Math.abs(c));
    L[i] = [q[0] - ty * hw, q[1] + tx * hw]; R[i] = [q[0] + ty * hw, q[1] - tx * hw]; F[i] = c >= 0; HW[i] = hw;
  }
  const thin = (i) => pts[i][2] <= 1;
  for (let i0 = 0, i = 1; i <= n; i++) {
    if (i < n && F[i] === F[i0] && pts[i][3] === pts[i0][3] && thin(i) === thin(i0)) continue;
    const j = Math.min(i, n - 1), al = pts[i0][3], front = F[i0];
    if (al > 0 && j > i0) {
      ctx.strokeStyle = `rgba(${rgb},${(al * (front ? 0.95 : 0.6)).toFixed(3)})`;
      if (thin(i0)) {
        let w = 0; for (let k = i0; k <= j; k++) w += HW[k];
        ctx.lineWidth = Math.max(0.7, (2 * w) / (j - i0 + 1)); ctx.beginPath(); ctx.moveTo(pts[i0][0][0], pts[i0][0][1]);
        for (let k = i0 + 1; k <= j; k++) ctx.lineTo(pts[k][0][0], pts[k][0][1]); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(L[i0][0], L[i0][1]); for (let k = i0 + 1; k <= j; k++) ctx.lineTo(L[k][0], L[k][1]);
        for (let k = j; k >= i0; k--) ctx.lineTo(R[k][0], R[k][1]); ctx.closePath();
        ctx.fillStyle = `rgba(${rgb},${(al * (front ? 0.85 : 0.28)).toFixed(3)})`; ctx.fill();
        // (the back face, pale, is edged so the turn shows, with a crease across where it turns; the front is dark
        // enough on its own)
        if (!front) { ctx.lineWidth = 0.8; ctx.stroke(); }
      }
    }
    i0 = j;
  }
}
// flakes of graphite off the head: more the faster it runs and the sharper it turns; each drifts back from the way the
// head went, turning, and fades (none with reduced motion; where the head is is kept all the same, for the room's thread)
const flakes = []; let flakeTip = null, flakeAng = null, flakeAcc = 0;
function shed(tip) {
  if (reduce) { flakes.length = 0; flakeTip = tip; return; }
  if (flakeTip) {
    const dx = tip[0] - flakeTip[0], dy = tip[1] - flakeTip[1], d = Math.sqrt(dx * dx + dy * dy);
    if (d > 0.3 && d < 80) {
      const ang = Math.atan2(dy, dx), turn = flakeAng == null ? 0 : Math.abs(Math.atan2(Math.sin(ang - flakeAng), Math.cos(ang - flakeAng)));
      flakeAng = ang; flakeAcc += d * 0.035 + turn * 5;
      for (; flakeAcc >= 1 && flakes.length < 40; flakeAcc--) flakes.push({ x: tip[0], y: tip[1], vx: -dx * 2 + (Math.random() - 0.5) * 36, vy: -dy * 2 + (Math.random() - 0.5) * 36, a: Math.random() * Math.PI, t0: T, life: 0.5 + Math.random() * 0.8, l: 1.4 + Math.random() * 2.8 });
      flakeAcc = Math.min(flakeAcc, 1);
    }
  }
  flakeTip = tip;
}
function drawFlakes(rgb) {
  // (drawn in a few shades, each shade's flakes as one path)
  const by = [[], [], [], [], [], []];
  for (let i = flakes.length - 1; i >= 0; i--) {
    const f = flakes[i], age = T - f.t0; if (age < 0 || age > f.life) { flakes.splice(i, 1); continue; }
    const x = f.x + f.vx * age, y = f.y + f.vy * age + 14 * age * age, r = f.a + age * 4, k = Math.min(5, Math.floor((1 - age / f.life) * 6));
    by[k].push(x, y, x + Math.cos(r) * f.l, y + Math.sin(r) * f.l);
  }
  ctx.lineWidth = 1;
  for (let k = 0; k < 6; k++) {
    const q = by[k]; if (!q.length) continue;
    ctx.strokeStyle = `rgba(${rgb},${((0.55 * (k + 0.5)) / 6).toFixed(3)})`; ctx.beginPath();
    for (let i = 0; i < q.length; i += 4) { ctx.moveTo(q[i], q[i + 1]); ctx.lineTo(q[i + 2], q[i + 3]); }
    ctx.stroke();
  }
}
// The room's thread, on the sheet of ink the words lie on: as a chapter's words open, the thread comes from the pen in
// the world beside them, goes once round the words (loosely, as a hand circles something on a page), and turns in at
// the end to tie a loop round the way on, so the eye is led from the world to the words and on to the next step; as
// the words close it runs off along itself, its start first. It boils with the pencil and is drawn on its own canvas
// over the sheet (#jy-lasso): light on the sheet, in ink over the paper.
const lassoCv = $('#jy-lasso'), lctx = lassoCv && lassoCv.getContext('2d');
let lassoShown = false, lassoT0 = -1e9, lassoT1 = -1e9, lassoRoom = -1, lassoG = null, goOnT0 = -1e9, lassoDrawn = false, lassoFrom = null, lassoKey = '';
const hashL = (i, s) => { let h = Math.imul(i | 0, 374761393) ^ Math.imul(s | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 - 0.5; };
// the way the thread goes, as points every few px: in from the pen, round the room clockwise from the middle of its
// left side to its foot's left corner, then in to the way on and once round it
function lassoPath(r, g, from, room) {
  const pts = [], add = (x, y) => { const l = pts[pts.length - 1]; if (!l || Math.abs(x - l[0]) + Math.abs(y - l[1]) > 2) pts.push([x, y]); };
  const m = NARROW ? (W < 700 ? 4 : 12) : 22, x0 = r.x - m, y0 = r.y - m, x1 = r.x + r.w + m, y1 = r.y + r.h + m, cr = Math.min(52, (x1 - x0) / 3, (y1 - y0) / 3), ym = (y0 + y1) / 2;
  const curve = (a, b, c, d, n) => { for (let i = 1; i <= n; i++) { const s = i / n, k = 1 - s; add(k * k * k * a[0] + 3 * k * k * s * b[0] + 3 * k * s * s * c[0] + s * s * s * d[0], k * k * k * a[1] + 3 * k * k * s * b[1] + 3 * k * s * s * c[1] + s * s * s * d[1]); } };
  const line = (a, b) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let i = 1; i <= n; i++) add(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)); };
  const arc = (cx, cy, rad, a0, a1) => { const n = Math.max(3, Math.ceil((Math.abs(a1 - a0) * rad) / 6)); for (let i = 1; i <= n; i++) { const a = lerp(a0, a1, i / n); add(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } };
  // (in from the pen, arriving at the left side going up; where the pen is out of sight, it starts on that side. On a
  // phone the world is above the words (59-stage-spread): there it swings down from the pen and lies onto the top going
  // right, clear of the room's name)
  const fromAbove = NARROW && from && from[1] < y0 - 8;
  if (fromAbove) {
    const xs = x0 + cr + 16, d0 = Math.max(24, (y0 - from[1]) * 0.7);
    pts.push([from[0], from[1]]);
    curve(from, [from[0], from[1] + d0], [xs - 70, y0], [xs, y0], Math.ceil(Math.hypot(from[0] - xs, from[1] - y0) / 5));
  } else if (from) {
    pts.push([from[0], from[1]]);
    const d0 = Math.max(60, Math.hypot(from[0] - x0, from[1] - ym) * 0.45);
    curve(from, [from[0] + (x0 - from[0]) * 0.2, from[1] + d0 * 0.6], [x0, ym + d0], [x0, ym], Math.ceil(d0 / 5));
  } else pts.push([x0, ym]);
  if (!fromAbove) { line([x0, ym], [x0, y0 + cr]); arc(x0 + cr, y0 + cr, cr, Math.PI, Math.PI * 1.5); }
  line([fromAbove ? x0 + cr + 16 : x0 + cr, y0], [x1 - cr, y0]); arc(x1 - cr, y0 + cr, cr, -Math.PI / 2, 0);
  line([x1, y0 + cr], [x1, y1 - cr]); arc(x1 - cr, y1 - cr, cr, 0, Math.PI / 2);
  line([x1 - cr, y1], [x0 + cr, y1]); arc(x0 + cr, y1 - cr, cr, Math.PI / 2, Math.PI * 0.95);
  const loopEnd = pts.length; let loopL = 0;
  if (g) {
    // (in to the way on, and once round it and a little more, its end turned out)
    const gx = g.x + g.w / 2, gy = g.y + g.h / 2, rx = g.w / 2 + 12, ry = g.h / 2 + 10, last = pts[pts.length - 1];
    curve(last, [last[0], last[1] - 30], [g.x - 26, gy + 26], [gx - rx, gy], 14);
    for (let i = 1, n = 48; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI * 2.25; add(gx + Math.cos(a) * rx * (1 - i / n * 0.08), gy + Math.sin(a) * ry * (1 - i / n * 0.08)); }
  }
  // (a hand's circle is never true: the thread swells out and in a little along its way, the same each time this room
  // is drawn)
  const ph1 = room * 1.7 + 0.4, ph2 = room * 2.9 + 1.1, out = [];
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (i === loopEnd - 1) loopL = s;
    const wob = i < loopEnd && i > 0 ? 4.5 * Math.sin(s / 140 + ph1) + 2.5 * Math.sin(s / 61 + ph2) : 0;
    out.push([pts[i][0] - (dy / n) * wob, pts[i][1] + (dx / n) * wob, s]);
  }
  out.loopL = loopL || s; return out;
}
function drawLasso() {
  if (!lctx) return;
  const now = performance.now() / 1000, show = !!roomRect && roomEl.classList.contains('on');
  if (show !== lassoShown) { lassoShown = show; if (show) { if (now - lassoT1 > 0.7 || roomOf !== lassoRoom) lassoT0 = now; lassoRoom = roomOf; } else lassoT1 = now; }
  const closing = !show, e = closing ? ease((now - lassoT1) / 0.7) : 0;
  // (gone: its canvas is hidden, so there is no layer to put together over the page)
  if ((closing && e >= 1) || !roomRect) { if (lassoDrawn) { lassoCv.style.visibility = 'hidden'; lassoDrawn = false; lassoKey = ''; lassoFrom = null; } return; }
  // (the way on keeps its loop while the thread runs off; it is tied once the way on shows, after the round is drawn)
  if (show) { const g = goOnRect && goOnOn ? goOnRect : null; if (g && !lassoG) goOnT0 = now; lassoG = g; }
  // (where it comes in from follows the pen while the world turns aside (59-stage-spread), then is kept while it stays,
  // so it does not follow the pen about)
  if (now - lassoT0 < 1.2 || lassoFrom === null) lassoFrom = flakeTip && flakeTip[0] > 0 && flakeTip[0] < W && flakeTip[1] > 0 && flakeTip[1] < H ? flakeTip.slice() : 0;
  const P = lassoPath(roomRect, lassoG, lassoFrom || null, lassoRoom), Ltot = P[P.length - 1][2], Lr = P.loopL;
  // (drawn in at a hand's pace, faster for a short way; with reduced motion all at once)
  const dur = clamp(Lr / 1500, 0.9, 1.7), p = reduce ? 1 : ease((now - lassoT0) / dur), tie = reduce ? 1 : ease((now - Math.max(goOnT0, lassoT0 + dur)) / 0.6);
  const sA = Ltot * e, sB = p < 1 ? Lr * p : Lr + (Ltot - Lr) * tie;
  const seed = reduce ? 0 : Math.floor(T * 8), A = reduce ? clamp((now - lassoT0) / 0.25) * (1 - e) : 1;
  // (drawn again only when something in it has changed: while it is drawn in or runs off, as the pencil boils, or as
  // the room or the way on moves)
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const q of P) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
  x0 = Math.floor(x0 - 8); y0 = Math.floor(y0 - 8);
  const key = [sA, sB, seed, A, x0, y0, x1, y1, DPR].join();
  if (key === lassoKey) return; lassoKey = key;
  // (its canvas only as large as its way, moved to where that is; made anew only when it must be much larger or smaller)
  const cw = Math.ceil(((x1 + 8 - x0) * DPR) / 128) * 128, ch = Math.ceil(((y1 + 8 - y0) * DPR) / 128) * 128;
  if (lassoCv.width < cw || lassoCv.height < ch || lassoCv.width > cw * 1.6 || lassoCv.height > ch * 1.6) { lassoCv.width = cw; lassoCv.height = ch; lassoCv.style.width = cw / DPR + 'px'; lassoCv.style.height = ch / DPR + 'px'; }
  lassoCv.style.transform = `translate(${x0}px,${y0}px)`;
  lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, lassoCv.width, lassoCv.height);
  if (!lassoDrawn) { lassoCv.style.visibility = 'visible'; lassoDrawn = true; }
  if (sB <= sA) return;
  lctx.setTransform(DPR, 0, 0, DPR, -x0 * DPR, -y0 * DPR);
  // (the thread a little wider and narrower as it turns, and boiling with the pencil; a fainter second stroke beside it
  // gives it the pencil's grain)
  // (light on the sheet of ink, in the paper's ink where it comes in over the paper: 59-stage-spread)
  const onSheet = (q) => (NARROW ? q[1] : q[0]) > sheetEdge, col = (s, al) => (s ? `rgba(254,254,254,${(al * A).toFixed(3)})` : `rgba(${INK},${(al * A * 0.85).toFixed(3)})`);
  for (const [off, al, wk] of [[0, 0.9, 1], [0.8, 0.32, 0.45]]) {
    let w0 = -1, s0 = null; lctx.lineCap = 'round'; lctx.lineJoin = 'round';
    for (let i = 1; i < P.length; i++) {
      if (P[i][2] < sA) continue; if (P[i - 1][2] > sB) break;
      const w = Math.round((1 + 1.2 * Math.abs(Math.cos(P[i][2] / 55))) * wk * 4) / 4, s = onSheet(P[i]);
      if (w !== w0 || s !== s0) { if (w0 > 0) lctx.stroke(); lctx.lineWidth = w; lctx.strokeStyle = col(s, al); lctx.beginPath(); const q = P[i - 1]; lctx.moveTo(q[0] + off + hashL(i - 1, seed) * 1.4, q[1] + off + hashL(i + 7, seed) * 1.4); w0 = w; s0 = s; }
      const q = P[i]; lctx.lineTo(q[0] + off + hashL(i, seed) * 1.4, q[1] + off + hashL(i + 8, seed) * 1.4);
    }
    if (w0 > 0) lctx.stroke();
  }
  // (the needle at its head while it is drawn)
  if (p < 1 && !closing) { const i = P.findIndex((q) => q[2] >= sB), q = P[i < 0 ? P.length - 1 : i]; lctx.fillStyle = col(onSheet(q), 1); lctx.beginPath(); lctx.arc(q[0], q[1], 2.4, 0, Math.PI * 2); lctx.fill(); }
}
// the thread passing close in front, as the visitor goes into a phone's glass: one wide ribbon sweeps across the view
// as the next world fills it, so the cut is made behind the thread (q from 0 to 1 over the way in; none with reduced
// motion)
function passOver(q, A) {
  if (reduce || q <= 0 || q >= 1) return;
  const al = Math.sin(Math.PI * q) * A; if (al <= 0.01) return;
  const d = Math.hypot(W, H), off = lerp(0.62, -0.62, ease(q)) * d, nx = -0.6, ny = -0.8;
  const a = [-0.15 * W, 1.12 * H], b = [0.32 * W, 0.42 * H], c = [0.62 * W, 0.98 * H], e = [1.18 * W, -0.1 * H], pts = [];
  for (let i = 0; i <= 40; i++) {
    const s = i / 40, k = 1 - s, x = k * k * k * a[0] + 3 * k * k * s * b[0] + 3 * k * s * s * c[0] + s * s * s * e[0], y = k * k * k * a[1] + 3 * k * k * s * b[1] + 3 * k * s * s * c[1] + s * s * s * e[1];
    pts.push([[x + nx * off, y + ny * off], s * 1.6 + q * 0.9, (14 + 22 * Math.sin(Math.PI * s)) * Math.max(1, PZ), Math.round(al * 20) / 20]);
  }
  drawRibbon(pts, INK);
}
