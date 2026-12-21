import type { BlogFrontmatter, BlogPost } from './posts'

export const SITE_URL = 'https://riyaldi.dev'
export const SITE_NAME = 'Riyaldi Hasan Setiawan'
export const BLOG_NAME = "Riyaldi Hasan Setiawan's Blog"
export const BLOG_DESCRIPTION =
  'Articles and notes on software development, machine learning, and technology by Riyaldi Hasan Setiawan (Riyaldi).'

export const SOCIAL_IMAGE = {
  url: `${SITE_URL}/img/website.webp`,
  width: 1080,
  height: 608,
  type: 'image/webp',
}

export const BLOG_POST_OG = {
  width: 1200,
  height: 630,
  type: 'image/png',
}

export function buildBlogPostOgImageUrl(slug: string) {
  return `${SITE_URL}/og/blog/${slug}.png`
}

const PUBLISHER_LOGO = {
  '@type': 'ImageObject',
  url: `${SITE_URL}/logo512.png`,
  width: 512,
  height: 512,
}

function buildBreadcrumbs(items: { name: string; url: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function buildBlogPostingSchema(frontmatter: BlogFrontmatter, slug: string) {
  const url = `${SITE_URL}/blog/${slug}`

  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: frontmatter.title,
    description: frontmatter.excerpt,
    url,
    image: [
      {
        '@type': 'ImageObject',
        url: buildBlogPostOgImageUrl(slug),
        width: BLOG_POST_OG.width,
        height: BLOG_POST_OG.height,
      },
    ],
    datePublished: frontmatter.date,
    ...(frontmatter.updated ? { dateModified: frontmatter.updated } : {}),
    keywords: frontmatter.tags.join(', '),
    inLanguage: 'en-US',
    author: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: SITE_NAME,
      alternateName: ['Riyaldi', 'Riyaldi Hasan', 'riyhs'],
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: PUBLISHER_LOGO,
    },
    isPartOf: {
      '@type': 'Blog',
      '@id': `${SITE_URL}/blog#blog`,
      name: BLOG_NAME,
      url: `${SITE_URL}/blog`,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  }
}

export function buildBlogPostJsonLd(frontmatter: BlogFrontmatter, slug: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBlogPostingSchema(frontmatter, slug),
      buildBreadcrumbs([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Blog', url: `${SITE_URL}/blog` },
        { name: frontmatter.title, url: `${SITE_URL}/blog/${slug}` },
      ]),
    ],
  }
}

export function buildBlogIndexJsonLd(posts: BlogPost[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${SITE_URL}/blog#blog`,
        name: BLOG_NAME,
        url: `${SITE_URL}/blog`,
        description: BLOG_DESCRIPTION,
        inLanguage: 'en-US',
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: SITE_URL,
          logo: PUBLISHER_LOGO,
        },
        blogPost: posts.map(({ slug, frontmatter }) => ({
          '@type': 'BlogPosting',
          headline: frontmatter.title,
          url: `${SITE_URL}/blog/${slug}`,
          datePublished: frontmatter.date,
          ...(frontmatter.updated ? { dateModified: frontmatter.updated } : {}),
        })),
      },
      buildBreadcrumbs([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Blog', url: `${SITE_URL}/blog` },
      ]),
    ],
  }
}

export function buildBlogPostHead(slug: string, frontmatter: BlogFrontmatter) {
  const url = `${SITE_URL}/blog/${slug}`
  const imageUrl = buildBlogPostOgImageUrl(slug)

  return {
    meta: [
      { title: `${frontmatter.title} - ${BLOG_NAME}` },
      { name: 'description', content: frontmatter.excerpt },
      {
        name: 'keywords',
        content: `Riyaldi Hasan blog, Riyaldi, ${frontmatter.tags.join(', ')}`,
      },
      { property: 'og:title', content: frontmatter.title },
      { property: 'og:description', content: frontmatter.excerpt },
      { property: 'og:url', content: url },
      { property: 'og:type', content: 'article' },
      { property: 'og:image', content: imageUrl },
      { property: 'og:image:alt', content: frontmatter.title },
      { property: 'og:image:type', content: BLOG_POST_OG.type },
      { property: 'og:image:width', content: String(BLOG_POST_OG.width) },
      { property: 'og:image:height', content: String(BLOG_POST_OG.height) },
      { property: 'article:published_time', content: frontmatter.date },
      ...(frontmatter.updated
        ? [{ property: 'article:modified_time', content: frontmatter.updated }]
        : []),
      { property: 'article:author', content: `${SITE_URL}/about` },
      ...frontmatter.tags.map((tag) => ({ property: 'article:tag', content: tag })),
      { name: 'twitter:title', content: frontmatter.title },
      { name: 'twitter:description', content: frontmatter.excerpt },
      { name: 'twitter:image', content: imageUrl },
      { name: 'twitter:image:alt', content: frontmatter.title },
    ],
    links: [
      { rel: 'canonical', href: url },
      { rel: 'alternate', type: 'text/markdown', href: `${url}.md` },
    ],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify(buildBlogPostJsonLd(frontmatter, slug)),
      },
    ],
  }
}

export function buildBlogTagJsonLd(
  tag: string,
  slug: string,
  posts: Pick<BlogPost, 'slug' | 'frontmatter'>[],
) {
  const url = `${SITE_URL}/blog/tag/${slug}`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#collection`,
        name: `#${tag} posts`,
        description: `Articles tagged #${tag} on ${BLOG_NAME}.`,
        url,
        inLanguage: 'en-US',
        isPartOf: {
          '@type': 'Blog',
          '@id': `${SITE_URL}/blog#blog`,
          name: BLOG_NAME,
          url: `${SITE_URL}/blog`,
        },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: posts.map((post, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: `${SITE_URL}/blog/${post.slug}`,
            name: post.frontmatter.title,
          })),
        },
      },
      buildBreadcrumbs([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Blog', url: `${SITE_URL}/blog` },
        { name: `#${tag}`, url },
      ]),
    ],
  }
}

export function buildBlogTagHead(
  tag: string,
  slug: string,
  posts: Pick<BlogPost, 'slug' | 'frontmatter'>[],
) {
  const url = `${SITE_URL}/blog/tag/${slug}`
  const title = `#${tag} - ${BLOG_NAME}`
  const description = `Articles tagged #${tag} on ${BLOG_NAME}.`

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'keywords', content: `Riyaldi Hasan blog, Riyaldi, ${tag}` },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: SOCIAL_IMAGE.url },
      { property: 'og:image:alt', content: title },
      { property: 'og:image:type', content: SOCIAL_IMAGE.type },
      { property: 'og:image:width', content: String(SOCIAL_IMAGE.width) },
      { property: 'og:image:height', content: String(SOCIAL_IMAGE.height) },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: SOCIAL_IMAGE.url },
      { name: 'twitter:image:alt', content: title },
    ],
    links: [{ rel: 'canonical', href: url }],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify(buildBlogTagJsonLd(tag, slug, posts)),
      },
    ],
  }
}

export function buildBlogIndexHead(posts: BlogPost[]) {
  return {
    meta: [
      { title: `Blog - ${SITE_NAME}` },
      { name: 'description', content: BLOG_DESCRIPTION },
      {
        name: 'keywords',
        content:
          'Riyaldi Hasan blog, Riyaldi blog, software engineering blog, machine learning articles, technology notes',
      },
      { property: 'og:title', content: `Blog - ${SITE_NAME}` },
      {
        property: 'og:description',
        content:
          'Articles and notes on software development, machine learning, and technology by Riyaldi Hasan Setiawan.',
      },
      { property: 'og:url', content: `${SITE_URL}/blog` },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: SOCIAL_IMAGE.url },
      { property: 'og:image:alt', content: `Blog - ${SITE_NAME}` },
      { property: 'og:image:type', content: SOCIAL_IMAGE.type },
      { property: 'og:image:width', content: String(SOCIAL_IMAGE.width) },
      { property: 'og:image:height', content: String(SOCIAL_IMAGE.height) },
      { name: 'twitter:title', content: `Blog - ${SITE_NAME}` },
      {
        name: 'twitter:description',
        content:
          'Articles and notes on software development, machine learning, and technology by Riyaldi Hasan Setiawan.',
      },
      { name: 'twitter:image', content: SOCIAL_IMAGE.url },
      { name: 'twitter:image:alt', content: `Blog - ${SITE_NAME}` },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/blog` }],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify(buildBlogIndexJsonLd(posts)),
      },
    ],
  }
}
