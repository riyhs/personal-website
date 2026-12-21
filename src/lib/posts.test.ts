import { describe, expect, it } from 'vitest'

import {
  findPostBySlug,
  getPostBody,
  listPosts,
  loadPostBody,
  validateBlogFrontmatter,
} from './posts'

describe('posts', () => {
  it('lists posts from their frontmatter alone, newest first', () => {
    const posts = listPosts()
    expect(posts.length).toBeGreaterThan(0)
    for (const post of posts) {
      expect(Object.keys(post).sort()).toEqual(['frontmatter', 'slug', 'toc'])
      expect(post.frontmatter.title).toBeTypeOf('string')
      expect(Array.isArray(post.frontmatter.tags)).toBe(true)
      expect(Array.isArray(post.toc)).toBe(true)
    }
    const dates = posts.map((post) => new Date(post.frontmatter.date).getTime())
    expect(dates).toEqual([...dates].sort((a, b) => b - a))
  })

  it('parses the YAML header of hello-world', () => {
    expect(findPostBySlug('hello-world')?.frontmatter).toMatchObject({
      title: 'Hello World',
      date: '2025-11-22',
      tags: ['general', 'life', 'coding'],
      readingTime: '2 min read',
    })
  })

  // A cold first run compiles the MDX body with Shiki, which measured ~6s once
  it('returns the loaded body once a loader has fetched it', { timeout: 20_000 }, async () => {
    await loadPostBody('hello-world')
    const body = getPostBody('hello-world')
    expect(body).toBeTypeOf('function')
    // The real MDX component, not the lazy wrapper used during hydration
    expect((body as { $$typeof?: symbol }).$$typeof).toBeUndefined()
  })

  it('returns nothing for an unknown slug', async () => {
    await loadPostBody('missing')
    expect(getPostBody('missing')).toBeUndefined()
  })

  it('validates frontmatter and accepts an optional updated date', () => {
    const valid = {
      title: 'Title',
      excerpt: 'Excerpt',
      date: '2025-11-22',
      updated: '2025-12-01',
      tags: ['general'],
      readingTime: '1 min read',
    }
    expect(validateBlogFrontmatter(valid, 'post')).toMatchObject({
      updated: '2025-12-01',
      readingTime: '1 min read',
    })
    const { updated: _updated, ...withoutUpdated } = valid
    expect(validateBlogFrontmatter(withoutUpdated, 'post').updated).toBeUndefined()
  })

  it('rejects missing or invalid frontmatter fields', () => {
    const valid = {
      title: 'Title',
      excerpt: 'Excerpt',
      date: '2025-11-22',
      tags: ['general'],
      readingTime: '1 min read',
    }
    expect(() => validateBlogFrontmatter({ ...valid, title: ' ' }, 'bad-title')).toThrow(
      /bad-title.*title/,
    )
    expect(() => validateBlogFrontmatter({ ...valid, date: '22-11-2025' }, 'bad-date')).toThrow(
      /bad-date.*date/,
    )
    expect(() => validateBlogFrontmatter({ ...valid, tags: [] }, 'bad-tags')).toThrow(
      /bad-tags.*tags/,
    )
    expect(() => validateBlogFrontmatter(valid, 'post')).not.toThrow()
    expect(
      () => validateBlogFrontmatter({ ...valid, updated: 'soon' }, 'bad-updated'),
    ).toThrow(/bad-updated.*updated/)
  })
})
