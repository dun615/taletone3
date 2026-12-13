import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { chineseCharacters, hangulCharacters, japaneseCharacters } from '../scripts/font-coverage.mjs';

// The fonts are subsets (scripts/subset-fonts.py): every Hangul syllable, Japanese and Chinese character the site can
// show must be in them, or that character falls back to another face. When this fails, run the subset script again.
test('the font subsets hold every Korean, Japanese and Chinese character the site uses', async () => {
  const covered = JSON.parse(await readFile('scripts/font-subsets.json', 'utf8'));
  // (a character the face itself does not have, such as 뱨 in a credited name, is recorded as such and falls back)
  const missing = (chars, family) => [...chars].filter((ch) => !covered[family].includes(ch) && !covered[`${family} (not in the face)`].includes(ch)).join('');
  const ko = missing(await hangulCharacters('.'), 'nanum-square-round');
  const ja = missing(await japaneseCharacters('.'), 'mplus-rounded');
  const zh = missing(await chineseCharacters('.'), 'chiron-goround');
  assert.equal(ko, '', `NanumSquareRound lacks ${ko}: run python3 scripts/subset-fonts.py <the source fonts>`);
  assert.equal(ja, '', `M PLUS Rounded 1c lacks ${ja}: run python3 scripts/subset-fonts.py <the source fonts>`);
  assert.equal(zh, '', `Chiron GoRound TC lacks ${zh}: run python3 scripts/subset-fonts.py <the source fonts>`);
});

// Weights matched by stroke (00-base.css): the styles only ever ask for 100, 400 or 700, and 800 (Korean extra bold) for
// the one largest heading of a screen.
test('the styles use only the matched weights', async () => {
  const parts = (await readdir('src/journey/css')).filter((f) => f.endsWith('.css')).sort();
  const css = (await Promise.all(parts.map((f) => readFile(`src/journey/css/${f}`, 'utf8')))).join('\n');
  const rules = css.replace(/@font-face\{[^}]*\}/g, '');
  const weights = new Set([...rules.matchAll(/font-weight:(\w+)/g), ...rules.matchAll(/font:(\d+) /g)].map((m) => m[1]));
  assert.deepEqual([...weights].filter((w) => !['100', '400', '700', '800', 'inherit', 'normal'].includes(w)), []);
});

// TALETONE Latin draws every Latin letter and digit in any language's line (00-base.css): each language's text and
// display faces name it first, so the Japanese pages' English words are not left to M PLUS Rounded 1c.
test('every language reads its Latin letters in TALETONE Latin', async () => {
  const css = await readFile('src/journey/css/00-base.css', 'utf8');
  const stacks = [...css.matchAll(/--tt-(sans|display):([^;]+);/g)];
  assert.ok(stacks.length >= 8, 'the text and display faces of the four languages');
  for (const [, token, stack] of stacks) assert.match(stack, /^"TALETONE Latin( Ko)?",/, `--tt-${token}: ${stack} does not start with TALETONE Latin`);
});
