import type { HTMLAttributes } from 'react'

interface MdxTableProps extends HTMLAttributes<HTMLTableElement> {}

export function MdxTable(props: MdxTableProps) {
  return (
    <div className="mdx-table-wrap">
      <table {...props} />
    </div>
  )
}
