import { createFileRoute } from '@tanstack/react-router'

import { BlogPostList } from '../components/BlogPostList'
import { PageHeader } from '../components/PageHeader'
import { Section } from '../components/Section'
import { buildBlogIndexHead } from '../lib/blogSeo'
import { listPosts } from '../lib/posts'

export const Route = createFileRoute('/blog')({
  head: () => buildBlogIndexHead(listPosts()),
  component: BlogPage,
  loader: () => {
    const posts = listPosts()
    return {
      posts: posts.map((post) => ({
        slug: post.slug,
        frontmatter: post.frontmatter,
      })),
    }
  },
})

function BlogPage() {
  const { posts } = Route.useLoaderData()

  return (
    <div className="pb-8">
      <PageHeader
        label="Writing"
        title="Notes on algorithms, learning, and code"
        lead="A collection of technical essays, project debriefs, and learnings from my journey in software engineering."
      />

      <Section label={`${posts.length} ${posts.length === 1 ? 'post' : 'posts'}`}>
        {posts.length === 0 ? (
          <p className="item-text">No posts yet. Check back soon.</p>
        ) : (
          <BlogPostList posts={posts} />
        )}
      </Section>
    </div>
  )
}
