// Drawing each world in ink on the paper: the land, the sea, space (backdrop and elements), and the line itself.
// Every world is a line drawing on the one paper (the ground turns to Ink only at the inquiry). Colour comes only from
// the CD light and the works: in the sea the CD light (--tt-holo, deepened enough to show on paper) seeps into the
// line and lights the jellyfish it threads; in space the stars of the music take the colours of the works' covers.
const CDL = [[214, 200, 255], [190, 212, 255], [244, 206, 250], [255, 216, 232], [196, 232, 244]];
const mixA = (c0, c1, k) => c0.map((v, i) => lerp(v, c1[i], k));
// the CD light at s along a cycle through its colours
const holoAt = (s) => { const n = CDL.length, f = (((s % n) + n) % n), i = Math.floor(f); return mixA(CDL[i], CDL[(i + 1) % n], f - i); };
// The land is a drawing in ink on the paper, as the first screen is: no sky and no colours. What the pen has passed is
// in full ink, what is still ahead in a paler grey (tint). A thing in front hides what stands behind it by being cut
// out of the drawing (so the paper and its grain show through it), then its outline is drawn.
const INKC = [20, 28, 48];
const inkA = (k, a) => tint(INKC, k, a);
function cutOut(a) { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = `rgba(0,0,0,${Math.min(1, a).toFixed(3)})`; ctx.fill(); ctx.restore(); }
const rgbA = (c, a) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
// the sea and space have no ground of their own: the paper is their water and their night
// what the pen's line looks like from z0 to z1: thick close by, a hair far away, swelling where something is written;
// in the sea the CD light seeps out round it, its colours running along the line
function drawLine(z0, z1, rgb, A, P = pathAt) {
  const pts = [];
  const wOf = P === seaPath ? () => 1 : P === spacePath ? () => 2 : worldOf;
  // (it ends exactly at z1, so whatever goes on from its end meets it)
  for (let z = Math.max(PEN.tale[0], camZ - 3, z0), end = false; !end; z += 0.03 / Math.max(1, Math.abs(baseOf(z + 0.01, wOf(z)) - baseOf(z, wOf(z))) * 50)) {
    if (z >= z1) { z = z1; end = true; }
    const p = V(P(z)); if (!p) continue;
    let sw = 1; for (const az of swellZ) sw += 0.8 * Math.exp(-Math.pow((z - az) / 0.35, 2));
    pts.push([bendQ(p), z, Math.round(clamp(2.3 * AHEAD / p[2], 0.5, 5) * sw * 4) / 4, Math.round(A * fogA(p[2]) * 20) / 20]);
  }
  if (P === seaPath) {
    const t = reduce ? 0 : T; ctx.lineCap = 'round';
    for (let i = 0; i + 1 < pts.length; i += 4) {
      const seg = pts.slice(i, i + 5), [, z, wd, al] = seg[0]; if (al <= 0) continue;
      ctx.strokeStyle = rgbA(holoAt(z * 1.6 + t * 0.2), (0.7 * al).toFixed(3)); ctx.lineWidth = wd * 2.4 + 4;
      ctx.beginPath(); ctx.moveTo(seg[0][0][0], seg[0][0][1]); for (let n = 1; n < seg.length; n++) ctx.lineTo(seg[n][0][0], seg[n][0][1]); ctx.stroke();
    }
  }
  let run = [], wPrev = -1, aPrev = -1;
  const flush = () => { if (run.length > 1) { ctx.lineWidth = wPrev; ctx.lineCap = aPrev < 1 ? 'butt' : 'round'; ctx.strokeStyle = `rgba(${rgb},${aPrev})`; ctx.beginPath(); ctx.moveTo(run[0][0], run[0][1]); for (let n2 = 1; n2 < run.length; n2++) ctx.lineTo(run[n2][0], run[n2][1]); ctx.stroke(); } };
  for (const [q, , wd, al] of pts) {
    if (wd !== wPrev || al !== aPrev) { const lastP = run[run.length - 1]; flush(); run = lastP ? [lastP] : []; wPrev = wd; aPrev = al; }
    run.push(q);
  }
  flush(); ctx.lineCap = 'round';
}
const near = (z, far = FAR3) => { const dz = z - camZ; return dz > 0.3 && dz < far; };
// the three worlds, each drawn whole from the same camera: 0 land, 1 sea, 2 space
const spaceFade = () => 1 - ease(clamp((penZ - (PEN.music[1] - 0.8)) / 0.7));
function backdrop(w, A) {
  if (w === 0) {
    // (the paper itself; only the sun, far away in one direction, drawn as a ring, so it only moves when the camera
    // turns; it appears as the land takes shape)
    const k = ease(clamp((penZ - 2.4) / 6)) * A, sd = 1 * cP + 0.31 * sP; if (k <= 0.01 || sd < 0.05) return;
    const sx = W / 2 + (0.39 * F3) / sd, sy = H * HZ + ((-0.31 * cP + sP) * F3) / sd, R = Math.min(W, H) * 0.045;
    ctx.strokeStyle = `rgba(${INK},${(0.4 * k).toFixed(3)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(sx, sy, R, 0, Math.PI * 2); ctx.stroke();
    return;
  }
  // (the sea: the paper itself; the depth is in what is drawn there)
  if (w === 1) return;
  // space: the paper too, its night in graphite: drifts of points where the nebulae are, the milky way far behind,
  // planets and a moon drawn round, now and then a shooting star
  const d = A * spaceFade(); if (d <= 0) return;
  for (const nb of nebulae) {
    const q = V([nb.x, nb.y, nb.z]); if (!q || q[2] > FAR3 + 8) continue;
    // (a nebula gathers out of a drift of points, then settles as a cloud of graphite)
    const fm = formAt((nb.z - penZ) / 2), R = nb.r * F3 / q[2], k = (0.35 + 0.65 * passed(nb.z - 6)) * fm.fill;
    dotsOn(ringPts(q[0], q[1], R * 0.45, 30), Math.max(0.25, fm.scatter), d * fm.dots, '', nb.z * 3);
    if (k <= 0.01) continue;
    ctx.fillStyle = `rgba(${INK},${(0.22 * k * d).toFixed(3)})`;
    for (let n = 0; n < 90; n++) { const an = hash2(nb.z, n) * Math.PI * 2, r = R * 0.8 * Math.sqrt(hash2(n, nb.z + 3)), s2 = 0.8 + hash2(n + 9, nb.z) * 1.2; ctx.fillRect(q[0] + Math.cos(an) * r * 1.3, q[1] + Math.sin(an) * r * 0.7, s2, s2); }
  }
  for (const m of milky) { const q = V([m.x, m.y, m.z]); if (!q) continue; ctx.fillStyle = `rgba(${INK},${((0.1 + 0.22 * m.s) * d * (reduce ? 0.8 : 0.75 + 0.25 * Math.sin(T * 2 + m.s * 40))).toFixed(3)})`; ctx.fillRect(q[0], q[1], 1.2, 1.2); }
  for (const b of bodies) {
    const q = V([b.x, b.y, b.z]); if (!q || q[2] < 0.6 || q[2] > FAR3) continue;
    const R = b.r * F3 / q[2], k = passed(b.z - 4), a0 = d * fogA(q[2]) * clamp(1 - (R - H * 0.1) / (H * 0.1)), fm = formAt((b.z - penZ) / 1.4), a = a0 * fm.fill;
    const ring = ringPts(q[0], q[1], R, 40);
    dotsOn(ringPts(q[0], q[1], R, 22), fm.scatter, a0 * fm.dots, '', b.z * 10);
    if (a > 0.01) { polyline(ring, 40); ctx.closePath(); cutOut(a); }
    lineOn(ring, fm.line, inkA(k, 0.75 * a0), 1.3, true, fm.fill);
    if (a <= 0.01) continue;
    ctx.strokeStyle = inkA(k, 0.7 * a); ctx.lineWidth = 1.2;
    if (b.kind === 'moon') { ctx.beginPath(); ctx.arc(q[0] + R * 0.42, q[1] - R * 0.18, R * 0.92, Math.PI * 0.62, Math.PI * 1.36); ctx.stroke(); }
    else { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-0.38); ctx.beginPath(); ctx.ellipse(0, 0, R * 1.9, R * 0.5, 0, Math.PI * 1.02, Math.PI * 1.98, true); ctx.stroke(); ctx.restore(); }
  }
  // now and then a shooting star
  if (!reduce) { const cyc = (T % 5.5) / 5.5, sx = W * (0.15 + ((Math.floor(T / 5.5) * 0.37) % 0.7)), sy = H * 0.12; if (cyc < 0.16) { const t2 = cyc / 0.16, x2 = sx + t2 * W * 0.22, y2 = sy + t2 * H * 0.12; const gl = ctx.createLinearGradient(x2 - W * 0.08, y2 - H * 0.045, x2, y2); gl.addColorStop(0, `rgba(${INK},0)`); gl.addColorStop(1, `rgba(${INK},${(0.7 * d * (1 - t2)).toFixed(3)})`); ctx.strokeStyle = gl; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x2 - W * 0.08, y2 - H * 0.045); ctx.lineTo(x2, y2); ctx.stroke(); } }
}
// the world's things between zLo and zHi (so what stands behind a gate can be drawn before it, the rest after)
function elements(w, A, zLo = -1e9, zHi = 1e9) {
  const inR = (z) => z >= zLo && z < zHi;
  if (w === 0) {
    const t = reduce ? 0 : T, kL = passed(2, 0);
    // far ranges: a quiet ridgeline each, the nearer hiding the farther
    for (const mt of mounts) {
      if (!near(mt.z, 40)) continue;
      const dz = mt.z - camZ, Q = mt.pts.map(V), first = Q[0], last = Q[Q.length - 1]; if (!first || !last) continue;
      const a = A * clamp((40 - dz) / 10);
      // (far off, so they form over the whole walk: points at first, the ridgeline drawn by its middle, whole near the end)
      const fm = formAt(lerp(6, -1.2, clamp((penZ - 2) / (CL0 - 4)))), kc = kL * fm.fill;
      dotsOn(Q, fm.scatter, a * fm.dots * 0.8, '', mt.z);
      if (fm.fill > 0.01) { polyline(Q, Q.length); ctx.lineTo(last[0], H * 2); ctx.lineTo(first[0], H * 2); ctx.closePath(); cutOut(a * fm.fill); }
      lineOn(Q, fm.line, inkA(kc * 0.6, 0.32 * a), 1, false, 1);
    }
    for (const cl of clouds) {
      if (!near(cl.z)) continue;
      const dz = cl.z - camZ, fm = formAt((cl.z - penZ) / 1.6), k = passed(cl.z - 3), fa = fogA(dz) * A, Q = cl.pts.map((p) => V([p[0] + (reduce ? 0 : Math.sin(T * 0.08 + cl.ci) * 0.15), p[1], p[2]]));
      dotsOn(Q, fm.scatter, fa * fm.dots * 0.7, '', cl.ci + 50);
      if (fm.fill > 0.01) { polyline(Q, Q.length); ctx.closePath(); cutOut(fm.fill * fa); }
      lineOn(Q, fm.line, inkA(k * 0.7, 0.45 * fa), clamp(1.2 * AHEAD / dz, 0.6, 1.6), true, fm.fill);
    }
    // the hills, their ridges in ink, round trees on them
    for (const r of ridges) {
      if (!near(r.z)) continue;
      const dz = r.z - camZ, fm = formAt((r.z - penZ) / 1.4);
      const Q = r.pts.map(V), k = passed(r.z - 4), haze = clamp(dz / 14), a = fogA(dz) * A * (1 - 0.45 * haze);
      dotsOn(Q, fm.scatter, a * fm.dots * 0.75, '', r.k + 100);
      if (fm.fill > 0.01 && Q[0] && Q[Q.length - 1]) { const first = Q[0], lastQ = Q[Q.length - 1]; polyline(Q, Q.length); ctx.lineTo(lastQ[0], H * 2); ctx.lineTo(first[0], H * 2); ctx.closePath(); cutOut(fm.fill * fogA(dz) * A); }
      lineOn(Q, fm.line, inkA(k, 0.7 * a), clamp(1.4 * AHEAD / dz, 0.6, 2), false, fm.fill);
      if (fm.line < 0.6) continue;
      for (const tr of r.trees) {
        const [x, y] = r.pts[tr.i], b0 = V([x, y + 0.02, r.z]), b1 = V([x, y - 0.12 * tr.s, r.z]), cc = V([x, y - 0.2 * tr.s, r.z]); if (!b0 || !b1 || !cc) continue;
        const R = 0.1 * tr.s * F3 / dz, lw = clamp(R * 0.1, 0.8, 1.8);
        ctx.strokeStyle = inkA(k, 0.7 * a); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(b0[0], b0[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke();
        // (a ring drawn round, then the paper inside it)
        const ring = ringPts(cc[0], cc[1], R, 24); polyline(ring, 24); ctx.closePath(); cutOut(fm.fill * fogA(dz) * A);
        lineOn(ring, 1, inkA(k, 0.7 * a), lw, true, fm.fill);
      }
    }
    // the other wires, crossarm to crossarm, sagging between the poles, drawn as far as the pen has gone
    const wireAt = (i, s, f) => { const t0 = pathAt(poles[i]), t1 = pathAt(poles[i + 1]); return [lerp(t0[0], t1[0], f) + s, lerp(t0[1], t1[1], f) + 0.07 + 0.16 * 4 * f * (1 - f), lerp(poles[i], poles[i + 1], f)]; };
    for (let i = 0; i + 1 < poles.length; i++) {
      if (penZ < poles[i]) continue;
      const fMax = clamp((penZ - poles[i]) / (poles[i + 1] - poles[i])), k = passed(poles[i]);
      for (const s of [-0.2, 0.2]) {
        const Q = []; for (let n = 0; n <= 20; n++) { const p = wireAt(i, s, (n / 20) * fMax); Q.push(p[2] - camZ > 0.2 ? V(p) : null); }
        const mid = wireAt(i, s, 0.5), dz = Math.max(0.3, mid[2] - camZ);
        ctx.strokeStyle = inkA(k, 0.5 * fogA(dz) * A); ctx.lineWidth = clamp(1 * AHEAD / dz, 0.5, 1.4); polyline(Q, Q.length); ctx.stroke();
      }
    }
    for (const z of poles) {
      if (!near(z)) continue; const dz = z - camZ;
      if (penZ < z) { const top = pathAt(z), fm = formAt((z - penZ) / 1.2), col = []; for (let n = 0; n <= 10; n++) col.push(V([top[0], lerp(top[1], GROUND + 0.05, n / 10), z])); dotsOn(col, fm.scatter, 0.8 * fogA(dz) * A * fm.dots, '', z * 10); continue; }
      const top = pathAt(z), a = V(top), b = V([top[0], GROUND + 0.05, z]), ca = V([top[0] - 0.26, top[1] + 0.1, z]), cb = V([top[0] + 0.26, top[1] + 0.1, z]);
      if (!a || !b) continue;
      const k = passed(z), al = 0.85 * fogA(dz) * A;
      ctx.strokeStyle = inkA(k, al); ctx.lineWidth = clamp(2.2 * AHEAD / dz, 0.8, 4); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      if (ca && cb) { ctx.lineWidth = clamp(1.4 * AHEAD / dz, 0.6, 2.6); ctx.beginPath(); ctx.moveTo(ca[0], ca[1]); ctx.lineTo(cb[0], cb[1]); ctx.stroke(); }
      ctx.fillStyle = inkA(k, al);
      for (const s of [-0.2, 0.2]) { const ins = V([top[0] + s, top[1] + 0.06, z]); if (ins) { ctx.beginPath(); ctx.arc(ins[0], ins[1], clamp(0.022 * F3 / dz, 0.8, 3.2), 0, Math.PI * 2); ctx.fill(); } }
    }
    // birds on the wires, which take off as the camera comes near
    for (const bd of birds) {
      const p = wireAt(bd.i, bd.s, bd.f); if (penZ < p[2]) continue;
      const fly = reduce ? 0 : clamp((camZ - (p[2] - 2.4)) / 1.4), q = V([p[0] + fly * 1.5 * bd.dir, p[1] - fly * 1.8, p[2] + fly * 0.7]); if (!q || q[2] > FAR3) continue;
      const L = 0.04 * F3 / q[2], a = fogA(q[2]) * A * (1 - clamp((fly - 0.75) / 0.25)); if (a <= 0.02) continue;
      ctx.fillStyle = ctx.strokeStyle = inkA(passed(p[2]), 0.9 * a);
      if (fly <= 0) { ctx.beginPath(); ctx.ellipse(q[0], q[1] - L * 0.55, L * 0.75, L * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(q[0] + bd.dir * L * 0.6, q[1] - L * 1.05, L * 0.32, 0, Math.PI * 2); ctx.fill(); }
      else { const fl = Math.sin(t * 14 + bd.ph) * 0.6; ctx.lineWidth = Math.max(1, L * 0.22); ctx.beginPath(); ctx.moveTo(q[0] - L * 1.3, q[1] - L * fl); ctx.quadraticCurveTo(q[0] - L * 0.4, q[1] - L * 0.5, q[0], q[1]); ctx.quadraticCurveTo(q[0] + L * 0.4, q[1] - L * 0.5, q[0] + L * 1.3, q[1] - L * fl); ctx.stroke(); }
    }
    // grass in tufts, some with a small flower (a ring)
    for (const g of grass) {
      if (!near(g.z, 10) || penZ < g.z) continue;
      const dz = g.z - camZ, k = passed(g.z), sw = reduce ? 0 : Math.sin(t * 1.8 + g.z * 3) * 0.012, al = 0.6 * A * clamp((dz - 0.3) / 0.6);
      ctx.strokeStyle = inkA(k, al); ctx.lineWidth = clamp(1.1 * AHEAD / dz, 0.5, 1.8); ctx.beginPath();
      for (const b of g.blades) { const base = V([g.x + b.dx, GROUND, g.z]), mid = V([g.x + b.dx + b.lean * 0.3, GROUND - b.h * 0.55, g.z]), tip = V([g.x + b.dx + b.lean + sw, GROUND - b.h, g.z]); if (!base || !mid || !tip) continue; ctx.moveTo(base[0], base[1]); ctx.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]); }
      ctx.stroke();
      if (g.flower) { const b = g.blades[2], f = V([g.x + b.dx + b.lean + sw, GROUND - b.h - 0.012, g.z]); if (f) { ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(f[0], f[1], clamp(0.024 * F3 / dz, 1.2, 4.5), 0, Math.PI * 2); ctx.stroke(); } }
    }
    return;
  }
  if (w === 1) { seaElements(A); return; }
  spaceElements(A, inR);
}
// the sea seen straight down the fishing line, drawn in ink: what is near passes outwards, what is deep waits in the
// middle. A thing in front is cut out of the drawing (the paper shows through it) before its outline is drawn.
function seaElements(A) {
  const t = reduce ? 0 : T, dk = depthK(), inSea = ease((penZ - ZS) / 0.6) * A, ahead = (y) => y > camY - 1 && y < camY + FAR3;
  if (inSea <= 0) return;
  // (how far below the hook a thing is, in the measure formAt takes: things form as the hook sinks to them)
  const hookY = seaPath(penZ)[1], formY = (y) => formAt((y - hookY) / 2.2);
  // in the shallows, the water drawn as wavering lines, layer under layer (the two nearest layers a little way ahead,
  // two families of wavy lines crossing; each layer one path, one stroke)
  const net = inSea * clamp(1 - dk / 0.16);
  if (net > 0) {
    ctx.lineWidth = 1; let drawn = 0;
    for (let li = 1; li <= 7 && drawn < 2; li++) {
      const y = li * 6, d = y - camY; if (d < 6 || d > 20) continue;
      const al = net * 0.16 * clamp((d - 6) / 3) * clamp((20 - d) / 6); if (al < 0.01) continue;
      drawn++;
      const zc = zOfDepth(y), cx = xAt(zc);
      ctx.strokeStyle = `rgba(${INK},${al.toFixed(3)})`; ctx.beginPath();
      for (let f = 0; f < 2; f++) {
        const an = f * 1.15 + li * 0.4, dx = Math.cos(an), dz = Math.sin(an);
        for (let i = -5; i <= 5; i++) {
          let pen = false;
          for (let a = -6.4; a <= 6.41; a += 0.8) {
            const o = i * 1.1 + 0.3 * Math.sin(a * 1.3 + t * 0.9 + i * 1.7 + f * 2.1), px = a * dx - o * dz, pz = a * dz + o * dx;
            const q = px * px + pz * pz < 40 ? V([cx + px, y, zc + pz]) : null;
            if (!q) { pen = false; continue; } if (pen) ctx.lineTo(q[0], q[1]); else { ctx.moveTo(q[0], q[1]); pen = true; }
          }
        }
      }
      ctx.stroke();
    }
  }
  // a kelp forest: long stalks out of the deep, swaying, blades along them, all leading down to the middle
  // (each stalk one ribbon, its blades one path)
  for (const k of kelps) {
    const y0 = Math.max(-1, camY + 0.45), y1 = Math.min(k.y1, camY + FAR3); if (y0 >= y1) continue;
    const at = (y) => [k.x + Math.sin(y * 0.18 + t * 0.8 + k.ph) * 0.3, y, k.z + Math.cos(y * 0.15 + t * 0.7 + k.ph) * 0.2];
    const P = [], Py = []; for (let y = y0; y <= y1; y += 0.8) { const q = V(at(y)); if (q) { P.push(q); Py.push(y); } }
    if (P.length < 2) continue;
    // (whole down to a little below the hook, a drawn stalk further down, points beyond)
    const nFill = Py.filter((y) => formY(y).fill > 0.5).length, nLine = Py.filter((y) => formY(y).line > 0.3).length;
    { const fa0 = fogA(P[0][2]) * inSea; dotsOn(P.slice(nLine), 0.35, 0.8 * fa0, '', k.ph * 100); if (nLine > nFill) lineOn(P.slice(Math.max(0, nFill - 1), nLine), 1, `rgba(${INK},${(0.35 * fa0).toFixed(3)})`, 1, false, 0); }
    if (nFill < 2) continue;
    P.length = nFill; const yEnd = Py[nFill - 1];
    const Lft = [], Rgt = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], nx = -(b[1] - a[1]), ny = b[0] - a[0], n = Math.hypot(nx, ny) || 1, w = clamp((0.07 * F3) / P[i][2], 0.7, 14) / 2;
      Lft.push([P[i][0] + (nx / n) * w, P[i][1] + (ny / n) * w]); Rgt.push([P[i][0] - (nx / n) * w, P[i][1] - (ny / n) * w]);
    }
    const fa = (fogA(P[P.length - 1][2]) * 0.35 + 0.65 * fogA(P[0][2])) * inSea;
    ctx.beginPath(); ctx.moveTo(Lft[0][0], Lft[0][1]);
    for (const q of Lft) ctx.lineTo(q[0], q[1]); for (let i = Rgt.length - 1; i >= 0; i--) ctx.lineTo(Rgt[i][0], Rgt[i][1]); ctx.closePath(); cutOut(fa);
    ctx.strokeStyle = `rgba(${INK},${(0.5 * fa).toFixed(3)})`; ctx.lineWidth = 1; polyline(Lft, Lft.length); ctx.stroke(); polyline(Rgt, Rgt.length); ctx.stroke();
    ctx.beginPath();
    for (let y = Math.ceil(y0 / k.gap) * k.gap, n = 0; y < yEnd; y += k.gap, n++) {
      const b = at(y), q = V(b); if (!q) continue; const r = Math.hypot(b[0] - camX, b[2] - camZ) || 1, side = n % 2 ? 1 : -1, ox = ((b[0] - camX) / r) * 0.5 + side * ((b[2] - camZ) / r) * 0.25, oz = ((b[2] - camZ) / r) * 0.5 - side * ((b[0] - camX) / r) * 0.25;
      const tp = V([b[0] + ox, y + 0.35, b[2] + oz]); if (!tp) continue;
      const mx = (q[0] + tp[0]) / 2, my = (q[1] + tp[1]) / 2, nx = -(tp[1] - q[1]) * 0.28, ny = (tp[0] - q[0]) * 0.28;
      ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(mx + nx, my + ny, tp[0], tp[1]); ctx.quadraticCurveTo(mx - nx, my - ny, q[0], q[1]);
    }
    cutOut(fa); ctx.stroke();
  }
  // specks drifting in the water, more of them the deeper it goes
  ctx.fillStyle = `rgb(${INK})`;
  for (const sn of snow) {
    const p = sn.p; if (!ahead(p[1])) continue; const q = V([p[0] + Math.sin(t * 0.4 + sn.ph * 6) * 0.05, p[1] + ((sn.ph + t * 0.02) % 1) * 0.5, p[2]]); if (!q) continue;
    const r = clamp(1.2 * AHEAD / q[2], 0.6, 2); ctx.globalAlpha = inSea * fogA(q[2]) * (0.1 + 0.25 * clamp(dk / 0.5)); ctx.fillRect(q[0], q[1], r, r);
  }
  ctx.globalAlpha = 1;
  // in the deep, plankton giving off the CD light
  for (const g of glows) {
    const p = g.p; if (!ahead(p[1])) continue; const q = V(p); if (!q) continue;
    const a = inSea * fogA(q[2]) * clamp((dk - 0.45) / 0.2) * (reduce ? 0.7 : 0.45 + 0.55 * Math.sin(t * 1.7 + g.s * 40)); if (a < 0.03) continue;
    const r = clamp(2.4 * AHEAD / q[2], 0.8, 3.4); ctx.fillStyle = rgbA(CDL[(g.c + 1) % CDL.length], a.toFixed(3)); ctx.beginPath(); ctx.arc(q[0], q[1], r * 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(${INK},${(0.45 * a).toFixed(3)})`; ctx.fillRect(q[0] - 0.6, q[1] - 0.6, 1.2, 1.2);
  }
  // jellyfish from above: a round bell, its tentacles hanging down (towards the middle)
  for (const j of jellies) {
    const p = j.p; if (!ahead(p[1])) continue; const yb = p[1] + Math.sin(t * 0.9 + j.ph) * 0.08, q = V([p[0], yb, p[2]]); if (!q) continue;
    const R = (j.r * F3) / q[2], a0 = fogA(q[2]) * inSea, pl = 1 + 0.08 * Math.sin(t * 2 + j.ph); if (R > W) continue;
    // (points round where its bell will be, then its rim, then the jellyfish itself)
    const fm = formY(yb), a = a0 * fm.fill;
    dotsOn(ringPts(q[0], q[1], R, 10), fm.scatter, a0 * fm.dots, '', j.ph * 50); lineOn(ringPts(q[0], q[1], R, 24), fm.line * (1 - fm.fill), `rgba(${INK},${(0.45 * a0).toFixed(3)})`, 1, true, fm.fill);
    if (a <= 0.01) continue;
    ctx.strokeStyle = `rgba(${INK},${(0.4 * a).toFixed(3)})`; ctx.lineWidth = clamp(R * 0.05, 0.6, 1.4); ctx.beginPath();
    for (let n = 0; n < 8; n++) { const an = (n / 8) * Math.PI * 2 + j.ph, e0 = V([p[0] + Math.cos(an) * j.r * 0.7, yb, p[2] + Math.sin(an) * j.r * 0.7]), e1 = V([p[0] + Math.cos(an) * j.r * 0.5 + Math.sin(t * 2 + n) * 0.03, yb + j.r * 5, p[2] + Math.sin(an) * j.r * 0.5]); if (!e0 || !e1) continue; ctx.moveTo(e0[0], e0[1]); ctx.lineTo(e1[0], e1[1]); }
    ctx.stroke();
    ctx.beginPath(); ctx.arc(q[0], q[1], R * pl, 0, Math.PI * 2); cutOut(a);
    ctx.strokeStyle = `rgba(${INK},${(0.65 * a).toFixed(3)})`; ctx.lineWidth = clamp(R * 0.06, 0.8, 1.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(q[0], q[1], R * pl * 0.55, 0, Math.PI * 2); ctx.lineWidth = 0.8; ctx.stroke();
  }
  // a whale crossing slowly far below, seen from above
  if (whale && ahead(whale.c[1])) {
    const an = whale.h + t * 0.04, R = 6, wx = whale.c[0] + Math.cos(an) * R, wz = whale.c[2] + Math.sin(an) * R, hx = -Math.sin(an), hz = Math.cos(an), L = whale.L, wy = whale.c[1];
    const P = (u, v) => V([wx + hx * u * L - hz * v * L, wy, wz + hz * u * L + hx * v * L]);
    const body = [[0.5, 0], [0.46, 0.06], [0.32, 0.1], [0.12, 0.115], [-0.1, 0.095], [-0.3, 0.055], [-0.44, 0.022], [-0.47, 0.018]];
    const flap = reduce ? 0 : Math.sin(t * 0.9) * 0.04, out = [...body.map(([u, v]) => P(u, v)), P(-0.56, 0.14 + flap), P(-0.52, 0), P(-0.56, -0.14 + flap), ...body.slice().reverse().map(([u, v]) => P(u, -v))];
    const fins = [[P(0.2, 0.11), P(-0.02, 0.36 + flap), P(0.1, 0.115)], [P(0.2, -0.11), P(-0.02, -0.36 - flap), P(0.1, -0.115)]];
    const q = V([wx, wy, wz]);
    if (q && out.every(Boolean)) {
      const fm = formY(wy), a0 = fogA(q[2]) * inSea * 0.9, a = a0 * fm.fill;
      dotsOn(out, fm.scatter, a0 * fm.dots, '', 7); lineOn(out, fm.line * (1 - fm.fill), `rgba(${INK},${(0.5 * a0).toFixed(3)})`, 1.2, true, fm.fill);
      if (a > 0.01) {
        ctx.strokeStyle = `rgba(${INK},${(0.7 * a).toFixed(3)})`; ctx.lineWidth = 1.2;
        for (const fn of fins) if (fn.every(Boolean)) { ctx.beginPath(); ctx.moveTo(fn[0][0], fn[0][1]); ctx.quadraticCurveTo(fn[1][0], fn[1][1], fn[2][0], fn[2][1]); ctx.closePath(); cutOut(a); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(out[0][0], out[0][1]); for (const o of out.slice(1)) ctx.lineTo(o[0], o[1]); ctx.closePath(); cutOut(a); ctx.stroke();
        ctx.lineWidth = 0.8;
        for (const [u, v] of [[0.3, 0.03], [0.18, -0.05], [0.05, 0.04], [-0.1, -0.02], [-0.22, 0.03]]) { const sp = P(u, v); if (sp) { ctx.beginPath(); ctx.arc(sp[0], sp[1], Math.max(1, (0.12 * F3) / q[2]), 0, Math.PI * 2); ctx.stroke(); } }
      }
    }
  }
  // rays gliding round the line, seen from above
  for (const m of mantas) {
    if (!ahead(m.c[1])) continue; const an = m.ph + m.dir * t * 0.12, cx = m.c[0] + Math.cos(an) * m.R, cz = m.c[2] + Math.sin(an) * m.R, hx = -Math.sin(an) * m.dir, hz = Math.cos(an) * m.dir;
    const flap = 1 + (reduce ? 0 : 0.14 * Math.sin(t * 1.6 + m.ph)), s = m.s, P = (f, sd) => V([cx + hx * f * s + -hz * sd * s * flap, m.c[1] + Math.abs(sd) * 0.08, cz + hz * f * s + hx * sd * s * flap]);
    const nose = P(0.5, 0), lw = P(-0.05, 0.75), rw = P(-0.05, -0.75), back = P(-0.42, 0), tail = P(-1.2, 0), q = V([cx, m.c[1], cz]); if (!nose || !lw || !rw || !back || !tail || !q) continue;
    const fm = formY(m.c[1]), a0 = fogA(q[2]) * inSea, a = a0 * fm.fill, edge = [nose, lw, back, rw, nose];
    dotsOn(edge, fm.scatter, a0 * fm.dots, '', m.ph * 30); lineOn(edge, fm.line * (1 - fm.fill), `rgba(${INK},${(0.5 * a0).toFixed(3)})`, 1.2, true, fm.fill);
    if (a <= 0.01) continue;
    ctx.beginPath(); ctx.moveTo(nose[0], nose[1]); ctx.quadraticCurveTo((nose[0] + lw[0]) / 2 + (lw[0] - back[0]) * 0.15, (nose[1] + lw[1]) / 2 + (lw[1] - back[1]) * 0.15, lw[0], lw[1]); ctx.quadraticCurveTo((lw[0] + back[0]) / 2, (lw[1] + back[1]) / 2, back[0], back[1]); ctx.quadraticCurveTo((rw[0] + back[0]) / 2, (rw[1] + back[1]) / 2, rw[0], rw[1]); ctx.quadraticCurveTo((nose[0] + rw[0]) / 2 + (rw[0] - back[0]) * 0.15, (nose[1] + rw[1]) / 2 + (rw[1] - back[1]) * 0.15, nose[0], nose[1]);
    cutOut(a); ctx.strokeStyle = `rgba(${INK},${(0.7 * a).toFixed(3)})`; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.lineWidth = Math.max(1, Math.min(2, (0.02 * F3) / q[2])); ctx.beginPath(); ctx.moveTo(back[0], back[1]); ctx.lineTo(tail[0], tail[1]); ctx.stroke();
  }
  // fish circling the line in schools, seen from above
  for (const f of fish) {
    if (!ahead(f.y)) continue; const an = f.ph + f.dir * t * f.w, x = f.c[0] + Math.cos(an) * f.R, z = f.c[2] + Math.sin(an) * f.R, hx = -Math.sin(an) * f.dir, hz = Math.cos(an) * f.dir;
    const h = V([x + hx * f.sz, f.y, z + hz * f.sz]), tl = V([x - hx * f.sz, f.y, z - hz * f.sz]); if (!h || !tl) continue;
    const fm = formY(f.y), L = Math.hypot(h[0] - tl[0], h[1] - tl[1]) / 2, a0 = fogA(h[2]) * inSea * (1 - 0.5 * dk), a = a0 * fm.fill; if (L < 0.4 || L > W) continue;
    if (fm.fill < 0.05) { ctx.fillStyle = `rgba(${INK},${(0.5 * a0 * fm.dots).toFixed(3)})`; ctx.fillRect((h[0] + tl[0]) / 2 - 1, (h[1] + tl[1]) / 2 - 1, 2, 2); continue; }
    const ang = Math.atan2(h[1] - tl[1], h[0] - tl[0]), mx = (h[0] + tl[0]) / 2, my = (h[1] + tl[1]) / 2, wig = reduce ? 0 : Math.sin(t * 9 + f.ph * 7) * 0.3;
    ctx.save(); ctx.translate(mx, my); ctx.rotate(ang); ctx.strokeStyle = `rgba(${INK},${(0.75 * a).toFixed(3)})`; ctx.lineWidth = clamp(L * 0.08, 0.7, 1.4);
    ctx.beginPath(); ctx.moveTo(L, 0); ctx.quadraticCurveTo(0, -L * 0.72, -L * 0.8, 0); ctx.lineTo(-L * 1.5, -L * (0.42 + wig * 0.3)); ctx.lineTo(-L * 1.5, L * (0.42 - wig * 0.3)); ctx.lineTo(-L * 0.8, 0); ctx.quadraticCurveTo(0, L * 0.72, L, 0);
    cutOut(a); ctx.stroke(); ctx.restore();
  }
  // bubbles rising past the camera
  for (const b of bubbles) {
    const p = b.p, y = p[1] - (((b.off + t * 0.05 * b.v) % 1) * 6); if (!ahead(y)) continue; const q = V([p[0] + Math.sin(t + b.off * 9) * 0.04, y, p[2]]); if (!q) continue;
    const r = (b.r * F3) / q[2], a = fogA(q[2]) * inSea; if (r > W * 0.4) continue;
    ctx.strokeStyle = `rgba(${INK},${(0.45 * a).toFixed(3)})`; ctx.lineWidth = clamp(r * 0.04, 0.7, 1.4); ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, Math.PI * 2); cutOut(0.9 * a); ctx.stroke();
    ctx.beginPath(); ctx.arc(q[0], q[1], r * 0.62, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
  }
  // the jellyfish of light each message of the sea is set on: the line threads through the middle of its bell; drawn in
  // ink until the hook reaches it, then the CD light fills it and stays
  OBJ.sea.forEach((sz, i) => {
    const c = seaPath(sz), q = V(c); if (!q || !ahead(c[1])) return;
    const lit = ease(clamp((penZ - sz) / 0.35)), R = (0.32 * F3) / q[2], pl = 1 + (reduce ? 0 : 0.05 * Math.sin(t * 1.8 + i));
    if (R > W * 1.5) return;
    const a = inSea * fogA(q[2]) * clamp((q[2] - 0.6) / 1.2), col = CDL[i % CDL.length];
    // tentacles hanging down, which seen from above run in towards the middle
    ctx.strokeStyle = `rgba(${INK},${(0.4 * a).toFixed(3)})`; ctx.lineWidth = clamp(R * 0.03, 0.7, 1.4); ctx.beginPath();
    for (let n = 0; n < 12; n++) { const an = (n / 12) * Math.PI * 2 + i, e0 = V([c[0] + Math.cos(an) * 0.25, c[1], c[2] + Math.sin(an) * 0.25]), e1 = V([c[0] + Math.cos(an) * 0.13 + Math.sin(t * 1.6 + n) * 0.03, c[1] + 2.4, c[2] + Math.sin(an) * 0.13]); if (!e0 || !e1) continue; ctx.moveTo(e0[0], e0[1]); ctx.lineTo(e1[0], e1[1]); }
    ctx.stroke();
    // the bell: paper until it is reached, then the CD light; a rim and an inner ring around the line, in ink
    ctx.beginPath(); ctx.arc(q[0], q[1], R * pl, 0, Math.PI * 2); cutOut(a);
    if (lit > 0) { const gl = ctx.createRadialGradient(q[0], q[1], R * 0.2, q[0], q[1], R * pl); gl.addColorStop(0, rgbA(col, (0.95 * lit * a).toFixed(3))); gl.addColorStop(1, rgbA(holoAt(i + 1.5), (0.6 * lit * a).toFixed(3))); ctx.fillStyle = gl; ctx.fill(); }
    ctx.strokeStyle = `rgba(${INK},${(0.75 * a).toFixed(3)})`; ctx.lineWidth = clamp(R * 0.025, 1, 1.8); ctx.stroke();
    ctx.beginPath(); ctx.arc(q[0], q[1], R * 0.45 * pl, 0, Math.PI * 2); ctx.lineWidth = 1; ctx.stroke();
  });
  // a thin stream of bubbles going up from the hook
  const tip = seaPath(penZ);
  for (let i = 0; i < 16; i++) {
    const ph = reduce ? i / 16 : (t * 0.45 + i / 16) % 1, q = V([tip[0] + Math.sin(i * 2.3 + t * 2) * 0.05 * ph, tip[1] - ph * 3.6, tip[2] + Math.cos(i * 1.7 + t * 2) * 0.05 * ph]); if (!q) continue;
    const r = clamp(((0.012 + 0.022 * ph) * F3) / q[2], 1, 9), a = inSea * (1 - ph) * 0.6;
    ctx.strokeStyle = `rgba(${INK},${a.toFixed(3)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, Math.PI * 2); ctx.stroke();
  }
}
// the works' colours, for the stars of the music: each cover's liveliest colour (the most vivid sixth of it, kept dark
// enough to read on the paper), read once the record is near and its covers are fetched (62-stage-loop), the featured
// works first; until a cover has come, its star keeps a colour of the CD light
let coverCols = null;
function readCovers() {
  if (coverCols) return; coverCols = [];
  const c2 = document.createElement('canvas'); c2.width = c2.height = 16; const x2 = c2.getContext('2d', { willReadFrequently: true });
  const vivid = (img) => {
    x2.clearRect(0, 0, 16, 16); x2.drawImage(img, 0, 0, 16, 16); const d = x2.getImageData(0, 0, 16, 16).data, px = [];
    for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); px.push([((mx - mn) / (mx || 1)) * (mx / 255), d[i], d[i + 1], d[i + 2]]); }
    px.sort((a, b) => b[0] - a[0]); const top = px.slice(0, 42), c0 = [1, 2, 3].map((k) => top.reduce((sum, p) => sum + p[k], 0) / top.length);
    // (its colour made a little livelier, as a colour pencil would put it down)
    const m = (c0[0] + c0[1] + c0[2]) / 3, c = c0.map((v) => clamp(m + (v - m) * 1.5, 0, 255)), l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
    return l > 170 ? c.map((v) => (v * 170) / l) : c;
  };
  const order = [...items.filter((li) => li.classList.contains('pin')), ...items.filter((li) => !li.classList.contains('pin'))].slice(0, 16);
  order.forEach((li, j) => {
    const im0 = li.querySelector('.jy-vy img'), src = im0 && im0.getAttribute('src'); if (!src) return;
    const im = new Image(); im.decoding = 'async'; im.onload = () => { try { coverCols[j] = vivid(im); } catch (e) { /* (a cover that cannot be read keeps its CD light) */ } }; im.src = src;
  });
}
const coverCol = (j) => (coverCols && coverCols[j]) || CDL[j % CDL.length];
function spaceElements(A, inR) {
  // space: points of graphite all around, a few of them sparkling; the stars of the constellation are where the line
  // turns: drawn round until the line reaches them, then filled, in ink in the case, in a work's colour in the music
  for (const st of stars) {
    if (!inR(st.z) || !near(st.z, 20) || penZ < st.z - 12) continue;
    const q = V([st.x, st.y, st.z]); if (!q) continue;
    const k = passed(st.z - 2), a = A * fogA(q[2]) * clamp((penZ - (st.z - 12)) / 2) * (reduce ? 0.7 : 0.6 + 0.3 * Math.sin(T * 1.4 + st.s * 30));
    const r = clamp(1.8 * AHEAD / q[2], 0.7, 2.6), col = `rgba(${INK},${(a * (0.22 + 0.38 * k)).toFixed(3)})`;
    if (st.sparkle) { const L = r * 3; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(q[0] - L, q[1]); ctx.lineTo(q[0] + L, q[1]); ctx.moveTo(q[0], q[1] - L); ctx.lineTo(q[0], q[1] + L); ctx.stroke(); }
    else { ctx.fillStyle = col; ctx.fillRect(q[0] - r / 2, q[1] - r / 2, r, r); }
  }
  const m0 = 2 + OBJ.space.length;
  for (let i = 0; i < STARS.length; i++) {
    const sp = STARS[i]; if (!inR(sp[2]) || sp[2] > TAIL || !near(sp[2]) || penZ < sp[2] - 10) continue;
    const q = V(sp); if (!q) continue;
    const k = passed(sp[2], 0), lit = penZ >= sp[2], a = A * fogA(q[2]), R = clamp(0.07 * F3 / q[2], 3, 14) * (lit ? 1.3 : 1);
    ctx.beginPath();
    for (let j = 0; j < 8; j++) { const an = (j / 8) * Math.PI * 2 - Math.PI / 2, rr = j % 2 ? R * 0.38 : R; ctx.lineTo(q[0] + Math.cos(an) * rr, q[1] + Math.sin(an) * rr); }
    ctx.closePath(); cutOut(a);
    if (lit && i >= m0) {
      // (the work's colour washed round the star, as a colour put down on the paper for the first time)
      const c = coverCol(i - m0), kk = a * Math.max(0.6, k), gl = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], R * 3.6);
      gl.addColorStop(0, rgbA(c, (0.55 * kk).toFixed(3))); gl.addColorStop(0.5, rgbA(c, (0.22 * kk).toFixed(3))); gl.addColorStop(1, rgbA(c, 0)); ctx.save(); ctx.fillStyle = gl; ctx.fillRect(q[0] - R * 3.6, q[1] - R * 3.6, R * 7.2, R * 7.2); ctx.restore();
      ctx.fillStyle = rgbA(c, kk.toFixed(3)); ctx.fill();
    } else if (lit) { ctx.fillStyle = `rgba(${INK},${(0.85 * a * Math.max(0.6, k)).toFixed(3)})`; ctx.fill(); }
    ctx.strokeStyle = `rgba(${INK},${((lit ? 0.7 : 0.45) * a).toFixed(3)})`; ctx.lineWidth = 1; ctx.stroke();
  }
}
