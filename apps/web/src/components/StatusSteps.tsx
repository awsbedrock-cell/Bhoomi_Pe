import type { BlockProps } from '@shared/view/types'
import { useStatus } from '@shared/view/records'
import Badge from './Badge'
import Card from './Card'
import Icon from './Icon'

export default function StatusSteps(p: BlockProps) {
  const s = useStatus(p)
  if (!s) return null
  return (
    <Card>
      <div className="space-y-s3">
        <Badge text={s.now} tone={s.tone} />
        {s.text ? <p className="text-content">{s.text}</p> : null}
        {s.steps.length && !s.off ? (
          <ol className="grid gap-s2 sm:auto-cols-fr sm:grid-flow-col">
            {s.steps.map((x) => (
              <li key={x.label} aria-current={x.state === 'now' ? 'step' : undefined} className="flex items-center gap-s2 sm:flex-col sm:items-start">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-pill ${x.state === 'done' ? 'bg-success text-on-primary' : x.state === 'now' ? 'bg-accent text-ink' : 'bg-muted text-content-subtle'}`}>{x.state === 'done' ? <Icon name="check" className="h-4 w-4" /> : <span className="h-2 w-2 rounded-pill bg-current" />}</span>
                <span className={`text-sm ${x.state === 'now' ? 'font-bold text-content' : 'text-content-subtle'}`}>{x.label}</span>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </Card>
  )
}
