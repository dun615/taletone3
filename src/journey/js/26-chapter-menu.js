/* ---------------- the bar: the five chapters (a row on wide screens; on a phone a list from the chapter chip) and the
   languages (on a phone at the foot of that list, so the lockup keeps its width) ---------------- */
const chipBtn = $('#jy-mchap'), menu = $('#jy-menu');
function setMenu(open) { chipBtn.setAttribute('aria-expanded', String(open)); menu.classList.toggle('open', open); }
chipBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', (e) => { if (!menu.contains(e.target) && !chipBtn.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); chipBtn.focus(); } });
// (a chapter's link is a real address: opened in a new tab it starts there; here the page goes to it)
const plainClick = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0);
$$('[data-go]').forEach((a) => a.addEventListener('click', (e) => {
  if (!plainClick(e)) return;
  e.preventDefault(); setMenu(false);
  go(a.dataset.go, a);
}));
$$('[data-profile]').forEach((b) => b.addEventListener('click', (e) => { if (!plainClick(e)) return; e.preventDefault(); openProfile(b); }));
// Another language keeps the visitor where they are: the same chapter's address in that language, the work or the
// profile that is open (its ?work= or ?profile), and the very place in the chapter (handed over for the next page to
// take up: 90-start)
$$('.jy-langtog a, .jy-menulang a').forEach((a) => a.addEventListener('click', (e) => {
  if (a.hasAttribute('aria-current')) { e.preventDefault(); return; }
  if (!plainClick(e)) return;
  // (each link carries its language's own beginning of the address: '' for Korean, '/en', '/ja', '/zh')
  const pre = a.dataset.base || '';
  const ch = currentChapter(), q = new URLSearchParams(location.search);
  const keep = q.has('work') ? `?work=${encodeURIComponent(q.get('work'))}` : q.has('profile') ? '?profile' : '';
  try { sessionStorage.setItem('tt_at', JSON.stringify({ ch, f: placeIn(ch), t: Date.now() })); } catch (_) {}
  e.preventDefault(); location.href = pre + ROUTE_OF[ch] + keep;
}));
