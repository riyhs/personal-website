# Lessons

> Historical note (2026-12-21): entries before 2026-12-18 may describe the Motion/Framer runtime that was removed. Current motion is CSS + native view transitions, and this repo no longer vendors skills. If an older rule conflicts with a newer entry, the newer entry wins.

- Read repo-level `AGENTS.md` first, then `.agents/CONTEXT.md`, `tasks/todo.md`, and `.agents/lessons.md`.
- This repo uses `.agents/` for local memory. Skills live globally in `~/.agents/skills`; install them with `npx skills` on a new machine.
- User wants Plan -> Build -> Verify -> Review workflow instead of the legacy roadmap/escalation system.
- User says current code implementation is correct; update docs to match current codebase, not old assumptions.
- User wants Karpathy instructions as main agent personality.

## 2026-03-31 CSS 404 in Docker prod builds -> Never use `?url` CSS imports with TanStack Start SSR

### Problem
`import appCss from '../styles.css?url'` in `src/routes/__root.tsx` resolved to different content hashes in client vs SSR Vite environments during Docker Alpine Linux builds. SSR-rendered HTML referenced CSS that was not deployed, causing browser 404 and no styles.

### Root Cause
Vite 7 Environments API processes CSS independently per environment. `@tailwindcss/vite` scans each environment's module graph for utility classes. SSR can see more modules than client, producing different CSS content and hashes. Nitro asset copy does not deploy `?url` CSS from SSR output.

### Fix
Use regular side-effect CSS imports, for example `import '../styles.css'`, and let TanStack Start manifest inject the client bundle CSS link.

### Rule
Never use `?url` CSS imports in TanStack Start SSR routes. Use side-effect imports and framework manifest injection.

## 2026-06-07 Duplicate `const hot` declaration -> Never install routerPlugin() alongside tanstackStart()

### Problem
`[plugin:tanstack-router:code-splitter:compile-reference-file] Duplicate declaration "hot"` in dev mode on route files. The error persisted despite setting `codeSplittingOptions: { addHmr: false }`.

### Root Cause
TanStack Start internally installs router-plugin code-splitters via `tanStackStartRouter()` in `start-plugin-core`. These create separate code-splitter instances for client (`addHmr: true`) and server (`addHmr: false`) environments. The user's top-level `routerPlugin()` in `vite.config.ts` created a second HMR injector that also adds `const hot = import.meta.hot`. Both inject into the same route files, causing duplicate declarations.

### Fix
Remove the top-level `routerPlugin()` from `vite.config.ts`. TanStack Start's `tanstackStart()` plugin manages its own router plugins internally.

### Rule
Never install `routerPlugin()` separately alongside `tanstackStart()`. TanStack Start handles router code-splitting, generation, and HMR via its own internal plugin instances.

## 2026-06-07 notFoundError warnings -> Always configure notFoundComponent on root route

### Problem
`Warning: A notFoundError was encountered on the route with ID "__root__", but a notFoundComponent option was not configured, nor was a router level defaultNotFoundComponent configured.` appears multiple times during dev when any unmatched path is requested.

### Root Cause
TanStack Router v1 warns when a `notFoundError` is thrown but no route in the tree has a `notFoundComponent` configured. The router checks up the tree to the root route (`__root__`) looking for one and warns if none is found.

### Fix
Add `notFoundComponent` to `createRootRoute()` in `src/routes/__root.tsx`. Create a `NotFound` component matching the site's design (motion transitions, golden headings, "Back to Home" link).

### Rule
Always configure `notFoundComponent` on the root route in TanStack Router projects to suppress warnings and provide a styled 404 experience.

## 2026-06-07 Nested <button> inside <a> -> Never wrap Button inside Link

### Problem
`<Link to="/"><Button>...</Button></Link>` renders `<a><button>...</button></a>` which is invalid HTML — interactive elements must not be nested.

### Fix
Extract `getButtonClasses()` from `Button` component, then style `<Link>` or `<a>` directly with `cn(getButtonClasses(), className)`. Same visual result, valid HTML.

### Rule
Never nest `<Button>` inside `<Link>` or `<a>`. Either style the `<Link>`/`<a>` directly as a button, or use `<button>` with `router.navigate()`.

## 2026-06-07 Framer Motion reduced motion -> Use MotionConfig at root level

### Problem
9+ `motion.div` instances across pages had no `prefers-reduced-motion` guard. Each would need `useReducedMotion()` hook individually.

### Fix
Wrap app children in `<MotionConfig reducedMotion="user">` in `RootDocument`. Framer Motion blocks transform animations (x, y, scale, rotate) but preserves opacity animations. Single config, all children.

### Rule
Always add `<MotionConfig reducedMotion="user">` at the document root in Framer Motion projects. Never add per-component reduced-motion guards — use the global config.

## 2026-06-07 TanStack Devtools in production -> Guard with import.meta.env.DEV

### Problem
`<TanStackDevtools>` (general devtools wrapper) doesn't auto-strip in production. `<TanStackRouterDevtools>` does. Without guard, devtools bundle ships to prod.

### Fix
Wrap `<TanStackDevtools>` in `{import.meta.env.DEV && (...)}` condition in `__root.tsx`.

### Rule
Always guard `<TanStackDevtools>` with `import.meta.env.DEV`. `<TanStackRouterDevtools>` auto-strips — no guard needed for it.

## 2026-06-07 CSS variable opacity tokens -> Always use `text-[rgb(var(--foreground))/N]` not `text-white/N`

### Problem
Hardcoded `text-white/70` breaks in light mode — white text on white background. CSS-variable-based `text-[rgb(var(--foreground))/0.7]` adapts to theme.

### Fix
Replace all `text-white/N` with `text-[rgb(var(--foreground))/N]` across pages. Standardize section labels to 0.5, body text to 0.75.

### Rule
Never use `text-white/N` for theme-aware text. Use `text-[rgb(var(--foreground))/N]`. Reserve `text-white` only for dark-mode-only contexts like gradient hero text.

## 2026-06-07 TanStack Devtools packages -> Do not remove devtools packages without preserving dev UX

### Problem
Removing `@tanstack/react-devtools` while fixing production build breakage removed the general TanStack Devtools shell the user still expects in development.

### Fix
Keep `@tanstack/react-devtools` for the development UI. Avoid `@tanstack/devtools-vite` unless its production stripping behavior is explicitly wanted and verified, because that transform can conflict with TanStack Router code splitting.

### Rule
When fixing production devtools build issues, preserve development devtools UX. Prefer a dev-only component guarded by `import.meta.env.DEV` over deleting devtools packages broadly.

## 2026-08-23 Removed blur for Firefox when user wanted fetchz-like smoothness -> Copy the reference site's parameters first

### Problem
User asked how fetchz.vercel.app keeps background blur smooth in Firefox and wanted the same here. Agent's first fix disabled backdrop-filter for Firefox entirely; user corrected: they want working blur, not removal.

### Root Cause
Our blurred surfaces used larger radii than the reference (glass-panel 18px, sticky header 24px vs fetchz's uniform 12px). Radius x area is what makes Gecko's per-frame re-filtering jank, not backdrop-filter itself.

### Fix
.glass-panel blur went 18px -> 12px, header blur 24px -> 12px (now 8px); deleted the Firefox only fallback block entirely.

### Rule
When a reference site does an effect smoothly, measure and copy its concrete parameters (radii, layer count, what sits behind) before adding browser-detection fallbacks.

## 2026-10-22 Opacity token syntax was invalid site-wide -> Verify arbitrary-value classes in compiled CSS

### Problem
The documented convention `text-[rgb(var(--foreground))/0.75]` compiled to `color: rgb(var(--foreground))/.75`, which is invalid CSS. Browsers dropped it, so every "muted" text rendered at full strength for months. Found while adding light mode.

### Fix
Moved alpha inside `rgb()`: `text-[rgb(var(--foreground)/0.75)]` (28 occurrences). Labels raised 0.5 -> 0.6 for AA on the light background.

### Rule
When a Tailwind arbitrary value carries a modifier, grep the built CSS for the generated rule before standardizing it. `bg-[rgb(var(--x))]/55` (modifier outside brackets) is valid; `/N` inside the brackets after `rgb(...)` is not.

## 2026-10-22 Sections blank after browser back -> Don't gate content on scroll-triggered animation

### Problem
User reported lists (projects, posts, skills) blank after opening a detail page and going back; only a reload fixed it. Agent's Chromium tests passed; the bug only reproduced in Firefox.

### Root Cause
`__root.tsx` wraps a live `<Outlet />` in a keyed `AnimatePresence mode="wait"`, so on navigation the exiting wrapper briefly renders the destination page and the page remounts. `Section` used `whileInView` (`once: true`); across that remount Firefox left in-view sections at inline `opacity: 0`.

### Fix
`Section` uses mount `animate` instead of `whileInView`. Verified with a Firefox back/forward suite (8 scenarios, 3 runs, all sections visible).

### Rule
Content must never depend on IntersectionObserver-driven animation. Test navigation flows in Firefox too (`pnpm exec playwright install firefox`), not just Chromium.


## 2026-10-22 Stale test server answered a before/after comparison -> Own the port before measuring

### Problem
During the Vite 8 upgrade, servers started with `cd dir; node output/server/index.mjs &` were "stopped" with `pkill -f "$ABS_PATH/server/index.mjs"`. The pattern never matched the relative command line, so six servers kept running. The next "after" server could not bind its port and the check silently hit the old build.

### Fix
Stop servers by PID (`node ... & PID=$!; ...; kill $PID`) and confirm the port belongs to that PID (`ss -ltnp | grep ":PORT .*pid=$PID"`) before reading results. Re-ran the affected check.

### Rule
For any before/after comparison, use a fresh port per run, verify which process owns it, and kill by PID. Never `pkill -f` with a pattern that also matches the current shell.


## 2026-10-23 Page fade replayed the old page on first visits -> Key transitions on rendered matches

### Problem
The page fade wrapper in `__root.tsx` was keyed on `location.pathname`. TanStack Router sets `location` when navigation starts, but keeps rendering the old matches until an unvisited route's code chunk (and loader) is ready. The wrapper remounted early, the old page blinked and faded back in, then the new page popped in without a fade. Cached routes render in the same frame, so second visits looked fine.

### Fix
Key on the committed leaf match: `useRouterState({ select: (s) => s.matches.at(-1)?.id })`. Verified with a per-frame rAF log in Chromium at 150 ms and 1500 ms latency: the remount frame already holds the new page.

### Rule
Anything that should react to "the page changed" (transitions, focus, analytics) reads `matches` or `resolvedLocation`, not `location`. Reproduce timing bugs with a throttled, frame-by-frame log on a cold cache, not by eye.

## 2026-10-28 Grid hover handler cost 428us per cell -> Cache the rect, never read layout after writing

### Problem
The hero grid hover effect measured 428us per cell change in a synthetic benchmark, while a plain `getBoundingClientRect()` measured 1.4us. On a slow device a fast diagonal swipe could push that into visible jank.

### Root Cause
The pointermove handler wrote `classList` and `--cell-*` custom properties, then the *next* pointermove called `getBoundingClientRect()` on the backdrop. Style was already dirty, so every read forced a synchronous style recalc + layout of the page. Classic read-after-write thrash inside one hot handler.

### Fix
Measure the backdrop once into a ref, refresh it on `pointerenter`, `resize` and `scroll`, and never touch layout inside pointermove. 428us -> 30.6us, which is the same as the early-return path (the rest is React's event dispatch).

### Rule
A pointermove/scroll handler must not call `getBoundingClientRect()` (or any layout read) if it also writes styles. Cache the box and invalidate it on `resize`, `scroll` and `pointerenter`. Benchmark with synthetic `new PointerEvent('pointermove', { pointerType: 'mouse' })` dispatches, not with `page.mouse.move` — CDP round-trips (~17ms each) hide the handler cost completely.

## 2026-10-28 Aligning an overlay to a CSS grid background -> Whole-tile background-position steps (superseded, see below)

### Problem
The hover tint had to land exactly on a 48px square of an existing `background-position: center top` grid, at any viewport width. Computing the pixel origin in JS would need re-measuring on every resize and would drift on fractional widths.

### Fix
Give the overlay the same `background-size: 48px 48px` with `background-repeat: no-repeat` and position it with `background-position: calc(50% + (var(--cell-col) * 48px)) calc(var(--cell-row) * 48px)`. For background-position, 50% resolves against (area width - image width), which is exactly the grid's centered origin, so adding whole tiles stays aligned for free.

### Rule
To place something on a repeated background's tile, offset from the background's own positioning keyword in whole `background-size` steps. Only the index needs JS, never the geometry.

### Superseded 2026-10-28
This is right for *one* overlay and wrong for *many*. The trick needs each overlay to be `inset: 0`, i.e. viewport-sized, so a pool of 32 tint layers meant 32 full-size layers to composite and animate. Switched to 48x48 elements moved with `transform`, positioned from the already-cached backdrop rect. Same alignment (the round-trip is unit-tested), but each fade is a compositor-only opacity change on a 48x48 layer. Keep the background-position trick for a single decoration; use sized, transformed elements when the count can grow.

## 2026-10-28 A 1s "fade" read as a 300ms flick -> Pick the easing by what the effect is for

### Problem
The hero grid tint was set to fade over 1s with `--ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`). User reported the highlight vanished almost instantly. The duration was 1s, but that curve is ~85% done at 20% of the duration, so the trail was gone in ~300ms.

### Root Cause
`--ease-out` is the right curve for an *entrance* (fast start, settle into place). For a *decay* it front-loads the disappearance, which reads as shorter than the stated duration. The user asked for a longer duration, but lengthening the same curve barely helps.

### Fix
`transition: opacity 1250ms linear 250ms`. Linear decays at a constant rate, so the trail is evenly weighted and lasts the full stated duration. Verified: holds at 1.00 through the 250ms delay, then 0.96 / 0.80 / 0.64 / 0.48 / 0.32 / 0.16 / 0.00 at 200ms intervals, zero at 1500ms.

### Rule
Ease-out for entrances, linear for decay trails, ease-in-out for on-screen movement. When a user says an animation feels too fast, check the curve before the duration — and never claim a duration without sampling the computed opacity over time.

## 2026-10-28 Fast pointer movement left a faint trail -> Keep the entry ramp shorter than the crossing time

### Problem
Cells lit up over 180ms, but a fast flick crosses a 48px cell in 16-50ms, so every cell was abandoned at ~0.37 opacity and the trail looked washed out instead of green.

### Fix
Entry transition 180ms -> 90ms. Cells crossed in one frame now peak at ~0.9+ instead of 0.37. Measured a 13-cell sweep going from 0.4-0.82 opacity to 0.71-0.98.

### Rule
An entry animation must finish inside the shortest time the pointer can spend on the element, or fast input never reaches full visual weight. Verify with a one-cell-per-frame synthetic sweep, not a slow human-speed one.

## 2026-10-28 Three stacked `transition-*` utilities silently cancelled two of them

### Problem
The primary button used `transition-colors transition-shadow transition-transform`. Hover background and shadow snapped instantly; only the press scale animated.

### Root Cause
Each Tailwind `transition-*` utility emits its own rule setting `transition-property`. They all have the same specificity, so the last one in the stylesheet wins — `transition-transform` — leaving `background-color` and `box-shadow` with no transition. `getComputedStyle(btn).transitionProperty` returned exactly `transform, translate, scale, rotate`, which is how it was caught.

### Fix
One `transition` utility (Tailwind v4's full list covers colour, shadow, transform, translate, scale, rotate — not layout properties). Verified the hover now ramps alpha 1 -> 0.956 -> 0.927 -> ... -> 0.9 over ~9 frames.

### Rule
Never stack `transition-*` utilities on one element. Pick the single one that covers every property you animate, and check `transitionProperty` in computed style rather than trusting the class list.

## 2026-10-28 Animating a theme swap across every element costs 30fps -> switch in one frame

### Problem
`body` had `transition: background-color 300ms, color 300ms` while the header bar, cards, rules and text snapped instantly. Mid-swap the header was already near-white while the body was still mid-grey — visibly mismatched for 300ms.

### Root Cause
Theme tokens are CSS variables consumed by hundreds of elements. Only `body` opted into a transition, so everything else flipped at once while the background lagged.

### Fix attempt that failed
A zero-specificity `:where(*) { transition-property: color, background-color, border-color; transition-duration: 300ms }` made every surface ease in lockstep — and dropped the swap to ~30fps (25 frames vs 53 idle, p50 33.4ms). Repainting the colour of every element per frame is not cheap.

### Fix
Remove the theme colour transition entirely. Everything switches in one frame: verified body, header bar and body text all settled on the same frame.

### Rule
A theme swap changes colour on the entire page. Either switch it in one frame, or don't animate it — per-element colour transitions are not a budget you can afford site-wide. Measure a theme toggle with a rAF frame log; a "smooth" fade can be the slowest thing on the site.

## 2026-10-28 Three separate reasons a theme fade looked like a snap

### Problem
After adding colour transitions for the theme swap, the page background still jumped instantly while the header eased.

### Root causes (all three had to be fixed)
1. **The root layout div was painting over the backdrop.** `__root.tsx` wrapped everything in `bg-[rgb(var(--background))]` — an opaque, non-transitioning background covering the viewport. Nothing behind it could ever show.
2. **Canvas propagation.** `body`'s background is propagated to the viewport canvas, and a propagated background is not animated. Moving it to `html` doesn't help either — the root's background is propagated the same way. The backdrop has to be a real painted element (`body::before`, `position: fixed`, `z-index: -1`, `pointer-events: none`) with `body` transparent.
3. **Inheriting children retargeted their parent.** With `body` transitioning `color` and children also transitioning `color`, every frame the inherited value moved, so each child restarted its transition: hundreds of `transitioncancel` events and a fade that ran to 795ms instead of 250ms. Only elements that set their own colour need a transition; children follow for free.

### Verification
`transitionrun`/`transitionend`/`transitioncancel` counts (bubbling, so listen with capture): 206 run / 206 end / **0 cancel**, median 180ms, last 271ms. Frame gaps p50/p95 = 17ms during the swap. To prove a backdrop blends at all, stretch the duration with an injected 3s `!important` and screenshot mid-way — a 250ms fade is impossible to time reliably with screenshots.

### Rule
When a full-page colour change won't animate, check in this order: is something opaque painted above the layer, is the background propagated to the canvas, and is a child inheriting an already-animating colour. All three produce the identical symptom.

## 2026-10-28 Warping a DOM layer cannot follow a warped grid

### Problem
The hovered cell was a 48px `<span>` positioned with `translate3d` while the grid lines bent. It looked detached: the cell stayed rigid and axis-aligned while the cell it was supposed to represent tapered and shifted.

### Why
A single element can only be translated, scaled or rotated — an affine transform maps a rectangle to a parallelogram. The bent cell is a general quad, so no transform can match it. Four independent corners are needed.

### Fix
Draw both on one canvas. The grid is resampled per line; the tint is filled as the quad between the cell's four bent corners. Both share `bendPoint`, so they cannot drift apart. The trail timing moved from CSS transitions into the frame loop (`ENTER_MS` 90 ramp, `HOLD_MS` 250, `FADE_MS` 1250, linear).

### Two performance traps found in the same pass
1. **The loop never stopped.** A lit cell whose ramp had finished still reported "live", so rAF ran at 60/s while the cursor rested. Only cells that are still ramping or fading keep the loop alive; measured 0 rAF/s at rest now.
2. **One `stroke()` per line.** 36 stroked paths on a software canvas cost real frames in Firefox (p95 35ms). Putting every line into one path and stroking once, and stroking only two-point segments outside three bend radii, brought p95 to ~20ms.

### Rule
If two layers must look like the same object under a non-uniform warp, they must be drawn in the same pass. And a canvas render loop needs an explicit "what can still change" predicate, or it becomes a 60fps idle burn.

## 2026-10-29 View transitions broke the blurred header bar (two bugs)

### Problem
1. Firefox: the header bar lost its blur and read as transparent for the whole transition, most visibly on back (scroll restored, text under the bar). User-confirmed with a no-op `document.startViewTransition(() => {})` slowed to 5s, so no navigation or scroll was involved.
2. Both browsers: the morphing project image flew over the header. Named elements are lifted into the `::view-transition` overlay, which sits above the root snapshot, header included.

### Fix attempt that failed
A denser tint during the transition (`html:active-view-transition header > div { background-color: ... / 0.9 }`). Headless Firefox showed the denser bar, but the user's real Firefox stayed transparent. Most likely hardware WebRender drops the whole backdrop-filtered element, background included, inside snapshots, so no background change can show. The selector also hit `PageHeader`'s `<header>` children.

### Fix
`html:active-view-transition .site-header > div { view-transition-name: site-header }` plus `::view-transition-group(site-header) { z-index: 1 }`. The name sits on the bar itself, the element carrying `backdrop-filter`: CSS View Transitions 1 copies a captured element's backdrop-filter onto its `::view-transition-group`, so the blur is applied live over the transition (WPT `backdrop-filter-captured.html`; Firefox's `ViewTransition.cpp` copies it too). Verified in Chromium: blur kept mid-transition, image under the bar.

Failed on the way: a 0.9 tint during transitions (Firefox still see-through, then reverted because it read as the blur going away); a permanent name on `<header>` (backdrop root, so no blur anywhere at rest); the name on `<header>` only during transitions (Chrome lost the blur mid-transition: the blurred child's backdrop root was the empty header).

### Rule
Never rely on `backdrop-filter` inside a view transition. Put `view-transition-name` on the element that carries `backdrop-filter`, never on an ancestor of it, and only while a transition runs. Cross-browser background: Chrome blurs inside page snapshots, Firefox and Safari don't (WebKit bug 302256). Scope selectors to the site header (`.site-header`), because `PageHeader` renders a `<header>` too. Headless Firefox renders no backdrop-filter at all, so blur bugs need a real Firefox, and a fix that only passed headless is unverified.

## 2026-10-29 Two blind fixes failed; the spec had the answer

### Problem
The header blur broke during view transitions. Two guesses (a denser tint, then naming the outer `<header>`) each fixed one symptom and caused another.

### Fix
Reading CSS View Transitions 1, WebKit bug 302256, the WPT test `backdrop-filter-captured.html` and Firefox's `ViewTransition.cpp` showed the mechanism (named element = backdrop root; its own backdrop-filter is copied to the group). The one-line fix followed directly.

### Rule
After 2 failed attempts, research official docs, specs, bug trackers, WPT and engine source before attempt 3 (now in AGENTS.md Failure Escalation).

## 2026-10-29 Mobile nav left a tall blurred bar after navigation -> settle the header before the view-transition capture

### Problem
On mobile, tapping a menu link while the nav was open navigated, but the tall blurred bar stayed for the whole page transition (menu items and the X icon were already gone). It read as the navbar "unblurring" late.

### Root cause
`html:active-view-transition .site-header > div { view-transition-name: site-header }` captures the bar. TanStack Router starts the view transition only after the route loaders resolve (measured ~150ms after the click), while Motion's 200ms `height`/`opacity` exit was still running. The old `site-header` snapshot froze the bar at ~100px (partly open), and the default 400ms group cross-fade kept that stale bar visible after the live menu had unmounted.

### Fix
Nav-link clicks set `skipExit` and close the menu in the same React event, unmounting `AnimatePresence` before the router's `startViewTransition` capture. The captured bar is always the closed 73px bar, and the named `site-header` group still keeps the project-image morph under the bar. The X button keeps the animated 200ms exit.

### Rule
Everything inside a `view-transition-name` element is frozen at capture time. If its size or content can change just before a navigation (open menus, expanding panels), settle it synchronously in the click handler instead of relying on an exit animation that can outlive the capture.

## 2026-10-29 A 500ms theme fade read as a flash -> know the curve before tuning duration

### Problem
The dark/light swap still felt snappy at 500ms `ease`, even after it had been doubled from 250ms.

### Measurements
`ease` (`cubic-bezier(0.25, 0.1, 0.25, 1)`) at 500ms reached ~50% progress at 140ms and ~80% at 250ms. The stated duration was 500ms; the perceived change was ~250ms. At 800ms `linear`, the background was 50% at 400ms, but the page sat in the mid-grey crossover for a long time.

### Decision
User chose to keep the original `ease` curve and raise only the duration to 750ms: 50% at ~225ms, 80% at ~375ms. An 800ms `cubic-bezier(0.45, 0, 0.55, 1)` was tried and reverted; it did not feel right. Frame gaps stay p50/p95 16.7ms.

### Rule
A duration change is not linear in perception: `ease`/ease-out are ~80% done at half the stated time. Sample the progress curve before claiming a fade is "500ms". Also note that interpolating background and text together passes through a low-contrast midpoint; a longer fade lengthens that window unless the curve crosses it quickly.

## 2026-12-21 Public-safety check belongs before commit, not only in CI

### Problem
CI catches a leak only after the commit is already pushed; removing it later still leaves it in history.

### Decision
Run the scan in a local pre-commit hook against the staged index (`.githooks/pre-commit` + `git config core.hooksPath .githooks`). The CI safety step was removed because it was too late to protect the commit.

### Rule
For a public repo, gate sensitive-data checks locally before commit on staged content; CI is not a substitute for preventing the commit.

## 2026-12-21 Code text still rendered in Monaco -> Self-host the font named in CSS tokens

### Problem
`--font-mono` listed JetBrains Mono, but the webfont was never installed and `.mdx-content pre code` hardcoded `"Monaco", "Menlo", "Ubuntu Mono", monospace`, so code blocks and labels never used JetBrains Mono.

### Fix
Added `@fontsource/jetbrains-mono` (latin 400/700) imports, put `"JetBrains Mono"` first in `--font-mono`, and made `.mdx-content pre`/`pre code` use `var(--font-mono)`. Verified in headless Chromium: computed font-family matches and `document.fonts.check('400 16px "JetBrains Mono"')` is true.

### Rule
A font named in a CSS fallback list is not loaded unless the package/`@font-face` exists. Every code/label surface must use the same token; verify computed font-family and font loading in a browser, not just the CSS text.

## 2026-12-21 Dynamic route suffix `.md` generated an invalid param name -> Handle suffix in the existing route handler

### Problem
`src/routes/blog_.$slug[.]md.ts` generated a `/blog/$slug.md` route whose param name was `slug.md`, producing `Invalid param name "slug.md"` and breaking typed params.

### Fix
Removed the separate file route. The `/blog/$slug` route now has a `server.handlers.GET` that checks `params.slug.endsWith('.md')`: if so serves markdown from the stripped slug (404 when missing), otherwise calls `next()` to let the normal SSR page render. Verified `/blog/hello-world` 200 HTML, `/blog/hello-world.md` 200 markdown, `/blog/missing.md` 404.

### Rule
TanStack Router file routes do not support a dynamic segment with a literal suffix inside one segment. Handle suffix matching in a server handler on the existing dynamic route and call `next()` for normal renders.

## 2026-12-21 MDX ignored `?raw` imports -> Use a virtual id ending in `.js`

### Problem
`import.meta.glob(..., { query: '?raw' })` on `.mdx` files returned compiled MDX components (`raw.replace is not a function`); the MDX plugin strips queries and compiles the file anyway.

### Fix
Added the `mdxSource` Vite plugin resolving `*.mdx?source` to `\0<file>.source.js` and returning the raw file string. The `?source` glob only feeds the server markdown endpoint; verified raw markdown does not appear in the client bundle.

### Rule
For non-MDX interpretations of `.mdx` files, give the virtual module an id that does not end in `.mdx` (same pattern as `?frontmatter`), and check the client bundle to confirm raw content did not leak.

## 2026-12-21 Explicit fence languages must keep working for new posts -> Lazy all bundled grammars

### User requirement
`hello-world.mdx` uses `c++`, and future posts may name other languages; the Shiki config must not silently whitelist only current ones.

### Fix
`langs: []` + `lazy: true` with `defaultLanguage`/`fallbackLanguage: 'text'` and `onFallback` warning. Verified `c++`, `python`, and `ts` highlight via a temporary probe post (removed after verification); an unknown fence logged a fallback warning and rendered as plain text. Build also dropped to ~6.6s from ~12.7s.

### Rule
Prefer lazy-loading Shiki's full bundled language map over a static language whitelist unless build-time size requires an explicit list.

## 2026-12-21 Code block had no padding -> Inline `:not(pre) > .shiki` matched the block wrapper

### User correction
The code screenshot showed code text touching the card edge with no padding.

### Root cause
The inline-code reset `.mdx-content :not(pre) > .shiki` also matched `.code-block > pre.shiki`: the wrapper `div.code-block` is `:not(pre)` and its direct child `<pre>` is `.shiki`. That rule won on specificity and set `padding: 0; display: inline`.

### Fix
Scoped the inline rule to `.mdx-content :not(pre):not(.code-block) > .shiki`. Verified in Chromium: every `.code-block pre` computes `padding: 20px 20px 20px 20px`, code text left-aligns with the code-bar label (`leftDiff = 0`), and top gap is 20px.

### Rule
Never assume a `:not(pre)` parent guard excludes block code when a wrapper element sits between prose and `<pre>`. Verify computed styles and alignment in a browser after styling Shiki output.

## 2026-12-21 Devtools fonts emitted into production -> Lazy-load devtools only in DEV

### Root cause
`AppDevtools` imported `@tanstack/react-devtools` statically at module load; even with a runtime `if (!import.meta.env.DEV) return null`, the bundler pulled `@tanstack/devtools-ui` fonts (`Inter-latin`, `BricolageGrotesque`) into the production server asset manifest.

### Fix
Removed the static import from `__root.tsx`, created a `import.meta.env.DEV ? lazy(() => import('../components/AppDevtools')...) : null` component wrapped in `<Suspense>`, and verified a clean build has no unreferenced fonts in `.output/public/assets`.

### Rule
Dev-only UI with heavy assets must be loaded via a build-time-guarded dynamic import, not only a runtime early return.

## 2026-12-21 Mobile page widened to 405px -> Wrap wide GFM tables in an overflow container

### Root cause
The example post's 3-column GFM table rendered at 385px inside a 350px prose column, expanding the mobile layout viewport.

### Fix
Added `<MdxTable>` registered as the MDX `table` component, wrapping tables in `.mdx-table-wrap` with `overflow-x: auto; max-width: 100%`. Verified at 390px viewport: `innerWidth === scrollWidth === 390`, table wrapper 350px/client 350/scroll 385, and no page-level horizontal overflow.

### Rule
Tables with code-heavy cells need a wrapper scroll container inside the prose measure; test mobile `document.documentElement.scrollWidth`, not only visual width.

## 2026-12-21 Callout cards still read sloppy after the first pass -> semantic color as a rule/icon, not a tinted box

### User correction
The four callouts still felt like sloppy colored cards; inline monospace in the "Notation markers" paragraph felt oversized against the serif prose.

### Root cause
First pass kept a full tinted fill per semantic type plus 3px coloured border and 18px stroke-2 icon, so four stacked callouts became the loudest color mass on the page. Inline code inherited 0.875em of 20px prose (17.5px) with an 8% pill and prose line-height, making pills oversized and dense. Code blocks were 14.4px.

### Fix
Callouts now use a neutral lifted surface (`foreground/0.03`), hairline border, 12px radius, 16px/20px padding, 15px text, and only a 2px semantic left rule + 16px stroke-1.5 icon carry colour. Code blocks dropped ~2px to 0.78rem (12.48px, line-height 1.6); inline code is `max(12px, 0.78em)` (15.6px desktop / 14.04px mobile) with 6% background, tighter padding/line-height and `box-decoration-break: clone`. TOC became a hairline index (192px desktop, mobile disclosure starting content at y≈692).

### Rule
Semantic colour should live in the smallest carrier that still carries meaning (icon + rule), not the whole card surface. Mono inline code needs a size floor and reduced padding/background; verify computed px sizes and mobile start-of-content in Chromium after type changes.

## 2026-12-21 Callout left rule still read slop -> hairline-separated editorial note, no card

### User correction
Even the neutral callout card with a 2px semantic left rule was still sloppy: "the border in left is so slop, redesign it." The TOC was explicitly fine and left alone.

### Fix
Removed the card entirely for callouts: transparent background, no radius, no border except a single top hairline at `foreground/0.12`, 16px top padding, 32px vertical margin. Semantic colour now lives only in the 16px/1.5-stroke icon. Verified computed `border-left: 0px`, `border-radius: 0px`, transparent bg in dark/light and mobile.

### Rule
For editorial notes, spacing + one hairline + typographic alignment is enough structure; avoid left-accent alert cards and tinted boxes. When specific chrome is rejected, remove the chrome rather than restyling it subtly.

## 2026-12-21 Final callout resolution -> quiet neutral card, inline icon/title, no accent rule

### User direction
After the hairline-only note, the user wanted the card back: "i still like the card, but make it more modern simple and elegance, not sloppy."

### Final design
Neutral lifted surface `foreground/0.035` on the page, 1px `foreground/0.08` hairline border, 16px radius, 32px vertical margin, `20px 24px` padding (`16px 20px` mobile). Header is a flex row with the 16px / 1.5-stroke semantic icon inline with a 15px/600 title (8px gap); body is 15px sans, 8px below and aligned to the card's padding rather than indented under the icon. No left rule, no tinted fill, no badge. Verified dark/light/mobile; tests 82/82 and build pass.

### Rule
Modern card craft here came from surface subtlety + alignment + whitespace, not decoration. Remove accent bars and colour fills first; keep colour in the smallest semantic carrier (icon).

## 2026-12-21 TOC: match callout card style, one column only

### User direction
"make the 'on this page' section using the same card style" then "dont make it 2 column, make it one column."

### Final design
`.mdx-toc` now matches `.mdx-callout` exactly in card treatment: `foreground/0.035` neutral surface, `foreground/0.08` hairline, 16px radius, `20px 24px` desktop padding (`16px 20px` mobile). Removed the `columns: 2` media query so the nested h2/h3 list reads top-to-bottom in one column on all widths; mobile disclosure still collapses to a 51px card.

### Rule
When aligning a second component to a card style, reuse the exact surface/border/radius/padding tokens; keep its content-specific layout (TOC hierarchy) single-column unless requested otherwise.

## 2026-12-21 Blog typography had odd/fractional sizes -> explicit even-px scale

### User correction
Too many font sizes on the blog page; wanted all sizes even, 15→16, 13→14, and less variety.

### Root cause
Fractional rem sizes from the site's golden-ratio scale leaked into blog UI: base h2 2.618rem (41.89px), h3 1.618rem (25.89px), header logo `text-lg` (25.89px), footer keys `0.65rem` (10.4px), prose 19px tablet step, callout/table 15px, figure caption 13px, code 12.48px, inline code 15.6px, plus floor 12px inside cards.

### Fix
Even-only scale on blog pages: 12 meta/tags/code block/footer dt, 14 TOC/figure caption/inline code in callout+table, 16 callouts/table/inline prose code/UI body, 18 mobile prose/lead, 20 desktop prose/list titles, 24 h3/header logo, 32 MDX h2, 36/48 h1 mobile/desktop. Removed 19px prose breakpoint; code block 12px; inline code base 16px with 14px override inside callout/table. Playwright computed audit on `/blog`, `/blog/example`, `/blog/tag/coding` at 1280 and 390 showed only those 9 sizes, all even integers.

### Rule
Audit computed `font-size` (px) on the real pages, not just CSS declarations: inherited base rules and overridden Tailwind tokens produce odd values. Use explicit even px/rem steps for new blog chrome; avoid fractional rem and extra 1px breakpoints.

## 2026-12-21 Post nav hover background + smooth scrolling

### User direction
Remove the background change when the previous post is hovered; add smooth scrolling, applying Emil animation principles.

### Decisions
- Previous/next post links are `group block p-2` with only `group-hover:underline` on the title; removed `hover:bg`, `transition-colors`, `rounded-xl`. Hover is a frequent list-navigation surface, so an extra background box was decorative noise; underline already signals the link.
- Smooth scrolling uses native CSS `html { scroll-behavior: smooth }` gated inside `@media (prefers-reduced-motion: no-preference)`, with explicit `auto` under `reduce`. No JS scroll hijack (keyboard/wheel unaffected).
- Set `scrollRestorationBehavior: 'instant'` in `createRouter` so only in-page anchors (TOC/heading links) glide; route changes and history restore snap and don't fight view-transition cross-fades.

### Verification
Playwright: `getComputedStyle(html).scrollBehavior` = `smooth` normal / `auto` reduced; TOC click sampled intermediate scrollY normal, instant jump reduced; post-nav hover background stays `rgba(0, 0, 0, 0)` with title underline; route navigation scrolls to 0 immediately.

## 2026-12-21 Desktop reading width: research Medium, then widen to 680px

### Research
Measured Medium articles at 1024/1280/1440: 680px column, 20px/32px Source Serif Pro, letter-spacing -0.06px, ~72 chars/line incl. spaces. Current blog was 608px content (40.5rem wrapper - 2x20px padding), 20px/34px Literata, ~61 chars/line. Literata avg glyph advance 9.64px vs Source Serif Pro 8.63px at 20px, so Medium's column holds ~11% more glyphs per px. Butterick's Practical Typography recommends 45–90 chars incl. spaces; both were valid, and 680px with Literata lands at ~66 (near the comfortable middle).

### Change
Desktop-only at `lg` (64rem): article wrapper `max-w-[40.5rem] lg:max-w-[45rem]`, `.mdx-content` and `.prose-lead` max-width `42.5rem` at `min-width: 64rem`, PageHeader narrow `max-w-[40.5rem] lg:max-w-[45rem]`. Mobile 390 and tablet 768 retain the 38rem/40.5rem measure; all inner groups measured 680px at 1024/1280/1440 (header, lead, TOC, callout, code, nav), no overflow.

### Rule
Take the reason (width) not the whole look (font/leading). Compare character counts, not just container pixels: a wider font changes line length. Scope responsive column changes with the same breakpoint as the prose size.

## 2026-12-21 Removing an MDX post: stale Vitest module cache + decouple tests from demo content

### Issue
After moving `src/content/blog/example.mdx` to the Obsidian vault, `pnpm test` failed in `llms.test.ts` and `postMarkdown.test.ts` with `ENOENT: ... example.mdx` even though `listPosts()` saw only hello-world. Vitest 5's filesystem module cache (`node_modules/.vitest-cache`) held the transformed `import.meta.glob('.../*.mdx')` module list from before the delete. Deleting `node_modules/.vite` alone did not fix it.

### Fix
- `pnpm vitest --clearCache` clears both results cache and fs module cache; tests then 78/78 passed.
- Replaced example-specific assertions with synthetic fixtures/real hello-world coverage: blog navigation uses synthetic posts, tags/navigation tests assert the single real post, TOC covers inline fixture/fences, llms-full asserts hello-world code content, MdxFigure uses a generic sample path.
- Example + `example-code.webp` moved to `~/obsidian-vault/Hermes/Personal Website/Blog Post Template.md` / `example-code.webp`; build output verified 1 post, 3 tag pages, 1 OG image, 11 sitemap routes, `/blog/example` 404.

### Rule
When deleting/renaming files matched by `import.meta.glob` in Vitest, run `pnpm vitest --clearCache` if stale ENOENT errors appear. Keep repo tests on real published content + synthetic fixtures, never on a showcase post that can move out.

## 2026-12-21 R1 audit overrides + stable DigitDemo probability bars

### Issue
`pnpm audit --fix` wrote 23 overlapping overrides into a new `pnpm-workspace.yaml`, several with no upper bound; install then pulled future majors (`js-yaml@5.6.1`, `semver@7.8.6`). Its `rollup` override also left the auto-installed peer at `4.53.3` (audit still high) because `rollup` was not a direct devDependency. Separately, `DigitDemo` conditionally mounted its 10 probability rows only after a prediction, so Clear unmounted them and shifted the page.

### Fix
- Consolidated to 15 bounded overrides (`<next major`) in `pnpm-workspace.yaml` and added `rollup: ^4.59.0` as a devDependency (resolved 4.71.1 with Vite 8.4.5). `pnpm install --frozen-lockfile`, `pnpm audit`, and `pnpm audit --prod` all pass with 0 vulnerabilities; 78/78 tests and `pnpm build` pass.
- `DigitDemo` now renders all 10 rows from `ZERO_PROBABILITIES` in every state; Clear sets `probabilities` to null so existing rows tween to `scaleX(0)` and `0.0%` instead of unmounting. Chromium at 1280 and 390 confirmed 10 bars initial/predicted/cleared, sum ≈100% when predicted, identical section height and row y, 0 page errors.

### Rule
When using `pnpm audit --fix`, bound override outputs to the safe major (`<next`) and verify the resulting lockfile majors. Peer-only packages may need a direct devDependency to move. For repeated result rows, keep the row structure mounted and change values/styles instead of conditionally mounting, especially when a Clear action must not shift layout.

## 2026-12-22 Projects expansion

### Correction
User asked to keep project copy simple and update the Semhas Notifier story without naming the faculty or university (no "Fatisda UNS"), and to keep the hardening/captcha blog link for later.

### Rule
Project descriptions stay plain and focused on the problem and what the app does; avoid campus names, faculty names, and internal system names (SILAT) in public project copy.

## 2026-12-22 Taskbar demo CSS placement + mobile chip grid

### Issue
`TaskbarDemo` is a lazy route chunk. Its stylesheet was imported inside the component, which emitted a separate render-blocking `<link>` for that chunk, so the first paint of `/projects/taskbar-stats` showed an unthemed panel until the CSS arrived. On mobile at Large text, the six appearance themes wrapped 5 + 1 and the lone last chip stretched to full width.

### Fix
- Moved `import './TaskbarDemo.css'` to `src/styles.css`; demo rules now ship in the main CSS bundle already loaded by every page, while the component JS stays lazy. Strips/panels verified present in `index-*.css`.
- Mobile-only `.tbd-theme-field .tbd-chips` uses `grid-template-columns: repeat(3, minmax(0,1fr))`; Style and Accent fields span the panel width (`grid-column: 1 / -1`). Normal and Large text both render 3×2 themes with no overflow.

### Rule
When a lazily loaded component's styles must be correct in the SSR/first paint, import its CSS from the main stylesheet; keep only the JS in the lazy chunk. For a fixed six-chip row inside a narrow panel, prefer an explicit 3-column grid over flex-wrap with growing chips so the last item never stretches alone.

## 2026-12-22 Taskbar demo: hover-first panel and fixed stage

### Issue
The demo opened its panel by default and kept the panel in normal flow above the taskbar. Opening/closing changed the stage height by ~340px and pushed the page, so the mock did not behave like the real floating strip. There was also no cue to hover the closed taskbar.

### Fix
- Stage height is fixed (30rem desktop, 32rem mobile); the panel floats absolutely in a `.tbd-desk` area above the taskbar with a 0.75rem gap. Panel open/closed never changes stage or document height (measured 1280, 390, 320).
- Default state is closed; hovering the strip opens after the configured delay, click pins, clicking a pinned strip closes it, Escape closes. The idle hint sits just above the taskbar with a downward cue and swaps to “Tap the taskbar” under `(hover: none)`.
- Mobile stage height was set by the tallest case (Settings at Large text at 320px), not by the default tab, so the fixed frame fits every tab.

### Rule
When demoing an OS surface, keep the frame fixed and float transient panels above it; reveal-on-hover must never resize the page. Size the fixed frame against the tallest panel state at the narrowest supported width, not the default state.

## 2026-12-22 Capturing a live project screenshot without republishing private names

### Issue
The Semhas Notifier live site is geo-blocked to Indonesia and its UI names the source faculty/system, which must not appear in this public repo's project copy. A normal screenshot would have reintroduced the names.

### Fix
- Captured the live page through an Indonesian HTTP proxy with Playwright, then changed only the offending text nodes in the DOM (subtitle source link, email-label parenthetical) before taking the card screenshot. The rest of the UI is the live layout.
- Composed that card in a browser mock on a solid blue 1200×670 canvas and converted to WebP.

### Rule
For public project imagery, capture the real UI where possible, but sanitize private or disallowed copy in the DOM before capture rather than blurring or cropping it afterward; keep the real layout and styling intact.


## 2026-12-22 Project detail pages needed a reading hierarchy

### Issue
Project pages opened with a large image before their summary, repeated year/platform in a mono eyebrow and a dashed 4-cell metadata table, and used mono uppercase section labels at 10.4–12px alongside 14/16/18/48px sans text. There was no clear reading order: title, metadata, summary, actions, demo, and highlights all competed, and links were underline text with no primary action.

### Fix
- Single vertical flow: breadcrumb → title → 18px summary → 1 primary + outline action buttons → compact inline meta row → hero visual → demo → Highlights (or Herdr mods). Every text block shares the left edge and max 42rem measure; images stretch to the 4xl column.
- Removed all `.mono-label` chrome from the article and the dashed metadata grid. Page chrome is now Plus Jakarta Sans only at 14/16/18/20/24/48; mono inside the interactive demos is product material and stays.
- Highlights became `{ title, text }` rows in a single column; added verified NutriVision and Bangkit facts from README/demo instead of leaving those pages thin.
- Herdr Mods shows both full repo previews as `mods`, each with summary + details, followed by one shared install/license note.

### Rule
A project page should answer in order: what is it → why should I care → what can I do → what does it look like → what are the details. Avoid repeating metadata and keep chrome to one family; reserve the second family for the product UI itself.

### Gotcha
Tailwind v4 `@theme` overrides `text-lg` (25.9px) and `text-xl` (41.9px) in this repo. Use `text-[1.125rem]` for an 18px summary and `text-[1.25rem]` for a 20px subsection heading; `text-2xl` is the normal 24px.

### Follow-up
Keep one content width: the meta divider and all text blocks use the same 4xl column as images (856px desktop / 350px mobile). A narrower text measure is only worth it if reading line length is a bigger problem than the broken right edge; the user chose full width here, so do not add inner max-widths back on project detail pages.
