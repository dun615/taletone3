/* ---------------- each chapter written in where N4ML's line comes to it ----------------
   Nothing of a chapter is there before the line. As the line's end comes down the page with the reader (54-line-draw)
   it reaches, in the order they are read: the light at the edge of the chapter's frame; the chapter's ring, which the
   line goes once round (52-line), and its name, written out from the ring; the subtitle; then what the chapter holds,
   each in its own pace: the introduction line after line, each step as the others' line meets it, the case in the
   order it is told, the record's covers a row at a time, the letter one sentence after another, and the form. Pieces
   the line reaches together come one after another; a piece it passed out of sight is simply there. Once written, a
   piece stays. With reduced motion everything is simply there. */
// (the same list is in 40-line-and-film.css, which keeps these waiting from the first paint)
const WRITTEN = ['.jy-leak', '#home .jy-specks', '.jy-eyebrow', '.jy-ctl', '.jy-subt:not(.jy-subt-s)', '.jy-subt-s span',
  '.jy-sub', '.jy-who', '.jy-facts > dt', '.jy-facts > dd', '.jy-chap .jy-acts',
  '.jy-step', '.jy-case .jy-eye', '.jy-case h3', '.jy-ccover', '.jy-csteps > div', '.jy-lesson', '.jy-case .jy-btn',
  '.jy-tabs', '.jy-wk', '.jy-morebtn', '.jy-form'].join(',');
// how long after the one before a piece written together with it starts (ms): the letter is read a sentence at a
// time, the covers come quickly along a row, a chapter's name waits for its ring
const paceOf = (el) => (el.matches('#contact .jy-subt-s span') ? 280 : el.matches('.jy-wk') ? 45 : el.matches('.jy-ctl') ? 160 : 80);
document.documentElement.classList.add('jy-live');
let unwritten = [];
function measureUnwritten() {
  unwritten = $$(WRITTEN).filter((el) => !el.classList.contains('jy-on')).map((el) => {
    const r = rectOf(el);
    return r.width || r.height ? { el, y: r.top + atY(), x: r.left, h: r.height } : null; // (a hidden one waits for its turn)
  }).filter(Boolean).sort((a, b) => a.y - b.y || a.x - b.x);
}
function write(el, delay, now) {
  el.style.setProperty('--d', `${delay}ms`);
  el.classList.add('jy-on');
  // (once written it takes back its own transitions: a button's press, a cover's light)
  if (now) el.classList.add('jy-set'); else setTimeout(() => el.classList.add('jy-set'), delay + 1800);
  if (el.matches('.jy-ctl')) {
    const ring = LINE.rings && LINE.rings[el.closest('.jy-chap').dataset.n];
    if (ring) { ring.style.setProperty('--d', `${delay}ms`); ring.classList.add('jy-on'); if (now) ring.classList.add('jy-set'); }
  }
}
// (a leap: the reader moved the line's end more than half a screen at once, as when the scrollbar is dragged or End
// pressed; what it reaches then comes in together, each at its own short pace, instead of one after another. Only
// once the visitor has done something (`looked`, 54-line-draw): a page opened at a chapter is written in as usual)
let lastTip = 0;
function writeTo(tip) {
  const leap = looked && tip - lastTip > screenH() / 2;
  lastTip = tip;
  let delay = 0;
  while (unwritten.length && unwritten[0].y <= tip) {
    const { el, y, h } = unwritten.shift();
    if (el.classList.contains('jy-on')) continue;
    const gone = reduce || y + h < atY();
    write(el, gone ? 0 : delay, gone);
    if (!gone && !leap) delay = Math.min(delay + paceOf(el), 900);
  }
}
onTip.push(writeTo);
onLayout.push(() => { measureUnwritten(); writeTo(LINE.main ? LINE.cut : Infinity); });
// a piece reached by the keyboard before the line is written at once, so the focus is never on something not there
document.addEventListener('focusin', (e) => {
  for (let el = e.target; el && el !== document.body; el = el.parentElement) if (el.matches(WRITTEN) && !el.classList.contains('jy-on')) write(el, 0, true);
});
