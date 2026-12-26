import type { ReactNode } from 'react'
import { toneFor, type Tone } from '@shared/config/statusTones'
import { humanize } from '@shared/lib/format'

const tones: Record<Tone, string> = {
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  neutral: 'bg-neutral-soft text-neutral',
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-pill px-s2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>
}

/** Badge for any lifecycle value — tone and label are derived, never hand-picked per screen. */
export function StatusBadge({ value, label }: { value: unknown; label?: ReactNode }) {
  if (value == null || value === '') return null
  return <Badge tone={toneFor(value)}>{label ?? humanize(value)}</Badge>
}
