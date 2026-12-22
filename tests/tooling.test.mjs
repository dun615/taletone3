// Guards for the build tooling.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the deploy stage publishes the site but no sources or notes', async () => {
  const out = await mkdtemp(path.join(os.tmpdir(), 'tt-stage-'));
  try {
    execFileSync(process.execPath, [path.join(root, 'scripts/stage-site.mjs'), out, 'test'], { cwd: root });
    const entries = await readdir(out);
    for (const needed of ['assets', 'CNAME', '404.html', 'version.txt']) assert.ok(entries.includes(needed), `${needed} missing from the stage`);
    for (const hidden of ['src', 'scripts', 'tests', 'node_modules', '.github', 'package.json']) assert.ok(!entries.includes(hidden), `${hidden} would be published`);
    assert.ok(!entries.some((name) => name.endsWith('.md')), 'markdown notes would be published');
  } finally {
    await rm(out, { recursive: true, force: true });
  }
});

// The page's script and styles are parts joined in one scope by the build (ARCHITECTURE.md): each part says what it
// is for in its first line, and the joined script parses (two parts declaring the same name would not).
test('the script and style parts each say what they are, and the joined script parses', async () => {
  for (const dir of ['src/journey/js', 'src/journey/css']) {
    for (const f of (await readdir(path.join(root, dir))).sort()) {
      const first = (await readFile(path.join(root, dir, f), 'utf8')).split('\n')[0];
      assert.match(first, /^(\/\/|\/\*)/, `${dir}/${f} must begin with a comment saying what it does`);
    }
  }
  execFileSync(process.execPath, ['--check', path.join(root, 'assets/journey/journey.js')]);
});


// The business card's QR page: built from its one list, staged, and kept out of search.
test('the styles of the scaled frame use no length browsers scale differently (Safari once pushed the first screen off itself)', async () => {
  for (const f of (await readdir('src/journey/css')).filter((f) => f !== '50-phone.css')) {
    const css = (await readFile('src/journey/css/' + f, 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
    const raw = css.replace(':root{--jy-vw:1vw;--jy-vh:1vh;--jy-svh:1svh;--jy-dvh:1dvh}', '').match(/[\d.]+[sdl]?v(?:h|w|min|max)\b/g);
    assert.equal(raw, null, `${f}: ${raw} (use --jy-vh, --jy-vw)`);
    for (const m of css.matchAll(/(.{0,27})@container \([^)]*px\)/g)) assert.ok(m[1].endsWith('@media (max-width:1099px){'), `${f}: ${m[0]} is not kept to the screens drawn at their own size`);
  }
});
test('the link page is built from links.json, staged, and not indexed', async () => {
  const data = JSON.parse(await readFile(path.join(root, 'assets/data/links.json'), 'utf8'));
  const html = await readFile(path.join(root, 'link/index.html'), 'utf8');
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.match(html, /<meta name="viewport"/);
  assert.ok(html.includes(`<title>${data.name}</title>`), 'title is the name');
  const hrefs = [...html.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, data.links.map((l) => l.url), 'one button per link, in order');
  const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
  assert.ok(!sitemap.includes('/link'), 'the link page is not in the sitemap');
  const out = await mkdtemp(path.join(os.tmpdir(), 'tt-stage-'));
  try {
    execFileSync(process.execPath, [path.join(root, 'scripts/stage-site.mjs'), out, 'test'], { cwd: root });
    assert.ok((await readdir(path.join(out, 'link'))).includes('index.html'), 'the link page is staged');
  } finally {
    await rm(out, { recursive: true, force: true });
  }
});
