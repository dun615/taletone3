// The record of every story: the staff flowing down the screen with every work's CD on it, its card, the ring at the end.

/* ---- the record of every story: one staff, a slow S down the screen, every work's CD on it ----
   The grammar of the deep-sea site's discography, its current made the staff: the pen line comes down into the
   staff's head and splits into its five lines; the works sit on them one after another, on either side in turn, each
   named beside its CD, the featured first. Scrolling moves the staff up past the reading head (FOCUS: the middle of a
   wide screen; on a phone or an upright tablet just above the work's card): the work there is in focus, its CD grown
   to where its hub and hole read, its card beside it. An album in focus lets its tracks out on a branch to the side
   (on a phone they are chips in its card). Past the last work the staff gives way to the record seen whole: its groove
   (drawRing), where the works come round the seat left empty. Positions run on t, in works: work i is at t = i. */
const HEAD = -0.9; // where the staff begins, before the first work (its five lines open out of one over 0.9)
const pitchOf = (i) => Math.round(4 + 3 * Math.sin(i * 0.83 + 0.4)); // 0..8: a gentle melody, how far off the middle line
const trackLayer = $('#jy-tracks');
let cur = null, recK = 0, recShown = -1, trackEls = {}, albumOpen = -1;
// (where the staff runs across a wide screen: further left where the screen is not so wide, as a tablet held on its
// side or a 4:3 screen, so the card on the right keeps clear of the works and their names)
const recX = () => (W < 1200 ? 0.27 : W < 1360 ? 0.3 : 0.34);
const cxAt = () => (NARROW ? W / 2 : W * recX());
// (where the record goes when it is seen whole at the end, and how big: on a wide screen beside the inquiry's column
// (its right edge: contactRight, as it is laid out, read again when the screen changes), where it stays through the
// inquiry; on a phone in the middle)
let contactR = null;
const contactRight = () => contactR == null ? (contactR = contactEl.getBoundingClientRect().right || Math.max(180, W * 0.13) + Math.min(460, W - 48)) : contactR;
const closingX = () => (NARROW ? W / 2 : Math.max(W * 0.72, (contactRight() + W) / 2));
const closingR = () => (NARROW ? Math.min(W, H) * 0.34 : Math.min(Math.min(W, H) * 0.34, W - closingX() - 24));
// a CD's hub and hole read from 160px across (the design system's CD); on a large phone it grows with the layout
const CD_READ = 165, cdRead = () => CD_READ * Math.max(1, PZ);
// (the top of the work's card on a phone, read again only when the card's words change or the screen does)
let cardTop = null;
// (on a phone the work in focus rests just above its card, as large as the room between the filter and the card lets
// it be (a short phone's is smaller), up to the size its hub reads at)
function restOnCard() {
  const top = cardTopNow(); cur.cd = Math.min(cdRead(), Math.max(cur.size * 1.3, (top - cur.veil - 46 * PZ) / 0.9));
  cur.push = (cur.cd - cur.size) / 2 + 10; cur.fy = top - 18 * PZ - cur.cd / 2;
}
const cardTopNow = () => { if (cardTop == null) { cardTop = readout.getBoundingClientRect().top || H - 212; if (cur && NARROW) headOfStaff(); } return cardTop; };
// (and again whenever the card changes height: its Play becoming Pause can take another row)
if (window.ResizeObserver) new ResizeObserver(() => { cardTop = null; if (cur) cardTopNow(); }).observe(readout);
function buildCurrent() {
  const TAB = NARROW && W >= 700;
  const size = TAB ? clamp(W * 0.17, 90, 150) : NARROW ? clamp(W * 0.2, 60, 88) : clamp(H * 0.13, 88, 120 * PZ);
  cardTop = null; contactR = null;
  // (the staff keeps below the tabs and the filter; on a phone or a tablet it rests the work in focus just above its card)
  const veil = Math.max(tabsEl.getBoundingClientRect().bottom || 0, fbtn.getBoundingClientRect().bottom || 0, NARROW ? (106 + 52) * PZ : 96) + 12 * PZ;
  cur = { size, cd: cdRead(), veil, cx: cxAt(), step: size * (NARROW ? 1.42 : 1.3), gap: clamp(size * 0.1, 6, 13), amp: NARROW ? W * 0.06 : Math.min(W * 0.06, 90), fade: 1, drawn: 1e9, k: 0 };
  cur.push = (cur.cd - size) / 2 + 10;
  // (how far right the names and an album's tracks may reach: the screen's edge, or on a wide screen the card's)
  cur.edge = NARROW ? W - 10 : Math.min(W - 10, (readout.getBoundingClientRect().left || W) - 16);
  // (on a wide screen the middle, or lower where the screen is short, so the work in focus keeps clear of the tabs; on a
  // screen as short as a phone on its side it is as large as the room under the tabs lets it be, and the card keeps
  // to that room too: --veil, 82-phone-sideways)
  if (NARROW) restOnCard();
  else { cur.cd = Math.min(cdRead(), Math.max(size * 1.3, H - veil - 30)); cur.push = (cur.cd - size) / 2 + 10; cur.fy = Math.min(Math.max(H * 0.5, veil + cur.cd / 2 + 16), H - cur.cd / 2 - 18); }
  readout.style.setProperty('--veil', ((tabsEl.offsetTop + tabsEl.offsetHeight) || 112) + 8 + 'px');
  spiral.style.setProperty('--s', size + 'px');
  headOfStaff();
}
// where the staff begins on screen when the record opens (the first work in focus): the world's line comes in along
// the way the staff's head runs (tail, 52-stage-world). On a phone it follows the card, which the first work's facts
// fill before the record opens (showReadout from 62-stage-loop), so the line and the staff meet.
function headOfStaff() {
  const k0 = cur.k, fy0 = cur.fy; cur.k = 0; if (NARROW) restOnCard();
  // (the head comes in from one side or the other, turning down a quarter round, or straight from above: whichever
  // way the line from the last star, and the head itself, bend least sharply)
  let best = null;
  for (const side of [1, -1, 0]) {
    cur.side = side;
    const T = flowAt(HEAD), T2 = flowAt(HEAD + 0.05), n = Math.hypot(T2[0] - T[0], T2[1] - T[1]) || 1, tg = [(T2[0] - T[0]) / n, (T2[1] - T[1]) / n], L = Math.min(W, H) * 0.2;
    const bend = Math.max(sharpest(tailCurve(T, tg, L)), side ? (Math.PI / 2) / (-HEAD * (cur.step + cur.push)) : 0);
    if (!best || bend < best.bend * 0.9) best = { side, T, tg, L, bend };
  }
  cur.side = best.side; tail = { T: best.T, tg: best.tg, L: best.L };
  cur.k = k0; cur.fy = fy0;
}
// a point of the staff's middle line at t, with the work in focus at cur.k: the works near the focus make room for
// its larger CD. Before the first work the staff's head turns a quarter round, so the pen line coming in from the side
// runs straight on into it and down (or, where the line comes in better from above, it comes straight down: headOfStaff).
function flowAt(t) {
  if (t < 0) {
    const p = flowAt(0), sd = cur.side == null ? 1 : cur.side; if (!sd) return [p[0], p[1] + t * (cur.step + cur.push)];
    const r = (-HEAD * (cur.step + cur.push)) / (Math.PI / 2), th = (t / HEAD) * (Math.PI / 2); return [p[0] + sd * (r - r * Math.cos(th)), p[1] - r * Math.sin(th)];
  }
  const d = t - cur.k;
  return [cur.cx + cur.amp * Math.cos(t * 0.62), cur.fy + d * cur.step + cur.push * clamp(d, -1, 1)];
}
// the staff's normal at t (to the right of the way it runs)
function normalAt(t) { const a = flowAt(t - 0.02), b = flowAt(t + 0.02), dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; return [dy / n, -dx / n]; }
// work i's CD: on the staff, to one side and then the other, a little further off or nearer as the melody goes
const sideOf = (i) => (i % 2 ? 1 : -1);
function cdAt(i) { const p = flowAt(i), nv = normalAt(i), off = sideOf(i) * cur.gap * (1 + (pitchOf(i) % 3) * 0.5); return [p[0] + nv[0] * off, p[1] + nv[1] * off]; }
// tracks of each album, built once
items.forEach((li, i) => {
  const w = bySlug[li.dataset.slug];
  if (!li.hasAttribute('data-album')) return;
  const box = document.createElement('div'); box.className = 'jy-trks'; box.dataset.i = i; box.dataset.slug = w.slug;
  box.setAttribute('role', 'group'); box.setAttribute('aria-label', `${w.title} · ${COPY.albumTracks || COPY.tracks}`);
  w.tracks.forEach((t, j) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'jy-trk'; b.disabled = !t.audio; b.tabIndex = -1;
    b.setAttribute('aria-label', `${String(j + 1).padStart(2, '0')} ${t.title}`); b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<span class="jy-vy"><img alt="" loading="lazy" decoding="async"></span><i></i><span class="jy-trk-t"></span>';
    // (the art loads when the album opens, not with the page)
    b.querySelector('img').dataset.src = /^https?:/.test(t.thumb || '') ? t.thumb : ASSET + (t.thumb || w.thumb);
    if (t.cdZoom > 1) b.querySelector('.jy-vy').style.setProperty('--z', t.cdZoom);
    // (each track on its own CD, from its own art)
    b.querySelector('i').textContent = String(j + 1).padStart(2, '0'); b.querySelector('.jy-trk-t').textContent = t.title;
    b.addEventListener('click', () => (isPlaying(w.slug, j) ? pause() : play(w, j)));
    box.appendChild(b);
  });
  trackLayer.appendChild(box); trackEls[i] = box;
});
listeners.add(() => Object.entries(trackEls).forEach(([i, box]) => { const w = bySlug[items[i].dataset.slug]; $$('.jy-trk', box).forEach((b, j) => b.setAttribute('aria-pressed', String(isPlaying(w.slug, j)))); }));
const recordU = (k) => CH.record[0] + (CH.record[1] - CH.record[0]) * (0.1 + 0.82 * (N > 1 ? k / (N - 1) : 0));
// whatever is above the staff's top (under the tabs) or below the room (behind the card on a phone) fades out
const roomA = (y, r) => clamp((y - r * 0.4 - cur.veil) / (28 * PZ)) * (NARROW ? clamp((cardTopNow() + r * 0.2 - y) / (28 * PZ)) : 1);
// an album's tracks leave its CD on a branch to the side with the more room (on a wide screen, before the card), in one
// or a few lanes that wind back and forth; the album's name goes to the other side
function branchOf(i, x, y, R, n) {
  const right = cur.edge - 8, roomL = x - 40, roomR = right - x, dir = roomR > roomL ? 1 : -1;
  const room = (dir > 0 ? roomR : roomL) - R - 34, sp = 70, fit = Math.max(1, Math.floor(room / sp)), lanes = Math.ceil(n / fit), per = Math.ceil(n / lanes);
  // (the lanes keep between the tabs and the screen's foot: closer together, and moved, where the screen is short)
  const x0 = x + dir * (R + 46), top = cur.veil + 34, bot = H - 34, lg = lanes > 1 ? Math.min(72, (bot - top) / (lanes - 1)) : 0, half = ((lanes - 1) * lg) / 2;
  const yc = top + half > bot - half ? (top + bot) / 2 : clamp(y, top + half, bot - half);
  return { dir, pts: Array.from({ length: n }, (_, j) => { const lane = Math.floor(j / per), col = j % per, c = lane % 2 ? per - 1 - col : col; return [x0 + dir * sp * c, yc + (lane - (lanes - 1) / 2) * lg + Math.sin((j + 1) * 1.3) * 4]; }) };
}
function placeCurrent(lr) {
  const k = recK, out = ease((lr - 0.91) / 0.09);
  cur.k = k; cur.fade = 1 - out;
  if (NARROW) restOnCard();
  // the pen draws the staff on from its head as the record opens; a work shows once its part of the staff is drawn
  cur.drawn = lerp(HEAD, k + (H - cur.fy) / cur.step + 1, ease(lr / 0.1));
  const list = recordEl.classList.contains('list');
  spiral.style.opacity = list ? '1' : String(clamp(lr / 0.03) * cur.fade);
  const near = Math.abs(k - Math.round(k)) < 0.32 && lr > 0.1 && lr < 0.92 && !list && !NARROW ? Math.round(k) : -1;
  if (!list) items.forEach((li, i) => {
    const q = cdAt(i), f = clamp(1 - Math.abs(i - k)), sc2 = lerp(li.classList.contains('pin') ? 1.12 : 1, cur.cd / cur.size, f), r = (cur.size / 2) * sc2;
    const a = roomA(q[1], r * 2) * clamp((cur.drawn - i) / 0.4) * (q[1] > -r && q[1] < H + r ? 1 : 0);
    li.style.visibility = a > 0.02 ? 'visible' : 'hidden'; if (a <= 0.02) return;
    li.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) scale(${sc2.toFixed(3)})`;
    // (its name beside it, on the side it sits; an album's name on the other side from its tracks; the name and a
    // featured work's badge keep their own size however large the CD is drawn)
    // (and as wide as the room on that side; where one side is cramped and the other is not, on the other side)
    const g = 14 * sc2, roomR = cur.edge - (q[0] + r + g), roomL = q[0] - r - g - 10, branch = i === near && li.hasAttribute('data-album');
    let left = branch ? branchOf(i, q[0], q[1], r, trackEls[i] ? trackEls[i].childElementCount : 0).dir > 0 : sideOf(i) < 0;
    if (!branch && (left ? roomL : roomR) < 120 && (left ? roomR : roomL) > (left ? roomL : roomR)) left = !left;
    if (left !== li.classList.contains('l')) li.classList.toggle('l', left);
    // (where there is no room for a name at all, the CD goes unnamed rather than have its words broken; the card names it)
    const room = left ? roomL : roomR, nl = room < 90;
    if (nl !== li.classList.contains('nl')) li.classList.toggle('nl', nl);
    li.style.setProperty('--lw', `${Math.max(48, room / PZ).toFixed(0)}px`);
    li.style.setProperty('--k', sc2.toFixed(3));
    li.style.opacity = String(a); li.style.zIndex = String(i === Math.round(k) ? 900 : 500 - Math.round(Math.abs(i - k)));
  });
  const i = Math.round(k);
  if (i !== recShown) { recShown = i; showReadout(i); }
  Object.entries(trackEls).forEach(([j, box]) => {
    const show = Number(j) === near;
    box.classList.toggle('on', show);
    $$('.jy-trk', box).forEach((b) => { b.tabIndex = show ? 0 : -1; });
    if (!show) return;
    $$('img[data-src]', box).forEach((im) => { im.src = im.dataset.src; delete im.dataset.src; });
    const btns = $$('.jy-trk', box), q = cdAt(near), br = branchOf(near, q[0], q[1], cur.cd / 2, btns.length);
    btns.forEach((b, n) => { b.style.transform = `translate(${br.pts[n][0].toFixed(1)}px,${br.pts[n][1].toFixed(1)}px)`; b.style.transitionDelay = (n * 30) + 'ms'; });
  });
  // (while an album's tracks are out, the other works' names step back: the tracks may cross where they were)
  if ((near >= 0) !== spiral.classList.contains('br')) spiral.classList.toggle('br', near >= 0);
  albumOpen = near;
}
// the staff: five ink lines along the flow, opening out of the one pen line at its head, drawn as far as the pen has come
function drawCurrent(lr) {
  if (!cur || recordEl.classList.contains('list')) return;
  const A = cur.fade; if (A <= 0) return;
  const t0 = Math.max(HEAD, cur.k - (cur.fy + cur.push) / cur.step - 1), t1 = Math.min(N - 1 + 0.9, cur.drawn, cur.k + (H - cur.fy + cur.push) / cur.step + 1);
  if (t1 <= t0) return;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(${lineRGB},${(0.85 * A).toFixed(3)})`;
  for (let l = 0; l < 5; l++) {
    ctx.lineWidth = 1.3; ctx.beginPath();
    for (let t = t0, m = 0; t <= t1 + 1e-6; t += 0.05, m++) {
      const p = flowAt(t), nv = normalAt(t), o = (l - 2) * cur.gap * ease((t - HEAD) / 0.9);
      if (m) ctx.lineTo(p[0] + nv[0] * o, p[1] + nv[1] * o); else ctx.moveTo(p[0] + nv[0] * o, p[1] + nv[1] * o);
    }
    ctx.stroke();
  }
  // while it is still being drawn, the five pen tips at the front
  if (cur.drawn < N - 1 + 0.9 && lr < 0.12) { ctx.fillStyle = `rgba(${lineRGB},${A})`; const p = flowAt(t1), nv = normalAt(t1); for (let l = 0; l < 5; l++) { const o = (l - 2) * cur.gap * ease((t1 - HEAD) / 0.9); ctx.beginPath(); ctx.arc(p[0] + nv[0] * o, p[1] + nv[1] * o, 2.2, 0, Math.PI * 2); ctx.fill(); } }
  // bar lines every four works, across the staff
  ctx.lineWidth = 1.6;
  for (let i = 3; i < N - 1; i += 4) {
    const t = i + 0.5; if (t < t0 || t > t1) continue;
    const p = flowAt(t), nv = normalAt(t), o = 2 * cur.gap + 3;
    ctx.beginPath(); ctx.moveTo(p[0] - nv[0] * o, p[1] - nv[1] * o); ctx.lineTo(p[0] + nv[0] * o, p[1] + nv[1] * o); ctx.stroke();
  }
  // the album's branch: out of its CD and through its tracks, with soft bends
  if (albumOpen >= 0 && trackEls[albumOpen]) {
    const q = cdAt(albumOpen), br = branchOf(albumOpen, q[0], q[1], cur.cd / 2, trackEls[albumOpen].childElementCount);
    let prev = [q[0] + br.dir * (cur.cd / 2), q[1]];
    ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]);
    for (const p of br.pts) { const mx = (prev[0] + p[0]) / 2; ctx.bezierCurveTo(mx, prev[1], mx, p[1], p[0], p[1]); prev = p; }
    ctx.stroke();
  }
}
// (the staff, like the works on it, fades out under the tabs and the filter; the canvas holds only the record when
// this runs, so only the record is wiped)
function veilCurrent() {
  if (!cur || recordEl.classList.contains('list')) return;
  const y = cur.veil, f = 28 * PZ; if (y <= 0) return;
  const g = ctx.createLinearGradient(0, y, 0, y + f); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, y); ctx.fillStyle = g; ctx.fillRect(0, y, W, f);
  if (NARROW) { const yb = cardTopNow() - 4, g2 = ctx.createLinearGradient(0, yb - f, 0, yb); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g2; ctx.fillRect(0, yb - f, W, f); ctx.fillStyle = '#000'; ctx.fillRect(0, yb, W, H - yb); }
  ctx.restore();
}
// Done and the epilogue: the record of every story seen whole, each work's cover a small disc on its groove, the first
// at the rim and the last inside, and in the middle, inside the ring, the seat left empty (#jy-frame) for the
// visitor's story. The covers are read once the record ends (62-stage-loop), each cut round once; until one has come,
// its disc is a pale one.
// (on a phone the ring is larger than the record the dive ended on, which opens out to it: the room under it is the
// letter's)
const ringR = () => (NARROW ? Math.min(W * 0.44, H * 0.27) : closingR()), seatR = () => clamp(ringR() * 0.36, 44, 104);
let ringGeo = null, ringLoading = false;
const ringDiscs = items.map(() => null);
function loadRing() {
  if (ringLoading) return; ringLoading = true;
  items.forEach((li, i) => {
    const im0 = li.querySelector('.jy-vy img'), src = im0 && im0.getAttribute('src'); if (!src) return;
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { const c = document.createElement('canvas'), x = c.getContext('2d'), s = Math.min(im.naturalWidth, im.naturalHeight); c.width = c.height = 96; x.beginPath(); x.arc(48, 48, 48, 0, Math.PI * 2); x.clip(); x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 96, 96); ringDiscs[i] = c; };
    im.src = src;
  });
}
// (the groove from the rim to just outside the seat, as many turns as leave the discs a little room between them,
// the discs spread evenly along it; worked out again only when the screen changes)
function ringAt() {
  const key = `${W}x${H}`; if (ringGeo && ringGeo.key === key) return ringGeo;
  const RR = ringR(), rIn = seatR() + Math.max(14, RR * 0.08), rOut = RR - 4, b = Math.max(10, rOut - rIn), ra = (rOut + rIn) / 2;
  const d = clamp(b / Math.sqrt((b * N) / (2 * Math.PI * ra)) / 1.25, 14, 52), T = Math.max(1.2, b / (1.3 * d)), th = T * Math.PI * 2;
  const pts = [], L = [0];
  for (let k = 0; k <= 720; k++) { const a = (k / 720) * th, r = rOut - (b * a) / th; pts.push([r, a]); if (k) { const [r0, a0] = pts[k - 1]; L.push(L[k - 1] + Math.hypot(r * Math.cos(a) - r0 * Math.cos(a0), r * Math.sin(a) - r0 * Math.sin(a0))); } }
  const len = L[720], at = (l) => { let k = 1; while (k < 720 && L[k] < l) k++; const f = (l - L[k - 1]) / (L[k] - L[k - 1] || 1); return [lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f)]; };
  const discs = items.map((_, i) => at((len * (i + 0.5)) / N));
  return (ringGeo = { key, d, pts, L, len, discs });
}
// (show: how far along the ring the works have come, 0 to 1; groove: how far the groove itself is drawn, which runs
// ahead of them as the staff gives way to it, darker while it is still empty; A: the whole ring's strength)
function drawRing(show, cx, cy, A, groove = show) {
  if (A <= 0.01 || (show <= 0 && groove <= 0)) return;
  const g = ringAt(), C = html.classList.contains('jy-ink') ? '244,244,252' : INK, a0 = -Math.PI / 2, P = ([r, a]) => [cx + r * Math.cos(a + a0), cy + r * Math.sin(a + a0)];
  ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${C},${((0.2 + 0.45 * (1 - show)) * A).toFixed(3)})`; ctx.beginPath();
  for (let k = 0; k <= 720 && g.L[k] <= g.len * Math.max(show, groove); k += 4) { const q = P(g.pts[k]); if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
  ctx.stroke();
  for (let i = 0; i < N; i++) {
    const k = clamp((show - (i / N) * 0.9) / 0.1); if (k <= 0) break;
    const q = P(g.discs[i]), r = (g.d / 2) * (0.7 + 0.3 * ease(k)), a = A * k, disc = ringDiscs[i];
    ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, Math.PI * 2);
    if (disc) { ctx.globalAlpha = a; ctx.drawImage(disc, q[0] - r, q[1] - r, r * 2, r * 2); ctx.globalAlpha = 1; } else { ctx.fillStyle = `rgba(${C},${(0.1 * a).toFixed(3)})`; ctx.fill(); }
    ctx.strokeStyle = `rgba(${C},${(0.5 * a).toFixed(3)})`; ctx.stroke();
    // (each a CD: its hole is the ground itself)
    ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(2, r * 0.16), 0, Math.PI * 2); cutOut(a);
  }
}
// Epilogue: the line comes back out of the empty seat and runs to the inquiry, lies along the first line to write on,
// and waits at its start, blinking, for the visitor to write the next line
function drawTrail(le, A) {
  // (on a phone the record leaves before the form shows, so the line sets out sooner, while it is still there)
  const pr = ease((le - (NARROW ? 0.16 : 0.33)) / 0.2); if (pr <= 0) return;
  // (in the paper's ink, light on the inquiry's Ink)
  const C = html.classList.contains('jy-ink') ? '244,244,252' : INK;
  const tg = [formProject, fopen].find((e) => e && e.offsetParent !== null && e.getBoundingClientRect().width > 0); if (!tg) return;
  const fr = frame.getBoundingClientRect(), r = tg.getBoundingClientRect(), field = tg.id === 'jy-f-project';
  const P0 = [fr.left + fr.width / 2, fr.top + fr.height / 2], P2 = field ? [r.right, r.bottom - 0.5] : [r.left + 22, r.top - 5], P3 = field ? [r.left, r.bottom - 0.5] : P2;
  const pts = []; let cut = 0;
  // (where it reaches the inquiry it is tied once round, as a thread is tied at the end of its way, drifting on in the
  // way it goes (dir) and hanging clear of the field or the button (below or above the point))
  const tie = (p, dir, R, below) => { const sg = below ? -1 : 1; for (let i = 1; i <= 36; i++) { const t = i / 36, a = sg * (Math.PI / 2) - sg * dir * t * Math.PI * 2; pts.push([p[0] + dir * 8 * t + Math.cos(a) * R, p[1] - sg * R + Math.sin(a) * R]); } };
  if (field) {
    // a curve out of the seat, across the ring, to the end of the field's line, tied there, then along it to where
    // writing starts
    const c1 = [lerp(P0[0], P2[0], 0.25), P0[1] + H * 0.26], c2 = [P2[0] + Math.min(170, W * 0.12), P2[1] + 36];
    for (let i = 0; i <= 60; i++) { const t = i / 60, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3; pts.push([a * P0[0] + b * c1[0] + c * c2[0] + d * P2[0], a * P0[1] + b * c1[1] + c * c2[1] + d * P2[1]]); }
    tie(P2, -1, 13, true);
    for (let i = 1; i <= 30; i++) pts.push([lerp(P2[0] - 8, P3[0], i / 30), P2[1]]);
  } else {
    // on a phone, where the form opens from a button: out sideways to the margin while the record is still there
    // (that stretch goes as the words come), down the margin clear of the words, and onto the button
    const X = 12;
    for (let i = 0; i <= 24; i++) pts.push([lerp(P0[0], X, i / 24), P0[1]]);
    cut = pts.length - 1;
    for (let i = 1; i <= 30; i++) pts.push([X, lerp(P0[1], P2[1] - 26, i / 30)]);
    for (let i = 1; i <= 12; i++) { const t = i / 12; pts.push([lerp(X, P2[0], t * t), lerp(P2[1] - 26, P2[1], 1 - (1 - t) * (1 - t))]); }
    tie(P2, 1, 10, false);
  }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const end = L[L.length - 1] * pr, headA = field ? 1 : 1 - ease((le - 0.3) / 0.07);
  ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let tip = pts[0];
  const run = (i0, i1, a) => {
    if (a <= 0 || i1 <= i0 || end <= L[i0]) return; ctx.strokeStyle = `rgba(${C},${0.9 * a * A})`; ctx.beginPath(); ctx.moveTo(pts[i0][0], pts[i0][1]);
    for (let i = i0 + 1; i <= i1; i++) { if (L[i] <= end) { ctx.lineTo(pts[i][0], pts[i][1]); continue; } const f = (end - L[i - 1]) / (L[i] - L[i - 1] || 1); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); break; }
    ctx.stroke();
  };
  run(0, cut || pts.length - 1, cut ? headA : 1); if (cut) run(cut, pts.length - 1, 1);
  for (let i = 1; i < pts.length; i++) { if (L[i] <= end) { tip = pts[i]; continue; } const f = (end - L[i - 1]) / (L[i] - L[i - 1] || 1); tip = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; break; }
  // the pen tip; once there, it blinks like a caret, until the visitor starts writing
  const writing = form.contains(document.activeElement);
  const al = pr < 1 ? 1 : writing ? 0 : reduce ? 1 : 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(T * 4));
  if (al > 0) { ctx.fillStyle = `rgba(${C},${al * A})`; ctx.beginPath(); ctx.arc(tip[0], tip[1], 3.5, 0, Math.PI * 2); ctx.fill(); }
}
// (quiet: the first work's facts, filled in before the record opens so the card has its height; its sound is not
// fetched until the record opens)
function showReadout(i, quiet) {
  cardTop = null;
  const w = bySlug[items[i].dataset.slug];
  if (multi(w) && !quiet) stemFetch(w);
  items.forEach((li, j) => li.classList.toggle('cur', j === i));
  $('#jy-ro-i').textContent = String(i + 1).padStart(2, '0');
  $('#jy-ro-c').textContent = w.tracks && w.tracks.length > 1 ? ` · ${w.tracks.length}${LANG === 'en' ? ' ' : ''}${COPY.songs}` : '';
  { const pin = $('#jy-ro-pin'); pin.hidden = !w.pinned; if (w.pinned) pin.textContent = `${COPY.featuredLabel} ${String(w.pinned).padStart(2, '0')}`; }
  readoutFacts(w);
  $('#jy-ro-play').hidden = !sourceOf(w);
  const rv = $('#jy-ro-vers'); rv.dataset.slug = w.slug; versionChips(rv, w);
  // on a phone an album's tracks are chips in the card (the cord would cross the swirl)
  const tr = $('#jy-ro-trk'); tr.textContent = '';
  tr.hidden = !(NARROW && w.tracks.length > 1);
  if (!tr.hidden) {
    tr.setAttribute('aria-label', `${w.title} · ${COPY.albumTracks || COPY.tracks}`);
    w.tracks.forEach((t, j) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'jy-rtk'; b.disabled = !t.audio;
      b.innerHTML = '<i></i><span></span>'; b.querySelector('i').textContent = String(j + 1).padStart(2, '0'); b.querySelector('span').textContent = t.title;
      b.addEventListener('click', () => (isPlaying(w.slug, j) ? pause() : play(w, j)));
      tr.appendChild(b);
    });
  }
  syncReadout();
}
// the card's facts: the work, or the album track that has been picked (its title, the album and its number, its roles)
function readoutFacts(w) {
  const j = nowSlug === w.slug && nowTrack != null && w.tracks.length > 1 ? nowTrack : null, t = j != null ? w.tracks[j] : null;
  $('#jy-ro-t').textContent = t ? t.title : w.title; $('#jy-ro-a').textContent = w.artist;
  $('#jy-ro-m').textContent = (t ? [`${w.title} · ${String(j + 1).padStart(2, '0')}`, w.date] : [w.type, w.date]).filter(Boolean).join(' · ');
  $('#jy-ro-r').textContent = makingLine((t && t.roles && t.roles.length ? t.roles : w.roles), w.byline);
}
function syncReadout() {
  if (recShown < 0 || !items[recShown]) return;
  const w = bySlug[items[recShown].dataset.slug], p = isPlaying(w.slug);
  readoutFacts(w);
  $('#jy-ro-play').textContent = p ? COPY.pause : COPY.listen;
  $('#jy-ro-play').setAttribute('aria-pressed', String(p));
  $$('#jy-ro-trk .jy-rtk').forEach((b, j) => b.setAttribute('aria-pressed', String(isPlaying(w.slug, j))));
}
listeners.add(syncReadout);
// (the work the card shows, if it shows one yet)
const cardWork = () => (recShown >= 0 && items[recShown] ? bySlug[items[recShown].dataset.slug] : null);
$('#jy-ro-play').addEventListener('click', () => { const w = cardWork(); if (!w) return; if (isPlaying(w.slug)) pause(); else play(w); });
$('#jy-ro-open').addEventListener('click', (e) => { const w = cardWork(); if (w) openStory(w.slug, e.currentTarget); });
// (where the last step is headed: pressed again while the record still glides there, the next step goes on from it,
// not from the work the card still shows on the way)
let stepAim = -1;
// (where a step that way goes: the next work the filter lights, the first and the last always; -1 past the end)
function stepTarget(dir) {
  const from = stepAim >= 0 && performance.now() < navUntil ? stepAim : recShown;
  let i = from;
  for (let n = 0; n < N; n++) { i = clamp(i + dir, 0, N - 1); if (lit(bySlug[items[i].dataset.slug]) || i === 0 || i === N - 1) break; }
  return i === from ? -1 : i;
}
const step = (dir) => {
  const i = stepTarget(dir); if (i < 0) return;
  stepAim = i; goU(recordU(i));
  // (while a song plays, or is about to (a multilingual single still being fetched), the work stepped to plays:
  // previous, next, and the arrow keys)
  const w = bySlug[items[i].dataset.slug];
  if (nowSlug && isPlaying(nowSlug) && sourceOf(w)) play(w);
};
// a song that ends hands over to the next: an album's next track, then the next work on the staff the filter lights.
// The record turns to it when the visitor is at the work that ended; anywhere else only the sound goes on.
audio.addEventListener('ended', () => {
  const w = bySlug[nowSlug]; if (!w) return;
  if (nowTrack != null && w.tracks) for (let j = nowTrack + 1; j < w.tracks.length; j++) if (w.tracks[j].audio) { play(w, j); return; }
  const i0 = items.findIndex((li) => li.dataset.slug === w.slug); let i = i0 + 1;
  while (i < N && !(lit(bySlug[items[i].dataset.slug]) && sourceOf(bySlug[items[i].dataset.slug]))) i++;
  if (i0 < 0 || i >= N) return;
  const x = bySlug[items[i].dataset.slug];
  if (recordEl.classList.contains('on') && recShown === i0 && story.hidden && !recordEl.classList.contains('list')) goU(recordU(i));
  play(x);
});
// (presenting or browsing by keyboard: left and right step through the works)
addEventListener('keydown', (e) => {
  if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || !recordEl.classList.contains('on') || recordEl.classList.contains('list')) return;
  if (!story.hidden || !shelf.hidden || profile.classList.contains('open') || html.classList.contains('jy-held') || e.target.closest('input,textarea,select,[role="tablist"],[role="group"]')) return;
  e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1);
});
$('#jy-ro-prev').addEventListener('click', () => step(-1));
$('#jy-ro-next').addEventListener('click', () => step(1));
$('#jy-view').addEventListener('click', (e) => {
  const b = e.currentTarget, list = !recordEl.classList.contains('list');
  recordEl.classList.toggle('list', list); b.setAttribute('aria-pressed', String(list));
  b.textContent = list ? b.dataset.on : b.dataset.off;
  items.forEach((li) => { li.style.transform = ''; li.style.opacity = ''; li.style.visibility = ''; li.style.zIndex = ''; });
  recShown = -1;
});
// keyboard: focusing a work flies the current to it
items.forEach((li, i) => $('.jy-sw-btn', li).addEventListener('focus', () => { if (!recordEl.classList.contains('list') && chapter === 'record') goU(recordU(i)); }));
