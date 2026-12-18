import type { ReactNode } from 'react'

export function PageHeader({ title, subtitle, eyebrow, actions }: { title: ReactNode; subtitle?: ReactNode; eyebrow?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-s8 flex flex-wrap items-end justify-between gap-s4">
      <div className="max-w-3xl">
        {eyebrow ? <p className="text-sm font-semibold text-accent">{eyebrow}</p> : null}
        <span className="mb-s3 block h-px w-12 bg-accent" aria-hidden="true" />
        <h1 className="mt-s1 font-display text-3xl font-medium leading-tight text-content sm:text-4xl">{title}</h1>
        {subtitle ? <p className="mt-s2 text-sm text-content-subtle sm:text-base">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-s2">{actions}</div> : null}
    </header>
  )
}
