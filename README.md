# 🔮 chibi muere 💀 [(visit here 👋)](https://chibimuere.com/)

A static portfolio site for GitHub Pages.

## 💻 About the build

Built with [Vite](https://vite.dev) as a multi-page static site.

The chibi muere website was built in collaboration with the following AI overlords:
- Co-pilot
- Claude

My AI developers are the smarter and more faster members of this project team. While I am given more time to focus on the fun internet experiences on the site, as well as all the stupid content. 😬

Make friends with 🤖! You'll never know who your boss will be in the future.

I hope my future boss is Keanu Reeves.

## How to run an environment 👟

```sh
npm install
npm run dev      # run locally with live reload
npm run build    # bundle production build into dist/
npm run preview  # preview the production build
npm test         # unit tests for the content plugin (node:test)
npm run budget   # first-visit size check (after a build)
npm run e2e      # Playwright + axe against the build (after a build)
```

`npm run e2e` needs browsers once: `npx playwright install chromium`
(WebKit hangs on macOS 14, so leave it to CI there:
`npx playwright test --project=chromium`).

Pushing to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.

## PR checks

`.github/workflows/checks.yml` runs on every pull request:

- **Build, unit tests, budget**: `npm test`, `npm run build`, then
  `scripts/check-budget.js`. Each page plus the CSS and JS it loads up front
  must stay at or under 50 KB gzipped (fonts and lazy chunks excluded). It
  also warns when a page's HTML alone passes 14 KB, roughly what arrives in
  the first round trip of a new connection.
- **Playwright + axe** (Chromium and WebKit), from `tests/site.spec.js`: every
  page in day and night loads without errors and with zero axe violations
  (WCAG 2.2 AA tags). Chromium also checks the theme toggle, pause motion, and
  that every in-page link has a target. Section PRs add one spec per section
  for its main interaction.
- **Screenshots** (Chromium): full-page, both themes, desktop and phone width,
  with motion off and the clock pinned. Baselines in `tests/screenshots` are made on
  GitHub's Linux runner, so screenshot checks are skipped locally. When a
  change is meant to look different (or a new page needs baselines), add the
  `update-screenshots` label to the PR: a bot commits fresh baselines and
  re-runs the checks. Look at the committed images in the PR diff before
  merging.
- **Lighthouse** (`lighthouserc.json`): mobile, median of 3 runs on the home
  and resume pages. Performance 90+, CLS under 0.1 and LCP under 2.5 s fail
  the check; accessibility and best practices under 100 warn. Reports are kept
  as a build artifact.

## Content JSON

All site copy lives in `src/content.json`: every heading, paragraph, label,
button, meta tag and screen-reader label, plus the project cards, brand names,
resume entries and social links. `scripts/content-plugin.js` bakes it into the
HTML at build time (and live in dev, reloading when the JSON changes). The
plugin's regex patterns live in `scripts/content-patterns.js`, each with a
plain-English comment and an example of the text it matches. The text in the
HTML is only a fallback; `content.json` wins.

- `site`: shared by every page (name, nav, theme button, footer, social links,
  and `site.ui` strings the scripts use, read through `src/js/copy.js`)
- `home`, `resume`, `notFound`: one section per page
  (`<body data-content-page="…">`)

Hooks in the HTML:

```html
<p data-copy="hero.lede">…</p>                          <!-- inner HTML -->
<meta data-copy-attr="content={{meta.description}}">    <!-- attributes -->
<template data-copy-list="portfolio.projects">…</template> <!-- one copy per item -->
<section data-copy-if="artsy.pictures artsy.lfg.stages">…</section> <!-- only if one has content -->
```

Keys starting with `site.` read the shared section, `page:key` reads another
page's section (`home:artsy.pictures` from resume.html), and anything else
reads the page's own.

`data-copy-if` drops the whole element at build time unless at least one of
its space-separated keys has content (an empty string, `false`, `{}` or a list
whose items are all `"show": false` count as empty). Put the same keys on a
section and on its nav links (on every page) so placeholders and broken
anchors never ship. Artsy and Fartsy use it until their new sections land. List templates use `{{field}}`, `{{#field}}…{{/field}}` (only when
set), `{{^field}}…{{/field}}` (only when not) and `{{@num}}` (01, 02, …); items
with `"show": false` are skipped.

Project cards: `link` makes the title clickable and `writeup` adds a "Read the
write-up" link (for the Substack case study or devlog). Both are optional.
Add `"newTab": true` to open the title link in a new tab, for links that leave
the site, such as a GitHub repo. Write-up links always open in a new tab.

## My Pictures (art)

The Artsy folder's pictures live in `public/art/`, made from originals in
`art-originals/` (git-ignored, so full-size files never get committed):

```sh
npm run images   # needs the originals in art-originals/
```

`scripts/images.js` makes AVIF + WebP thumbnails and full-size copies at 1x
and 2x, turns photos upright, strips all metadata (GPS included), converts
HEIC on macOS, and adds an entry per new picture to `home.artsy.pictures` in
`content.json` with `"show": false`. Fill in `folder`, `where` (the place or
game, shown after the filename), `caption` (the one-liner) and `alt`, then
set `"show": true`. An original named `thumbs-db` becomes the Thumbs.db
easter egg.

📱 On phones (700px and under) the window is a swipe carousel: one whole,
uncropped picture at a time with its name, place and caption. It uses the
full-size file, so there is nothing extra to make.

Folders come from `home.artsy.folders`. A picture with `"bin": true` is
hidden until the visitor ticks "Show hidden items" (the Recycle Bin folder
and Thumbs.db work this way). If a thumbnail crop cuts off the subject, add
`"focus"` to the entry (`"top"`, `"bottom"`, or a number from 0 to 1 for how
far down the subject sits, like `0.2` for a head near the top) and run
`npm run images` again after deleting that picture's files in `public/art/`.

## LFG

The Artsy section's second block is **LFG**: Looking For Group, or Let's
F*cking Go if you tap the title 7 times. Copy lives in `home.artsy.lfg` in
`content.json`. Each project is a stage:

```json
{
  "id": "kaidenpa",
  "name": "Kaidenpa",
  "level": "build",
  "levelN": 4,
  "status": "PR 5 in review",
  "role1": "3D horror artist",
  "role2": "Sound designer",
  "loot": "[PAID / CREDIT / TBD]"
}
```

`level` is the word visitors read (idea, plan, design, build, live) and
`levelN` (1 to 5) fills that many pips beside it. `role1` and `role2` are the
open P2 and P3 slots; leave `role2` out for one slot. `loot` is what the
collaborator gets. Add `"show": false` to hide a stage.

Without JS, "Press start" is a plain link to `#contact`. With JS it opens
player select (one button per open slot), then the co-op screen with a
CONTINUE? countdown (it doesn't tick while motion is paused) and the join
link, which moves focus to the contact heading. Esc or Back closes it.

## Bantay 🐕

*Bantay* means **guard**. It's M.K.'s mark, written in Baybayin (ba · n · ta · y),
and it watches the site from two places:

| Where | What | File |
| --- | --- | --- |
| 🦶 Footer | the word in one line, 1rem tall, in the theme's ink | `public/icons.svg#bantay` |
| 🖥️ Console | the red wax seal in braille dots, 50 characters wide | `public/bantay.js` |

**One rule:** all four letters, always. One letter alone isn't bantay.

**On a subdomain:** copy `public/bantay.js` into that site's `public/` folder and
add `<script src="/bantay.js" defer></script>` to each page. It needs nothing
else. Run `bantay.print()` in the console to see it again.

Here, the homepage and resume load it from `src/js/greeting.js` after the page
finishes loading, so it stays out of the first-visit budget. The 404, scaffold,
babaylan, calendar, exhale, lasagna, mactan, readme and seven-moons pages use the script tag.

## Resume stickers

The resume page's section numbers are die-cut stickers (a cute day set and a
gothy night set): cursor, browser window, brackets, floppy disk and
butterfly/moth for the five sections, a prompt beside the title and a brew in
the closing band. The artwork lives in `public/stickers/` and is drawn by
`scripts/stickers.mjs`; edit a sticker there and run:

```sh
npm run stickers
```

Each sticker is a background image on `<span class="sticker" data-sticker="name">`
(decorative, `aria-hidden`). The holographic shimmer is two CSS layers, foil and
glitter, clipped to the sticker's own shape with a mask. `src/js/sections/stickers.js`
slides them as the page scrolls by setting `--shine`; Pause Motion and reduced
motion clear it so the stickers sit still. Stickers are hidden on paper so the
resume still prints on two pages.

## Day / Night 🌞🌚

The look comes from the day/night mockup (v4): soft prism light by day, a
glitchy CRT terminal by night.

- `src/styles/main.css`: all the styles, grouped by section (tokens → layers →
  nav → hero → sections → cursors → transitions).
- `src/js/theme.js`: the toggle, the flash/CRT transition, saving the choice
  (`chibi-theme` in localStorage) and following the system setting until
  someone picks. A tiny inline script in each page's `<head>` sets the theme
  before first paint so there's no flash of day at night.
- `src/js/effects.js`: sparkle canvas + butterfly. Capped at 30fps, 1x
  resolution, sprite-based, and it tones itself down on low-power devices and
  for `prefers-reduced-motion`.
- `src/js/cursors.js`: the glass (day) and pixel (night) cursors.
- `src/js/nav.js`: the ☰ menu and the frosted header on scroll. Below 1140px
  the nav links fold into the ☰ menu; on phones (≤700px) the buttons move to a
  bar along the bottom of the screen and the menu opens upward.

Show something in only one theme with `class="day-only"` or `class="night-only"`.

Motion: the ⏸ / ▶ button in the header (and "pause motion" in the footer)
stops every animation (saved as `chibi-motion`). Any button with
`data-motion-toggle` works and they stay in sync. Until a visitor chooses, the
OS "reduce motion" setting decides. Logic lives in `src/js/motion.js`.

## Sections and GSAP

Each homepage section is one module in `src/js/sections/`, loaded by
`src/js/sections.js` only when the section comes within about a screen of the
viewport:

```html
<section data-section="pictures">…</section>  <!-- runs src/js/sections/pictures.js -->
```

The module's default export gets the element; when it's done the element gets
`data-section-ready`. The built HTML is complete without it, so a failed
import leaves a working static section.

Sections never check the motion setting themselves. They hand their GSAP work
to `animateSection()` in `src/js/motion-controller.js`, which reverts every
section's GSAP context on each motion change and then rebuilds it or renders
the still state. GSAP and its plugins are imported on first use, so they're
not part of the first visit (and never load while motion is off). See the
comment at the top of that file for the API.

## Fonts and icons

- Fonts are self-hosted from `public/fonts/`: Latin-subset WOFF2s of Manrope
  (variable, 200–500), Space Mono 400/700 and Pirata One, with their OFL
  licences. No Google Fonts request.
- Social icons: one sprite, `public/icons.svg`, from [Simple Icons](https://simpleicons.org)
  (CC0). Each link in `site.social.links` names its icon (`"icon": "github"`) and
  the homepage draws it with `<use href="/icons.svg#github">`, so the outlines
  stay out of the HTML (about 2.4 KB compressed). To add one, add a `<symbol>`
  with that id to the sprite.
- Link preview: `public/og-image.jpg` (1200×630) is rendered from
  `scripts/og-image/og-image.html` with `sh scripts/og-image/render.sh` (needs
  Chrome). Its address and alt text live in `content.json` under `site.og`.
- Favicons: `public/favicon.svg` (day butterfly) and `public/favicon-night.svg`
  (night moth), swapped with the theme; `favicon.ico` and
  `apple-touch-icon.png` are the fallbacks.

## Current year

`src/js/current-year.js` keeps "this year" up to date, but only where you ask
it to, so project dates like "Place / 2026" stay put:

```html
<time data-current-year>2026</time>            <!-- becomes this year -->
<span data-years-since="1997">29</span> years  <!-- becomes years since 1997 -->
```

## Before and After

`public/scaffold.html` is the original Copilot scaffold, frozen with its own
copies of the CSS, JS, and favicon in `public/scaffold/`. Vite copies it as-is,
so it never picks up changes to the real site.

🪟 One visible addition is the **introduction window**, which says what the page is
and opens on every visit. It copies the site's window look and its working
dots, and lives in `scaffold/intro.css` and `scaffold/intro.js` so the original
stays as it was. Its copy is in `scaffold.html`, because this page doesn't read
`content.json`.

| To close it | To park it |
| --- | --- |
| ×, "Look around", Escape, or a click outside | – leaves a tab at the bottom that brings it back |

## Standalone pieces

`public/babaylan/` ([/babaylan/](https://chibimuere.com/babaylan/)),
`public/calendar/` ([/calendar/](https://chibimuere.com/calendar/)),
`public/exhale/` ([/exhale/](https://chibimuere.com/exhale/)),
`public/lasagna/` ([/lasagna/](https://chibimuere.com/lasagna/)),
`public/mactan/` ([/mactan/](https://chibimuere.com/mactan/)),
`public/readme/` ([/readme/](https://chibimuere.com/readme/)) and
`public/seven-moons/` ([/seven-moons/](https://chibimuere.com/seven-moons/)) are self-contained
pages with their own styles, scripts, fonts and licences. Vite copies them as-is,
so they don't use `content.json` and the budget check doesn't measure them.
`tests/standalone.spec.js` covers them. `public/robots.txt` lets search
engines and link preview bots read these seven, and keeps the rest of the site closed. All were vibe coded with Claude.

The words, questions and support lines for `exhale` are in its `content.js`, `practice.js` and `index.html`.
Its sound is made live in the browser, so there are no audio files. What people type or choose is never kept or sent;
it only remembers that they have seen the introduction (`exhale-intro` in local storage).
Support lines were last checked on Dec 31, 2026.

The two Seven Moons tracks are original: the score is written in its `index.html`, and
`lullaby.mp3` and `budots.mp3` are recordings of that code.
