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
| `assets/data/site-content.json` | The words. `journey` holds the story's own copy with `translations.en` / `.jp` / `.zh`; the story also reads `members` (the profile), `projects` (the case and the steps), `contact` (the form), `membersMeta`, `footerMeta`, `partners`, `home`, `worksMeta`, `mixWorks` and `bgmWorks` (Sound Engineering, ETC), `videoDates`, `creditRoles` (each credit role by its Korean name, with its English, Japanese and Chinese) and `creditRoleAliases` (every other spelling of a role the credits use, English, Japanese or Konglish such as "Drums Designed by", to its Korean name; the music alone, "음악" or "Music Written", is said 작곡, 편곡, and 작사 too when no line credits the lyrics): `creditsIn` in `scripts/journey-data.mjs` says each credit line "role : names" in the page's language, the names as written, `artistWords` (the events and games named in the other work's artist lines, in English, Japanese and Chinese; `artistIn`). |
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
| `assets/logo/` | The designer's mark (`logo-ink`, `logo-paper`) and the lockup `lockup-line-*` (TALETONE MUSIC in one line, the only one: in the top bar, `-paper` while the bar is over the night and `-ink` on paper, and once at the foot of the page). The name is never set in type. In the profile the mark is ink on a circle of the CD light, the profile picture's form. |
| `assets/fonts/`, `assets/icons/`, `assets/social/` | Fonts (TALETONE Latin, Manjari, NanumSquareRound, M PLUS Rounded 1c, Chiron GoRound TC: subsets, `LICENSES.txt`), app icons, link previews. |
| `.github/scripts/validate-site.mjs` | Static checks of the built site (every page's tags, links, files, redirects, the works' rules; every `journey` word translated, and none that nothing shows any more). |
| `.github/scripts/validate-runtime-performance.mjs` | Headless Chrome: every route × language × five screens (desktop, tablet, phone, a wide short screen and a squarer desktop; it opens at its chapter, the line is drawn), the whole page scrolled (at the foot the line is as long as the page and the last chapter written in), a work's story opened and its video turned into the player, the work with no video played, the inquiry, the reader's place kept when a phone is turned and a window narrowed; load budgets. |
| `.github/workflows/` | `site-validation.yml` on every push; `deploy.yml` on `main`: build, check, publish. |
| `tests/` | `npm test`: the works rules (each case a mistake that once happened), the pages, the redirects, the deploy stage. |

## The script, part by part (`src/journey/js/`)

All parts share one scope: a name declared in one is visible in the later ones, and two parts may not declare
the same name (the build's syntax check fails). Numbers leave room to insert a part.

| Part | What it does |
|---|---|
| `00-base` | The data the page carries, the five chapters (`CHAPTERS`, `ROUTE_OF`), the frame's scale (`Z`, `frameScale`), helpers (`narrowNow`, `rectOf`, `atY`, `screenH`, `topOf`, `clamp`, `lerp`). |
| `10-sound` | One sound at a time (a video playing in place, an audio element playing; a hidden page is quiet), and a YouTube video turned into its player in place (`embed`, `unEmbed`). The site plays videos; only a work with no video at all has its own sound. |
| `14-dialogs` | Focus stays inside a dialog; Esc closes; focus returns. While a dialog is open the page under it is inert (`outside()`) and holds still (`holdPage`, `html.jy-held`). |
| `20-detail` | A work opened (the story dialog): its video on the stage, as wide as the dialog, then the work and its facts on the left and its credits and covers on the right; a language version chosen changes the video and the credits; an album's tracks are listed under a heading, each a row with its cover, number, title and a play mark, and choosing one plays it on the stage (scrolled back into view) with its credits. Any `a[data-open]` on the page opens it; the link stays a real link to `/discography/?work=slug`. |
| `22-stage` | The detail's 16:9 stage: the chosen video's still with a play button that turns it into the player (choosing another video while one plays plays the new one); a work with no video, its cover and the same button for its own sound, with a line along the foot for how far it has played. |
| `24-profile` | The profile: a sheet from the side with script (`/about/?profile` while open), a section at the end of the page without it. |
| `26-chapter-menu` | The bar: the five chapters (a row on a wide screen; on a phone a list opened from the chapter's name), and the language switch, which hands the next page the chapter and the place in it (`tt_at`; 90-start takes it up). |
| `30-inquiry` | The form (the design system's FormField): checks with the error under its field, sending (Web3Forms), the result in one sentence; once sent, N4ML's line goes on to it (`tieLine`, 56). |
| `32-shelf-and-go` | Sound Engineering and ETC as cards on a shelf over the page, opened from the line above the record's gallery (the plain lists under the record are for a page without script and go once the script runs); `go()`, moving to a chapter from any link. |
| `40-chapters` | Which chapter is being read (the bar shows it, the address follows it), going to one (`goTo`), the reader's place kept when the screen changes size (a phone turned or unfolded, a window resized: what was a third of the way down the screen is put back there before it is drawn; not for a touch screen's bars or keyboard), the works shown a dozen at a time (the featured three and twelve at first: whole rows of a gallery two or four across); keys 1 to 5. Two lists the later parts add to: `onLayout` (the page's size or content changed) and `onFrame` (one call per frame while scrolling). |
| `42-film` | The night the page opens in and its daybreak (`#jy-ground`), the bar dark over the night, the film over everything (a lens edge, a dark edge, a still grain made once). Nothing in it moves by itself: only how far the night has turned to paper follows the reader. |
| `44-covers` | Each cover's colour (`onColour`): it colours its work's line, and the case's cover casts its shadow in it. |
| `45-cover-files` | A square's cover file: the small one (w320, or w640 on a screen of double density, by `srcset`) while the screen draws the square no larger than it holds; once the frame's scale enlarges the page and a square is drawn past it, its full cover (`data-full`, set by the page and by `46-album` for tracks). |
| `46-album` | An album in the record: the arrow at the right edge of its square (`.jy-albtn`) runs its tracks on into the gallery right after it, each a square of its own cover that opens the album's detail on that track (`openStory(slug, from, track)`); N4ML's line goes once round the album and its tracks along the gaps between the squares, over the covers on a band of paper so it shows on any cover, in the album's colour with its corners turned short (52-line, drawn round in 650ms by 54-line-draw; at once with reduced motion), while the tracks come in one after another (40ms apart). Pressed again, or another album's arrow, and they go: one album is open at a time. Its track covers are fetched before it is opened, once its square comes within 600px of the screen (or its arrow is pointed at or focused), so its tracks come with their covers. |
| `47-featured` | The featured three on a phone: one row swiped across, a card and the edge of the next in view (the group `.jy-pins` from the page; on a wider gallery it lays out as if not grouped), its dots following the card in view. |
| `50-pencil` | The hand: every line is drawn in pencil out of geometry alone (no filter): strokes laid in overlapping pieces that drift and tremble a little, rings sketched round; `strand()` for a line that meets N4ML's and goes on. |
| `52-line` | Where N4ML's line runs (`buildLine`): down the lane left of the words, by each chapter's number (a ring, drawn round when the line reaches it), through the approach's three steps, round the case's cover, and to the first square of each row of the record's gallery (the others' lines would run under their neighbours), where a work's line meets it and takes its cover's colour (not at an album's tracks run on into the gallery: once round the open album and its tracks instead, 46-album), to its curled end at the inquiry. Drawn again only when the width or the page's height changes or more works are shown. |
| `54-line-draw` | The line shown as it is reached (`drawLine`): it comes down by itself from the first frame (1.6 s, quick at first: the first ring is reached at once, its record's grooves with it, and the start's words are written out from the ring like every chapter's name), then its end goes with the reader, a little above the foot of the screen (to its own end at the foot of the page; on the first screen all the way down, so a page opened at a chapter is whole before it is scrolled); the works' lines are drawn as it reaches them. Where its end has come to is handed on (`onTip`). |
| `56-line-tie` | The line at the inquiry once a story is sent (`tieLine`, `untieLine`): its curled end runs on down the margin to the sentence that says so and goes once round it, taking on the CD light as the loop closes; 900ms on the page's ease-out (with reduced motion it fades in), drawn again with the line, taken away by "listen again from the start". |
| `58-written` | Each chapter written in where the line's end reaches it, in the order it is read: the light at the frame's edge, the chapter's ring drawn round (52-line) and its name written out from it, the subtitle, then what the chapter holds at its own pace (the introduction line after line, the steps with the lines that meet them, the case in its order, the covers along a row, the letter a sentence at a time, the form). What it passed out of sight is simply there; once written it stays; the keyboard's focus writes a piece at once. The list of pieces is also in `40-line-and-film.css`, which keeps them waiting from the first paint (and shows them after 4s if the script never runs). |
| `90-start` | Where the visitor came in: the chapter of the address, `?work=`, `?profile`, or the place the other language's page was at. |

## The styles, part by part (`src/journey/css/`)

Joined in order, so a later part wins where two overlap: `00-base` (the faces, the design system's tokens, the
shared pieces, the bar), `10-chapters` (the page's grid, each chapter's opening, the start and the daybreak),
`20-chapter-pieces` (what each chapter holds: about, the steps, the case, the record's gallery, the inquiry's form, the footer),
`30-panels` (the profile, a work's story, the shelf), `40-line-and-film` (the line's layers, the night,
the film, the specks, what the line has not reached yet, reduced motion), `50-phone` (up to 760px across).

Three widths: a phone (up to 760px, `50-phone`, one column with the line at 24px), a tablet (761 to 1099px, the end of
`10-chapters`: the lane narrows to 72px so the words keep their width) and a wide screen. Up to 1023px the bar folds
its five chapters into one button that opens them as a list (`00-base`), so the bar always stays on one line. The
page is composed for a 16:9 screen: on a wide screen that is wider still (21:9, 32:9; `00-base`, from 1100px across),
the composition keeps the 16:9 frame the screen's height gives, centred, and only the background (the night, the paper,
the light, the line's wandering) reaches out to the sides. Sizes that follow the screen's width use `--jy-fw` (one
hundredth of the frame's width, `1vw` on any other screen), never `vw`; `--jy-side` is the room on each side, which the
lane, the bar and the shelf add; there a new height lays the page out again (`40-chapters`). On any screen 1100px or
more across the whole page is also drawn as on a 16:9 screen 1150px high and scaled to the largest 16:9 frame the
screen holds: by its height on a wider screen, by its width on a squarer one such as 16:10 or 5:4 (a zoom on the page,
`--jy-z`, smaller or larger alike; set before the first paint by the page's head and kept by `frameScale` in
`00-base`), so every desktop shows as much as a 16:9 one, only smaller or larger. Where it draws the page smaller,
the reading steps keep a floor on the screen itself (label 11px, caption 12, a control's words 13, body 14, title 16:
the type tokens in `00-base.css`, through `--jy-px`, one pixel of the screen), so the words stay readable and the
browser's own zoom still enlarges them. Under the zoom the screen's units are multiplied too, so CSS uses
`--jy-vh` (`--jy-svh`, `--jy-dvh`) for the screen's height, never `vh`, and the scripts measure in the page's own units:
`rectOf(el)`, `atY()` and `screenH()` (`00-base`) instead of a box, `scrollY` and `innerHeight`, and a scroll asked for is
multiplied by `Z`. A
chapter's subtitle sits at the foot of its opening in the page's flow, left-aligned with the chapter's name, so however
many lines it takes in a language it never runs into the name. Sizes keep to the design system's steps: buttons are
48px pills, N4ML's tagline in the about chapter is the whisper step (Light, ink-muted), and the footer is a band on canvas-hair with the
lockup and tagline and the mail address (the chapters are listed only in the bar), and at its very foot the business's registration (`footerMeta.business`:
name, representative and number as registered, labelled in the page's language by `businessLabels`).

How the page moves: it is one hand-drawn animation, and each movement belongs to one of its departments and keeps
that department's rule. A new movement first says which department it belongs to; one that fits none is not added.
- Drawing: N4ML's line and what it writes. The only thing that moves while the page is read, and only where the line
  goes, once: it comes down at the start (1.6s), its end goes with the reader, the others' lines are drawn as it
  reaches them, a chapter's ring is drawn round (0.6s) and its name written out from it (0.9s), what a chapter holds
  is written in (words rise 10px and come up, 0.6 to 0.9s; a cover comes up from over-bright), the album's ring
  (650ms, its tracks 40ms apart), the tie at the inquiry (900ms). Once drawn, it stays (`54-line-draw`, `58-written`).
- Camera: the lens edge, the dark edge, the grain (`42-film`). They never move; only how much of each shows follows
  the night turning to paper.
- Art and light: the night, the daybreak, the specks and the record's grooves in the night, the light at a chapter's
  edge. They hold still and the page is scrolled through them; a light comes up once, where the line first reaches it
  (a chapter's edge 1.4s, the start's specks 2s).
- Colour: a cover's colour in its work's line and in the glow under the case's cover (`44-covers`), the CD light the
  one accent. Set once, never animated.
- The controls stand outside the animation: a press, a hover, the bar's list, the profile's sheet, a work's story, the
  shelf. They answer the hand that moved them, a press or a hover in 300ms or less, a sheet or a dialog in 450ms.
With reduced motion the line and everything it writes are simply there; the controls keep their short answers (the
bar's list only fades).

The design system (TALETONE's, its source the design system artifact) in short, as this page uses it: Paper is the
ground and ink the words; the page opens in Ink's night and comes onto paper at the daybreak; the CD light
(`--tt-holo` and its colours) is the one accent, in the line's light, the light at a chapter's edge and the lens's
edge; a work's colours stay in its cover, its light and its run of the line; pill controls; TALETONE Latin for Latin
letters and digits with the three rounded faces, in weights matched by stroke (Korean extra bold only for a chapter's
name, the largest heading on its screen); one lockup (one line). Where the page departs from the system's pieces, it
is the approved draft's look: the case's cover casts a soft glow in its own colour, and the covers and the form
have rounded corners. The form itself has no shadow (the system uses none): it is a canvas-hair surface with a
canvas-shade hairline. The record is a gallery of squares after Teenage Engineering's site:
each cover fills its square, the featured three are large (two by two), the rest small, newest first (an album with an arrow at its right edge that runs its tracks on after it), with 3 to 4px
between them and no shadow; four across within the page's column (two on a phone), so a wide screen shows the same
sizes, not larger squares.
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
