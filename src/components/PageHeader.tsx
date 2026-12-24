import { useEffect, useState, type ReactNode } from 'react'

import { GridBackdrop } from './GridBackdrop'
import { cn } from '../lib/utils'

// Set after the first PageHeader mounts on the client, so only the initial page gets the
// hero rise. Later route changes are covered by the router's view transition.
let hasMountedHeader = false

interface PageHeaderProps {
  label: ReactNode
  title: string
  lead?: string
  leadClassName?: string
  children?: ReactNode
  // Hero rise on the very first page mount only; route changes use the view transition
  entrance?: boolean
  // One-time touch intro on the grid, used by the home page only
  introRipple?: boolean
  // Blog detail shares one centred axis: 38rem prose + 2 x 20px padding through tablet;
  // 42.5rem prose + padding from lg to match the wider desktop reading column
  narrow?: boolean
}

// Page intro matching the home hero: grid backdrop, mono label, h1, lead
export function PageHeader({
  label,
  title,
  lead,
  leadClassName,
  children,
  entrance,
  introRipple,
  narrow,
}: PageHeaderProps) {
  const [playEntrance] = useState(() => Boolean(entrance) && !hasMountedHeader)
  useEffect(() => {
    hasMountedHeader = true
  }, [])
  const maxWidth = narrow ? 'max-w-[40.5rem] lg:max-w-[45rem]' : 'max-w-4xl'
  const leadClasses = leadClassName ? `lead-text mt-6 ${leadClassName}` : 'lead-text mt-6'

  return (
    <GridBackdrop introRipple={introRipple}>
      <header
        className={cn(
          'relative mx-auto w-full px-5 pt-16 pb-14 sm:pt-20',
          maxWidth,
          narrow && 'pb-16 sm:pb-20',
          playEntrance && 'motion-safe:animate-fade-up motion-reduce:animate-fade-in',
        )}
      >
        <p className="mono-label">{label}</p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          {title}
        </h1>
        {lead && <p className={leadClasses}>{lead}</p>}
        {children}
      </header>
    </GridBackdrop>
  )
}
