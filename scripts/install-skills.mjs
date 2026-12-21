#!/usr/bin/env node
// Installs only the skills listed in .agents/skills.required.json, globally.
// Uses one `npx skills add` per skill so unrelated skills in the same source are not installed.

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const dryRun = process.argv.includes('--dry-run')
const manifest = JSON.parse(
  readFileSync(new URL('../.agents/skills.required.json', import.meta.url), 'utf8'),
)
const skills = manifest.skills ?? []

if (!Array.isArray(skills) || skills.length === 0) {
  console.error('✗ No required skills found in .agents/skills.required.json')
  process.exit(1)
}

for (const skill of skills) {
  const args = [
    '--yes',
    'skills',
    'add',
    skill.source,
    '-g',
    '-y',
    '-s',
    skill.name,
  ]

  if (dryRun) {
    console.log(`npx ${args.join(' ')}`)
    continue
  }

  console.log(`\n→ ${skill.name} (${skill.source})`)
  execFileSync('npx', args, { stdio: 'inherit' })
}

console.log(
  dryRun
    ? `\n✓ Dry run: ${skills.length} install command(s)`
    : `\n✓ Finished installing ${skills.length} required skill(s)`,
)
