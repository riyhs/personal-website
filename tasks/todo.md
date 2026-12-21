# TODO

> Current tasks. Agent marks [x] as done. Plan -> Build -> Verify -> Review is the master workflow.

## ACTIVE

Branch: `chore/project-cleanup` — repo cleanup, skill bootstrap, public-safety audit

- [x] 1. Phase 1: remove dead scripts/tests/config/assets, repo-local skills, unused deps; keep `@playwright/test` for ad-hoc browser checks
- [x] 2. Phase 2: generate sitemap before Vite build, untrack/ignore it, make lastmod deterministic; update CI/Docker; prune merged branches
- [x] 3. Phase 3: delete OpenCode config + `WORKFLOW.md`; align `AGENTS.md`, `.agents/PREFERENCES.md`, `README.md`, `CONTEXT.md`, `lessons.md` with current workflow
- [x] 4. Add `.agents/skills.required.json` + `pnpm skills:check` / `pnpm skills:install`; test missing/all-present cases
- [x] 5. Audit global skills; archive/remove `animate-expo`, `write-swift`, `vastai-sdk`; keep `ask-sonner` because Sonner is used in lab/studio and takodam
- [x] 6. Add `pnpm security:check` + local pre-commit hook; remove CI scan; redact Tailscale host details; verify staged secret detection in temp repo
- [x] 7. Add repo-rules pre-commit checks + commit-msg co-author guard; verify forbidden path, CSS/Tailwind, and commit-message cases
- [ ] 8. User review and merge cleanup branch (commits created)
- [ ] 9. Dependency audit follow-up (`pnpm audit --prod`: 2 critical, 13 high, 5 moderate, 2 low)
- [ ] 10. Real-phone check (safe areas in standalone Safari, tap/highlight feel, status bar colour) via Tailscale `:6677`
- [ ] 11. Confirm team permission to redistribute the Bangkit model weights (AritmaPlay repos have no LICENSE)
- [x] 12. Final preview running on Tailscale `:6677`; all core routes + sitemap verified (200)

## DONE

- [x] Repo cleanup audit: removed unused scripts, tests, config, assets, dependencies and stale agent/rule docs
- [x] Sitemap build correctness: generated before Vite, deterministic lastmod, untracked from git
- [x] CI: pnpm cache, typecheck, tests, production build; public-safety moved to local pre-commit
- [x] Global skill bootstrap: required manifest + `npx skills` install/check workflow
- [x] Local Git hooks: staged public-safety scan, repo-rules checks, co-author trailer guard
- [x] Cleanup committed in logical commits on `chore/project-cleanup`
- [x] Preview workflow recorded on Tailscale `:6677` (never `:6666`)
