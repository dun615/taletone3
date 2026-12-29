// One sound at a time: a video playing in place, or the own sound of the one kind of work with no video.
/* ---------------- one sound at a time ----------------
   Whatever starts (a video turned into its player, an audio element playing) quiets the rest; a hidden page is
   quiet. */
function quietOthers(except) {
  $$('audio').forEach((a) => { if (a !== except && !a.paused) a.pause(); });
  $$('.jy-embed').forEach((f) => { if (f !== except) unEmbed(f); });
}
// (media events do not bubble: caught on their way down)
document.addEventListener('play', (e) => { if (e.target instanceof HTMLAudioElement) quietOthers(e.target); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) $$('audio').forEach((a) => a.pause()); });
// a YouTube video turned into its player in place (a card, the detail's stage), and back
const ytWatch = (id, start) => `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ''}`;
function embed(box, id, title, start) {
  quietOthers(null);
  const f = document.createElement('iframe');
  // (YouTube's own embed, with the permissions and referrer its embed code gives: in the privacy-enhanced one
  // (youtube-nocookie) videos stopped, picture and sound, about 44 seconds in, while on YouTube itself they played on)
  f.className = 'jy-embed'; f.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1${start ? `&start=${start}` : ''}`; f.title = title || 'YouTube';
  f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen'; f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f._was = [...box.childNodes]; box.replaceChildren(f); box.classList.add('playing');
}
function unEmbed(f) { const box = f.parentNode; if (!box) return; box.replaceChildren(...(f._was || [])); box.classList.remove('playing'); }
const thumb = (img, box) => { img.addEventListener('error', () => box.classList.add('noimg'), { once: true }); };
