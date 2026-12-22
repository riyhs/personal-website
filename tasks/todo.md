# TODO

> Current tasks. Agent marks [x] as done. Plan -> Build -> Verify -> Review is the master workflow.
> Every item from the blog review is tracked here so nothing is lost.

## ACTIVE

### Projects expansion (merged to `main`)

- [x] P1. Thumbnails (1200×670 webp) in `public/img/projects/`: `TaskbarStats` (demo.gif frame with Overview + taskbar), `HerdrMods` (tool-rail `preview.png` crop), generated covers for `SemhasNotifier` and `DigitalAttendance`
- [x] P2. Project data: add `featured` flag (home keeps existing three + Taskbar Stats; `/projects` lists all 7), add `taskbar-stats` (2026), `herdr-mods` (2026), `semhas-notifier` (2025), `digital-attendance` (2025); `llms.txt`/`index.md` follow from data
- [x] P3. Taskbar Stats detail page + `TaskbarDemo` (lazy chunk): mock Windows taskbar strip, floating panel with Overview / Pomodoro / Todo / Settings / Appearance, live synthetic sensors, working Pomodoro, todo CRUD, widget/GPU/refresh/position toggles, theme/style/accent/text-size/strip-surface controls, hover-peek + click-pin, reduced-motion and a11y tab semantics
- [x] P4. Tests: `src/lib/taskbarDemo.test.ts` (sample tick, meters, pomodoro, pagination, clamping) + `src/data/projects.test.ts` (unique slugs, demo + thumbnail paths, featured subset)
- [x] P5. Verify: `pnpm tsc --noEmit`, `pnpm test`, `pnpm build`, Playwright at 1280/390 across all five tabs + light/dark site theme + reduced motion; preview on `:6677`
- [x] P6. Update `.agents/CONTEXT.md` + this file; confirm no stray root files
- [x] P8. Taskbar demo follows the real strip: fixed stage height (30rem desktop / 32rem mobile), panel closed by default, opens on hover or tap with a hint above the taskbar; verified no stage/page layout shift at 1280/390/320 and all tabs fit at Large text
- [x] P9. Semhas Notifier highlight replaced with a live-UI screenshot in a browser mock on solid blue (1200×670), captured through an Indonesian proxy; source-site names removed from the captured copy to keep the no-names rule
- [x] P11. Project detail page UX pass: single-column reading flow (breadcrumb → title → summary → action buttons → compact meta → hero → details/demo); removed the mono-label chrome and dashed metadata grid, reduced page type to Plus Jakarta Sans 14/16/18/20/24/48, turned highlights into title + text rows, added verified highlights for NutriVision and Bangkit, and aligned demo section chrome with the page; meta divider and all text/copy blocks now share the full 4xl content width
- [x] P12. Herdr Mods detail page shows both repos' full preview images (1600×1000 WebP) on one page, each with a summary and four explained details, plus a shared install and license note
- [ ] P13. Optional: replace the Herdr Mods card thumbnail (currently tool-rail only) with a two-mod composite for home and `/projects`
- [ ] P10. Digital Attendance has no live URL; optional UI capture by running the stack locally if a screenshot-based cover is wanted
- [ ] P7. Publish the Semhas hardening write-up as a blog post when the report arrives, then link it from the project description (user supplies the attack report)

Merged to `main` and pushed — 7 project entries, Taskbar Stats demo, project-detail UX pass, Herdr double previews, Docker workspace-overrides fix (preview `:6677` stopped)

Merged to `main` and pushed — blog Shiki / SEO / MDX improvements + completion pass + R1 audit + R3 confirmation + Bangkit demo layout fix (preview `:6677` stopped; example template lives in Obsidian vault, not the repo)

### Shiki + code blocks

- [x] 1. Bump `@shikijs/rehype` to `4.6.1` (allowed by 1-day rule) and add `@shikijs/transformers@4.6.1`
- [x] 2. Shiki config: lazy-load any explicitly stated fence language (`langs: []` + `lazy: true`), `defaultLanguage`/`fallbackLanguage: 'text'` + `onFallback` warning, `addLanguageClass`, inline code `{:lang}`
- [x] 3. Dual light/dark Shiki themes (`github-light-default` / `github-dark-default`, `defaultColor: 'light-dark()'`) + clean `.mdx-content` CSS so light mode works
- [x] 4. Transformers: meta highlight/words, notation diff/highlight/focus/error/word highlight, custom meta title/language attributes; CSS for all
- [x] 5. Code block UI: title/language bar + copy button via MDX `pre` component; verify keyboard/click copy
- [x] 6. JetBrains Mono: add `@fontsource/jetbrains-mono` (400/700 latin), put it first in `--font-mono`, remove hardcoded Monaco in `.mdx-content pre code`; verify computed font

### SEO / discovery

- [x] 7. BlogPosting JSON-LD enriched (`image`, `url`, `dateModified` from optional `updated`, `inLanguage`, `isPartOf` Blog, author `@id`, publisher logo) + `BreadcrumbList` + `/blog` Blog schema
- [x] 8. Article OG/Twitter meta: `article:published_time`, `article:author`, `article:tag`, `og:image:width/height/type`, per-post `twitter:image:alt`
- [x] 9. RSS feed `/rss.xml` route + `buildRssFeed` helper + root `<link rel="alternate">` + tests
- [x] 10. Frontmatter validation + optional `updated` + `readingTime` fallback in `mdxFrontmatter` plugin; tests
- [x] 11. Add per-post Markdown endpoint (`/blog/<slug>.md`) + link from `llms.txt`/`index.md` if practical now

### MDX / content / DX

- [x] 12. `remark-gfm`, `rehype-slug`, `rehype-autolink-headings` + heading anchor CSS
- [x] 13. MDX external-link component (`rel="noreferrer"`, `target="_blank"`) wired through MDX components
- [x] 14. Blog index empty state when there are 0 posts
- [x] 15. Tests: feed, SEO helper/schema, frontmatter validation, code block rendering; full typecheck/build/preview verification
- [x] 16. Update `.agents/CONTEXT.md` and `.agents/lessons.md` (if corrections); preview running on `:6677` for review
- [x] 17. Unslop polish pass on the new blog chrome: quiet neutral callout cards: hairline border, 16px radius, icon inline with title, semantic colour only on icon (no left rule or tint), TOC card matching callouts (one column, collapsible mobile), 12/16px radii + 4px spacing, 32px copy control, quiet related list deduped from adjacent posts, tag archive copy/self-link fixes, code block 12.48px and inline code ~15.6px (12px floor)
- [x] 18. Even-px blog typography pass: 15→16, 13→14, 12.48→12, 15.6→16, 41.89/25.89 headings→32/24, prose 19px removed, code inline 14px inside callouts/tables, header wordmark 24px, footer keys 12px; unique rendered sizes 12/14/16/18/20/24/32/36/48 only
- [x] 19. Blog interactions polish: removed hover background from previous/next post links (underline title remains); added reduced-motion-aware smooth scrolling for in-page anchors (TOC/headings) while router route/restoration scrolls stay instant (`scrollRestorationBehavior: 'instant'`)
- [x] 20. Desktop reading-column width: studied Medium (680px / 20px Source Serif Pro / 32px leading; ~72 chars) vs blog (608px / 20px Literata / 34px; ~61 chars); widened desktop-only at `lg` to 680px content (`max-w-[45rem]` wrapper, `42.5rem` prose/lead, matching PageHeader axis); measured ~66 CPL at 1024/1280/1440, mobile 390 and tablet 768 unchanged at 350/608
- [x] 21. Moved the MDX example post + credited image out of the repo to Obsidian (`~/obsidian-vault/Hermes/Personal Website/Blog Post Template.md` + `example-code.webp`); updated tests to use real hello-world/synthetic fixtures; build now has 1 post, 3 tag pages, 11 sitemap routes, 78 tests

- [x] 22. Reviewed final preview on `:6677`, merged `feat/blog-shiki-seo` to `main`, pushed `origin/main`, and stopped the preview server (PID 1545005; port 6677 closed)
- [x] 23. Bangkit ML demo: keep all 10 prediction bars mounted in every state; Clear resets values to 0.0% and re-zeroes bars instead of unmounting rows (desktop 1280 + mobile 390 section height/row positions stable)

### Tracked follow-ups (not blocking this pass)

- [x] F1. Per-post OG images (build-time 1200x630 cards via `scripts/generate-og-images.mjs`, wired into meta/JSON-LD and ignored under `public/og/`)
- [x] F2. Tag pages (`/blog/tag/$tag`), clickable tag links on list/post pages, sitemap entries, `CollectionPage`/`ItemList` schema
- [x] F3. `llms-full.txt` with full post text + link from `llms.txt` and tests
- [x] F4. MDX `<Callout>` types, `<Figure>` with Medium-style credit links, responsive `<MdxTable>` wrapper, example image asset with credit
- [x] F5. Build-time table of contents from headings (`?toc` plugin, `github-slugger` ids matching `rehype-slug`), shown for posts with 3+ headings
- [x] F6. Previous/next navigation and related posts by shared tags, plus tests
- [ ] F7. Upgrade Shiki to `4.7.0` after the 1-day release-age window (published 2026-12-21 02:31 UTC; blocked until 2026-12-22 02:31 UTC by `.npmrc` `minimumReleaseAge: 1d`)
- [x] F8a. Optional: line numbers per code block via fence meta `showLineNumbers` + CSS gutter (copy stays clean)
- [ ] F8b. Optional: Twoslash for TS posts (deferred; would add `@shikijs/twoslash` + Twoslash CSS/popups)
- [x] F9. Removed unreferenced emitted fonts by lazy-loading `AppDevtools` only when `import.meta.env.DEV` (clean `.output` verified no `Inter-latin`/`BricolageGrotesque`)

### Existing repo follow-ups still open

- [x] R1. Dependency audit follow-up: replaced 22 advisory findings with 15 bounded `pnpm-workspace.yaml` overrides + direct `rollup` devDependency (`^4.59.0`); `pnpm audit` and `pnpm audit --prod` both 0 vulnerabilities, `pnpm install --frozen-lockfile`/78 tests/build pass (Vite 8.4.5, Rollup 4.71.1)
- [ ] R2. Real-phone check (safe areas in standalone Safari, tap/highlight feel, status bar colour) via Tailscale `:6677`
- [x] R3. Confirmed team permission to redistribute the Bangkit model weights (AritmaPlay repos have no LICENSE; explicit permission recorded, pinned weights remain bundled)

## DONE

- [x] Repo cleanup audit: removed unused scripts, tests, config, assets, dependencies and stale agent/rule docs
- [x] Sitemap build correctness: generated before Vite, deterministic lastmod, untracked from git
- [x] CI: pnpm cache, typecheck, tests, production build; public-safety moved to local pre-commit
- [x] Global skill bootstrap: required manifest + `npx skills` install/check workflow
- [x] Local Git hooks: staged public-safety scan, repo-rules checks, co-author trailer guard
- [x] Cleanup committed in logical commits on `chore/project-cleanup` (merged into `main` before this branch)
- [x] Preview workflow recorded on Tailscale `:6677` (never `:6666`)
