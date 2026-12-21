#!/usr/bin/env node
// Guards against accidentally publishing secrets or private network details.
// Runs from the repo root. Default scans tracked working-tree files; --staged
// scans the index snapshot so the pre-commit hook checks exactly what is staged.

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname } from 'node:path'

const TEXT_EXTENSIONS = new Set([
  '.cjs', '.css', '.html', '.js', '.json', '.jsx', '.md', '.mjs', '.mts',
  '.py', '.sh', '.ts', '.tsx', '.txt', '.xml', '.yaml', '.yml',
])

const KNOWN_TEXT_FILES = new Set(['Dockerfile', '.npmrc', '.gitignore', '.dockerignore', '.env.example'])
const SECRET_FILE = /(^|\/)(\.env(\..+)?|.*\.(pem|p12|pfx|key)|id_rsa|id_ed25519|.*credential.*|.*secret.*)$/i
const ALLOWED_FILES = new Set(['.env.example'])

const CONTENT_PATTERNS = [
  ['Tailscale CGNAT IPv4', /\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b/],
  ['Tailscale MagicDNS hostname', /\b[a-z0-9][a-z0-9.-]*\.ts\.net\b/i],
  ['Private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/],
  ['OpenAI-style API key', /\bsk-[A-Za-z0-9]{20,}\b/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
]

const MAX_BYTES = 2_000_000
const staged = process.argv.includes('--staged')
const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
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

function readWorkingTree(file) {
  if (!existsSync(file)) return null
  if (statSync(file).size > MAX_BYTES) return null

  const buffer = readFileSync(file)
  if (buffer.includes(0)) return null
  return buffer.toString('utf8')
}

const findings = []

for (const file of tracked) {
  if (SECRET_FILE.test(file) && !ALLOWED_FILES.has(file)) {
    findings.push(`${file}: secret-like filename`)
  }

  if (!TEXT_EXTENSIONS.has(extname(file)) && !KNOWN_TEXT_FILES.has(file)) continue

  const source = staged ? readStaged(file) : readWorkingTree(file)
  if (source === null) continue
  const lines = source.split('\n')

  for (const [label, pattern] of CONTENT_PATTERNS) {
    for (const [index, line] of lines.entries()) {
      if (pattern.test(line)) {
        // Never print the matching value: only the file/line and category.
        findings.push(`${file}:${index + 1}: ${label}`)
      }
    }
  }
}

if (findings.length > 0) {
  console.error('✗ Public-safety check failed:')
  for (const finding of findings) console.error(`  - ${finding}`)
  console.error('\nRemove or replace the value before it is committed. Use a placeholder such as <tailscale-host>.')
  process.exit(1)
}

console.log(`✓ Public-safety check passed (${tracked.length} ${staged ? 'index' : 'tracked'} files)`)
