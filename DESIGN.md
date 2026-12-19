# DESIGN.md

> Current design reference for `riyaldi.dev`.
> Use this to understand existing typography, layout, motion, color, and page structure.

## Purpose

`riyaldi.dev` is a personal website for Riyaldi Hasan Setiawan, focused on software engineering, machine learning, Android, web, teaching, and infrastructure work.

## Current Visual Identity

- Dark-first site with a light theme path in CSS variables.
- Clean, restrained surfaces with soft blur and borders.
- Editorial page titles using `text-golden-*` utilities.
- Button, card, and badge primitives provide most repeated UI patterns.

## Typography

- Sans import: `Plus Jakarta Sans` from `@fontsource/plus-jakarta-sans`, weights 400 and 600 (UI, headings, lead, meta).
- Serif import: `Literata` from `@fontsource/literata`, weights 400, 400 italic and 700 (blog prose only).
- `--font-sans` and `--font-serif` are defined in `src/styles.css`; `--font-sans` is the main UI family.
- Type tokens in `@theme`:
  - `--text-md: 1rem`
  - `--text-lg: 1.618rem`
  - `--text-xl: 2.618rem`
  - `--text-hero: 4.236rem`
- Headings stay on Plus Jakarta Sans; the contrast between sans headings and Literata prose is intentional.
- Default heading styles use `font-semibold` and `letter-spacing: -0.02em`.
- Blog prose (`.mdx-content`): Literata 400, 18px phone / 19px tablet / 20px desktop, line-height 1.7, max width 38rem, body text via `--reading-foreground` (222 221 222 dark / 38 38 40 light). Measured ~42/68/65 characters per full line; contrast 14.4:1 dark and 14.5:1 light.
- Blog detail excerpt uses `.prose-lead` at the same Literata scale as the prose, so the intro reads as part of the article body.
- Reading copy uses `--reading-foreground` (88% foreground, off-white): blog prose, excerpt, `.lead-text`, `.item-text`, blockquotes and descriptive list copy. Headings and links stay at full foreground; labels and meta stay at 60%. The off-white target matches Medium's dark body (#e5e5e5 on #171717, 14.2:1) and Material's 87%-opacity high-emphasis text (14.2:1).

## Color And Theme Tokens

- Base tokens live in `src/styles.css`.
- `:root` sets dark theme values.
- `[data-theme="light"]` overrides the same token set for light mode.
- Semantic tokens used in CSS:
  - `--background`
  - `--foreground`
  - `--reading-foreground`
  - `--card`
  - `--card-foreground`
  - `--popover`
  - `--popover-foreground`
  - `--primary`
  - `--primary-foreground`
  - `--secondary`
  - `--secondary-foreground`
  - `--muted`
  - `--muted-foreground`
  - `--accent`
  - `--accent-foreground`
  - `--destructive`
  - `--destructive-foreground`
  - `--border`
  - `--input`
  - `--ring`
- Body background includes a subtle radial glow via `--glow-soft`.
- Light theme is live: header sun/moon toggle (`useTheme`), choice stored in `localStorage['riyaldi.theme']`.
- Opacity tokens put alpha inside `rgb()`: `text-[rgb(var(--foreground)/0.6)]` labels, `/0.75` secondary links. Reading copy uses the solid `--reading-foreground` token.
- Monospace (`--font-mono`, system stack) is used for meta: `.mono-label`, dates, stack lines, colophon.

## Layout

- Main shell uses a vertical app frame with `Header`, `main`, and `Footer`.
- Mobile platform layer: the viewport meta is `width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content`, with `color-scheme` `dark light`. `--safe-top`, `--safe-right`, `--safe-left` expose `env(safe-area-inset-*)`; `--header-height` is `calc(73px + var(--safe-top))` and drives the sticky header, header top padding, mobile-menu clip, and 404 min-height. Body side padding uses `--safe-right/left` so landscape notches don't clip content. `html` sets `-webkit-tap-highlight-color: transparent` and `-webkit-text-size-adjust: 100%`; buttons/links use `touch-action: manipulation`; controls (`button`, `[role=button]`, `.site-header a`) opt out of text selection and touch callouts while page copy stays selectable; links get `opacity: 0.75` at `:active` (buttons already scale 0.97). Hover utilities are gated by Tailwind v4's `@media (hover: hover)`. The grid wrapper keeps `touch-pan-y touch-pinch-zoom` and the digit canvas `touch-none`. Site has no form inputs, no `100vh`; pull-to-refresh stays enabled because the site is a scrolling document.
- Theme chrome colour: `meta[name=theme-color]` is `#0f0c12` dark / `#fafafa` light (the page background at the top of the viewport), updated before hydration by the root script and on every toggle/OS change in `ThemeProvider`. `manifest.json` uses `#0f0c12` for `theme_color`/`background_color`.
- Single narrow column everywhere: `mx-auto max-w-4xl px-5` (header and footer too).
- Every page except home opens with `PageHeader` (grid backdrop, mono label, h1, lead).
- The hero grid is a 48px drafting grid (`.grid-backdrop`) masked with `linear-gradient(to bottom, black 30%, transparent)`, so it fades toward the bottom. Hovering a cell tints only that cell green (`--grid-hover`); every cell you cross keeps fading on its own, so a sweep leaves a trail of up to 40 cells. Each tint sits inside the masked backdrop, so it dims with the grid (top row measures a 29 green delta, bottom row 3). Cells hold for 250ms, then fade linearly over 1.25s — linear, not ease-out, so the trail stays visible for the whole duration.
- Touch and pen drive the same effect: a tap pulses the cell under the finger, a sideways drag sweeps a trail. The wrapper is `touch-pan-y touch-pinch-zoom`, so a vertical swipe still scrolls (the browser fires `pointercancel`, which releases the grid) and pinch-zoom still works.
- Touch intro (home only, `introRipple` on `PageHeader`): on touch-only devices (`(hover: none) and (pointer: coarse)`), once per browser session (`sessionStorage` key `riyaldi.gridIntro`), 400ms after load the grid is pressed at the centre cell and four rings of cells (1 + 8 + 12 + 16, `rippleRings` in `src/lib/grid.ts`; trail pool raised to 40 to hold them) light 110ms apart, each fading over 700ms with no hold, then the well eases out. Skipped under reduced motion; a touch before or during it cancels it. Measured: lit from ~0.8s to ~1.5s after load, loop idle afterwards.
- Hovering also bends the grid. The lines are drawn on a canvas and resampled through a radial pull toward the cursor — a mass on a rubber sheet, not a perspective trick. Pull peaks at `BEND_STRENGTH` and decays as `e^-(r/R)^2` with `R = BEND_RADIUS`, so the sheet is flat again three radii out and the rest of the grid never drifts. The tint is drawn as the quad between the hovered cell's four bent corners, so it bends with the grid instead of drifting off it. `src/lib/grid.ts` holds the field and the line positions, both unit-tested.
- Content sits in `Section` blocks: `.dashed-rule` top border with `+` crosshair marks, mono label, optional "see all" link.
- Lists are rows with dashed dividers, no cards: projects (thumbnail + text), posts (date column + title), experience (period column + details), stack/skills (label column + items).
- Blog detail uses one centred column: header, rule and prose share a 40.5rem container (38rem text + 2 x 20px padding), so the title and body have the same left/right axis. The text measure stays near 65 characters on desktop.

## Motion

- No Motion/Framer runtime ships in the app bundle: `motion` is not imported by app code. Mobile menu reveal, header icon swaps and DigitDemo bars are CSS transitions; `GridBackdrop` handles reduced motion via `matchMedia`.
- Route changes are view transitions (`defaultViewTransition: true` in `src/router.tsx`). The root cross-fades in 150ms `--ease-out`, and named groups (project thumbnail morphs and the live header snapshot) run 400ms. The named `root` selector is more specific than `*`, so `src/styles.css` keeps the root rule at 150ms regardless of order (measured in Chromium and Firefox). A project thumbnail (home, /projects) and its case-study hero share `view-transition-name: project-shot-<slug>` (`projectShotTransition()` in `src/data/projects.ts`), so the image morphs over 400ms both ways. The hero sits outside any entrance. Under `prefers-reduced-motion: reduce` the transition animations are off. While a transition runs, the header bar (`.site-header-bar`, the element with `backdrop-filter`) gets its own snapshot stacked above the rest (`z-index: 1` on its group), so the morph passes under the bar. The spec copies a captured element's `backdrop-filter` onto its `::view-transition-group`, so the bar stays blurred during the transition (Chrome verified; Firefox copies it too per `ViewTransition.cpp`). The name is applied only during a transition, because a named element is always a backdrop root. Browsers without View Transitions get an instant swap.
- Route changes own page-change motion: `Section`, case-study body and blog prose have no mount entrance. The only page entrance is the home hero's first-load rise (`animate-fade-up`: opacity + `translateY(16px)`, 450ms `--ease-out`; `animate-fade-in` fallback under reduced motion), gated in `PageHeader` so it runs once on the first client mount and never on later navigations, including back to home. Animations are CSS in `@theme` in `src/styles.css` so SSR content paints without waiting for JS.
- Shared animation tokens in `src/styles.css` `@theme`:
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` — strong ease-out for UI entrances/exits and hover transitions.
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` — strong ease-in-out for on-screen movement.
  - `--default-transition-timing-function: var(--ease-out)` — every Tailwind `transition-*` utility inherits the repo curve instead of Tailwind's weaker default.
- Theme swaps blend over 750ms `ease` (250ms read as a flash; raised to 750ms at user request). The backdrop, header bar, footer, rules and text all ease together.
  - The backdrop is a fixed, viewport-sized `body::before` layer (solid colour, no glow). A background propagated to the viewport canvas cannot be transitioned, and animating a full-height wrapper instead measured p95 33ms.
  - `body` no longer paints `--glow-soft`: it was never visible (the layout wrapper's opaque background covered it), and once that wrapper went transparent the glow washed the dark background grey.
  - `color` transitions go only on elements that set their own colour (`h1-h4`, `p`, `li`, `.mono-label`, `.lead-text`, `.item-text`). Adding them to inheriting children makes each child retarget its parent's moving value every frame — hundreds of cancelled transitions and a fade that overshoots its duration.
  - The hero grid canvas blends `--foreground` lines and `--grid-hover` tint over the same 750ms `ease` (`GridBackdrop`'s cubic-bezier solver), so the canvas doesn't snap while the DOM blends.
  - Measured: 202 transitions, 0 cancels, median ~240ms, p50/p95 frame gap 17ms.
- Header mobile menu: presence is managed in `Header` (`isOpen`, `isMounted`, `isShown`). The bar lays out at the menu's natural height as soon as the menu mounts; while mounted its `clip-path` starts at `inset(0 0 calc(100% - var(--header-height)) 0)` (top row visible) and transitions to `inset(-130px)` over 200ms `--ease-out` (the negative final inset keeps the outward box-shadow unclipped), while `.site-header-menu` fades opacity 0→1. No layout property animates. The menu stays mounted for the 200ms exit except on nav-link clicks, which unmount synchronously so the view transition captures the closed 73px (+ safe-top) bar. Under reduced motion the clip is off and only the opacity fades.
- Header icon swaps: Menu↔X and Moon↔Sun are both mounted and cross-fade with a 90° rotate over 150ms `--ease-out` (`.nav-icon*`, `.theme-icon*`); reduced motion keeps the opacity cross-fade and drops the rotation. Icon buttons (theme toggle, social links) use the shared `active:scale-[0.97]` press feedback and 150ms transition.
- The grid bend's smoothing is frame-rate independent: the per-frame `EASE` 0.18 is normalised to 16.67ms (`1 - (1 - 0.18)^(dt / 16.67)`, `dt` clamped to 50ms), so 120Hz displays and dropped frames keep the same feel. The rAF loop stops at rest once the well has settled, no trail cell is live and no theme colour tween is running.
- DigitDemo probability bars: the fill is full-width with `transform: scaleX(var(--probability))`, `transform-origin: left`, and `transition: transform 200ms var(--ease-out), background-color 200ms var(--ease-out)`. `@starting-style` grows the bars from zero on first mount; later predictions tween between values. Reduced motion turns the transition off (bars appear at final width).
- Never stack `transition-colors transition-shadow transition-transform` — each sets `transition-property` and the last one wins, silently leaving colours and shadow with no transition. Use `transition` (Tailwind v4's full list includes colour, shadow, transform and scale; not layout).
- Never gate content visibility on `whileInView` (Firefox left sections stuck at opacity 0 after back navigation).
- `Button` base class uses `transition duration-150` (colour + shadow + `active:scale-[0.97]`), so hover and press both ease on the repo curve.

## Components

- `src/components/ui/button.tsx`
  - `Button`
  - `getButtonClasses()`
- `src/components/PageHeader.tsx`
  - page intro: grid backdrop, mono label (accepts nodes, e.g. back link), h1, lead, children. Home passes `entrance`; the rise is gated to the first client mount so route changes never replay it.
- `src/components/GridBackdrop.tsx`
  - hero grid + hover trail; owns the pointer listener, the bend field and the canvas. Grid maths in `src/lib/grid.ts` (`cellFromPoint` / `cellPosition` / `bendPoint` / line positions), all mirroring the grid's `background-position: center top`. The canvas reproduces the CSS grid line for line, so the static `background-image` stays only as the pre-hydration paint and is dropped via `data-canvas` once drawing starts. Lines outside three bend radii are stroked as plain two-point segments; everything goes into one path with one `stroke()`, which is what keeps a software canvas at 60fps. Time-based bend smoothing and theme-colour tweens run on the same rAF loop; the loop stops when the well has settled, no cell is ramping/fading and no colour tween is live (measured 0 rAF/s at rest). Under `prefers-reduced-motion: reduce` there is no bend and no trail: the grid stays flat and only the hovered cell is lit.
- `src/components/Section.tsx`
  - dashed-rule section with mono label and optional link; no entrance animation (the route view transition owns page changes)
- `src/components/DigitDemo.tsx`
  - Bangkit case-study canvas demo. Pointer drawing, whole-canvas 48x48 grayscale downscale, and the exported CNN forward pass in `src/lib/digitModel.ts`; the 83,816-byte weight file loads only when the section is within 200px of the viewport. Ten softmax probabilities render as `.probability-bar` fills that grow and retween with `transform: scaleX()`, with clear and retry states.
- `src/components/Header.tsx`
  - sticky navigation with `/logo.svg` mark, CSS clip-path mobile menu, icon crossfades, and press feedback on icon buttons
- `src/components/Footer.tsx`
  - availability line, colophon grid (build SHA/date, deploy, source, typeface, llms.txt/index.md, stack), nav, contact
- `src/components/NotFound.tsx`
  - 404 page used by root route (uses `PageHeader`)

## Page Composition

### Home

- Hero: mono tagline, full-name h1, summary + recent lines from `src/data/profile.ts`, CTA row with social icons.
- Selected work rows linking to case studies.
- Stack table from `src/data/stack.ts`.
- Recent writing as dated rows.

### Projects

- `PageHeader`, then one row per project: thumbnail, year · platform, title, description, mono stack line, case-study + external links.
- `/projects/$slug` case study: back link, metadata grid (role/platform/year/stack), links, screenshot, optional highlights.
- The Bangkit case study adds an in-browser digit demo below its links (`demo: 'digit'` in `src/data/projects.ts`): 6:5 canvas, stroke width 55/1080 of the canvas, whole canvas squashed to 48x48 to match the app's preprocessing.

### Blog

- `PageHeader`, then dated rows with title, excerpt, reading time and tags.
- Blog detail (`blog_.$slug.tsx`, sibling route so it doesn't inherit `/blog` head tags): `PageHeader` with back link, date and reading time; tags as `#tag`; MDX through `mdx-content` styles. Unknown slug -> `notFound()` (404).

### About

- `PageHeader` with one-sentence bio.
- Skills table (label column + items).
- Experience rows sourced from `src/data/experience.ts`.

## Current Accessibility And Interaction Behavior

- Root route has `notFoundComponent` configured.
- `Button` styles are reused for link-like actions through `getButtonClasses()`.
- External links use `rel="noreferrer"`.
- `Header` mobile menu is button-controlled.
- Theme toggle is a `button` with `aria-pressed`; icon swaps via the `light:` CSS variant so it matches the pre-hydration theme.
- `/llms.txt` and `/index.md` server routes expose site content as text for agents.

## Source Files

- `src/styles.css`
- `src/lib/digitModel.ts`
- `src/lib/digitInput.ts`
- `src/routes/__root.tsx`
- `src/routes/index.tsx`
- `src/routes/projects.tsx`
- `src/routes/blog.tsx`
- `src/routes/blog.$slug.tsx`
- `src/routes/about.tsx`
- `src/components/Header.tsx`
- `src/components/Footer.tsx`
- `src/components/PageHeader.tsx`
- `src/components/Section.tsx`
- `src/components/NotFound.tsx`
- `src/components/DigitDemo.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/card.tsx`
- `src/components/ui/badge.tsx`
- `src/data/projects.ts`
- `src/data/experience.ts`
- `scripts/export-digit-model.py`
