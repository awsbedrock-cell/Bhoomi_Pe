import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './Icon'

/** Screen title block — prototype style: bold, tight headline with an optional back link and step label. */
export function PageHeader({ title, subtitle, eyebrow, actions, backTo, backLabel }: { title: ReactNode; subtitle?: ReactNode; eyebrow?: ReactNode; actions?: ReactNode; backTo?: string; backLabel?: ReactNode }) {
  return (
    <header className="mb-s6 flex flex-wrap items-end justify-between gap-s4">
      <div className="max-w-3xl">
        {backTo ? (
          <Link to={backTo} className="mb-s3 inline-flex items-center gap-s1 text-sm font-bold text-primary hover:underline">
            <Icon name="back" className="h-4 w-4" />
            {backLabel}
          </Link>
        ) : null}
        {eyebrow ? <p className="text-xs font-bold uppercase tracking-wide text-accent-ink">{eyebrow}</p> : null}
        <h1 className="mt-s1 font-display text-3xl font-extrabold leading-tight tracking-tight text-content sm:text-4xl">{title}</h1>
        {subtitle ? <p className="mt-s2 text-sm text-content-subtle sm:text-base">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-s2">{actions}</div> : null}
    </header>
  )
}
