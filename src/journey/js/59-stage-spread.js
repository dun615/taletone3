// The spread: while a chapter's words are read they lie on a sheet of ink (dimmed and blurred under their cards) at
// the side on a wide screen, from below on a phone, and the world goes on beside them in full view: the camera turns
// the world's middle to the free part of the screen (lensX, lensY in V), so the land, the sea and space are seen with
// their words, as a drawing on the page beside its text. (The sheet: .jy-dimmer, 70-chat-room.)
const dimEl = $('.jy-dimmer');
// (how far the sheet reaches past the room, to leave its thread room inside it; how tall a phone's top bar is)
const SHEET_PAD = 64, SHEET_PAD_N = 44, TOP_N = 60;
// (where the sheet begins (x, or y on a phone), and from where it is ink enough for the room's thread to be drawn
// light on it: 57-stage-thread)
let sheetAt = null, sheetEdge = Infinity;
function placeSheet(dt) {
  const on = !!roomRect && roomEl.classList.contains('on');
  if (on) {
    const at = Math.round(NARROW ? roomRect.y - SHEET_PAD_N : roomRect.x - SHEET_PAD);
    if (at !== sheetAt) { sheetAt = at; dimEl.style.transform = NARROW ? `translateY(${at}px)` : `translateX(${at}px)`; }
    sheetEdge = sheetAt + (NARROW ? 14 : 18);
  }
  // the world's middle turned to the free part while the words are read, and back as they give way (at once with
  // reduced motion)
  const tx = on && !NARROW ? sheetAt / 2 - W / 2 : 0, ty = on && NARROW ? (TOP_N + sheetAt) / 2 - H * HZ : 0, k = reduce ? 1 : Math.min(1, dt * 3.5);
  lensX += (tx - lensX) * k; lensY += (ty - lensY) * k;
  if (Math.abs(tx - lensX) < 0.3) lensX = tx;
  if (Math.abs(ty - lensY) < 0.3) lensY = ty;
}
