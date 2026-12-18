import type { ReactNode } from 'react'

export function PageHeader({ title, subtitle, eyebrow, actions }: { title: ReactNode; subtitle?: ReactNode; eyebrow?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-s6 flex flex-wrap items-end justify-between gap-s4">
      <div className="max-w-3xl">
        {eyebrow ? <p className="text-xs font-semibold uppercase tracking-wide text-primary">{eyebrow}</p> : null}
        <h1 className="mt-s1 text-2xl font-bold text-content sm:text-3xl">{title}</h1>
        {subtitle ? <p className="mt-s2 text-sm text-content-subtle sm:text-base">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-s2">{actions}</div> : null}
    </header>
  )
}
