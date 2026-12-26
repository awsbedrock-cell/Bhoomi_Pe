import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { Icon } from '../ui/Icon'

/** Phone-first onboarding layout from the prototype: step pill, big headline, content, footer actions. */
export function OnboardingFrame({ step, total, title, body, backTo, children, footer }: { step?: number; total?: number; title: ReactNode; body?: ReactNode; backTo?: string; children?: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col">
      <div className="mb-s6 flex items-center gap-s3">
        {backTo ? (
          <Link to={backTo} className="rounded-pill p-s1 text-content-subtle hover:bg-muted" aria-label={S.common.back}>
            <Icon name="back" />
          </Link>
        ) : null}
        {step && total ? (
          <span className="flex items-center gap-s2 text-xs font-bold text-content-subtle">
            {fill(S.onboarding.stepOf, { n: step, total })}
            <span className="flex gap-1" aria-hidden="true">
              {Array.from({ length: total }, (_, i) => (
                <span key={i} className={`h-1.5 w-5 rounded-pill ${i < step ? 'bg-accent' : 'bg-border'}`} />
              ))}
            </span>
          </span>
        ) : null}
      </div>
      <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-content">{title}</h1>
      {body ? <p className="mt-s3 text-base text-content-subtle">{body}</p> : null}
      <div className="mt-s6 flex-1 space-y-s3">{children}</div>
      {footer ? <div className="mt-s8 space-y-s3">{footer}</div> : null}
    </div>
  )
}

/** A big tappable option card (language, buy/sell, whose land). */
export function ChoiceCard({ selected, onSelect, title, hint, badge, testId }: { selected: boolean; onSelect: () => void; title: ReactNode; hint?: ReactNode; badge?: ReactNode; testId?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      data-testid={testId}
      className={`flex w-full items-center gap-s3 rounded-lg border-2 bg-surface-raised p-s4 text-left shadow-card transition-colors ${selected ? 'border-primary' : 'border-transparent hover:border-border'}`}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold text-content">{title}</span>
        {hint ? <span className="block text-sm text-content-subtle">{hint}</span> : null}
      </span>
      {badge}
      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-pill border-2 ${selected ? 'border-primary bg-primary text-on-primary' : 'border-border'}`} aria-hidden="true">
        {selected ? <Icon name="check" className="h-4 w-4" /> : null}
      </span>
    </button>
  )
}
