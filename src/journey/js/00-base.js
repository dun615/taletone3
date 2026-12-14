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
const bySlug = Object.fromEntries(WORKS.map((w) => [w.slug, w]));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
// the five chapters, in the order they are read, and each one's own address
const CHAPTERS = ['pro', 'tale', 'tone', 'record', 'epi'];
const ROUTE_OF = { pro: '/', tale: '/about/', tone: '/approach/', record: '/discography/', epi: '/contact/' };
// a phone's width: the line runs down the left edge and everything reads to its right
const narrowNow = () => document.documentElement.clientWidth <= 760;
// the frame's scale: on a screen 1100px or more across the whole page is drawn as on a 16:9 screen 1150px high and
// scaled to the largest 16:9 frame the screen holds (by its height on a wider screen, by its width on a squarer one;
// zoom on the page, smaller or larger alike; set first by the page's head, kept here as the screen changes). The
// scripts measure in the page's own units: what the screen reports (a box, the scroll, its height) is divided by Z,
// and a scroll asked for is multiplied by it. (Phones and tablets keep their own layouts, at 1.)
const frameOn = matchMedia('(min-width:1100px)'), frameWide = matchMedia('(min-aspect-ratio:16/9) and (min-width:1100px)');
let Z = 1;
function frameScale() { Z = frameOn.matches ? Math.min(innerWidth * 9 / 16, innerHeight) / 1150 : 1; document.documentElement.style.setProperty('--jy-z', Z.toFixed(4)); }
frameScale(); addEventListener('resize', frameScale);
const rectOf = (el) => { const b = el.getBoundingClientRect(); return { left: b.left / Z, right: b.right / Z, top: b.top / Z, bottom: b.bottom / Z, width: b.width / Z, height: b.height / Z }; };
const atY = () => scrollY / Z, screenH = () => innerHeight / Z;
// a place on the page, from the top of the document
const topOf = (el) => rectOf(el).top + atY();
