import { t } from '@shared/lib/i18n'

/** Busy sign, or grey lines while a list is on its way. */
export default function Loader({ lines = 0, label = 'Loading' }: { lines?: number; label?: string }) {
  return (
    <div role="status" aria-label={t(label)} className="py-s4">
      {lines ? (
        <div className="space-y-s3">{Array.from({ length: lines }, (_, i) => <div key={i} className="h-16 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />)}</div>
      ) : (
        <span className="mx-auto block h-8 w-8 animate-spin rounded-pill border-4 border-border border-t-primary motion-reduce:animate-none" />
      )}
    </div>
  )
}
