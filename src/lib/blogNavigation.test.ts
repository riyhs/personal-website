import { describe, expect, it } from 'vitest'

import { getAdjacentPosts, getPostNavigation, getRelatedPosts } from './blogNavigation'
import type { BlogPost } from './posts'

function makePost(slug: string, date: string, tags: string[]): BlogPost {
  return {
    slug,
    toc: [],
    frontmatter: {
      title: slug,
      excerpt: `Excerpt for ${slug}`,
      date,
      tags,
      readingTime: '1 min read',
    },
  }
}

describe('blog navigation', () => {
  it('finds older and newer adjacent posts in newest-first order', () => {
    const synthetic = [
      makePost('newest', '2026-01-10', ['a']),
      makePost('older', '2025-01-01', ['a']),
    ]
    const newest = getAdjacentPosts(synthetic, 'newest')
    expect(newest.previous?.slug).toBe('older')
    expect(newest.next).toBeUndefined()

    const older = getAdjacentPosts(synthetic, 'older')
    expect(older.previous).toBeUndefined()
    expect(older.next?.slug).toBe('newest')
    expect(getAdjacentPosts(synthetic, 'missing')).toEqual({})
  })

  it('returns related posts for shared tags, ranked by overlap then recency', () => {
    const synthetic = [
      makePost('current', '2026-01-10', ['a', 'b', 'c']),
      makePost('two-shared-old', '2025-01-01', ['a', 'b']),
      makePost('one-shared-new', '2026-01-05', ['a']),
      makePost('unrelated', '2026-01-09', ['z']),
      makePost('two-shared-new', '2025-12-01', ['a', 'b']),
    ]
    expect(getRelatedPosts(synthetic, 'current').map((post) => post.slug)).toEqual([
      'two-shared-new',
      'two-shared-old',
    ])
    expect(getRelatedPosts(synthetic, 'current', 1).map((post) => post.slug)).toEqual([
      'two-shared-new',
    ])
    expect(getRelatedPosts(synthetic, 'missing')).toEqual([])
  })

  it('keeps adjacent posts out of related suggestions', () => {
    const synthetic = [
      makePost('newer-adjacent', '2026-01-10', ['a']),
      makePost('current', '2026-01-09', ['a']),
      makePost('older-adjacent', '2026-01-08', ['a']),
      makePost('older-related', '2026-01-01', ['a']),
    ]
    const navigation = getPostNavigation(synthetic, 'current')

    expect(navigation.next?.slug).toBe('newer-adjacent')
    expect(navigation.previous?.slug).toBe('older-adjacent')
    expect(navigation.related.map((post) => post.slug)).toEqual(['older-related'])
  })
})
