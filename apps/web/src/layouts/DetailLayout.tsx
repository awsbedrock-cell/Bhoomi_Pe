import type { ReactNode } from 'react'

/** One record: what it is on the left, what to do on the right; on a narrow screen the actions come first after the head. */
export default function DetailLayout({ slots }: { slots: Record<string, ReactNode[]> }) {
  return (
    <div className="space-y-s6">
      {slots.header}
      <div className={slots.side?.length ? 'grid items-start gap-s6 lg:grid-cols-3' : 'max-w-4xl'}>
        <div className="min-w-0 space-y-s6 lg:col-span-2">{slots.main}</div>
        {slots.side?.length ? <div className="min-w-0 space-y-s6 lg:sticky lg:top-s6">{slots.side}</div> : null}
      </div>
      {slots.bottom?.length ? <div className="space-y-s6">{slots.bottom}</div> : null}
    </div>
  )
}
