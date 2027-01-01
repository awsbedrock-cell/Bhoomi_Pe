import type { BlockProps } from '@shared/view/types'
import { useResult } from '@shared/view/parts'
import Button from './Button'
import Icon from './Icon'

const LOOK = { info: 'bg-info-soft text-info', success: 'bg-success-soft text-success', warning: 'bg-warning-soft text-warning', danger: 'bg-danger-soft text-danger' }
export default function ResultMessage(p: BlockProps) {
  const r = useResult(p)
  if (r.hidden) return null
  return (
    <section className="space-y-s4" role="status">
      <span className={`flex h-16 w-16 items-center justify-center rounded-pill ${LOOK[r.tone]}`}><Icon name={r.tone === 'success' ? 'check' : r.tone === 'danger' ? 'close' : 'bell'} className="h-8 w-8" /></span>
      <h2 className="font-display text-2xl font-extrabold text-content">{r.title}</h2>
      {r.text ? <p className="text-content-subtle">{r.text}</p> : null}
      {r.points.length ? (
        <div className="rounded-lg border border-border bg-surface-raised p-s4">
          <p className="mb-s2 font-bold text-content">{r.pointsTitle}</p>
          <ol className="space-y-s2">{r.points.map((x, i) => <li key={x} className="flex gap-s3 text-content"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-pill bg-primary-soft text-xs font-bold text-primary-strong">{i + 1}</span>{x}</li>)}</ol>
        </div>
      ) : null}
      <Button wide steps={r.actions} />
    </section>
  )
}
