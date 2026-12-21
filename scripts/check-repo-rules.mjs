#!/usr/bin/env node
// Local pre-commit guard for repo rules that are cheap and unambiguous:
// forbidden staged paths, CSS ?url imports, and invalid Tailwind opacity syntax.

import { execFileSync } from 'node:child_process'
import { extname } from 'node:path'

const MAX_BYTES = 2_000_000
const TEXT_EXTENSIONS = new Set(['.cjs', '.css', '.js', '.jsx', '.mjs', '.mts', '.ts', '.tsx'])
const CODE_EXTENSIONS = new Set(['.cjs', '.js', '.jsx', '.mjs', '.mts', '.ts', '.tsx'])

const FORBIDDEN_PATH_PATTERNS = [
  [/^\.agents\/skills(?:\/|$)/, '.agents/skills/ is vendored; skills live globally in ~/.agents/skills'],
  [/^skills-lock\.json$/, 'skills-lock.json must not be tracked'],
  [/^package-lock\.json$/, 'package-lock.json must not be tracked; this repo uses pnpm'],
  [/^yarn\.lock$/, 'yarn.lock must not be tracked; this repo uses pnpm'],
  [/^public\/sitemap\.xml$/, 'public/sitemap.xml is generated and must stay untracked'],
  [/^vitest\.config\.(?:js|mjs|cjs|ts|mts)$/, 'vitest.config.* must not be added; Vitest inherits vite.config.ts'],
  [/^(?:.*\/)?tailwind\.config\.(?:js|cjs|mjs|ts)$/, 'tailwind.config.* must not be added; Tailwind v4 uses src/styles.css'],
]

const CONTENT_RULES = [
  [
    'CSS ?url import',
    /(?:\bimport|\bexport)\b[^\n]*['"][^'"]*\.css\?url['"]/,
    CODE_EXTENSIONS,
  ],
  [
    'Invalid Tailwind opacity syntax (alpha must be inside rgb())',
    /\[rgb\(var\(--[a-z0-9-]+\)\)\//i,
    TEXT_EXTENSIONS,
  ],
]

const staged = execFileSync('git', ['diff', '--cached', '--name-only', '-z', '--diff-filter=ACMR', '--no-renames'], {
  encoding: 'utf8',
})
  .split('\0')
  .filter(Boolean)

function readStaged(file) {
  try {
    const size = Number(execFileSync('git', ['cat-file', '-s', `:${file}`], { encoding: 'utf8' }).trim())
    if (size > MAX_BYTES) return null

    const buffer = execFileSync('git', ['cat-file', 'blob', `:${file}`], { maxBuffer: MAX_BYTES * 2 })
    if (buffer.includes(0)) return null
    return buffer.toString('utf8')
  } catch {
    return null
  }
}

const findings = []

for (const file of staged) {
  for (const [pattern, message] of FORBIDDEN_PATH_PATTERNS) {
    if (pattern.test(file)) findings.push(`${file}: ${message}`)
  }

  const extension = extname(file)
  const applicable = CONTENT_RULES.filter(([, , extensions]) => extensions.has(extension))
  if (applicable.length === 0) continue

  const source = readStaged(file)
  if (source === null) continue
  const lines = source.split('\n')

  for (const [label, pattern] of applicable) {
    for (const [index, line] of lines.entries()) {
      if (pattern.test(line)) findings.push(`${file}:${index + 1}: ${label}`)
    }
  }
}

if (findings.length > 0) {
  console.error('✗ Repo-rules check failed:')
  for (const finding of findings) console.error(`  - ${finding}`)
  console.error('\nFix the staged change before committing.')
  process.exit(1)
}

console.log(`✓ Repo-rules check passed (${staged.length} staged files)`)
