// The words of the about, the philosophy and the case: a chapter's all at once in the reading spot
// (each: [selector, z of the thing in its world it belongs to (which chapter it is in)])
const ANCHORS = [
  ['#jy-hello', SET.land[0]], ['#jy-pcard', SET.land[1]], ['#jy-types', SET.land[2]], ['#jy-clients', SET.land[3]],
  ['#jy-creed', SET.sea[0]], ['#jy-step-0', SET.sea[1]], ['#jy-step-1', SET.sea[2]], ['#jy-step-2', SET.sea[3]],
  ['#jy-case-req', SET.space[0]], ['#jy-case-m0', SET.space[1]], ['#jy-case-m1', SET.space[2]], ['#jy-case-ans', SET.space[3]],
].map(([sel, z]) => ({ el: $(sel), z, w: 0, h: 0 })).filter((a) => a.el);
ANCHORS.forEach((a) => a.el.setAttribute('data-anchor', ''));
// (a message's size is read once and kept, then read again whenever it changes: the site's faces arriving after a
// fallback, or a wider face, can wrap a line differently, and a size kept from before would set the next message over it)
if (window.ResizeObserver) { const ro = new ResizeObserver((es) => es.forEach((e) => { const a = ANCHORS.find((x) => x.el === e.target); if (a) a.w = 0; })); ANCHORS.forEach((a) => ro.observe(a.el)); }
if (document.fonts) document.fonts.addEventListener('loadingdone', () => ANCHORS.forEach((a) => { a.w = 0; }));
ANCHORS.sort((a, b) => a.z - b.z);
// A chapter's words are all on screen at once, one under the other in the reading spot under the chapter's name (the
// room's head), to be read at the visitor's own pace. When they do not all fit, scrolling moves them up through the
// spot (the chapter's words then take as much scroll as that: readLen). Under them: shall we go on? and its button.
// They give way as the way on begins.
const groupOf = (z) => (z < PEN.tone[0] ? 0 : z < PEN.case[0] ? 1 : z < PEN.music[0] ? 2 : 3);
// how much larger than their own size the words are shown (less where the reading spot is small)
// (on a phone the words wrap as on a 390px phone, 00-base's layout width, and are scaled to the phone's width)
const wordScale = () => (PHONE ? PZ : 1.15 * PZ);
const roomEl = $('#jy-room'), roomT = $('#jy-room-t'), roomS = $('#jy-room-s'), ROOMS = ['tale', 'tone', 'case'];
let roomOf = -1;
function roomBox() {
  // a tablet held upright: the lower part, at a reading width in the middle
  if (NARROW && W >= 700) { const w = Math.min(760, W - 64); return { x: (W - w) / 2, w, top: H * 0.3, bottom: H - 72, head: 64, foot: 6 }; }
  // a phone: the lower part, so the world stays in view above it, leaving the bottom edge to the way to the works
  if (NARROW) return { x: 8, w: W - 16, top: H * 0.32, bottom: H - 60, head: 58, foot: 4 };
  // (a narrow window keeps a reading width: names and roles are not broken letter by letter)
  // (and on a short screen, as a phone on its side, its head keeps below the top bar)
  const w = Math.min(620 * PZ, Math.max(W * 0.42, Math.min(380, W * 0.5))); return { x: Math.min(W * 0.54, W - w - 32), w, top: Math.max(H * 0.1, 70), bottom: H * 0.9, head: 66 * PZ, foot: 6 };
}
// (a style is written only when it changes: twelve messages, several values each, every frame, would otherwise make the
// browser look at them all again each frame)
const setVar = (a, k, v) => { const c = a.css || (a.css = {}); if (c[k] !== v) { c[k] = v; a.el.style.setProperty(k, v); } };
const GROUPS = [0, 1, 2].map((g) => ANCHORS.map((_, i) => i).filter((i) => groupOf(ANCHORS[i].z) === g));
function placeAnchors(u) {
  const RB = roomBox(), x0 = RB.x + 18, top0 = RB.top + RB.head + 14, bot = RB.bottom - RB.foot - 12, avail = bot - top0, gap = 14, perU = rangeNow() / TOTAL;
  const zn = zoneOf(u), cur = zn && !passing && (zn.part === 'read' || zn.s < 0.04) ? STORY.indexOf(zn.k) : -1;
  let end = top0, roomW = RB.w;
  GROUPS.forEach((ids, g) => {
    if (!ids.length) return;
    for (const i of ids) { const a = ANCHORS[i]; if (!a.w) { a.w = a.el.offsetWidth; a.h = a.el.offsetHeight; } }
    // (as large as fits: on a wide screen a chapter's words all fit, smaller if need be; a phone keeps them readable
    // and lets them scroll)
    // (the question and its button, at their own size, come after them and must fit too)
    const h1 = ids.reduce((t, i) => t + ANCHORS[i].h, 0) + gap * (ids.length - 1), fitH = NARROW && W < 700 ? Infinity : (avail - gap - goOnHeight() - 8) / h1;
    const cw = Math.max(...ids.map((i) => ANCHORS[i].w)), sc = clamp(Math.min(wordScale(), (RB.w - 36) / cw, fitH), 0.8, 1.5 * Math.max(1, PZ));
    // (on a wide screen the room is as wide as its cards, all one width (40-stage-pieces); a phone's or an upright
    // tablet's keeps the width of the screen, in the middle)
    if (g === cur && !NARROW) roomW = Math.min(RB.w, cw * sc + 36);
    // (the question and the button come after the words, as part of them)
    const hs = ids.reduce((t, i) => t + ANCHORS[i].h * sc, 0) + gap * ids.length + goOnHeight(), over = Math.max(0, hs - avail), k = STORY[g];
    readLen[k] = clamp(READ0 + 0.03 + over / Math.max(1, perU), READ0 + 0.03, READ_MAX);
    // (scrolled through the spot as far as the reading has come)
    const off = g !== cur ? 0 : zn.part === 'read' ? clamp(((u - CH[k][0] - READ0) / Math.max(1e-6, readLen[k] - READ0 - 0.03)) * over, 0, over) : over;
    let y = top0 - off;
    for (const i of ids) {
      const a = ANCHORS[i], shown = g === cur, h = a.h * sc;
      a.el.classList.toggle('on', shown);
      setVar(a, '--as', sc.toFixed(3)); setVar(a, '--ax', x0.toFixed(1) + 'px'); setVar(a, '--ay', (y + (shown ? 0 : 14)).toFixed(1) + 'px'); setVar(a, '--aa', shown ? '1' : '0');
      // (cut at the edges of the reading spot, so words moving through it do not run over the chapter's name)
      setVar(a, '--ct', (Math.max(0, top0 - 6 - y) / sc).toFixed(1) + 'px'); setVar(a, '--cb', (Math.max(0, y + h - bot - 6) / sc).toFixed(1) + 'px');
      y += h + gap;
      if (shown) end = Math.min(bot, y - gap);
    }
    if (g === cur) { const gh = goOnHeight(); placeGoOn(k, x0 + 4, y + 4, y + gh <= bot + 8); if (y + gh <= bot + 8) end = y + gh; }
  });
  if (cur < 0) placeGoOn(null, 0, 0, false);
  // the room: the chapter's name over its words
  const show = cur >= 0;
  roomEl.classList.toggle('on', show);
  if (!show) return;
  if (cur !== roomOf) { roomOf = cur; const rs = COPY.rooms || {}, r = rs[ROOMS[cur]] || {}; roomT.textContent = (cur === 2 ? (rs.tone || {}).title : r.title) || ''; roomS.textContent = cur === 2 && CASE && bySlug[CASE] ? `${r.title} · ${bySlug[CASE].title}` : r.sub || ''; } // (the case is read within the approach, as the top bar names it: the approach's name over the case's own)
  const top = top0 - 14 - RB.head;
  roomRect = { x: RB.x, y: top, w: roomW, h: end + 14 - top };
  roomEl.style.transform = `translate(${RB.x}px,${top}px)`; roomEl.style.width = `${roomW.toFixed(1)}px`; roomEl.style.height = `${end + 14 - top}px`;
}
function polyline(pts, n) { ctx.beginPath(); let started = false; for (let i = 0; i < n; i++) { const q = bendQ(pts[i]); if (!q) { started = false; continue; } if (started) ctx.lineTo(q[0], q[1]); else { ctx.moveTo(q[0], q[1]); started = true; } } }
function drawTip(rgb, A, P0 = pathAt, hook = false) {
  const P = knotted(P0), tip = V(P(penZ)); if (!tip || penZ <= PEN.tale[0] + 0.05) return;
  // (flakes of graphite come off it as it runs and turns: 57-stage-thread)
  if (!throughGlass) { shed(tip); drawFlakes(rgb); }
  ctx.fillStyle = `rgba(${rgb},${A})`;
  if (!hook) { ctx.beginPath(); ctx.arc(tip[0], tip[1], clamp(4 * AHEAD / tip[2], 2, 6), 0, Math.PI * 2); ctx.fill(); return; }
  // a fishing hook on the end, turned the way the line runs on the screen
  const pr = V(P(penZ - 0.08)); if (!pr) return;
  const r = clamp(6 * AHEAD / tip[2], 4, 11);
  ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(Math.atan2(tip[1] - pr[1], tip[0] - pr[0]));
  ctx.strokeStyle = `rgba(${rgb},${A})`; ctx.lineWidth = Math.max(1.4, r * 0.2); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 1.5, 0); ctx.arc(r * 1.5, r * 0.55, r * 0.55, -Math.PI / 2, Math.PI * 0.92); ctx.lineTo(r * 1.2, r * 0.36); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, Math.max(1.6, r * 0.22), 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
