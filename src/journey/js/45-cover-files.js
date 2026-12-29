/* ---------------- a square's cover file ----------------
   A gallery square shows its small cover: the 320px one, or on a screen of double density the 640px one (srcset, set
   by the page and 46-album). Whenever a square is drawn wider in physical screen pixels than the file it holds
   (on a zoomed 4K display, or a 125% DPR monitor), upgrade to its 640px copy first or full cover (data-full). */
const dense = (window.devicePixelRatio || 1) >= 1.5;
function sharpCovers(scope) {
  const dpr = window.devicePixelRatio || 1, hi = dpr >= 1.5;
  (scope || $$('img[data-full]')).forEach((li) => {
    const img = li.matches('img') ? li : $('img[data-full]', li);
    if (!img || !img.dataset.full) return;
    const w = rectOf(img).width * Z * dpr; // (the screen's physical pixels)
    if (w > (hi && img.srcset ? 640 : 320) * 1.1) {
      const m640 = !hi && w <= 640 * 1.1 && img.srcset && img.srcset.match(/(\S+-w640\.webp)/);
      if (m640) { img.removeAttribute('srcset'); img.src = m640[1]; return; }
      img.removeAttribute('srcset'); img.src = img.dataset.full; delete img.dataset.full;
    }
  });
}
onLayout.push(() => sharpCovers());
