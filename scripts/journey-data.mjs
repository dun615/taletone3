// The data the journey shows, ready for the page: each work, the copy, and the other work (Sound Engineering, ETC),
// localized for one language. scripts/journey-page.mjs draws the HTML from it; journeyData() is the window.TT_JOURNEY
// script that src/journey/js/ reads. Where a work's media are found is decided in scripts/works-model.mjs.
import { mediaOf, titleIn, ytId, ytStart } from './works-model.mjs';

export const plain = (value) => String(value ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
export const merge = (base, lang) => {
  const own = (base && base.translations && base.translations[lang]) || {};
  return { ...base, ...own };
};

// Each work localized, with only the fields the page and its script use; where its media are found is decided in
// scripts/works-model.mjs, the same rules the site check and `npm run audit` use.

// A work's credits in the page's language. A line that names its roles (the Korean "역할 : 이름", or the forms the
// videos' descriptions use: "Role: Name", "Role - Name", "Role by Name", "Role. Name", in English or Japanese) is said
// "role : names" in the page's language: site-content.json creditRoles holds each role by its Korean name with its
// en, jp and zh, creditRoleAliases every other spelling of it (the English and Japanese ones, and the Konglish of some
// descriptions such as "Vocal Played by" or "Drums Designed by"). The people's names stay as written; a line whose
// roles are not all known (a track's number and title, a contest, a copyright) stays as it is. The music alone
// ("음악 : …", "Music Written by …") is said as composition and arrangement, and the lyrics too when no line credits
// them.
const ROLE_SAYS = { kr: ' : ', en: ': ', jp: '：', zh: '：' };
const ROLE_AND = { kr: ', ', en: ', ', jp: '・', zh: '、' };
const roleKey = (t) => t.trim().replace(/\s+/g, ' ').toLowerCase();
const AND = { and: true }, OR = { or: true };
function creditsIn(text, lang, roles, aliases = {}) {
  if (!roles) return String(text);
  // every spelling of a role, to the Korean roles it names (in their order, with "and" between)
  const known = new Map();
  for (const k of Object.keys(roles)) known.set(roleKey(k), [k]);
  for (const [a, v] of Object.entries(aliases)) {
    const ks = String(v).split(/\s*,\s*/);
    if (ks.every((k) => roles[k])) known.set(roleKey(a), ks.flatMap((k, i) => (i ? [AND, k] : [k])));
  }
  // the roles of a line, or nothing when one of them is not known ("Mix / Mastering", "작곡, 편곡", "Composition &
  // Arrangement & Audio Mix": each part on its own; "Storyboard Written by : …")
  const rolesIn = (label) => {
    label = label.replace(/\s+by$/i, '').trim();
    if (!label || label.length > 60) return null;
    const whole = known.get(roleKey(label));
    if (whole) return { roles: whole };
    const parts = label.split(/(\s*\/\s*|\s*[,·・&]\s*|\s+및\s+|\s+and\s+)/i);
    const out = parts.flatMap((t, i) => (i % 2 ? [/\//.test(t) ? OR : AND] : known.get(roleKey(t)) || [null]));
    return out.includes(null) ? null : { roles: out };
  };
  const forms = [/^(\s*)(.+?)(?:\s*[:：]+\s*|\s+-\s+)(.+)$/, /^(\s*)(.+?)\s+by\s+(.+)$/i, /^(\s*)([^\d.][^.]*?)\.\s+(.+)$/];
  // (and "Role Name" with nothing between, as some credits write it, after a heading in brackets such as "(Music)":
  // the longest role the line starts with)
  const spellings = [...known.keys()].sort((x, y) => y.length - x.length);
  const read = (line) => {
    for (const f of forms) {
      const m = line.match(f), r = m && rolesIn(m[2]);
      if (r) return { lead: m[1], ...r, names: m[3].trim() };
    }
    const m = line.match(/^(\s*(?:\([^)]*\)\s*)?)(.+)$/), rest = m && m[2].toLowerCase();
    const k = rest && spellings.find((sp) => rest.startsWith(sp + ' ') && !/^\s*(by\b|$)/.test(rest.slice(sp.length)));
    return k ? { lead: m[1], roles: known.get(k), names: m[2].slice(k.length).trim() } : null;
  };
  const lines = String(text).split('\n').map((line) => ({ line, said: read(line) }));
  const lyrics = lines.some((l) => l.said && l.said.roles.includes('작사'));
  const say = (t) => (t === AND ? ROLE_AND[lang] : t === OR ? ' / ' : lang === 'kr' ? t : roles[t][lang]);
  return lines.map(({ line, said }) => {
    if (!said) return line;
    const music = said.roles.length === 1 && said.roles[0] === '음악';
    const rs = music ? [...(lyrics ? [] : ['작사', AND]), '작곡', AND, '편곡'] : said.roles;
    return said.lead + rs.map(say).join('') + ROLE_SAYS[lang] + said.names;
  }).join('\n');
}

// An artist line of the other work (and of the history's entries, journey-page) in another language: the names stay as written; only the words around them
// (an original's singer, 'and N others', a contest's number, and the events and games of site-content.json artistWords)
// are said in that language.
export function artistIn(text, lang, words = {}) {
  if (lang === 'kr') return text;
  for (const k of Object.keys(words).sort((x, y) => y.length - x.length)) if (text.includes(k)) text = text.split(k).join(words[k][lang] || k);
  if (lang === 'en') return text.replace(/원곡\s*/g, 'original by ').replace(/\s*외 (\d+)인/g, ' and $1 others').replace(/제(\d+)회/g, 'No. $1');
  if (lang === 'zh') return text.replace(/원곡\s*/g, '原曲 ').replace(/\s*외 (\d+)인/g, ' 等$1人').replace(/제(\d+)회/g, '第$1届');
  return text.replace(/원곡\s*/g, '原曲 ').replace(/\s*외 (\d+)인/g, ' ほか$1名').replace(/제(\d+)회/g, '第$1回');
}

export function journeyWorks(worksData, lang, creditRoles, roleAliases) {
  const local = (item) => (lang === 'kr' ? item : merge(item, lang));
  // (a work's or a track's title by the works model's rule: official titles only, never a translation)
  const unit = (item, origin) => {
    const u = local(item), m = mediaOf(item);
    return { title: plain(titleIn(item, origin, lang)), artist: plain(u.artist || item.artist), type: plain(u.type || item.type), credits: u.credits && u.credits !== item.credits ? String(u.credits) : creditsIn(String(item.credits || ''), lang, creditRoles, roleAliases), image: m.image, thumb: m.thumb, thumb2x: m.thumb2x, audio: m.audio, yt: m.yt, ...(m.ytStart ? { ytStart: m.ytStart } : {}), date: String(item.date || '').replace(/\./g, '-'), roles: item.roles || [] };
  };
  return worksData.works.map((w) => {
    const u = unit(w, w.origin);
    // (a language version is its own video, and its own credits where it has them; versions that share one video are
    // shown once, by the first)
    const seen = new Set(), versions = (w.versions || []).map((v) => { const st = ytStart(v.youtube); return { language: v.language || '', yt: ytId(v.youtube), ...(st ? { ytStart: st } : {}), credits: v.credits ? creditsIn(String(v.credits), lang, creditRoles, roleAliases) : '' }; }).filter((v) => v.yt && !seen.has(v.yt) && seen.add(v.yt));
    const tracks = (w.tracks || []).map((t) => { const tu = unit(t, w.origin); return { title: tu.title, roles: tu.roles, image: tu.image, thumb: tu.thumb, thumb2x: tu.thumb2x, credits: tu.credits, yt: tu.yt, ...(tu.ytStart ? { ytStart: tu.ytStart } : {}) }; });
    const covers = (w.officialCovers || []).map((c) => ({ artist: ((lang === 'en' || lang === 'zh') && c.artistEn) || (lang === 'jp' && c.artistJp) || c.artist || '', yt: ytId(c.youtube) })).filter((c) => c.yt);
    const roles = [...new Set([...(w.roles || []), ...(w.tracks || []).flatMap((t) => t.roles || [])])];
    return { slug: w.slug, ...u, byline: w.byline, roles, kind: w.kind || 'single', format: w.format || '', versions, tracks, titleTrack: w.titleTrackIndex || 0, pinned: w.pinned || 0, covers };
    // the featured works (pinned 1, 2, 3) open the record in their order; the rest follow, newest first
  }).sort((a, b) => (a.pinned || 1e3) - (b.pinned || 1e3) || b.date.localeCompare(a.date));
}

export function journeyCopy(site, lang) {
  const j = merge(site.journey, lang);
  const projects = merge(site.projects, lang);
  const contact = merge(site.contact, lang);
  const form = merge(contact.form || {}, lang);
  const rows = ((projects.proof && projects.proof.rows) || []).map((row, i) => ({ label: plain((site.projects.proof.rows[i] || {}).label || row.label), title: plain(row.steps && row.steps[0] && row.steps[0].text), text: plain(row.result) }));
  const members = merge(site.membersMeta, lang);
  const intro = { hello: plain(members.subtitle), typesLabel: plain(members.typesLabel), types: [projects.audienceGameTitle, projects.audienceCreatorTitle, projects.audienceAnimationTitle].map(plain) };
  const cs = (projects.proof && projects.proof.case) || null;
  return { ...j, intro, caseStudy: cs, rail: j.rail || site.journey.rail, roles: j.roles || site.journey.roles, steps: rows, form, mail: { email: contact.email, formKey: contact.formKey, mailSubject: contact.mailSubject } };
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
  const card = (it, extra = {}) => {
    const yt = ytId(it.youtube), shown = String((yt && dates[yt]) || it.date || '');
    return { title: plain(titleIn(it, it.origin, lang)), artist: artistIn(it.artist || '', lang, site.artistWords), roles: roleText(it.roles), keys: keysOf(it.roles), yt, audio: yt ? '' : (it.audio || ''), date: shown, dateText: dateText(shown), cover: !!it.cover, ...extra };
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
  const runtimeWorks = journeyWorks(worksData, lang, site.creditRoles, site.creditRoleAliases).map(({ kind, pinned, ...w }) => w);
  return `window.TT_JOURNEY=${JSON.stringify({ copy, works: runtimeWorks, extras: journeyExtras(site, worksData, lang) }).replace(/</g, '\\u003c')};\n`;
}
