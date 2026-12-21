import { Info, Lightbulb, OctagonAlert, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

export type CalloutType = 'note' | 'tip' | 'warning' | 'danger'

const CALLOUTS: Record<CalloutType, { label: string; icon: typeof Info }> = {
  note: { label: 'Note', icon: Info },
  tip: { label: 'Tip', icon: Lightbulb },
  warning: { label: 'Warning', icon: TriangleAlert },
  danger: { label: 'Danger', icon: OctagonAlert },
}

interface MdxCalloutProps {
  type?: CalloutType
  title?: string
  children?: ReactNode
}

export function MdxCallout({ type = 'note', title, children }: MdxCalloutProps) {
  const config = CALLOUTS[type] ?? CALLOUTS.note
  const Icon = config.icon

  return (
    <aside className="mdx-callout" data-type={type} role="note">
      <div className="mdx-callout-header">
        <Icon className="mdx-callout-icon" size={16} strokeWidth={1.5} aria-hidden="true" />
        <p className="mdx-callout-title">{title ?? config.label}</p>
      </div>
      <div className="mdx-callout-content">{children}</div>
    </aside>
  )
}
