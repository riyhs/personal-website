# Personal Website — riyaldi.dev

A modern personal portfolio website built with TanStack Start, React 19, and Tailwind CSS v4.

## Tech Stack

- **Framework:** TanStack Start (SSR via Nitro)
- **Routing:** TanStack Router (file-based)
- **UI:** React 19 + CSS animations + native view transitions
- **Styling:** Tailwind CSS v4 (CSS-first config via `@theme`)
- **Content:** MDX blog posts with Shiki syntax highlighting
- **Icons:** Lucide React (GitHub/LinkedIn marks are local components; Lucide 1.x dropped brand icons)
- **Package Manager:** pnpm 10.20.0
- **Runtime:** Node 24
- **TypeScript:** Strict mode, ES2022 target
- **Testing:** Vitest + Testing Library
- **Deploy:** Docker → Dokploy (GHCR)

## Project Structure

```
src/
├── routes/              # TanStack file-based routes
│   ├── __root.tsx       # Root layout
│   ├── index.tsx        # Home page
│   ├── about.tsx        # About page
│   ├── blog.tsx         # Blog index
│   ├── blog_.$slug.tsx  # Blog post
│   ├── projects.tsx     # Projects index
│   ├── projects_.$slug.tsx # Project case study
│   ├── index[.]md.ts    # Markdown home for AI readers
│   └── llms[.]txt.ts    # llms.txt route
├── components/          # Shared components
│   ├── ui/              # Button + brand icons
│   ├── AppDevtools.tsx
│   ├── DigitDemo.tsx
│   ├── Footer.tsx
│   ├── GridBackdrop.tsx
│   ├── Header.tsx
│   ├── NotFound.tsx
│   ├── PageHeader.tsx
│   ├── Section.tsx
│   └── ThemeProvider.tsx
├── content/blog/        # MDX blog posts with frontmatter
├── data/                # Static typed data
│   ├── profile.ts
│   ├── projects.ts
│   ├── experience.ts
│   └── stack.ts
├── lib/                 # Utilities
│   ├── utils.ts         # cn() helper (clsx + tailwind-merge)
│   ├── posts.ts         # MDX post loader
│   ├── date.ts          # Date formatting
│   ├── grid.ts          # Hero grid math
│   ├── digitInput.ts    # Digit demo preprocessing
│   ├── digitModel.ts    # Browser CNN forward pass
│   └── llms.ts          # llms.txt/index.md content
├── types/               # Ambient type declarations
├── router.tsx           # Router factory
└── styles.css           # Tailwind v4 + design tokens
```

## Getting Started

### Prerequisites

- Node.js 24+
- pnpm 10+
- Global agent skills: run `pnpm skills:check`; install missing skills with `pnpm skills:install` and restart the agent session.

### Installation

```bash
pnpm install
git config core.hooksPath .githooks
```

That last command enables the local Git hooks once per clone: staged public-safety scan, repo-rules check, and co-author trailer guard.

### Development

```bash
pnpm dev
```

Starts the dev server on `http://localhost:3000`.

## Scripts

| Command                  | Description                             |
| ------------------------ | --------------------------------------- |
| `pnpm dev`               | Dev server on port 3000 (SSR via Nitro) |
| `pnpm build`             | Generate sitemap, then production build |
| `pnpm build:only`        | Vite build only (no sitemap)            |
| `pnpm sitemap`           | Generate sitemap only                   |
| `pnpm serve`             | Preview production build                |
| `pnpm test`              | Run Vitest tests                        |
| `pnpm vitest run <file>` | Run single test file                    |
| `pnpm vitest --watch`    | Watch mode                              |
| `pnpm tsc --noEmit`      | Type-check only                         |
| `pnpm skills:check`      | Verify required global agent skills     |
| `pnpm skills:install`    | Install required global skills          |
| `pnpm security:check`    | Scan tracked files for secrets/private data (pre-commit scans staged files) |
| `pnpm rules:check`       | Check staged changes against repo rules |

## Testing

Tests use Vitest with jsdom environment and Testing Library. Test files are co-located next to source files (`module.test.ts` / `module.test.tsx`).

```bash
pnpm test              # Run all tests
pnpm vitest run src/lib/posts.test  # Run single test
```

## Styling

Tailwind CSS v4 is configured via `src/styles.css` using `@import "tailwindcss"` and `@theme` blocks — no `tailwind.config.js` required.

- **Design tokens:** Defined in `@theme` (fonts, type scale, radius, shadows)
- **Color system:** CSS vars as RGB channels: `--background: 9 9 11`
- **Custom layers:** `@layer base`, `@layer components` (glass-panel, glow-card), `@layer utilities`
- **Themes:** dark and light via `[data-theme="light"]`; toggle in the header

## Routing

File-based routing via TanStack Router in `src/routes/`:

- `createFileRoute` for page routes
- `head()` for per-route meta tags and canonical links
- `loader()` for server-side data fetching (SSR)
- `<Outlet />` in `__root.tsx` for layout content

## Content

Blog posts are MDX files in `src/content/blog/` with frontmatter metadata. The MDX pipeline uses:

- `@mdx-js/rollup` for compilation
- `remark-frontmatter` for frontmatter parsing
- custom `mdxFrontmatter` plugin in `vite.config.ts` for YAML-only post headers
- Shiki for code syntax highlighting

## Docker

Multi-stage Docker build for production deployment:

```bash
docker build -t personal-website .
docker run -p 3000:3000 personal-website
```

Built image served via `.output/server/index.mjs` with health checks on port 3000.

## Path Aliases

`@/*` maps to `./src/*` — use for internal imports:

```tsx
import { cn } from "@/lib/utils";
import { Header } from "@/components/Header";
```
