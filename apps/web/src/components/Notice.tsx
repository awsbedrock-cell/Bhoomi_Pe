import type { BlockProps } from '@shared/view/types'
import { useNotice } from '@shared/view/parts'
import Button from './Button'
import Icon from './Icon'

const LOOK = { info: 'border-info/40 bg-info-soft', success: 'border-success/40 bg-success-soft', warning: 'border-warning/40 bg-warning-soft', danger: 'border-danger/40 bg-danger-soft' }
const MARK = { info: 'text-info', success: 'text-success', warning: 'text-warning', danger: 'text-danger' }
export default function Notice(p: BlockProps) {
  const n = useNotice(p)
  if (n.hidden) return null
  return (
    <div role={n.tone === 'danger' ? 'alert' : 'status'} className={`flex gap-s3 rounded-lg border p-s4 ${LOOK[n.tone]}`}>
      <Icon name={n.tone === 'success' ? 'check' : n.tone === 'info' ? 'open' : 'shield'} className={`mt-0.5 h-5 w-5 ${MARK[n.tone]}`} />
      <div className="min-w-0 flex-1 space-y-s2 text-content">
        {n.title ? <p className="font-bold">{n.title}</p> : null}
        {n.text ? <p className="text-sm">{n.text}</p> : null}
        {n.points.length ? <ul className="list-disc space-y-s1 pl-s4 text-sm">{n.points.map((x) => <li key={x}>{x}</li>)}</ul> : null}
        <Button steps={n.actions} />
      </div>
    </div>
  )
}
