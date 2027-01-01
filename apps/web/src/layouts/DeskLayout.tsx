import type { ReactNode } from 'react'

/** A staff desk: head, counts, tabs, list. */
export default function DeskLayout({ slots }: { slots: Record<string, ReactNode[]> }) {
  return <div className="space-y-s4">{slots.header}{slots.stats}{slots.tabs}<div className="space-y-s6">{slots.main}</div></div>
}
