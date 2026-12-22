Read ARCHITECTURE.md first: it maps the flow (data → model → page → script), every folder and every part of the page's script and styles, and where each kind of change goes.

taletone.net is TALETONE MUSIC's front door: one page, one pencil line through five chapters (`/`, `/about/`, `/approach/`, `/discography/`, `/contact/`), in Korean at `/`, English at `/en/`, Japanese at `/ja/` and Simplified Chinese at `/zh/`. A visitor scrolls into its world and finds themselves at the inquiry.

What the owner has decided (ask before changing any of it):
- A push to `main` deploys the live site. Deploy only when the owner asks, each time.
- The repository is public: never write the former agency's name, a personal phone number or other private details into it.
- TALETONE MUSIC / TALETONE is the company and its own-song project, never a person's name; the producer is N4ML (Music Producer). Check the design system's name structure before writing a name, a credit or a career line.
- Never make up, translate or guess a work's title: the official one, or the name a language commonly calls it; ask when unsure. A work released near the founding (2024.11.16) gets the byline the founder decides.
- The record's gallery squares hold album art only; the featured three are the largest.
- The TALETONE design system (the private `taletone-hq` repository, `design-system/`; ask the owner for it when it is not open) is the reference for faces, colours and pieces. No serif, handwritten or decorative faces. Never redraw the logo.
- Motion stays short and only where it says something; show a draft before taking the page in a new direction.

How to work:
- Answer the owner in Korean (합니다체); code, comments and commit messages keep this repository's English.
- Edit the sources (`src/journey/`, `scripts/`, the `.json` data), never the generated files; then `npm run build`, and `npm run check` before committing.
- Works go through `scripts/works-model.mjs`; its checks say what a work needs. Before saying a cover or a video is missing, run `npm run audit`.
- A part of `src/journey/js/` or `src/journey/css/` does one thing and says so in its first line; new behaviour goes into the part it belongs to.
