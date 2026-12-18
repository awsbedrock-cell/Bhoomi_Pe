import type { ReactNode } from 'react'

export type TabItem = { id: string; label: ReactNode; count?: number }

export function Tabs({ items, active, onChange }: { items: TabItem[]; active: string; onChange: (id: string) => void }) {
  return (
    <div role="tablist" className="mb-s4 flex flex-wrap gap-s1 border-b border-border">
      {items.map((t) => {
        const on = t.id === active
        return (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={on}
            onClick={() => onChange(t.id)}
            className={`-mb-px border-b-2 px-s3 py-s2 text-sm font-medium transition-colors ${on ? 'border-primary text-primary' : 'border-transparent text-content-subtle hover:text-content'}`}
          >
            {t.label}
            {t.count != null ? <span className="ml-s2 rounded-pill bg-muted px-s2 py-0.5 text-xs text-content-subtle">{t.count}</span> : null}
          </button>
        )
      })}
    </div>
  )
}
