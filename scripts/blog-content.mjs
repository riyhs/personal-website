import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse as parseYaml } from 'yaml'

const __dirname = dirname(fileURLToPath(import.meta.url))

export const BLOG_DIR = join(__dirname, '..', 'src', 'content', 'blog')

// Keep in sync with `slugifyTag` in src/lib/tags.ts.
export function slugifyTag(tag) {
  return tag
    .trim()
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/#/g, ' sharp ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function readBlogPosts() {
  return readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => {
      const source = readFileSync(join(BLOG_DIR, file), 'utf8')
      const header = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)
      const data = parseYaml(header?.[1] ?? '') ?? {}

      return {
        slug: file.replace(/\.mdx$/, ''),
        title: typeof data.title === 'string' ? data.title : '',
        excerpt: typeof data.excerpt === 'string' ? data.excerpt : '',
        date: data.date != null ? String(data.date) : '',
        updated: data.updated != null ? String(data.updated) : undefined,
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        source,
      }
    })
    .filter((post) => post.title && post.date)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}
