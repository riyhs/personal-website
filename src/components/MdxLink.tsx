import type { AnchorHTMLAttributes, ReactNode } from 'react'

interface MdxLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children?: ReactNode
}

export function MdxLink({ href = '', children, ...props }: MdxLinkProps) {
  const external = /^(https?:)?\/\//i.test(href)

  return (
    <a
      href={href}
      {...props}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
    </a>
  )
}
