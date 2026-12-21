import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import { BlogPostList } from '../components/BlogPostList'
import { PageHeader } from '../components/PageHeader'
import { Section } from '../components/Section'
import { buildBlogTagHead } from '../lib/blogSeo'
import { listPosts, type BlogFrontmatter } from '../lib/posts'
import { resolveTagPage, slugifyTag } from '../lib/tags'

export const Route = createFileRoute('/blog_/tag/$tag')({
  head: ({ params }) => {
    const resolved = resolveTagPage(listPosts(), params.tag as string)
    if (!resolved) return {}
    return buildBlogTagHead(resolved.tag, resolved.slug, resolved.posts)
  },
  component: BlogTagPage,
  loader: ({ params }) => {
    const resolved = resolveTagPage(listPosts(), params.tag as string)
    if (!resolved) {
      throw notFound()
    }
    return {
      tag: resolved.tag,
      count: resolved.count,
      posts: resolved.posts.map(({ slug, frontmatter }) => ({
        slug,
        frontmatter,
      })),
    }
  },
})

function BlogTagPage() {
  const { tag, count, posts } = Route.useLoaderData() as {
    tag: string
    count: number
    posts: { slug: string; frontmatter: BlogFrontmatter }[]
  }

  return (
    <div className="pb-8">
      <PageHeader
        label={
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 transition-colors hover:text-[rgb(var(--foreground))]"
          >
            <ArrowLeft size={14} aria-hidden="true" /> All posts
          </Link>
        }
        title={`#${tag}`}
        lead={`Posts tagged with ${tag}.`}
      />

      <Section label={`${count} ${count === 1 ? 'post' : 'posts'}`}>
        <BlogPostList posts={posts} activeTagSlug={slugifyTag(tag)} />
      </Section>
    </div>
  )
}
