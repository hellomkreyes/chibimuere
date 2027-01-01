# CLAUDE.md

Working notes for chibimuere.com. Read this before changing the site.

## Workflow

- Branch from `main`. If a previous PR is still open, stack only on a branch that won't be deleted on merge, or wait for it to merge. PR #43 closed when its base branch was deleted; don't repeat that.
- Commit messages and PR descriptions follow the attribution lines given in the session.
- Copy and brand data live in `src/content.json`. Don't hard-code copy in `index.html` or `resume.html`.

## Principles

- Accessibility and mobile-first are core. Test at phone width before desktop.
- Personality and interaction are the feature, but never at the cost of keyboard, screen-reader, or reduced-motion users.
- No "AI slop" tells: no eyebrow badges, no numbered labels, no gradient washes, no emoji used as icons.
- Keep the "AI overlords" footer joke.

## Layering (z-index)

- The mobile header (`.site-header`) sits at z 25 below 1140px, so the folded menu falls over the floating view-source (`.source-fab`) and cookie corner (both z 20).
- View-source labels (`.vs-layer-fixed`) stay above the header (z 26).
- The announcement bar (`.announcement-bar`) sits at z 27, above the header, and the header moves down by `--announce-h` instead of sliding under it, so it never covers a nav link. On phones (700px and under) it scrolls away with the wordmark.
- Never let a floating control cover a nav link. If a control overlaps, the nav wins.

## Marquee

- Every brand in the marquee uses one type setting: the `.brand-logo` style (the COMPLEX CANADA look). The `style` key in `content.json` is ignored for type.
- The brand list is the single source. Don't reintroduce per-brand fonts.

## Messenger (MSN) block

- In the two-column layout, the display picture (`.msn-pic-them`) stretches to the height of the conversation log beside it.
- Below the single-column breakpoint the picture becomes a 48px chip above its box. Keep the square chip there.

## Windows

- Every retro window (`[data-window]`: Conversation, My Pictures, the case study dialogs) has working dots top left: close, minimize, maximize. No decorative dots: if a window shows them, they work (`src/js/windows.js`, actions lazy-load from `windows-actions.js`).
- Close on a page window leaves a "You closed it" note with Reopen; minimize leaves a note and a tab in the dock (`.win-dock`, z 20, beside the `</>` and cookie buttons). Maximize only opens the "you like it big, eh?" joke.
- Case study cards have one "Read the case study" button that opens the case's `<dialog>`. Outbound links in the dialog are icons by `kind` (award, press, agency) and only appear when there's a URL. Without JS the card shows a plain link to the live site.
- Case data (role, made at, live URL, blurb, links, `shot`) lives in `content.json` under `home.cases.cards`. Add `"shot": "/cases/id.webp"` to show a screenshot on the card and in the window (square, logo at the top: the window crops the bottom).
- The window reads top to bottom: title, picture, blurb, then the role details, disclaimer and links. A case with `"clamp": true` shows only two lines of its teaser on the card; the full blurb is in the window.
- A case can also have `"clip": true` (an `.mp4` and `.webm` beside the shot with the same name, silent, square, under 5 seconds, first frame matching the shot). It plays once when it comes into view and again on hover or focus, never with motion off (`src/js/sections/case-clips.js`).

## My Pictures

- Phones (700px and under) get a swipe carousel inside the window, not the thumbnail grid (M.K.'s call, Dec 2026). Pictures show whole, never cropped, and the viewer stays off there.

## Project cards

- Cards with a `shot` in `content.json` show a square preview image, subject centred, no pop-ups in frame.
- On hover-capable screens the image sits under a holographic glaze (the resume stickers' foil); hovering the card or tabbing to its link wipes it clear. Touch screens always show it clear (M.K.'s call, Dec 2026).

## LFG

- Replaced the Side-Quest Archive, which had replaced the webring (Dec 2026). Stages live in `home.artsy.lfg.stages`.
- Layout is the LFG canvas's party cards; copy is arcade (STAGE, LEVEL, P1 READY, PRESS START). The title is "LFG 🔥" by M.K.'s call; the emoji is `aria-hidden`.
- Level is a word; the pips beside it are decoration. No percentages or dates.
- "Press start" and the join link go to `#contact`, which is social links only (no form). Don't assume a contact form exists.
- No genAI work on the board.

## Grimmoire

- The site is "The Grimmoire" (two m's, the extra one accented); the common noun stays "grimoire".
- The portal's styles load lazily (`src/styles/grimoire.css`); only its layout box is in `main.css`, to keep the first visit under budget.

## Bantay

- The mark is always all four Baybayin letters. Never split it or use one letter alone.
- Footer: the one-line word, 1rem tall (M.K.'s call, Dec 2026). The wax seal is for the console, on every page.

## Custom cursors

- Pointer and disabled states use the custom cursor variables (`--cur-hover`, `--cur-disabled`). Don't fall back to OS cursors on interactive elements.

## QA nitpicks (accessibility and polish)

Logged during QA on the live site. Fix these next time the surface is touched.

- Obscured content: the floating `</>` button covered the mobile menu's CONTACT and RESUME links. Fixed by the layering rule above.
- Disabled CTAs must be real `disabled` buttons with `aria-disabled`, and keep their text readable at 4.5:1 (the struck-through "PUFF PUFF PASS" was too faint).
- Error states must say what happened in text, not colour alone. The broken Dream Blunt Rotation says "broken" in words; keep that when restyling.
- Error red (`#b3263f`-range) on cream and dark panels must meet 4.5:1 for body text (3:1 for large text).
- Speech-bubble copy must not clip at the edge of the viewport on desktop. Check the rotation bubble at 1280px and 1440px wide.
- Links inside the MSN reply line ("contact me") need a visible underline or other non-colour cue.
- Night-mode view-source labels must stay readable over the moving background.

## Testing

- Playwright tests run on chromium and webkit. Visual baselines update via the `update-screenshots` label on the PR.
- Axe checks must pass. Lighthouse and the first-visit budget (50 KB gzipped) must pass.
- Reduced motion: scroll transitions and the rotation jolt must not run. Check with `prefers-reduced-motion: reduce`.
