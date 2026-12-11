# How the site is built

taletone.net is one story told in a phone: the visitor goes through a land, a sea and space, a chapter at a time,
to the record of every work, and ends at the inquiry. It is a static site: `scripts/build.mjs` turns data and sources into
plain files, and GitHub Pages serves them. There is no framework, no bundler and no runtime dependency.

Read this first, then the file you need. Every source file starts with a comment saying what it is for.

## The flow

```
assets/data/works-data.json ──► scripts/works-model.mjs ──┐   what a work is, where its media are, its rules
assets/data/site-content.json ───────────────────────────┼─► scripts/journey-data.mjs ─► window.TT_JOURNEY
                                                          │      (each language: works, copy, other work)      assets/journey/data-{kr,en,jp}.js
                                                          └─► scripts/journey-page.mjs ─► the HTML of each page
assets/data/seo-content.json ─► scripts/build.mjs ─► titles, canonical, hreflang, social cards, sitemap.xml, redirects
assets/data/links.json ─► scripts/link-page.mjs ─► link/index.html    the business card's QR page (/link)
src/journey/js/*.js  ─► (joined in file-name order) ─► assets/journey/journey.js    the stage, played by scroll
src/journey/css/*.css ─► (joined in file-name order) ─► assets/journey/journey.css
```

In the browser a page is its HTML (every chapter, every work, readable without script), its data script and
`journey.js`. A tiny script in the head sets `jy-stage-mode` (and `jy-narrow` on phones and upright screens, but not
on a phone held on its side: under 761 across or taller than wide, unless more than 1.3 times as wide as high and under
520 high; the same rule as `NARROW` in `62-stage-loop`) before the first paint; `journey.js` then plays the chapters on a fixed canvas as the visitor scrolls.

Generated files (the route pages, `assets/journey/`, `sitemap.xml`, the redirect pages, `link/`) are not in Git. The deploy
builds them; locally, `npm run build`.

## Where things are

| Path | What it is |
|---|---|
| `assets/data/works-data.json` | Every work and album track: its official title, where it was made (`origin`), who made it (`byline`: the founder N4ML's own work before the company, or N4ML (TALETONE MUSIC); its words are `journey.bylines` in site-content.json) and its titles in the other languages (`titles`: official, or the name commonly used), credits, cover, small cover, audio, video. |
| `assets/data/site-content.json` | The words. `journey` holds the story's own copy with `translations.en` / `.jp`; the story also reads `members` (the profile), `projects` (the case and the steps), `contact` (the form), `membersMeta`, `footerMeta`, `partners`, `home`, `worksMeta`, `mixWorks` and `bgmWorks` (Sound Engineering, ETC), `videoDates`, `creditRoles` (the role names of Korean credits in English and Japanese; `creditsIn` in `scripts/journey-data.mjs`), `artistWords` (the events and games named in the other work's artist lines, in English and Japanese; `artistIn`). |
| `assets/data/seo-content.json` | The five chapter routes, their titles and descriptions, the site name. |
| `assets/data/links.json` | The business card's link page: the name, the role and its buttons (`label`, `url`, `icon`, `primary` for the one in paper colour), in order. Add a button here. |
| `scripts/works-model.mjs` | The model of a work: allowed fields, `mediaOf()` (where a cover, small cover, sound and video come from), `titleIn()` (which official title each language shows), `checkWorks()` (the rules), `orphans()`. Everything that reads works goes through it. |
| `scripts/journey-data.mjs` | Data → what the page shows, per language. |
| `scripts/journey-page.mjs` | That data → the HTML document. |
| `scripts/link-page.mjs` | `links.json` → `/link/` (its own dark page, apart from the journey; `noindex`, not in the sitemap). |
| `scripts/build.mjs` | Runs all of the above and writes every generated file; `--check` fails if one is stale. |
| `scripts/audit-works.mjs` | `npm run audit`: each album track by track, problems, unused files. |
| `scripts/stage-site.mjs` | The deploy's stage: copies only the public entry points (its `PUBLIC` list) into the folder Pages serves. |
| `scripts/font-coverage.mjs` | The Hangul and Japanese characters the pages can show: what the font subsets must hold (`tests/fonts.test.mjs`). |
| `scripts/measure-loudness.mjs`, `optimize-assets.mjs`, `subset-fonts.py` | Run by hand: each record's gain (`loudness` in `works-data.json`), WebP images (needs `npm install`), the three faces' subsets (and their record, `scripts/font-subsets.json`). |
| `src/journey/js/` | The page's script, in parts (below). |
| `src/journey/css/` | The page's styles, in parts (below). |
| `assets/works/` | Covers (`*-1024.webp`, small `*-w320.webp`) and sounds (`*.mp3`). |
| `assets/phone/phone-back.webp` | The back of the phone, TALETONE's face: the character designer's drawing, cut to its outline (984 × 1747 at full size: a 100px corner, a 10px `#3c4968` frame), shown as it is. The page's phone (its front, its sides, the phones on the canvas) takes the same outline (`--tt-phone-*` in `00-base.css`). |
| `assets/logo/` | The designer's mark (`logo-ink`, `logo-paper`) and the lockup `lockup-line-*` (TALETONE MUSIC in one line, the only one, in the top bar alone), `-ink` on Paper and `-paper` on Ink. The name is never set in type. In a conversation (the avatars, the chat room) the mark is ink on a circle of the CD light, the profile picture's form. |
| `assets/fonts/`, `assets/icons/`, `assets/social/`, `assets/video/` | Fonts (TALETONE Latin, Manjari, NanumSquareRound, M PLUS Rounded 1c: subsets, `LICENSES.txt`), app icons, link previews, the lock screen's film. |
| `.github/scripts/validate-site.mjs` | Static checks of the built site (every page's tags, links, files, redirects, the works' rules). |
| `.github/scripts/validate-runtime-performance.mjs` | Headless Chrome: every route × language × three screens, the whole story scrolled, a record played, the inquiry; load budgets. |
| `.github/workflows/` | `site-validation.yml` on every push; `deploy.yml` on `main`: build, check, publish. |
| `tests/` | `npm test`: the works rules (each case a mistake that once happened), the pages, the redirects, the deploy stage. |

## The script, part by part (`src/journey/js/`)

All parts share one scope: a name declared in one is visible in the later ones, and two parts may not declare
the same name (the build's syntax check fails). Numbers leave room to insert a part.

| Part | What it does |
|---|---|
| `00-base` | The data, the timeline (`CH`, `TOTAL`), the things in each world (`OBJ`, `SET`), the pen's path (`PEN`), helpers. |
| `10-audio` | One sound at a time; volume. A multilingual single plays all its language versions at once (decoded, started together to the sample) with only the chosen one heard, so switching language never breaks the song; `audio` is the one face the rest of the page reads. |
| `14-dialogs` | Focus stays inside a dialog; Esc closes; focus returns. |
| `20-detail` | A work opened: video or cover, facts, credits, versions, tracks, covers. |
| `22-player` | The player that follows what is playing. |
| `24-profile`, `26-chapter-menu`, `28-filters` | The profile sheet, the chapter list (and the language switch, which keeps the chapter, the open work or profile and the place in the story; 90-start takes it up), the discography's filters. |
| `30-inquiry` | The form (the design system's FormField): checks with the error under its field, sending (Web3Forms), the result in one sentence. |
| `32-shelf-and-go` | Sound Engineering and ETC cards; `go()`, moving to a chapter from any link. |
| `40-stage-setup` … `46-stage-phone-ui` | The stage's canvas and scroll track, the entry (`ENTER`: glitch, the room gives way to the paper, points of ink gather into the land, the glass clears to the land itself), shared state, phone sheets. |
| `41-stage-pencil` | The pencil: every line on the stage's canvas drawn by hand, as a doodle is drawn (a smooth turbulent field displaces each line, re-drawn 8 times a second, still with reduced motion), in a pencil's grain (a few cached grain patterns, one per colour). It wraps the canvas's own path and stroke calls, so the worlds' drawing code is unchanged. |
| `47-stage-phone-tilt` | The phone's back in 2.5D: the card tilts toward the pointer (no light laid over the drawing); layers in its frame's colour between the faces give it depth. |
| `48-stage-scenes` | How the story moves: scenes that play by themselves to their end (`scenes()` when scrolled into, `wayScene(k)` from a chapter's button; with steps, nothing stops one midway); a scroll stops at a chapter's words' end (a new one from there goes on, as the button; at the turned-over lock screen a new one goes in); a scroll back stops a scene where it is; input. Scenes are kept short (under 4 seconds); one of 3.5 seconds or more can be skipped. |
| `49-stage-ways-on` | The story's ways on: under each chapter's words a question and a button (the way into the next world). The way past the story is the chapter list (numbered in the top bar; on a phone under the chapter's name). |
| `50-stage-clock` | The lock screen's clock (the visitor's own time). |
| `51-stage-loops` | The worlds as backgrounds that run by themselves: each chapter's round (`LOOPS`), the ways between them (`WAY`), and where the pen is for a scroll position (`penFor`, `zoneOf`). |
| `52-stage-world` | The world in depth: the line's path, the camera (`rig`; `V` sets the world's middle where `59-stage-spread` turns it, `lensX`, `lensY`), building the world (all three worlds are drawn in ink on the paper). Past the case's last star the camera slows to a stop and the line runs on in one curve on that still screen into the head of the staff (`tailAt`, `tailCurve`). |
| `53-stage-bend` | The pointer and the land's lines: lines near a mouse or a pen give way round it and spring back (`bendQ`, only while the land is drawn; not for touch). |
| `54-stage-conversation` | The words of the about, the philosophy and the case (`ANCHORS`): a chapter's all at once under its name (the room: no box, only the paper under the words, fading at its edges; on a wide screen as wide as its cards, all one width; the case is read within the approach, under its name), moved through the reading spot by scrolling when they do not all fit (`readLen`). |
| `55-stage-forming` | How a thing comes into being as the line comes (`formAt`): scattered points ahead, gathering into its outline, the outline drawn, then filled and coloured as the pen reaches it. |
| `56-stage-scenery` | Drawing the worlds in ink on the paper (outlines over the paper's own grain, no fills; a thing in front is cut out of the drawing): the land, the sea (the CD light seeping into the line and lighting the jellyfish it threads), space (the stars of the case), and the line (`drawLine`, drawn as the thread: `57-stage-thread`); each thing through `formAt`. |
| `57-stage-thread` | The line drawn as a thread is filmed: a hair far off, close by a ribbon with two faces that turns over as it goes (the back paler, edged, a crease where it turns; `drawRibbon`); tied in a loop at two places in each world's round (`KNOTS`, `knotted`: the line, its tip and the phone's way in all go round them); graphite flakes off its head as it runs and turns (`shed`, `drawFlakes`); round a room's words and the way on, a thread drawn in from the pen in the world beside them (on a phone from above, onto the top) and run off as the words close, light on the sheet of ink and in ink over the paper (`drawLasso`, `#jy-lasso`, a canvas only as large as its way); and, as the visitor goes into a phone's glass, one wide ribbon sweeping across in front so the cut is made behind it (`passOver`). No flakes, no turning and no drawing-in with reduced motion. |
| `58-stage-phone-passage` | The phone between worlds, on a way on, while the world keeps running: it comes along the line and stops; its screen (the next world's start) grows to fill the view (`passP`, `phoneIn`, `nextWorld`), the thread sweeping across in front as it does (`passOver`); and `drawWorld`. |
| `59-stage-spread` | The spread: while a chapter's words are read they lie on a sheet of ink beside the world, at the side on a wide screen and from below on a phone (`placeSheet` moves `.jy-dimmer` to the room), and the world's middle is turned to the free part of the screen (`lensX`, `lensY`), so each world is seen in full with its words; it glides there and back (at once with reduced motion). |
| `60-stage-record` | The record: one staff in a slow S down the screen (the deep-sea site's current, made the staff), every work's CD on it in turn on either side and named beside it, the one at the reading head grown with its card; an album in focus lets its tracks out on a branch to the side (on a phone, chips in its card); the staff's head comes in from the side or straight from above, whichever the line from the last star bends into least (`headOfStaff`); on a phone the work in focus rests just above its card, as large as the room lets it (`restOnCard`), on a short wide screen as large as the room under the tabs, whose foot it gives the card (`--veil`); at the end the staff gives way to the groove of the record seen whole, every work's cover a disc on it round the seat left empty for the visitor's story (`drawRing`, `#jy-frame`), and the line from that seat to the inquiry, tied once round where it reaches it (`drawTrail`); on a wide screen the record seen whole keeps beside the inquiry as it is laid out (`contactRight`). |
| `61-stage-record-touch` | The record by touch: one swipe is one work (as the card's arrows), only past the first or the last work does a swipe scroll out of the record; a scroll that stops between two works comes to rest on the nearest one. |
| `62-stage-loop` | The frame loop: what each frame draws for the scroll position (the ground turns to Ink only at the inquiry; while a chapter's words are read its world goes on beside them at a quarter of its pace, `worldRate`, and is drawn at half the frames); the address following the chapter; while a room is read its words lie on a sheet of ink (`jy-dim`, `59-stage-spread`; the top bar stays on the paper); resize (`NARROW`: a phone on its side gets the wide layout); `stage`, the stage's interface. |
| `90-start` | Where the visitor came in (route, `?work=`). |

The timeline is in scroll units `u` (`CH` in `00-base`): `pro 0–1, tale 1–3.6, tone 3.6–6.2, case 6.2–8.8,
music 8.8–9.6, record 9.6–13.6, done 13.6–14.5, epi 14.5–15.5`. Each story chapter (tale, tone, case) is its
words (as long as they need to scroll through the reading spot) and then its way on into the next world. The world
behind the words runs by itself (`51-stage-loops`): the camera follows a pen along the line at depth `z`, round and
round a stretch of each world; on a way on the pen goes from where its round was, through a phone, into the next
world. In the music chapter the pen follows the scroll again (`penAt`, `uOfPen`): from the case's last star it draws
the one curve into the head of the staff.

## The styles, part by part (`src/journey/css/`)

Joined in order, so a later part wins where two overlap: `00-base` (the faces, the design system's tokens, header),
`10-column` (the readable column without script; the CD; the form), `20-panels` (profile, detail), `30-stage` (the stage; its chapters numbered in the top bar, the progress line; the empty seat; the record's CDs and their names on the staff),
`40-stage-pieces` (first screen, the phone, player, case), `50-stage-narrow` (phones and upright screens),
`60-record-tabs` (shelf, history, detail credits), `70-chat-room` (the paper under a chapter's words; the sheet of ink a room's words lie on, dimmed and blurred with a soft edge, beside the world, `.jy-dimmer`; the room's thread over it, `.jy-lasso`), `80-tablet` (an upright tablet, shown to a room), `82-phone-sideways` (a phone on its side: the wide layout fitted to it, the work's card under the tabs), `85-big-screen` (a monitor larger than 1680 by 980: the controls take the screen's scale, `--pz`).

The design system (TALETONE's, its source the design system artifact) in short: the face is the phone (its back is
the designer's drawing); Paper is the ground, ink the words, and every world is an ink drawing on the paper; Ink only
for the inquiry (its form in the Ink theme's colours); the CD light (`--tt-holo`) is the one accent, only inside a clear
shape or seeping into the line in the sea; a work's colours stay inside the phone's screen, on its CD and on the record's ring at the end; the CD only in the discography and that ring; no shadows; square
cards, rounded message bubbles, pill controls, round CDs (the case's request shows its sender's face; the pieces'
grounds, corners and heights are one set, written down in `00-base`); TALETONE Latin
for Latin letters and digits with the three rounded faces, in weights matched by stroke; one lockup (one line).
Writing follows its brand book: a work's name in single quotes in Korean, no characters a keyboard does not type
(「」, curly quotes, the em dash, ✦, ↗), the people who work with TALETONE called partners.

Four visitors the page is kept fit for: one looking for someone to commission (the inquiry is one press away from a
work's page and the profile), one passing the site on (each chapter has its own address, which follows the chapter read; a work's page and the
profile have their own address,
`/discography/?work=slug` and `/about/?profile`, set while they are open, and a button that copies it), a listener
(a song that ends hands over to the next work the filter lights), and one presenting on a shared screen (keys 1 to 5
go to the chapters, left and right step through the works, a long scene shows a skip button and ends on Escape).

## Common changes

| To | Edit | Then |
|---|---|---|
| Add or fix a work or a track | `works-data.json` (the fields in `works-model.mjs`) | `npm run audit`, `npm run check` |
| Change words | `site-content.json` (`journey`, and its `translations`) | `npm run check` |
| Change a title or description for search | `seo-content.json` | `npm run check` |
| Change how a scene plays or looks | the part in `src/journey/js/` named for it | `npm run check` and the runtime check |
| Change a style | the part in `src/journey/css/` named for it | `npm run check` |
| Add a field to works | `WORK_KEYS` / `TRACK_KEYS` and `mediaOf` in `works-model.mjs` first | `npm test` |

## Checks

- `npm run check`: build, static site check, tests. No dependencies.
- `npm run audit`: what every work resolves to. Run it before deciding a file is missing.
- `CHROME_PATH=… node .github/scripts/validate-runtime-performance.mjs`: the browser check CI runs.
- Deploy: push or merge to `main`; `/version.txt` shows the live commit.
