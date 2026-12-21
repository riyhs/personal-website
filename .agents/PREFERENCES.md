# Preferences

- Use `.github/instructions/karpathy.instructions.md` as main engineering personality.
- Default workflow: Plan -> Build -> Verify -> Review.
- Self-review non-trivial changes before completing; this repo has no separate reviewer agent or subagents.
- Keep persistent project memory in local markdown files under `.agents/`.
- Prefer minimal diffs and direct fixes over broad rewrites.
- Preserve current codebase style unless user asks for redesign.
- Never add a `Co-Authored-By` (or any co-author) trailer to commits.
- Tailscale previews always use port `6677` (`http://<tailscale-host>:6677`), never `6666` — browsers block 6666 as an unsafe port.
- Stop preview servers after merging to `main`; do not leave preview processes running.
- Skills live globally in `~/.agents/skills`, never vendored in the repo. Run `pnpm skills:check` at session start; install missing skills with `pnpm skills:install` and restart the session.
- Local Git hooks gate staged changes: `.githooks/pre-commit` checks public safety + repo rules, and `.githooks/commit-msg` rejects co-author trailers. Enable once with `git config core.hooksPath .githooks`. Run `pnpm security:check` / `pnpm rules:check` manually if needed. Never commit secrets or private hostnames/IPs to this public repo.
