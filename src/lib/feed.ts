import { BLOG_DESCRIPTION, BLOG_NAME, SITE_URL } from './blogSeo'
import { listPosts, type BlogPost } from './posts'

const FEED_URL = `${SITE_URL}/rss.xml`

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;'
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '"':
        return '&quot;'
      case "'":
        return '&apos;'
      default:
        return char
    }
  })
}

function toRfc822(date: string) {
  return new Date(`${date}T00:00:00Z`).toUTCString()
}

export function buildRssFeed(posts: BlogPost[] = listPosts()) {
  const latest = posts[0]?.frontmatter.updated ?? posts[0]?.frontmatter.date ?? '1970-01-01'
  const items = posts
    .map(({ slug, frontmatter }) => {
      const url = `${SITE_URL}/blog/${slug}`
      const categories = frontmatter.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join('\n')

      return `    <item>
      <title>${escapeXml(frontmatter.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${toRfc822(frontmatter.date)}</pubDate>
      <description>${escapeXml(frontmatter.excerpt)}</description>
${categories}
    </item>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(BLOG_NAME)}</title>
    <link>${SITE_URL}/blog</link>
    <atom:link href="${FEED_URL}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(BLOG_DESCRIPTION)}</description>
    <language>en-us</language>
    <lastBuildDate>${toRfc822(latest)}</lastBuildDate>
${items}
  </channel>
</rss>
`
}
