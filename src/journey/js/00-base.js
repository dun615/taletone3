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
// a place on the page, from the top of the document
const topOf = (el) => el.getBoundingClientRect().top + scrollY;
