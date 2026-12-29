// The detail's stage: a 16:9 screen with the work's video, played in place; a work with no video shows its cover there and plays its own sound.
/* ---------------- the detail's stage ----------------
   The still of the video shown (a track's, a language version's, an official cover's) with a play button; pressed,
   the stage becomes the player. Choosing another video while one plays plays the new one. A work with no video at
   all: its cover, the same button playing and pausing its own sound, and a thin line along the foot for how far it
   has played. */
const stage = $('#jy-s-stage'), stageBtn = $('#jy-s-filmb'), stageImg = $('#jy-s-filmi'), stageAu = $('#jy-s-au'), stagePg = $('#jy-s-pg');
let stageYt = '', stageTitle = '', stageStart = 0;
// (the largest still YouTube keeps, else the standard one: a missing large still comes back as a small grey one)
function stillOf(id) {
  const std = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  stageImg.onload = () => { if (stageImg.naturalWidth < 400 && stageImg.src !== std) stageImg.src = std; };
  stageImg.onerror = () => { stageImg.onerror = null; if (stageImg.src !== std) stageImg.src = std; };
  stageImg.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
}
function stageVideo(id, title, play, start = 0) {
  const f = $('.jy-embed', stage), was = !!f;
  if (id === stageYt && start === stageStart && was) return;
  if (f) unEmbed(f);
  stageAu.pause(); stageAu.removeAttribute('src'); stage.classList.remove('sound', 'on');
  stageYt = id; stageTitle = title; stageStart = start;
  stillOf(id); stageImg.alt = '';
  stageBtn.removeAttribute('aria-pressed'); stageBtn.setAttribute('aria-label', `${COPY.video} · ${title}`);
  $('#jy-pi').setAttribute('d', 'M6 4l10 6-10 6z');
  if (play || was) embed(stage, id, title, start);
}
function stageSound(w) {
  const f = $('.jy-embed', stage); if (f) unEmbed(f);
  stageYt = ''; stageTitle = w.title; stageStart = 0; stage.classList.add('sound');
  stageImg.onload = stageImg.onerror = null; stageImg.src = ASSET + (w.image || w.thumb); stageImg.alt = w.title;
  stageAu.dataset.src = ASSET + w.audio; stagePg.style.transform = 'scaleX(0)';
  soundState();
}
function soundState() {
  const on = !stageAu.paused;
  stage.classList.toggle('on', on);
  stageBtn.setAttribute('aria-pressed', String(on)); stageBtn.setAttribute('aria-label', `${on ? COPY.pause : COPY.listen} · ${stageTitle}`);
  $('#jy-pi').setAttribute('d', on ? 'M6 4h3v12H6zM11 4h3v12h-3z' : 'M6 4l10 6-10 6z');
}
function stageQuiet() { const f = $('.jy-embed', stage); if (f) unEmbed(f); stageAu.pause(); }
stageBtn.addEventListener('click', () => {
  if (!stage.classList.contains('sound')) { embed(stage, stageYt, stageTitle, stageStart); return; }
  // (the sound is asked for only when it is first played)
  if (!stageAu.getAttribute('src')) stageAu.src = stageAu.dataset.src;
  if (stageAu.paused) stageAu.play().catch(() => {}); else stageAu.pause();
});
['play', 'pause', 'ended'].forEach((e) => stageAu.addEventListener(e, () => { if (stage.classList.contains('sound')) soundState(); }));
stageAu.addEventListener('timeupdate', () => { stagePg.style.transform = `scaleX(${stageAu.duration ? stageAu.currentTime / stageAu.duration : 0})`; });
