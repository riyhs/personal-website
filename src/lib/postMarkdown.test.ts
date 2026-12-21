import { describe, expect, it } from 'vitest'

import { buildPostMarkdown } from './postMarkdown'

describe('buildPostMarkdown', () => {
  it('renders plain markdown with title, metadata and body', () => {
    const markdown = buildPostMarkdown('hello-world')
    expect(markdown).toBeDefined()
    expect(markdown?.startsWith('# Hello World\n\n')).toBe(true)
    expect(markdown).toContain('> A quick introduction')
    expect(markdown).toContain('2025-11-22 · 2 min read · #general #life #coding')
    expect(markdown).toContain('```c++')
    expect(markdown).not.toContain('title:')
  })

  it('returns undefined for an unknown slug', () => {
    expect(buildPostMarkdown('missing')).toBeUndefined()
  })
})
