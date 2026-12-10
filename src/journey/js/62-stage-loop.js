// The frame loop (what each frame draws for the scroll position), resizing, and the stage's interface.
/* ---- the frame loop ---- */
const CHAPTERS = Object.keys(CH);
function chapterOf(u) { for (const k of CHAPTERS) if (u < CH[k][1]) return k; return 'epi'; }
function syncInert() {
  if (story && !story.hidden) return;
  if (profile.classList.contains('open')) return;
  sections.forEach((s) => { s.inert = s.dataset.ch !== chapter; });
}
// (once near the record, its CDs are drawn and their covers fetched; 30-stage)
let nearRecord = false;
// (while the visitor reads a chapter's words, its world all but stops (an eighth of its pace) and, as long as nothing
// is scrolled, is drawn at half the frames: the words are the one thing to look at)
let worldRate = 1, drawnU = -1, drawnAt = 0;
// (the address follows the chapter once the visitor is where they came in: 90-start)
let followUrl = false;
function frameLoop(now) {
  requestAnimationFrame(frameLoop);
  if (!sized()) resize();
  sceneU = null; autoStep(now);
  const u = sceneU != null ? sceneU : U();
  const zr = auto ? null : zoneOf(u), reading = !!zr && (zr.part === 'read' || u <= readEnd(zr.k) + 0.002); // (the words' end, where the button asks, is reading too)
  if (reading && u === drawnU && worldRate < 0.3 && now - drawnAt < 30) return;
  drawnU = u; drawnAt = now;
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  worldRate += ((reading ? 0.12 : 1) - worldRate) * Math.min(1, dt * 2.5);
  if (!reduce) T += dt * worldRate;
  if (frozenU == null) steadyU = u;
  const ch = chapterOf(u);
  mprog.style.transform = `scaleX(${clamp(u / TOTAL)})`;
  if (ch !== chapter) { chapter = ch; html.classList.toggle('jy-at-pro', ch === 'pro'); syncInert(); mchap.textContent = COPY.rail[railOf[ch]] || ''; if (ch !== 'record' && sheet === 'filters') setSheet(null); rail.forEach((a) => { if (a.dataset.go === railOf[ch]) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
    // (the address follows: what is read is what a copied link opens; not while a work or the profile has its own)
    const path = BASE + ROUTE_OF[railOf[ch]];
    if (followUrl && story.hidden && !profile.classList.contains('open') && location.pathname !== path) setUrl(path); }
  // Prologue: fall into the phone
  const ip = clamp(local(u, 'pro')), cover = Math.max(W / 218, H / 400) * 1.08;
  // the phone grows with the screen: a tablet held upright shows it large, a big monitor too
  const ps = NARROW ? Math.min(1.45, (H * 0.47) / 416, (W - 40) / 234) : clamp((H * 0.5) / 416, 0.85, 1.3);
  phone.style.transform = `translateX(${NARROW ? 0 : -W * 0.14 * (1 - ease(ip / 0.35))}px) scale(${ps * (1 + 0.1 * ease((ip - 0.45) / 0.25)) * Math.pow(cover / (ps * 1.1), ease((ip - 0.7) / 0.3))})`;
  { const turn = 180 * ease(ip / 0.28), tl = phoneTilt(ip); card.style.transform = `rotateY(${(turn + tl.y).toFixed(2)}deg) rotateX(${tl.x.toFixed(2)}deg)`; }
  phone.style.visibility = ip >= 1 ? 'hidden' : 'visible';
  // (it rings until it has been turned over)
  { const ringing = ip < 0.02; if (ringing !== html.classList.contains('jy-ringing')) html.classList.toggle('jy-ringing', ringing); }
  // once turned over, the back and its silver sides are out of sight: drop them before the phone grows to fill the view
  { const turned = ip >= 0.3; if (turned !== phone.classList.contains('jy-turned')) phone.classList.toggle('jy-turned', turned); }
  phone.tabIndex = ip > 0.3 ? -1 : 0;
  screen.style.background = ip > 0.86 ? `rgb(${Math.round(lerp(20, 254, ease((ip - 0.86) / 0.1)))},${Math.round(lerp(28, 254, ease((ip - 0.86) / 0.1)))},${Math.round(lerp(48, 254, ease((ip - 0.86) / 0.1)))})` : '';
  lead.style.opacity = String(1 - ease(ip * 3)); lead.style.visibility = ip > 0.34 ? 'hidden' : 'visible';
  // (the film fades as the screen turns to paper, and rests once the phone is gone)
  if (lockVid && document.readyState === 'complete' && !document.hidden) lockVidPlay(ip < 0.43);
  drawEnter(ip);
  // Tale to Music: the pen moves forward through the world; the camera follows a few steps behind
  const lm = local(u, 'music');
  const pf = penFor(u); penZ = pf.z;
  // the camera rides the line behind the pen, turning up and down with it (see rig)
  { const cam = rig(penZ, worldOf(penZ)); if (ip < 1) cam.z = lerp(-2.6, cam.z, ease(ip)); setCam(cam); }
  // while a phone between worlds is on screen, the conversation steps aside for it
  { const pp = passP > 0.08 ? 1 : 0;
    if ((pp > 0.5) !== passing) { passing = pp > 0.5; html.classList.toggle('jy-passing', passing); } }
  // (while a scene plays or a phone passes, the chapter list steps back: the scene is the one thing to watch)
  { const sc = !!auto || passP > 0.04; if (sc !== html.classList.contains('jy-scene')) html.classList.toggle('jy-scene', sc); }
  placeAnchors(u);
  // how dark the scene is: the deep sea, then the night sky, until the record
  spaceDark = Math.max(spaceIn(), penZ >= ZS ? clamp((depthK() - 0.4) / 0.3) : 0) * spaceFade();
  { const m = (c0, c1) => Math.round(lerp(c0, c1, spaceDark)); lineRGB = `${m(20, 244)},${m(28, 244)},${m(48, 252)}`; }
  // Record: the dive into the current
  const lr = local(u, 'record'), ld = local(u, 'done'), le = local(u, 'epi');
  const inRecord = lr > 0 && lr < 1;
  if (!nearRecord && u >= CH.music[0] - 0.5) { nearRecord = true; html.classList.add('jy-near-record'); }
  on(recordEl, inRecord); on(filtersEl, lr > 0.004 && lr < 0.93); if (sheet === 'filters' && !(lr > 0.004 && lr < 0.93)) setSheet(null); on(fbtn, lr > 0.004 && lr < 0.93); on(tabsEl, lr > 0.004 && lr < 0.93); // (the tabs and the filters are there on arriving: the way to the other work is never hidden)
  on(readout, lr > 0.06 && lr < 0.93); // (it takes the place of the words said on arriving, so it waits for them)
  on(foundEl, (lm > 0.88 && lm < 1.1 && lr <= 0) || (lr > 0 && lr < 0.06)); on(hintEl, lr > 0.05 && lr < 0.18);
  if (inRecord) { recK = clamp((lr - 0.1) / 0.82) * (N - 1); placeCurrent(lr); }
  else if (spiral.style.opacity !== '0') { spiral.style.opacity = '0'; Object.values(trackEls).forEach((box) => box.classList.remove('on')); albumOpen = -1; }
  // Done: out of the current, the phone is seen from outside, the record in it
  // (the dark worlds, and the inquiry from the way out of the record on)
  const ink = le > 0 || spaceDark > 0.5;
  stageEl.classList.toggle('ink', ink); html.classList.toggle('jy-ink', ink);
  for (const im of markImgs) { const src = ink ? im.dataset.paper : im.dataset.ink; if (im.dataset.on !== src) { im.dataset.on = src; im.src = src; } }
  // the letter stays while the empty seat is said under it, as one thread; both give way to the inquiry
  const both = le > 0.05 && le < 0.3;
  on(letterEl, (ld > 0.1 && le <= 0) || (le > 0 && le < 0.3)); on(emptyEl, both);
  letterEl.classList.toggle('up', both); if (both) letterEl.style.setProperty('--up', `${-(emptyEl.offsetHeight + 10)}px`);
  // the phone (416px with its charm below) keeps inside short screens
  // (on a phone smaller and higher, so the letter and the empty seat fit under it)
  // (on a wide screen it sits from the first where it stays beside the inquiry, in the middle of the room the inquiry
  // leaves and no bigger than that room (a 4:3 screen has little): the letter, the empty seat and the inquiry come in
  // one column on the left, and the phone does not move again; the record's groove that becomes it fits there too)
  const FS = NARROW ? Math.min(1, (H * 0.48) / 486) : Math.min(1, (H - 110) / 486);
  const fit = Math.min(1.25, (H - 70) / 486, (W - contactRight() - 48) / 250), xR = closingX(), RR = closingR();
  if (ld > 0 && le <= 0) {
    const s0 = (2 * RR) / 192, s = lerp(s0, NARROW ? FS : Math.min(FS, fit), ease(ld / 0.7));
    frame.style.opacity = String(ease(ld / 0.25)); frame.style.transform = `scale(${s})`; frame.style.left = NARROW ? '50%' : `${xR.toFixed(0)}px`; frame.style.top = NARROW ? lerp(50, 40, ease(ld / 0.7)) + '%' : '50%';
    const chrome = ld >= 0.35; frame.style.background = chrome ? '' : 'transparent'; frame.style.borderColor = chrome ? '' : 'transparent'; frameScr.style.background = chrome ? '' : 'transparent';
  } else if (le > 0) {
    frame.style.opacity = NARROW ? String(1 - ease((le - 0.22) / 0.12)) : '1';
    frame.style.transform = `scale(${NARROW ? FS : lerp(Math.min(FS, fit), fit, ease(le / 0.3))})`; frame.style.left = NARROW ? '50%' : `${xR.toFixed(0)}px`; frame.style.top = NARROW ? '40%' : '50%';
    frame.style.background = ''; frame.style.borderColor = ''; frameScr.style.background = '';
  } else frame.style.opacity = '0';
  // Epilogue
  on(contactEl, le > 0.32);

  // ---- canvas ----
  ctx.clearRect(0, 0, W, H);
  if (inRecord) { drawCurrent(lr); veilCurrent(lr); }
  else if (ld > 0 && ld < 0.4) { const fr = frame.getBoundingClientRect(); drawGroove(ld, fr.width / 234 / ((2 * RR) / 192), fr.left + fr.width / 2, fr.top + fr.height / 2); }
  grooveSpin = ld > 0 && ld < 1 ? grooveSpin + dt * 0.9 : 0;
  if (le > 0.15) drawTrail(le, 1);
  const worldA = (ip > 0.8 ? ease((ip - 0.8) / 0.2) : 0) * (1 - ease(lr / 0.06));
  if (worldA > 0) {
    // (the end of a world's round: its start is drawn first, and the end fades out over it, so even a start that is
    // still mostly blank paper takes over smoothly)
    if (pf.z2 != null && pf.f > 0.01) { const z0 = penZ, c0 = getCam(); penZ = pf.z2; setCam(rig(penZ, worldOf(penZ))); drawWorld(worldA); penZ = z0; setCam(c0); }
    drawWorld(worldA * (pf.z2 != null ? 1 - (pf.f || 0) : 1));
  }
  placeToWork(u);
}
function resize() {
  const keep = steadyU, first = !W;
  W = innerWidth; H = innerHeight; NARROW = W < 761 || H > W * 1.05; HZ = NARROW ? 0.38 : 0.46;
  html.classList.toggle('jy-narrow', NARROW);
  PHONE = NARROW && W < 700; PZ = PHONE ? clamp(W / 390, 0.8, 1.1) : NARROW ? 1 : clamp(Math.min(W / 1680, H / 980), 1, 2.4);
  html.classList.toggle('jy-phone', PHONE); html.classList.toggle('jy-big', !NARROW && PZ > 1); html.style.setProperty('--pz', PZ.toFixed(3));
  DPR = Math.min(NARROW ? 1.75 : 2, devicePixelRatio || 1);
  cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  buildWorld(); buildCurrent(); ANCHORS.forEach((a) => { a.w = 0; }); recShown = -1; cloud = null; drawnU = -1;
  // (the page is as long as the screen is tall, so the same place is another scroll: go back to it, unless a scene
  // drives the scroll or the story is held, which keep their own place)
  scrollMax = -1;
  if (!first && !auto && frozenU == null) { scrollTo({ top: topFor(keep), behavior: 'instant' }); lastU = keep; }
}
// (a screen of another pixel density, the same size: its canvas is drawn again)
{ let mq = null; const watch = () => { if (mq) mq.removeEventListener('change', onDpr); mq = matchMedia(`(resolution: ${devicePixelRatio}dppx)`); mq.addEventListener('change', onDpr); }; function onDpr() { resize(); watch(); } watch(); }
addEventListener('resize', resize);
// the phone (its 접속) plays the entering scene from wherever the visitor is in the prologue (turning it over first)
$('#jy-taphint').addEventListener('click', () => { if (U() < FLIP[1] - 0.02) playScene(FLIP, Math.max(U(), FLIP[0] + 0.001)); });
phone.addEventListener('click', (e) => {
  const u = U(); if (u > ENTER[1] - 0.01) return;
  if (u < FLIP[1] - 0.02) { playScene(FLIP, Math.max(u, FLIP[0] + 0.001)); return; }
  if (e.target.closest('.jy-na-row') || e.detail === 0) { entered = true; playScene(ENTER, u); } else nudgeEnter();
});

const at = (c, f) => CH[c][0] + (CH[c][1] - CH[c][0]) * f;
// each chapter opens where its first words are
const target = { pro: 0, tale: CH.tale[0] + READ0, tone: CH.tone[0] + READ0, record: recordU(0), epi: CH.epi[0] + 0.55 };
// a jump to the next chapter glides; across two or more it goes at once, without drawing everything between
const RAIL = ['pro', 'tale', 'tone', 'record', 'epi'];
function goStage(where, smooth = true) {
  const to = target[where] != null ? target[where] : 0;
  const far = Math.abs(RAIL.indexOf(railOf[chapterOf(U())]) - RAIL.indexOf(railOf[chapterOf(to)])) >= 2;
  goU(to, smooth && !far);
}
resize();
requestAnimationFrame(frameLoop);
// pick a record: bring it to the front of the staff (a glide when near, at once when far), show its card and play it
// (one press: a record already playing keeps playing, one paused goes on)
function pick(slug) {
  const i = items.findIndex((li) => li.dataset.slug === slug); if (i < 0) return;
  goU(recordU(i), !recordEl.classList.contains('list') && Math.abs(i - recK) < 6);
  const w = bySlug[slug]; if (sourceOf(w) && !isPlaying(w.slug)) play(w, undefined, nowSlug === w.slug);
}

// what the rest of the page may ask of the stage
const stage = { syncInert, go: goStage, recordU, goU, items, hold: holdStory, pick };
