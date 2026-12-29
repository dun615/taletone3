/* ---------------- the profile: a sheet from the side (without script, a section at the end of the page) ---------------- */
const profile = $('#profile');
let untrapProfile = null, profileReturn = null, profileUrl = null;
const PROFILE_URL = BASE + '/about/?profile';
function openProfile(from) {
  profileReturn = from || document.activeElement;
  if (untrapProfile) untrapProfile();
  if (!profile.classList.contains('open')) profileUrl = new URLSearchParams(location.search).has('profile') ? BASE + '/about/' : location.pathname + location.search;
  layerOpen('profile', closeProfile, profileUrl);
  setUrl(PROFILE_URL);
  // (from its top, wherever it was left: the history opens it far down)
  if (!profile.classList.contains('open')) $('.jy-sheet', profile).scrollTop = 0;
  profile.classList.add('open');
  profile.setAttribute('role', 'dialog'); profile.setAttribute('aria-modal', 'true');
  holdPage('profile', true);
  untrapProfile = trap(profile, closeProfile);
  // (opened by its address, nothing was pressed: the sheet takes the focus, so no ring is drawn on the close button)
  (from ? $('#jy-p-close') : profile).focus({ preventScroll: true });
}
function closeProfile(onDone) {
  if (!profile.classList.contains('open')) { if (onDone) onDone(); return; }
  profile.classList.remove('open');
  profile.removeAttribute('role'); profile.removeAttribute('aria-modal');
  holdPage('profile', false);
  if (untrapProfile) { untrapProfile(); untrapProfile = null; }
  if (profileReturn && profileReturn.focus) profileReturn.focus({ preventScroll: true });
  if (profileUrl != null) { setUrl(profileUrl); profileUrl = null; }
  layerShut('profile', onDone);
}
copyButton($('#jy-p-share'), () => PROFILE_URL);
$('#jy-p-ask').addEventListener('click', (e) => { e.preventDefault(); profileUrl = null; closeProfile(() => go('epi')); });
$('#jy-p-close').addEventListener('click', () => closeProfile());
profile.addEventListener('click', (e) => { if (e.target === profile) closeProfile(); });
