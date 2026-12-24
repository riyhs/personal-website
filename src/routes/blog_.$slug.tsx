import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { Suspense } from 'react'

import { MdxCallout } from '../components/MdxCallout'
import { MdxFigure } from '../components/MdxFigure'
import { MdxLink } from '../components/MdxLink'
import { MdxPre } from '../components/MdxPre'
import { MdxTable } from '../components/MdxTable'
import { PageHeader } from '../components/PageHeader'
import { PostNavigation } from '../components/PostNavigation'
import { TableOfContents } from '../components/TableOfContents'
import { buildBlogPostHead } from '../lib/blogSeo'
import { getPostNavigation } from '../lib/blogNavigation'
import { buildPostMarkdown } from '../lib/postMarkdown'
import { formatLongDate } from '../lib/date'
import {
  findPostBySlug,
  getPostBody,
  listPosts,
  loadPostBody,
  type BlogFrontmatter,
} from '../lib/posts'
import { slugifyTag } from '../lib/tags'

export const Route = createFileRoute('/blog_/$slug')({
  codeSplitGroupings: [['loader', 'component']],
  server: {
    handlers: {
      GET: ({ params, next }) => {
        if (!params.slug.endsWith('.md')) {
          return next()
        }
        const markdown = buildPostMarkdown(params.slug.slice(0, -3))
        if (!markdown) {
          return new Response('Not Found', {
            status: 404,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          })
        }
        return new Response(markdown, {
          headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
        })
      },
    },
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {}
    }
    const data = loaderData as unknown as {
      slug: string
      frontmatter: BlogFrontmatter
    }
    return buildBlogPostHead(data.slug, data.frontmatter)
  },
  component: BlogDetailPage,
  loader: async ({ params }) => {
    const post = findPostBySlug(params.slug as string)
    if (!post) {
      throw notFound()
    }
    await loadPostBody(post.slug)
    return {
      slug: post.slug,
      frontmatter: post.frontmatter,
    }
  },
})

const mdxComponents = {
  a: MdxLink,
  pre: MdxPre,
  table: MdxTable,
  Callout: MdxCallout,
  Figure: MdxFigure,
}

function BlogDetailPage() {
  const { slug } = Route.useLoaderData() as unknown as { slug: string }
  const post = findPostBySlug(slug)
  const Content = getPostBody(slug)

  if (!post || !Content) {
    return null
  }

  const { previous, next, related } = getPostNavigation(listPosts(), post.slug)

  return (
    <article className="pb-20 sm:pb-28">
      <PageHeader
        label={
          <>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 transition-colors hover:text-[rgb(var(--foreground))]"
            >
              <ArrowLeft size={14} aria-hidden="true" /> All posts
            </Link>
            <span className="mt-10 block">
              <time dateTime={post.frontmatter.date}>{formatLongDate(post.frontmatter.date)}</time>
              {' · '}
              {post.frontmatter.readingTime}
            </span>
          </>
        }
        title={post.frontmatter.title}
        lead={post.frontmatter.excerpt}
        leadClassName="prose-lead"
        narrow
      >
        <div className="mt-6 flex flex-wrap gap-x-3 gap-y-2 font-mono text-xs text-[rgb(var(--foreground)/0.6)]">
          {post.frontmatter.tags.map((tag) => (
            <Link
              key={tag}
              to="/blog/tag/$tag"
              params={{ tag: slugifyTag(tag) }}
              className="underline decoration-[rgb(var(--foreground)/0.3)] underline-offset-2 transition-colors hover:text-[rgb(var(--foreground))]"
            >
              #{tag}
            </Link>
          ))}
        </div>
      </PageHeader>

      <div className="mx-auto w-full max-w-[40.5rem] px-5 lg:max-w-[45rem]">
        <div className="dashed-rule pt-4">
          <TableOfContents headings={post.toc} />
          <div className="mdx-content">
            <Suspense>
              <Content components={mdxComponents} />
            </Suspense>
          </div>
        </div>
        <PostNavigation previous={previous} next={next} related={related} />
      </div>
    </article>
  )
}
