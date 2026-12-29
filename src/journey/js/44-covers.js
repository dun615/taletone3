/* ---------------- each cover's colour ----------------
   Every cover, once it has come, gives its work's line its colour (onColour: 52-line); the case's cover also casts its
   soft shadow in it. */
const coverColours = Object.create(null), onColour = [];
// the cover's most telling colour: the most saturated of its 64 points that is neither near black nor near white
function coverColour(img) {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 8, 8);
    const d = x.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0, n = 0, best = null, bs = -1;
    for (let i = 0; i < d.length; i += 4) {
      const R = d[i], G = d[i + 1], B = d[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B), s = mx ? (mx - mn) / mx : 0, sc = s * (mx / 255);
      if (sc > bs && mx > 60 && mx < 245) { bs = sc; best = [R, G, B]; }
      r += R; g += G; b += B; n++;
    }
    const c0 = bs > 0.18 ? best : [r / n, g / n, b / n].map((v) => v * 0.8);
    return `rgb(${c0.map((v) => Math.round(v)).join(',')})`;
  } catch (_) { return '#9fa1a6'; }
}
function coverCame(img) {
  const slug = img.dataset.work;
  if (!coverColours[slug]) { coverColours[slug] = coverColour(img); onColour.forEach((f) => f(slug)); }
  if (img.classList.contains('jy-ccover')) {
    const col = coverColours[slug];
    img.style.setProperty('--glow', col.startsWith('rgb(') ? col.replace('rgb(', 'rgba(').replace(')', ',.75)') : col);
  }
}
$$('img[data-work]').forEach((img) => { if (img.complete && img.naturalWidth) coverCame(img); else img.addEventListener('load', () => coverCame(img), { once: true }); });
