/* ---------------- a square's cover file ----------------
   A gallery square shows its small cover: the 320px one, or on a screen of double density the 640px one (srcset, set
   by the page and 46-album). Once the frame's scale enlarges the page (00-base) and the square is drawn past that
   file, it takes its full cover (data-full), so no cover is stretched beyond its file. Below that scale the small
   files are kept. */
const dense = (window.devicePixelRatio || 1) >= 1.5;
function sharpCovers(scope) {
  if (Z <= 1) return;
  const dpr = window.devicePixelRatio || 1;
  (scope || $$('img[data-full]')).forEach((li) => {
    const img = li.matches('img') ? li : $('img[data-full]', li);
    if (!img || !img.dataset.full) return;
    const w = img.getBoundingClientRect().width * dpr; // (the screen's pixels)
    if (w > (dense && img.srcset ? 640 : 320) * 1.1) { img.removeAttribute('srcset'); img.src = img.dataset.full; delete img.dataset.full; }
  });
}
onLayout.push(() => sharpCovers());
