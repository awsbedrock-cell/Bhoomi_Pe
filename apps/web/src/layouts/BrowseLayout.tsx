import type { ReactNode } from 'react'

/** Looking around: head, filters, then the cards. */
export default function BrowseLayout({ slots }: { slots: Record<string, ReactNode[]> }) {
  return <div className="space-y-s6">{slots.header}{slots.filters}<div className="space-y-s8">{slots.main}</div></div>
}
