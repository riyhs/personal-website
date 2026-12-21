// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { MdxLink } from './MdxLink'

afterEach(() => {
  cleanup()
})

describe('MdxLink', () => {
  it('adds noreferrer and a new tab for external links', () => {
    render(<MdxLink href="https://example.com">External</MdxLink>)
    const link = screen.getByRole('link', { name: 'External' })
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noreferrer')
  })

  it('keeps internal links in the same tab', () => {
    render(<MdxLink href="/blog">Internal</MdxLink>)
    const link = screen.getByRole('link', { name: 'Internal' })
    expect(link.getAttribute('target')).toBeNull()
    expect(link.getAttribute('rel')).toBeNull()
  })
})
