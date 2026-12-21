import { describe, expect, it } from 'vitest'

import { listPosts } from './posts'
import { listPostsByTag, listTags, resolveTagPage, slugifyTag } from './tags'

describe('slugifyTag', () => {
  it('creates stable URL slugs for common tag names', () => {
    expect(slugifyTag('Coding')).toBe('coding')
    expect(slugifyTag('  AI & ML  ')).toBe('ai-ml')
    expect(slugifyTag('c++')).toBe('c-plus-plus')
    expect(slugifyTag('c#')).toBe('c-sharp')
    expect(slugifyTag('***')).toBe('')
  })
})

describe('tags', () => {
  const posts = listPosts()

  it('aggregates tags by slug and counts posts', () => {
    const tags = listTags(posts)
    const coding = tags.find((tag) => tag.slug === 'coding')
    expect(coding).toMatchObject({ tag: 'coding', slug: 'coding', count: 1 })
    expect(tags.find((tag) => tag.slug === 'mdx')).toBeUndefined()
  })

  it('lists posts for a tag slug in the original post order', () => {
    const tagged = listPostsByTag(posts, 'coding')
    expect(tagged.map((post) => post.slug)).toEqual(['hello-world'])
    expect(listPostsByTag(posts, 'missing')).toEqual([])
  })

  it('resolves a tag page or returns undefined for unknown slugs', () => {
    const resolved = resolveTagPage(posts, 'coding')
    expect(resolved).toMatchObject({ tag: 'coding', slug: 'coding', count: 1 })
    expect(resolved?.posts).toHaveLength(1)
    expect(resolveTagPage(posts, 'missing')).toBeUndefined()
  })
})
