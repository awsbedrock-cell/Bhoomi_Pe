import type { ReactNode } from 'react'

export function Card({ children, className = '', padded = true }: { children: ReactNode; className?: string; padded?: boolean }) {
  return <div className={`rounded-lg border border-border bg-surface-raised shadow-card ${padded ? 'p-s4 sm:p-s6' : ''} ${className}`}>{children}</div>
}

export function CardHeader({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-s4 flex flex-wrap items-start justify-between gap-s3">
      <div>
        <h2 className="font-display text-xl font-extrabold tracking-tight text-content">{title}</h2>
        {subtitle ? <p className="mt-s1 text-sm text-content-subtle">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  )
}
