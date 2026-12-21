import GithubSlugger from 'github-slugger'

export interface TocHeading {
  depth: 2 | 3
  text: string
  id: string
}

const FENCE_OPEN = /^\s*(`{3,}|~{3,})/
const HEADING = /^(#{1,6})\s+(.+?)(?:\s+#+)?\s*$/

function cleanHeadingText(raw: string) {
  return raw
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function stripFrontmatter(source: string) {
  const match = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(source)
  return match ? source.slice(match[0].length) : source
}

/**
 * Build the heading list for a post's table of contents. Slugs come from the same
 * `github-slugger` package `rehype-slug` uses, so links match the rendered heading ids.
 */
export function extractToc(source: string) {
  const slugger = new GithubSlugger()
  const headings: TocHeading[] = []
  const lines = stripFrontmatter(source).split(/\r?\n/)
  let fence: { char: string; length: number } | undefined

  for (const line of lines) {
    if (fence) {
      const closing = new RegExp(`^\\s*${fence.char}{${fence.length},}\\s*$`)
      if (closing.test(line)) fence = undefined
      continue
    }

    const fenceMatch = FENCE_OPEN.exec(line)
    if (fenceMatch) {
      fence = { char: fenceMatch[1][0], length: fenceMatch[1].length }
      continue
    }

    const match = HEADING.exec(line)
    if (!match) continue

    const level = match[1].length
    const text = cleanHeadingText(match[2])
    if (!text) continue
    const id = slugger.slug(text)
    if (level === 2 || level === 3) {
      headings.push({ depth: level, text, id })
    }
  }

  return headings
}
