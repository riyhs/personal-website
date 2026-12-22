import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { featuredProjects, spotlightProjects } from './projects'

const DEMO_TYPES = new Set(['digit', 'taskbar'])

describe('project catalogue', () => {
  it('has unique slugs, titles, and thumbnails that exist on disk', () => {
    const slugs = new Set<string>()
    for (const project of spotlightProjects) {
      expect(slugs.has(project.slug)).toBe(false)
      slugs.add(project.slug)

      expect(project.title.trim().length).toBeGreaterThan(0)
      expect(project.description.trim().length).toBeGreaterThan(0)
      expect(project.stack.length).toBeGreaterThan(0)
      expect(project.thumbnail.startsWith('/img/projects/')).toBe(true)
      expect(existsSync(join(process.cwd(), 'public', project.thumbnail))).toBe(true)
      expect(project.links.length).toBeGreaterThan(0)
      for (const link of project.links) {
        expect(link.href.startsWith('https://')).toBe(true)
      }
    }
  })

  it('only references known demo components', () => {
    for (const project of spotlightProjects) {
      if (project.demo === undefined) continue
      expect(DEMO_TYPES.has(project.demo)).toBe(true)
    }
    const taskbar = spotlightProjects.find((project) => project.slug === 'taskbar-stats')
    expect(taskbar?.demo).toBe('taskbar')
  })

  it('lists the new 2025-2026 work alongside the earlier projects', () => {
    const slugs = spotlightProjects.map((project) => project.slug)
    expect(slugs).toEqual([
      'taskbar-stats',
      'herdr-mods',
      'semhas-notifier',
      'digital-attendance',
      'nutrivision',
      'bangkit-ml-capstone',
      'pingfest-2023',
    ])
  })

  it('keeps the home page selection to featured projects', () => {
    expect(featuredProjects.map((project) => project.slug)).toEqual([
      'taskbar-stats',
      'nutrivision',
      'bangkit-ml-capstone',
      'pingfest-2023',
    ])
    expect(featuredProjects.length).toBeLessThan(spotlightProjects.length)
  })
})
