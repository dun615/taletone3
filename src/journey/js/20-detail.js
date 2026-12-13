// The detail of a work (a dialog): its video on the stage, then its facts, credits, versions, tracks and covers.
/* ---------------- story panel ---------------- */
const story = $('#jy-story'), storyBox = $('.jy-box', story);
let storyWork = null, storyReturn = null, untrapStory = null;
// what the stage shows of the open work: an album's track, a multilingual single's language version
const shown = { track: 0, lang: null };
// on a screen wider than 16:9 the dialog is drawn as it is on a 16:9 screen 1150px high and scaled to this screen's
// height (--jy-z, never below 0.72), so a shorter wide screen shows as much of the work as a 16:9 one, only smaller
const storyFrame = matchMedia('(min-aspect-ratio:16/9) and (min-width:1100px)');
function storyScale() { document.documentElement.style.setProperty('--jy-z', storyFrame.matches ? clamp(innerHeight / 1150, 0.72, 1).toFixed(4) : '1'); }
storyScale(); addEventListener('resize', storyScale);
// who made it (the work's byline: the founder N4ML's own work, or N4ML (TALETONE MUSIC)), then its roles
function roleLine(roles, byline) { const who = (COPY.bylines || {})[byline] || ''; return [who, ...(roles || []).map((r) => COPY.roles[r])].filter(Boolean).join(' · '); }
// credits keep their wording: blank lines split groups, '[Music Credits]' or '1. Song' lines head them
function creditsInto(el, text) {
  el.textContent = '';
  text.replace(/\r/g, '').split(/\n\s*\n/).forEach((group) => {
    const p = document.createElement('p');
    group.split('\n').map((l) => l.trim()).filter(Boolean).forEach((line) => { const head = /^\[.+\]$/.test(line) || /^\d+\.\s/.test(line); const e = document.createElement(head ? 'strong' : 'span'); e.textContent = head ? line.replace(/^\[|\]$/g, '') : line; p.appendChild(e); });
    if (p.children.length) el.appendChild(p);
  });
}
const pad2 = (n) => String(n).padStart(2, '0');
// a multilingual single opens in the page's language where it has that version, else in Korean, else its first
const pageVersion = { kr: 'KR', en: 'EN', jp: 'JP', zh: 'ZH' }[LANG];
const versionOf = (w) => { const vs = w.versions || []; return vs.find((x) => x.language === shown.lang) || vs.find((x) => x.language === pageVersion) || vs.find((x) => x.language === 'KR') || vs[0] || null; };
const isAlbum = (w) => w.tracks && w.tracks.length > 1;
// the open work as chosen: the stage's video (or its own sound), the credits that go with it, which chip and track
// are pressed, where "YouTube" goes
function storyView(w, play) {
  const t = isAlbum(w) ? w.tracks[shown.track] : null, v = t ? null : versionOf(w);
  const vid = (t && t.yt) || (v && v.yt) || w.yt;
  if (vid) stageVideo(vid, (t && t.title) || w.title, play); else if (w.audio) stageSound(w);
  // (a language version with credits of its own shows them, named by its language)
  const own = v && v.credits, text = String((t && t.credits) || own || w.credits || '').trim();
  $('#jy-s-cr').hidden = !text; creditsInto($('#jy-s-credits'), text);
  $('#jy-s-crh').textContent = COPY.credits + (t ? ` · ${pad2(shown.track + 1)} ${t.title}` : own ? ` · ${v.language}` : '');
  $$('#jy-s-vers .jy-vchip').forEach((b) => b.setAttribute('aria-pressed', String(!!v && v.language === b.dataset.lang)));
  $$('#jy-s-tracks button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.track) === shown.track)));
  const yt = $('#jy-s-yt'); yt.href = vid ? ytWatch(vid) : '#'; yt.parentNode.hidden = !vid;
}
let storyUrl = null;
const workUrl = (w) => `${BASE}/discography/?work=${encodeURIComponent(w.slug)}`;
function openStory(slug, from, track) {
  const w = bySlug[slug];
  if (!w) return;
  storyWork = w; storyReturn = from || document.activeElement;
  if (story.hidden) storyUrl = new URLSearchParams(location.search).has('work') ? BASE + '/discography/' : location.pathname;
  setUrl(workUrl(w)); document.title = `${w.title} · TALETONE MUSIC`;
  story.dataset.slug = w.slug;
  stageQuiet(); shown.track = track != null && w.tracks && w.tracks[track] ? +track : w.titleTrack || 0; shown.lang = null;
  $('#jy-s-fmt').textContent = [w.format, (w.date || '').slice(0, 4)].filter(Boolean).join(' · ');
  $('#jy-s-title').textContent = w.title;
  $('#jy-s-meta').textContent = w.artist || '';
  $('#jy-s-roles').textContent = roleLine(w.roles, w.byline);
  const facts = $('#jy-s-facts'); facts.textContent = '';
  [['date', w.date], ['format', w.format], ['type', w.type]].forEach(([k, v]) => { if (!v || !facts.dataset[k]) return; const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = facts.dataset[k]; dd.textContent = v; facts.append(dt, dd); });
  // language versions as chips (KR / EN / JP): each its own video
  const vers = $('#jy-s-vers'), vs = w.versions || []; vers.textContent = ''; vers.hidden = vs.length < 2;
  if (vs.length > 1) vs.forEach((v) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'jy-vchip'; b.textContent = v.language; b.dataset.lang = v.language;
    b.addEventListener('click', () => { shown.lang = v.language; storyView(w); });
    vers.appendChild(b);
  });
  // an album's tracks, under their heading: each a row with its own art, number, title and a play mark, and its own
  // video and credits; choosing one plays it on the stage (brought into view if the list has been scrolled past it)
  const tracks = $('#jy-s-tracks'); tracks.textContent = '';
  if (isAlbum(w)) w.tracks.forEach((t, i) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.dataset.track = i;
    b.innerHTML = '<img alt="" loading="lazy" decoding="async"><i></i><span></span><b aria-hidden="true"><svg width="12" height="12" viewBox="0 0 20 20"><path d="M6 4l10 6-10 6z" fill="currentColor"/></svg></b>';
    const [img, no, name] = b.children;
    if (t.thumb) img.src = ASSET + t.thumb; else img.style.visibility = 'hidden';
    no.textContent = pad2(i + 1); name.textContent = t.title;
    b.addEventListener('click', () => {
      shown.track = i; storyView(w, true);
      const top = stage.getBoundingClientRect().top, inner = $('.jy-in', story);
      if (top < inner.getBoundingClientRect().top) inner.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
    li.appendChild(b); tracks.appendChild(li);
  });
  $('#jy-s-tl').hidden = !tracks.children.length;
  // official covers: each plays on the stage
  const cov = $('#jy-s-covl'); cov.textContent = '';
  (w.covers || []).forEach((c) => {
    const li = document.createElement('li'), a = document.createElement('a'), img = document.createElement('img'), name = document.createElement('span');
    a.href = ytWatch(c.yt); a.target = '_blank'; a.rel = 'noopener'; a.className = 'jy-cov';
    img.src = `https://i.ytimg.com/vi/${c.yt}/mqdefault.jpg`; img.alt = ''; img.loading = 'lazy'; thumb(img, a);
    name.textContent = c.artist; a.append(img, name);
    a.addEventListener('click', (e) => { e.preventDefault(); stageVideo(c.yt, `${w.title} · ${c.artist}`, true); $('.jy-in', story).scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
    li.appendChild(a); cov.appendChild(li);
  });
  $('#jy-s-covers').hidden = !cov.children.length;
  storyView(w);
  $('.jy-in', story).scrollTop = 0;
  story.hidden = false; holdPage('story', true);
  outside().forEach((el) => { el.inert = true; });
  requestAnimationFrame(() => story.classList.add('open'));
  untrapStory = trap(storyBox, closeStory);
  // (opened by its address, nothing was pressed: the dialog takes the focus, so no ring is drawn on the close button)
  (from ? $('#jy-s-close') : storyBox).focus({ preventScroll: true });
}
function closeStory() {
  if (story.hidden) return;
  stageQuiet();
  story.classList.remove('open');
  setTimeout(() => { story.hidden = true; }, reduce ? 0 : 250);
  outside().forEach((el) => { el.inert = false; }); holdPage('story', false);
  if (untrapStory) untrapStory();
  if (storyReturn && storyReturn.focus) storyReturn.focus({ preventScroll: true });
  storyWork = null;
  if (storyUrl != null) { setUrl(storyUrl); storyUrl = null; } document.title = TITLE0;
}
$('#jy-s-close').addEventListener('click', closeStory);
story.addEventListener('click', (e) => { if (e.target === story) closeStory(); });
// a work, wherever it is named (its row in the record, the case's button, an album's track run on into the record),
// opens its detail here (on that track); the link stays a
// real link (to the work's own address) for a new tab or a page without script
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-open]');
  if (!b || story.contains(b) || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
  e.preventDefault();
  openStory(b.dataset.open, b, b.dataset.track);
});
