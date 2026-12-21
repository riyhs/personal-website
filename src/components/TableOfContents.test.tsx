// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { TableOfContents } from './TableOfContents'

afterEach(() => {
  cleanup()
})

describe('TableOfContents', () => {
  it('renders links for posts with at least three headings', () => {
    const { container } = render(
      <TableOfContents
        headings={[
          { depth: 2, text: 'Overview', id: 'overview' },
          { depth: 3, text: 'Details', id: 'details' },
          { depth: 2, text: 'Conclusion', id: 'conclusion' },
        ]}
      />,
    )

    const nav = screen.getByRole('navigation', { name: 'On this page' })
    expect(nav).toBeDefined()
    expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('href')).toBe('#overview')
    expect(container.querySelector('.mdx-toc-depth-3')).not.toBeNull()
  })

  it('toggles the contents list with the mobile disclosure control', () => {
    const { container } = render(
      <TableOfContents
        headings={[
          { depth: 2, text: 'Overview', id: 'overview' },
          { depth: 2, text: 'Details', id: 'details' },
          { depth: 2, text: 'Conclusion', id: 'conclusion' },
        ]}
      />,
    )

    const button = screen.getByRole('button', { name: /on this page/i })
    const list = container.querySelector('#mdx-toc-list')
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(list?.className).toContain('hidden')

    fireEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(list?.className).not.toContain('hidden')
  })

  it('stays hidden for short posts', () => {
    const { container } = render(
      <TableOfContents
        headings={[
          { depth: 2, text: 'One', id: 'one' },
          { depth: 2, text: 'Two', id: 'two' },
        ]}
      />,
    )

    expect(container.firstChild).toBeNull()
  })
})
