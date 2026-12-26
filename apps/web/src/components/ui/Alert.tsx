import type { ReactNode } from 'react'
import type { Tone } from '@shared/config/statusTones'

const tones: Record<Tone, string> = {
  success: 'border-success/30 bg-success-soft text-success',
  warning: 'border-warning/30 bg-warning-soft text-warning',
  danger: 'border-danger/30 bg-danger-soft text-danger',
  info: 'border-info/30 bg-info-soft text-info',
  neutral: 'border-border bg-muted text-content-subtle',
}

export function Alert({ tone = 'info', title, children }: { tone?: Tone; title?: ReactNode; children?: ReactNode }) {
  return (
    <div className={`rounded-md border px-s4 py-s3 text-sm ${tones[tone]}`} role={tone === 'danger' ? 'alert' : 'status'}>
      {title ? <p className="font-semibold">{title}</p> : null}
      {children ? <div className={title ? 'mt-s1' : ''}>{children}</div> : null}
    </div>
  )
}

export function ErrorList({ title, errors }: { title: ReactNode; errors: string[] }) {
  if (!errors.length) return null
  return (
    <Alert tone="danger" title={title}>
      <ul className="list-disc space-y-s1 pl-s4">
        {errors.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </Alert>
  )
}
