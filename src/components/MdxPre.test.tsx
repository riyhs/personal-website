// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MdxPre } from './MdxPre'

afterEach(() => {
  cleanup()
})

describe('MdxPre', () => {
  it('shows the title or language and copies the code text', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    const { container } = render(
      <MdxPre data-title="main.cpp" data-language="c++" style={{ backgroundColor: '#0d1117' }}>
        <span className="line">
          <span>hello world</span>
        </span>
      </MdxPre>,
    )

    expect(screen.getByText('main.cpp')).toBeDefined()
    expect((container.querySelector('.code-block') as HTMLElement).style.backgroundColor).toBe(
      'rgb(13, 17, 23)',
    )
    expect((container.querySelector('pre') as HTMLElement).style.backgroundColor).toBe('transparent')

    fireEvent.click(screen.getByRole('button', { name: /copy code/i }))
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('hello world')
    })
    expect(screen.getByRole('button', { name: /code copied/i })).toBeDefined()
  })

  it('falls back to the language label when no title is given', () => {
    render(
      <MdxPre data-language="python">
        <span className="line">print(&apos;hello&apos;)</span>
      </MdxPre>,
    )

    expect(screen.getByText('python')).toBeDefined()
    expect(screen.getByRole('button', { name: /copy code/i })).toBeDefined()
  })
})
