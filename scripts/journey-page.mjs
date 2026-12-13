// Renders the page (the HTML document) of the TALETONE journey for one language and one route.
//
// The journey is one document read from top to bottom: the start (a night that breaks into day), the about, the
// approach with a real case, the works and the inquiry. Each of the five routes is this same document opened at its
// own chapter. It reads complete without script (search engines, no JS): every chapter, every work, the other work
// as lists, the form and the profile. With script, src/journey/js/ draws N4ML's line down the page in pencil, lights
// the chapters as they come, and opens works, the profile and the other work as dialogs. The data it shows comes
// ready from scripts/journey-data.mjs; nothing here is hard-coded per language.

import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { plain, merge, journeyWorks, journeyCopy, journeyExtras } from './journey-data.mjs';

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const lines = (value) => esc(value).replace(/\n/g, '<br>');

// the lockup (mark, TALETONE and MUSIC in one line, as one drawing; never set in type): -ink on Paper, -paper on Ink
const lockLine = { ink: '/assets/logo/lockup-line-ink.svg', paper: '/assets/logo/lockup-line-paper.svg' };
// a file's address with its content in it, so a browser drops its old copy when the file changes
const hashed = (file) => `/${file}?v=${createHash('sha256').update(readFileSync(new URL(`../${file}`, import.meta.url))).digest('hex').slice(0, 12)}`;
// The faces each language reads first, loaded early; the Japanese pages also declare M PLUS Rounded 1c here and the
// Chinese pages Chiron GoRound TC (the other pages never ask for them). M PLUS's Medium (500) answers for bold: it has
// no 700 (00-base.css).
const font = (f) => `<link rel="preload" href="/assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`;
const MPLUS = [['100 300', 300], ['400', 400], ['500 900', 500]].map(([range, w]) => `@font-face{font-family:"M PLUS Rounded 1c";font-style:normal;font-weight:${range};font-display:swap;src:url(/assets/fonts/mplus-rounded-${w}.woff2) format("woff2")}`).join('');
const CHIRON = [['100 300', 300], ['400', 400], ['500 900', 700]].map(([range, w]) => `@font-face{font-family:"Chiron GoRound TC";font-style:normal;font-weight:${range};font-display:swap;src:url(/assets/fonts/chiron-goround-${w}.woff2) format("woff2")}`).join('');
const fontHead = (key) => ({
  kr: [font('nanum-square-round-400'), font('nanum-square-round-800'), font('taletone-latin-ko-400')].join('\n'),
  en: [font('taletone-latin-400'), font('taletone-latin-700'), font('manjari-400')].join('\n'),
  jp: [font('mplus-rounded-400'), font('mplus-rounded-500'), font('taletone-latin-400'), font('taletone-latin-700'), font('manjari-700'), `<style>${MPLUS}</style>`].join('\n'),
  zh: [font('chiron-goround-400'), font('chiron-goround-700'), font('taletone-latin-400'), font('taletone-latin-700'), font('manjari-700'), `<style>${CHIRON}</style>`].join('\n'),
})[key] + '\n';
// The mark's shape, once in the page (MARK_DEFS), drawn in ink on a circle of the CD light where TALETONE is shown as
// a person would be (the profile's picture). No extra request.
const MARK_SVG = readFileSync(new URL('../assets/logo/logo-ink.svg', import.meta.url), 'utf8');
// (every shape the designer's file draws: the mark is more than one path)
const MARK_VIEW = MARK_SVG.match(/viewBox="([^"]+)"/)[1], MARK_DS = [...MARK_SVG.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
const MARK_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><g id="tt-mark">${MARK_DS.map((d) => `<path d="${d}"/>`).join('')}</g></defs></svg>`;
const markInkSvg = () => `<svg viewBox="${MARK_VIEW}" aria-hidden="true" focusable="false"><use href="#tt-mark" fill="currentColor"/></svg>`;
const avatar = (size = 40) => `<span class="jy-av" style="--av:${size}px">${markInkSvg()}</span>`;
const outIcon = '<svg class="jy-out" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 1.5h5.5V7M8.5 1.5L1.5 8.5"/></svg>';
const closeIcon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg>';
const playIcon = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1.2v9.6L10.4 6z" fill="currentColor"/></svg>';

// the five chapters: their key (the content's), their element's id and their address
const CHAPTERS = [['pro', 'home', '/'], ['tale', 'intro', '/about/'], ['tone', 'approach', '/approach/'], ['record', 'discography', '/discography/'], ['epi', 'contact', '/contact/']];
// specks of light in the night, out of focus, placed the same way on every build
function specks(n, seed) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => { const z = 6 + rnd() * 34; return `<i class="jy-bk" style="left:${(rnd() * 96).toFixed(1)}%;top:${(rnd() * 92).toFixed(1)}%;width:${z.toFixed(0)}px;height:${z.toFixed(0)}px;opacity:${(0.25 + rnd() * 0.6).toFixed(2)};animation-delay:-${(rnd() * 14).toFixed(1)}s"></i>`; }).join('');
}
// the line again, passing close to the lens at a chapter's opening: large, soft (strokes laid over one another, never a
// blur filter), in the colours of the CD light; its own path in a box of 100 by 100
const NEAR = { 2: 'M106 4 C86 24 70 48 80 70 S102 94 108 108', 3: 'M-8 96 C6 84 22 92 30 110', 4: 'M108 30 C92 44 84 66 93 84 S104 100 110 106', 5: 'M106 -6 C90 10 80 28 91 46 S104 60 110 64' };
const nearLine = (n) => NEAR[n] ? `<svg class="jy-fg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="jy-fg${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb0ff"/><stop offset=".55" stop-color="#c6a8ff"/><stop offset="1" stop-color="#a7c4ff"/></linearGradient></defs>${[[46, 0.05], [34, 0.07], [24, 0.09], [16, 0.11], [9, 0.13]].map(([w, o]) => `<path d="${NEAR[n]}" stroke="url(#jy-fg${n})" style="--w:${w}" opacity="${o}"/>`).join('')}</svg>` : '';

export function renderJourney({ lang, route, seoPage, site, worksData, assets, head = '' }) {
  const c = journeyCopy(site, lang.key);
  const works = journeyWorks(worksData, lang.key, site.creditRoles, site.creditRoleAliases);
  const extras = journeyExtras(site, worksData, lang.key);
  const wm = merge(site.worksMeta || {}, lang.key);
  const home = merge(site.home, lang.key);
  const footer = merge(site.footerMeta || {}, lang.key);
  // the business's registration at the very foot (its name, representative and number as registered; the labels in
  // the page's language)
  const biz = footer.business || {}, bizLabels = footer.businessLabels || {};
  const business = biz.number ? `<ul class="jy-foot-biz">${['name', 'representative', 'number'].filter((k) => biz[k]).map((k) => `<li>${esc(bizLabels[k] || k)} : ${esc(biz[k])}</li>`).join('')}</ul>` : '';
  const html = lang.html;
  const prefix = lang.prefix; // '' (Korean), '/en', '/ja' or '/zh'
  const href = (p) => `${prefix}${p}`;
  const member = merge((site.members || [])[0] || {}, lang.key);
  // as TALETONE MUSIC's person: the real name with the producer name, "노사무엘 (N4ML)", then the title
  const shownName = member.realName ? `${member.realName} (${member.name})` : member.name;
  const partners = (site.partners || []).map((p) => merge(p, lang.key));
  const logos = worksData.clientLogos || [];
  const pageTitle = plain(seoPage.title);
  const description = plain(seoPage.description);
  const workHref = (w) => `${href('/discography/')}?work=${esc(w.slug)}`;
  // a Chinese heading turns its line only after a comma: the browser finds no phrases in Chinese and, balancing the
  // lines, would cut a word in two at the middle of the tagline; each clause is kept whole
  const clauses = (text) => (lang.key === 'zh' ? String(text).split(/(?<=，)/).map((t) => `<span class="jy-cl">${esc(t)}</span>`).join('') : esc(text));
  // a chapter's name is the page's h1 on that chapter's own address, an h2 elsewhere (the start's h1 is the tagline)
  const title = (k, path) => { const h = route === path ? 'h1' : 'h2'; return `<${h} class="jy-ctl">${esc(c.rail[k])}</${h}>`; };
  // the first words of a chapter, said as a subtitle: one sentence, or several in their order (each on a line of its
  // own on a wide screen; the copy's own breaks are kept on a phone)
  const said = (lead) => {
    if (!lead) return '';
    if (!Array.isArray(lead)) return `<p class="jy-subt">${lines(lead)}</p>`;
    const br = lang.key === 'jp' || lang.key === 'zh' ? '<br>' : ' <br>';
    return `<p class="jy-subt jy-subt-s">${lead.filter(Boolean).map((t) => `<span>${esc(t).replace(/\n/g, br)}</span>`).join('')}</p>`;
  };
  // a chapter: its opening (light at the edge of the frame, the line close to the lens, its name, its first sentence
  // said as a subtitle at the foot of the frame) and its body, with its number and name kept in the margin
  const chapter = (n, attrs, headHtml, lead, bodyHtml, extra = '') => {
    const [k] = CHAPTERS[n - 1];
    return `<section class="jy-chap" ${attrs} data-n="${n}">
  <div class="jy-opener jy-sec"><div class="jy-leak" aria-hidden="true"></div>${extra}${nearLine(n)}<div class="jy-mg"></div><div class="jy-ct">${headHtml}</div>${said(lead)}</div>
${bodyHtml ? `  <div class="jy-body jy-sec"><div class="jy-mg"><div class="jy-no" aria-hidden="true"><b>0${n}</b><span>${esc(c.rail[k])}</span></div></div><div class="jy-ct">${bodyHtml}</div></div>\n` : ''}</section>`;
  };
  // (a required field says right under it what to fix, when it needs fixing)
  const field = (id, label, input, required) => `<div class="jy-field"><label for="${id}">${esc(label)}</label>${input}${required ? `<p class="jy-ferr" id="${id}-err" hidden></p>` : ''}</div>`;
  // the history, as the live sheet reads it: '| 2026' opens a year, '* work — roles' an entry, an indented '* track'
  // belongs to the entry above, '[text](url)' links it, '#tags' lines are dropped
  const creditLines = String(member.creditsText || '').split('\n').filter((line) => line.trim() && !/^\s*#/.test(line)).map((line) => {
    const t = line.trim(), link = t.match(/^\[(.+)\]\((https?:[^)]+)\)$/);
    if (link) return `<li><a href="${esc(link[2])}" target="_blank" rel="noopener">${esc(link[1])} ${outIcon}</a></li>`;
    if (t.startsWith('|')) return `<li class="jy-cr-year">${esc(t.replace(/^\|\s*/, ''))}</li>`;
    const [work, roles] = t.replace(/^\*\s*/, '').split(/\s+—\s+/);
    return `<li${/^\s/.test(line) ? ' class="jy-cr-sub"' : ''}><b>${esc(work)}</b>${roles ? `<span>${esc(roles)}</span>` : ''}</li>`;
  }).join('');
  const langLinks = [['kr', '', 'KR', '한국어', 'ko'], ['en', '/en', 'EN', 'English', 'en'], ['jp', '/ja', 'JP', '日本語', 'ja'], ['zh', '/zh', 'ZH', '简体中文', 'zh-Hans']]
    .map(([key, p, short, name, iso]) => `<a href="${p}${route}" data-base="${p}" hreflang="${iso}" lang="${iso}"${key === lang.key ? ' aria-current="true"' : ''} aria-label="${esc(name)}">${short}</a>`).join('');

  // ---- the chapters ----
  const start = chapter(1, 'id="home" data-ch="pro"',
    `<p class="jy-eyebrow">TALETONE MUSIC · ${esc(member.name)}</p>${route === '/' ? '<h1' : '<p'} class="jy-ctl jy-tagline">${clauses(home.tagline)}${route === '/' ? '</h1>' : '</p>'}`,
    '', '', `<div class="jy-specks" aria-hidden="true">${specks(16, 7)}</div>`);
  const dawn = `<div class="jy-dawn" aria-hidden="true"><div class="jy-specks">${specks(12, 911)}</div></div>`;

  const about = chapter(2, 'id="intro" data-ch="tale"', title('tale', '/about/'), c.intro.hello, `<p class="jy-sub" id="jy-hello">${esc(member.tagline || '')}</p>
    <p class="jy-who"><b>${esc(shownName)}</b><span>${esc(member.role)}</span></p>
    <dl class="jy-facts">
      <dt>${esc(c.intro.typesLabel)}</dt><dd>${c.intro.types.map(esc).join('<br>')}</dd>
      ${member.education ? `<dt>${esc(c.education)}</dt><dd>${lines(member.education)}</dd>` : ''}
      <dt>${esc(c.people)}</dt><dd class="jy-partners">${partners.map((p) => `<span><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span>`).join('')}</dd>
      ${logos.length ? `<dt>${esc(c.clients)}</dt><dd class="jy-clients">${logos.map((l) => `<img src="/${esc(l.src)}" alt="${esc(l.alt)}" width="${l.width}" height="${l.height}" loading="lazy">`).join('')}</dd>` : ''}
    </dl>
    <p class="jy-acts"><a class="jy-btn" href="${href('/about/')}?profile" data-profile="">${esc(c.profileOpen)}</a></p>`);

  // the real case, told in its own order: the request, the strength, the question, the answer, what it taught
  const cs = c.caseStudy, csWork = cs && works.find((x) => x.slug === cs.slug);
  const caseHtml = cs && csWork ? `<div class="jy-case" id="case" data-ch="case"><p class="jy-eye">${esc(cs.eyebrow)}</p><h3>${esc(cs.title)}</h3><div class="jy-cgrid"><img class="jy-ccover" data-work="${esc(csWork.slug)}" src="/${esc(csWork.image || csWork.thumb)}" alt="" loading="lazy" decoding="async"><div>
      <dl class="jy-csteps">${cs.steps.map((p) => `<div${p.kind === 'answer' ? ' class="jy-ans"' : ''}${p.kind === 'request' ? ' id="jy-case-req"' : ''}><dt>${esc(p.label)}</dt><dd>${esc(p.text)}</dd></div>`).join('')}</dl>
      <p class="jy-lesson">${esc(cs.lesson)}</p><a class="jy-btn jy-btn-ink" href="${workHref(csWork)}" data-open="${esc(csWork.slug)}">${playIcon}${esc(cs.listenLabel)}</a></div></div></div>` : '';
  const approach = chapter(3, 'id="approach" data-ch="tone"', title('tone', '/approach/'), '', `<div class="jy-steps" id="jy-creed">${c.steps.map((s) => { const [n, w] = s.label.split(' · '); return `<div class="jy-step"><span class="jy-step-n">${esc(n)}</span><div><span class="jy-step-l">${esc(w || '')}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></div>`; }).join('')}</div>
    ${caseHtml}`);

  // the record as a gallery of squares (each cover fills its own): the featured three large, two by two, in their
  // order, then every other work small, newest first (the script shows them a dozen at a time). Above it, one line: the
  // songs made here (the record shown), the other work (Sound Engineering, ETC: opened as a shelf) and the history.
  const workText = (w) => `<span class="jy-wt">${esc(w.title)}</span><span class="jy-wa">${esc(w.artist)}</span><span class="jy-wd">${esc(w.date)}</span>`;
  // a work in the gallery, art only in its squares (its words show on hover or focus): the featured three as large
  // squares; an album as one block of squares on a dark ground, its cover and then each other picture its tracks have
  // (a picture shared by several tracks, or the cover's own, shown once and opening the first of them); an album whose
  // tracks all have the cover's picture, and every other work, one square. An album's block fills whole rows of its own: the
  // widest of four (two on a narrow gallery) down to two squares across, its cover two squares wide where that fills
  // the rows, else one (squareRows)
  const squareRows = (n, across) => { for (let w = across; w >= 2; w--) for (const sz of [2, 1]) if (sz <= w && (sz * sz + n) % w === 0) return { w, sz, rows: (sz * sz + n) / w }; return { w: 1, sz: 1, rows: n + 1 }; };
  const trackTile = (w, t, i) => `<a class="jy-tile" href="${workHref(w)}&amp;track=${i + 1}" data-open="${esc(w.slug)}" data-track="${i}"><img src="/${esc(t.thumb)}" alt="" loading="lazy" decoding="async"><span class="jy-wtx"><span class="jy-wt">${String(i + 1).padStart(2, '0')} ${esc(t.title)}</span></span></a>`;
  const workItem = (w) => {
    const seen = new Set([w.thumb]), arts = w.pinned || w.kind !== 'album' ? [] : w.tracks.map((t, i) => [t, i]).filter(([t]) => t.thumb && !seen.has(t.thumb) && seen.add(t.thumb));
    const album = arts.length > 0;
    const wide = album ? squareRows(arts.length, 4) : null, narrow = album ? squareRows(arts.length, 2) : null;
    const big = w.pinned || (wide && wide.sz === 2);
    const lead = w.pinned ? `<span class="jy-pl">${esc(c.featuredLabel)} ${String(w.pinned).padStart(2, '0')}</span>` : '';
    const tile = `<a class="jy-tile" href="${workHref(w)}" data-open="${esc(w.slug)}"><img src="/${esc(big ? (w.image || w.thumb) : w.thumb)}" alt="" loading="lazy" decoding="async" data-work="${esc(w.slug)}"><span class="jy-wtx">${lead}${workText(w)}</span></a>`;
    if (!album) return `<li class="jy-wk${w.pinned ? ' pin' : ''}" data-slug="${esc(w.slug)}">${tile}</li>`;
    const vars = `--aw:${wide.w};--as:${wide.sz};--ar:${wide.rows};--nw:${narrow.w};--ns:${narrow.sz};--nr:${narrow.rows}`;
    return `<li class="jy-wk alb" data-slug="${esc(w.slug)}" data-squares="${wide.w * wide.rows}" style="${vars}">${tile}${arts.map(([t, i]) => trackTile(w, t, i)).join('')}</li>`;
  };
  const workList = works.map(workItem).join('\n');
  const songCount = works.reduce((n, w) => n + (w.tracks.length > 1 ? w.tracks.length : 1), 0);
  const units = c.tabUnits || {};
  const record = chapter(4, 'id="discography" data-ch="record"', title('record', '/discography/'), c.found, `<div class="jy-tabs"><span class="jy-tab on">${esc(c.tabs.songs)} <small>${songCount}${esc(units.songs || '')}</small></span>${[['mix', extras[0]], ['etc', extras[1]]].map(([k, g]) => `<button type="button" class="jy-tab" data-shelf="${k}">${esc(c.tabs[k])} <small>${g.items.length}${esc(units[k] || '')}</small></button>`).join('')}<button type="button" class="jy-tab jy-tab-h" data-history="">${esc(wm.historyLabel || c.history)}</button></div>
    <div class="jy-gal"><ol class="jy-works" id="jy-works" aria-label="${esc(c.discography)}">
${workList}
    </ol></div>
    <button class="jy-morebtn" id="jy-more-works" type="button" hidden>${esc(c.more)} <span></span></button>
    <div class="jy-extra">${extras.map((g) => `<details><summary>${esc(c.tabs[g.key === 'mixWorks' ? 'mix' : 'etc'])} · ${g.items.length}</summary><p>${esc(g.note)}</p><ul>${g.items.map((it) => `<li><b>${esc(it.title)}</b> · ${esc(it.artist)}${it.cover ? ` · ${esc(g.coverTag)}` : ''}${it.own ? ` · ${esc(c.ownSong)}` : ''} · ${esc(it.roles)}${it.dateText ? ` · <time datetime="${esc(it.date)}">${esc(it.dateText)}</time>` : ''}${it.yt ? ` <a href="https://www.youtube.com/watch?v=${esc(it.yt)}" target="_blank" rel="noopener">YouTube ${outIcon}</a>` : ''}</li>`).join('')}</ul></details>`).join('')}</div>`);

  // the inquiry: the line has come as far as the form. Its first words: these songs began as someone's line of story; one
  // place on this record is still open; shall we write what goes there, together
  const f = c.form;
  const inquiry = chapter(5, 'id="contact" data-ch="epi"', title('epi', '/contact/'), [c.letter, c.contactTitle], `<form class="jy-form" id="jy-form" novalidate>
      <div class="jy-row2">${field('jy-f-name', f.nameLabel, '<input id="jy-f-name" name="name" autocomplete="organization">')}${field('jy-f-reply', f.contactLabel, '<input id="jy-f-reply" name="reply" type="email" required="required" autocomplete="email" inputmode="email" aria-describedby="jy-f-reply-err">', true)}</div>
      ${field('jy-f-project', f.projectLabel, `<input id="jy-f-project" name="project" required="required" maxlength="60" autocomplete="off" placeholder="${esc(f.projectPlaceholder)}" aria-describedby="jy-f-project-err">`, true)}
      <fieldset class="jy-field"><legend>${esc(f.songLabel)}</legend><div class="jy-chips">${(f.songOptions || []).map((o) => `<label class="jy-chip"><input type="checkbox" name="song" value="${esc(o)}"><span>${esc(o)}</span></label>`).join('')}</div></fieldset>
      <div class="jy-row2">${field('jy-f-budget', f.budgetLabel, `<input id="jy-f-budget" name="budget" placeholder="${esc(f.budgetPlaceholder)}">`)}${field('jy-f-schedule', f.scheduleLabel, `<input id="jy-f-schedule" name="schedule" placeholder="${esc(f.schedulePlaceholder)}">`)}</div>
      ${field('jy-f-message', f.messageLabel, '<textarea id="jy-f-message" name="message" rows="4"></textarea>')}
      <p class="jy-form-note">${esc(f.mailNote)}</p>
      <div class="jy-sendrow"><button class="jy-send" type="submit">${esc(c.send)}</button><a class="jy-mail" href="mailto:${esc(c.mail.email)}">${esc(c.mail.email)}</a></div>
      <p class="jy-note" id="jy-note" role="status"></p>
      <button class="jy-rewind" id="jy-rewind" type="button" hidden><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M8 1L2 6l6 5zM16 1l-6 5 6 5z" fill="currentColor"/></svg>${esc(c.home)}</button>
    </form>`);

  return `<!DOCTYPE html>
<html lang="${html}">
<head>
<meta charset="utf-8">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(description)}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${head || '<meta name="robots" content="noindex, nofollow">'}
<meta name="color-scheme" content="light only">
<meta name="theme-color" content="#fefefe">
<link rel="icon" href="${hashed('assets/icons/favicon-32.png')}" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${hashed('assets/icons/apple-touch-icon.png')}">
${fontHead(lang.key)}<link rel="stylesheet" href="${assets.css}">
<script>document.documentElement.classList.add('jy-js')</script>
</head>
<body data-route="${esc(route)}" data-lang="${lang.key}" data-base="${esc(prefix)}" data-assets="/">
${MARK_DEFS}
<a class="jy-skip" href="#journey">${esc(c.skip)}</a>
<div class="jy-ground" id="jy-ground" aria-hidden="true"><div class="jy-night"></div><div class="jy-break"></div></div>
<div class="jy-film" id="jy-film" aria-hidden="true"><i class="jy-vp"></i><i class="jy-vd"></i><i class="jy-gr"></i></div>
<header class="jy-top jy-dark" id="jy-top">
  <a class="jy-mark" href="${href('/')}" data-go="pro" aria-label="TALETONE MUSIC · ${esc(c.home)}"><img class="jy-wm" src="${lockLine.ink}" alt=""><img class="jy-wm-on" src="${lockLine.paper}" alt=""></a>
  <button class="jy-mchap" type="button" id="jy-mchap" aria-controls="jy-menu" aria-expanded="false" aria-label="${esc(c.chapters)}">${esc(c.rail.pro)}</button>
  <nav class="jy-menu" id="jy-menu" aria-label="${esc(c.chapters)}"><ol>${CHAPTERS.map(([k, , path], i) => `<li><a href="${href(path)}" data-go="${k}"><i>0${i + 1}</i>${esc(c.rail[k])}</a></li>`).join('')}</ol></nav>
  <nav class="jy-langtog" aria-label="${esc(c.languages)}">${langLinks}</nav>
</header>
<svg class="jy-line" id="jy-thread" aria-hidden="true" focusable="false"><defs id="jy-defs"></defs></svg>
<svg class="jy-line" id="jy-near" aria-hidden="true" focusable="false"></svg>
<svg class="jy-grooves" id="jy-grooves" aria-hidden="true" focusable="false"></svg>
<main class="jy" id="journey">
${start}
${dawn}
${about}
${approach}
${record}
${inquiry}
</main>
<footer class="jy-foot jy-sec"><div></div><div class="jy-ct"><div class="jy-foot-brand"><img class="jy-foot-logo" src="${lockLine.ink}" alt="TALETONE MUSIC" width="160" height="17"><p>${esc(footer.tagline || '')}</p></div><div><a class="jy-foot-mail" href="mailto:${esc(c.mail.email)}">${esc(c.mail.email)}</a></div>${business}</div></footer>


<section class="jy-shelf" id="jy-shelf" aria-labelledby="jy-shelf-h" hidden>
  <button class="jy-x" type="button" id="jy-shelf-x" aria-label="${esc(c.close)}">${closeIcon}</button>
  <div class="jy-shelf-in"><h3 id="jy-shelf-h"></h3><p class="jy-shelf-n" id="jy-shelf-n"></p><div class="jy-shelf-roles" id="jy-shelf-roles" role="group"></div><ul class="jy-cards" id="jy-cards"></ul><button type="button" class="jy-btn jy-more-btn" id="jy-more" hidden></button></div>
</section>

<section class="jy-profile" id="profile" aria-labelledby="jy-p-name" tabindex="-1">
  <div class="jy-sheet">
    <button class="jy-x" type="button" id="jy-p-close" aria-label="${esc(c.close)}">${closeIcon}</button>
    <header class="jy-p-head">${avatar(72)}<div><h2 id="jy-p-name">${esc(shownName)}</h2><p class="jy-p-role">${esc(member.role)}</p></div></header>
    ${member.tagline ? `<p class="jy-p-tag">${esc(member.tagline)}</p>` : ''}
    <h3>${esc(c.featured)}</h3><ul class="jy-p-list">${(member.featuredCredits || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>${esc(c.people)}</h3><ul class="jy-people">${partners.map((p) => `<li><img src="/${esc(p.image)}" alt="" loading="lazy"><span><b>${esc(p.name)}</b><span>${esc(p.role)}</span></span></li>`).join('')}</ul>
    <h3>${esc(c.clients)}</h3><ul class="jy-logos">${logos.map((l) => `<li><img src="/${esc(l.src)}" alt="${esc(l.alt)}" width="${l.width}" height="${l.height}" loading="lazy"></li>`).join('')}</ul>
    ${member.education ? `<h3>${esc(c.education)}</h3><p class="jy-p-edu">${lines(member.education)}</p>` : ''}
    ${member.iglink ? `<p class="jy-p-sns"><a href="${esc(member.iglink)}" target="_blank" rel="noopener">${esc(c.sns)} ${outIcon}</a></p>` : ''}
    <p class="jy-acts"><a class="jy-btn jy-btn-ink" id="jy-p-ask" href="${href('/contact/')}">${esc(c.inquire)}</a><button type="button" class="jy-btn jy-btn-quiet jy-share" id="jy-p-share">${esc(c.copyLink)}</button></p>
    <details class="jy-p-all"><summary>${esc(c.allCredits)}</summary><ul class="jy-p-credits">${creditLines}</ul></details>
  </div>
</section>

<div class="jy-story" id="jy-story" hidden>
  <div class="jy-box" role="dialog" aria-modal="true" aria-labelledby="jy-s-title" tabindex="-1">
    <button class="jy-x" id="jy-s-close" type="button" aria-label="${esc(c.close)}">${closeIcon}</button>
    <div class="jy-in">
      <div class="jy-stage" id="jy-s-stage"><button type="button" class="jy-s-filmb" id="jy-s-filmb"><img id="jy-s-filmi" alt="" decoding="async"><span class="jy-s-play" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 20 20"><path id="jy-pi" d="M6 4l10 6-10 6z" fill="currentColor"/></svg></span></button><audio id="jy-s-au" preload="none"></audio><span class="jy-s-pg" id="jy-s-pg" aria-hidden="true"></span></div>
      <div class="jy-info">
        <div class="jy-s-main">
          <p class="jy-s-fmt" id="jy-s-fmt"></p><h3 id="jy-s-title"></h3><p class="jy-s-meta" id="jy-s-meta"></p><p class="jy-s-roles" id="jy-s-roles"></p>
          <div class="jy-s-vers" id="jy-s-vers" role="group" aria-label="${esc(c.versionLabel)}" hidden></div>
          <div class="jy-s-tl" id="jy-s-tl" hidden><p class="jy-s-lab" id="jy-s-trh">${esc(c.tracks)}</p><ol class="jy-s-tracks" id="jy-s-tracks" aria-labelledby="jy-s-trh"></ol></div>
          <dl class="jy-s-facts" id="jy-s-facts" data-date="${esc(wm.yearLabel || '')}" data-format="${esc(wm.typeLabel || '')}" data-type="${esc(wm.releaseLabel || '')}"></dl>
        </div>
        <div class="jy-s-side">
          <section class="jy-s-cr" id="jy-s-cr" hidden><p class="jy-s-crh" id="jy-s-crh"></p><div class="jy-s-crl" id="jy-s-credits"></div></section>
          <section class="jy-s-covers" id="jy-s-covers" hidden><p class="jy-s-crh">${esc(c.covers)}</p><ul id="jy-s-covl"></ul></section>
          <p class="jy-s-yt"><a id="jy-s-yt" target="_blank" rel="noopener">${esc(c.youtube)} ${outIcon}</a></p>
        </div>
      </div>
    </div>
  </div>
</div>
<script src="${assets.data}"></script>
<script src="${assets.js}" defer></script>
</body>
</html>
`;
}
