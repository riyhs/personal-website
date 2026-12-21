// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { MdxCallout } from './MdxCallout'

afterEach(() => {
  cleanup()
})

describe('MdxCallout', () => {
  it('renders a default note with the default label and children', () => {
    render(
      <MdxCallout>
        <p>Helpful context.</p>
      </MdxCallout>,
    )

    const note = screen.getByRole('note')
    expect(note.getAttribute('data-type')).toBe('note')
    expect(screen.getByText('Note')).toBeDefined()
    expect(screen.getByText('Helpful context.')).toBeDefined()
  })

  it('uses the requested type styling and a custom title', () => {
    const { container } = render(
      <MdxCallout type="warning" title="Careful">
        <p>Watch this step.</p>
      </MdxCallout>,
    )

    const note = container.querySelector('.mdx-callout')
    expect(note?.getAttribute('data-type')).toBe('warning')
    expect(screen.getByText('Careful')).toBeDefined()
    expect(container.querySelector('.mdx-callout-icon')).not.toBeNull()
  })
})
