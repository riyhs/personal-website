import { describe, expect, it } from 'vitest'

import { estimateReadingTime } from './readingTime'

describe('estimateReadingTime', () => {
  it('returns at least 1 min read for short content', () => {
    expect(estimateReadingTime('Hello world.')).toBe('1 min read')
  })

  it('ignores code fences and inline code when counting words', () => {
    const body = `${'word '.repeat(400)}\n\`\`\`ts\n${'const x = 1\n'.repeat(100)}\`\`\``
    expect(estimateReadingTime(body)).toBe('2 min read')
  })
})
