import type { BlogPost } from './posts'

export interface AdjacentPosts {
  previous?: BlogPost
  next?: BlogPost
}

export interface PostNavigationData extends AdjacentPosts {
  related: BlogPost[]
}

// Posts are sorted newest first. `previous` is the older neighbour and `next` the newer one.
export function getAdjacentPosts(posts: BlogPost[], slug: string): AdjacentPosts {
  const index = posts.findIndex((post) => post.slug === slug)
  if (index === -1) return {}
  return {
    ...(posts[index + 1] ? { previous: posts[index + 1] } : {}),
    ...(posts[index - 1] ? { next: posts[index - 1] } : {}),
  }
}

export function getRelatedPosts(
  posts: BlogPost[],
  slug: string,
  limit = 2,
  excludeSlugs: Iterable<string> = [],
) {
  const current = posts.find((post) => post.slug === slug)
  if (!current) return []

  const tags = new Set(current.frontmatter.tags.map((tag) => tag.toLowerCase()))
  const excluded = new Set(excludeSlugs)

  return posts
    .filter((post) => post.slug !== slug && !excluded.has(post.slug))
    .map((post) => ({
      post,
      shared: post.frontmatter.tags.filter((tag) => tags.has(tag.toLowerCase())).length,
    }))
    .filter(({ shared }) => shared > 0)
    .sort(
      (a, b) =>
        b.shared - a.shared ||
        new Date(b.post.frontmatter.date).getTime() -
          new Date(a.post.frontmatter.date).getTime(),
    )
    .slice(0, limit)
    .map(({ post }) => post)
}

export function getPostNavigation(
  posts: BlogPost[],
  slug: string,
  relatedLimit = 2,
): PostNavigationData {
  const adjacent = getAdjacentPosts(posts, slug)
  const adjacentSlugs = [adjacent.previous?.slug, adjacent.next?.slug].filter(
    (value): value is string => Boolean(value),
  )

  return {
    ...adjacent,
    related: getRelatedPosts(posts, slug, relatedLimit, adjacentSlugs),
  }
}
