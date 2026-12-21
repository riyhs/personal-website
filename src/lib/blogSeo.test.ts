import { describe, expect, it } from 'vitest'

import {
  BLOG_DESCRIPTION,
  BLOG_NAME,
  SITE_URL,
  buildBlogIndexHead,
  buildBlogPostHead,
  buildBlogPostJsonLd,
  buildBlogPostOgImageUrl,
  buildBlogTagHead,
  buildBlogTagJsonLd,
} from './blogSeo'
import { listPosts, type BlogFrontmatter } from './posts'

const frontmatter: BlogFrontmatter = {
  title: 'Hello World',
  excerpt: 'A quick introduction.',
  date: '2025-11-22',
  updated: '2025-12-01',
  tags: ['general', 'life'],
  readingTime: '2 min read',
}

type MetaTag = Record<string, string>
const meta = (head: ReturnType<typeof buildBlogPostHead>) =>
  head.meta as unknown as MetaTag[]
const findMeta = (tags: MetaTag[], key: 'name' | 'property', value: string) =>
  tags.find((tag) => tag[key] === value)

describe('buildBlogPostHead', () => {
  it('includes canonical, article metadata and social image dimensions', () => {
    const head = buildBlogPostHead('hello-world', frontmatter)
    const tags = meta(head)
    expect(head.links).toEqual([
      { rel: 'canonical', href: `${SITE_URL}/blog/hello-world` },
      {
        rel: 'alternate',
        type: 'text/markdown',
        href: `${SITE_URL}/blog/hello-world.md`,
      },
    ])
    expect(tags[0]).toEqual({ title: `Hello World - ${BLOG_NAME}` })
    expect(findMeta(tags, 'name', 'description')?.content).toBe('A quick introduction.')
    expect(findMeta(tags, 'property', 'og:type')?.content).toBe('article')
    expect(findMeta(tags, 'property', 'og:url')?.content).toBe(
      `${SITE_URL}/blog/hello-world`,
    )
    expect(findMeta(tags, 'property', 'og:image')?.content).toBe(
      buildBlogPostOgImageUrl('hello-world'),
    )
    expect(findMeta(tags, 'property', 'og:image:width')?.content).toBe('1200')
    expect(findMeta(tags, 'property', 'og:image:height')?.content).toBe('630')
    expect(findMeta(tags, 'property', 'og:image:type')?.content).toBe('image/png')
    expect(findMeta(tags, 'name', 'twitter:image')?.content).toBe(
      `${SITE_URL}/og/blog/hello-world.png`,
    )
    expect(findMeta(tags, 'property', 'article:published_time')?.content).toBe('2025-11-22')
    expect(findMeta(tags, 'property', 'article:modified_time')?.content).toBe('2025-12-01')
    expect(findMeta(tags, 'property', 'article:author')?.content).toBe(`${SITE_URL}/about`)
    expect(tags.filter((tag) => tag.property === 'article:tag').map((tag) => tag.content)).toEqual([
      'general',
      'life',
    ])
    expect(findMeta(tags, 'name', 'twitter:image:alt')?.content).toBe('Hello World')
  })

  it('omits dateModified when no updated date is present', () => {
    const { updated: _updated, ...withoutUpdated } = frontmatter
    const head = buildBlogPostHead('hello-world', withoutUpdated)
    const tags = meta(head)
    expect(findMeta(tags, 'property', 'article:modified_time')).toBeUndefined()
    const script = head.scripts[0] as unknown as { children: string }
    const schema = JSON.parse(script.children)
    expect(schema['@graph'][0].dateModified).toBeUndefined()
  })
})

describe('buildBlogPostJsonLd', () => {
  it('adds BlogPosting and BreadcrumbList details', () => {
    const schema = buildBlogPostJsonLd(frontmatter, 'hello-world')
    expect(schema['@context']).toBe('https://schema.org')
    const [post, breadcrumb] = schema['@graph'] as unknown as Record<string, any>[]
    expect(post['@type']).toBe('BlogPosting')
    expect(post.datePublished).toBe('2025-11-22')
    expect(post.dateModified).toBe('2025-12-01')
    expect(post.inLanguage).toBe('en-US')
    expect(post.image[0].url).toBe(`${SITE_URL}/og/blog/hello-world.png`)
    expect(post.image[0].width).toBe(1200)
    expect(post.image[0].height).toBe(630)
    expect(post.author['@id']).toBe(`${SITE_URL}/#person`)
    expect(post.publisher.logo.url).toBe(`${SITE_URL}/logo512.png`)
    expect(post.isPartOf['@type']).toBe('Blog')
    expect(breadcrumb['@type']).toBe('BreadcrumbList')
    expect(breadcrumb.itemListElement.map((item: { name: string }) => item.name)).toEqual([
      'Home',
      'Blog',
      'Hello World',
    ])
  })
})

describe('buildBlogIndexHead', () => {
  it('describes the blog collection with all posts', () => {
    const posts = listPosts()
    const head = buildBlogIndexHead(posts)
    const tags = head.meta as unknown as MetaTag[]
    expect(findMeta(tags, 'property', 'og:image:width')?.content).toBe('1080')
    expect(head.links).toEqual([{ rel: 'canonical', href: `${SITE_URL}/blog` }])
    const script = head.scripts[0] as unknown as { children: string }
    const schema = JSON.parse(script.children)
    const [blog, breadcrumb] = schema['@graph'] as unknown as Record<string, any>[]
    expect(blog['@type']).toBe('Blog')
    expect(blog.description).toBe(BLOG_DESCRIPTION)
    expect(blog.blogPost).toHaveLength(posts.length)
    expect(blog.blogPost[0].url).toBe(`${SITE_URL}/blog/${posts[0].slug}`)
    expect(breadcrumb.itemListElement).toHaveLength(2)
  })
})

describe('buildBlogTagHead', () => {
  const posts = listPosts()
  const tagPosts = posts.filter((post) => post.frontmatter.tags.includes('coding'))

  it('builds a collection head with canonical URL and updated Twitter/OG tags', () => {
    const head = buildBlogTagHead('coding', 'coding', tagPosts)
    const tags = head.meta as unknown as MetaTag[]
    expect(tags[0]).toEqual({ title: `#coding - ${BLOG_NAME}` })
    expect(findMeta(tags, 'property', 'og:url')?.content).toBe(`${SITE_URL}/blog/tag/coding`)
    expect(findMeta(tags, 'property', 'og:image')?.content).toBe(
      `${SITE_URL}/img/website.webp`,
    )
    expect(head.links).toEqual([{ rel: 'canonical', href: `${SITE_URL}/blog/tag/coding` }])
  })

  it('describes the tag collection and breadcrumb in JSON-LD', () => {
    const schema = buildBlogTagJsonLd('coding', 'coding', tagPosts)
    const [collection, breadcrumb] = schema['@graph'] as unknown as Record<string, any>[]
    expect(collection['@type']).toBe('CollectionPage')
    expect(collection.mainEntity['@type']).toBe('ItemList')
    expect(collection.mainEntity.itemListElement).toHaveLength(tagPosts.length)
    expect(breadcrumb['@type']).toBe('BreadcrumbList')
    expect(breadcrumb.itemListElement.map((item: { name: string }) => item.name)).toEqual([
      'Home',
      'Blog',
      '#coding',
    ])
  })
})
