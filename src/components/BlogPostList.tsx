import { Link } from '@tanstack/react-router'

import { formatShortDate } from '../lib/date'
import type { BlogPost } from '../lib/posts'
import { slugifyTag } from '../lib/tags'

type BlogListPost = Pick<BlogPost, 'slug' | 'frontmatter'>

interface BlogPostListProps {
  posts: BlogListPost[]
  activeTagSlug?: string
}

export function BlogPostList({ posts, activeTagSlug }: BlogPostListProps) {
  return (
    <ul className="divide-y divide-dashed divide-[rgb(var(--foreground)/0.12)]">
      {posts.map((post) => (
        <li key={post.slug} className="grid gap-2 py-6 sm:grid-cols-[8rem_1fr] sm:gap-6">
          <time dateTime={post.frontmatter.date} className="mono-label sm:pt-1">
            {formatShortDate(post.frontmatter.date)}
          </time>
          <div>
            <h3 className="item-title">
              <Link
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="transition-colors hover:underline"
              >
                {post.frontmatter.title}
              </Link>
            </h3>
            <p className="item-text mt-2">{post.frontmatter.excerpt}</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[rgb(var(--foreground)/0.6)]">
              <span>{post.frontmatter.readingTime}</span>
              {post.frontmatter.tags.map((tag) => {
                const tagSlug = slugifyTag(tag)
                return (
                  <span key={tag} className="inline-flex items-center gap-2">
                    <span aria-hidden="true">·</span>
                    {tagSlug === activeTagSlug ? (
                      <span className="text-[rgb(var(--foreground)/0.45)]">#{tag}</span>
                    ) : (
                      <Link
                        to="/blog/tag/$tag"
                        params={{ tag: tagSlug }}
                        className="underline decoration-[rgb(var(--foreground)/0.3)] underline-offset-2 transition-colors hover:text-[rgb(var(--foreground))] hover:decoration-[rgb(var(--foreground))]"
                      >
                        #{tag}
                      </Link>
                    )}
                  </span>
                )
              })}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
