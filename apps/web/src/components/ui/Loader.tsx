/**
 * ui/Loader kit — spinner, skeleton blocks and in-place skeletons for tables and stat rows.
 * Screens render these INSIDE the region that will hold the data, so nothing collapses then pops.
 */
import { S } from '@shared/strings/en'

export function Loader({ label = S.common.loading, className = '' }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={`flex items-center gap-s3 text-sm text-content-subtle ${className}`}>
      <span className="h-5 w-5 animate-spin rounded-pill border-2 border-primary/25 border-t-primary" aria-hidden="true" />
      {label}
    </div>
  )
}

export function Skeleton({ className = 'h-4 w-full' }: { className?: string }) {
  return <span aria-hidden="true" className={`block animate-pulse rounded-md bg-muted ${className}`} />
}

const GRID_COLS: Record<number, string> = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4', 5: 'grid-cols-5', 6: 'grid-cols-6' }

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div role="status" aria-label={S.common.loading} className="overflow-hidden rounded-lg border border-border bg-surface-raised">
      <div className={`grid gap-s3 border-b border-border bg-muted/60 p-s3 ${GRID_COLS[cols] ?? GRID_COLS[4]}`}>
        {Array.from({ length: cols }, (_, i) => <Skeleton key={i} className="h-3 w-2/3" />)}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className={`grid gap-s3 border-b border-border p-s3 last:border-0 ${GRID_COLS[cols] ?? GRID_COLS[4]}`}>
          {Array.from({ length: cols }, (_, c) => <Skeleton key={c} className="h-4" />)}
        </div>
      ))}
    </div>
  )
}

export function StatSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div role="status" aria-label={S.common.loading} className="grid grid-cols-2 gap-s3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-lg border border-border bg-surface-raised p-s4">
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="mt-s3 h-7 w-1/3" />
        </div>
      ))}
    </div>
  )
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-label={S.common.loading} className="grid gap-s4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-lg border border-border bg-surface-raised">
          <Skeleton className="h-40 w-full rounded-none" />
          <div className="space-y-s2 p-s4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}
