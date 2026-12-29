# How the site is built

taletone.net is one page read from top to bottom, with one pencil line running down it: it comes down out of the
night at the start, passes through the daybreak onto paper, goes through the five chapters (start, about, approach
with a real case, the record of every work, the inquiry), meets each work as its story comes to it, and ends, its
end curled, at the inquiry. It is a static site: `scripts/build.mjs` turns data and sources into
plain files, and GitHub Pages serves them. There is no framework, no bundler and no runtime dependency.

Read this first, then the file you need. Every source file starts with a comment saying what it is for.

## The flow

```
assets/data/works-data.json ──► scripts/works-model.mjs ──┐   what a work is, where its media are, its rules
assets/data/site-content.json ───────────────────────────┼─► scripts/journey-data.mjs ─► window.TT_JOURNEY
                                                          │      (each language: works, copy, other work)      assets/journey/data-{kr,en,jp,zh}.js
                                                          └─► scripts/journey-page.mjs ─► the HTML of each page
assets/data/seo-content.json ─► scripts/build.mjs ─► titles, canonical, hreflang, social cards, sitemap.xml, redirects
assets/data/links.json ─► scripts/link-page.mjs ─► link/index.html    the business card's QR page (/link)
src/journey/js/*.js  ─► (joined in file-name order) ─► assets/journey/journey.js    the line, drawn as the page is read
src/journey/css/*.css ─► (joined in file-name order) ─► assets/journey/journey.css
```

In the browser a page is its HTML (every chapter, every work, readable without script), its data script and
`journey.js`. Every route is the same whole page; it opens at its own chapter (`/about/` at the about) and its one
`h1` is that chapter's name (the start's is the tagline). A tiny script in the head sets `jy-js` before the first
paint; the styles keep anything that is written in where the line reaches it behind `.jy-js`, so without script the page is
simply all there. `journey.js` then draws the line in SVG for the page as laid out, and shows it as it is reached.
A phone is anything up to 760px across (`narrowNow()` in `00-base`, `50-phone.css`).

Generated files (the route pages, `assets/journey/`, `sitemap.xml`, the redirect pages, `link/`) are not in Git. The deploy
builds them; locally, `npm run build`.

## Where things are

| Path | What it is |
|---|---|
| `assets/data/works-data.json` | Every work and album track: its official title, where it was made (`origin`), who made it (`byline`: the founder N4ML's own work before the company, or N4ML (TALETONE MUSIC); its words are `journey.bylines` in site-content.json) and its titles in the other languages (`titles`: official, or the name commonly used), credits, cover, small cover, video (only a work with no video at all has its own `audio`). |
| `assets/data/site-content.json` | The words. `journey` holds the story's own copy with `translations.en` / `.jp` / `.zh`. The story also reads `members` (the profile), `projects` (the case and the steps), `contact` (the form), `membersMeta`, `footerMeta`, `partners`, `home`, `worksMeta`, `mixWorks` and `bgmWorks` (Sound Engineering, ETC), `videoDates`, `artistWords` (events and games named in the other work's artist lines, translated; `artistIn`), `creditRoles` (each credit role by its Korean name, translated) and `creditRoleAliases` (every other spelling the credits use, such as "Drums Designed by", to its Korean name). `creditsIn` in `journey-data.mjs` says each credit line "role : names" in the page's language, the names as written; the music alone ("음악", "Music Written") is said 작곡, 편곡, and 작사 too when no line credits the lyrics. |
| `assets/data/seo-content.json` | The five chapter routes, their titles and descriptions, the site name. |
| `assets/data/links.json` | The business card's link page: the name, the role and its buttons (`label`, `url`, `icon`, `primary` for the one in paper colour), in order. Add a button here. |
| `scripts/works-model.mjs` | The model of a work: allowed fields, `mediaOf()` (where a cover, small cover, sound and video come from), `titleIn()` (which official title each language shows), `checkWorks()` (the rules), `orphans()`. Everything that reads works goes through it. |
| `scripts/journey-data.mjs` | Data → what the page shows, per language. |
| `scripts/journey-page.mjs` | That data → the HTML document. |
| `scripts/link-page.mjs` | `links.json` → `/link/` (its own dark page, apart from the journey; `noindex`, not in the sitemap). |
| `scripts/build.mjs` | Runs all of the above and writes every generated file; `--check` fails if one is stale. |
| `scripts/audit-works.mjs` | `npm run audit`: each album track by track, problems, unused files. |
| `scripts/stage-site.mjs` | The deploy's stage: copies only the public entry points (its `PUBLIC` list) into the folder Pages serves. |
| `scripts/font-coverage.mjs` | The Hangul, Japanese and Chinese characters the pages can show: what the font subsets must hold (`tests/fonts.test.mjs`). |
| `scripts/optimize-assets.mjs`, `subset-fonts.py` | Run by hand: WebP images (needs `npm install`), the faces' subsets (and their record, `scripts/font-subsets.json`). |
| `src/journey/js/` | The page's script, in parts (below). |
| `src/journey/css/` | The page's styles, in parts (below). |
| `assets/works/` | Covers (`*-1024.webp`, small `*-w320.webp`) and sounds (`*.mp3`). |
| `assets/logo/` | The designer's mark (`logo-ink`, inlined at build time) and the lockup `lockup-line-*` (TALETONE MUSIC in one line, the only one: in the top bar, `-paper` while the bar is over the night and `-ink` on paper, and once at the foot of the page). The name is never set in type. In the profile the mark is ink on a circle of the CD light, the profile picture's form. |
| `assets/fonts/`, `assets/icons/`, `assets/social/` | Fonts (TALETONE Latin, Manjari, NanumSquareRound, M PLUS Rounded 1c, Chiron GoRound TC: subsets, `LICENSES.txt`), app icons, link previews. |
| `.github/scripts/validate-site.mjs` | Static checks of the built site (every page's tags, links, files, redirects, the works' rules; every `journey` word translated, and none that nothing shows any more). |
| `.github/scripts/validate-runtime-performance.mjs` | Headless Chrome: every route × language × five screens (desktop, tablet, phone, a wide short screen, a squarer desktop) opens at its chapter with the line drawn; the whole page scrolled to the foot; a work's story and its video; the work with no video; the inquiry; the reader's place kept when a phone is turned or a window narrowed; load budgets. |
| `.github/workflows/` | `site-validation.yml` on feature-branch pushes and PRs to `main`; `deploy.yml` on `main`: build, check, publish. |
| `tests/` | `npm test`: the works rules (each case a mistake that once happened), the pages, the redirects, the deploy stage. |

## The script, part by part (`src/journey/js/`)

All parts share one scope: a name declared in one is visible in the later ones, and two parts may not declare
the same name (the build's syntax check fails). Numbers leave room to insert a part.

Each part says what it does in its first lines, and the details are in its comments; this is the map.

| Part | What it does |
|---|---|
| `00-base` | The page's data, the five chapters (`CHAPTERS`, `ROUTE_OF`), the frame's scale (`Z`, `frameScale`) and the helpers in page units (`rectOf`, `atY`, `screenH`, `topOf`). |
| `10-sound` | One sound at a time; a YouTube video turned into its player in place (`embed`, `unEmbed`). |
| `14-dialogs` | Focus stays inside a dialog, Esc or Back closes it (`layerOpen`, `layerShut`), the page under it is inert and holds still (`holdPage`); the address says what is open (`setUrl`). |
| `20-detail` | A work opened (`openStory`): its stage, facts, credits, language versions, tracks and covers; any `a[data-open]` opens it and stays a real link to `/discography/?work=slug`. |
| `22-stage` | The detail's 16:9 stage: a still and a play button that becomes the player; a work with no video plays its own sound. |
| `24-profile` | The profile: a sheet from the side (`/about/?profile`), a section at the end of the page without script. |
| `26-chapter-menu` | The bar: the chapters (a row, or a list from the chapter chip, with the inquiry's round button beside it: `fitMail` in `40-chapters`) and the language switch (on a phone at the foot of that list), which hands the next page its place (`tt_at`). |
| `30-inquiry` | The form (Web3Forms): errors under their fields, the result in one sentence, then the line goes on to it (`tieLine`). |
| `32-shelf-and-go` | Sound Engineering and ETC as cards on a shelf over the page; `go()`, moving to a chapter from any link. |
| `40-chapters` | Which chapter is read (the bar and the address follow it), `goTo`, the reader's place kept when the screen changes size, the works a dozen at a time; the lists `onLayout` and `onFrame`. |
| `42-film` | The night and its daybreak (`#jy-ground`), the lens edge, the dark edge and the grain; only how far the night has turned follows the reader. |
| `44-covers` | Each cover's colour (`onColour`) for its work's line and the case's shadow. |
| `45-cover-files` | Which cover file a square shows (320px, 640px, or the full one once the frame's scale draws it larger). |
| `46-album` | An album's tracks run on into the gallery from the arrow on its square, N4ML's line once round them; one album open at a time. |
| `47-featured` | The featured three on a phone: one row swiped across, its dots following the card in view. |
| `50-pencil` | The hand: every line drawn in pencil from geometry alone; `strand()` for a line that meets N4ML's and goes on. |
| `52-line` | Where N4ML's line runs (`buildLine`), from the start to its curled end at the inquiry. |
| `54-line-draw` | The line shown as it is reached (`drawLine`), its end handed on (`onTip`). |
| `56-line-tie` | The line at the inquiry once a story is sent (`tieLine`, `untieLine`). |
| `58-written` | Each chapter written in where the line's end reaches it; the list of pieces is also in `40-line-and-film.css`. |
| `90-start` | Where the visitor came in: the address's chapter, `?work=`, `?profile`, or the other language's place. |

## The styles, part by part (`src/journey/css/`)

Joined in order, so a later part wins where two overlap: `00-base` (the faces, the design system's tokens, the
shared pieces, the bar), `10-chapters` (the page's grid, each chapter's opening, the start and the daybreak),
`20-chapter-pieces` (what each chapter holds: about, the steps, the case, the record's gallery, the inquiry's form, the footer),
`30-panels` (the profile, a work's story, the shelf), `40-line-and-film` (the line's layers, the night,
the film, the specks, what the line has not reached yet, reduced motion), `50-phone` (up to 760px across).

Three widths: a phone (up to 760px, `50-phone`: one column, the line at 24px), a tablet (761 to 1099px, the end of
`10-chapters`: the lane narrows to 72px so the words keep their width) and a wide screen. Up to 1023px the bar folds
its five chapters into one button that opens them as a list (`00-base`), so it stays on one line.

The frame, on any screen 1100px or more across (`00-base`):
- The page is composed for 16:9. On a wider screen (21:9, 32:9) the composition keeps the 16:9 frame the screen's
  height gives, centred; only the background (the night, the paper, the light, the line's wandering) reaches the
  sides. Sizes that follow the width use `--jy-fw` (a hundredth of the frame's width, `1vw` elsewhere), never `vw`;
  `--jy-side` is the room on each side, which the lane, the bar and the shelf add; a new height lays the page out
  again (`40-chapters`).
- The whole page is drawn as on a 16:9 screen 1150px high and scaled to the largest 16:9 frame the screen holds (by
  its height on a wider screen, by its width on a squarer one such as 16:10 or 5:4): a zoom, `--jy-z`, set before the
  first paint by the page's head (`TT_FRAME`) and kept by `frameScale`. Every desktop shows as much as a 16:9 one.
- Where the zoom draws the page smaller, the reading steps are never smaller on the screen itself than their own size,
  as on a phone (label 12px, caption 13, a control's words 14, body 16, title 20: the type tokens in `00-base.css`,
  through `--jy-px`), and the browser's own zoom still enlarges them. The form puts two fields side by side only
  where each one's example is whole (a container query in its own letters).
- Browsers do not agree on lengths under a zoom (in Chrome `vh`, `vw` and a container query's px are zoomed too, in
  Safari they are not), so there CSS uses `--jy-vh` (`--jy-svh`, `--jy-dvh`) and `--jy-vw` for the screen, never `vh` or
  `vw`, and a container query in px is kept to screens up to 1099px. The scripts measure in the page's units:
  `rectOf(el)`, `atY()` and `screenH()` instead of a box, `scrollY` and `innerHeight`; a scroll asked for is multiplied
  by `Z`.

A chapter's subtitle sits at the foot of its opening in the page's flow, left-aligned with the chapter's name, so in
any language it never runs into the name. Sizes keep to the design system's steps: buttons are 48px pills, N4ML's
tagline in the about chapter is the whisper step (Light, ink-muted), and the footer is a band on canvas-hair with the
lockup, the tagline and the mail address (the chapters are listed only in the bar), and at its foot the business's
registration (`footerMeta.business`, labelled in the page's language by `businessLabels`).

How the page moves: it is one hand-drawn animation, and each movement belongs to one of its departments and keeps
that department's rule. A new movement first says which department it belongs to; one that fits none is not added.
- Drawing: N4ML's line and what it writes. The only thing that moves while the page is read, and only where the line
  goes, once: it comes down at the start (1.6s), its end goes with the reader, the others' lines are drawn as it
  reaches them, a chapter's ring is drawn round (0.6s) and its name written out from it (0.9s), what a chapter holds
  is written in (words rise 10px and come up, 0.6 to 0.9s; a cover comes up from over-bright in 0.6s), the album's ring
  (650ms, its tracks 40ms apart), the tie at the inquiry (900ms). Once drawn, it stays (`54-line-draw`, `58-written`).
- Camera: the lens edge, the dark edge, the grain (`42-film`). They never move; only how much of each shows follows
  the night turning to paper.
- Art and light: the night, the daybreak, the specks and the record's grooves in the night, the light at a chapter's
  edge. They hold still and the page is scrolled through them; a light comes up once, in 0.6s, where the line first
  reaches it.
- Colour: a cover's colour in its work's line and in the glow under the case's cover (`44-covers`), the CD light the
  one accent. Set once, never animated.
- The controls stand outside the animation: a press, a hover, the bar's list, the profile's sheet, a work's story, the
  shelf. They answer the hand that moved them, a press or a hover in 300ms or less, a sheet or a dialog in 450ms.
With reduced motion the line and everything it writes are simply there (the tie at the inquiry fades in); the
controls keep their short answers (the bar's list only fades).

The design system (TALETONE's, its source `design-system/` in the private `taletone-hq` repository) in short, as this page uses it: Paper is the
ground and ink the words; the page opens in Ink's night and comes onto paper at the daybreak; the CD light
(`--tt-holo` and its colours) is the one accent, in the line's light, the light at a chapter's edge and the lens's
edge; a work's colours stay in its cover, its light and its run of the line; pill controls; TALETONE Latin for Latin
letters and digits with the three rounded faces, in weights matched by stroke (Korean extra bold only for a chapter's
name, the largest heading on its screen); one lockup (one line). Where the page departs from the system's pieces, it
is the approved draft's look: the case's cover casts a soft glow in its own colour, and the covers and the form
have rounded corners. The form has no shadow (the system uses none): a canvas-hair surface with a canvas-shade
hairline. The record is a gallery of squares after Teenage Engineering's site: each cover fills its square, the
featured three large (two by two), the rest small, newest first, 3 to 4px apart, no shadow; four across within the
page's column, five rows at first (three across on a phone), so a wide screen shows the same sizes, not larger
squares. Every square is album art only; a work's name comes over its cover on hover or focus.
Writing follows its brand book: a work's name in single quotes in Korean, no characters a keyboard does not type
(「」, curly quotes, the em dash, ✦, ↗), the people who work with TALETONE called partners.

Three visitors the page is kept fit for: one looking for someone to commission (the inquiry is one press away in the bar,
and in the profile), one passing the site on (each chapter has its own address, which follows the chapter read; a work's page and the
profile have their own address, `/discography/?work=slug` and `/about/?profile`, set while they are open; the profile
has a button that copies it), and one presenting on a shared screen (keys 1 to 5 go to the chapters).

## Common changes

| To | Edit | Then |
|---|---|---|
| Add or fix a work or a track | `works-data.json` (the fields in `works-model.mjs`); a new cover's small ones by `node scripts/optimize-assets.mjs variant --width=320 <image>` (and `--width=640`) | `npm run audit`, `npm run check` |
| Change words | `site-content.json` (`journey`, and its `translations`) | `npm run check` |
| Change a title or description for search | `seo-content.json` | `npm run check` |
| Change how the line or a chapter moves or looks | the part in `src/journey/js/` named for it | `npm run check` and the runtime check |
| Change a style | the part in `src/journey/css/` named for it | `npm run check` |
| Add a field to works | `WORK_KEYS` / `TRACK_KEYS` and `mediaOf` in `works-model.mjs` first | `npm test` |

## Checks

- `npm run check`: build, static site check, tests. No dependencies.
- `npm run audit`: what every work resolves to. Run it before deciding a file is missing.
- `CHROME_PATH=… node .github/scripts/validate-runtime-performance.mjs`: the browser check CI runs.
- Deploy: push or merge to `main`; `/version.txt` shows the live commit.
