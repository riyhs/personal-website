import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

import type { TocHeading } from '../lib/toc'
import { cn } from '../lib/utils'

export function TableOfContents({ headings }: { headings: TocHeading[] }) {
  const [open, setOpen] = useState(false)
  if (headings.length < 3) return null

  return (
    <nav className="mdx-toc" aria-labelledby="mdx-toc-title">
      <p id="mdx-toc-title" className="mdx-toc-title mono-label hidden sm:block">
        On this page
      </p>
      <button
        type="button"
        className="mdx-toc-toggle mono-label sm:hidden"
        aria-expanded={open}
        aria-controls="mdx-toc-list"
        onClick={() => setOpen((value) => !value)}
      >
        On this page
        <ChevronDown
          className="mdx-toc-chevron"
          size={14}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>
      <ol id="mdx-toc-list" className={cn('mdx-toc-list', !open && 'hidden sm:block')}>
        {headings.map((heading, index) => (
          <li
            key={heading.id}
            className={heading.depth === 3 ? 'mdx-toc-depth-3' : undefined}
          >
            <a href={`#${heading.id}`} className="mdx-toc-link">
              <span className="mdx-toc-index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="mdx-toc-text">{heading.text}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
