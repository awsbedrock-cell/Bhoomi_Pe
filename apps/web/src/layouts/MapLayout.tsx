import type { ReactNode } from 'react'

/** The map first; the list beside it when there is room. */
export default function MapLayout({ slots }: { slots: Record<string, ReactNode[]> }) {
  return <div className="space-y-s4">{slots.header}<div className="grid items-start gap-s6 xl:grid-cols-5"><div className="min-w-0 xl:col-span-3">{slots.map}</div><div className="min-w-0 space-y-s4 xl:col-span-2">{slots.panel}</div></div></div>
}
