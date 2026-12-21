import { describe, expect, it } from 'vitest'

import { SITE_URL } from './blogSeo'
import { buildRssFeed } from './feed'
import { listPosts, type BlogPost } from './posts'

describe('buildRssFeed', () => {
  it('lists every published post with absolute links', () => {
    const xml = buildRssFeed()
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
    expect(xml).toContain(
      `<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />`,
    )
    for (const post of listPosts()) {
      expect(xml).toContain(`<link>${SITE_URL}/blog/${post.slug}</link>`)
      expect(xml).toContain(`<guid isPermaLink="true">${SITE_URL}/blog/${post.slug}</guid>`)
    }
  })

  it('escapes XML characters and formats dates deterministically', () => {
    const post: BlogPost = {
      slug: 'test-post',
      toc: [],
      frontmatter: {
        title: 'A & B <post>',
        excerpt: `It's "quoted" & <escaped>`,
        date: '2025-01-02',
        updated: '2025-01-05',
        tags: ['c++', 'ai & ml'],
        readingTime: '1 min read',
      },
    }
    const xml = buildRssFeed([post])
    expect(xml).toContain('<title>A &amp; B &lt;post&gt;</title>')
    expect(xml).toContain('<description>It&apos;s &quot;quoted&quot; &amp; &lt;escaped&gt;</description>')
    expect(xml).toContain('<category>c++</category>')
    expect(xml).toContain('<category>ai &amp; ml</category>')
    expect(xml).toContain('<pubDate>Thu, 02 Jan 2025 00:00:00 GMT</pubDate>')
    expect(xml).toContain('<lastBuildDate>Sun, 05 Jan 2025 00:00:00 GMT</lastBuildDate>')
  })
})
