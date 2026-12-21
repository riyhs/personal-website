import { findPostBySlug } from './posts'

const rawModules = import.meta.glob<string>('../content/blog/*.mdx', {
  eager: true,
  query: '?source',
  import: 'default',
})

const FRONTMATTER_PATTERN = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/

export function buildPostMarkdown(slug: string) {
  const post = findPostBySlug(slug)
  const raw = rawModules[`../content/blog/${slug}.mdx`]
  if (!post || !raw) return undefined

  const body = raw.replace(FRONTMATTER_PATTERN, '').trim()
  const tags = post.frontmatter.tags.map((tag) => `#${tag}`).join(' ')
  const meta = [post.frontmatter.date, post.frontmatter.readingTime, tags]
    .filter(Boolean)
    .join(' · ')

  return `# ${post.frontmatter.title}

> ${post.frontmatter.excerpt}

_${meta}_

${body}
`
}
