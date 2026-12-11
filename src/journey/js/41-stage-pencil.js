// The pencil: every line on the stage's canvas drawn by hand, as a doodle is drawn, in a pencil's grain.
// A path's points are pushed about by a turbulent field (a smooth swirl a few dozen px wide) that changes a few times
// a second, so the lines boil as a hand-drawn film's do, and each point is a little rough; its strokes and fills are
// laid on in the grain of a pencil on paper. Masks (any other compositing) and pictures (drawImage) are left as they
// are, and with reduced motion the field holds still. (The canvas's own methods are taken over on this one canvas, so
// the parts that draw the worlds draw as they always have.)
{
  const nat = {}, P = CanvasRenderingContext2D.prototype;
  for (const k of ['beginPath', 'moveTo', 'lineTo', 'closePath', 'stroke', 'fill', 'save', 'restore', 'fillRect']) nat[k] = P[k].bind(ctx);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  // (how far the field pushes and how rough a point is, in px; how wide its swirls are; how many times a second it
  // changes; how long a piece of a line is pushed as one, and of a round)
  const AMP = 2.6, ROUGH = 0.55, CELL = 40, BOIL = 8, STEP = 11, ROUND_STEP = 5, TAU = Math.PI * 2;
  const hash = (x, y, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1440670441); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // the field: a lattice of pushes, made again when it changes (a few times a second) or the screen does
  let seed = -1, gw = 0, gh = 0, grid = new Float32Array(0), amp = AMP;
  function field() {
    const s = still.matches ? 0 : Math.floor(T * BOIL), w = Math.ceil(W / CELL) + 3, h = Math.ceil(H / CELL) + 3;
    if (s === seed && w === gw && h === gh) return;
    seed = s; gw = w; gh = h; amp = AMP * Math.max(1, PZ * 0.85);
    if (grid.length < w * h * 2) grid = new Float32Array(w * h * 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = hash(i, j, s) * TAU, m = 0.35 + 0.65 * hash(i, j, s + 7919), o = (j * w + i) * 2; grid[o] = Math.cos(a) * m; grid[o + 1] = Math.sin(a) * m; }
  }
  // the canvas's transform when the path is made (a part may turn or move the canvas to draw a piece), in screen px
  let ma = 1, mb = 0, mc = 0, md = 1, me = 0, mf = 0, ia = 1, ib = 0, ic = 0, id = 1, ms = 1, fresh = false;
  function mat() {
    const t = ctx.getTransform(), d = DPR || 1; ma = t.a / d; mb = t.b / d; mc = t.c / d; md = t.d / d; me = t.e / d; mf = t.f / d;
    const det = ma * md - mb * mc || 1; ia = md / det; ib = -mb / det; ic = -mc / det; id = ma / det; ms = Math.sqrt(Math.abs(det)); fresh = true;
  }
  for (const k of ['translate', 'rotate', 'scale', 'setTransform', 'resetTransform', 'transform']) { const f = P[k].bind(ctx); ctx[k] = (...a) => { fresh = false; return f(...a); }; }
  // (a canvas made a new size, which its transform is then set for, has forgotten its colours: they are given again)
  { const f = ctx.setTransform; ctx.setTransform = (...a) => { natS = natF = null; gco = GC.get.call(ctx); return f(...a); }; }
  // where a point of the path goes: pushed by the field where it is on the screen, and a little rough
  let ox = 0, oy = 0;
  function push(x, y) {
    if (!fresh) mat();
    const sx = ma * x + mc * y + me, sy = mb * x + md * y + mf;
    let gx = sx / CELL + 1, gy = sy / CELL + 1; gx = gx < 0 ? 0 : gx > gw - 1.001 ? gw - 1.001 : gx; gy = gy < 0 ? 0 : gy > gh - 1.001 ? gh - 1.001 : gy;
    const i = gx | 0, j = gy | 0, u = gx - i, v = gy - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), o = (j * gw + i) * 2, o2 = o + gw * 2;
    const dx = (grid[o] * (1 - su) + grid[o + 2] * su) * (1 - sv) + (grid[o2] * (1 - su) + grid[o2 + 2] * su) * sv;
    const dy = (grid[o + 1] * (1 - su) + grid[o + 3] * su) * (1 - sv) + (grid[o2 + 1] * (1 - su) + grid[o2 + 3] * su) * sv;
    const h = hash(Math.round(sx * 1.5), Math.round(sy * 1.5), seed + 31), rx = dx * amp + ((h * 65536) % 1 - 0.5) * 2 * ROUGH, ry = dy * amp + (h - 0.5) * 2 * ROUGH;
    ox = x + ia * rx + ic * ry; oy = y + ib * rx + id * ry;
  }
  // the path, made of pushed points: lines in short pieces, curves, arcs and ellipses as many points along them
  // (a line given in pieces shorter than a few px is drawn through every few px of it: the pencil does not need them
  // all, and they would each be pushed and drawn; the last of them is drawn before anything else is done to the path)
  let px = 0, py = 0, has = false, sx0 = 0, sy0 = 0, lx = 0, ly = 0, pend = false;
  const MIN = 3;
  const to = (x, y) => { push(x, y); nat.lineTo(ox, oy); };
  const flush = () => { if (pend) { pend = false; to(px, py); lx = px; ly = py; } };
  // (the part [t0, t1] of a line from a to b that is on the screen, a little beyond its edges: Liang and Barsky's)
  const span = [0, 0];
  function onScreen(ax, ay, bx, by) {
    const x0 = ma * ax + mc * ay + me, y0 = mb * ax + md * ay + mf, dx = ma * (bx - ax) + mc * (by - ay), dy = mb * (bx - ax) + md * (by - ay);
    let t0 = 0, t1 = 1;
    const edge = (p, q) => { if (p === 0) return q >= 0; const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true; };
    if (edge(-dx, x0 + 24) && edge(dx, W + 24 - x0) && edge(-dy, y0 + 24) && edge(dy, H + 24 - y0)) { span[0] = t0; span[1] = t1; } else { span[0] = 1; span[1] = 0; }
    return span;
  }
  const len = (dx, dy) => { const a = ma * dx + mc * dy, b = mb * dx + md * dy; return Math.sqrt(a * a + b * b); };
  ctx.beginPath = () => { has = pend = false; field(); nat.beginPath(); };
  ctx.moveTo = (x, y) => { flush(); push(x, y); nat.moveTo(ox, oy); px = sx0 = lx = x; py = sy0 = ly = y; has = true; };
  ctx.lineTo = (x, y) => {
    if (!has) { ctx.moveTo(x, y); return; }
    if (!fresh) mat();
    const L = len(x - lx, y - ly); px = x; py = y;
    if (L < MIN) { pend = true; return; }
    pend = false;
    // (only the part of it on the screen is drawn in pieces: off the screen one push at each end is enough)
    const [t0, t1] = onScreen(lx, ly, x, y), n = t1 > t0 ? Math.max(1, Math.min(160, Math.ceil((L * (t1 - t0)) / STEP))) : 0;
    if (t0 > 0.001) to(lx + (x - lx) * t0, ly + (y - ly) * t0);
    for (let k = 1; k < n; k++) { const t = t0 + ((t1 - t0) * k) / n; to(lx + (x - lx) * t, ly + (y - ly) * t); }
    if (t1 < 0.999 && t1 > t0) to(lx + (x - lx) * t1, ly + (y - ly) * t1);
    to(x, y); lx = x; ly = y;
  };
  ctx.quadraticCurveTo = (cx, cy, x, y) => {
    if (!has) ctx.moveTo(cx, cy);
    flush(); if (!fresh) mat();
    const x0 = px, y0 = py, n = Math.max(2, Math.min(96, Math.ceil((len(cx - x0, cy - y0) + len(x - cx, y - cy)) / STEP)));
    for (let k = 1; k <= n; k++) { const t = k / n, s = 1 - t; to(s * s * x0 + 2 * s * t * cx + t * t * x, s * s * y0 + 2 * s * t * cy + t * t * y); }
    px = lx = x; py = ly = y;
  };
  ctx.bezierCurveTo = (c1x, c1y, c2x, c2y, x, y) => {
    if (!has) ctx.moveTo(c1x, c1y);
    flush(); if (!fresh) mat();
    const x0 = px, y0 = py, n = Math.max(2, Math.min(128, Math.ceil((len(c1x - x0, c1y - y0) + len(c2x - c1x, c2y - c1y) + len(x - c2x, y - c2y)) / STEP)));
    for (let k = 1; k <= n; k++) { const t = k / n, s = 1 - t, A = s * s * s, B = 3 * s * s * t, C = 3 * s * t * t, D = t * t * t; to(A * x0 + B * c1x + C * c2x + D * x, A * y0 + B * c1y + C * c2y + D * y); }
    px = lx = x; py = ly = y;
  };
  // (an arc's sweep as the canvas reads it: clockwise from a0 to a1, or the other way, a whole turn at most)
  const sweepOf = (a0, a1, ccw) => { let s = ccw ? a0 - a1 : a1 - a0; if (s >= TAU) s = TAU; else { s %= TAU; if (s < 0) s += TAU; } return ccw ? -s : s; };
  function round(x, y, rx, ry, rot, a0, a1, ccw) {
    if (!fresh) mat();
    const sw = sweepOf(a0, a1, ccw), cr = Math.cos(rot), sr = Math.sin(rot), n = Math.max(8, Math.min(120, Math.ceil((Math.abs(sw) * Math.max(rx, ry) * ms) / ROUND_STEP)));
    let c = Math.cos(a0) * rx, s = Math.sin(a0) * ry;
    const x0 = x + c * cr - s * sr, y0 = y + c * sr + s * cr;
    if (has) { ctx.lineTo(x0, y0); flush(); } else ctx.moveTo(x0, y0);
    for (let k = 1; k <= n; k++) { const t = a0 + (sw * k) / n; c = Math.cos(t) * rx; s = Math.sin(t) * ry; px = x + c * cr - s * sr; py = y + c * sr + s * cr; to(px, py); }
    lx = px; ly = py;
  }
  ctx.arc = (x, y, r, a0, a1, ccw = false) => round(x, y, r, r, 0, a0, a1, ccw);
  ctx.ellipse = (x, y, rx, ry, rot, a0, a1, ccw = false) => round(x, y, rx, ry, rot, a0, a1, ccw);
  ctx.closePath = () => { flush(); nat.closePath(); px = lx = sx0; py = ly = sy0; };
  { const f = P.clip.bind(ctx); ctx.clip = (...a) => { flush(); return f(...a); }; }
  // the grain: a pencil's, in each colour it is laid on in (made once a colour, the colours being few), moved a
  // little each time the field changes, as each drawing of a hand-drawn film is a new one
  const G = 128, grain = new Float32Array(G * G);
  { const c = 32, cell = G / c, val = (i, j) => hash(((i % c) + c) % c, ((j % c) + c) % c, 4242);
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const gx = x / cell, gy = y / cell, i = Math.floor(gx), j = Math.floor(gy), u = gx - i, v = gy - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
      const clump = (val(i, j) * (1 - su) + val(i + 1, j) * su) * (1 - sv) + (val(i, j + 1) * (1 - su) + val(i + 1, j + 1) * su) * sv;
      const g = 0.5 * clump + 0.5 * hash(x, y, 77), k = Math.min(1, Math.max(0, (g - 0.15) / 0.7)); grain[y * G + x] = 0.38 + 0.62 * k * k * (3 - 2 * k);
    } }
  // (at most a few dozen colours have a grain of their own; any other is laid on in the grain of the nearest of them)
  const pats = new Map(), styles = new Map(), MAXP = 32;
  function patternOf(r, g, b) {
    const key = (r << 16) | (g << 8) | b; let p = pats.get(key); if (p) return p;
    if (pats.size >= MAXP) { let best = Infinity; for (const [k, q] of pats) { const d = (((k >> 16) & 255) - r) ** 2 + (((k >> 8) & 255) - g) ** 2 + ((k & 255) - b) ** 2; if (d < best) { best = d; p = q; } } return p; }
    const c = document.createElement('canvas'); c.width = c.height = G; const x = c.getContext('2d'), im = x.createImageData(G, G), d = im.data;
    for (let i = 0; i < G * G; i++) { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = Math.round(grain[i] * 255); }
    x.putImageData(im, 0, 0); p = ctx.createPattern(c, 'repeat'); p.s = -1; pats.set(key, p); return p;
  }
  // (a colour as the parts write it: '#rrggbb' or 'rgb(a)(r,g,b[,a])'; colours a step apart share a grain)
  function styleOf(st) {
    if (typeof st !== 'string') return null;
    let e = styles.get(st); if (e !== undefined) return e;
    if (styles.size > 800) styles.clear();
    let r, g, b, a = 1;
    if (st[0] === '#' && st.length === 7) { r = parseInt(st.slice(1, 3), 16); g = parseInt(st.slice(3, 5), 16); b = parseInt(st.slice(5, 7), 16); }
    else { const m = /^rgba?\(([^)]+)\)$/.exec(st); if (m) { const v = m[1].split(',').map(Number); r = v[0]; g = v[1]; b = v[2]; if (v.length > 3) a = v[3]; } }
    const q = (v) => Math.min(255, Math.round(v / 12) * 12);
    e = r == null || [r, g, b, a].some(Number.isNaN) ? null : { p: patternOf(q(r), q(g), q(b)), a };
    styles.set(st, e); return e;
  }
  // the colours the parts ask for are kept here and given to the canvas only as they are laid on (as a grain, or as
  // they are): the canvas would otherwise read every colour out and in again for every line
  const SS = Object.getOwnPropertyDescriptor(P, 'strokeStyle'), FS = Object.getOwnPropertyDescriptor(P, 'fillStyle'), GC = Object.getOwnPropertyDescriptor(P, 'globalCompositeOperation');
  let wantS = '#000000', wantF = '#000000', gco = 'source-over', natS = null, natF = null;
  const kept = [];
  Object.defineProperty(ctx, 'strokeStyle', { configurable: true, get: () => wantS, set: (v) => { wantS = v; } });
  Object.defineProperty(ctx, 'fillStyle', { configurable: true, get: () => wantF, set: (v) => { wantF = v; } });
  Object.defineProperty(ctx, 'globalCompositeOperation', { configurable: true, get: () => gco, set: (v) => { GC.set.call(ctx, v); gco = GC.get.call(ctx); } });
  ctx.save = () => { kept.push(wantS, wantF, gco); nat.save(); };
  ctx.restore = () => { nat.restore(); if (kept.length) { gco = kept.pop(); wantF = kept.pop(); wantS = kept.pop(); } natS = natF = null; fresh = false; };
  const plain = (fill) => { if (fill) { if (natF !== wantF) { FS.set.call(ctx, wantF); natF = wantF; } } else if (natS !== wantS) { SS.set.call(ctx, wantS); natS = wantS; } };
  // (the grain takes some of the ink off, so the line is laid on a little more heavily to stay as dark overall)
  function lay(fill, args) {
    flush();
    const e = gco === 'source-over' ? styleOf(fill ? wantF : wantS) : null;
    if (!e) { plain(fill); return fill ? nat.fill(...args) : nat.stroke(...args); }
    const p = e.p;
    if (p.s !== seed) { p.s = seed; p.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, Math.floor(hash(seed, 1, 5) * G), Math.floor(hash(seed, 2, 5) * G)])); }
    if (fill) { if (natF !== p) { FS.set.call(ctx, p); natF = p; } } else if (natS !== p) { SS.set.call(ctx, p); natS = p; }
    const ga = ctx.globalAlpha; ctx.globalAlpha = Math.min(1, ga * e.a * 1.2);
    if (fill) nat.fill(...args); else nat.stroke(...args);
    ctx.globalAlpha = ga;
  }
  ctx.stroke = (...a) => lay(false, a);
  ctx.fill = (...a) => lay(true, a);
  ctx.fillRect = (...a) => { plain(true); nat.fillRect(...a); };
}
