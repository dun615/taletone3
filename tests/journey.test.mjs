import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('every page says whose site it is: the name in the top bar, once', async () => {
  const site = JSON.parse(await readFile('assets/data/site-content.json', 'utf8'));
  assert.equal(site.home.tagline, '우리의 이야기가 음악이 되는 곳');
  for (const prefix of ['', 'en/', 'ja/', 'zh/']) {
    const html = await readFile(prefix + 'index.html', 'utf8');
    assert.ok(/<img class="jy-wm" src="\/assets\/logo\/lockup-line-ink\.svg"/.test(html), `${prefix}: the top bar names TALETONE MUSIC (its one-line lockup)`);
    assert.equal(html.split('lockup-line-ink.svg').length - 1, 2, `${prefix}: the lockup is in the top bar and the footer, not again on the first screen`);
    assert.ok(html.includes('content="index, follow"'));
  }
});

// The journey (one line through the five chapters, the record of every story) is the site.
test('the site is the journey: indexed, every chapter and every work in the document', async () => {
  const works = JSON.parse(await readFile('assets/data/works-data.json', 'utf8')).works;
  for (const prefix of ['', 'en/', 'ja/', 'zh/']) for (const route of ['', 'about/', 'approach/', 'discography/', 'contact/']) {
    const html = await readFile(`${prefix}${route}index.html`, 'utf8');
    assert.ok(html.includes('content="index, follow"') && !html.includes('noindex'), `${prefix}${route}: the site must be indexed`);
    assert.ok(html.includes(`<link rel="canonical" href="https://taletone.net/${prefix}${route}">`), `${prefix}${route}: canonical`);
    for (const ch of ['pro', 'tale', 'tone', 'case', 'record', 'epi']) assert.ok(html.includes(`data-ch="${ch}"`), `${prefix}${route}: chapter ${ch} missing`);
    assert.equal((html.match(/class="jy-wk(?: pin| alb(?: big)?)?"/g) || []).length, works.length, `${prefix}${route}: the record must list every work`);
    // the featured works (pinned 1, 2, 3) open the record, in their order, marked as featured
    const first = [...html.matchAll(/<li class="jy-wk( pin)?(?: alb(?: big)?)?"[^>]*data-slug="([^"]+)"/g)].slice(0, 4).map((m) => [m[2], !!m[1]]);
    const pinned = works.filter((w) => w.pinned).sort((a, b) => a.pinned - b.pinned).map((w) => w.slug);
    assert.deepEqual(first.slice(0, pinned.length), pinned.map((s) => [s, true]), `${prefix}${route}: the featured works must come first, in order`);
    assert.equal(first[pinned.length] && first[pinned.length][1], false, `${prefix}${route}: only the featured works are marked`);
    // the intro comes first, then the philosophy, then a real project; the chapter menu is always there
    assert.ok(html.indexOf('id="jy-creed"') < html.indexOf('id="jy-case-req"') && html.includes('data-open="love-dopamine"'), 'the Love Dopamine case follows the philosophy');
    assert.ok(html.indexOf('id="jy-hello"') < html.indexOf('id="jy-creed"') && html.indexOf('id="jy-creed"') < html.indexOf('id="discography"'));
    const menu = (html.match(/<nav class="jy-menu"[\s\S]*?<\/nav>/) || [''])[0], foot = (html.match(/<footer[\s\S]*?<\/footer>/) || [''])[0];
    const chapterLinks = (part) => (part.match(/<a href="[^"]*" data-go="(?:pro|tale|tone|record|epi)">/g) || []).length;
    assert.equal(chapterLinks(menu), 5, 'the menu lists the five chapters');
    assert.equal(chapterLinks(foot), 0, 'the footer does not list the chapters again: the menu is where they are');
    assert.ok(/name="project" required="required"/.test(html) && /name="reply" type="email" required="required"/.test(html), 'project and email are required');
    assert.ok(!/수면|바닷속|마법의 서|심해/.test(html), `${prefix}${route}: sea or book words in the journey`);
  }
  const js = await readFile('assets/journey/journey.js', 'utf8');
  assert.ok(js.includes('api.web3forms.com/submit'), 'the inquiry is really sent');
  assert.ok(js.includes("matchMedia('(prefers-reduced-motion: reduce)')"));
});

test('each chapter has its own h1, its own structured data, and the sitemap dates them', async () => {
  const sm = await readFile('sitemap.xml', 'utf8');
  assert.equal((sm.match(/<url>/g) || []).length, 20, 'five chapters in four languages');
  assert.equal((sm.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g) || []).length, 20, 'every address in the sitemap has its date');
  for (const prefix of ['', 'en/', 'ja/', 'zh/']) {
    const h1s = [];
    for (const route of ['', 'about/', 'approach/', 'discography/', 'contact/']) {
      const html = await readFile(`${prefix}${route}index.html`, 'utf8');
      const h1 = [...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/gs)].map((m) => m[1].replace(/<[^>]+>/g, ' ').trim());
      assert.equal(h1.length, 1, `${prefix}${route}: one h1`); h1s.push(h1[0]);
      const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
      if (route === 'discography/') {
        const list = ld.find((x) => x['@type'] === 'ItemList');
        assert.ok(list && list.itemListElement.length > 30, `${prefix}${route}: the works in the structured data`);
        assert.ok(list.itemListElement.every((e) => e.item.name && e.item.url.includes('?work=')), 'each work named, at its own link');
      }
      if (route === 'about/') assert.ok(ld.some((x) => x['@type'] === 'Person'), `${prefix}${route}: the person in the structured data`);
    }
    assert.equal(new Set(h1s).size, 5, `${prefix}: the five chapters' h1 differ`);
  }
});

// The brand book's writing (the design system): no characters a keyboard does not type in the Korean pages' words
test('the Korean pages write without 「」, curly quotes, the em dash, ✦ or ↗', async () => {
  for (const route of ['', 'about/', 'approach/', 'discography/', 'contact/']) {
    const html = await readFile(`${route}index.html`, 'utf8');
    const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
    const found = [...new Set(text.match(/[「」“”—✦↗]/g) || [])];
    assert.deepEqual(found, [], `${route || '/'}: ${found.join(' ')}`);
  }
});
