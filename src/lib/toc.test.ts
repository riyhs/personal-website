import { describe, expect, it } from 'vitest'

import { extractToc } from './toc'

describe('extractToc', () => {
  it('extracts h2/h3 headings with github-slugger ids and skips frontmatter and code', () => {
    const source = `---
title: "Demo"
---

## Getting started

### \`useTheme\` hook

## Getting started

\`\`\`md
## Not a heading inside code
\`\`\`

## See [the docs](https://example.com) **now**

#### Skipped level

### Nested *emphasis* heading
`

    expect(extractToc(source)).toEqual([
      { depth: 2, text: 'Getting started', id: 'getting-started' },
      { depth: 3, text: 'useTheme hook', id: 'usetheme-hook' },
      { depth: 2, text: 'Getting started', id: 'getting-started-1' },
      { depth: 2, text: 'See the docs now', id: 'see-the-docs-now' },
      { depth: 3, text: 'Nested emphasis heading', id: 'nested-emphasis-heading' },
    ])
  })

  it('handles tilde fences and returns no headings for plain prose', () => {
    expect(
      extractToc('~~~\n## hidden\n~~~\n## Visible\n'),
    ).toEqual([{ depth: 2, text: 'Visible', id: 'visible' }])
    expect(extractToc('Just a paragraph.')).toEqual([])
  })
})
