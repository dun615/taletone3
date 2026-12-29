// The base every other part of src/journey/js/ uses: the data the page carries (window.TT_JOURNEY, from
// scripts/journey-data.mjs), the five chapters and small helpers. The parts run in file-name order in one scope
// (scripts/build.mjs joins them into assets/journey/journey.js); ARCHITECTURE.md maps them.
//
// The journey is one document read by scrolling: the start (a night that breaks into day), the about, the approach
// with a real case, the works and the inquiry. N4ML's line runs down the whole of it, drawn in pencil (50 to 54); the
// works, the profile and the other work open as dialogs over it (20, 24, 32).

const DATA = window.TT_JOURNEY;
const COPY = DATA.copy, WORKS = DATA.works, EXTRAS = DATA.extras || [];
const esc = (t) => String(t).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const html = document.documentElement, body = document.body;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LANG = body.dataset.lang || 'kr';
const BASE = body.dataset.base || '';
const ASSET = body.dataset.assets || '/';
// (with nothing of an object's own in it: ?work=constructor is no work)
const bySlug = Object.assign(Object.create(null), Object.fromEntries(WORKS.map((w) => [w.slug, w])));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
// the five chapters, in the order they are read, and each one's own address
const CHAPTERS = ['pro', 'tale', 'tone', 'record', 'epi'];
const ROUTE_OF = { pro: '/', tale: '/about/', tone: '/approach/', record: '/discography/', epi: '/contact/' };
// a phone's width: the line runs down the left edge and everything reads to its right (matches @media max-width:760px)
const narrowNow = () => matchMedia('(max-width: 760px)').matches;
// the frame's scale: on a screen 1100px or more across the whole page is drawn as on a 16:9 screen 1150px high and
// scaled to the largest 16:9 frame the screen holds (by its height on a wider screen, by its width on a squarer one;
// zoom on the page, smaller or larger alike; set first by the page's head, kept here as the screen changes). The
// scripts measure in the page's own units: what the screen reports (a box, the scroll, its height) is divided by Z,
// and a scroll asked for is multiplied by it. (Phones and tablets keep their own layouts, at 1.)
const frameWide = matchMedia('(min-aspect-ratio:16/9) and (min-width:1100px)');
// The scale itself is worked out in one place, the page's head (TT_FRAME, journey-page). A box is measured in the
// screen's pixels, but in an older Safari in the page's own already: which of the two, R, is read off the page itself.
let Z = 1, R = 1;
function frameScale() {
  Z = window.TT_FRAME(); const r = html.getBoundingClientRect().width / (html.offsetWidth || 1);
  R = Math.abs(r - Z) <= Math.abs(r - 1) ? Z : 1;
}
frameScale(); addEventListener('resize', frameScale);
const rectOf = (el) => { const b = el.getBoundingClientRect(); return { left: b.left / R, right: b.right / R, top: b.top / R, bottom: b.bottom / R, width: b.width / R, height: b.height / R }; };
const atY = () => scrollY / Z, screenH = () => innerHeight / Z;
// a place on the page, from the top of the document
const topOf = (el) => rectOf(el).top + atY();
