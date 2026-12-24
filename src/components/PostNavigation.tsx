import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'

import { formatShortDate } from '../lib/date'
import type { AdjacentPosts } from '../lib/blogNavigation'
import type { BlogPost } from '../lib/posts'
import { cn } from '../lib/utils'

interface PostNavigationProps extends AdjacentPosts {
  related: BlogPost[]
}

export function PostNavigation({ previous, next, related }: PostNavigationProps) {
  if (!previous && !next && related.length === 0) return null

  return (
    <div className="mt-16 sm:mt-20">
      {related.length > 0 && (
        <aside
          aria-label="Related posts"
          className="border-t border-dashed border-[rgb(var(--foreground)/0.15)] pt-8"
        >
          <h2 className="mono-label">Related posts</h2>
          <ul className="mt-5 divide-y divide-dashed divide-[rgb(var(--foreground)/0.12)]">
            {related.map((post) => (
              <li key={post.slug}>
                <Link
                  to="/blog/$slug"
                  params={{ slug: post.slug }}
                  className="group flex flex-col gap-2 py-5 transition-colors sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <time
                    dateTime={post.frontmatter.date}
                    className="mono-label flex-none sm:w-32"
                  >
                    {formatShortDate(post.frontmatter.date)}
                  </time>
                  <div className="min-w-0">
                    <h3 className="item-title group-hover:underline">
                      {post.frontmatter.title}
                    </h3>
                    <p className="item-text mt-1">{post.frontmatter.excerpt}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}

      {(previous || next) && (
        <nav
          aria-label="Post navigation"
          className="mt-10 grid gap-4 border-t border-dashed border-[rgb(var(--foreground)/0.15)] pt-8 sm:grid-cols-2"
        >
          {previous && (
            <Link
              to="/blog/$slug"
              params={{ slug: previous.slug }}
              className="group block p-2"
            >
              <span className="mono-label flex items-center gap-1.5">
                <ArrowLeft size={12} aria-hidden="true" /> Previous post
              </span>
              <span className="mt-2 block font-semibold leading-snug text-[rgb(var(--foreground))] group-hover:underline">
                {previous.frontmatter.title}
              </span>
            </Link>
          )}
          {next && (
            <Link
              to="/blog/$slug"
              params={{ slug: next.slug }}
              className={cn(
                'group block p-2 sm:text-right',
                !previous && 'sm:col-start-2',
              )}
            >
              <span className="mono-label flex items-center gap-1.5 sm:justify-end">
                Next post <ArrowRight size={12} aria-hidden="true" />
              </span>
              <span className="mt-2 block font-semibold leading-snug text-[rgb(var(--foreground))] group-hover:underline">
                {next.frontmatter.title}
              </span>
            </Link>
          )}
        </nav>
      )}
    </div>
  )
}
