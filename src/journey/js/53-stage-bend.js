// The pointer and the land's lines: the lines drawn near a mouse or a pen give way round it, and spring back when it
// leaves, as a line drawing answering the hand. A finger on a phone scrolls instead, so touch is left out.
// (bend.on is set while the land is drawn; polyline and the pen's line put their points through bendQ.)
const bend = { x: -1e4, y: -1e4, k: 0, want: 0, on: false };
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; bend.x = e.clientX; bend.y = e.clientY; bend.want = 1; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { bend.want = 0; });
addEventListener('blur', () => { bend.want = 0; });
// (eased in and out over a quarter of a second, every frame)
const bendFrame = (dt) => { bend.k += (bend.want - bend.k) * Math.min(1, dt * 8); };
// a screen point pushed out from the pointer: most at the pointer, none at the edge of its reach, never folding over
function bendQ(q) {
  if (!bend.on || bend.k < 0.01 || !q) return q;
  const R = Math.min(W, H) * 0.16, dx = q[0] - bend.x, dy = q[1] - bend.y, d2 = dx * dx + dy * dy; if (d2 >= R * R) return q;
  const d = Math.sqrt(d2) || 1, f = 1 - d / R, push = f * f * R * 0.45 * bend.k;
  return [q[0] + (dx / d) * push, q[1] + (dy / d) * push, q[2]];
}
