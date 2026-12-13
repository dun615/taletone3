// The data the journey shows, ready for the page: each work, the copy, and the other work (Sound Engineering, ETC),
// localized for one language. scripts/journey-page.mjs draws the HTML from it; journeyData() is the window.TT_JOURNEY
// script that src/journey/js/ reads. Where a work's media are found is decided in scripts/works-model.mjs.
import { mediaOf, titleIn, ytId } from './works-model.mjs';

export const plain = (value) => String(value ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
export const merge = (base, lang) => {
  const own = (base && base.translations && base.translations[lang]) || {};
  return { ...base, ...own };
};

// Each work localized, with only the fields the page and its script use; where its media are found is decided in
// scripts/works-model.mjs, the same rules the site check and `npm run audit` use.

// A work's credits in another language: the role names its Korean credits use (site-content.json creditRoles) are said
// in that language; the people's names and every line it does not know stay as written.
function creditsIn(text, lang, roles) {
  if (lang === 'kr' || !roles) return text;
  const say = (t) => (roles[t.trim()] || {})[lang];
  return String(text).split('\n').map((line) => {
    const m = line.match(/^(\s*)(.+?)(\s*[:：]\s*|\s+-\s+)(.*)$/);
    if (!m) return line;
    const parts = m[2].split(/(\s*[,/·]\s*|\s+및\s+)/);
    if (!parts.every((t, i) => i % 2 || say(t))) return line;
    return m[1] + parts.map((t, i) => (i % 2 ? (/및/.test(t) ? ({ jp: '・', zh: '、' }[lang] || ' & ') : (lang === 'jp' || lang === 'zh') && /,/.test(t) ? '、' : t) : say(t))).join('') + m[3] + m[4];
  }).join('\n');
}

// An artist line of the other work in another language: the names stay as written; only the words around them
// (an original's singer, 'and N others', a contest's number, and the events and games of site-content.json artistWords)
// are said in that language.
function artistIn(text, lang, words = {}) {
  if (lang === 'kr') return text;
  for (const k of Object.keys(words).sort((x, y) => y.length - x.length)) if (text.includes(k)) text = text.split(k).join(words[k][lang] || k);
  if (lang === 'en') return text.replace(/원곡\s*/g, 'original by ').replace(/\s*외 (\d+)인/g, ' and $1 others').replace(/제(\d+)회/g, 'No. $1');
  if (lang === 'zh') return text.replace(/원곡\s*/g, '原曲 ').replace(/\s*외 (\d+)인/g, ' 等$1人').replace(/제(\d+)회/g, '第$1届');
  return text.replace(/원곡\s*/g, '原曲 ').replace(/\s*외 (\d+)인/g, ' ほか$1名').replace(/제(\d+)회/g, '第$1回');
}

export function journeyWorks(worksData, lang, creditRoles) {
  const local = (item) => (lang === 'kr' ? item : merge(item, lang));
  // (a work's or a track's title by the works model's rule: official titles only, never a translation)
  const unit = (item, origin) => {
    const u = local(item);
    return { cdZoom: item.cdZoom || 1, title: plain(titleIn(item, origin, lang)), artist: plain(u.artist || item.artist), type: plain(u.type || item.type), credits: u.credits && u.credits !== item.credits ? String(u.credits) : creditsIn(String(item.credits || ''), lang, creditRoles), ...mediaOf(item), youtube: item.youtube || '', date: String(item.date || '').replace(/\./g, '-'), roles: item.roles || [], fit: item.fit || 'cover', pos: `${item.posX || '50%'} ${item.posY || '50%'}` };
  };
  const gains = (worksData.loudness && worksData.loudness.files) || {};
  const gainOf = (src) => (src && gains[src] && typeof gains[src].gain === 'number' ? gains[src].gain : 0);
  return worksData.works.map((w) => {
    const u = unit(w, w.origin);
    const versions = (w.versions || []).map((v) => ({ language: v.language || '', audio: v.audio || '', gain: gainOf(v.audio) })).filter((v) => v.audio);
    const tracks = (w.tracks || []).map((t) => { const tu = unit(t, w.origin); return { cdZoom: t.cdZoom || tu.cdZoom, title: tu.title, audio: tu.audio, gain: gainOf(tu.audio), roles: tu.roles, thumb: tu.thumb, credits: tu.credits, yt: tu.yt }; });
    const covers = (w.officialCovers || []).map((c) => ({ artist: ((lang === 'en' || lang === 'zh') && c.artistEn) || (lang === 'jp' && c.artistJp) || c.artist || '', yt: ytId(c.youtube) })).filter((c) => c.yt);
    const roles = [...new Set([...(w.roles || []), ...(w.tracks || []).flatMap((t) => t.roles || [])])];
    return { slug: w.slug, ...u, byline: w.byline, roles, gain: gainOf(w.audio), field: w.field || 'original', kind: w.kind || 'single', format: w.format || '', versions, tracks, titleTrack: w.titleTrackIndex || 0, pinned: w.pinned || 0, covers };
    // the featured works (pinned 1, 2, 3) open the record in their order; the rest follow, newest first
  }).sort((a, b) => (a.pinned || 1e3) - (b.pinned || 1e3) || b.date.localeCompare(a.date));
}

export function journeyCopy(site, lang) {
  const j = merge(site.journey, lang);
  const projects = merge(site.projects, lang);
  const contact = merge(site.contact, lang);
  const form = merge(contact.form || {}, lang);
  const rows = ((projects.proof && projects.proof.rows) || []).map((row, i) => ({ label: plain((site.projects.proof.rows[i] || {}).label || row.label), title: plain(row.steps && row.steps[0] && row.steps[0].text), text: plain(row.result) }));
  const members = merge(site.membersMeta, lang), footer = merge(site.footerMeta, lang);
  const intro = { hello: plain(members.subtitle), typesLabel: plain(members.typesLabel), types: [projects.audienceGameTitle, projects.audienceCreatorTitle, projects.audienceAnimationTitle].map(plain), creed: plain(String(footer.tagline || '').split(' · ')[0]).replace(/, /, ',\n') };
  const cs = (projects.proof && projects.proof.case) || null;
  return { ...j, intro, caseStudy: cs, rail: j.rail || site.journey.rail, fields: j.fields || site.journey.fields, roles: j.roles || site.journey.roles, chapterLabels: site.journey.chapterLabels, notifyFrom: site.journey.notifyFrom, steps: rows, form, mail: { email: contact.email, formKey: contact.formKey, mailSubject: contact.mailSubject } };
}

// The other work, built as the live Discography's Sound Engineering and ETC tabs: Sound Engineering lists
// mixWorks, plus the studio's own songs and tracks credited with recording, editing, mixing or mastering (with a
// video or audio), plus ETC cards with those credits; duplicates go, newest video first. ETC lists bgmWorks.
const POST = { rec: 'Rec', edit: 'Edit', mix: 'Mix', master: 'Master' };
export function journeyExtras(site, worksData, lang) {
  const c = journeyCopy(site, lang), cardRoles = c.cardRoles || {}, dates = site.videoDates || {};
  const keysOf = (roles) => String(roles || '').split(/\s*·\s*/).map((w) => w.replace(/\s*\(.*\)$/, '')).filter(Boolean);
  const roleText = (roles) => String(roles || '').split(/\s*·\s*/).filter(Boolean).map((word) => { const m = word.match(/^(.*?)(\s*\(.*\))?$/); return (cardRoles[m[1]] || m[1]) + (m[2] || ''); }).join(' · ');
  // (dates are written the international way in every language: 2022-11-10)
  const dateText = (d) => String(d).replace(/\./g, '-');
  const gains = (worksData.loudness && worksData.loudness.files) || {};
  const card = (it, extra = {}) => {
    const yt = ytId(it.youtube), shown = String((yt && dates[yt]) || it.date || '');
    return { title: plain(titleIn(it, it.origin, lang)), artist: artistIn(it.artist || '', lang, site.artistWords), roles: roleText(it.roles), keys: keysOf(it.roles), yt, audio: yt ? '' : (it.audio || ''), gain: (it.audio && gains[it.audio] && gains[it.audio].gain) || 0, date: shown, dateText: dateText(shown), cover: !!it.cover, ...extra };
  };
  const own = [];
  for (const w of worksData.works) {
    const album = lang === 'kr' ? w : merge(w, lang);
    const units = (w.kind === 'album' && (w.tracks || []).length) ? w.tracks : [w];
    for (const u of units) {
      const post = Object.keys(POST).filter((r) => (u.roles || []).includes(r));
      const yt = ytId(u.youtube || (u === w ? w.youtube : ''));
      if (!post.length || !(yt || u.audio)) continue;
      own.push({ title: plain(titleIn(u, w.origin, lang)), artist: plain(album.artist || w.artist), roles: post.map((r) => POST[r]).join(' · '), youtube: yt, audio: yt ? '' : u.audio, date: String(u.date || w.date || '').replace(/\./g, '-'), own: true });
    }
  }
  const etcPost = ((site.bgmWorks || {}).items || []).filter((it) => keysOf(it.roles).some((k) => Object.values(POST).includes(k)));
  const group = (key, items, roles) => {
    const g = merge(site[key] || {}, lang), seen = new Set();
    const list = items.filter((it) => { const k = ytId(it.youtube) || it.audio; if (!k || seen.has(k)) return false; seen.add(k); return true; })
      .map((it) => card(it, it.own ? { own: true } : {})).sort((a, b) => b.date.localeCompare(a.date));
    return { key, note: g.note || '', coverTag: g.coverTag || '', roles, items: list };
  };
  return [
    group('mixWorks', [...((site.mixWorks || {}).items || []), ...own, ...etcPost], [['Rec', c.roleRec], ['Edit', c.roleEdit], ['Mix', c.roleMix], ['Master', c.roleMaster]]),
    group('bgmWorks', (site.bgmWorks || {}).items || [], null),
  ];
}

// window.TT_JOURNEY for one language. The copy carries only the keys the script reads (copyKeys: the build finds
// every COPY.<key> in src/journey/js/); the rest of the words are already in the page's HTML.
export function journeyData(site, worksData, lang, copyKeys) {
  const c = journeyCopy(site, lang);
  const copy = Object.fromEntries(copyKeys.map((k) => [k, c[k]]));
  const missing = copyKeys.filter((k) => c[k] === undefined);
  if (missing.length) throw new Error(`src/journey/js/ reads COPY.${missing.join(', COPY.')}, which ${lang} copy does not have`);
  return `window.TT_JOURNEY=${JSON.stringify({ copy, works: journeyWorks(worksData, lang, site.creditRoles), extras: journeyExtras(site, worksData, lang) }).replace(/</g, '\\u003c')};\n`;
}
