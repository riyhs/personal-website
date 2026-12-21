import { lazy, type ComponentType } from 'react'

import type { TocHeading } from './toc'

export interface BlogFrontmatter {
  title: string
  excerpt: string
  date: string
  updated?: string
  tags: string[]
  readingTime: string
}

export interface BlogPost {
  slug: string
  frontmatter: BlogFrontmatter
  toc: TocHeading[]
}

export interface MdxContentProps {
  components?: Record<string, ComponentType<any>>
}

type PostBody = ComponentType<MdxContentProps>

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function isValidDate(value: string) {
  return DATE_PATTERN.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime())
}

export function validateBlogFrontmatter(raw: unknown, slug: string): BlogFrontmatter {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`Blog post "${slug}" must have a YAML frontmatter object`)
  }

  const data = raw as Record<string, unknown>
  const requiredStrings = ['title', 'excerpt', 'date', 'readingTime'] as const
  for (const field of requiredStrings) {
    if (typeof data[field] !== 'string' || data[field].trim() === '') {
      throw new Error(`Blog post "${slug}" frontmatter.${field} must be a non-empty string`)
    }
  }

  if (!isValidDate(data.date as string)) {
    throw new Error(`Blog post "${slug}" frontmatter.date must be a valid YYYY-MM-DD date`)
  }

  if (data.updated !== undefined) {
    if (typeof data.updated !== 'string' || !isValidDate(data.updated)) {
      throw new Error(`Blog post "${slug}" frontmatter.updated must be a valid YYYY-MM-DD date`)
    }
  }

  if (
    !Array.isArray(data.tags) ||
    data.tags.length === 0 ||
    data.tags.some((tag) => typeof tag !== 'string' || tag.trim() === '')
  ) {
    throw new Error(`Blog post "${slug}" frontmatter.tags must be a non-empty string array`)
  }

  return {
    title: data.title as string,
    excerpt: data.excerpt as string,
    date: data.date as string,
    ...(data.updated ? { updated: data.updated as string } : {}),
    tags: data.tags as string[],
    readingTime: data.readingTime as string,
  }
}

// Only the YAML headers (see `mdxFrontmatter` in vite.config.ts), so listing posts never
// bundles their bodies
const frontmatterModules = import.meta.glob<unknown>('../content/blog/*.mdx', {
  eager: true,
  query: '?frontmatter',
  import: 'default',
})

// Headings only, computed at build time for the table of contents (matches rehype-slug ids)
const tocModules = import.meta.glob<TocHeading[]>('../content/blog/*.mdx', {
  eager: true,
  query: '?toc',
  import: 'default',
})

// Each body is its own chunk, fetched only by the post's page
const bodyModules = import.meta.glob<PostBody>('../content/blog/*.mdx', {
  import: 'default',
})

const postPath = (slug: string) => `../content/blog/${slug}.mdx`

const posts: BlogPost[] = Object.entries(frontmatterModules)
  .map(([path, rawFrontmatter]) => {
    const slug = path.split('/').pop()?.replace('.mdx', '') ?? ''
    return {
      slug,
      frontmatter: validateBlogFrontmatter(rawFrontmatter, slug),
      toc: tocModules[path] ?? [],
    }
  })
  .sort(
    (a, b) =>
      new Date(b.frontmatter.date).getTime() - new Date(a.frontmatter.date).getTime(),
  )

export function listPosts() {
  return posts
}

export function findPostBySlug(slug: string) {
  return posts.find((post) => post.slug === slug)
}

const loadedBodies = new Map<string, PostBody>()
const lazyBodies = new Map<string, PostBody>()

// Loaders await this, so a navigation renders the body as soon as the page mounts
export async function loadPostBody(slug: string) {
  const load = bodyModules[postPath(slug)]
  if (load && !loadedBodies.has(slug)) {
    loadedBodies.set(slug, await load())
  }
}

// The body a loader already fetched. During hydration no loader has run on the client, so
// it falls back to a lazy component: under <Suspense> React keeps the server HTML until the
// chunk arrives.
export function getPostBody(slug: string): PostBody | undefined {
  const loaded = loadedBodies.get(slug)
  if (loaded) return loaded

  const load = bodyModules[postPath(slug)]
  if (!load) return undefined

  let body = lazyBodies.get(slug)
  if (!body) {
    body = lazy(() => load().then((component) => ({ default: component })))
    lazyBodies.set(slug, body)
  }
  return body
}
