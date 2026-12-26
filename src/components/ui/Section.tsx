import type { ReactNode } from 'react'

export function Section({ title, subtitle, action, children }: { title?: ReactNode; subtitle?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="mb-s8">
      {title ? (
        <div className="mb-s3 flex flex-wrap items-end justify-between gap-s3">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-content">{title}</h2>
            {subtitle ? <p className="mt-s1 text-sm text-content-subtle">{subtitle}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  )
}
