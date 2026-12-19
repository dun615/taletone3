/* ---------------- the film: the night the page opens in and its daybreak, the grain and the lens's edge over
   everything ----------------
   Nothing here moves or blurs live: the softness is in the drawings themselves, and only how far the night has turned
   to paper follows the reader. While the night is on screen the bar is dark too. */
const ground = $('#jy-ground'), topBar = $('#jy-top');
const filmEl = { vp: $('#jy-film .jy-vp'), vd: $('#jy-film .jy-vd'), gr: $('#jy-film .jy-gr') };
const night = { end: 0, dawn: 1, dk: -1, dark: null, scrolled: null };
function measureNight() {
  const dawn = $('.jy-dawn');
  night.end = topOf(dawn); night.dawn = dawn.offsetHeight || 1; night.dk = -1;
  ground.style.height = `${night.end + night.dawn}px`;
  ground.children[0].style.height = `${night.end}px`; ground.children[1].style.height = `${night.dawn}px`;
}
function filmFrame() {
  // dark while the night is on screen, paper after the daybreak
  const dk = 1 - clamp((atY() + screenH() * 0.5 - night.end) / night.dawn);
  if (dk !== night.dk) { night.dk = dk; filmEl.vp.style.opacity = (1 - dk).toFixed(3); filmEl.vd.style.opacity = dk.toFixed(3); filmEl.gr.style.opacity = (0.035 + 0.025 * dk).toFixed(3); }
  const dark = atY() + 40 < night.end; if (dark !== night.dark) { night.dark = dark; topBar.classList.toggle('jy-dark', dark); }
  const scrolled = atY() > 8; if (scrolled !== night.scrolled) { night.scrolled = scrolled; topBar.classList.toggle('jy-scrolled', scrolled); }
}
onLayout.push(measureNight); onFrame.push(filmFrame);

// the grain: a small square of noise, made once and repeated
{ const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d');
  if (x) { const d = x.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); filmEl.gr.style.backgroundImage = `url(${c.toDataURL()})`; } }
