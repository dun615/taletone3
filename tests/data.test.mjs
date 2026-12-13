// The works data, by the rules in scripts/works-model.mjs: the page, the site check and `npm run audit` read
// works through that one file, so these tests guard all three. Each case below is a mistake that once happened.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkTitledItems, checkWorks, mediaOf, orphans, tileSpan, titleIn } from '../scripts/works-model.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { works } = JSON.parse(readFileSync(path.join(root, 'assets/data/works-data.json'), 'utf8'));
const exists = (p) => existsSync(path.join(root, p));
const always = () => true;
const track = (n, extra = {}) => ({ title: `T${n}`, image: `i${n}.webp`, thumb: `i${n}-w320.webp`, youtube: `https://youtu.be/track000${n}xx`, ...extra });
const album = (extra = {}) => ({ slug: 'an-album', kind: 'album', date: '2026.01.01', byline: 'company', image: 'c.webp', thumb: 'c-w320.webp', audio: '', titleTrackIndex: 0, origin: 'kr', title: 'An album', tracks: [track(1), track(2)], ...extra });
const pinned = [1, 2, 3].map((n) => ({ slug: `p${n}`, kind: 'single', date: '2026.01.01', byline: 'company', image: 'x.webp', thumb: 'x-w320.webp', audio: 'x.mp3', origin: 'kr', title: `P${n}`, pinned: n }));
const problems = (w) => checkWorks([...pinned, w], always).errors;

test('the live works keep every rule, and every file they name exists', () => {
  const { errors } = checkWorks(works, exists);
  assert.deepEqual(errors, [], `run \`npm run audit\` for details:\n- ${errors.join('\n- ')}`);
});

test('every work says who made it, and the page has only the two bylines (the founder N4ML before the company, N4ML (TALETONE MUSIC) after)', () => {
  const site = JSON.parse(readFileSync(path.join(root, 'assets/data/site-content.json'), 'utf8'));
  for (const w of works) assert.ok(['founder', 'company'].includes(w.byline), `${w.slug}: byline`);
  const byLang = { kr: site.journey.bylines, en: site.journey.translations.en.bylines, jp: site.journey.translations.jp.bylines };
  for (const [l, b] of Object.entries(byLang)) {
    assert.deepEqual(Object.keys(b).sort(), ['company', 'founder'], `${l}: bylines`);
    assert.equal(b.company, 'N4ML (TALETONE MUSIC)', `${l}: the company's byline`);
    assert.ok(b.founder.includes('N4ML') && !b.founder.includes('TALETONE'), `${l}: the founder's own work is never the company's`);
  }
  assert.ok(problems({ ...pinned[0], slug: 'no-byline', pinned: undefined, byline: undefined }).some((e) => e.includes('byline')));
});

test('a track with only an image still shows it (tracks once read only thumb and looked empty)', () => {
  assert.equal(mediaOf({ image: 'cover.webp' }).thumb, 'cover.webp');
  assert.equal(mediaOf({ youtube: 'https://youtu.be/yiprl7-dU04' }).thumb, 'https://i.ytimg.com/vi/yiprl7-dU04/mqdefault.jpg');
});

test('an album with a sound of its own is refused (SilverLine once played Cloudnine for the whole album)', () => {
  assert.deepEqual(problems(album()), []);
  assert.ok(problems(album({ audio: 'a3.mp3' })).some((e) => e.includes('has no audio of its own')));
});

test('every album track needs its own image, thumb and video', () => {
  assert.ok(problems(album({ tracks: [track(1), track(2, { youtube: '' })] })).some((e) => e.includes('needs its YouTube video')));
  assert.ok(problems(album({ tracks: [track(1), track(2, { audio: 'a2.mp3' })] })).some((e) => e.includes('unknown field "audio"')));
  assert.ok(problems(album({ tracks: [track(1), track(2, { thumb: undefined })] })).some((e) => e.includes('own thumb')));
  assert.ok(problems(album({ titleTrackIndex: 5 })).some((e) => e.includes('titleTrackIndex')));
});

test('the site plays videos: a work with a video keeps no audio, a work with no video at all keeps its own sound, and each language version is a video', () => {
  const single = { ...pinned[0], slug: 'a-single', pinned: 0 };
  assert.deepEqual(problems(single), [], 'no video at all: its own sound');
  assert.deepEqual(problems({ ...single, audio: undefined, youtube: 'https://youtu.be/yiprl7-dU04' }), []);
  assert.ok(problems({ ...single, youtube: 'https://youtu.be/yiprl7-dU04' }).some((e) => e.includes('its audio is not used')));
  assert.ok(problems({ ...single, audio: undefined }).some((e) => e.includes('needs a YouTube video')));
  const multi = { ...single, audio: undefined, kind: 'multilingual', youtube: 'https://youtu.be/yiprl7-dU04', versions: [{ language: 'KR', youtube: 'https://youtu.be/yiprl7-dU04' }, { language: 'JP', youtube: '' }] };
  assert.ok(problems(multi).some((e) => e.includes('versions[1] (JP): needs its YouTube video')));
});

test('a square in the gallery: a featured work three across, an album two, every other work one; only an album can ask to stay small', () => {
  assert.deepEqual([pinned[0], album(), album({ tile: 'small' }), { ...pinned[0], pinned: 0 }].map(tileSpan), [3, 2, 1, 1]);
  assert.deepEqual(problems(album({ tile: 'small' })), []);
  assert.ok(problems(album({ tile: 'large' })).some((e) => e.includes("tile can only be 'small'")));
  assert.ok(problems({ ...pinned[0], slug: 'a-single', pinned: 0, tile: 'small' }).some((e) => e.includes("tile can only be 'small'")));
});

test('an unknown field is refused, so a typo or a second way to say the same thing cannot hide (isTitle)', () => {
  assert.ok(problems(album({ tracks: [track(1, { isTitle: true }), track(2)] })).some((e) => e.includes('unknown field "isTitle"')));
  assert.ok(problems({ ...pinned[0], slug: 'typo', pinned: 0, iamge: 'x.webp' }).some((e) => e.includes('unknown field "iamge"')));
});

test('a file nothing refers to is listed', () => {
  assert.deepEqual(orphans([album()], ['i1.webp', 'forgotten.mp3']), ['forgotten.mp3']);
});

test('each language shows an official title, never a translated one', () => {
  const kr = { title: '마음악보', titles: { en: 'Heart Score' } };
  assert.equal(titleIn(kr, 'kr', 'kr'), '마음악보');
  assert.equal(titleIn(kr, 'kr', 'en'), 'Heart Score');
  assert.equal(titleIn(kr, 'kr', 'jp'), 'Heart Score', 'a Japanese page without a Japanese title shows the English one');
  assert.equal(titleIn({ title: '운명', titles: { jp: '運命' } }, 'kr', 'en'), '운명', 'an English page without an English title shows the title as it was made');
  assert.equal(titleIn({ title: '여름을 그리다' }, 'kr', 'jp'), '여름을 그리다');
  assert.equal(titleIn(kr, 'kr', 'zh'), 'Heart Score', 'a Chinese page without a Chinese title shows the English one');
  assert.equal(titleIn({ title: '가', titles: { en: 'A', zh: '甲' } }, 'kr', 'zh'), '甲', 'an official Chinese title where there is one');
  assert.equal(titleIn({ title: '여름을 그리다' }, 'kr', 'zh'), '여름을 그리다');
  const jp = { title: '逆光', titles: { en: 'Gyakkou' } };
  assert.equal(titleIn(jp, 'jp', 'jp'), '逆光');
  assert.equal(titleIn(jp, 'jp', 'kr'), '逆光', 'a Korean page without a Korean title shows the title as it was made');
  assert.ok(problems(album({ origin: undefined })).some((e) => e.includes('origin')));
  assert.ok(problems(album({ translations: { en: { title: 'X' } } })).some((e) => e.includes('a title is not translated')));
  assert.ok(problems(album({ titles: { en: 'An album' } })).some((e) => e.includes('same as its title')));
});

test('a work made elsewhere keeps the name a language commonly calls it by (逆光 is 逆光 (역광) on Korean pages)', () => {
  const it = { title: '逆光', origin: 'jp', titles: { kr: '逆光 (역광)', en: 'Gyakkou' } };
  assert.equal(titleIn(it, 'jp', 'kr'), '逆光 (역광)');
  assert.equal(titleIn(it, 'jp', 'en'), 'Gyakkou');
  assert.equal(titleIn(it, 'jp', 'jp'), '逆光');
  assert.equal(titleIn({ title: '変わらないもの', titles: { kr: '변하지 않는 것' } }, 'jp', 'en'), '変わらないもの', 'with no English name, the title where it was made');
  assert.deepEqual(checkTitledItems([it], 'mixWorks'), []);
  assert.ok(checkTitledItems([{ title: 'X', titleEn: 'Y' }], 'mixWorks').some((e) => e.includes('origin')));
  assert.ok(checkTitledItems([{ title: 'X', origin: 'kr', titleEn: 'Y' }], 'mixWorks').some((e) => e.includes('titleEn is retired')));
  assert.ok(checkTitledItems([{ title: 'X', origin: 'kr', titles: { kr: 'Y' } }], 'mixWorks').some((e) => e.includes('titles.kr')));
});

test('credits say each role in the page\'s language, whichever way a description wrote it, and keep the names as written', async () => {
  const { journeyWorks } = await import('../scripts/journey-data.mjs');
  const site = JSON.parse(readFileSync(path.join(root, 'assets/data/site-content.json'), 'utf8'));
  const credits = ['1. SilverLine', '작곡 : 홍길동', 'Vocal Played by Seine', 'Drums Designed by N4ML', 'Mix / Mastering : N4ML',
    'Compose & Arrange. N4ML', '(IP) Executive Producer 강지 (STELLIVE)', 'Produced by', '© N4ML.'].join('\n');
  const work = { slug: 'x', kind: 'single', title: 'X', origin: 'kr', byline: 'company', credits };
  const say = (lang) => journeyWorks({ works: [work] }, lang, site.creditRoles, site.creditRoleAliases)[0].credits.split('\n');
  assert.deepEqual(say('kr'), ['1. SilverLine', '작곡 : 홍길동', '노래 : Seine', '드럼 프로그래밍 : N4ML', '믹싱 / 마스터링 : N4ML',
    '작편곡 : N4ML', '(IP) 총괄 프로듀서 : 강지 (STELLIVE)', 'Produced by', '© N4ML.']);
  assert.deepEqual(say('en').slice(1, 5), ['Composition: 홍길동', 'Vocals: Seine', 'Drum programming: N4ML', 'Mixing / Mastering: N4ML']);
  assert.deepEqual(say('jp').slice(1, 3), ['作曲：홍길동', '歌：Seine']);
  // ("Music Written by" is composition and arrangement, and the lyrics too when no line credits them)
  const music = (c) => journeyWorks({ works: [{ ...work, credits: c }] }, 'kr', site.creditRoles, site.creditRoleAliases)[0].credits.split('\n')[0];
  assert.equal(music('Music Written by N4ML\nLyrics Written by RuafKa'), '작곡, 편곡 : N4ML');
  assert.equal(music('Music Written by N4ML\nVocal by Seine'), '작사, 작곡, 편곡 : N4ML');
  assert.equal(music('음악 : N4ML\n작사 : 티그리스 카닌'), '작곡, 편곡 : N4ML');
  assert.equal(music('음악 : N4ML'), '작사, 작곡, 편곡 : N4ML');
  for (const [k, v] of Object.entries(site.creditRoleAliases)) for (const r of v.split(/\s*,\s*/)) assert.ok(site.creditRoles[r], `${k} names a role creditRoles has (${r})`);
});
