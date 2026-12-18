import type { ReactNode } from 'react'

export type Step = { id: string; label: ReactNode; state: 'done' | 'current' | 'todo' | 'stopped' }

const dot: Record<Step['state'], string> = {
  done: 'bg-primary text-on-primary',
  current: 'bg-accent text-on-accent ring-4 ring-accent/20',
  todo: 'bg-muted text-content-subtle',
  stopped: 'bg-danger text-on-primary',
}

export function Stepper({ steps }: { steps: Step[] }) {
  return (
    <ol className="flex flex-col gap-s3 sm:flex-row sm:items-start sm:gap-0">
      {steps.map((s, i) => (
        <li key={s.id} className="flex items-center gap-s3 sm:flex-1 sm:flex-col sm:items-center sm:text-center">
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-pill text-xs font-bold ${dot[s.state]}`}>{i + 1}</span>
          <span className={`text-xs ${s.state === 'todo' ? 'text-content-subtle' : 'font-medium text-content'} sm:mt-s2`}>{s.label}</span>
        </li>
      ))}
    </ol>
  )
}
