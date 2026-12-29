/* ---------------- dialogs: focus stays inside, Esc or Back closes, focus returns ---------------- */
// (what a dialog makes inert while it is open: the bar, the journey and its line, the footer, the skip link)
const outside = () => [$('.jy-top'), $('#journey'), $('.jy-foot'), $('.jy-skip')].filter(Boolean);
function trap(box, closeFn) {
  const handler = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeFn(); return; }
    if (e.key !== 'Tab') return;
    const f = $$('a[href],button:not([disabled]),input,textarea,summary,[tabindex]:not([tabindex="-1"])', box).filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', handler);
  return () => document.removeEventListener('keydown', handler);
}
// while a dialog is open the page under it (and any non-active dialog panel) is inert and holds still
const openDialogs = new Set();
const dialogEls = () => ({ story: $('#jy-story'), profile: $('#profile'), shelf: $('#jy-shelf') });
function holdPage(name, on) {
  if (on) { openDialogs.delete(name); openDialogs.add(name); } else openDialogs.delete(name);
  const held = openDialogs.size > 0;
  const topName = held ? [...openDialogs][openDialogs.size - 1] : null;
  html.classList.toggle('jy-held', held);
  outside().forEach((el) => { el.inert = held; });
  for (const [k, el] of Object.entries(dialogEls())) if (el) el.inert = held && k !== topName;
}
// the address bar says what is open (a work's page, the profile), so the link a visitor copies opens the same thing
// (the entry keeps its state: it counts the dialogs open over it, below)
const layers = [];
const setUrl = (path) => { if (layers.length) layers[layers.length - 1].url = path; try { history.replaceState(history.state, '', path); } catch (_) {} };
// Back closes what is open: a dialog opened (a work, the profile, the shelf) adds one entry to the history, so a
// phone's Back closes it instead of leaving the site; closed another way (its button, Esc, a link in it), the page
// goes back over that entry itself. Each entry says how many dialogs were open over it (ttLayers). An entry that is a
// dialog's already (the page loaded again with it open, or Forward to it) is used as it is; where a browser refuses one
// (Safari allows 100 in 30 seconds) there is none to go back over. Going back takes a moment: a dialog opened within it
// gets its entry once the page has gone back. `under` is the address of the page beneath.
const layersHere = () => (history.state && history.state.ttLayers) || 0;
let wentBack = -1e9, afterBack = null;
const goingBack = () => performance.now() - wentBack < 1000;
function addEntry(layer) { try { history.pushState({ ttLayers: layers.length }, '', layer.url || location.href); layer.entry = true; } catch (_) {} }
function layerOpen(name, closeFn, under) {
  if (layers.some((l) => l.name === name)) return;
  const layer = { name, closeFn, entry: false, url: '' }; layers.push(layer);
  if (goingBack()) return;
  if (layersHere() >= layers.length) { layer.entry = true; return; }
  if (under) setUrl(under);
  addEntry(layer);
}
function layerShut(name, onDone) {
  const i = layers.findIndex((l) => l.name === name);
  if (i < 0) { if (onDone) onDone(); return; }
  if (layers.splice(i, 1)[0].entry) { wentBack = performance.now(); afterBack = onDone || null; history.back(); }
  else if (onDone) onDone();
}
addEventListener('popstate', () => {
  const own = goingBack(), top = layers[layers.length - 1], done = afterBack; wentBack = -1e9; afterBack = null;
  if (own) { if (done) done(); if (top && !top.entry) addEntry(top); return; }
  while (layers.length > layersHere()) layers.pop().closeFn();
  if (!layers.length && layersHere()) openByAddress();
});
// what the address says is open: a work (?work=), the profile (?profile)
function openByAddress() {
  const q = new URLSearchParams(location.search);
  if (bySlug[q.get('work')]) openStory(q.get('work')); else if (q.has('profile')) openProfile();
}
const TITLE0 = document.title;
// a button that copies a link and says so for a moment
function copyButton(btn, urlOf) {
  const label = btn.textContent; let t = 0;
  const said = () => { btn.textContent = COPY.copied || label; btn.classList.add('done'); clearTimeout(t); t = setTimeout(() => { btn.textContent = label; btn.classList.remove('done'); }, 1800); };
  const old = (url) => { const ta = document.createElement('textarea'); ta.value = url; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0'; btn.parentNode.appendChild(ta); ta.select(); try { if (document.execCommand('copy')) said(); } catch (_) {} ta.remove(); btn.focus({ preventScroll: true }); };
  btn.addEventListener('click', () => { const url = location.origin + urlOf(); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(said, () => old(url)); else old(url); });
}
