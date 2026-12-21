// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { MdxFigure } from './MdxFigure'

afterEach(() => {
  cleanup()
})

describe('MdxFigure', () => {
  it('renders a responsive figure with caption and Medium-style credit links', () => {
    render(
      <MdxFigure
        src="/img/blog/sample.webp"
        alt="Code on a dark screen"
        width={1600}
        height={1067}
        caption="A code example."
        credit={{
          author: 'Florian Olivo',
          authorUrl: 'https://unsplash.com/@florianolivo',
          source: 'Unsplash',
          sourceUrl: 'https://unsplash.com/',
        }}
      />,
    )

    const image = screen.getByRole('img', { name: 'Code on a dark screen' })
    expect(image.getAttribute('src')).toBe('/img/blog/sample.webp')
    expect(image.getAttribute('width')).toBe('1600')
    expect(image.getAttribute('height')).toBe('1067')
    expect(image.getAttribute('loading')).toBe('lazy')
    expect(image.getAttribute('decoding')).toBe('async')
    expect(screen.getByText('A code example.')).toBeDefined()

    const authorLink = screen.getByRole('link', { name: 'Florian Olivo' })
    expect(authorLink.getAttribute('href')).toBe('https://unsplash.com/@florianolivo')
    expect(authorLink.getAttribute('target')).toBe('_blank')
    expect(authorLink.getAttribute('rel')).toBe('noreferrer')

    const sourceLink = screen.getByRole('link', { name: 'Unsplash' })
    expect(sourceLink.getAttribute('href')).toBe('https://unsplash.com/')
    expect(sourceLink.getAttribute('target')).toBe('_blank')
  })

  it('supports string credits and eager loading for hero images', () => {
    render(
      <MdxFigure
        src="/img/website.webp"
        alt="Website preview"
        credit="Photo by Example"
        priority
      />,
    )

    expect(screen.getByText('Photo by Example')).toBeDefined()
    expect(screen.getByRole('img', { name: 'Website preview' }).getAttribute('loading')).toBe(
      'eager',
    )
  })
})
