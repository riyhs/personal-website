#!/usr/bin/env node
// Verifies that the globally installed agent skills this repo needs are present.
// Set SKILLS_HOME to test against a temporary skills directory.

import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const manifestUrl = new URL('../.agents/skills.required.json', import.meta.url)
const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'))
const skills = manifest.skills ?? []

if (!Array.isArray(skills) || skills.length === 0) {
  console.error('✗ No required skills found in .agents/skills.required.json')
  process.exit(1)
}

const invalid = skills.filter(
  (skill) =>
    typeof skill.name !== 'string' ||
    !/^[a-z0-9][a-z0-9-]*$/.test(skill.name) ||
    typeof skill.source !== 'string' ||
    !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(skill.source),
)

if (invalid.length > 0) {
  console.error('✗ Invalid entries in .agents/skills.required.json:')
  for (const skill of invalid) console.error(`  - ${JSON.stringify(skill)}`)
  process.exit(1)
}

const skillsRoot = process.env.SKILLS_HOME || join(homedir(), '.agents', 'skills')
const missing = skills.filter(
  (skill) => !existsSync(join(skillsRoot, skill.name, 'SKILL.md')),
)

if (missing.length > 0) {
  console.error(`✗ Missing ${missing.length} required global skill(s) in ${skillsRoot}:`)
  for (const skill of missing) {
    console.error(`  - ${skill.name}  (${skill.source})`)
  }

  console.error('\nInstall with:')
  for (const skill of missing) {
    console.error(`  npx skills add ${skill.source} -g -y -s ${skill.name}`)
  }
  console.error('\nOr install the whole required set:')
  console.error('  pnpm skills:install')
  console.error('\nThen restart the agent session so pi re-reads the global skill list.')
  process.exit(1)
}

console.log(`✓ All ${skills.length} required global skills found in ${skillsRoot}`)
