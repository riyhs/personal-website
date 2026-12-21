import { BLOG_DESCRIPTION, SITE_NAME, SITE_URL } from './blogSeo'
import { listPosts, type BlogPost } from './posts'
import { buildPostMarkdown } from './postMarkdown'

export function buildLlmsFullTxt(posts: BlogPost[] = listPosts()) {
  const articles = posts
    .map(({ slug }) => buildPostMarkdown(slug)?.trim())
    .filter((article): article is string => Boolean(article))

  return [
    `# ${SITE_NAME} — Full writing`,
    '',
    `> ${BLOG_DESCRIPTION}`,
    '',
    `Canonical index: ${SITE_URL}/blog · RSS: ${SITE_URL}/rss.xml · Per-post Markdown: ${SITE_URL}/blog/<slug>.md`,
    '',
    '---',
    '',
    articles.join('\n\n---\n\n'),
    '',
  ].join('\n')
}
