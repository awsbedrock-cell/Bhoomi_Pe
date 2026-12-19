import type { ReactNode } from 'react'

export type KeyValue = { key: string; label: ReactNode; value: ReactNode; note?: ReactNode }

export function KeyValueList({ items, columns = 2 }: { items: KeyValue[]; columns?: 1 | 2 }) {
  return (
    <dl className={`grid gap-x-s6 gap-y-s3 ${columns === 2 ? 'sm:grid-cols-2' : ''}`}>
      {items.map((i) => (
        <div key={i.key} className="min-w-0">
          <dt className="flex flex-wrap items-center gap-x-s2 gap-y-1 text-xs font-medium uppercase tracking-wide text-content-subtle">
            {i.label}
            {i.note}
          </dt>
          <dd className="mt-0.5 break-words text-sm text-content">{i.value}</dd>
        </div>
      ))}
    </dl>
  )
}
