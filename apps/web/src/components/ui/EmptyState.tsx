import type { ReactNode } from 'react'

export function EmptyState({ title, body, action }: { title: ReactNode; body?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-surface-raised px-s6 py-s12 text-center">
      <p className="text-base font-semibold text-content">{title}</p>
      {body ? <p className="mx-auto mt-s2 max-w-md text-sm text-content-subtle">{body}</p> : null}
      {action ? <div className="mt-s4 flex justify-center">{action}</div> : null}
    </div>
  )
}
