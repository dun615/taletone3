/* ---------------- a square's cover file ----------------
   A gallery square shows its small cover (w320) as long as the screen draws it no larger than that file holds; once the
   frame's scale enlarges the page (a tall wide screen, 00-base) and the square is drawn past it, it takes its full
   cover (data-full), so no cover is stretched beyond its file. Below that scale the small file is kept. */
function sharpCovers(scope) {
  if (Z <= 1) return;
  const dpr = window.devicePixelRatio || 1;
  (scope || $$('img[data-full]')).forEach((li) => {
    const img = li.matches('img') ? li : $('img[data-full]', li);
    if (!img || !img.dataset.full) return;
    const w = img.getBoundingClientRect().width * dpr; // (the screen's pixels)
    if (w > 320 * 1.1) { img.src = img.dataset.full; delete img.dataset.full; }
  });
}
onLayout.push(() => sharpCovers());
