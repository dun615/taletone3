// The characters the site can show, by script: what the font subsets (scripts/subset-fonts.py, its record in
// scripts/font-subsets.json) must hold. tests/fonts.test.mjs checks them.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

// Everything that can put text on a page.
const SOURCES = [
  'assets/data/site-content.json', 'assets/data/seo-content.json', 'assets/data/works-data.json',
  'scripts/build.mjs', 'scripts/journey-data.mjs', 'scripts/journey-page.mjs',
];
const scriptParts = async (root) => (await readdir(path.join(root, 'src/journey/js'))).filter((f) => f.endsWith('.js')).map((f) => `src/journey/js/${f}`);

// Kana, kanji, CJK punctuation and full-width forms.
const japanese = (cp) => (cp >= 0x3000 && cp <= 0x30ff) || (cp >= 0x3400 && cp <= 0x9fff) || (cp >= 0xf900 && cp <= 0xfaff) || (cp >= 0xff00 && cp <= 0xffef);

// A source's text; withoutChinese leaves out the data's Chinese copy (every "zh" entry), which only the Chinese pages show.
const textOf = async (root, file, withoutChinese) => {
  const text = await readFile(path.join(root, file), 'utf8');
  return withoutChinese && file.endsWith('.json') ? JSON.stringify(JSON.parse(text), (k, v) => (k === 'zh' ? undefined : v)) : text;
};
const cjkOf = async (root, sources, withoutChinese) => {
  const chars = new Set();
  for (const file of sources || [...SOURCES, ...await scriptParts(root)]) {
    for (const ch of await textOf(root, file, withoutChinese)) {
      if (japanese(ch.codePointAt(0))) chars.add(ch);
    }
  }
  return [...chars].sort((a, b) => a.codePointAt(0) - b.codePointAt(0)).join('');
};

// What the Japanese pages can show (M PLUS Rounded 1c), and what the Chinese pages can show (Chiron GoRound TC): the
// Chinese pages show every CJK character the site uses, its Japanese titles and names among them.
export const japaneseCharacters = (root, sources) => cjkOf(root, sources, true);
export const chineseCharacters = (root, sources) => cjkOf(root, sources, false);

// Hangul syllables (U+AC00 to U+D7A3).
const hangul = (cp) => cp >= 0xac00 && cp <= 0xd7a3;

export async function hangulCharacters(root, sources) {
  const chars = new Set();
  for (const file of sources || [...SOURCES, ...await scriptParts(root)]) {
    for (const ch of await readFile(path.join(root, file), 'utf8')) {
      if (hangul(ch.codePointAt(0))) chars.add(ch);
    }
  }
  return [...chars].sort((a, b) => a.codePointAt(0) - b.codePointAt(0)).join('');
}
