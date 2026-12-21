import type { BlogPost } from './posts'

export interface BlogTag {
  tag: string
  slug: string
  count: number
}

export interface TagPageData extends BlogTag {
  posts: BlogPost[]
}

// Keep in sync with `slugifyTag` in scripts/blog-content.mjs (plain Node script).
export function slugifyTag(tag: string) {
  return tag
    .trim()
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/#/g, ' sharp ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function listTags(posts: BlogPost[]) {
  const bySlug = new Map<string, BlogTag>()

  for (const post of posts) {
    for (const tag of post.frontmatter.tags) {
      const slug = slugifyTag(tag)
      if (!slug) continue
      const existing = bySlug.get(slug)
      if (existing) {
        existing.count += 1
      } else {
        bySlug.set(slug, { tag, slug, count: 1 })
      }
    }
  }

  return [...bySlug.values()].sort((a, b) =>
    a.tag.localeCompare(b.tag, undefined, { sensitivity: 'base' }),
  )
}

export function listPostsByTag(posts: BlogPost[], slug: string) {
  const target = slugifyTag(slug)
  if (!target) return []
  return posts.filter((post) =>
    post.frontmatter.tags.some((tag) => slugifyTag(tag) === target),
  )
}

export function resolveTagPage(posts: BlogPost[], tagParam: string): TagPageData | undefined {
  const slug = slugifyTag(tagParam)
  if (!slug) return undefined
  const info = listTags(posts).find((tag) => tag.slug === slug)
  if (!info) return undefined
  return { ...info, posts: listPostsByTag(posts, slug) }
}
