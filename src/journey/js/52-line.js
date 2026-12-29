/* ---------------- N4ML's line: where it runs down the page ----------------
   It comes down out of the dark at the start, lit, and passes through the daybreak into graphite on paper. It passes
   each chapter's number (a ring by the chapter's name; the first, in the dark, sits in a record's groove). Where
   someone's story comes to it (the case, and the first work of each row of the gallery), their line comes out of the
   cover, the two twist into one for a while (the song) and theirs goes on its way, fading; around the case's cover it
   first goes once round, and with the case and a featured work N4ML's line takes on colour in short runs of light. The approach shows the same meeting once, slowly:
   alongside (TALE), crossing (TONE), twisted (MUSIC). At the inquiry its end curls, not tied to anyone yet (until a
   story is sent: 56-line-tie).
   Drawn again whenever the page's size or content changes (onLayout); 54-line-draw shows it as it is reached. */
const thread = $('#jy-thread'), nearSvg = $('#jy-near'), groovesSvg = $('#jy-grooves');
let LINE = { main: null, strands: [] };
function buildLine() {
  const homeCt = $('#home .jy-ct'), formEl = $('#jy-form');
  if (!homeCt || !formEl) return;
  const prevFirstAt = LINE.firstAt;
  // (the old drawing must not hold the page open while the page is measured)
  thread.setAttribute('height', 0); nearSvg.setAttribute('height', 0);
  // (the page's size from its own box: under the frame's scale the root's clientWidth and scrollHeight come in the screen's units)
  const page = rectOf(document.documentElement), W = Math.round(page.width), H = Math.round(page.height), narrow = narrowNow();
  const laneX = narrow ? (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--jy-lane')) || 22) : rectOf(homeCt).left;
  for (const s of [thread, nearSvg]) { s.setAttribute('width', W); s.setAttribute('height', H); s.setAttribute('viewBox', `0 0 ${W} ${H}`); }
  thread.textContent = ''; nearSvg.textContent = ''; penGid = 0;
  penDefs = mk('defs', {}, thread);
  const bloom = mk('filter', { id: 'jy-bloom', x: '-400%', y: '-5%', width: '900%', height: '110%' }, penDefs); mk('feGaussianBlur', { stdDeviation: 6 }, bloom);
  const heroEnd = night.end, dawnH = night.dawn;
  const amp = narrow ? 3 : 12, tw = narrow ? 4 : 5;
  const lane = (y) => laneX + amp * Math.sin(y / 300);
  const yEnd = topOf(formEl) + 70;
  // where stories come to it: the approach (its three steps), then each work in view, the case first
  const meet = [];
  const steps = $$('.jy-step');
  if (steps.length === 3) { const s = steps.map((e) => topOf(e) + e.offsetHeight / 2); meet.push({ kind: 'approach', s, a: s[0] - 160, b: s[2] + 150, c: '#3b4fb8' }); }
  const caseCover = $('.jy-ccover'), galLeft = rectOf($('#jy-works')).left;
  // (in the gallery only the square at the left of each row: the others' lines would run under their neighbours)
  const firsts = $$('#jy-works .jy-wk:not([hidden]):not(.jy-trk) img[data-work]').filter((img) => Math.abs(rectOf(img).left - galLeft) < 2);
  [caseCover, ...firsts].filter(Boolean).forEach((img) => {
    const slug = img.dataset.work, round = img === caseCover, pin = !round && !!img.closest('.pin'), c = coverColours[slug] || '#c4c6cc';
    const r = rectOf(img), cy = topOf(img) + r.height / 2;
    if (pin) meet.push({ kind: 'work', slug, a: cy - 6, b: cy + (narrow ? 120 : 150), turns: 5, c, from: [r.left - 10, cy], lit: true });
    else if (round) {
      // once round the cover, a little tighter at the end than at the start, so it reads as a line gone round, not a ring
      const cx = r.left + r.width / 2, gap = narrow ? 10 : 16, rx = r.width / 2 + gap, ry = r.height / 2 + gap, tilt = -0.08, te = 3 * Math.PI - 0.55, ts = te - 2 * Math.PI * 1.12, loop = [];
      for (let k = 0; k <= 140; k++) { const t = k / 140, th = ts + (te - ts) * t, f = 1.07 - 0.07 * t, dx = rx * f * Math.cos(th), dy = ry * f * Math.sin(th); loop.push([cx + dx * Math.cos(tilt) - dy * Math.sin(tilt), cy + dx * Math.sin(tilt) + dy * Math.cos(tilt)]); }
      const a = loop[loop.length - 1][1] + 14;
      meet.push({ kind: 'work', slug, loop, a, b: a + (narrow ? 120 : 150), turns: 5, c, lit: true });
    } else meet.push({ kind: 'work', slug, a: cy - 6, b: cy + 70, turns: 3, c, from: [r.left - 10, cy] });
  });
  // an album opened in the record (46-album): once round it and its tracks, in the gaps between the squares, in its
  // cover's colour, a little past where it began
  const run = albumOpen && albumOpen.li.isConnected ? [albumOpen.li, ...albumOpen.items] : null;
  let albumRing = null;
  if (run) {
    const rows = [];
    for (const e of run) {
      const r = rectOf(e), t = topOf(e), row = rows.find((q) => Math.abs(q.t - t) < 2);
      if (row) { row.l = Math.min(row.l, r.left); row.r = Math.max(row.r, r.right); } else rows.push({ t, b: t + r.height, l: r.left, r: r.right });
    }
    const o = parseFloat(getComputedStyle($('#jy-works')).rowGap) / 2 || 2, C = [];
    rows.forEach((q) => C.push([q.r + o, q.t - o], [q.r + o, q.b + o]));
    for (let i = rows.length - 1; i >= 0; i--) C.push([rows[i].l - o, rows[i].b + o], [rows[i].l - o, rows[i].t - o]);
    // (from its top left, corners a little round as a hand goes round them, and on along the top past the start)
    C.unshift(C.pop());
    const past = Math.min(60, (rows[0].r - rows[0].l) * 0.4);
    let Q = [...C, C[0], [C[0][0] + past, C[0][1]]];
    // (no point twice or in a straight run; then each corner round over a short reach, not cutting into a cover)
    Q = Q.filter((q, k) => !k || Math.hypot(q[0] - Q[k - 1][0], q[1] - Q[k - 1][1]) > 0.5);
    Q = Q.filter((q, k) => !k || k === Q.length - 1 || Math.abs((q[0] - Q[k - 1][0]) * (Q[k + 1][1] - q[1]) - (q[1] - Q[k - 1][1]) * (Q[k + 1][0] - q[0])) > 0.5);
    { const cornerR = narrow ? 9 : 14, S = [Q[0]];
      for (let k = 1; k < Q.length - 1; k++) {
        const [a, v, b] = [Q[k - 1], Q[k], Q[k + 1]], la = Math.hypot(v[0] - a[0], v[1] - a[1]), lb = Math.hypot(b[0] - v[0], b[1] - v[1]), r = Math.min(cornerR, la / 2, lb / 2);
        const p0 = [v[0] + (a[0] - v[0]) * r / la, v[1] + (a[1] - v[1]) * r / la], p1 = [v[0] + (b[0] - v[0]) * r / lb, v[1] + (b[1] - v[1]) * r / lb];
        for (let j = 0; j <= 6; j++) { const t = j / 6, u = 1 - t; S.push([u * u * p0[0] + 2 * u * t * v[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * v[1] + t * t * p1[1]]); }
      }
      S.push(Q[Q.length - 1]); Q = S; }
    const D = [];
    for (let k = 0; k < Q.length - 1; k++) { const [a, b] = [Q[k], Q[k + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let j = 0; j < n; j++) D.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); }
    D.push(Q[Q.length - 1]);
    albumRing = { P: D, slug: albumOpen.slug };
  }
  // N4ML's line, from the top of the page down to the inquiry; it moves aside a little in each twist, as the other does
  const P = [];
  for (let y = 0; y <= yEnd; y += 6) {
    let x = lane(y);
    for (const q of meet) if (y > q.a && y < q.b) {
      if (q.kind === 'work') { const t = (y - q.a) / (q.b - q.a); x += tw * Math.sin(t * Math.PI * 2 * q.turns) * Math.sin(Math.PI * t); }
      else if (y > q.s[2] + 40) x += tw * Math.sin((y - q.s[2] - 40) / 9) * Math.min(1, (q.b - y) / 40);
    }
    P.push([x, y]);
  }
  // its loose end curls in on itself
  { const [x0, y0] = P[P.length - 1], R0 = narrow ? 11 : 16, cx = x0 + R0;
    for (let k = 1; k <= 90; k++) { const t = k / 90, th = Math.PI - t * Math.PI * 2 * 1.55, R = R0 * (1 - 0.72 * t); P.push([cx + R * Math.cos(th), y0 + R0 * 0.2 * t + R * Math.sin(th)]); } }
  // chalk in the dark (a soft light round it), graphite once day has come; shown as far as it has been drawn (#jy-reveal)
  const cr = mk('rect', { x: -60, y: 0, width: W + 120, height: 0 }, mk('clipPath', { id: 'jy-reveal' }, penDefs));
  const main = mk('g', { 'clip-path': 'url(#jy-reveal)' }, thread);
  mk('path', { d: dOf(P.filter((p) => p[1] <= heroEnd + dawnH * 0.6)), fill: 'none', stroke: gradStops(0, heroEnd - 60, 0, heroEnd + dawnH * 0.6, [[0, '#8a9cff', 0.8], [1, '#8a9cff', 0]]), 'stroke-width': narrow ? 6 : 8, filter: 'url(#jy-bloom)' }, main);
  const CHALK = [233, 237, 255], GRAPHITE = [20, 28, 48];
  const colourAt = (y) => { const t = clamp((y - heroEnd + 30) / (dawnH * 0.72)); return `rgb(${CHALK.map((v, k) => Math.round(lerp(v, GRAPHITE[k], t))).join(',')})`; };
  pencilMain(P, colourAt, narrow, main);
  // the others' lines
  const strands = [];
  for (const q of meet) {
    const body = [], tail = [];
    if (q.kind === 'work') {
      const ax = lane(q.a), bx = lane(q.b), parts = [];
      if (q.loop) {
        const L = q.loop, E = L[L.length - 1], F = L[L.length - 4], dx = E[0] - F[0], dy = E[1] - F[1], dl = Math.hypot(dx, dy) || 1, bridge = [];
        bez(bridge, E, [E[0] + dx / dl * 40, E[1] + dy / dl * 40], [ax + 34, q.a - 6], [ax, q.a]);
        parts.push([L.slice(0, 18), 'in', nearSvg], [L.slice(17), 'on', nearSvg], [bridge, 'on', nearSvg]);
      } else { const [fx, fy] = q.from; bez(body, [fx, fy], [lerp(fx, ax, 0.45), fy], [ax + 18, q.a - 2], [ax, q.a]); }
      for (let y = q.a; y <= q.b; y += 3) { const t = (y - q.a) / (q.b - q.a); body.push([lane(y) - tw * Math.sin(t * Math.PI * 2 * q.turns) * Math.sin(Math.PI * t), y]); }
      const ex = bx - (narrow ? 16 : 34), ey = q.b + (narrow ? 34 : 52);
      bez(tail, [bx, q.b], [bx - 2, q.b + 14], [lerp(bx, ex, 0.5), ey - 8], [ex, ey]);
      parts.push([body, 'on'], [tail, 'out']);
      const top = q.loop ? Math.min(...q.loop.map((p) => p[1])) : q.a, st = strand(parts, narrow ? 1.8 : 2, q.c, q.slug, thread);
      // where the case's or a featured work's line and N4ML's twist, the pencil line takes on colour, in short runs of
      // light, with a few quick strokes beside it where the hand went fast
      if (q.lit) {
        const g = mk('g', {}, thread), dd = dOf(P.filter((p) => p[1] >= q.a && p[1] <= q.b));
        mk('path', { d: dd, fill: 'none', stroke: q.c, 'data-c': q.slug, 'stroke-width': narrow ? 7 : 10, opacity: 0.22, 'stroke-linecap': 'round', 'stroke-dasharray': '16 22 7 28 24 14 5 30' }, g);
        mk('path', { d: dd, fill: 'none', stroke: q.c, 'data-c': q.slug, 'stroke-width': narrow ? 2.8 : 3.6, 'stroke-linecap': 'round', 'stroke-dasharray': '16 22 7 28 24 14 5 30' }, g);
        mk('path', { d: dd, fill: 'none', stroke: '#a9b6ff', 'stroke-width': narrow ? 2.4 : 3, 'stroke-linecap': 'round', 'stroke-dasharray': '6 40 12 34 4 46', 'stroke-dashoffset': 21 }, g);
        for (let k = 0; k < 4; k++) { const hx = ax - 14 - k * 4.5, hy = q.a + 10 + k * 5, L = 10 + noise(k + q.a) * 14; mk('path', { d: `M${hx.toFixed(1)} ${hy.toFixed(1)}L${(hx - L).toFixed(1)} ${(hy + L * 0.36).toFixed(1)}`, stroke: '#141c30', 'stroke-width': 0.9, opacity: 0.5, 'stroke-linecap': 'round' }, g); }
        g.style.opacity = 0; st.lights = g; st.lightAt = q.loop ? (st.ps[0].L + st.ps[1].L + st.ps[2].L) / st.L : 0.25;
      }
      strands.push({ s: st, a: top - screenH() * 0.12, span: q.loop ? 560 : q.lit ? 400 : 300 });
    } else {
      const s = q.s, off = narrow ? 12 : 24, head = [];
      for (let y = q.a; y <= s[0]; y += 4) head.push([lane(y) + off, y]);
      for (let y = s[0]; y <= s[1]; y += 4) body.push([lane(y) + off, y]);
      for (let y = s[1]; y <= s[2]; y += 4) { const t = (y - s[1]) / (s[2] - s[1]); body.push([lane(y) + off * Math.cos(Math.PI * t), y]); }
      for (let y = s[2]; y <= s[2] + 40; y += 3) { const u = (y - s[2]) / 40; body.push([lane(y) - off * (1 - u * u * (3 - 2 * u)), y]); }
      for (let y = s[2] + 40; y <= q.b; y += 3) body.push([lane(y) - tw * Math.sin((y - s[2] - 40) / 9) * Math.min(1, (q.b - y) / 40), y]);
      const bx = lane(q.b), ex = bx - (narrow ? 16 : 34), ey = q.b + 60;
      bez(tail, [bx, q.b], [bx - 2, q.b + 20], [lerp(bx, ex, 0.5), ey - 10], [ex, ey]);
      strands.push({ s: strand([[head, 'in'], [body, 'on'], [tail, 'out']], 2, q.c, null, thread), a: q.a, span: q.b - q.a });
    }
  }
  // (the album's ring, drawn round as it is opened: 54-line-draw; over the covers, on a band of paper as wide as a
  // thick pencil stroke, so it shows on a dark cover as on a light one)
  let ring = null;
  if (albumRing) {
    const g = mk('g', {}, nearSvg), paper = drawable(albumRing.P, '#fefefe', narrow ? 7 : 9, g);
    ring = strand([[albumRing.P.slice(0, 12), 'in'], [albumRing.P.slice(11), 'on']], narrow ? 2.4 : 3, coverColours[albumRing.slug] || '#8a8ea0', albumRing.slug, g);
    ring.paper = paper; strandTo(ring, 0); paper.style.strokeDashoffset = paper._L;
  }
  // each chapter's number, a ring on the line beside the chapter's name; the first, in the dark, sits in a record's
  // groove (one line going round and in, drawn in chalk)
  const ringR = narrow ? 15 : 22, rings = {}; let grooves = null, first = null, firstY = 0;
  $$('.jy-chap').forEach((ch) => {
    const t = $('.jy-ctl', ch), cs = getComputedStyle(t), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.1;
    const yy = topOf(t) + lh / 2, x = lane(yy), dark = ch.dataset.n === '1';
    if (dark) {
      const outer = ringR + (narrow ? 120 : 200), z = outer + 12;
      groovesSvg.textContent = ''; groovesSvg.setAttribute('width', z * 2); groovesSvg.setAttribute('height', z * 2); groovesSvg.setAttribute('viewBox', `${x - z} ${yy - z} ${z * 2} ${z * 2}`);
      Object.assign(groovesSvg.style, { left: `${x - z}px`, top: `${yy - z}px` });
      sketchRing(x, yy, outer, 21, '#c9d2ff', 0.9, groovesSvg, 7.5, outer - ringR - 14); grooves = groovesSvg;
    }
    const g = mk('g', {}, thread);
    mk('circle', { cx: x, cy: yy, r: ringR - 1, fill: dark ? '#131b2f' : '#fefefe' }, g);
    // (on paper the ring is drawn round, from the top where the line comes in, when the line's end reaches it:
    // 58-written; drawn again after it was reached, it is simply there)
    let pen = g;
    if (!dark) {
      g.setAttribute('class', t.classList.contains('jy-on') ? 'jy-ring jy-on jy-set' : 'jy-ring');
      const id = `jy-rm${ch.dataset.n}`, m = mk('mask', { id, maskUnits: 'userSpaceOnUse', x: x - ringR * 2, y: yy - ringR * 2, width: ringR * 4, height: ringR * 4 }, g);
      mk('circle', { class: 'jy-rmask', cx: x, cy: yy, r: ringR, fill: 'none', stroke: '#fff', 'stroke-width': ringR, pathLength: 1, 'stroke-dasharray': '1 1', transform: `rotate(-90 ${x} ${yy})` }, m);
      pen = mk('g', { mask: `url(#${id})` }, g); rings[ch.dataset.n] = g;
    }
    sketchRing(x, yy, ringR, 30 + +ch.dataset.n * 3, dark ? '#e3e8ff' : '#141c30', narrow ? 1.5 : 1.9, pen);
    mk('text', { x, y: yy + 0.5, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: dark ? '#dfe4ff' : '#141c30', 'font-size': narrow ? 11 : 13 }, g).textContent = '0' + ch.dataset.n;
    if (dark) { first = g; firstY = yy - ringR; }
  });
  // (where its loose end stops, the lane and the screen's width: the line goes on from there once a story is sent, 56-line-tie)
  LINE = { main, cr, H, strands, ring, grooves, first, firstY, firstAt: prevFirstAt ?? null, rings, cut: -1, late: -1, firstO: -1, end: P[P.length - 1], lane, narrow, W };
}
onLayout.push(buildLine);
// a cover that comes after the line was drawn gives its work's line its colour then
onColour.push((slug) => {
  const c = coverColours[slug];
  for (const e of [...thread.querySelectorAll(`[data-c="${slug}"]`), ...nearSvg.querySelectorAll(`[data-c="${slug}"]`)]) e.setAttribute(e.tagName === 'stop' ? 'stop-color' : 'stroke', c);
});
