// Copy the files the public site serves into a folder for GitHub Pages (Actions deployment).
//
//   node scripts/stage-site.mjs _site [commit-sha]
//
// Everything in the repository is published except sources, tooling and notes listed below. Run
// `node scripts/build.mjs` first so the generated pages, bundles and sitemap exist.
import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(root, process.argv[2] || '_site');
const sha = process.argv[3] || '';

// Publish only known public entry points; new tooling can never leak by default.
const PUBLIC = new Set([
  'assets', 'CNAME', '404.html', 'favicon.ico', 'site.webmanifest',
  'robots.txt', 'sitemap.xml', 'index.html', 'en', 'ja', 'zh', 'members', 'about', 'discography', 'story-types',
  'works', 'approach', 'contact', 'projects', 'link',
]);
const skip = (name) => !PUBLIC.has(name) || name === path.basename(out);

// Source-only paths under assets/ that are never requested by the live site (compiled into assets/journey/ or inlined at build time).
const SKIP_ASSETS = new Set(['assets/data', 'assets/logo/logo-ink.svg']);
const keepAsset = (src) => !SKIP_ASSETS.has(path.relative(root, src).replace(/\\/g, '/'));

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
let count = 0;
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (skip(entry.name)) continue;
  await cp(path.join(root, entry.name), path.join(out, entry.name), { recursive: true, filter: entry.name === 'assets' ? keepAsset : undefined });
  count++;
}
// which commit is live, readable at /version.txt
if (sha) await writeFile(path.join(out, 'version.txt'), `${sha}\n`);
console.log(`staged ${count} top-level entries into ${path.relative(root, out) || out}`);
