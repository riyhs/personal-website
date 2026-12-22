/// <reference types="vitest/config" />
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'
import mdx from '@mdx-js/rollup'
import rehypeShiki, { type RehypeShikiOptions } from '@shikijs/rehype'
import {
  transformerMetaHighlight,
  transformerMetaWordHighlight,
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationFocus,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from '@shikijs/transformers'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeSlug from 'rehype-slug'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import type { ShikiTransformer } from 'shiki'
import { parse as parseYaml } from 'yaml'

import { estimateReadingTime } from './src/lib/readingTime.ts'
import { extractToc } from './src/lib/toc.ts'

const isTest = Boolean(process.env.VITEST)

// Docker builds have no .git (see .dockerignore), so CI passes GIT_SHA as a build arg
function getBuildSha() {
  if (process.env.GIT_SHA) {
    return process.env.GIT_SHA.slice(0, 7)
  }
  try {
    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim()
  } catch {
    return ''
  }
}

interface HastNode {
  type?: string
  tagName?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

// Shiki inline highlighting replaces a Markdown code span with a span.shiki carrying
// block styling and tabindex. Keep the syntax colors, drop the block chrome.
function rehypeInlineShiki() {
  return (tree: HastNode) => {
    const visit = (node: HastNode) => {
      const classes = node.properties?.class ?? node.properties?.className
      const isShikiInline =
        node.type === 'element' &&
        node.tagName === 'span' &&
        (typeof classes === 'string'
          ? classes.split(/\s+/).includes('shiki')
          : Array.isArray(classes) && classes.includes('shiki'))

      if (isShikiInline) {
        delete node.properties?.tabindex
        delete node.properties?.tabIndex
        delete node.properties?.style
        delete node.properties?.['data-language']
      }
      node.children?.forEach(visit)
    }
    visit(tree)
  }
}

const transformerMetaTitle: ShikiTransformer = {
  name: 'blog:meta-title-language',
  pre(node) {
    const rawMeta = this.options.meta?.__raw
    const title = rawMeta?.match(/\btitle=(["'])(.*?)\1/)?.[2]
    if (title) node.properties['data-title'] = title
    if (this.options.lang) node.properties['data-language'] = this.options.lang
  },
}

const LINE_NUMBERS_META = /(?:^|\s)(?:showLineNumbers|lineNumbers)(?=\s|$)/

const transformerMetaLineNumbers: ShikiTransformer = {
  name: 'blog:meta-line-numbers',
  pre(node) {
    const rawMeta = this.options.meta?.__raw
    if (rawMeta && LINE_NUMBERS_META.test(rawMeta)) {
      node.properties['data-line-numbers'] = ''
    }
  },
}

const shikiOptions: RehypeShikiOptions = {
  themes: {
    light: 'github-light-default',
    dark: 'github-dark-default',
  },
  defaultColor: 'light-dark()',
  // Load grammar on demand so any language explicitly named in a fence works without
  // pulling every bundled grammar into every build/test run.
  langs: [],
  lazy: true,
  defaultLanguage: 'text',
  fallbackLanguage: 'text',
  addLanguageClass: true,
  inline: 'tailing-curly-colon',
  onFallback: ({ requestedLanguage, fallbackLanguage }) => {
    console.warn(
      `[shiki] Language "${requestedLanguage}" is not bundled; falling back to "${fallbackLanguage}".`,
    )
  },
  transformers: [
    transformerMetaTitle,
    transformerMetaLineNumbers,
    transformerMetaHighlight(),
    transformerMetaWordHighlight(),
    transformerNotationDiff(),
    transformerNotationHighlight(),
    transformerNotationFocus(),
    transformerNotationErrorLevel(),
    transformerNotationWordHighlight(),
  ],
}

const FRONTMATTER_QUERY = '?frontmatter'
const FRONTMATTER_SUFFIX = '.frontmatter.js'
const SOURCE_QUERY = '?source'
const SOURCE_SUFFIX = '.source.js'
const TOC_QUERY = '?toc'
const TOC_SUFFIX = '.toc.js'

// `post.mdx?frontmatter` imports only the post's YAML header, so post lists don't bundle
// every post body. The id ends in `.js` because the MDX plugin strips queries and would
// otherwise compile it as MDX.
function mdxFrontmatter(): Plugin {
  return {
    name: 'mdx-frontmatter',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!source.endsWith(`.mdx${FRONTMATTER_QUERY}`) || !importer) return
      const file = resolve(dirname(importer.split('?')[0]), source.slice(0, -FRONTMATTER_QUERY.length))
      return `\0${file}${FRONTMATTER_SUFFIX}`
    },
    load(id) {
      if (!id.startsWith('\0') || !id.endsWith(`.mdx${FRONTMATTER_SUFFIX}`)) return
      const file = id.slice(1, -FRONTMATTER_SUFFIX.length)
      this.addWatchFile(file)
      const source = readFileSync(file, 'utf8')
      const header = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)
      const frontmatter = (header ? parseYaml(header[1]) : {}) as Record<string, unknown>
      const body = header ? source.slice(header[0].length) : source
      if (!frontmatter.readingTime) {
        frontmatter.readingTime = estimateReadingTime(body)
      }
      return `export default ${JSON.stringify(frontmatter)}`
    },
  }
}

// Heading list for the table of contents, computed from the raw MDX without bundling the
// post body into the post list.
function mdxToc(): Plugin {
  return {
    name: 'mdx-toc',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!source.endsWith(`.mdx${TOC_QUERY}`) || !importer) return
      const file = resolve(dirname(importer.split('?')[0]), source.slice(0, -TOC_QUERY.length))
      return `\0${file}${TOC_SUFFIX}`
    },
    load(id) {
      if (!id.startsWith('\0') || !id.endsWith(`.mdx${TOC_SUFFIX}`)) return
      const file = id.slice(1, -TOC_SUFFIX.length)
      this.addWatchFile(file)
      return `export default ${JSON.stringify(extractToc(readFileSync(file, 'utf8')))}`
    },
  }
}

// Plain source text for the /blog/<slug>.md endpoint. Like the frontmatter query, MDX strips
// queries unless the resolved id does not end in `.mdx`.
function mdxSource(): Plugin {
  return {
    name: 'mdx-source',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!source.endsWith(`.mdx${SOURCE_QUERY}`) || !importer) return
      const file = resolve(dirname(importer.split('?')[0]), source.slice(0, -SOURCE_QUERY.length))
      return `\0${file}${SOURCE_SUFFIX}`
    },
    load(id) {
      if (!id.startsWith('\0') || !id.endsWith(`.mdx${SOURCE_SUFFIX}`)) return
      const file = id.slice(1, -SOURCE_SUFFIX.length)
      this.addWatchFile(file)
      return `export default ${JSON.stringify(readFileSync(file, 'utf8'))}`
    },
  }
}

const config = defineConfig({
  plugins: [
    !isTest && nitro(),
    mdxFrontmatter(),
    mdxSource(),
    mdxToc(),
    mdx({
      remarkPlugins: [remarkFrontmatter, remarkGfm],
      rehypePlugins: [
        [rehypeShiki, shikiOptions],
        rehypeInlineShiki,
        rehypeSlug,
        [
          rehypeAutolinkHeadings,
          {
            behavior: 'append',
            properties: {
              className: ['heading-anchor'],
              ariaLabel: 'Link to this section',
            },
            content: { type: 'text', value: '#' },
          },
        ],
      ],
    }),
    tailwindcss(),
    !isTest && tanstackStart(),
    viteReact(),
  ].filter(Boolean),
  define: {
    __BUILD_SHA__: JSON.stringify(getBuildSha()),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  resolve: {
    // Built-in tsconfig `paths` support (Vite 8), replaces vite-tsconfig-paths
    tsconfigPaths: true,
    dedupe: ['react', 'react-dom'],
  },
  test: {
    environment: 'jsdom',
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      'tests/**',
      'seed.spec.ts',
    ],
  },
  server: {
    host: true,
  },
  preview: {
    host: true,
    // Tailscale previews use <machine>.<tailnet>.ts.net, which Vite blocks by default
    allowedHosts: ['.ts.net'],
  },
})

export default config
