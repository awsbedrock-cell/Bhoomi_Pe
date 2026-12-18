import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function StatCard({ label, value, hint, to }: { label: ReactNode; value: ReactNode; hint?: ReactNode; to?: string }) {
  const body = (
    <>
      <p className="text-xs font-medium uppercase tracking-wide text-content-subtle">{label}</p>
      <p className="mt-s2 text-2xl font-bold text-content">{value}</p>
      {hint ? <p className="mt-s1 text-xs text-content-subtle">{hint}</p> : null}
    </>
  )
  const cls = 'block rounded-lg border border-border bg-surface-raised p-s4 shadow-card'
  return to ? (
    <Link to={to} className={`${cls} transition-colors hover:border-primary`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="mb-s6 grid grid-cols-2 gap-s3 md:grid-cols-4">{children}</div>
}
