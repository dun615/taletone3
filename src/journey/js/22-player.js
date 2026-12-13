/* ---------------- the player: what is playing, from anywhere; when a song ends, the next one ---------------- */
const np = $('#jy-np'), npPlay = $('#jy-np-play');
const shownWork = () => (nowSlug ? bySlug[nowSlug] : null);
function syncPlayer() {
  const w = shownWork();
  np.hidden = !w;
  if (!w) return;
  const p = !audio.paused && nowSlug === w.slug;
  { const t = nowSlug === w.slug && nowTrack != null && w.tracks[nowTrack] ? w.tracks[nowTrack] : null, d = $('#jy-npd'); d.style.backgroundImage = `url(${ASSET}${(t && t.thumb) || w.thumb})`; d.style.setProperty('--z', (t && t.cdZoom) || w.cdZoom || 1); }
  $('#jy-npt').textContent = nowSlug === w.slug && nowTrack != null && w.tracks[nowTrack] ? w.tracks[nowTrack].title : w.title;
  $('#jy-npa').textContent = w.artist;
  np.classList.toggle('is-playing', p);
  npPlay.setAttribute('aria-label', (p ? COPY.pause : COPY.listen) + ': ' + w.title);
  $('#jy-np-i').setAttribute('d', p ? 'M6 4h3v12H6zM11 4h3v12h-3z' : 'M6 4l10 6-10 6z');
}
listeners.add(syncPlayer);
npPlay.addEventListener('click', () => { const w = shownWork(); if (!w) return; if (!audio.paused && nowSlug === w.slug) pause(); else play(w, nowSlug === w.slug && nowTrack != null ? nowTrack : undefined); });
$('#jy-np-open').addEventListener('click', (e) => { const w = shownWork(); if (w) openStory(w.slug, e.currentTarget); });
// a song that ends hands over to the next: an album's next track, then the next work in the record (newest after the
// featured three) that has a sound of its own
audio.addEventListener('ended', () => {
  const w = bySlug[nowSlug]; if (!w) return;
  if (nowTrack != null && w.tracks) for (let j = nowTrack + 1; j < w.tracks.length; j++) if (w.tracks[j].audio) { play(w, j); return; }
  const order = $$('#jy-works .jy-wk').map((li) => li.dataset.slug), i0 = order.indexOf(w.slug);
  if (i0 < 0) return;
  for (let i = i0 + 1; i < order.length; i++) { const x = bySlug[order[i]]; if (x && sourceOf(x)) { play(x); return; } }
});
