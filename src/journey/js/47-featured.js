/* ---------------- the featured three on a phone: one row swiped across (20-chapter-pieces.css); its dots follow the
   card in view ---------------- */
const pinRow = $('.jy-pinrow'), pinDots = $$('.jy-dots i');
function pinDotOn() {
  const first = pinRow.firstElementChild; if (!first) return;
  const max = pinRow.scrollWidth - pinRow.clientWidth;
  const k = pinRow.scrollLeft >= max - 2 ? pinDots.length - 1 : Math.round(pinRow.scrollLeft / (first.offsetWidth + 3));
  pinDots.forEach((d, i) => d.classList.toggle('on', i === k));
}
if (pinRow && pinDots.length) { pinRow.addEventListener('scroll', pinDotOn, { passive: true }); pinDotOn(); }
