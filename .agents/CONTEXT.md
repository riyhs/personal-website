# CONTEXT
> Agent: read at session start, update at session end.

## Project
**Name:** personal-website | **Stack:** TanStack Start + React 19 + Tailwind v4 | **Repo:** riyaldi.dev

## State
**Status:** Repo cleanup + skill bootstrap + public-safety audit complete on `chore/project-cleanup`, based on `main` at `00043a1`; committed in logical commits and ready for review/merge. Local `main` restored at `00043a1`.
**Branch:** chore/project-cleanup | **Repo:** personal-website
**Last completed:** Removed dead scripts/tests/config/assets, repo-local skills, OpenCode config, `WORKFLOW.md` and unused deps; moved sitemap generation before Vite build and untracked it; CI now uses pnpm cache + typecheck + tests; local pre-commit hooks scan staged files for secrets/private data and repo-rule violations; commit-msg rejects co-author trailers; added `.agents/skills.required.json` with `pnpm skills:check` / `pnpm skills:install`; archived/removed 3 unused global skills; redacted Tailscale host details from tracked docs.
**Verified:** Baseline and every phase: `pnpm tsc --noEmit`, 41/41 Vitest tests, production build; sitemap XML valid with all 8 URLs and identical in `public/` and `.output/public/`; CI YAML parsed; Dockerfile check passed; `pnpm skills:check` passes and its missing-skill simulation fails correctly; `pnpm security:check` passes and detects test secrets/private hosts; pre-commit hook blocks a staged fake token even when the working tree is cleaned, and passes the clean staged snapshot; repo-rules rejects forbidden paths, CSS ?url imports, and invalid Tailwind opacity syntax; commit-msg rejects co-author trailers and accepts plain messages; preview on Tailscale `:6677` returned 200 for `/`, `/about`, `/projects`, `/blog`, `/projects/nutrivision`, `/blog/hello-world`, `/sitemap.xml`, `/llms.txt`, `/index.md`, with the served sitemap matching the generated file.
**Preview:** http://<tailscale-host>:6677 (PID 181499, log `/tmp/riy-preview-6677.log`; stop with `kill 181499`).
**In progress:** —
**Next:** User reviews cleanup branch, then merge. Remaining open items: dependency audit (`pnpm audit --prod` reports 22 advisories: 2 critical, 13 high), real-phone check (safe areas, tap feel, status bar), confirm permission to redistribute Bangkit model weights, and TS 7 upgrade when ready. Old Tailscale host/IP strings remain in git history; rewriting history requires a deliberate force-push.

## Blockers
None.

## Branches
| Branch | Path | Status |
|--------|------|--------|
| main | ./ | base at `00043a1`; no cleanup changes |
| chore/project-cleanup | ./ | cleanup phases 1–3 uncommitted |

## Security
- Current tracked tree is clean of detected secrets/private network details. Local hooks in `.githooks/`: `pre-commit` runs `check-public-safety.mjs --staged` + `check-repo-rules.mjs`; `commit-msg` rejects co-author trailers. CI does not run the safety scan.
- `pnpm audit --prod` (2026-12-21): 22 advisories — 2 critical (`vite` dev-server RCE, `seroval`), 13 high, 5 moderate, 2 low. Treat as a separate dependency-update task.
- Public Bangkit weights have no confirmed redistribution license; keep as an open item.
- Git history contains old Tailscale hostname/IP strings from earlier commits; current files use `<tailscale-host>`. History rewrite is intentionally not done.

## Key decisions
> Historical note: rows below about Motion/Framer or OpenCode describe removed stacks/workflows. Current animation is CSS + native view transitions, and OpenCode/WORKFLOW files were removed on 2026-12-21. Use the 2026-12-18 and 2026-12-21 entries.

| Date | Decision | Why |
|------|----------|-----|
| 2026-03-31 | TanStack-only upgrade | Minimize risk for the upgrade pass |
| 2026-03-31 | Deterministic UTC date formatting | Avoid SSR/client locale drift in hydration |
| 2026-03-31 | ScriptOnce for theme bootstrap | Reduce FOUC before hydration |
| 2026-03-31 | ThemeProvider initialState='dark' | Match SSR during hydration, sync from DOM in useEffect |
| 2026-03-31 | Replace `?url` CSS import with side-effect import | `?url` produces different hashes in client vs SSR environments on Linux, causing 404. Side-effect import lets TanStack Start manifest handle `<link>` injection from client bundle |
| 2026-06-01 | Plan -> Build -> Review is default workflow | User wants default OpenCode workflow plus read-only review agent and local markdown memory |
| 2026-06-01 | Karpathy instructions are main personality | User wants this repo's agents to always follow them |
| 2026-06-01 | Disable TanStack router-plugin code-splitter HMR injection | Installed plugin can emit duplicate `const hot` bindings during dev reference compile for blog route; Vite React HMR still handles updates |
| 2026-06-07 | Remove duplicate `routerPlugin()` from vite.config.ts | TanStack Start internally installs router-plugin via `tanStackStartRouter()`; extra `routerPlugin()` injected duplicate `const hot` declarations across all routes |
| 2026-06-07 | Add `notFoundComponent` to root route | TanStack Router warns when unmatched paths trigger `notFoundError` with no component configured; `NotFound` component styled to match site design |
| 2026-06-07 | Extract `getButtonClasses()` helper | Reuse button visual classes across `<Link>` styled as buttons — eliminates invalid HTML (button inside a) nesting |
| 2026-06-07 | `<MotionConfig reducedMotion="user">` in RootDocument | Framer Motion globally respects `prefers-reduced-motion` OS setting — blocks transform animations, preserves opacity |
| 2026-06-07 | Guard TanStack Devtools with `import.meta.env.DEV` | `<TanStackDevtools>` doesn't auto-strip in prod; `<TanStackRouterDevtools>` does. Wrap both to prevent prod bundle bloat |
| 2026-06-07 | Extract `TwitterIcon` shared component | Eliminate duplicate inline SVG across Header and index.tsx; single source of truth |
| 2026-06-07 | Standardize opacity tokens: `text-[rgb(var(--foreground))/N]` | CSS-variable-based tokens are themeable; hardcoded `text-white/N` breaks in light mode |
| 2026-06-07 | Reframe DESIGN.md as current-state inventory | User asked for no suggestions; keep design doc factual and reflective of existing codebase |
| 2026-06-07 | About page uses single-column editorial dossier layout | User disliked left-card/right-main split and wanted no separate identity facts/image block |
| 2026-06-07 | Keep `@tanstack/react-devtools` but remove `@tanstack/devtools-vite` | Preserve development devtools shell while avoiding production `removeDevtoolsOnBuild` transform that broke Router code splitting |
| 2026-08-23 | Match fetchz blur recipe: ≤12px radius on persistent blurred surfaces, tint carries opacity, no Firefox sniffing | Gecko re-filters backdrop every scroll frame; cost scales with radius × area. fetchz.vercel.app proves 12px + translucent fills stays smooth incl. Firefox mobile. Earlier kill-switch approach reverted same day |
| 2026-10-22 | Alpha inside rgb(): `text-[rgb(var(--foreground)/N)]` | Old `rgb(var(--x))/N]` form compiled to invalid CSS; muted text never rendered muted |
| 2026-10-22 | Site container max-w-6xl -> max-w-4xl | Narrow single column per safzan.dev inspiration |
| 2026-10-22 | llms.txt/index.md as TanStack server routes | Built from data modules so they stay in sync; sitemap .mjs script stays plain JS (no TS imports) |
| 2026-10-22 | Hero/llms copy lives in `src/data/profile.ts` | Single source for page and markdown versions |
| 2026-10-22 | TanStack + Vite upgrade follows TanStack's `examples/react/start-basic` at 1.169.3 | Start 1.169 requires Vite 8; Start pins an exact react-router version, so all TanStack packages move together. Official example is the reference config (nitro beta, plugin-react 6, `resolve.tsconfigPaths`) |
| 2026-10-22 | GitHub/LinkedIn icons as local components copied from lucide 0.544 | lucide-react 1.0 removed brand icons; copying the ISC-licensed outline paths keeps the exact look and stroke style of the other icons |
| 2026-10-22 | Only install versions >= 1 day old (motion 14.5.0, not 14.6.0) | Repo intent in `.npmrc` (`minimumReleaseAge: 1d`), which pnpm currently ignores |
| 2026-10-22 | CI on Node 24 | Start needs Node >=22.12, Vitest 5 needs >=22.12; matches Dockerfile |
| 2026-10-23 | (Superseded 2026-10-29 by view transitions) Page fade keyed on leaf match id (`s.matches.at(-1)?.id`), not `location.pathname` | `location` updates on click but the old page stays rendered until an unvisited route's chunk loads, so the old page re-faded and the new one popped in. Match ids change in the same render as the page; leaf `pathname` collides for unknown URLs (root-only match = `/`) |
| 2026-10-28 | Grid hover tint = a 32-element ring buffer, not 2 spans and not one div per cell | 2 spans capped the visible trail at 2 cells (user complaint). One div per cell is 300+ nodes and ~10 KB of SSR HTML. 32 covers any trail that fits on screen (~27 columns at 1280px); past that the ring overwrites the dimmest end |
| 2026-10-28 | Cell tint is a 48x48 element moved with `transform` (replaced the `background-position` tile trick) | The tile trick needs `inset: 0` layers, so 32 of them meant 32 viewport-sized layers to composite. Sized + transformed elements make each fade a compositor-only opacity change on a tiny layer. Positions come from the cached backdrop rect; `cellPosition`/`cellFromPoint` round-trip is unit-tested |
| 2026-10-28 | Fade is `linear` at 1250ms, not `--ease-out` | ease-out is ~85% done at 20% of the duration, so a 1s fade read as a 300ms flick. Linear keeps the trail evenly weighted for the whole duration. User tuned the duration 1000 -> 1500 -> 1250ms |
| 2026-10-28 | Entry ramp 90ms, exit 250ms delay + 1250ms fade | A fast flick crosses a 48px cell in 16-50ms; with a 180ms entry every cell was abandoned at 0.37 opacity and the trail looked washed out. 90ms gets cells to 0.9-0.98 |
| 2026-10-28 | Cache the backdrop rect in a ref instead of calling `getBoundingClientRect()` per pointermove | The handler writes classes and custom properties, so the next read forced a synchronous layout: 428us per cell change. Caching drops it to 22.5us (same as a no-op move) |
| 2026-10-28 | Button transition: one `transition` utility, not three stacked `transition-*` | Each `transition-*` sets `transition-property` and the last wins; computed style proved colours and shadow had none and snapped on hover |
| 2026-10-28 | `--default-transition-timing-function: var(--ease-out)` in `@theme` | The repo curve existed but no utility consumed it; all 12 `transition-colors` sites used Tailwind's default `cubic-bezier(0.4, 0, 0.2, 1)` |
| 2026-10-28 | Theme swap is instant, no colour transition at all | Fading only `body` left surfaces/text snapping mid-swap; transitioning colour on every element measured ~30fps (25 vs 53 frames). One-frame switch is coherent and free |
| 2026-10-28 | Hero grid bends around the cursor (canvas), trail drawn as a warped quad | The tint must share the grid's coordinate space or it drifts off the bend. Rendering both on one canvas was cheaper than warping 32 DOM layers, and lets the cell be the quad between its four bent corners |
| 2026-10-28 | Bend is a Gaussian pull (`e^-(r/R)^2`), not `1/r²` | A 1/r² pull decays as 1/r once multiplied by distance, so the whole viewport slid toward the cursor. Gaussian is flat by three radii out |
| 2026-10-28 | Theme swap blends 250ms via a fixed `body::before` backdrop | Canvas-propagated backgrounds never transition, so the solid backdrop lives on a viewport-sized fixed layer. `--glow-soft` had to be dropped from `body`: the layout wrapper used to cover it, so removing that opaque background exposed it and the dark page turned grey. Animating the full-height wrapper instead cost p95 33ms |
| 2026-10-28 | Colour transitions only on elements that set their own colour | Children that merely inherit end up retargeting the animated parent every frame: 0 cancels after narrowing the list vs hundreds before, and the fade stopped overshooting (last end 271ms vs 795ms) |
| 2026-12-16 | Reading copy uses off-white `--reading-foreground` (222 221 222 dark / 38 38 40 light), not 75% alpha | 75% felt gray; target is ~14.4:1, matching Medium (#e5e5e5 on #171717, 14.2:1) and Material 87% high-emphasis (14.2:1). Headings/links stay full, labels 60%. Applied to blog prose, excerpt, lead, item-text, blockquote, reading lists |
| 2026-10-28 | Dropped `will-change: opacity` from the trail cells | 32 permanently promoted layers for a fade that only runs on hover. Measured neutral (p95 16.8ms either way), so the smaller cost wins |
| 2026-10-29 | Run the Bangkit CNN in the browser (Option A) | No server or API surface; the 83,816 B weight file is fetched only when the demo nears the viewport |
| 2026-10-29 | Pin weights to `AritmaPlay/aritmaplay-ml-api` `model/model.h5` blob `417f9d3…` (sha256 `0d7f329…`) | User asked for that exact file; `scripts/export-digit-model.py` refuses any other checksum |
| 2026-10-29 | Match the app's preprocessing: 6:5 canvas, stroke 55/1080, whole canvas squashed to 48x48 | The model was trained on the app's whole-canvas captures, not cropped/centred digits |
| 2026-10-29 | Parity-test the TS forward pass against Keras 3.5.0 | Catches weight order, flatten order, padding and 1/255 scaling errors |
| 2026-10-29 | Route fade = router view transitions (`defaultViewTransition`), keyed `animate-page-in` removed | Lets a project thumbnail morph into its case-study hero via a shared `view-transition-name`. Root group pinned to 150ms so pointer input isn't blocked for the 400ms morph (briefly 200ms while the bar lost its blur; back to 400ms once the blur fix landed); morph target kept out of the fade-up |
| 2026-10-29 | `post.mdx?frontmatter` resolves to a virtual `\0….mdx.frontmatter.js` id | Eager-globbing the MDX modules put every post body in the home/blog chunks. A static + dynamic import of the same module can't split, so the header needs its own module. `@mdx-js/rollup` strips queries before its extname check, so the id must not end in `.mdx` |
| 2026-10-29 | Post body: loader awaits `loadPostBody`, component falls back to `React.lazy` under `<Suspense>` | Client loaders don't run during hydration; the lazy fallback keeps the server HTML until the chunk arrives (verified with a 1.5s delayed chunk: 0 blank mutations) |
| 2026-10-29 | `LazyMotion strict` + `m`, features in `src/lib/motionFeatures.ts` | Full Motion was ~30% of the entry chunk for one menu animation; entry dropped 32 KB gz |
| 2026-10-29 | Hero grid takes touch: tap + sideways drag, wrapper `touch-pan-y touch-pinch-zoom` | Mobile visitors saw a static grid. `pan-y` keeps vertical scroll (pointercancel releases the grid); `pinch-zoom` keeps zoom |
| 2026-12-15 | Blog prose: Literata 18/19/20px, line-height 1.7, 38rem measure, body text at 0.75 alpha | Serif body needs a narrower measure than the old 768px sans column; 38rem gives ~65 CPL at 20px (avg glyph 9.34px). `65ch` would be ~80 CPL because Literata's `0` is 24% wider than its average glyph. 0.75 alpha measures 10.6:1 dark / 9.2:1 light, both AAA |
| 2026-10-29 | Theme swap duration 500ms -> 750ms, `ease` curve unchanged | `ease` does ~80% of the change by half the stated time, so 500ms read as ~250ms. Tried an 800ms ease-in-out, but the user chose the original curve with only a longer duration |
| 2026-10-29 | Mobile menu closes instantly on nav-link clicks (`skipExit`); X keeps the 200ms exit | The router captures view transitions after loaders (~150ms), while Motion's 200ms menu close was still running; the `site-header` snapshot froze the partly-open bar for 400ms. Settling it in the click handler makes the captured bar 73px without losing the X animation |
| 2026-12-18 | Route view transition owns page changes; only home hero has a 450ms/16px rise on first client mount | 600ms PageHeader/Section entrances stacked with every view transition and delayed project/blog copy to 600–800ms; at capture time `animation-fill-mode: both` left the new snapshot at opacity 0 |
| 2026-12-18 | Tailscale previews always use port 6677, and preview servers are stopped after merging to main | User rule: browsers block 6666 as an unsafe port, so 6677 is the canonical preview URL; leaving preview processes running after the merge is unwanted |
| 2026-12-18 | Removed Motion runtime; mobile menu uses CSS `clip-path` (natural-height bar, 200ms) + opacity with `Header` presence state | `height: auto` animated layout every frame; no per-route entrance meant MotionConfig/lazy chunk were no longer needed. `clip-path` final inset is negative (`-130px`) so the outward box-shadow stays unclipped |
| 2026-12-18 | Grid bend smoothing is time-based (`1 - (1 - 0.18)^(dt / 16.67)`, dt clamped 50ms) | Fixed per-frame `EASE` moved twice as fast at 120Hz and lagged under load |
| 2026-12-18 | Canvas grid tokens tween over 750ms `ease` on theme change | Canvas `MutationObserver` snapped `--foreground`/`--grid-hover` while DOM colours blended over 750ms |
| 2026-12-18 | View-transition durations left unchanged: root 150ms, named groups 400ms | The audit suspected `::view-transition-group(*)` was overriding root to 400ms, but HEAD measured 150ms root in Chromium and Firefox (`root` named selector outranks `*`); corrected the comment/docs rather than keeping a no-op fix |
| 2026-12-18 | Header icon swaps use 150ms opacity+rotate; icon buttons share `active:scale-[0.97]`; DigitDemo bars use `transform: scaleX()` + `@starting-style` | Keeps trigger feedback consistent with `Button` and avoids binary icon snaps / layout width animation; reduced motion keeps fades, drops rotation and bar tweens |
| 2026-12-18 | Mobile platform layer: viewport-fit=cover + safe-area vars driving header height/row/menu clip/404 and body side padding; tap highlight off; touch-action manipulation; controls non-selectable; link active opacity; dynamic theme-color meta and manifest aligned | Removes mobile-web tells without JS device sniffing; safe-area vars give the sticky header and menu clip one source of truth and allow simulated-notch testing. Hover was already gated by Tailwind v4 `@media (hover: hover)`; grid/canvas already set touch actions; site uses `100svh`, has no inputs, and keeps pull-to-refresh for document reading |
| 2026-12-21 | Removed repo-local skills and `skills-lock.json`; skills are global in `~/.agents/skills` | Single source of truth on this machine; other machines install with `npx skills add ... -g -y` / `npx skills update`. Repo copies were stale and duplicated 7 global skills |
| 2026-12-21 | Deleted OpenCode config, `WORKFLOW.md`, Playwright e2e setup, worktree PowerShell scripts, dead scaffold assets and unused deps | These were never used in the last 2 months of pi sessions; they added dead instructions, broken test entry points and ~500 KB of noise |
| 2026-12-21 | Generate sitemap before `vite build` and keep `public/sitemap.xml` untracked/ignored | Vite copies `public/` into `.output/public` at build time; generating afterwards left the served sitemap stale. Deterministic frontmatter dates also stop the build/dirty-tree dance |
| 2026-12-21 | CI uses `pnpm/action-setup` + pnpm cache and runs `tsc` + tests before build | `package-lock.json` was stale and `cache: npm` contradicted the pnpm lockfile; typecheck/tests are fast and were already the local gate |
| 2026-12-21 | Added `.agents/skills.required.json`, `pnpm skills:check`, `pnpm skills:install`; removed `animate-expo`, `write-swift`, `vastai-sdk` globally | New machines now fail fast with exact `npx skills add ... -s <skill>` commands; the three removed skills had no usage evidence across 94 sessions and no active project fit |
| 2026-12-21 | Added `pnpm security:check` + local pre-commit hook; removed CI scan; redacted Tailscale host/IP from current docs | Repo is public; CI catches a leak only after the commit exists. The hook checks the staged index before commit; history still needs a deliberate rewrite if old host names must disappear |
| 2026-12-21 | Deferred dependency remediation after `pnpm audit --prod` | 22 advisories including critical `vite`/`seroval`; upgrades need a dedicated pass and full build/browser verification |
| 2026-12-21 | Added repo-rules pre-commit check (forbidden paths, CSS ?url imports, invalid Tailwind opacity syntax) and commit-msg co-author guard | Exact, cheap repo rules gate before commit; AST/style checks skipped to avoid false positives |
| 2026-12-21 | Committed cleanup in logical commits: security redaction, dead tooling cleanup, build/CI, skills, security hooks, docs | Reviewable history per intention; plain messages with no co-author trailers |

---
_Updated: 2026-12-21
