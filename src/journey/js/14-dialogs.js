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
// while a dialog is open the page under it holds still (and its address is the dialog's, not the chapter's)
const openDialogs = new Set();
function holdPage(name, on) {
  if (on) openDialogs.add(name); else openDialogs.delete(name);
  html.classList.toggle('jy-held', openDialogs.size > 0);
}
// the address bar says what is open (a work's page, the profile), so the link a visitor copies opens the same thing
// (the entry keeps its state: it counts the dialogs open over it, below)
const setUrl = (path) => { try { history.replaceState(history.state, '', path); } catch (_) {} };
// Back closes what is open: a dialog opened (a work, the profile, the shelf) adds one entry to the history, so a
// phone's Back closes it instead of leaving the site; closed another way (its button, Esc, a link in it), the page
// goes back over that entry itself. Each entry says how many dialogs were open over it (ttLayers).
const layers = [];
function layerOpen(name, closeFn) {
  if (layers.some((l) => l.name === name)) return;
  layers.push({ name, closeFn });
  try { history.pushState({ ttLayers: layers.length }, '', location.href); } catch (_) {}
}
function layerShut(name) {
  const i = layers.findIndex((l) => l.name === name);
  if (i < 0) return;
  layers.splice(i, 1);
  try { history.back(); } catch (_) {}
}
addEventListener('popstate', (e) => {
  const keep = (e.state && e.state.ttLayers) || 0;
  while (layers.length > keep) layers.pop().closeFn();
});
const TITLE0 = document.title;
// a button that copies a link and says so for a moment
function copyButton(btn, urlOf) {
  const label = btn.textContent; let t = 0;
  const said = () => { btn.textContent = COPY.copied || label; btn.classList.add('done'); clearTimeout(t); t = setTimeout(() => { btn.textContent = label; btn.classList.remove('done'); }, 1800); };
  const old = (url) => { const ta = document.createElement('textarea'); ta.value = url; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0'; btn.parentNode.appendChild(ta); ta.select(); try { if (document.execCommand('copy')) said(); } catch (_) {} ta.remove(); btn.focus({ preventScroll: true }); };
  btn.addEventListener('click', () => { const url = location.origin + urlOf(); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(said, () => old(url)); else old(url); });
}
