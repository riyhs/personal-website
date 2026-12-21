#!/usr/bin/env node

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement as h } from 'react'
import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'

import { readBlogPosts } from './blog-content.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_DIR = join(__dirname, '..', 'public', 'og', 'blog')

function fontPath(packageName, file) {
  return join(__dirname, '..', 'node_modules', '@fontsource', packageName, 'files', file)
}

const fonts = [
  {
    name: 'Jakarta',
    data: readFileSync(fontPath('plus-jakarta-sans', 'plus-jakarta-sans-latin-400-normal.woff')),
    weight: 400,
    style: 'normal',
  },
  {
    name: 'Jakarta',
    data: readFileSync(fontPath('plus-jakarta-sans', 'plus-jakarta-sans-latin-600-normal.woff')),
    weight: 600,
    style: 'normal',
  },
  {
    name: 'Mono',
    data: readFileSync(fontPath('jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff')),
    weight: 400,
    style: 'normal',
  },
]

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

function truncate(text, max) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

function formatDate(date) {
  const parsed = new Date(`${date}T00:00:00Z`)
  return Number.isNaN(parsed.getTime()) ? date : DATE_FORMAT.format(parsed)
}

function buildCard(post) {
  const title = truncate(post.title, 92)
  const excerpt = truncate(post.excerpt, 230)
  const tags = post.tags.slice(0, 4).map((tag) => `#${tag}`).join('  ')

  return h(
    'div',
    {
      style: {
        width: '1200px',
        height: '630px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '56px 64px 56px 72px',
        boxSizing: 'border-box',
        borderLeft: '8px solid #4ade80',
        backgroundColor: '#0f0c12',
        color: '#fafafa',
        fontFamily: 'Jakarta',
      },
    },
    [
      h(
        'div',
        {
          key: 'top',
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: 'Mono',
            fontSize: '21px',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          },
        },
        [
          h('span', { key: 'brand', style: { color: '#4ade80' } }, 'riyaldi.dev / blog'),
          h(
            'span',
            { key: 'date', style: { color: '#a1a1aa', whiteSpace: 'nowrap' } },
            formatDate(post.date),
          ),
        ],
      ),
      h(
        'div',
        {
          key: 'main',
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '980px',
          },
        },
        [
          h(
            'div',
            {
              key: 'title',
              style: {
                fontSize: title.length > 52 ? '56px' : '66px',
                fontWeight: 600,
                lineHeight: 1.12,
                letterSpacing: '-0.025em',
              },
            },
            title,
          ),
          h(
            'div',
            {
              key: 'excerpt',
              style: {
                fontSize: '27px',
                lineHeight: 1.48,
                color: '#c7c7ce',
                maxWidth: '940px',
              },
            },
            excerpt,
          ),
        ],
      ),
      h(
        'div',
        {
          key: 'bottom',
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
            paddingTop: '22px',
            borderTop: '1px solid rgba(250, 250, 250, 0.16)',
            fontSize: '21px',
            color: '#a1a1aa',
          },
        },
        [
          h('span', { key: 'author' }, 'Riyaldi Hasan Setiawan'),
          h(
            'span',
            {
              key: 'tags',
              style: {
                fontFamily: 'Mono',
                fontSize: '18px',
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
              },
            },
            tags,
          ),
        ],
      ),
    ],
  )
}

const posts = readBlogPosts()
mkdirSync(OUT_DIR, { recursive: true })

for (const post of posts) {
  const svg = await satori(buildCard(post), { width: 1200, height: 630, fonts })
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng()
  writeFileSync(join(OUT_DIR, `${post.slug}.png`), png)
}

console.log(`✓ Generated ${posts.length} blog OG image(s) in public/og/blog`)
