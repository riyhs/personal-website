import { MdxLink } from './MdxLink'

export interface FigureCredit {
  author: string
  authorUrl?: string
  source?: string
  sourceUrl?: string
}

interface MdxFigureProps {
  src: string
  alt: string
  caption?: string
  credit?: string | FigureCredit
  width?: number
  height?: number
  priority?: boolean
}

function CreditText({ credit }: { credit: string | FigureCredit }) {
  if (typeof credit === 'string') return <>{credit}</>

  return (
    <>
      Photo by{' '}
      {credit.authorUrl ? <MdxLink href={credit.authorUrl}>{credit.author}</MdxLink> : credit.author}
      {credit.source && (
        <>
          {' '}
          on{' '}
          {credit.sourceUrl ? (
            <MdxLink href={credit.sourceUrl}>{credit.source}</MdxLink>
          ) : (
            credit.source
          )}
        </>
      )}
    </>
  )
}

export function MdxFigure({
  src,
  alt,
  caption,
  credit,
  width,
  height,
  priority = false,
}: MdxFigureProps) {
  return (
    <figure className="mdx-figure">
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className="mdx-figure-image"
      />
      {(caption || credit) && (
        <figcaption className="mdx-figure-caption">
          {caption && <span className="mdx-figure-caption-text">{caption}</span>}
          {credit && (
            <span className="mdx-figure-credit">
              <CreditText credit={credit} />
            </span>
          )}
        </figcaption>
      )}
    </figure>
  )
}
