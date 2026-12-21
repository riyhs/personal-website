// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { MdxTable } from './MdxTable'

afterEach(() => {
  cleanup()
})

describe('MdxTable', () => {
  it('wraps GFM tables in an overflow container', () => {
    const { container } = render(
      <MdxTable>
        <tbody>
          <tr>
            <td>Cell</td>
          </tr>
        </tbody>
      </MdxTable>,
    )

    expect(container.querySelector('.mdx-table-wrap table')).not.toBeNull()
    expect(screen.getByRole('cell', { name: 'Cell' })).toBeDefined()
  })
})
