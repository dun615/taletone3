// Sound Engineering and ETC as cards on a shelf over the page, and go(): moving to a chapter from any link.
/* ---- Sound Engineering and ETC: the other work, as cards on a shelf (opened from under the record's list) ----
   Each card is a video (its thumbnail turns into the player) or, without a video, the song's own audio. Sound
   Engineering can be narrowed by role (every chosen role must be credited); both show 12 more at a time. */
const shelf = $('#jy-shelf'), cards = $('#jy-cards'), moreBtn = $('#jy-more'), shelfRoles = new Set();
let shelfG = null, shelfShown = 12, shelfReturn = null, untrapShelf = null;
const cardKey = (k) => (k === 'Inst Mix' ? 'Mix' : k);
function cardEl(it, g) {
  const li = document.createElement('li'); li.className = 'jy-wc';
  const box = document.createElement('div'); box.className = 'jy-wc-m';
  if (it.yt) {
    const a = document.createElement('a'); a.href = ytWatch(it.yt); a.target = '_blank'; a.rel = 'noopener'; a.className = 'jy-wc-v';
    a.setAttribute('aria-label', `${it.title} · ${it.artist} · ${COPY.video}`);
    const img = document.createElement('img'); img.src = `https://i.ytimg.com/vi/${it.yt}/hqdefault.jpg`; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; thumb(img, box);
    const pl = document.createElement('span'); pl.className = 'jy-wc-play'; pl.setAttribute('aria-hidden', 'true');
    const fb = document.createElement('span'); fb.className = 'jy-wc-fb'; fb.textContent = it.title;
    a.append(img, fb, pl); box.appendChild(a);
    a.addEventListener('click', (e) => { e.preventDefault(); embed(box, it.yt, `${it.title} · ${it.artist}`); });
  } else {
    box.classList.add('jy-wc-au');
    const tag = document.createElement('span'); tag.className = 'jy-wc-tag'; tag.textContent = it.roles;
    const au = document.createElement('audio'); au.controls = true; au.preload = 'none'; au.src = ASSET + it.audio; au.setAttribute('aria-label', it.title);
    box.append(tag, au);
  }
  const copy = document.createElement('div'); copy.className = 'jy-wc-c';
  const st = document.createElement('strong'); st.textContent = it.title;
  const ar = document.createElement('span'); ar.textContent = it.artist + (it.cover ? ` · ${g.coverTag}` : '') + (it.own ? ` · ${COPY.ownSong}` : '');
  const sm = document.createElement('small'); sm.innerHTML = esc(it.roles).replace(/\(([^)]*)\)/g, '(<i>$1</i>)');
  copy.append(st, ar, sm);
  if (it.dateText) { const t = document.createElement('time'); t.dateTime = it.date; t.textContent = it.dateText; copy.appendChild(t); }
  li.append(box, copy);
  return li;
}
// (more: the cards already there stay, so one that is playing plays on)
function renderShelf(focusKey, more) {
  const g = shelfG; if (!g) return;
  const list = g.items.filter((it) => [...shelfRoles].every((r) => it.keys.map(cardKey).includes(r)));
  const shown = list.slice(0, shelfShown);
  if (!more) cards.replaceChildren();
  const had = cards.children.length; cards.append(...shown.slice(had).map((it) => cardEl(it, g)));
  const rest = list.length - shown.length; moreBtn.hidden = rest <= 0; moreBtn.innerHTML = `${esc(COPY.more)} <span>${rest}</span>`;
  if (more) { const next = $('a,audio', cards.children[had]); if (next) next.focus({ preventScroll: true }); return; }
  const rr = $('#jy-shelf-roles'); rr.hidden = !g.roles; rr.textContent = '';
  if (g.roles) [['all', COPY.all], ...g.roles].forEach(([k, label]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'jy-fchip'; b.dataset.k = k; b.textContent = label;
    b.setAttribute('aria-pressed', String(k === 'all' ? !shelfRoles.size : shelfRoles.has(k)));
    b.addEventListener('click', () => { if (k === 'all') shelfRoles.clear(); else if (shelfRoles.has(k)) shelfRoles.delete(k); else shelfRoles.add(k); shelfShown = 12; renderShelf(k); });
    rr.appendChild(b);
  });
  $('#jy-shelf-roles').setAttribute('aria-label', COPY.roleCaption || '');
  if (focusKey) { const b = rr.querySelector(`[data-k="${focusKey}"]`); if (b) b.focus({ preventScroll: true }); }
}
function openShelf(key, from) {
  const g = EXTRAS[key === 'mix' ? 0 : 1]; if (!g) return;
  const was = !shelf.hidden;
  if (was) $$('#jy-shelf .jy-embed').forEach(unEmbed);
  shelfG = g; shelfShown = 12; shelfRoles.clear(); if (!was) shelfReturn = from || document.activeElement;
  $('#jy-shelf-h').textContent = COPY.tabs[key]; $('#jy-shelf-n').textContent = g.note;
  renderShelf(); shelf.hidden = false; shelf.scrollTop = 0;
  shelf.setAttribute('role', 'dialog'); shelf.setAttribute('aria-modal', 'true');
  requestAnimationFrame(() => { if (shelfG) shelf.classList.add('open'); });
  if (!was) { holdPage('shelf', true); layerOpen('shelf', closeShelf); }
  if (untrapShelf) untrapShelf(); untrapShelf = trap(shelf, closeShelf);
  $('#jy-shelf-x').focus({ preventScroll: true });
}
function closeShelf() {
  if (shelf.hidden) return;
  $$('#jy-shelf .jy-embed').forEach(unEmbed); $$('#jy-shelf audio').forEach((a) => a.pause());
  shelf.classList.remove('open'); shelf.hidden = true; shelfG = null;
  shelf.removeAttribute('role'); shelf.removeAttribute('aria-modal');
  holdPage('shelf', false);
  if (untrapShelf) { untrapShelf(); untrapShelf = null; }
  if (shelfReturn && shelfReturn.focus) shelfReturn.focus({ preventScroll: true });
  layerShut('shelf');
}
$$('[data-shelf]').forEach((b) => b.addEventListener('click', () => openShelf(b.dataset.shelf, b)));
// (the plain lists of the same work are for a page without script; with the shelf they are never shown, so they go)
$$('.jy-extra').forEach((el) => el.remove());
$('#jy-shelf-x').addEventListener('click', closeShelf);
moreBtn.addEventListener('click', () => { shelfShown += 12; renderShelf(null, true); });
// the history: the profile's full credits, by year
$$('[data-history]').forEach((b) => b.addEventListener('click', () => { openProfile(b); const d = $('.jy-p-all'); if (d) { d.open = true; setTimeout(() => { if (openDialogs.has('profile')) d.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }, 350); } }));

// to a chapter: the page goes there and the address is the chapter's
function go(where) {
  closeShelf();
  if (!ROUTE_OF[where]) return;
  setUrl(BASE + ROUTE_OF[where]);
  goTo(where, true);
}
