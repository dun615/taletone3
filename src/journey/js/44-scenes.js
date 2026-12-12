/* ---------------- the featured works as scenes, and each cover's colour ----------------
   A featured cover stands in front of its own light: the cover drawn small and soft once, on a canvas, and laid behind
   it (never a live blur). Every cover, once it has come, gives its work's line its colour (onColour: 52-line). */
const coverColours = {}, onColour = [];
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
function sceneLight(img) {
  const bg = $('.jy-sbg', img.parentElement); if (!bg || bg.classList.contains('ready')) return;
  try {
    const c = document.createElement('canvas'); c.width = 240; c.height = 120; const x = c.getContext('2d');
    x.filter = 'blur(16px) saturate(1.3) brightness(1.08)'; x.drawImage(img, -40, -60, 320, 240);
    bg.style.backgroundImage = `url(${c.toDataURL('image/jpeg', 0.8)})`; bg.classList.add('ready');
  } catch (_) {}
}
function coverCame(img) {
  const slug = img.dataset.work;
  if (!coverColours[slug]) { coverColours[slug] = coverColour(img); onColour.forEach((f) => f(slug)); }
  const big = img.classList.contains('jy-ccover') || img.closest('.jy-scene');
  if (big) img.style.setProperty('--glow', coverColours[slug].replace('rgb(', 'rgba(').replace(')', ',.75)'));
  if (img.closest('.jy-scene')) sceneLight(img);
}
$$('img[data-work]').forEach((img) => { if (img.complete && img.naturalWidth) coverCame(img); else img.addEventListener('load', () => coverCame(img), { once: true }); });
